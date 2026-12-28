/**
 * ONE NAME IN TWO FORMS, ON THE DESK (VD-4, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/one-name-in-two-forms.md`.
 *
 * The job: find a name written two ways, choose the form to keep, and change one place or all of
 * them. Read off the screen and out of the browser's library, in an English project and an Arabic
 * one, in the desk's three engines:
 *
 *  · Review writing lists the name once, with both counts, and nothing for a name inside a longer
 *    word or for ى beside ي;
 *  · Change, Change all, and one step of Undo each; what Arabic attaches to the name stays, and so
 *    does the bold;
 *  · the other form kept instead;
 *  · Ignore, after a save and a reload, until the name is written a third way;
 *  · Spelling variations, and a word of it added to Names and terms;
 *  · the forms on the name's page over two documents, and the change from there;
 *  · all of it from the keyboard.
 *
 * The phone's checks are `phone-names-in-two-forms.spec.ts`; the project is `twoFormsSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { expectReadsFromTheLeft, selectedWords, storedJob } from './namesPageSeed'
import { FORMS, boldText, inTwoForms, pageText, writeFormsProject, type FormsLanguage } from './twoFormsSeed'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD4_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const places = (count: number) => (count === 1 ? 'one place' : `${count} places`)
const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })
const chip = (page: Page, name: string) => shelf(page).getByRole('group', { name: 'Filter findings' }).getByRole('button', { name: new RegExp(`^${name}`) })
const finding = (page: Page, name: string, count?: string) => shelf(page).getByRole('button', { name: inTwoForms(name, count) })
const forms = (page: Page) => shelf(page).getByRole('group', { name: 'Choose preferred spelling' })
const form = (page: Page, text: string) => forms(page).getByRole('radio', { name: new RegExp(`^${text} · `) })
const lines = (page: Page) => shelf(page).locator('.ed-forms__place')
const changeOne = (page: Page, text: string) => shelf(page).getByRole('button', { name: `Change to “${text}”`, exact: true })
const changeAll = (page: Page, text: string) => shelf(page).getByRole('button', { name: `Change all to “${text}”`, exact: true })
const variations = (page: Page) => shelf(page).getByRole('button', { name: 'Spelling variations', exact: true })
const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')

async function open(page: Page, language: FormsLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: FORMS[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText(FORMS[language].bold.split(' ').at(-1)!)
}

async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)
const review = (page: Page) => menu(page, 'View', /^Review writing/)

/** Review writing run, and the name's finding open. */
async function openForms(page: Page, language: FormsLanguage): Promise<void> {
  await writeFormsProject(page, language)
  await open(page, language)
  await review(page)
  await finding(page, FORMS[language].word).click()
  await expect(forms(page)).toBeVisible()
}

/** The caret at the end of the writing. End is no way there: Firefox on a Mac scrolls with it. */
async function caretAtTheEnd(page: Page): Promise<void> {
  await page.locator('.ProseMirror .pc-para').last().click()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const last = [...document.querySelectorAll('.ProseMirror .pc-para')].at(-1)!
        const selection = getSelection()!
        const { focusNode: node, focusOffset: at } = selection
        selection.selectAllChildren(last)
        selection.collapseToEnd()
        return selection.focusNode === node && selection.focusOffset === at
      }),
    )
    .toBe(true)
  await page.waitForTimeout(250)
}

async function save(page: Page): Promise<void> {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText(/Saved/).first()).toBeVisible()
}

