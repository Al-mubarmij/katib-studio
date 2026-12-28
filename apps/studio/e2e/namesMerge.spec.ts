/**
 * TWO NAMES INTO ONE, AND ONE BACK OUT, ON THE DESK (VD-3, ADR 0257; ADR 0246, the checks
 * first). The record is `reference/patterns/two-names-into-one.md`.
 *
 * The job: two entries in Names and terms are one person, so make them one without losing
 * anything; or a spelling under a name is someone else, so give it its own entry. Read off the
 * screen and out of the browser's library, in an English project and an Arabic one, in the
 * desk's three engines:
 *
 *  · a name changed to a listed one: the sentence before any press, then Merge, which keeps both
 *    notes and the old spelling, leaves the documents as they were, and lists both spellings'
 *    places; one undo; a save and a reload;
 *  · a listed name added under Also written, and one that is another entry's spelling;
 *  · Rename in every document with the merge offered: both documents change and the list holds
 *    the name once; one undo brings back both entries and the open document's words, and the
 *    offer with the old spelling still in hand;
 *  · the same from a row of the list, by a rename, by a row just added, and two that already hold
 *    one word, said once;
 *  · a spelling split out from its menu: its page, ready for its note, and one undo back to the
 *    page it came from; a save and a reload;
 *  · all of it from the keyboard.
 *
 * The phone's checks are `phone-names-merge.spec.ts`; the project is `namesPageSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { NAMES, NOTES, expectReadsFromTheLeft, storedJob, twoEntries, writeNamesProject, type NamesLanguage, type StoredName } from './namesPageSeed'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD3_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const treeRow = (page: Page, label: string) =>
  page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const count = (page: Page) => page.locator('.tm-places__count')
const word = (page: Page) => page.getByRole('textbox', { name: 'Word or name' })
const note = (page: Page) => page.getByRole('textbox', { name: 'What it is' })
const spellings = (page: Page) => page.locator('.tm-facts .ed-thread-label')
const offer = (page: Page) => page.locator('.tm-merge')
const merge = (page: Page) => page.getByRole('button', { name: /^Merge: / })
const goBack = (page: Page) => page.getByRole('button', { name: 'Back to Names and terms' })
const listHeading = (page: Page) => page.getByRole('heading', { level: 1, name: 'Names and terms' })
const alreadyAName = (name: string) => `“${name}” is already a name here, so the two become one.`
/** macOS WebKit's Tab stops at fields only; with Option it stops at every control. */
const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')

async function openList(page: Page, language: NamesLanguage, lexicon: StoredName[] = twoEntries(language)): Promise<void> {
  await writeNamesProject(page, language, lexicon)
  await reopenList(page, language)
}

async function reopenList(page: Page, language: NamesLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: NAMES[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText(NAMES[language].quiet.body)
  await treeRow(page, 'Names and terms').click()
  await expect(listHeading(page)).toBeVisible()
}

async function openName(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name: `Open ${name}`, exact: true }).click()
  await expect(word(page)).toHaveValue(name)
}

async function addSpelling(page: Page, name: string, spelling: string): Promise<void> {
  await page.getByRole('button', { name: `Add a spelling of ${name}` }).click()
  await page.locator('.ed-thread-input').fill(spelling)
  await page.keyboard.press('Enter')
}

async function undo(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
}

/** The words in the list's fields, row by row. */
const listed = (page: Page) => word(page).evaluateAll((fields) => fields.map((field) => (field as HTMLInputElement).value))

async function expectNoSideways(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
  expect(await page.locator('.tm-view').evaluate((view) => view.scrollWidth <= view.clientWidth)).toBe(true)
}

