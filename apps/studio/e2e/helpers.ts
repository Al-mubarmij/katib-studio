/**
 * Shared steps for the real-browser suite (ADR 0126). Selectors here are the app's own
 * accessible names first, classes only where a name does not exist — the suite should
 * break when a writer-facing name breaks, not when a div moves.
 */
import { execFileSync } from 'node:child_process'
import { expect, type Page } from '@playwright/test'

/** Fresh project from the front door; lands in the editor with the canvas ready.
 * The way in is the launcher's corner "New project" control (§G16; ADR 0138 addendum),
 * generically named because the type choice is a second step. Since the Campaign joined
 * the packs (ADR 0158) there really are two kinds, so the control opens a menu and the
 * type is a second press; the branch below keeps working either way. */
export async function newProject(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  const typeMenu = page.getByRole('menu', { name: 'New project' })
  const offersTypes = await typeMenu
    .waitFor({ state: 'visible', timeout: 2000 })
    .then(() => true)
    .catch(() => false)
  if (offersTypes) {
    await typeMenu.getByRole('menuitem', { name: /YouTube video/ }).click()
  }
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/** Click into the canvas and wait until the DOM focus is really inside it — Firefox
 * needs the settle; typing before focus lands goes nowhere (real-driver fact, not
 * jsdom's). */
export async function focusCanvas(page: Page): Promise<void> {
  await page.locator('.ProseMirror').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
}

export async function typeInCanvas(page: Page, text: string): Promise<void> {
  await focusCanvas(page)
  await page.keyboard.type(text)
}

/** Where is the keyboard? Enough identity to assert trap containment and focus return. */
export const activeInfo = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement
    if (!el || el === document.body) return { tag: 'BODY', label: '', inDialog: false }
    return {
      tag: el.tagName,
      label: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30) ?? '',
      inDialog: !!el.closest('[role="dialog"]'),
    }
  })

/**
 * Extract a ZIP with an extractor that is not ours.
 *
 * `coreflow.spec.ts` and `scriptExport.spec.ts` both rest on the same discipline: the
 * studio writes its own ZIP bytes (`packages/core/src/zip.ts`) and never reads one back,
 * so the only honest proof an archive is real is a tool that knows nothing about it. That
 * tool used to be named directly as `/usr/bin/ditto`, which exists only on macOS, so the
 * two specs could not run anywhere else. Each platform's own is used instead; the
 * discipline is unchanged, only the assumption that everyone is on a Mac is gone.
 */
export function extractZip(zipPath: string, outDir: string): void {
  if (process.platform === 'darwin') {
    execFileSync('/usr/bin/ditto', ['-x', '-k', zipPath, outDir])
    return
  }
  execFileSync('unzip', ['-q', zipPath, '-d', outDir])
}
