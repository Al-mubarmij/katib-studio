import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { PagesCore } from './pagesCore'
import { handlePagesRequest, type PagesRouteDeps } from './pagesRoutes'
import { FakeClock, InMemoryObjectStore, InMemoryPageStore, SequentialRandom } from './testSupport/pagesFakes'

const STUDIO = 'https://app.katibstudio.com'
const jpeg = (length: number, mark = 0): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(length)
  bytes.set([0xff, 0xd8, 0xff, mark])
  return bytes
}
const nameOf = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')

async function page(html = '<p>words</p>') {
  const clock = new FakeClock()
  const objects = new InMemoryObjectStore(clock)
  const store = new InMemoryPageStore()
  const core = new PagesCore(store, objects, clock, new SequentialRandom())
  const deps: PagesRouteDeps = { core, allowedOrigins: [STUDIO], privacyUrl: '', renderPage: ({ html }) => new Response(html) }
  const ask = (path: string, init: RequestInit = {}) => {
    const url = new URL(`https://share.katibstudio.com${path}`)
    return handlePagesRequest(new Request(url, init), url, deps) as Promise<Response>
  }
  const made = await core.createPage({ html, forWhom: 'Lina', expiresInDays: 7, lang: 'en', dir: 'ltr' }, 'ip', 'https://share.katibstudio.com')
  if (!made.ok) throw new Error('not made')
  const { id, ownerKey, url } = made.response
  const owner = { Authorization: `Bearer ${ownerKey}`, Origin: STUDIO }
  const put = (bytes: Uint8Array<ArrayBuffer>, name = nameOf(bytes), headers: HeadersInit = owner) => ask(`/api/pages/${id}/pictures/${name}`, { method: 'PUT', headers, body: bytes })
  return { clock, objects, core, store, ask, id, ownerKey, owner, put, read: new URL(url).pathname }
}

describe('a page’s pictures (ADR 0258 point 4)', () => {
  it('are sent with its owner’s key, listed for them, and shown at the page’s own address', async () => {
    const { ask, id, owner, put, read } = await page()
    const one = jpeg(2_000)
    expect((await put(one)).status).toBe(200)
    expect(await (await ask(`/api/pages/${id}/pictures`, { headers: owner })).json()).toEqual({ pictures: [nameOf(one)] })
    const shown = await ask(`${read}/pictures/${nameOf(one)}`)
    expect([shown.status, shown.headers.get('Content-Type'), shown.headers.get('X-Content-Type-Options')]).toEqual([200, 'image/jpeg', 'nosniff'])
    expect(new Uint8Array(await shown.arrayBuffer())).toEqual(one)
    expect((await ask(`${read}/pictures/${'0'.repeat(64)}`)).status).toBe(404)
    expect((await ask(`${read}/pictures/words.html`)).status).toBe(404)
  })

  it('come from nobody else, and are JPEGs under the name their bytes give them', async () => {
    const { objects, put } = await page()
    const one = jpeg(100)
    expect((await put(one, nameOf(one), {})).status).toBe(401)
    expect((await put(one, nameOf(one), { Authorization: 'Bearer another' })).status).toBe(401)
    expect((await put(one, nameOf(one), { Authorization: 'Bearer another', Origin: 'https://else.example' })).status).toBe(403)
    expect((await put(one, nameOf(jpeg(101)))).status).toBe(400)
    const words = new Uint8Array(new TextEncoder().encode('<script>1</script>'))
    expect((await put(words)).status).toBe(400)
    expect(objects.pictures.size).toBe(0)
  })

  it('are held to a size each, and to a size for all of them; one sent twice is there once', async () => {
    const { objects, put } = await page()
    expect((await put(jpeg(HANDOFF_PAGE_LIMITS.pictureBytes + 1))).status).toBe(413)
    const fits = HANDOFF_PAGE_LIMITS.picturesBytes / HANDOFF_PAGE_LIMITS.pictureBytes
    for (let mark = 0; mark < fits; mark += 1) expect((await put(jpeg(HANDOFF_PAGE_LIMITS.pictureBytes, mark))).status).toBe(200)
    expect((await put(jpeg(HANDOFF_PAGE_LIMITS.pictureBytes, 0))).status).toBe(200)
    expect((await put(jpeg(4, 99))).status).toBe(413)
    expect(objects.pictures.size).toBe(fits)
  })

  it('go when the page is taken back, deleted or over, and when an Update has not named them for an hour', async () => {
    const [one, two] = [jpeg(10, 1), jpeg(10, 2)]
    const back = await page()
    await back.put(one)
    await back.core.takeBack(back.id, back.ownerKey)
    expect(back.objects.pictures.size).toBe(0)
    expect((await back.ask(`${back.read}/pictures/${nameOf(one)}`)).status).toBe(410)
    expect((await back.put(one)).status).toBe(410)

    const gone = await page()
    await gone.put(one)
    await gone.core.deleteEverything(gone.id, gone.ownerKey)
    expect(gone.objects.pictures.size).toBe(0)

    const over = await page()
    await over.put(one)
    over.clock.advanceDays(8)
    await over.core.runScheduledPurge()
    expect(over.objects.pictures.size).toBe(0)

    const again = await page()
    await again.put(one)
    await again.core.updatePage(again.id, again.ownerKey, '<p>words</p>', 'ip')
    expect(again.objects.pictures.size).toBe(1)
    again.clock.ms += 2 * 3_600_000
    await again.put(two)
    await again.core.updatePage(again.id, again.ownerKey, `<img data-picture="${nameOf(two)}">`, 'ip')
    expect([...again.objects.pictures.keys()].map((key) => key.split('/').at(-1))).toEqual([nameOf(two)])
  })

  it('go in one request with their page, however many there are', async () => {
    const { core, id, ownerKey, objects, put, clock } = await page()
    for (let at = 0; at < 12; at += 1) await put(jpeg(2_000, at))
    expect(objects.pictures.size).toBe(12)
    clock.advanceDays(8)
    await core.runScheduledPurge()
    expect([objects.pictures.size, objects.deletes]).toEqual([0, 1])
    await core.takeBack(id, ownerKey)
    expect(objects.deletes).toBe(2)
  })
})
