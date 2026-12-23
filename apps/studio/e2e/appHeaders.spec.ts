/**
 * THE APP UNDER ITS OWN HEADER SET (ADR 0254). `public/_headers` gives every response of
 * app.katibstudio.com the site's security headers and a policy sized to what the app loads.
 * A policy too tight breaks a writer's studio silently (a font, the service worker, the
 * project server's socket, a kept file in a new tab), so this proves, in each desk engine
 * against the built bundle served the way its host serves it (`staticWithHeaders.ts`):
 *  - the response carries the set;
 *  - the studio starts, its service worker takes control, and its fonts load (the self-hosted
 *    reading face and the display face from Google's host);
 *  - the project server's two addresses pass the policy (a socket and a fetch reach the
 *    network: refused there, never by the policy);
 *  - a shared project opens on the stand-in, an image kept in it opens in a new tab from the
 *    app's own blob: address, and the page's one inline script ran (the theme was stamped
 *    before paint);
 *  - the read is recorded, and played back from the app's own blob: address, with the microphone
 *    given to the app's own page and to nothing else (VD-9); under the refusal the set carried
 *    before, Chromium, the engine that enforces it, may not use one;
 *  - and through all of it the engine reports no policy violation.
 * Three desk engines, 1440×900.
 */
import { fileURLToPath } from 'node:url'
import type { Server } from 'node:http'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { expectMicrophoneLetGo, played, withMicrophone } from './microphone'
import { PIECE, caretBefore, writePiece } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { serveDistWithHeaders } from './staticWithHeaders'

const PORT = Number(process.env.E2E_PORT ?? '4300') + 10
const DIST = fileURLToPath(new URL('../dist', import.meta.url))
/** Chromium and Firefox leave `http://localhost` alone under `upgrade-insecure-requests`;
 *  WebKit upgrades it (`staticWithHeaders.ts`), so its run is served over HTTPS, by address:
 *  the server listens on 127.0.0.1, and WebKit's first `https://localhost` ends in a TLS error
 *  where the other two engines fall back (seen 2026-10-09). */
const originFor = (browserName: string) => (browserName === 'webkit' ? `https://127.0.0.1:${PORT + 1}` : `http://localhost:${PORT}`)
const DESK = { width: 1440, height: 900 }
const CONTENT = { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' }
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')

declare global {
  interface Window {
    __cspViolations: string[]
  }
}

/** Every policy violation any page of the context reports, as "directive blocked-address". */
async function watchViolations(context: BrowserContext): Promise<{ page: Page; console: string[] }> {
  const consoleLines: string[] = []
  await context.addInitScript(() => {
    window.__cspViolations = []
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__cspViolations.push(`${event.violatedDirective} ${event.blockedURI}`)
    })
  })
  context.on('page', (page) => {
    page.on('console', (message) => {
      if (/content security policy|refused to/i.test(message.text())) consoleLines.push(message.text())
    })
  })
  const page = await context.newPage()
  return { page, console: consoleLines }
}

const violationsOf = (page: Page) => page.evaluate(() => window.__cspViolations)

async function addFileMaterial(page: Page, file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
  await page.locator('[data-materials-branch]').hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'From a file…' }).click()
  await (await chooser).setFiles(file)
}

