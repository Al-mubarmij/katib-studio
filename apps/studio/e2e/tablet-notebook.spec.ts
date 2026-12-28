/** THE NOTEBOOK ON A TABLET (ADR 0262 NB-1): the desk's list beside the page, by touch. */
import { expect, test } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { expectKept, NOTE, pageOf, seedNotes, shot, typeLines } from './notebookSeed'

test.use({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' })

test('a note is started, written and found by touch', async ({ page }) => {
  await openLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).tap()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, [NOTE.ar.first, NOTE.ar.other])
  await expectKept(page, [NOTE.ar.first, NOTE.ar.other])
  await shot(page, 'note')
  await seedNotes(page, 12)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: 'Notebook, 13 notes' }).tap()
  await expect(pageOf(page)).toContainText(NOTE.ar.first)
  await shot(page, 'notes')
})
