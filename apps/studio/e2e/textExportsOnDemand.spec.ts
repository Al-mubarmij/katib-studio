/**
 * THE TEXT EXPORTS AND THE OLDER-WRITING IMPORT, FETCHED ON THE CLICK (ADR 0129, addendum
 * of 2026-10-16) — the real-browser half.
 *
 * Two paths left the entry in that unit: the serializers behind File ▸ Export's text rows
 * (`@katib/core/textExports`), and the reading and keeping of older files, which joined
 * the file-reading chunk (`shared/fileImports.ts`). A chunk boundary is what jsdom cannot
 * prove, since its module graph is already in memory. Here the browser fetches each file
 * over HTTP, so a wrong name, a missing export or a broken seam shows as a file that never
 * downloads or an import that never finishes. Each file holds an English line and an
 * Arabic one, so both languages are read back.
 */
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'
import { openLibrary } from './library'

const ENGLISH = 'A real opening line, typed by a real keyboard driver.'
const ARABIC = 'سطر عربي كتبه الكاتب بيده.'

const TEXT_EXPORTS_CHUNK = /\/assets\/textExports-.*\.js$/
const FILE_IMPORTS_CHUNK = /\/assets\/fileImports-.*\.js$/

function trackRequests(page: Page, chunk: RegExp): string[] {
  const seen: string[] = []
  page.on('request', (request) => {
    if (chunk.test(new URL(request.url()).pathname)) seen.push(request.url())
  })
  return seen
}

/** Open File > Export > <row>, and read back the file it downloads. */
async function exportText(page: Page, row: string): Promise<{ name: string; text: string }> {
  const downloading = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: 'Export', exact: true }).click()
  await page.getByRole('menuitem', { name: row }).click()
  const download = await downloading
  const path = await download.path()
  return { name: download.suggestedFilename(), text: await readFile(path, 'utf8') }
}

test('each text row of File ▸ Export downloads its file, and the serializers arrive on the first click', async ({ page }) => {
  const fetched = trackRequests(page, TEXT_EXPORTS_CHUNK)
  await newProject(page)
  await typeInCanvas(page, ENGLISH)
  await page.keyboard.press('Enter')
  await page.keyboard.type(ARABIC)
  await expect(page.locator('.ProseMirror').first()).toContainText(ARABIC)
  await page.waitForTimeout(300)
  expect(fetched).toEqual([])

  for (const [row, extension] of [
    ['Plain text (.txt)', '.txt'],
    ['Markdown (.md)', '.md'],
    ['Teleprompter script (.txt)', '.txt'],
    ['Script + sources (.md)', '.md'],
  ] as const) {
    const file = await exportText(page, row)
    expect(file.name.endsWith(extension), `${row} names its file ${file.name}`).toBe(true)
    expect(file.text, `${row} carries the English line`).toContain(ENGLISH)
    expect(file.text, `${row} carries the Arabic line`).toContain(ARABIC)
  }
  expect(fetched.length).toBeGreaterThan(0)
})

test('importing older writing on the desk keeps each file, and the reading arrives on the click', async ({ page }) => {
  const fetched = trackRequests(page, FILE_IMPORTS_CHUNK)
  await newProject(page)
  await openLibrary(page)
  await page.getByRole('button', { name: 'Import older writing (.txt, .md, .docx)…' }).click()
  const area = page.getByRole('region', { name: 'Import older writing' })
  await expect(area).toBeVisible()
  await page.waitForTimeout(300)
  expect(fetched).toEqual([])

  await area.locator('input[type="file"]').setInputFiles([
    { name: 'old-episode.txt', mimeType: 'text/plain', buffer: Buffer.from(`${ENGLISH}\n`) },
    { name: 'حلقة-قديمة.md', mimeType: 'text/markdown', buffer: Buffer.from(`## ${ARABIC}\n\n${ARABIC}\n`) },
  ])
  await area.getByRole('button', { name: 'Import files' }).click()
  await expect(area.getByText('2 imported; 0 not imported.')).toBeVisible()
  await expect(area.getByRole('listitem')).toHaveText([/old-episode\.txt — Imported\./, /حلقة-قديمة\.md — Imported\./])
  expect(fetched.length).toBeGreaterThan(0)
})
