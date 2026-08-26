/**
 * The PWA and persistence assertions from the data-safety phase (ADRs 0112–0115),
 * finally checked per-engine in real browsers. Engine facts recorded honestly:
 * - The service worker REGISTERS in all three engines under Playwright (measured
 *   2026-08-26 — the "Chromium-only" caveat in Playwright's docs concerns its SW
 *   network-interception API, not in-page registration).
 * - `navigator.storage.persist()` is never asserted TRUE: Firefox gates it behind a
 *   real permission prompt no automation can accept, Chromium decides by its own
 *   heuristics, WebKit by its own policy. What IS asserted is the studio's honesty
 *   contract (ADR 0114): the status bar says "Storage at risk" exactly when the
 *   browser reports non-persistent storage.
 */
import { test, expect } from '@playwright/test'

test('the service worker registers, activates, and controls the page after a reload', async ({
  page,
  browserName,
}) => {
  await page.goto('/')
  const state = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    const worker = reg.active
    if (!worker) return 'none'
    if (worker.state !== 'activated') {
      await new Promise((resolve) => {
        worker.addEventListener('statechange', () => worker.state === 'activated' && resolve(undefined))
        setTimeout(resolve, 10_000)
      })
    }
    return worker.state
  })
  expect(state).toBe('activated')
  await page.reload()
  const controlling = await page.evaluate(() => !!navigator.serviceWorker.controller)
  if (browserName === 'webkit') {
    // WebKit's controller timing under Playwright is its own; record the real answer
    // instead of skipping silently or asserting a value the engine does not promise.
    test.info().annotations.push({ type: 'webkit-sw-controlling', description: String(controlling) })
  } else {
    expect(controlling).toBe(true)
  }
})

test('storage: the app tells the truth about persistence (ADR 0114)', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /YouTube video/ }).click()
  await page.locator('.ProseMirror').first().waitFor()
  const persisted = await page.evaluate(() => navigator.storage.persisted())
  const statusText = await page.locator('.ed-statusbar').textContent()
  if (persisted) {
    expect(statusText).not.toContain('Storage at risk')
  } else {
    expect(statusText).toContain('Storage at risk')
  }
})

test('the web manifest is served and names the app', async ({ page, request }) => {
  await page.goto('/')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBeTruthy()
  const manifest = (await (await request.get(new URL(href!, page.url()).href)).json()) as {
    name: string
    display: string
    icons: unknown[]
  }
  expect(manifest.name).toContain('Katib')
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
})