for (const language of ['en', 'ar'] as const) {
  const words = FORMS[language]

  test.describe(`one name in two forms, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('one finding with both counts, and none for a name inside a longer word or for another letter', async ({ page }) => {
      await openForms(page, language)
      await expect(chip(page, 'Names and terms')).toHaveText('Names and terms1')
      await expect(shelf(page).getByText(/different forms\./)).toHaveCount(1)
      await expectReadsFromTheLeft(shelf(page).locator('.ed-findings-msg', { hasText: 'different forms' }))
      await expect(form(page, words.word)).toBeChecked()
      await expect(forms(page).getByRole('radio')).toHaveCount(2)
      await expect(form(page, words.word)).toBeInViewport()
      await expect(lines(page).first()).toBeInViewport()
      await expect(forms(page).locator('label')).toHaveText([`${words.word} · ${places(words.kept)}`, `${words.other} · ${places(words.others)}`])
      // Only the places not in the form kept, each with the name in bold.
      await expect(lines(page).locator('strong')).toHaveText(Array(words.others).fill(words.other))
      await shot(page, `${language}-finding`)

      // A line goes to those very words.
      await lines(page).nth(1).click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(words.other)
      expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
      expect(await shelf(page).evaluate((dock) => [...dock.querySelectorAll('*')].every((part) => part.scrollWidth <= part.clientWidth + 1 || getComputedStyle(part).overflowX !== 'auto'))).toBe(true)
    })

    test('Change for one place, Change all for the rest, one step of Undo each', async ({ page }) => {
      await openForms(page, language)
      const before = await pageText(page)
      await changeOne(page, words.word).nth(1).click()
      await expect(lines(page)).toHaveCount(words.others - 1)
      await expect(form(page, words.word)).toHaveAccessibleName(`${words.word} · ${places(words.kept + 1)}`)
      expect(await boldText(page)).toBe(words.boldAfter)
      expect(await pageText(page)).toBe(before.replace(words.bold, words.boldAfter))
      await shot(page, `${language}-one-changed`)

      await changeAll(page, words.word).click()
      await expect(finding(page, words.word)).toHaveCount(0)
      expect(await pageText(page)).toBe(words.after)
      expect(await boldText(page)).toBe(words.boldAfter)
      await shot(page, `${language}-all-changed`)

      await undo(page)
      await expect.poll(() => pageText(page)).toBe(before.replace(words.bold, words.boldAfter))
      await undo(page)
      await expect.poll(() => pageText(page)).toBe(before)
      expect(await boldText(page)).toBe(words.bold)
      await shelf(page).getByRole('button', { name: 'Run again' }).click()
      await expect(chip(page, 'Names and terms')).toHaveText('Names and terms1')
    })

    test('the other form kept instead', async ({ page }) => {
      await openForms(page, language)
      await form(page, words.other).check()
      await expect(lines(page).locator('strong')).toHaveCount(words.keptLines)
      await changeAll(page, words.other).click()
      await expect(finding(page, words.word)).toHaveCount(0)
      expect(await pageText(page)).toBe(words.afterOther)
    })

    test('Ignore holds after a save and a reload, until the name is written a third way', async ({ page }) => {
      await openForms(page, language)
      await shelf(page).locator('.ed-findings-item', { hasText: 'different forms' }).getByRole('button', { name: 'Ignore this finding' }).click()
      await expect(finding(page, words.word)).toHaveCount(0)
      await save(page)
      await reloadInLibrary(page)
      await open(page, language)
      await review(page)
      await expect(chip(page, 'Ignored')).toBeVisible()
      await expect(finding(page, words.word)).toHaveCount(0)
      await chip(page, 'Ignored').click()
      await expect(shelf(page).locator('.ed-findings-item')).toContainText(words.word)

      await caretAtTheEnd(page)
      await page.keyboard.insertText(` ${words.third}`)
      await shelf(page).getByRole('button', { name: 'Run again' }).click()
      await expect(finding(page, words.word, 'three')).toHaveCount(0)
      await chip(page, 'All').click()
      await expect(finding(page, words.word, 'three')).toHaveCount(1)
    })

    test('Spelling variations: a word on no list in two forms, added to Names and terms and changed', async ({ page }) => {
      await writeFormsProject(page, language)
      await open(page, language)
      await review(page)
      await expect(finding(page, words.word)).toBeVisible()
      await variations(page).click()
      await expect(variations(page)).toHaveAttribute('aria-expanded', 'true')
      const [first, second] = words.phrase
      const row = shelf(page).getByRole('button', { name: inTwoForms(first) })
      await expect(row).toHaveCount(1)
      // The name on the list is a finding, and not here again.
      await expect(shelf(page).getByRole('list', { name: 'Spelling variations' }).getByRole('listitem').filter({ hasText: 'different forms' })).toHaveCount(1)
      await row.click()
      await expect(changeAll(page, first)).toHaveCount(0)
      await form(page, second).check()
      await shot(page, `${language}-variations`)
      await shelf(page).getByRole('button', { name: `Add to Names and terms: ${second}` }).click()

      // It is a name now: the same choice, as a finding, open, with its changes.
      await expect(chip(page, 'Names and terms')).toHaveText('Names and terms2')
      await expect(shelf(page).getByRole('list', { name: 'Spelling variations' })).toHaveCount(0)
      await expect(form(page, second)).toBeChecked()
      await expect(form(page, second)).toBeInViewport()
      await shot(page, `${language}-variation-added`)
      await changeAll(page, second).click()
      await expect(chip(page, 'Names and terms')).toHaveText('Names and terms1')
      expect(await pageText(page)).not.toContain(first)
      expect((await storedJob(page)).names.map((name) => name.word)).toContain(second)
    })

    test('a name’s page: its forms over both documents, and one changed in all of them', async ({ page }) => {
      await writeFormsProject(page, language)
      await open(page, language)
      const before = (await storedJob(page)).text
      await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Names and terms$/ }) }).click()
      await page.getByRole('button', { name: `Open ${words.word}`, exact: true }).click()
      const block = page.locator('.tm-forms')
      await expect(block).toContainText(inTwoForms(words.word))
      await expectReadsFromTheLeft(block.locator('p'))
      await expect(block.getByRole('listitem')).toHaveText([
        `${words.word}${places(words.kept + 1)} in 2 documents`,
        `${words.other}${places(words.others + 1)} in 2 documentsChange in every document`,
      ])
      await shot(page, `${language}-page`)
      await block.getByRole('button', { name: `Change in every document: ${words.other}` }).click()
      await expect(page.locator('.tm-result')).toContainText('Changed in 2 documents.')
      await expect(page.locator('.tm-result .ed-findings-kind')).toHaveText([places(words.others), 'one place'])
      await expect(block).toHaveCount(0)
      await shot(page, `${language}-page-changed`)
      // The other document is saved; the open one is changed on the page and undone from it.
      expect((await storedJob(page)).text).toEqual([before[0], words.secondAfter])
      await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words.project}$`) }) }).last().click()
      await expect.poll(() => pageText(page)).toBe(words.after)
      await undo(page)
      await expect.poll(() => pageText(page)).toBe(before[0])
    })

    test('from the keyboard: open, choose, change', async ({ page }) => {
      await writeFormsProject(page, language)
      await open(page, language)
      await review(page)
      await finding(page, words.word).focus()
      await page.keyboard.press('Enter')
      await expect(finding(page, words.word)).toHaveAttribute('aria-expanded', 'true')
      await form(page, words.word).focus()
      await page.keyboard.press('ArrowDown')
      await expect(form(page, words.other)).toBeChecked()
      await page.keyboard.press('ArrowUp')
      await expect(form(page, words.word)).toBeChecked()
      await page.keyboard.press(tabKey(page))
      await expect(lines(page).first()).toBeFocused()
      await page.keyboard.press(tabKey(page))
      await expect(changeOne(page, words.word).first()).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(lines(page)).toHaveCount(words.others - 1)
      // The next place's Change has the keyboard.
      await expect(changeOne(page, words.word).first()).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(lines(page)).toHaveCount(words.others - 2)
      await finding(page, words.word).press('Enter')
      await expect(forms(page)).toHaveCount(0)
    })
  })
}
