/**
 * ONE NAME IN TWO FORMS, ON A PHONE (VD-4, ADR 0257; ADR 0246, the checks first): the desk's acts
 * (`namesInTwoForms.spec.ts`) in Review writing's sheet and on the record of a name. The records
 * are `reference/patterns/one-name-in-two-forms.md`, `a-finding-at-the-pages-foot.md` and
 * `the-navigation-stack.md`.
 *
 * Runs in the phone profiles at 375 and 430, in an English project and an Arabic one: the kind and
 * its name, the forms and their counts, the round over the places with its fix, Change all from
 * More and from the page, one Undo each; Ignore after a reload; Spelling variations and its add;
 * the forms on the name's record; every row a finger's size and nothing scrolling sideways.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { storedJob } from './namesPageSeed'
import { openDocumentMore, tapWords } from './phoneDocument'
import { PHONE_SIZES, bar, expectNoSidewaysScroll, expectRows, expectTargets, isMacDevice, openInstrument, openProjectByTouch, rows, toProjectScreen } from './phoneHelpers'
import { FORMS, inTwoForms, pageText, writeFormsProject, type FormsLanguage } from './twoFormsSeed'
import { reloadInLibrary } from './library'

const SHOTS = process.env.VD4_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const places = (count: number) => (count === 1 ? 'one place' : `${count} places`)
const sheet = (page: Page) => page.locator('.phone-review')
const findingBar = (page: Page) => page.locator('.phone-finding-bar')
const line = (scope: Locator, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })
const answers = (page: Page) => sheet(page).locator('.phone-options .phone-item')
const answer = (page: Page, text: string) => answers(page).filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${text}$`) }) })
const placeRows = (page: Page) => sheet(page).locator('.phone-forms__place')

async function openReview(page: Page): Promise<void> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Review writing', exact: true }).tap()
  await expect(sheet(page)).toBeVisible()
  await page.waitForTimeout(400)
}

async function openProject(page: Page, language: FormsLanguage): Promise<void> {
  await writeFormsProject(page, language)
  await openProjectByTouch(page, FORMS[language].project)
}

/** The sheet at the page of the name's forms. */
async function openForms(page: Page, language: FormsLanguage): Promise<void> {
  await openProject(page, language)
  await openReview(page)
  await line(sheet(page), /^Names and terms/).tap()
  await line(sheet(page), inTwoForms(FORMS[language].word)).tap()
  await expect(answers(page)).toHaveCount(2)
}

