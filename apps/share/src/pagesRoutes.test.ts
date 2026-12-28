import { describe, expect, it } from 'vitest'
import type { CreatePageRequest, NewCommentRequest } from '@katib/core/handoffPage'
import { PagesCore } from './pagesCore'
import { handlePagesRequest, type PagesRouteDeps } from './pagesRoutes'
import { FakeClock, InMemoryObjectStore, InMemoryPageStore, SequentialRandom } from './testSupport/pagesFakes'

const ALLOWED = ['https://app.katibstudio.com']
const PRIVACY_URL = 'https://katibstudio.com/en/privacy'

/** Untyped JSON body reads — every response shape here is checked by its own assertions. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function json(response: Response): Promise<any> {
  return response.json()
}

function build() {
  const store = new InMemoryPageStore()
  const clock = new FakeClock()
  const objects = new InMemoryObjectStore(clock)
  const random = new SequentialRandom()
  const core = new PagesCore(store, objects, clock, random)
  const rendered: { calls: Array<{ html: string; forWhom: string; expiresAtIso: string; privacyUrl: string }> } = { calls: [] }
  const deps: PagesRouteDeps = {
    core,
    allowedOrigins: ALLOWED,
    privacyUrl: PRIVACY_URL,
    renderPage: (input) => {
      rendered.calls.push(input)
      return new Response(`RENDERED:${input.html}`, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
    },
  }
  return { store, objects, clock, core, deps, rendered }
}

function req(path: string, init: RequestInit & { origin?: string } = {}): Request {
  const { origin, headers, ...rest } = init
  const finalHeaders = new Headers(headers)
  if (origin) finalHeaders.set('Origin', origin)
  return new Request(`https://share.katibstudio.com${path}`, { ...rest, headers: finalHeaders })
}

function goodCreateBody(overrides: Partial<CreatePageRequest> = {}): CreatePageRequest {
  return {
    html: '<!doctype html><html><body><section data-section-id="s1"><pre class="script">Hello there.</pre></section></body></html>',
    forWhom: 'my editor',
    expiresInDays: 14,
    lang: 'en',
    dir: 'ltr',
    ...overrides,
  }
}

async function createPage(deps: PagesRouteDeps, overrides: Partial<CreatePageRequest> = {}) {
  const response = await handlePagesRequest(
    req('/api/pages', { method: 'POST', origin: ALLOWED[0], body: JSON.stringify(goodCreateBody(overrides)) }),
    new URL('https://share.katibstudio.com/api/pages'),
    deps,
  )
  return response
}

describe('POST /api/pages', () => {
  it('creates a page and answers with CORS headers for an allowed origin', async () => {
    const { deps } = build()
    const response = await createPage(deps)
    expect(response?.status).toBe(201)
    expect(response?.headers.get('Access-Control-Allow-Origin')).toBe(ALLOWED[0])
    const body = await json(response!)
    expect(body.url).toMatch(/^https:\/\/share\.katibstudio\.com\/p\//)
    expect(body.ownerKey).toBeTypeOf('string')
  })

  it('still creates a page with no Origin header at all — a non-browser caller', async () => {
    const { deps } = build()
    const response = await handlePagesRequest(
      req('/api/pages', { method: 'POST', body: JSON.stringify(goodCreateBody()) }),
      new URL('https://share.katibstudio.com/api/pages'),
      deps,
    )
    expect(response?.status).toBe(201)
    expect(response?.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })

  it('refuses an unlisted Origin outright', async () => {
    const { deps } = build()
    const response = await handlePagesRequest(
      req('/api/pages', { method: 'POST', origin: 'https://evil.example', body: JSON.stringify(goodCreateBody()) }),
      new URL('https://share.katibstudio.com/api/pages'),
      deps,
    )
    expect(response?.status).toBe(403)
  })

  it('refuses a malformed body as 400, without touching the store', async () => {
    const { deps, store } = build()
    const response = await handlePagesRequest(
      req('/api/pages', { method: 'POST', origin: ALLOWED[0], body: JSON.stringify({ nope: true }) }),
      new URL('https://share.katibstudio.com/api/pages'),
      deps,
    )
    expect(response?.status).toBe(400)
    expect(store.pages.size).toBe(0)
  })

  it('refuses the 21st creation from one IP hash inside an hour, as 429', async () => {
    const { deps } = build()
    for (let i = 0; i < 20; i += 1) {
      const ok = await handlePagesRequest(
        req('/api/pages', { method: 'POST', origin: ALLOWED[0], headers: { 'CF-Connecting-IP': '1.2.3.4' }, body: JSON.stringify(goodCreateBody()) }),
        new URL('https://share.katibstudio.com/api/pages'),
        deps,
      )
      expect(ok?.status).toBe(201)
    }
    const refused = await handlePagesRequest(
      req('/api/pages', { method: 'POST', origin: ALLOWED[0], headers: { 'CF-Connecting-IP': '1.2.3.4' }, body: JSON.stringify(goodCreateBody()) }),
      new URL('https://share.katibstudio.com/api/pages'),
      deps,
    )
    expect(refused?.status).toBe(429)
  })

  it('never stores the read token or the owner key in clear', async () => {
    const { deps, store } = build()
    const response = await createPage(deps)
    const body = await json(response!)
    const readToken = (body.url as string).split('/p/')[1]!
    const [page] = [...store.pages.values()]
    expect(page!.readHash).not.toBe(readToken)
    expect(page!.ownerHash).not.toBe(body.ownerKey)
    expect(page!.readHash).toMatch(/^[0-9a-f]{64}$/)
    expect(page!.ownerHash).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('OPTIONS preflight on /api/pages', () => {
  it('answers 204 with CORS headers for an allowed origin', async () => {
    const { deps } = build()
    const response = await handlePagesRequest(
      req('/api/pages', { method: 'OPTIONS', origin: ALLOWED[0] }),
      new URL('https://share.katibstudio.com/api/pages'),
      deps,
    )
    expect(response?.status).toBe(204)
    expect(response?.headers.get('Access-Control-Allow-Origin')).toBe(ALLOWED[0])
    expect(response?.headers.get('Access-Control-Allow-Methods')).toContain('POST')
  })

  it('refuses an unlisted or missing origin', async () => {
    const { deps } = build()
    const missing = await handlePagesRequest(req('/api/pages', { method: 'OPTIONS' }), new URL('https://share.katibstudio.com/api/pages'), deps)
    expect(missing?.status).toBe(403)
    const wrong = await handlePagesRequest(
      req('/api/pages', { method: 'OPTIONS', origin: 'https://evil.example' }),
      new URL('https://share.katibstudio.com/api/pages'),
      deps,
    )
    expect(wrong?.status).toBe(403)
  })
})

describe("the owner's routes", () => {
  async function makePage(deps: PagesRouteDeps) {
    const response = await createPage(deps)
    return json(response!) as Promise<{ id: string; url: string; ownerKey: string; createdAt: string; expiresAt: string }>
  }

  it('GET /api/pages/:id answers state for the right owner key, and refuses a wrong or missing one', async () => {
    const { deps } = build()
    const created = await makePage(deps)

    const ok = await handlePagesRequest(
      req(`/api/pages/${created.id}`, { origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}`),
      deps,
    )
    expect(ok?.status).toBe(200)
    const state = await json(ok!)
    expect(state.id).toBe(created.id)

    const wrongKey = await handlePagesRequest(
      req(`/api/pages/${created.id}`, { origin: ALLOWED[0], headers: { Authorization: 'Bearer wrong' } }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}`),
      deps,
    )
    expect(wrongKey?.status).toBe(401)

    const noKey = await handlePagesRequest(
      req(`/api/pages/${created.id}`, { origin: ALLOWED[0] }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}`),
      deps,
    )
    expect(noKey?.status).toBe(401)

    const noSuchPage = await handlePagesRequest(
      req(`/api/pages/nope`, { origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/nope`),
      deps,
    )
    expect(noSuchPage?.status).toBe(404)
  })

  it('an answer: the page is told that it was given and when, its sender who gave it, and it goes with the page (ADR 0259 point 3)', async () => {
    const { deps } = build()
    const created = await makePage(deps)
    const readToken = created.url.split('/p/')[1]!
    const at = (path: string) => new URL(`https://share.katibstudio.com${path}`)
    const ask = (path: string, init: Parameters<typeof req>[1] = {}) => handlePagesRequest(req(path, init), at(path), deps)
    const post = (body: unknown) => ask(`/p/${readToken}/answers`, { method: 'POST', body: JSON.stringify(body) })
    const owner = { origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }
    const yes = { on: '1', said: 'approved', body: '', authorName: 'طارق', authorDir: 'rtl' }

    expect((await post(yes))?.status).toBe(201)
    expect((await post({ ...yes, said: 'change', body: 'أقصر من فضلك' }))?.status).toBe(201)
    // Nothing but a yes or a request with its words, by somebody with a name.
    for (const bad of [{ ...yes, said: 'maybe' }, { ...yes, said: 'change' }, { ...yes, authorName: ' ' }, { ...yes, on: 'x'.repeat(81) }, { ...yes, more: 1 }, null]) expect((await post(bad))?.status).toBe(400)

    const shown = await json((await ask(`/p/${readToken}/answers`))!)
    expect(shown.answers.map(Object.keys)).toEqual([['id', 'on', 'said', 'createdAt'], ['id', 'on', 'said', 'createdAt']])
    expect(JSON.stringify(shown)).not.toMatch(/طارق|أقصر/)

    const { answers } = await json((await ask(`/api/pages/${created.id}/answers`, owner))!)
    expect(answers).toMatchObject([yes, { said: 'change', body: 'أقصر من فضلك' }])
    expect((await ask(`/api/pages/${created.id}/answers`, { origin: ALLOWED[0], headers: { Authorization: 'Bearer wrong' } }))?.status).toBe(401)
    expect((await ask(`/api/pages/${created.id}/answers`, { origin: ALLOWED[0] }))?.status).toBe(401)
    // The state of a page is read by studios from before this, word for word.
    expect(Object.keys(await json((await ask(`/api/pages/${created.id}`, owner))!)).sort()).toEqual(['commentCount', 'createdAt', 'expiresAt', 'id', 'lastOpenedAt', 'openCount', 'takenBackAt'].sort())

    await ask(`/api/pages/${created.id}/take-back`, { ...owner, method: 'POST' })
    expect((await post(yes))?.status).toBe(410)
    expect((await json((await ask(`/api/pages/${created.id}/answers`, owner))!)).answers).toHaveLength(2)
    await ask(`/api/pages/${created.id}`, { ...owner, method: 'DELETE' })
    expect((await ask(`/api/pages/${created.id}/answers`, owner))?.status).toBe(404)
  })

  it('an answer sent again with its key is the one the server has, on that page alone (ADR 0258 point 15)', async () => {
    const { deps } = build()
    const [one, other] = [await makePage(deps), await makePage(deps)]
    const post = async (created: typeof one, body: unknown) => {
      const path = `/p/${created.url.split('/p/')[1]!}/answers`
      return handlePagesRequest(req(path, { method: 'POST', body: JSON.stringify(body) }), new URL(`https://share.katibstudio.com${path}`), deps)
    }
    const shown = async (created: typeof one) => {
      const path = `/p/${created.url.split('/p/')[1]!}/answers`
      return (await json((await handlePagesRequest(req(path), new URL(`https://share.katibstudio.com${path}`), deps))!)).answers
    }
    const yes = { key: 'c3b1f6f0-0000-4000-8000-000000000001', on: '4', said: 'approved', body: '', authorName: 'Lina', authorDir: 'ltr' }
    const first = await json((await post(one, yes))!)
    const again = await post(one, { ...yes, body: '' })
    expect(again?.status).toBe(201)
    expect(await json(again!)).toEqual(first)
    expect(JSON.stringify(first)).not.toContain(yes.key)
    expect(await shown(one)).toHaveLength(1)
    // Another key is another answer; the same one on another page is that page's own.
    await post(one, { ...yes, key: 'c3b1f6f0-0000-4000-8000-000000000002', said: 'change', body: 'Slide 6' })
    await post(other, yes)
    expect([(await shown(one)).length, (await shown(other)).length]).toEqual([2, 1])
    expect((await shown(one)).map(({ id }: { id: string }) => id)).not.toContain((await shown(other))[0].id)
    // Neither a short key nor one that is not text; and none is asked for, as older pages send.
    for (const key of ['short', 'x'.repeat(65), 7, null]) expect((await post(one, { ...yes, key }))?.status).toBe(400)
    const { key: _key, ...older } = yes
    expect((await post(one, older))?.status).toBe(201)
    expect((await post(one, older))?.status).toBe(201)
    expect(await shown(one)).toHaveLength(4)
  })

  it('Published on a sheet to post from: said and taken back with no name, and no word is taken with it (ADR 0258 point 14)', async () => {
    const { deps } = build()
    const created = await makePage(deps)
    const path = `/p/${created.url.split('/p/')[1]!}/answers`
    const ask = (init: Parameters<typeof req>[1] = {}) => handlePagesRequest(req(path, init), new URL(`https://share.katibstudio.com${path}`), deps)
    const post = (body: unknown) => ask({ method: 'POST', body: JSON.stringify(body) })
    const out = { on: 'post-1', said: 'published', body: '', authorName: '', authorDir: 'rtl' }
    expect((await post(out))?.status).toBe(201)
    expect((await post({ ...out, said: 'not-published' }))?.status).toBe(201)
    for (const bad of [{ ...out, body: 'here' }, { ...out, authorName: 'Reem' }, { ...out, said: 'gone' }, { ...out, on: '' }, { ...out, said: ['published'] }]) expect((await post(bad))?.status).toBe(400)
    // A yes still needs its name.
    expect((await post({ ...out, said: 'approved' }))?.status).toBe(400)
    expect((await json((await ask())!)).answers.map(({ said }: { said: string }) => said)).toEqual(['published', 'not-published'])
  })

  it('Update: the same address says the new words, an open page learns of it, and nobody is counted as having opened it', async () => {
    const { deps, clock, store } = build()
    const created = await makePage(deps)
    const token = created.url.split('/p/')[1]!
    const ask = (path: string, init: Parameters<typeof req>[1] = {}) => handlePagesRequest(req(path, init), new URL(`https://share.katibstudio.com${path}`), deps)
    const put = (body: unknown, key = created.ownerKey) => ask(`/api/pages/${created.id}`, { method: 'PUT', origin: ALLOWED[0], headers: { Authorization: `Bearer ${key}` }, body: JSON.stringify(body) })
    const writtenAt = async () => (await json((await ask(`/p/${token}/answers`))!)).writtenAt
    expect(await writtenAt()).toBe(created.createdAt)
    await ask(`/p/${token}`)
    clock.ms += 60_000

    expect((await put({ html: '<p>new</p>' }, 'wrong'))?.status).toBe(401)
    for (const bad of [{}, { html: '' }, { html: 5 }, { html: '<p>', lang: 'en' }, { html: 'x'.repeat(1_000_001) }]) expect((await put(bad))?.status).toBe(400)
    const updated = await put({ html: '<p>new</p>' })
    expect(updated?.status).toBe(200)
    expect(updated?.headers.get('Access-Control-Allow-Origin')).toBe(ALLOWED[0])
    const at = (await json(updated!)).writtenAt
    expect(Date.parse(at) - Date.parse(created.createdAt)).toBe(60_000)
    expect(await writtenAt()).toBe(at)
    expect(await (await ask(`/p/${token}?again`))!.text()).toBe('RENDERED:<p>new</p>')
    expect([...store.pages.values()][0]).toMatchObject({ openCount: 1, expiresAt: Date.parse(created.expiresAt) })

    // Once it is over it is not written again.
    await ask(`/api/pages/${created.id}/take-back`, { method: 'POST', origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } })
    expect((await put({ html: '<p>newer</p>' }))?.status).toBe(410)
    expect((await ask('/api/pages/none', { method: 'PUT', origin: ALLOWED[0], headers: { Authorization: 'Bearer x' }, body: JSON.stringify({ html: '<p>' }) }))?.status).toBe(404)
  })

  it('a browser may ask to Update, and is refused after sixty in an hour', async () => {
    const { deps } = build()
    const created = await makePage(deps)
    const put = () => handlePagesRequest(req(`/api/pages/${created.id}`, { method: 'PUT', origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` }, body: JSON.stringify({ html: '<p>again</p>' }) }), new URL(`https://share.katibstudio.com/api/pages/${created.id}`), deps)
    const before = await handlePagesRequest(req(`/api/pages/${created.id}`, { method: 'OPTIONS', origin: ALLOWED[0] }), new URL(`https://share.katibstudio.com/api/pages/${created.id}`), deps)
    expect(before?.headers.get('Access-Control-Allow-Methods')).toContain('PUT')
    for (let time = 0; time < 60; time += 1) expect((await put())?.status).toBe(200)
    expect((await put())?.status).toBe(429)
    // The sixty do not stand in the way of a new page.
    expect((await createPage(deps))?.status).toBe(201)
  })

  it('take-back then delete: comments stay readable by the owner after take-back, and vanish after delete', async () => {
    const { deps } = build()
    const created = await makePage(deps)
    const readToken = created.url.split('/p/')[1]!

    const commentReq: NewCommentRequest = {
      sectionId: 's1', quote: 'Hello', prefix: '', suffix: ' there.', start: 0, end: 5,
      body: 'Tighten this.', authorName: 'Sam', authorDir: 'ltr',
    }
    await handlePagesRequest(
      req(`/p/${readToken}/comments`, { method: 'POST', body: JSON.stringify(commentReq) }),
      new URL(`https://share.katibstudio.com/p/${readToken}/comments`),
      deps,
    )

    const takeBack = await handlePagesRequest(
      req(`/api/pages/${created.id}/take-back`, { method: 'POST', origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}/take-back`),
      deps,
    )
    expect(takeBack?.status).toBe(200)

    const goneToReader = await handlePagesRequest(req(`/p/${readToken}`), new URL(`https://share.katibstudio.com/p/${readToken}`), deps)
    expect(goneToReader?.status).toBe(410)

    const ownerComments = await handlePagesRequest(
      req(`/api/pages/${created.id}/comments`, { origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}/comments`),
      deps,
    )
    expect(ownerComments?.status).toBe(200)
    const { comments } = await json(ownerComments!)
    expect(comments).toHaveLength(1)

    const del = await handlePagesRequest(
      req(`/api/pages/${created.id}`, { method: 'DELETE', origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}`),
      deps,
    )
    expect(del?.status).toBe(200)

    const afterDelete = await handlePagesRequest(
      req(`/api/pages/${created.id}`, { origin: ALLOWED[0], headers: { Authorization: `Bearer ${created.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/${created.id}`),
      deps,
    )
    expect(afterDelete?.status).toBe(404)
  })
})

describe("the reader's routes", () => {
  it('GET /p/:token renders through the injected renderer on success', async () => {
    const { deps, rendered } = build()
    const created = await createPage(deps, { html: '<p>the real page</p>' })
    const body = await json(created!)
    const readToken = (body.url as string).split('/p/')[1]!

    const response = await handlePagesRequest(req(`/p/${readToken}`), new URL(`https://share.katibstudio.com/p/${readToken}`), deps)
    expect(response?.status).toBe(200)
    expect(await response!.text()).toBe('RENDERED:<p>the real page</p>')
    expect(rendered.calls).toHaveLength(1)
    expect(rendered.calls[0]!.forWhom).toBe('my editor')
    expect(rendered.calls[0]!.privacyUrl).toBe(PRIVACY_URL)
  })

  it('answers 404 for a token nobody ever issued, and 410 for one past its date', async () => {
    const { deps, clock } = build()
    const unknown = await handlePagesRequest(req('/p/never-issued'), new URL('https://share.katibstudio.com/p/never-issued'), deps)
    expect(unknown?.status).toBe(404)

    const created = await createPage(deps, { expiresInDays: 7 })
    const body = await json(created!)
    const readToken = (body.url as string).split('/p/')[1]!
    clock.advanceDays(8)
    const expired = await handlePagesRequest(req(`/p/${readToken}`), new URL(`https://share.katibstudio.com/p/${readToken}`), deps)
    expect(expired?.status).toBe(410)
  })

  it('lets a reader leave a comment with no account, and read the list back', async () => {
    const { deps } = build()
    const created = await createPage(deps)
    const body = await json(created!)
    const readToken = (body.url as string).split('/p/')[1]!

    const commentReq: NewCommentRequest = {
      sectionId: 's1', quote: 'Hello', prefix: '', suffix: ' there.', start: 0, end: 5,
      body: 'Make this punchier.', authorName: 'مها', authorDir: 'rtl',
    }
    const posted = await handlePagesRequest(
      req(`/p/${readToken}/comments`, { method: 'POST', body: JSON.stringify(commentReq) }),
      new URL(`https://share.katibstudio.com/p/${readToken}/comments`),
      deps,
    )
    expect(posted?.status).toBe(201)

    const listed = await handlePagesRequest(req(`/p/${readToken}/comments`), new URL(`https://share.katibstudio.com/p/${readToken}/comments`), deps)
    expect(listed?.status).toBe(200)
    const { comments } = await json(listed!)
    expect(comments).toHaveLength(1)
    expect(comments[0].authorName).toBe('مها')
    expect(comments[0].authorDir).toBe('rtl')
  })

  it('refuses a malformed comment as 400, and a comment on a gone page as 410', async () => {
    const { deps, clock } = build()
    const created = await createPage(deps, { expiresInDays: 7 })
    const body = await json(created!)
    const readToken = (body.url as string).split('/p/')[1]!

    const malformed = await handlePagesRequest(
      req(`/p/${readToken}/comments`, { method: 'POST', body: JSON.stringify({ nope: true }) }),
      new URL(`https://share.katibstudio.com/p/${readToken}/comments`),
      deps,
    )
    expect(malformed?.status).toBe(400)

    clock.advanceDays(8)
    const onGonePage = await handlePagesRequest(
      req(`/p/${readToken}/comments`, {
        method: 'POST',
        body: JSON.stringify({ sectionId: 's1', quote: 'Hello', prefix: '', suffix: '', start: 0, end: 5, body: 'x', authorName: 'x', authorDir: 'ltr' }),
      }),
      new URL(`https://share.katibstudio.com/p/${readToken}/comments`),
      deps,
    )
    expect(onGonePage?.status).toBe(410)
  })

  it('refuses a comment once the page already holds the maximum', async () => {
    const { deps, store } = build()
    const created = await createPage(deps)
    const body = await json(created!)
    const readToken = (body.url as string).split('/p/')[1]!
    store.comments.set(body.id, Array.from({ length: 200 }, (_, i) => ({
      id: `seed-${i}`, pageId: body.id, sectionId: 's1', quote: 'x', prefix: '', suffix: '',
      start: 0, end: 1, body: 'x', authorName: 'x', authorDir: 'ltr' as const, createdAt: 0,
    })))

    const response = await handlePagesRequest(
      req(`/p/${readToken}/comments`, {
        method: 'POST',
        body: JSON.stringify({ sectionId: 's1', quote: 'Hello', prefix: '', suffix: ' there.', start: 0, end: 5, body: 'x', authorName: 'x', authorDir: 'ltr' }),
      }),
      new URL(`https://share.katibstudio.com/p/${readToken}/comments`),
      deps,
    )
    expect(response?.status).toBe(409)
  })
})

describe('routes this unit does not own', () => {
  it('returns null so the caller can fall through to its own routing', async () => {
    const { deps } = build()
    expect(await handlePagesRequest(req('/live/abc'), new URL('https://share.katibstudio.com/live/abc'), deps)).toBeNull()
    expect(await handlePagesRequest(req('/'), new URL('https://share.katibstudio.com/'), deps)).toBeNull()
    expect(await handlePagesRequest(req('/p/'), new URL('https://share.katibstudio.com/p/'), deps)).toBeNull()
  })
})

describe('a method this unit does not offer on a route it does own', () => {
  it('refuses PATCH on /api/pages/:id, POST on /p/:token, and DELETE on /p/:token/comments', async () => {
    const { deps } = build()
    const created = await createPage(deps)
    const body = await json(created!)
    const readToken = (body.url as string).split('/p/')[1]!

    const patchOnPageById = await handlePagesRequest(
      req(`/api/pages/${body.id}`, { method: 'PATCH', origin: ALLOWED[0], headers: { Authorization: `Bearer ${body.ownerKey}` } }),
      new URL(`https://share.katibstudio.com/api/pages/${body.id}`),
      deps,
    )
    expect(patchOnPageById?.status).toBe(405)

    const postOnPublicPage = await handlePagesRequest(req(`/p/${readToken}`, { method: 'POST' }), new URL(`https://share.katibstudio.com/p/${readToken}`), deps)
    expect(postOnPublicPage?.status).toBe(405)

    const deleteOnComments = await handlePagesRequest(
      req(`/p/${readToken}/comments`, { method: 'DELETE' }),
      new URL(`https://share.katibstudio.com/p/${readToken}/comments`),
      deps,
    )
    expect(deleteOnComments?.status).toBe(405)
  })

  it('refuses an unrecognised path under /api/pages as 404, with CORS headers for an allowed origin', async () => {
    const { deps } = build()
    const response = await handlePagesRequest(
      req('/api/pages/x/y/z', { origin: ALLOWED[0] }),
      new URL('https://share.katibstudio.com/api/pages/x/y/z'),
      deps,
    )
    expect(response?.status).toBe(404)
    expect(response?.headers.get('Access-Control-Allow-Origin')).toBe(ALLOWED[0])
  })
})
