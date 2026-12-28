/**
 * A MEMBER'S FILE, OPENED BY ITS OWN ADDRESS (ADR 0254; the blindspots pass of 2026-10-09,
 * finding 4). The server serves a material's kept file from the origin that holds the session
 * cookie. The studio never opens that address in a tab (it fetches the bytes and shows them
 * from its own origin), but a member can, by pasting it. Before the fix, an HTML file kept by
 * any editor came back as `text/html`, with no `nosniff`, no `Content-Disposition` and no
 * policy, and ran as whoever opened it. Now:
 *  - an HTML file is saved (`Content-Disposition: attachment`), never shown, and nothing in it
 *    runs: the tab stays where it was and its title is untouched;
 *  - an image is shown in place, under the sandboxing policy, since a browser cannot run one.
 * The server is its own code (`shareStandIn.ts`, which answers with the real route's headers),
 * so what each engine does with those headers is what a writer's browser does. Three desk
 * engines, 1440×900.
 */
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { projectSeed, SERVER, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const CONTENT = { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' }

/** A one-pixel PNG, so an image document has a width to measure. */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')

async function signedInDesk(context: BrowserContext, server: ShareStandIn, person: StandInPerson): Promise<Page> {
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  return page
}

/** The file kept on the server under `key`, sent from the studio's own origin as the studio sends it. */
async function keepFile(page: Page, projectId: string, key: string, type: string, bytes: Buffer): Promise<string> {
  const address = `${SERVER}/api/projects/${projectId}/materials/files/${key}`
  const status = await page.evaluate(
    async ({ address, type, bytes }) => {
      const response = await fetch(address, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': type }, body: new Uint8Array(bytes) })
      return response.status
    },
    { address, type, bytes: [...bytes] },
  )
  expect(status).toBe(200)
  return address
}

test.describe("a member's file, opened by its own address", () => {
  let server: ShareStandIn
  test.beforeEach(({ baseURL }) => {
    server = new ShareStandIn(baseURL)
  })
  test.afterEach(() => {
    server.close()
  })

  test('an HTML file is saved, never shown, and nothing in it runs', async ({ browser }) => {
    const ana = server.person('ana')
    const id = await server.createProject(ana, projectSeed(CONTENT))
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, acceptDownloads: true })
    const page = await signedInDesk(context, server, ana)
    const html = Buffer.from('<!doctype html><title>pwned</title><script>document.title = "ran"; fetch("/api/account/export")</script>', 'utf8')
    const address = await keepFile(page, id, 'f-html', 'text/html', html)
    const before = page.url()

    const title = await page.title()
    // Chromium and Firefox report the download; WebKit under Playwright reports none for an
    // attachment a route answered, and there the page staying where it was is the proof (the
    // image below, through the same route, does navigate).
    const download = await Promise.race([page.waitForEvent('download').then((d) => d.suggestedFilename()), page.waitForTimeout(4000).then(() => null)])
    await page.goto(address).catch(() => null)
    if (download !== null) expect(download).toMatch(/^f-html(\.html)?$/)
    await page.waitForTimeout(500)
    expect(page.url()).toBe(before)
    expect(await page.title()).toBe(title)
    expect(await page.title()).not.toMatch(/pwned|ran/)
    // Nothing on the server's side was asked for by the file.
    expect(server.asked.filter((line) => line.includes('/api/account/export'))).toEqual([])
    await context.close()
  })

  test('an image is shown in place, under the sandbox', async ({ browser }) => {
    const ana = server.person('ana')
    const id = await server.createProject(ana, projectSeed(CONTENT))
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK })
    const page = await signedInDesk(context, server, ana)
    const address = await keepFile(page, id, 'f-png', 'image/png', PNG)

    const response = await page.goto(address)
    expect(response?.status()).toBe(200)
    expect(response?.headers()['content-disposition']).toBe('inline')
    expect(response?.headers()['content-security-policy']).toBe("default-src 'none'; sandbox")
    expect(response?.headers()['x-content-type-options']).toBe('nosniff')
    await expect.poll(() => page.evaluate(() => document.images[0]?.naturalWidth ?? 0)).toBe(1)
    await context.close()
  })
})
