/**
 * The PWA and persistence assertions from the data-safety phase (ADRs 0112–0115),
 * finally checked per-engine in real browsers. Engine facts recorded honestly:
 * - The service worker REGISTERS in all three engines under Playwright (measured
 *   2026-08-26 — the "Chromium-only" caveat in Playwright's docs concerns its SW
 *   network-interception API, not in-page registration).
 * - `navigator.storage.persist()` is never asserted TRUE: Firefox gates it behind a
 *   real permission prompt no automation can accept, Chromium decides by its own
 *   heuristics, WebKit by its own policy. What IS asserted is the studio's honesty
 *   contract (ADR 0114): Preferences ▸ Backups states the browser's actual
 *   persistence answer. ADR 0162 removed the duplicate status-bar chip.
 */
import { test, expect } from '@playwright/test'
import { newProject } from './helpers'
import { openLibrary, reloadInLibrary } from './library'

test('the service worker registers, activates, and controls the page after a reload', async ({
  page,
  browserName,
}) => {
  await openLibrary(page)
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
  await reloadInLibrary(page)
  const controlling = await page.evaluate(() => !!navigator.serviceWorker.controller)
  if (browserName === 'webkit') {
    // WebKit's controller timing under Playwright is its own; record the real answer
    // instead of skipping silently or asserting a value the engine does not promise.
    test.info().annotations.push({ type: 'webkit-sw-controlling', description: String(controlling) })
  } else {
    expect(controlling).toBe(true)
  }
})

test('storage: Backups tells the truth about persistence (ADRs 0114, 0162)', async ({ page }) => {
  await newProject(page)
  // The bar is present, but storage belongs only in Backups (ADR 0162).
  const statusBar = page.locator('.ed-statusbar')
  await expect(statusBar).toBeVisible()
  await expect(statusBar).not.toContainText(/Storage (at risk|protected)/i)

  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Preferences/ }).click()
  await page.getByRole('tab', { name: 'Backups', exact: true }).click()
  const backups = page.getByRole('tabpanel', { name: 'Backups', exact: true })
  await expect(backups).toBeVisible()
  const persisted = await page.evaluate(() => navigator.storage.persisted())
  const storageFact = backups.locator('dt').filter({ hasText: /^This browser’s storage$/ }).locator('+ dd')
  await expect(storageFact).toContainText(
    persisted ? 'protected from being cleared automatically' : 'Not yet.',
  )
})

test('the web manifest is served and names the app', async ({ page, request }) => {
  await openLibrary(page)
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