/** Undo by its keys, the same step as its button on the keyboard's bar (`phone-keyboard-bar.spec.ts`). */
async function undo(page: Page): Promise<void> {
  await tapWords(page.locator('.ProseMirror .pc-para').first())
  await page.keyboard.press((await isMacDevice(page)) ? 'Meta+z' : 'Control+z')
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = FORMS[language]

    test.describe(`one name in two forms at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size })

      test('the forms and their counts; a place at the page’s foot, its fix, and the next', async ({ page }) => {
        await openForms(page, language)
        const before = await pageText(page)
        await expect(answers(page).locator('.phone-item__line1')).toHaveText([words.word, words.other])
        await expect(answers(page).locator('.phone-item__line2')).toHaveText([places(words.kept), places(words.others)])
        await expect(placeRows(page).locator('strong')).toHaveText(Array(words.others).fill(words.other))
        await expectRows(sheet(page).locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'the forms of a name')
        await shot(page, `${language}-forms`)

        await placeRows(page).nth(1).tap()
        await expect(findingBar(page)).toBeVisible()
        await expect(findingBar(page)).toContainText(inTwoForms(words.word))
        await expectTargets(findingBar(page))
        await expectNoSidewaysScroll(page, 'a place at the page’s foot')
        await shot(page, `${language}-bar`)
        await findingBar(page).getByRole('button', { name: `Change to “${words.word}”` }).tap()
        await expect.poll(() => pageText(page)).toBe(before.replace(words.bold, words.boldAfter))
        await expect(findingBar(page)).toBeVisible()

        // The rest from More; the round ends, and Findings is back without the name.
        await findingBar(page).getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Change all', exact: true }).tap()
        await expect.poll(() => pageText(page)).toBe(words.after)
        await expect(findingBar(page)).toHaveCount(0)
        await expect(line(sheet(page), inTwoForms(words.word))).toHaveCount(0)
        await sheet(page).getByRole('button', { name: 'Hide shelf' }).tap()
        await undo(page)
        await expect.poll(() => pageText(page)).toBe(before.replace(words.bold, words.boldAfter))
        await undo(page)
        await expect.poll(() => pageText(page)).toBe(before)
      })

      test('the other form kept, and Change all from the page of the forms', async ({ page }) => {
        await openForms(page, language)
        await answer(page, words.other).tap()
        await expect(placeRows(page)).toHaveCount(words.keptLines)
        await sheet(page).getByRole('button', { name: `Change all to “${words.other}”` }).tap()
        await expect.poll(() => pageText(page)).toBe(words.afterOther)
        await expect(answers(page)).toHaveCount(0)
        await expectNoSidewaysScroll(page, 'after Change all')
      })

      test('Ignore holds after a reload', async ({ page }) => {
        await openForms(page, language)
        await line(sheet(page), /^Ignore$/).getByRole('button').tap()
        await expect(answers(page)).toHaveCount(0)
        // A phone saves by itself.
        await page.waitForTimeout(3_000)
        await reloadInLibrary(page)
        await expect(page.locator('.phone-project, .phone-document-bar .phone-bar').first()).toBeVisible()
        if ((await page.locator('.phone-project').count()) > 0) await openProjectByTouch(page, words.project)
        await openReview(page)
        await expect(line(sheet(page), /^Ignored/)).toHaveCount(1)
        await expect(line(sheet(page), /^Names and terms/)).toHaveCount(0)
      })

      test('Spelling variations: a word on no list, added and then changed on the same page', async ({ page }) => {
        await openProject(page, language)
        await openReview(page)
        const [first, second] = words.phrase
        await line(sheet(page), /^Spelling variations$/).tap()
        await expect(line(sheet(page), 'different forms')).toHaveCount(1)
        await shot(page, `${language}-variations`)
        await line(sheet(page), inTwoForms(first)).tap()
        await answer(page, second).tap()
        await expect(sheet(page).getByRole('button', { name: /^Change all/ })).toHaveCount(0)
        await line(sheet(page), 'Add to Names and terms').getByRole('button').tap()
        await expect(sheet(page).getByRole('button', { name: `Change all to “${second}”` })).toBeVisible()
        await expectNoSidewaysScroll(page, 'a word added')
        await shot(page, `${language}-variation-added`)
        await sheet(page).getByRole('button', { name: `Change all to “${second}”` }).tap()
        await expect.poll(() => pageText(page)).not.toContain(first)
        await expect.poll(async () => (await storedJob(page)).names.map((name) => name.word)).toContain(second)
      })

      test('a name’s record: its forms over both documents, and one changed in all of them', async ({ page }) => {
        await openProject(page, language)
        await toProjectScreen(page)
        await openInstrument(page, 'Names and terms')
        await rows(page).locator('.phone-item__line1').filter({ hasText: new RegExp(`^${words.word}$`) }).tap()
        const block = page.locator('.phone-terms__forms')
        await expect(block).toContainText(inTwoForms(words.word))
        await expect(block.locator('.phone-item__line1')).toHaveText([words.word, words.other, `Change “${words.other}” in every document`])
        await expect(block.locator('.phone-item__line2')).toHaveText([`${places(words.kept + 1)} in 2 documents`, `${places(words.others + 1)} in 2 documents`])
        await expectRows(block.locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'a name’s forms')
        await block.scrollIntoViewIfNeeded()
        await shot(page, `${language}-record`)
        await block.getByRole('button', { name: `Change “${words.other}” in every document` }).tap()
        await expect(page.getByRole('status').filter({ hasText: /Changed in 2 documents\./ })).toBeVisible()
        await expect(block).toHaveCount(0)
        await expect.poll(async () => (await storedJob(page)).text).toEqual([words.after, words.secondAfter])
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(words.word)
        await expectNoSidewaysScroll(page, 'a form changed')
      })
    })
  }
}