for (const language of ['en', 'ar'] as const) {
  const words = NAMES[language]
  const notes = NOTES[language]
  const both = `${notes.alias} · ${notes.word}`

  test.describe(`two names into one, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('a name changed to a listed one: Merge keeps both notes and the old spelling, and the documents as they were', async ({ page }) => {
      await openList(page, language)
      const before = await storedJob(page)
      await openName(page, words.alias)
      await expect(offer(page)).toHaveCount(0)
      await expect(count(page)).toHaveText('2 places in 2 documents')

      await word(page).fill(words.word)
      await expect(offer(page)).toContainText(alreadyAName(words.word))
      await expectReadsFromTheLeft(offer(page).locator('p'))
      await expectNoSideways(page)
      await shot(page, `${language}-offer`)
      await merge(page).click()

      await expect(offer(page)).toHaveCount(0)
      await expect(word(page)).toHaveValue(words.word)
      await expect(word(page)).toBeFocused()
      await expect(note(page)).toHaveValue(both)
      await expect(spellings(page)).toHaveText([words.alias])
      await expect(count(page)).toHaveText('6 places in 2 documents')
      await shot(page, `${language}-merged`)
      await expect.poll(async () => (await storedJob(page)).names).toEqual([
        { id: 'the-alias', word: words.word, note: both, aliases: [words.alias] },
        { id: 'the-absent', word: words.absent },
      ])
      expect((await storedJob(page)).text).toEqual(before.text)

      // One undo: both entries are back, and so is the offer.
      await undo(page)
      await expect(offer(page)).toContainText(alreadyAName(words.word))
      await expect(note(page)).toHaveValue(notes.alias)
      await goBack(page).click()
      expect(await listed(page)).toEqual([words.word, words.word, words.absent])

      // Merged again, saved and read back.
      await openNth(page, 0)
      await merge(page).click()
      await expect(note(page)).toHaveValue(both)
      await page.keyboard.press('ControlOrMeta+s')
      await expect.poll(async () => (await storedJob(page)).names.length).toBe(2)
      await reloadInLibrary(page)
      await reopenList(page, language)
      expect(await listed(page)).toEqual([words.word, words.absent])
      await openName(page, words.word)
      await expect(note(page)).toHaveValue(both)
      await expect(count(page)).toHaveText('6 places in 2 documents')
    })

    test('a listed name added under Also written, and a name that is another entry’s spelling', async ({ page }) => {
      await openList(page, language)
      await openName(page, words.word)
      await addSpelling(page, words.word, words.alias)
      await expect(offer(page)).toContainText(alreadyAName(words.alias))
      await merge(page).click()
      await expect(offer(page)).toHaveCount(0)
      await expect(note(page)).toHaveValue(`${notes.word} · ${notes.alias}`)
      await expect(spellings(page)).toHaveText([words.alias])
      await expect.poll(async () => (await storedJob(page)).names.map((entry) => entry.word)).toEqual([words.word, words.absent])

      // Another entry takes that spelling: it is a spelling of the name, and the sentence says so.
      await goBack(page).click()
      await openName(page, words.absent)
      await word(page).fill(words.alias)
      await expect(offer(page)).toContainText(`“${words.alias}” is already a spelling of “${words.word}”, so the two become one.`)
      await shot(page, `${language}-offer-of-a-spelling`)
      await merge(page).click()
      await expect(word(page)).toHaveValue(words.alias)
      await expect(spellings(page)).toHaveText([words.absent, words.word])
      await undo(page)
      await goBack(page).click()
      expect(await listed(page)).toEqual([words.word, words.alias])
    })

    test('Rename in every document with a merge offered changes both documents and leaves one entry; one undo takes it back', async ({ page }) => {
      await openList(page, language)
      await openName(page, words.alias)
      await word(page).fill(words.word)
      await expect(offer(page)).toContainText(alreadyAName(words.word))
      await page.getByRole('button', { name: `Rename in every document: ${words.word}` }).click()

      await expect(page.locator('.tm-result .ed-findings-kind')).toHaveText(['one place', 'one place'])
      await expect(offer(page)).toHaveCount(0)
      await expect(note(page)).toHaveValue(both)
      await expect(spellings(page)).toHaveText([words.alias])
      await expect(count(page)).toHaveText('6 places in 2 documents')
      await expect(page.locator('.tm-place strong', { hasText: words.alias })).toHaveCount(0)
      await expect(page.getByRole('button', { name: `Rename in every document: ${words.word}` })).toBeDisabled()
      await shot(page, `${language}-renamed-and-merged`)
      expect((await storedJob(page)).text[1]).not.toContain(words.alias)

      // One undo: both entries, and the open document's words. The other one is saved (ADR 0225).
      await undo(page)
      await expect(offer(page)).toContainText(alreadyAName(words.word))
      await expect(note(page)).toHaveValue(notes.alias)
      await expect(spellings(page)).toHaveCount(0)
      await expect(page.locator('.tm-place strong', { hasText: words.alias })).toHaveCount(1)
      // The old spelling is still in hand: a merge now keeps it, and the rename can be run again.
      await expect(page.getByRole('button', { name: `Rename in every document: ${words.word}` })).toBeEnabled()
      await merge(page).click()
      await expect(spellings(page)).toHaveText([words.alias])
      await expect(page.getByRole('button', { name: `Rename in every document: ${words.word}` })).toBeEnabled()
    })

    test('from a row of the list: said once, beside the row being changed, and never the name twice', async ({ page }) => {
      await openList(page, language)
      await word(page).nth(0).fill(words.word)
      await expect(offer(page)).toHaveCount(1)
      await expect(page.locator('.tm-row').nth(0).locator('.tm-merge')).toContainText(alreadyAName(words.word))
      await expectNoSideways(page)
      await shot(page, `${language}-list-offer`)
      await merge(page).click()
      expect(await listed(page)).toEqual([words.word, words.absent])
      await expect(word(page).nth(0)).toBeFocused()
      await expect(note(page).nth(0)).toHaveValue(both)
      await undo(page)
      expect(await listed(page)).toEqual([words.word, words.word, words.absent])

      // The row's own rename says and does the same.
      await page.locator('.tm-row').nth(0).getByRole('button', { name: `Rename in every document: ${words.word}` }).click()
      await expect(page.locator('.tm-result .ed-findings-kind')).toHaveText(['one place', 'one place'])
      expect(await listed(page)).toEqual([words.word, words.absent])
      await undo(page)
      await expect.poll(() => listed(page)).toEqual([words.word, words.word, words.absent])

      // The absent name's row, changed to the same one: three become one.
      await word(page).nth(2).fill(words.word)
      await expect(page.locator('.tm-row').nth(2).locator('.tm-merge')).toContainText(`“${words.word}” is already a name here, so the three become one.`)
    })

    test('a row just added with a listed name, and two rows that already hold one word', async ({ page }) => {
      await openList(page, language)
      await page.getByRole('button', { name: 'Add a word' }).click()
      await word(page).nth(3).fill(words.word)
      await expect(offer(page)).toHaveCount(1)
      const button = merge(page)
      const top = (await button.boundingBox())!.y
      await word(page).nth(3).blur()
      // The field left, and the sentence stands where it stood, under the last of the two.
      await expect(offer(page)).toHaveCount(1)
      expect((await button.boundingBox())!.y).toBe(top)
      await button.click()
      expect(await listed(page)).toEqual([words.alias, words.absent, words.word])
      await expect(note(page).nth(2)).toHaveValue(notes.word)
    })

    test('a spelling split out opens as a name of its own; one undo returns to the page it came from', async ({ page }) => {
      await openList(page, language, [
        { id: 'the-word', word: words.word, note: notes.word, aliases: [words.alias, words.renamed] },
        { id: 'the-absent', word: words.absent },
      ])
      await openName(page, words.word)
      await expect(count(page)).toHaveText('6 places in 2 documents')
      await spellings(page).filter({ hasText: words.alias }).click()
      const menu = page.getByRole('menu', { name: words.alias })
      await expect(menu).toBeVisible()
      await shot(page, `${language}-split-menu`)
      await menu.getByRole('menuitem', { name: 'Split into a separate name' }).click()

      // Its own page, its note empty and ready.
      await expect(word(page)).toHaveValue(words.alias)
      await expect(note(page)).toHaveValue('')
      await expect(note(page)).toBeFocused()
      await expect(spellings(page)).toHaveCount(0)
      await expect(offer(page)).toHaveCount(0)
      await expect(count(page)).toHaveText('2 places in 2 documents')
      await shot(page, `${language}-split`)
      await goBack(page).click()
      expect(await listed(page)).toEqual([words.word, words.alias, words.absent])
      await openName(page, words.word)
      await expect(spellings(page)).toHaveText([words.renamed])
      await expect(count(page)).toHaveText('4 places in 2 documents')

      // One undo, from the new name's own page: its entry is gone, and the page it came from shows.
      await goBack(page).click()
      await undo(page)
      expect(await listed(page)).toEqual([words.word, words.absent])
      await openName(page, words.word)
      await spellings(page).filter({ hasText: words.alias }).click()
      await page.getByRole('menuitem', { name: 'Split into a separate name' }).click()
      await expect(note(page)).toBeFocused()
      await undo(page)
      await expect(word(page)).toHaveValue(words.word)
      await expect(spellings(page)).toHaveText([words.alias, words.renamed])
      await expect(count(page)).toHaveText('6 places in 2 documents')

      // Split with its note written, saved and read back.
      await spellings(page).filter({ hasText: words.alias }).click()
      await page.getByRole('menuitem', { name: 'Split into a separate name' }).click()
      await note(page).fill(notes.alias)
      await page.keyboard.press('ControlOrMeta+s')
      await expect.poll(async () => (await storedJob(page)).names).toEqual([
        { id: 'the-word', word: words.word, note: notes.word, aliases: [words.renamed] },
        { id: expect.any(String) as unknown as string, word: words.alias, note: notes.alias },
        { id: 'the-absent', word: words.absent },
      ])
      await reloadInLibrary(page)
      await reopenList(page, language)
      expect(await listed(page)).toEqual([words.word, words.alias, words.absent])
      await openName(page, words.alias)
      await expect(note(page)).toHaveValue(notes.alias)
    })

    test('the keyboard alone: Merge, a spelling’s menu, the split and its undo', async ({ page }) => {
      await openList(page, language)
      await page.getByRole('button', { name: `Open ${words.alias}`, exact: true }).focus()
      await page.keyboard.press('Enter')
      await expect(word(page)).toHaveValue(words.alias)
      const tab = tabKey(page)
      const tabTo = async (there: () => Promise<boolean>) => {
        for (let presses = 0; presses < 25 && !(await there()); presses += 1) await page.keyboard.press(tab)
        expect(await there()).toBe(true)
      }
      const on = (selector: string) => () => page.evaluate((wanted) => document.activeElement?.matches(wanted) === true, selector)
      await word(page).focus()
      await page.keyboard.press('ControlOrMeta+a')
      await page.keyboard.insertText(words.word)
      await tabTo(on('.tm-merge button'))
      await page.keyboard.press('Enter')
      await expect(note(page)).toHaveValue(both)
      await expect(word(page)).toBeFocused()

      await tabTo(on('.ed-thread-label'))
      await page.keyboard.press('Enter')
      const menu = page.getByRole('menu', { name: words.alias })
      await expect(menu.getByRole('menuitem')).toBeFocused()
      // It opens under the chip, not in a corner of the window.
      const [chip, box] = [(await spellings(page).boundingBox())!, (await menu.boundingBox())!]
      expect(Math.abs(box.y - (chip.y + chip.height))).toBeLessThan(16)
      expect(Math.abs(box.x - chip.x)).toBeLessThan(16)
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      await expect(spellings(page)).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(menu.getByRole('menuitem')).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(word(page)).toHaveValue(words.alias)
      await expect(note(page)).toBeFocused()
      await page.keyboard.press('ControlOrMeta+z')
      await expect(word(page)).toHaveValue(words.word)
      await expect(spellings(page)).toHaveText([words.alias])
    })
  })
}

/** Open the nth row's page, where two rows hold one word. */
async function openNth(page: Page, index: number): Promise<void> {
  await page.locator('.tm-row').nth(index).getByRole('button', { name: /^Open / }).click()
  await expect(goBack(page)).toBeVisible()
}