test.describe('the app under its own header set', () => {
  const servers: Server[] = []
  test.beforeAll(async () => {
    servers.push(await serveDistWithHeaders(DIST, PORT), await serveDistWithHeaders(DIST, PORT + 1, { tls: true }))
  })
  test.afterAll(() => {
    for (const server of servers) server.close()
  })

  test('answers with the set; the studio, its service worker, its fonts and the project server\'s addresses all pass the policy', async ({ browser, browserName }) => {
    const origin = originFor(browserName)
    const context = await browser.newContext({ viewport: DESK, baseURL: origin, ignoreHTTPSErrors: true })
    const { page, console: consoleLines } = await watchViolations(context)
    const response = await page.goto(`${origin}/`)
    const headers = response!.headers()
    expect(headers['content-security-policy']).toContain("default-src 'none'")
    expect(headers['strict-transport-security']).toBe('max-age=63072000; includeSubDomains')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['x-frame-options']).toBe('DENY')

    // The library is on screen, the inline theme script ran before paint, and a new project
    // opens its page (`helpers.ts`'s `newProject`, with room for a loaded machine).
    await expect(page.getByRole('heading', { name: 'Katib Studio', level: 1 })).toBeVisible({ timeout: 20_000 })
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toMatch(/^(ink|paper)$/)
    await page.getByRole('button', { name: 'New project' }).click()
    const window = page.getByRole('dialog', { name: 'New project' })
    await window.getByRole('radio', { name: 'YouTube video', exact: true }).check()
    await window.getByRole('button', { name: 'Create' }).click()
    await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 20_000 })

    // The service worker takes control under `worker-src 'self'`.
    const worker = await page.evaluate(() =>
      Promise.race([
        navigator.serviceWorker.ready.then((registration) => (registration.active ? 'active' : 'registered, not active')),
        new Promise<string>((resolve) => setTimeout(() => resolve('not ready in 20 s'), 20_000)),
      ]),
    )
    expect(worker).toBe('active')

    // The reading face from this host, the display face from Google's: both load.
    expect(await page.evaluate(() => document.fonts.load('400 16px Newsreader').then((faces) => faces.length))).toBeGreaterThan(0)
    expect(await page.evaluate(() => document.fonts.load('400 16px Fraunces').then((faces) => faces.length))).toBeGreaterThan(0)

    // The project server's two addresses pass `connect-src`: the socket and the fetch reach
    // the network and are refused there (no sign-in, an unlisted origin), never by the policy.
    const socket = await page.evaluate(
      () =>
        new Promise<string>((resolve) => {
          try {
            const ws = new WebSocket('wss://share.katibstudio.com/api/projects/none/live?protocol=2')
            ws.onclose = () => resolve('closed')
            ws.onerror = () => resolve('errored')
          } catch (error) {
            resolve(`thrown: ${String(error)}`)
          }
        }),
    )
    expect(socket).toMatch(/^(closed|errored)$/)
    const fetched = await page.evaluate(() => fetch('https://share.katibstudio.com/api/switch').then((r) => `status ${r.status}`, (e) => `rejected ${String(e)}`))
    expect(fetched).not.toMatch(/Content Security Policy/i)

    expect(await violationsOf(page)).toEqual([])
    expect(consoleLines).toEqual([])
    await context.close()
  })

  test('a shared project opens, and a kept image opens in a new tab from the app\'s own address, under the policy', async ({ browser, browserName }) => {
    const origin = originFor(browserName)
    const standIn = new ShareStandIn(origin)
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, ignoreHTTPSErrors: true })
    const { page, console: consoleLines } = await watchViolations(context)
    const ana = standIn.person('ana')
    const id = await standIn.createProject(ana, projectSeed(CONTENT))
    standIn.signIn(context, ana)
    await standIn.attach(context)
    await page.goto(`${origin}/?project=${id}`)
    await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT.body, { timeout: 20_000 })

    await addFileMaterial(page, { name: 'map.png', mimeType: 'image/png', buffer: PNG })
    const pane = page.locator('.mr-pane')
    await expect(pane.locator('.mr-page__file')).toContainText('PNG image', { timeout: 20_000 })
    await pane.getByRole('button', { name: /More actions/ }).click()
    const [opened] = await Promise.all([context.waitForEvent('page'), page.getByRole('menuitem', { name: /^Open/ }).click()])
    // Firefox opens the tab at about:blank first, then takes it to the address.
    await opened.waitForURL(/^blob:/, { timeout: 20_000 })
    expect(opened.url()).toMatch(/^blob:/)
    await expect.poll(() => opened.evaluate(() => document.images[0]?.naturalWidth ?? 0)).toBe(1)

    expect(await violationsOf(page)).toEqual([])
    expect(consoleLines).toEqual([])
    await opened.close()
    await context.close()
    standIn.close()
  })

  test('the page may use the microphone, and a read is recorded and heard back; under the set as it was before, it may not', async ({ browser, browserName }) => {
    const origin = originFor(browserName)
    const visit = async (before?: string) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, baseURL: origin, ignoreHTTPSErrors: true })
      const { page, console: consoleLines } = await watchViolations(context)
      if (before) {
        await page.route(`${origin}/`, async (route) => {
          const response = await route.fetch()
          await route.fulfill({ response, headers: { ...response.headers(), 'permissions-policy': before } })
        })
      }
      await withMicrophone(page)
      await writePiece(page, 'en')
      const served = (await page.goto('/'))!.headers()['permissions-policy']
      // Asked of Chromium, the one engine that reads the header.
      const mayUse = await page.evaluate(() => (document as unknown as { featurePolicy?: { allowsFeature: (name: string) => boolean } }).featurePolicy?.allowsFeature('microphone'))
      return { context, page, served, mayUse, consoleLines }
    }
    if (browserName === 'chromium') {
      const before = await visit('camera=(), microphone=(), geolocation=()')
      expect(before.mayUse).toBe(false)
      await before.context.close()
    }

    const allowed = await visit()
    expect(allowed.served).toBe('camera=(), microphone=(self), geolocation=()')
    const { page } = allowed
    if (browserName === 'chromium') expect(allowed.mayUse).toBe(true)
    await page.locator('.project-card', { hasText: PIECE.en.project }).locator('.project-open').click()
    await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 20_000 })
    await page.getByRole('menuitem', { name: 'View', exact: true }).click()
    await page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: 'Record the read', exact: true }).click()
    const controls = page.getByRole('group', { name: 'Record the read', exact: true })
    await expect(controls.getByRole('status')).toHaveText('Recording', { timeout: 20_000 })
    await page.waitForTimeout(2000)
    await controls.getByRole('button', { name: 'Next', exact: true }).click()
    await controls.getByRole('button', { name: 'Close', exact: true }).click()
    await page.getByRole('dialog', { name: 'Keep this recording?' }).getByRole('button', { name: 'Yes', exact: true }).click()
    await expect(controls).toBeHidden()
    await expectMicrophoneLetGo(page)
    await page.locator('.ed-outline-open').first().click()
    await caretBefore(page, PIECE.en.sections[0].body.slice(0, 12))
    await page.getByRole('region', { name: 'Selected section' }).getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(() => played(page)).toBeGreaterThan(0.3)
    expect(await violationsOf(page)).toEqual([])
    expect(allowed.consoleLines).toEqual([])
    await allowed.context.close()
  })
})
