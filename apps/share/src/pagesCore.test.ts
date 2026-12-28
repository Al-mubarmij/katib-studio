import { describe, expect, it } from 'vitest'
import type { CreatePageRequest, NewCommentRequest } from '@katib/core/handoffPage'
import { PagesCore } from './pagesCore'
import { FakeClock, InMemoryObjectStore, InMemoryPageStore, SequentialRandom } from './testSupport/pagesFakes'

function goodRequest(overrides: Partial<CreatePageRequest> = {}): CreatePageRequest {
  return {
    html: '<!doctype html><html><body><section data-section-id="s1"><pre class="script">Hello there.</pre></section></body></html>',
    forWhom: 'my editor',
    expiresInDays: 14,
    lang: 'en',
    dir: 'ltr',
    ...overrides,
  }
}

function goodComment(overrides: Partial<NewCommentRequest> = {}): NewCommentRequest {
  return {
    sectionId: 's1',
    quote: 'Hello',
    prefix: '',
    suffix: ' there.',
    start: 0,
    end: 5,
    body: 'Make this punchier.',
    authorName: 'Sam',
    authorDir: 'ltr',
    ...overrides,
  }
}

function build() {
  const store = new InMemoryPageStore()
  const clock = new FakeClock()
  const objects = new InMemoryObjectStore(clock)
  const random = new SequentialRandom()
  const core = new PagesCore(store, objects, clock, random)
  return { store, objects, clock, random, core }
}

describe('creating a page', () => {
  it('creates a page, stores its HTML, and hands back a URL and an owner key once', async () => {
    const { core, objects } = build()
    const outcome = await core.createPage(goodRequest(), 'ip-hash-1', 'https://share.katibstudio.com')
    expect(outcome.ok).toBe(true)
    if (!outcome.ok) return
    expect(outcome.response.url).toMatch(/^https:\/\/share\.katibstudio\.com\/p\/token-16-\d+$/)
    expect(outcome.response.ownerKey).toMatch(/^token-32-\d+$/)
    expect(outcome.response.createdAt).toBe('2026-09-17T00:00:00.000Z')
    expect(outcome.response.expiresAt).toBe('2026-10-01T00:00:00.000Z')
    expect([...objects.objects.values()]).toHaveLength(1)
  })

  it('refuses the 21st creation from the same IP hash inside one hour', async () => {
    const { core } = build()
    for (let i = 0; i < 20; i += 1) {
      const outcome = await core.createPage(goodRequest(), 'ip-hash-1', 'https://share.katibstudio.com')
      expect(outcome.ok).toBe(true)
    }
    const refused = await core.createPage(goodRequest(), 'ip-hash-1', 'https://share.katibstudio.com')
    expect(refused).toEqual({ ok: false, reason: 'rate-limited' })
  })

  it('does not rate-limit a different IP hash', async () => {
    const { core } = build()
    for (let i = 0; i < 20; i += 1) await core.createPage(goodRequest(), 'ip-hash-1', 'https://share.katibstudio.com')
    const outcome = await core.createPage(goodRequest(), 'ip-hash-2', 'https://share.katibstudio.com')
    expect(outcome.ok).toBe(true)
  })
})

