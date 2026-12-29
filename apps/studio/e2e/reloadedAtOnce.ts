/**
 * STARTED, AND THE PAGE RELOADED AT ONCE: the words are there after. A note is in no store until something is
 * typed in it (ADR 0262), so its first letters are what could be lost; a document and an idea are kept before
 * they are on the page. For the walk at the desk and the one on a phone. Not a `.spec` file.
 */
import { expect, test, type Dialog, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { signInWithCode } from './accountHelpers'
import { openLibrary } from './library'
import { caretAfter, expectKept, LANGUAGES, NOTE, notesKept, pageOf, typeLines } from './notebookSeed'
import { newProjectByTouch } from './phoneHelpers'
import { SHOW, standingDocuments, writeSeason } from './podcastSeed'
import { ShareStandIn } from './shareStandIn'

/** The writer goes on where a browser asks whether to leave unsaved words. */
async function reloadAtOnce(page: Page): Promise<void> {
  const goOn = (dialog: Dialog) => void dialog.accept()
  page.on('dialog', goOn)
  await page.reload()
  page.off('dialog', goOn)
}

export function startedAndReloaded(onPhone: boolean): void {
  const startNote = async (page: Page) => {
    if (onPhone) await page.getByRole('button', { name: 'New note' }).tap()
    else await page.getByRole('button', { name: /^Notebook/ }).click()
    await expect(pageOf(page)).toBeFocused()
  }
  for (const language of LANGUAGES) {
    const w = NOTE[language]
    test(`${language}: a note just started, and what was just added to it, is there after a reload`, async ({ page }) => {
      await openLibrary(page)
      await startNote(page)
      await typeLines(page, [w.first, w.second])
      // A line that comes whole in a millisecond is no person's: the first save has a quarter of a second.
      await page.waitForTimeout(250)
      await reloadAtOnce(page)
      await expect(pageOf(page).locator('p')).toHaveText([w.first, w.second])
      await expectKept(page, [w.first, w.second])

      await caretAfter(pageOf(page).locator('p').last())
      await typeLines(page, [` ${w.word}`])
      await reloadAtOnce(page)
      await expect(pageOf(page).locator('p')).toHaveText([w.first, `${w.second} ${w.word}`])
      await expectKept(page, [w.first, `${w.second} ${w.word}`])
    })

    test(`${language}: so are the first words of a new document, and of an idea`, async ({ page }) => {
      const backAgain = async (words: string) => {
        await reloadAtOnce(page)
        // At the desk a document's words wait for Save, and are offered back.
        if (!onPhone) await page.getByRole('button', { name: 'Restore', exact: true }).click()
        await expect(pageOf(page)).toContainText(words)
      }
      await openLibrary(page)
      await (onPhone ? newProjectByTouch(page) : newProject(page))
      await caretAfter(pageOf(page).locator('p').first())
      await typeLines(page, [w.first])
      await backAgain(w.first)

      await writeSeason(page, language, standingDocuments(language))
      const show = page.getByText(SHOW[language].show, { exact: true }).first()
      if (onPhone) {
        await show.tap()
        await page.locator('.phone-project-screen').getByRole('button', { name: 'Add', exact: true }).tap()
        await page.getByRole('menuitem', { name: 'New idea' }).tap()
      } else {
        await show.click()
        await page.getByRole('menuitem', { name: 'File', exact: true }).click()
        await page.getByRole('menuitem', { name: 'New idea', exact: true }).click()
      }
      await expect(page.locator('.ProseMirror h2')).toHaveCount(SHOW[language].ideas.length + 1)
      await expect(pageOf(page)).toBeFocused()
      await page.waitForTimeout(150)
      await typeLines(page, [w.word])
      await backAgain(w.word)
    })
  }

  test('signed in, the first note there is stays on the page as it goes to the account, and is there after a reload', async ({ page, context, baseURL }) => {
    test.setTimeout(120_000)
    const w = NOTE.en
    const server = new ShareStandIn(baseURL)
    const ana = server.person('ana')
    await server.attach(context)
    await openLibrary(page)
    await signInWithCode(page, 'ana@example.com')
    await startNote(page)
    const lines = [w.first, w.second, w.first, w.second, w.first, w.second]
    await typeLines(page, lines)
    await expect(pageOf(page).locator('p')).toHaveText(lines)
    // This device's copy of a project on the account has what is typed a second later (`COPY_AFTER_MS`, ADR 0236).
    await page.waitForTimeout(2000)
    await reloadAtOnce(page)
    await expect(pageOf(page).locator('p')).toHaveText(lines, { timeout: 30_000 })
    // It is the account's, and no copy of it is left as this browser's own.
    await expect.poll(() => notesKept(page), { timeout: 30_000 }).toEqual([])
    expect(server.ownedBy(ana).map(({ name }) => name)).toEqual(['Notebook'])
  })

  test('a note nothing was typed in is kept nowhere', async ({ page }) => {
    await openLibrary(page)
    await startNote(page)
    await reloadAtOnce(page)
    await expect(onPhone ? page.getByRole('button', { name: 'New note' }) : pageOf(page)).toBeVisible()
    expect(await notesKept(page)).toEqual([])
  })
}
