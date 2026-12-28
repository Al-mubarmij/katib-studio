import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'
import { openLibrary, reloadInLibrary } from './library'

/**
 * THE PROJECT FILE ARRIVES WHEN A FILE IS BEING MADE OR READ (ADR 0190) — the real
 * browser half. The jsdom guard (`src/app/ktbOnDemand.test.ts`) proves nothing
 * imports the archive statically; only a browser can show that opening the studio
 * never fetches it, that the export still writes a `.ktb` a writer can keep, and
 * that an interrupted Add-a-Copy is still finished on the next open.
 *
 * The File System Access pickers are removed for the run so both commands take their
 * Firefox/Safari fallback — a `<a download>` for the save, a hidden file input for
 * the open. That is a shipped path, not a test-only one, and it is the only way a
 * headless run can complete a dialog that would otherwise wait for a person.
 */

const ARCHIVE_CHUNK = /\/assets\/ktbArchive-.*\.js$/

async function withoutNativePickers(page: Page): Promise<void> {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
}

function trackArchiveRequests(page: Page): string[] {
  const seen: string[] = []
  page.on('request', (request) => {
    if (ARCHIVE_CHUNK.test(new URL(request.url()).pathname)) seen.push(request.url())
  })
  return seen
}

test('opening the studio and writing never fetches the project-file code', async ({ page }) => {
  const fetched = trackArchiveRequests(page)
  await newProject(page)
  await typeInCanvas(page, 'A line written before any file exists.')
  await page.waitForTimeout(500)
  expect(fetched).toEqual([])
})

test('Download a copy fetches it, then writes a real .ktb the studio can read back', async ({
  page,
}) => {
  await withoutNativePickers(page)
  const fetched = trackArchiveRequests(page)
  await newProject(page)
  await typeInCanvas(page, 'Kept in the file.')

  const download = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Download a copy/ }).click()
  const file = await download
  expect(fetched.length).toBeGreaterThan(0)

  expect(file.suggestedFilename()).toMatch(/\.ktb$/)

  // The file is a real v1 bundle carrying the line that was typed.
  const contents = await readFile(await file.path(), 'utf8')
  const bundle = JSON.parse(contents) as { ktbFormatVersion: number; app: string }
  expect(bundle.ktbFormatVersion).toBe(1)
  expect(bundle.app).toBe('katib-studio')
  expect(contents).toContain('Kept in the file.')
})

test('an interrupted Add-a-Copy is still finished on the next open', async ({ page }) => {
  // The startup check reads one localStorage key. With a journal present the rollback
  // code is fetched and the journal cleared; that is the whole recovery contract
  // (ADR 0141), and the reason the key lives in its own module.
  await newProject(page)
  const fetched = trackArchiveRequests(page)
  await page.evaluate(() => {
    localStorage.setItem(
      'katib.ktb-import-journal.v1',
      JSON.stringify({
        documentIds: [],
        projectIds: [],
        versions: {},
        cuts: {},
        takes: {},
        savedLines: [],
      }),
    )
  })
  await reloadInLibrary(page)
  // The reload lands on the Library, which is where the lifecycle recovery runs.
  await expect(page.getByRole('button', { name: /Add a Project Copy/ })).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('katib.ktb-import-journal.v1')), {
      timeout: 10_000,
    })
    .toBeNull()
  expect(fetched.length).toBeGreaterThan(0)
})

test('Add a Project Copy reads a real file back in', async ({ page }) => {
  await withoutNativePickers(page)
  await newProject(page)
  await typeInCanvas(page, 'The line that must survive a round trip.')

  const download = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Download a copy/ }).click()
  const saved = await (await download).path()

  await openLibrary(page)
  const fetched = trackArchiveRequests(page)
  await page.getByRole('button', { name: /Add a Project Copy/ }).click()
  // The fallback path puts a hidden `.ktb` input on the page; handing it the file is
  // what a writer's own Open dialog does.
  const input = page.locator('input[type="file"][accept=".ktb"]')
  await input.waitFor({ state: 'attached' })
  await input.setInputFiles(saved)

  await expect(page.getByText(/Imported 1 document/)).toBeVisible()
  expect(fetched.length).toBeGreaterThan(0)
})
