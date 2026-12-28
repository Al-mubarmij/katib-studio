/**
 * TWO NAMES INTO ONE, AND ONE BACK OUT, ON A PHONE (VD-3, ADR 0257; ADR 0246, the checks first):
 * the desk's acts (`namesMerge.spec.ts`) on the record of a name in Names and terms. The records
 * are `reference/patterns/two-names-into-one.md`, `the-instruments-on-a-phone.md` and
 * `the-navigation-stack.md`.
 *
 * Runs in the phone profiles, in an English project and an Arabic one: the sentence and Merge
 * under Rename in every document, the merged record, Undo in the notice, Back to the list; the
 * rename that merges; a spelling's menu as the phone's own, the split name pushed with its note
 * ready, Back, and Undo; every row a finger's size and nothing scrolling sideways.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { NAMES, NOTES, expectReadsFromTheLeft, storedJob, twoEntries, writeNamesProject, type NamesLanguage, type StoredName } from './namesPageSeed'
import { PHONE_SIZES, bar, expectNoSidewaysScroll, expectRows, expectTargets, openInstrument, openProjectByTouch, rows, toProjectScreen } from './phoneHelpers'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD3_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const title = (page: Page) => bar(page).getByRole('heading', { level: 1 })
const field = (page: Page, label: string) => page.locator('.phone-field').filter({ hasText: label }).first().locator('.phone-field__input')
const count = (page: Page) => page.locator('.phone-terms__count')
const spellings = (page: Page) => page.locator('.phone-keywords .ed-thread-label')
const offer = (page: Page) => page.locator('.phone-terms__merge')
const merge = (page: Page) => page.getByRole('button', { name: /^Merge: / })
const back = (page: Page) => bar(page).getByRole('button', { name: 'Back to Names and terms' })
const names = (page: Page) => rows(page).locator('.phone-item__line1')

async function openRecord(page: Page, language: NamesLanguage, name: string, lexicon: StoredName[] = twoEntries(language)): Promise<void> {
  await writeNamesProject(page, language, lexicon)
  await openProjectByTouch(page, NAMES[language].project)
  await toProjectScreen(page)
  await openInstrument(page, 'Names and terms')
  await names(page).filter({ hasText: new RegExp(`^${name}$`) }).tap()
  await expect(title(page)).toHaveText(name)
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = NAMES[language]
    const notes = NOTES[language]
    const both = `${notes.alias} · ${notes.word}`

    test.describe(`two names into one at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size })

      test('a name changed to a listed one: the sentence, Merge, Undo in its notice, and Back to one entry', async ({ page }) => {
        await openRecord(page, language, words.alias)
        const before = await storedJob(page)
        await expect(offer(page)).toHaveCount(0)
        await field(page, 'Word or name').fill(words.word)
        await field(page, 'Word or name').blur()
        await expect(offer(page)).toHaveText(`“${words.word}” is already a name here, so the two become one.`)
        await expectReadsFromTheLeft(offer(page))
        expect((await offer(page).boundingBox())!.x).toBeGreaterThanOrEqual(16)
        await expectRows(page.locator('.phone-item').filter({ has: merge(page) }))
        await expectNoSidewaysScroll(page, 'a merge offered')
        await merge(page).scrollIntoViewIfNeeded()
        await shot(page, `${language}-offer`)
        await merge(page).tap()

        await expect(offer(page)).toHaveCount(0)
        await expect(title(page)).toHaveText(words.word)
        await expect(field(page, 'What it is')).toHaveValue(both)
        await expect(spellings(page)).toHaveText([words.alias])
        await expect(count(page)).toHaveText('6 places in 2 documents')
        await expect(page.getByText(`Merged into “${words.word}”.`)).toBeVisible()
        await expectNoSidewaysScroll(page, 'a merged name')
        await shot(page, `${language}-merged`)
        expect((await storedJob(page)).text).toEqual(before.text)

        await page.getByRole('button', { name: 'Undo' }).tap()
        await expect(offer(page)).toHaveCount(1)
        await expect(field(page, 'What it is')).toHaveValue(notes.alias)
        await merge(page).tap()
        await back(page).tap()
        await expect(names(page)).toHaveText([words.word, words.absent])
        await expect.poll(async () => (await storedJob(page)).names).toEqual([
          { id: 'the-alias', word: words.word, note: both, aliases: [words.alias] },
          { id: 'the-absent', word: words.absent },
        ])
        await reloadInLibrary(page)
        await expect.poll(async () => (await storedJob(page)).names.length).toBe(2)
      })

      test('a listed name under Also written, and Rename in every document with a merge offered', async ({ page }) => {
        await openRecord(page, language, words.alias)
        await page.getByRole('button', { name: `Add a spelling of ${words.alias}` }).tap()
        await page.locator('.ed-thread-input').fill(words.word)
        await page.keyboard.press('Enter')
        await expect(offer(page)).toHaveText(`“${words.word}” is already a name here, so the two become one.`)
        await page.getByRole('button', { name: `Remove the spelling ${words.word}` }).tap()
        await expect(offer(page)).toHaveCount(0)

        await field(page, 'Word or name').fill(words.word)
        await page.getByRole('button', { name: 'Rename in every document' }).tap()
        await expect(page.getByRole('status').filter({ hasText: /Changed in 2 documents\./ })).toBeVisible()
        await expect(offer(page)).toHaveCount(0)
        await expect(spellings(page)).toHaveText([words.alias])
        await expect(count(page)).toHaveText('6 places in 2 documents')
        await expectNoSidewaysScroll(page, 'a name renamed and merged')
        await back(page).tap()
        await expect(names(page)).toHaveText([words.word, words.absent])
      })

      test('a spelling split out: its menu, the new name’s record ready for its note, Undo, and Back', async ({ page }) => {
        await openRecord(page, language, words.word, [
          { id: 'the-word', word: words.word, note: notes.word, aliases: [words.alias] },
          { id: 'the-absent', word: words.absent },
        ])
        await expect(count(page)).toHaveText('6 places in 2 documents')
        await expectTargets(page.locator('.phone-keywords'), 36)
        await spellings(page).tap()
        const menu = page.getByRole('menu', { name: words.alias })
        await expect(menu).toBeVisible()
        await expectTargets(menu)
        await expectNoSidewaysScroll(page, 'a spelling’s menu')
        await shot(page, `${language}-split-menu`)
        await menu.getByRole('menuitem', { name: 'Split into a separate name' }).tap()

        await expect(title(page)).toHaveText(words.alias)
        await expect(field(page, 'What it is')).toHaveValue('')
        await expect(field(page, 'What it is')).toBeFocused()
        await expect(count(page)).toHaveText('2 places in 2 documents')
        await expect(page.getByText(`Split “${words.alias}” out of “${words.word}”.`)).toBeVisible()
        await expectNoSidewaysScroll(page, 'a split name')
        await shot(page, `${language}-split`)

        // Undo: the record it came from, with the spelling back in it.
        await page.getByRole('button', { name: 'Undo' }).tap()
        await expect(title(page)).toHaveText(words.word)
        await expect(spellings(page)).toHaveText([words.alias])

        await spellings(page).tap()
        await page.getByRole('menuitem', { name: 'Split into a separate name' }).tap()
        await field(page, 'What it is').fill(notes.alias)
        await back(page).tap()
        await expect(names(page)).toHaveText([words.word, words.alias, words.absent])
        await expect.poll(async () => (await storedJob(page)).names[1]).toEqual({ id: expect.any(String) as unknown as string, word: words.alias, note: notes.alias })
      })
    })
  }
}
