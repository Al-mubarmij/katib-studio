/**
 * A NAME'S OWN PAGE, ON THE DESK (VD-2, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/a-names-own-page.md`.
 *
 * The job: open a name and see every place the project's documents write it, in any of its
 * spellings, and go to any of them. Read off the screen, in an English project and an Arabic
 * one, in the desk's three engines:
 *
 *  · Open on a row of Names and terms, the row's cells still fields; the bar's Back to the list;
 *  · the places by document and section, each with its line and the word marked, and their count,
 *    a word in a section's title among them, and in Arabic a word with an attached و or ب;
 *  · Show more context, on and off;
 *  · another spelling added and taken away, and its places with it;
 *  · a press on a place, which selects those exact words, in the open document, in its title and
 *    in the other document;
 *  · the page after the open document changed, and after Rename in every document and its undo;
 *  · a name in no document, with nothing to toggle;
 *  · Pronunciation, only for a name a list has, going to that list in its document;
 *  · the other spellings after a save and a reload, and in the hand-off's list.
 *
 * The phone's checks are `phone-names-page.spec.ts`; the project is `namesPageSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { NAMES, selectedWords, storedJob, writeNamesProject, type NamesLanguage } from './namesPageSeed'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD2_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const treeRow = (page: Page, label: string) =>
  page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const places = (page: Page) => page.locator('.tm-place')
const count = (page: Page) => page.locator('.tm-places__count')
const goBack = (page: Page) => page.getByRole('button', { name: 'Back to Names and terms' })

async function openList(page: Page, language: NamesLanguage, secondIs?: string): Promise<void> {
  await writeNamesProject(page, language, undefined, secondIs)
  await page.locator('.project-card', { hasText: NAMES[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText(NAMES[language].first.other)
  await treeRow(page, 'Names and terms').click()
  await expect(page.getByRole('heading', { level: 1, name: 'Names and terms' })).toBeVisible()
}

async function openName(page: Page, language: NamesLanguage, word: string = NAMES[language].word, secondIs?: string): Promise<void> {
  await openList(page, language, secondIs)
  await page.getByRole('button', { name: `Open ${word}`, exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveValue(word)
}

async function addSpelling(page: Page, word: string, spelling: string): Promise<void> {
  await page.getByRole('button', { name: `Add a spelling of ${word}` }).click()
  await page.getByRole('combobox', { name: `Add a spelling of ${word}` }).or(page.getByRole('textbox', { name: `Add a spelling of ${word}` })).fill(spelling)
  await page.keyboard.press('Enter')
}

async function expectNoSideways(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
  expect(await page.locator('.tm-view').evaluate((view) => view.scrollWidth <= view.clientWidth)).toBe(true)
}

for (const language of ['en', 'ar'] as const) {
  const words = NAMES[language]

  test.describe(`a name's own page, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('Open on the row, the places with their lines, Show more context, and Back to the list', async ({ page }) => {
      await openList(page, language)
      // The row's cells are still fields beside its Open.
      await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveCount(2)
      await shot(page, `${language}-list`)
      await page.getByRole('button', { name: `Open ${words.word}`, exact: true }).click()
      await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveValue(words.word)

      await expect(count(page)).toHaveText('4 places in 2 documents')
      await expect(page.locator('.tm-places h3')).toHaveText([...words.titles])
      await expect(page.locator('.tm-places h4')).toHaveText([words.first.title, words.second.title])
      await expect(places(page)).toHaveCount(4)
      // The word is marked in each, and only the word: an attached و or ب stands outside it.
      await expect(page.locator('.tm-place strong')).toHaveText([words.word, words.word, words.word, words.word])
      await expect(places(page).nth(0)).toHaveText(words.first.title)
      await expect(places(page).nth(2)).toContainText(words.beforeSecond + words.word)
      await expect(places(page).nth(3)).toHaveText(words.second.body)

      // One line round the word, cut at whole words; then its whole paragraph; then the line again.
      await expect(places(page).nth(1)).not.toContainText(words.tail)
      await expect(places(page).nth(1)).toContainText('…')
      await shot(page, `${language}-many`)
      await page.getByRole('checkbox', { name: 'Show more context' }).check()
      await expect(places(page).nth(1)).toHaveText(words.first.paragraph)
      await shot(page, `${language}-many-whole`)
      await page.getByRole('checkbox', { name: 'Show more context' }).uncheck()
      await expect(places(page).nth(1)).not.toContainText(words.tail)

      // The writer's words run in their own direction; the page does not scroll sideways.
      // The headings over them stand at the same side as their lines.
      for (const line of [places(page).nth(1), page.locator('.tm-places h3').first(), page.locator('.tm-places h4').first()]) {
        expect(await line.evaluate((el) => getComputedStyle(el).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
      }
      await expectNoSideways(page)

      await goBack(page).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Names and terms' })).toBeVisible()
      await expect(places(page)).toHaveCount(0)
    })

    test('another spelling brings its places, and takes them when it is removed', async ({ page }) => {
      await openName(page, language)
      await expect(count(page)).toHaveText('4 places in 2 documents')
      await addSpelling(page, words.word, words.alias)
      await expect(count(page)).toHaveText('6 places in 2 documents')
      await expect(places(page).filter({ hasText: words.alias })).toHaveCount(2)
      await expect(page.locator('.tm-place strong', { hasText: words.alias })).toHaveCount(2)
      await page.getByRole('button', { name: `Remove the spelling ${words.alias}` }).click()
      await expect(count(page)).toHaveText('4 places in 2 documents')
      await expect(places(page).filter({ hasText: words.alias })).toHaveCount(0)
    })

    test('a place goes to those exact words: in a title, further down the open document, and in the other one', async ({ page }) => {
      await openName(page, language)
      await places(page).nth(2).click()
      await expect.poll(() => selectedWords(page)).toMatchObject({ words: words.word, heading: false })
      expect((await selectedWords(page)).before.endsWith(words.beforeSecond)).toBe(true)
      await expect(page.locator('.ProseMirror')).toBeFocused()
      await expect(page.locator('.tm-view')).toHaveCount(0)

      // Names and terms again: the same name's page, the place just gone to marked.
      await treeRow(page, 'Names and terms').click()
      await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveValue(words.word)
      await expect(page.locator('.tm-place[aria-current="true"]')).toHaveCount(1)
      await expect(places(page).nth(2)).toHaveAttribute('aria-current', 'true')

      // The title.
      await places(page).nth(0).click()
      await expect.poll(() => selectedWords(page)).toEqual({ words: words.word, before: '', heading: true })

      // The other document, which opens first.
      await treeRow(page, 'Names and terms').click()
      await places(page).nth(3).click()
      await expect(page.locator('.ProseMirror').first()).toContainText(words.second.body)
      await expect.poll(() => selectedWords(page)).toEqual({ words: words.word, before: words.beforeInSecond, heading: false })

      // Names and terms while a name's page shows is the list.
      await treeRow(page, 'Names and terms').click()
      await expect(page.locator('.tm-place')).toHaveCount(4)
      await treeRow(page, 'Names and terms').click()
      await expect(page.getByRole('heading', { level: 1, name: 'Names and terms' })).toBeVisible()
    })

    test('the places follow the open document: a word written over, and a rename and its undo', async ({ page }) => {
      await openName(page, language)
      await places(page).nth(1).click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(words.word)
      await page.keyboard.insertText('Atbara')
      await expect(page.locator('.ProseMirror').first()).toContainText('Atbara')
      await treeRow(page, 'Names and terms').click()
      await expect(count(page)).toHaveText('3 places in 2 documents')

      // Renamed: the count the act reports is the count the page showed, document by document.
      const field = page.getByRole('textbox', { name: 'Word or name' })
      await field.fill(words.renamed)
      await field.blur()
      await expect(count(page)).toHaveText('3 places in 2 documents')
      await page.getByRole('button', { name: `Rename in every document: ${words.renamed}` }).click()
      await expect(page.locator('.tm-result .ed-findings-kind')).toHaveText(['2 places', 'one place'])
      await expect(count(page)).toHaveText('3 places in 2 documents')
      await expect(page.locator('.tm-place strong')).toHaveText([words.renamed, words.renamed, words.renamed])

      // Undo takes back the open document's two, and the page follows it there.
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
      await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
      await expect(count(page)).toHaveText('one place in one document')
    })

    test('a rename leaves a page marked Final, says so before and after, and changes what is ticked there', async ({ page }) => {
      await openName(page, language, words.word, 'final')
      const field = page.getByRole('textbox', { name: 'Word or name' })
      const rename = page.getByRole('button', { name: `Rename in every document: ${words.renamed}` })
      const left = page.getByRole('region', { name: 'Not changed' }).locator('.fp-row').filter({ hasText: words.titles[1] })
      const second = async () => (await storedJob(page)).text[1]!
      await field.fill(words.renamed)
      await field.blur()
      await expect(left).toHaveCount(1)
      await expect(left).toContainText('Final')
      await expect(left.getByRole('checkbox')).not.toBeChecked()
      await shot(page, `${language}-final`)
      await rename.click()
      await expect(page.locator('.tm-result .ed-findings-kind')).toHaveText(['3 places'])
      expect(await second()).toContain(words.word)
      await left.getByRole('checkbox').check()
      await rename.click()
      await expect.poll(second).toContain(words.renamed)
      await expect(left).toHaveCount(0)
    })

    test('a name in no document says so, with nothing to toggle; Remove goes back to the list', async ({ page }) => {
      await openName(page, language, words.absent)
      await expect(page.getByText(`“${words.absent}” is not in any document.`)).toBeVisible()
      await expect(places(page)).toHaveCount(0)
      await expect(page.getByRole('checkbox', { name: 'Show more context' })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Open Pronunciation' })).toHaveCount(0)
      await shot(page, `${language}-none`)
      await page.getByRole('button', { name: `Remove ${words.absent}` }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Names and terms' })).toBeVisible()
      await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveCount(1)
      await expect(page.getByRole('textbox', { name: 'Word or name' })).toHaveValue(words.word)
    })

    test('Pronunciation goes to the list that says how the name is said, in its own document', async ({ page }) => {
      await openName(page, language)
      await expect(page.locator('.tm-view')).not.toContainText('khar-TOOM')
      await page.getByRole('button', { name: 'Open Pronunciation' }).click()
      await expect(page.locator('.dl-view').getByRole('heading', { name: 'Pronunciation' }).first()).toBeVisible()
      await expect(page.locator('input[value="khar-TOOM"]')).toBeVisible()
      await expect(page.locator('.ProseMirror').first()).toContainText(words.second.body)
    })

    test('the other spellings are there after a save and a reload, and in the hand-off', async ({ page }) => {
      await openName(page, language)
      await addSpelling(page, words.word, words.alias)
      await expect(count(page)).toHaveText('6 places in 2 documents')
      await page.keyboard.press('ControlOrMeta+s')
      await expect.poll(() => storedAliases(page)).toEqual([words.alias])
      await reloadInLibrary(page)
      await page.locator('.project-card', { hasText: words.project }).locator('.project-open').click()
      await treeRow(page, 'Names and terms').click()
      await page.getByRole('button', { name: `Open ${words.word}`, exact: true }).click()
      await expect(page.getByRole('button', { name: `Remove the spelling ${words.alias}` })).toBeVisible()
      await expect(count(page)).toHaveText('6 places in 2 documents')

      await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
      await treeRow(page, 'Editor handoff').click()
      const list = page.locator('.dl-handoff__part').filter({ has: page.getByRole('heading', { name: 'Names and terms' }) })
      await expect(list.locator('li').first()).toContainText(words.word)
      await expect(list.locator('li').first()).toContainText(new RegExp(`Also written: .?${words.alias}`))
      // The one with no other spelling says nothing of it.
      await expect(list.locator('li').nth(1)).toHaveText(words.absent)
    })
  })
}

/** The other spellings the browser's own library holds for the word. */
function storedAliases(page: Page): Promise<unknown> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const read = db.transaction('projects').objectStore('projects').get('names-project')
    const project = await new Promise<{ metadata: { lexicon: { aliases?: string[] }[] } }>((resolve, reject) => {
      read.onsuccess = () => resolve(read.result as { metadata: { lexicon: { aliases?: string[] }[] } })
      read.onerror = () => reject(read.error ?? new Error('the project was not read'))
    })
    db.close()
    return project.metadata.lexicon[0]?.aliases ?? null
  })
}