describe("the owner's own view", () => {
  it('reads back the state of a page it made, and refuses a wrong or missing owner key', async () => {
    const { core } = build()
    const created = await core.createPage(goodRequest(), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')

    const state = await core.getPageState(created.response.id, created.response.ownerKey)
    expect(state).toEqual({
      ok: true,
      state: {
        id: created.response.id,
        createdAt: created.response.createdAt,
        expiresAt: created.response.expiresAt,
        takenBackAt: null,
        openCount: 0,
        lastOpenedAt: null,
        commentCount: 0,
      },
    })

    expect(await core.getPageState(created.response.id, 'wrong-key')).toEqual({ ok: false, reason: 'unauthorized' })
    expect(await core.getPageState('no-such-id', created.response.ownerKey)).toEqual({ ok: false, reason: 'not-found' })
  })

  it('takes a page back at once: the object is gone, the page is gone to a reader, comments stay for the owner', async () => {
    const { core, objects } = build()
    const created = await core.createPage(goodRequest(), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    const readToken = created.response.url.split('/p/')[1]!

    await core.addComment(readToken, goodComment())
    expect(await core.takeBack(created.response.id, created.response.ownerKey)).toEqual({ ok: true })

    expect(objects.objects.size).toBe(0)
    expect(await core.servePage(readToken)).toEqual({ ok: false, reason: 'gone' })

    const ownerComments = await core.getCommentsForOwner(created.response.id, created.response.ownerKey)
    expect(ownerComments.ok).toBe(true)
    if (ownerComments.ok) expect(ownerComments.comments).toHaveLength(1)
  })

  it('deletes everything: the page, its comments, and the stored HTML', async () => {
    const { core, store, objects } = build()
    const created = await core.createPage(goodRequest(), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    const readToken = created.response.url.split('/p/')[1]!
    await core.addComment(readToken, goodComment())

    expect(await core.deleteEverything(created.response.id, created.response.ownerKey)).toEqual({ ok: true })
    expect(store.pages.has(created.response.id)).toBe(false)
    expect(await store.countComments(created.response.id)).toBe(0)
    expect(objects.objects.size).toBe(0)
  })
})

describe("the reader's own view", () => {
  it('serves the stored HTML and counts the open', async () => {
    const { core } = build()
    const created = await core.createPage(goodRequest({ html: '<p>the actual page</p>' }), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    const readToken = created.response.url.split('/p/')[1]!

    const served = await core.servePage(readToken)
    expect(served).toEqual({ ok: true, page: expect.objectContaining({ id: created.response.id }), html: '<p>the actual page</p>', writtenAt: Date.parse(created.response.createdAt) })

    const state = await core.getPageState(created.response.id, created.response.ownerKey)
    expect(state.ok && state.state.openCount).toBe(1)
  })

  it('answers unknown for a token nobody ever made', async () => {
    const { core } = build()
    expect(await core.servePage('never-issued')).toEqual({ ok: false, reason: 'unknown' })
    expect(await core.listPublicComments('never-issued')).toEqual({ ok: false, reason: 'unknown' })
    expect(await core.addComment('never-issued', goodComment())).toEqual({ ok: false, reason: 'unknown' })
  })

  it('answers gone for a page whose date has passed, and refuses a new comment on it', async () => {
    const { core, clock } = build()
    const created = await core.createPage(goodRequest({ expiresInDays: 7 }), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    const readToken = created.response.url.split('/p/')[1]!
    clock.advanceDays(8)

    expect(await core.servePage(readToken)).toEqual({ ok: false, reason: 'gone' })
    expect(await core.listPublicComments(readToken)).toEqual({ ok: false, reason: 'gone' })
    expect(await core.addComment(readToken, goodComment())).toEqual({ ok: false, reason: 'gone' })
  })

  it('lets a reader leave a comment and read it back, without a name or account', async () => {
    const { core } = build()
    const created = await core.createPage(goodRequest(), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    const readToken = created.response.url.split('/p/')[1]!

    const added = await core.addComment(readToken, goodComment({ authorName: 'مها', authorDir: 'rtl' }))
    expect(added.ok).toBe(true)
    if (!added.ok) return
    expect(added.comment.authorName).toBe('مها')
    expect(added.comment.authorDir).toBe('rtl')

    const listed = await core.listPublicComments(readToken)
    expect(listed).toEqual({ ok: true, comments: [added.comment] })
  })

  it('takes a thousand presses on Published, and no more', async () => {
    const { core } = build()
    const created = await core.createPage(goodRequest(), 'ip-hash-1', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('not made')
    const token = created.response.url.split('/p/')[1]!
    const out = { on: 'a', said: 'published', body: '', authorName: '', authorDir: 'ltr' } as const
    for (let press = 0; press < 1_000; press += 1) expect((await core.addAnswer(token, out)).ok).toBe(true)
    expect(await core.addAnswer(token, out)).toEqual({ ok: false, reason: 'too-many' })
  })

  it('takes five hundred answers and no more, and one it has already even then', async () => {
    const { core } = build()
    const created = await core.createPage(goodRequest(), 'ip-hash-1', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('not made')
    const token = created.response.url.split('/p/')[1]!
    const yes = (at: number) => ({ key: `answer-with-a-key-${at}`, on: '1', said: 'approved', body: '', authorName: 'Lina', authorDir: 'ltr' }) as const
    for (let at = 0; at < 500; at += 1) expect((await core.addAnswer(token, yes(at))).ok).toBe(true)
    expect(await core.addAnswer(token, yes(500))).toEqual({ ok: false, reason: 'too-many' })
    expect((await core.addAnswer(token, yes(7))).ok).toBe(true)
  })

  it('refuses a comment past the per-page cap', async () => {
    const { core, store } = build()
    const created = await core.createPage(goodRequest(), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    const readToken = created.response.url.split('/p/')[1]!
    // Seed the store directly, past the cap, rather than looping 200 real inserts.
    store.comments.set(created.response.id, Array.from({ length: 200 }, (_, i) => ({
      id: `seed-${i}`, pageId: created.response.id, sectionId: 's1', quote: 'x', prefix: '', suffix: '',
      start: 0, end: 1, body: 'x', authorName: 'x', authorDir: 'ltr' as const, createdAt: 0,
    })))

    expect(await core.addComment(readToken, goodComment())).toEqual({ ok: false, reason: 'too-many' })
  })
})

describe('the daily purge', () => {
  it('deletes the R2 object of a page past its expiry, but keeps the row until the keep-after-end window passes', async () => {
    const { core, store, objects, clock } = build()
    const created = await core.createPage(goodRequest({ expiresInDays: 7 }), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')

    clock.advanceDays(8) // past expiry, not yet past the 30-day keep window
    await core.runScheduledPurge()
    expect(objects.objects.size).toBe(0)
    expect(store.pages.has(created.response.id)).toBe(true)

    clock.advanceDays(30) // now the keep-after-end window has passed too
    await core.runScheduledPurge()
    expect(store.pages.has(created.response.id)).toBe(false)
  })

  it('purges a taken-back page after the keep window, counted from the take-back, not the expiry', async () => {
    const { core, store, clock } = build()
    const created = await core.createPage(goodRequest({ expiresInDays: 90 }), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')
    await core.takeBack(created.response.id, created.response.ownerKey)

    clock.advanceDays(31)
    await core.runScheduledPurge()
    expect(store.pages.has(created.response.id)).toBe(false)
  })

  it('never purges a page that is neither expired nor taken back', async () => {
    const { core, store, clock } = build()
    const created = await core.createPage(goodRequest({ expiresInDays: 90 }), 'ip', 'https://share.katibstudio.com')
    if (!created.ok) throw new Error('expected creation to succeed')

    clock.advanceDays(60)
    await core.runScheduledPurge()
    expect(store.pages.has(created.response.id)).toBe(true)
  })

  it('trims old rate-limit buckets', async () => {
    const { core, store, clock } = build()
    await core.createPage(goodRequest(), 'ip-a', 'https://share.katibstudio.com')
    const oldHour = Math.floor(clock.nowMs() / 3_600_000)
    clock.advanceDays(3)
    await core.runScheduledPurge()
    expect(store.creations.has(`ip-a:${oldHour}`)).toBe(false)
  })
})
