/**
 * PDF AND WORD, IN A REAL BROWSER (ADR 0143).
 *
 * Three things only a real engine can settle, and jsdom cannot:
 *
 *  1. The `.docx` really downloads, and the bytes are a real Word file — extracted with
 *     an extractor that is not ours (`helpers.ts`'s `extractZip`) — the same
 *     independent-extractor discipline `coreflow.spec.ts` already applies to the
 *     Hand-off ZIP.
 *  2. The Word encoder is genuinely NOT fetched until the writer clicks the row — proved
 *     from the page's own resource timings, not inferred from the build output.
 *  3. The print stylesheet really does what it says: with the engine emulating print
 *     media, the app's own chrome computes to `display: none` and the sheet computes to
 *     `display: block`. No CSS-reading test can prove that; only a browser applying the
 *     cascade can.
 *
 * THE HONEST LIMIT, recorded rather than papered over: the print DIALOG cannot be
 * driven from here. It belongs to the operating system, Playwright cannot open or read
 * it, and `window.print()` is stubbed below precisely because an unstubbed call would
 * hang the run. So everything up to the dialog is proven and the dialog itself is a
 * human look — which is the same boundary the studio itself stops at (ADR 0027).
 */
import { test, expect, type Page } from '@playwright/test'
import { extractZip, newProject, typeInCanvas } from './helpers'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const LINE = 'A real opening line, typed by a real keyboard driver.'

/** Open File > Export > <row>. */
async function exportRow(page: Page, name: string): Promise<void> {
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: 'Export', exact: true }).click()
  await page.getByRole('menuitem', { name }).click()
}

/** Was the Word encoder's own chunk fetched by this page yet? */
const encoderLoaded = (page: Page) =>
  page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .some((entry) => entry.name.includes('exportDocx')),
  )

test('Export > Word downloads a real .docx, and its encoder arrives only on the click', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, LINE)
  await expect(page.locator('.ProseMirror').first()).toContainText('real opening line')

  // Nothing has asked for Word yet, so nothing about Word has been downloaded.
  expect(await encoderLoaded(page)).toBe(false)

  const downloadPromise = page.waitForEvent('download')
  await exportRow(page, 'Microsoft Word (.docx)')
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.docx$/)

  const dir = mkdtempSync(join(tmpdir(), 'katib-docx-'))
  const filePath = join(dir, download.suggestedFilename())
  await download.saveAs(filePath)

  // A `.docx` is a ZIP; an independent extractor is the only honest proof it is one.
  const outDir = join(dir, 'out')
  extractZip(filePath, outDir)
  const xml = readFileSync(join(outDir, 'word', 'document.xml'), 'utf8')
  expect(xml).toContain('real opening line')

  // And now it has been fetched — the lazy seam did its job on the click, not before.
  expect(await encoderLoaded(page)).toBe(true)
})

test('Export > PDF prints the manuscript, and the print stylesheet hides everything else', async ({
  page,
}) => {
  // The dialog is the OS's and would hang the run, so the call is counted instead.
  await page.addInitScript(() => {
    Object.defineProperty(window, 'print', {
      value: () => {
        ;(window as unknown as { __printCalls?: number }).__printCalls =
          ((window as unknown as { __printCalls?: number }).__printCalls ?? 0) + 1
      },
      configurable: true,
      writable: true,
    })
  })

  await newProject(page)
  await typeInCanvas(page, LINE)
  await exportRow(page, 'PDF (.pdf)')

  // Printing is fetched on the click, so the call follows it.
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __printCalls?: number }).__printCalls ?? 0))
    .toBe(1)

  // The sheet is still there — `afterprint` never fires against a stubbed dialog — so
  // the real cascade can be read off it.
  const sheet = page.locator('#katib-print-sheet')
  await expect(sheet).toHaveCount(1)
  await expect(sheet).toContainText('real opening line')
  // The tab title is the filename the dialog would have offered.
  expect(await page.title()).not.toContain(' ')

  await page.emulateMedia({ media: 'screen' })
  expect(await displayOf(page, '#katib-print-sheet')).toBe('none')
  expect(await displayOf(page, '#root')).not.toBe('none')

  await page.emulateMedia({ media: 'print' })
  expect(await displayOf(page, '#katib-print-sheet')).toBe('block')
  // The whole app — every menu, panel and toolbar — is off the page.
  expect(await displayOf(page, '#root')).toBe('none')

  await page.emulateMedia({ media: null })
})

function displayOf(page: Page, selector: string): Promise<string> {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel)
    return el ? getComputedStyle(el).display : 'missing'
  }, selector)
}
