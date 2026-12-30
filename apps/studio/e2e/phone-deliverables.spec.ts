/**
 * THE DELIVERABLES ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3A; the phone design's §7.1, §7.2
 * and §7.5 to §7.10; ADR 0246, the checks first). The tutorial project's own records, at both
 * phone windows, in the iPhone and Pixel profiles, with English and Arabic typed into the fields
 * under the English chrome, against the design's numbers: the top bar 48 and sticky over a
 * window that scrolls; rows of 64 and 88; a record's fields at 17 under labels at 15; the docked
 * toolbar 56 at the foot, standing down with the keyboard; a frame drawn in its card at the
 * column's width; no table and nothing sideways; every More ending in Studio help. At 390×844
 * each screen is also kept as a picture beside its mock (`e2e-shots/p3a/`, not committed).
 *
 * The route until the project's own screen lands (P1B): the Library's "Open the tutorial
 * project", Back to the project, the tree's row. Both the tree's row and the screen's row are
 * looked for, so the checks hold either side of that unit.
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `a-table-or-grid-on-a-phone.md`,
 * `rows-and-lists-on-a-phone.md`, `controls-on-a-phone.md`, `previewing-and-exporting-on-a-phone.md`,
 * `the-overflow-menu.md`. Journey: `journeys/a-videos-production-surfaces-on-a-phone.md`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { LONG_VIDEO_VOCAB_AR } from '@katib/packs'
import { withKeyboard } from './onScreenKeyboard'
import { openArabicProject } from './phoneDocument'
import {
  LANGUAGES,
  PHONE_SIZES,
  boxOf,
  expectNoSidewaysScroll,
  expectTargets,
  openStudio,
  runInsertAct,
  runSectionAct,
  type ContentLanguage,
} from './phoneHelpers'

const GUTTER = 16
const SCRIPT = 'The word for coffee'
const TUTORIAL = 'Tutorial project'

/** The words typed into the records, in each language. */
const TYPED = {
  en: { visual: 'Wide shot of the harbour at dawn.', term: 'Cordoba', title: 'Four words, one cup', picture: 'A cup on a map.' },
  ar: { visual: 'لقطة واسعة للميناء عند الفجر.', term: 'قرطبة', title: 'أربع كلمات، فنجان واحد', picture: 'فنجان على خريطة.' },
} as const

const directionFor = (language: ContentLanguage) => (language === 'ar' ? 'rtl' : 'ltr')

/** Whether a line's first character sits in its right half: the line reads right to left. */
const readsRightToLeft = (line: Locator) =>
  line.evaluate((element) => {
    const range = document.createRange()
    range.setStart(element.firstChild!, 0)
    range.setEnd(element.firstChild!, 1)
    const glyph = range.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    return glyph.left + glyph.width / 2 > box.left + box.width / 2
  })

/** Chooses an answer on an option list: the radio is the browser's own, hidden under its row. */
const chooseAnswer = (page: Page, name: string) =>
  page.locator('.phone-option').filter({ has: page.getByRole('radio', { name, exact: true }) }).tap()

/** The value of a computed style. */
const styleOf = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)

const near = (actual: number, expected: number, what: string, slack = 1) =>
  expect(Math.abs(actual - expected), `${what}: ${actual} against ${expected}`).toBeLessThanOrEqual(slack)

const bar = (page: Page) => page.locator('.phone-instrument > .phone-bar').first()
const rows = (page: Page) => page.locator('.phone-instrument .phone-items--plain > .phone-item')
const docked = (page: Page) => page.locator('.phone-docked')

/** The screen's More, opened: its rows' words, then closed. */
async function moreRows(page: Page): Promise<string[]> {
  await bar(page).getByRole('button', { name: 'More' }).tap()
  const menu = page.getByRole('menu', { name: 'More' })
  await expect(menu).toBeVisible()
  const words = await menu.getByRole('menuitem').allInnerTexts()
  await expectNoSidewaysScroll(page, 'the More menu')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  return words.map((word) => word.trim())
}

/** A row of the screen's More, run. */
async function runMore(page: Page, name: string): Promise<void> {
  await bar(page).getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name }).tap()
}

/** The tutorial project, opened, on its own screen (the list of what it holds). */
async function openTutorial(page: Page): Promise<void> {
  await openStudio(page)
  await page.getByRole('button', { name: 'Open the YouTube video tutorial project' }).first().tap()
  await expect(page.locator('.ed-root')).toBeVisible()
  await toProjectScreen(page)
  // The script is the document whose deliverables these are: open it, then come back.
  await openProjectRow(page, SCRIPT)
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await toProjectScreen(page)
}

/** Back to the project's own screen from wherever the project opened. */
async function toProjectScreen(page: Page): Promise<void> {
  // Whatever is open, its bar's Back climbs one screen. The document's bar is an on-demand
  // chunk, so a Back is waited for before it is read.
  const anyBack = page.locator('.phone-bar').first().getByRole('button', { name: /^Back to / })
  const onProject = page.locator('.phone-bar').first().getByRole('button', { name: 'Back to the Library' })
  for (let step = 0; step < 6; step++) {
    await expect(anyBack).toBeVisible()
    if (await onProject.count()) return
    const name = await anyBack.evaluate((element) => element.getAttribute('aria-label') ?? element.textContent ?? '')
    await anyBack.tap()
    await expect(anyBack).not.toHaveAccessibleName(name)
  }
  await expect(onProject).toBeVisible()
  await expect(page.locator('.phone-bar').first().getByRole('heading', { level: 1 })).toHaveText(TUTORIAL)
}

/** A row of the project's screen: the tree's row today, the screen's own row once P1B lands. */
async function openProjectRow(page: Page, name: string): Promise<void> {
  const tree = page.getByRole('treeitem', { name: new RegExp(`^${escapeRegExp(name)}`) }).first()
  if (await tree.count()) {
    await tree.locator('.pt-label, .pt-row__label, button, a').first().tap()
    return
  }
  await page.locator('.phone-item').filter({ hasText: name }).first().locator('.phone-item__main').tap()
}

/** The named instrument, opened from the project's screen. */
async function openInstrument(page: Page, name: string): Promise<void> {
  await openProjectRow(page, name)
  await expect(bar(page).getByRole('heading', { level: 1, name })).toBeVisible()
}

/** The named deliverable, opened from the Deliverables list. */
async function openDeliverable(page: Page, name: string): Promise<void> {
  await openInstrument(page, 'Deliverables')
  await rows(page).filter({ hasText: name }).first().locator('.phone-item__main').tap()
  await expect(bar(page).getByRole('heading', { level: 1, name })).toBeVisible()
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The bar is 48, at the top, with Back and More, and nothing under it repeats its title. */
async function expectBar(page: Page, title: string, size: { width: number }): Promise<Locator> {
  const top = bar(page)
  const box = await boxOf(top)
  near(box.height, 48, 'the top bar')
  // The bar sits at the screen's top. A notice the shell shows above the screen (WebKit's
  // backup-folder banner, once a change has saved) is the shell's, not the instrument's.
  const screenTop = (await boxOf(page.locator('.phone-instrument').first())).y
  near(box.y, Math.max(0, screenTop), 'the bar at the top')
  near(box.width, size.width, 'the bar runs the width')
  await expect(top.getByRole('heading', { level: 1 })).toHaveText(title)
  await expect(top.getByRole('button', { name: /^Back to / })).toBeVisible()
  await expect(top.getByRole('button', { name: 'More' })).toBeVisible()
  await expectTargets(top)
  await expect(page.locator('.phone-instrument h1')).toHaveCount(1)
  await expect(page.locator('.phone-instrument .dl-head')).toHaveCount(0)
  await expectNoSidewaysScroll(page, title)
  return top
}

/** The window scrolls under the sticky bar (§1.7). */
async function expectWindowScrolls(page: Page): Promise<void> {
  const scrolled = await page.evaluate(() => {
    window.scrollTo(0, 400)
    return window.scrollY
  })
  expect(scrolled, 'the window scrolled').toBeGreaterThan(0)
  near((await boxOf(bar(page))).y, 0, 'the bar stays at the top while scrolled')
  await page.evaluate(() => window.scrollTo(0, 0))
}

/** The docked toolbar: 56 at the foot, its two acts, hidden while the keyboard is up. */
async function expectDocked(page: Page, previous: string, next: string, size: { height: number }): Promise<void> {
  const foot = docked(page)
  const box = await boxOf(foot)
  near(box.height, 56, 'the docked toolbar')
  near(box.y + box.height, size.height, 'the toolbar at the foot')
  await expect(foot.getByRole('button', { name: previous })).toBeVisible()
  await expect(foot.getByRole('button', { name: next })).toBeVisible()
  expect(await styleOf(foot.getByRole('button', { name: previous }), 'font-size')).toBe('17px')
  await page.evaluate(() => document.documentElement.setAttribute('data-visual-frame', 'keyboard'))
  await expect(foot).toBeHidden()
  await page.evaluate(() => document.documentElement.setAttribute('data-visual-frame', ''))
  await expect(foot).toBeVisible()
}

/** A field: its label 15 above, its text 17, in the direction of what it holds. */
async function expectField(page: Page, label: string, direction?: string): Promise<Locator> {
  const field = page.locator('.phone-field').filter({ has: page.locator('.phone-field__label', { hasText: new RegExp(`^${escapeRegExp(label)}$`) }) }).first()
  await expect(field).toBeVisible()
  expect(await styleOf(field.locator('.phone-field__label'), 'font-size')).toBe('15px')
  const input = field.locator('.phone-field__input')
  expect(await styleOf(input, 'font-size')).toBe('17px')
  const box = await boxOf(field)
  const width = page.viewportSize()!.width
  near(box.x, GUTTER, `${label} starts at the gutter`)
  near(box.x + box.width, width - GUTTER, `${label} ends at the gutter`)
  if (direction) expect(await input.evaluate((element) => getComputedStyle(element).direction)).toBe(direction)
  return input
}

for (const size of PHONE_SIZES) {
  test.describe(`the deliverables at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      const typed = TYPED[language]

      test(`${language}: the Deliverables list is nine rows of 64 with the desk's counts (§7.1)`, async ({ page }) => {
        await openTutorial(page)
        await openInstrument(page, 'Deliverables')
        await expectBar(page, 'Deliverables', size)
        const list = rows(page)
        await expect(list).toHaveCount(9)
        await expect(list.locator('.phone-item__line1')).toHaveText([
          'Shot list',
          'On-screen text',
          'Quote cards',
          'Captions',
          'Translations',
          'Dubbing script',
          'Pronunciation',
          'Teaser post',
          'Editor handoff',
        ])
        await expect(list.locator('.phone-item__line2')).toHaveText([
          '1 shot',
          '1 entry',
          '1 entry',
          /^\d+ captions · untimed draft$/,
          'العربية',
          /^\d+ events$/,
          '1 term',
          'Ready',
          'Ready',
        ])
        for (let i = 0; i < 9; i++) near((await boxOf(list.nth(i))).height, 64, `row ${i}`)
        await expect(page.getByText('Shorts export')).toHaveCount(0)
        await expect(list.locator('.phone-item__chevron')).toHaveCount(9)
        expect(await moreRows(page)).toEqual(['Studio help'])
      })

      test(`${language}: the shot list is grouped by section, a row of 88; a shot is a record with fields and a docked toolbar (§7.2)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'Shot list')
        await expectBar(page, 'Shot list', size)
        const heading = page.locator('.phone-instrument .phone-group__heading').first()
        await expect(heading).toHaveText('How the word traveled')
        const row = rows(page).first()
        await expect(rows(page)).toHaveCount(1)
        near((await boxOf(row)).height, 88, 'the shot row')
        await expect(row.locator('.phone-item__line1')).toHaveText(/^“.+”$/)
        await expect(row.locator('.phone-item__line2')).toHaveText(/^Map of the Red Sea/)
        await expect(row.locator('.phone-item__line3')).toHaveText(/^1 · ~\d\d:\d\d – ~\d\d:\d\d$/)
        expect(await styleOf(row.locator('.phone-item__line1'), 'font-size')).toBe('17px')
        expect(await styleOf(row.locator('.phone-item__line3'), 'font-size')).toBe('15px')
        await expect(page.locator('.phone-instrument table')).toHaveCount(0)
        expect(await moreRows(page)).toEqual(['Download CSV', 'Download a readable page', 'Studio help'])

        // The record.
        await row.locator('.phone-item__main').tap()
        await expectBar(page, 'Shot 1', size)
        await expect(bar(page).getByRole('button', { name: 'Back to Shot list' })).toBeVisible()
        const passage = page.locator('.phone-shot__passage .phone-item')
        await expect(passage.locator('.phone-item__line1')).toHaveText(/^“.+”$/)
        await expect(passage.locator('.phone-item__line2')).toHaveText(/^~\d\d:\d\d – ~\d\d:\d\d · How the word traveled$/)
        await expect(passage.locator('.phone-item__chevron')).toBeVisible()
        expect(await styleOf(passage.locator('.phone-item__line1'), 'font-size')).toBe('17px')
        const choices = page.locator('.phone-shot__choices .phone-item')
        await expect(choices.locator('.phone-choice__label')).toHaveText(['Speaker', 'Delivery', 'Footage type'])
        await expect(choices.locator('.phone-choice__answer')).toHaveText(['—', '—', '—'])
        for (let i = 0; i < 3; i++) near((await boxOf(choices.nth(i))).height, 48, `choice ${i}`)
        const visual = await expectField(page, 'Visual')
        await expect(visual).toHaveValue(/^Map of the Red Sea/)
        await expectField(page, 'Source')
        await expectField(page, 'Notes')
        await expectDocked(page, 'Previous shot', 'Next shot', size)
        expect(await moreRows(page)).toEqual(['Remove this shot', 'Studio help'])

        // A choice pushes its answers; the chosen one comes back on the row and the list's row.
        await choices.nth(1).locator('.phone-item__main').tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Delivery')
        const answers = page.getByRole('radio')
        await expect(answers.first()).toHaveAccessibleName('—')
        await expect(answers).toHaveCount(8)
        await chooseAnswer(page, 'Voice-over')
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Shot 1')
        await expect(choices.nth(1).locator('.phone-choice__answer')).toHaveText('Voice-over')

        // Typing: the field takes the words' direction; Return moves Visual → Source → Notes → done.
        await visual.fill(typed.visual)
        expect(await visual.evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))
        await visual.press('Enter')
        await expect(page.locator('.phone-field').filter({ hasText: 'Source' }).locator('.phone-field__input')).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(page.locator('.phone-field').filter({ hasText: 'Notes' }).locator('.phone-field__input')).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(page.locator('.phone-field__input:focus')).toHaveCount(0)
        await expectNoSidewaysScroll(page, 'the shot after typing')

        await bar(page).getByRole('button', { name: 'Back to Shot list' }).tap()
        await expect(rows(page).first().locator('.phone-item__line2')).toHaveText(typed.visual)
        await expect(rows(page).first().locator('.phone-item__line3')).toHaveText(/Voice-over$/)
      })

      test(`${language}: captions are read-only rows under a count, with a language choice and value rows (§7.5)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'Captions')
        await expectBar(page, 'Captions', size)
        const choice = page.locator('.phone-choice').first()
        await expect(choice.locator('.phone-choice__label')).toHaveText('Language')
        await expect(choice.locator('.phone-choice__answer')).toHaveText('Original (the script)')
        const heading = page.locator('.phone-instrument .phone-group__heading').first()
        await expect(heading).toHaveText(/^\d+ captions · untimed draft$/)
        const cues = page.locator('.phone-cue')
        expect(await cues.count()).toBeGreaterThan(10)
        const first = cues.first()
        await expect(first.locator('.phone-cue__num')).toHaveText('1')
        near((await boxOf(first.locator('.phone-cue__num'))).width, 32, 'the number column')
        expect(await styleOf(first.locator('.phone-cue__lines'), 'font-size')).toBe('15px')
        const heights = await cues.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height))
        for (const height of heights) expect(Math.abs(height - 48) <= 1 || Math.abs(height - 64) <= 1, `a caption row of ${height}`).toBe(true)
        await expect(page.locator('.phone-cue button')).toHaveCount(0)
        const facts = page.locator('.phone-instrument .phone-items--grouped').last().locator('.phone-item')
        await expect(facts.locator('.phone-item__line1')).toHaveText(['Characters a line', 'Longest line', 'Lines a caption', 'Reading speed', 'Speaking clock'])
        await expect(facts.nth(0).locator('.phone-item__value')).toHaveText(/^\d+$/)
        await expect(facts.nth(3).locator('.phone-item__value')).toHaveText(/^\d+ characters a second$/)
        await expect(facts.nth(4).locator('.phone-item__value')).toHaveText(/^\d+:\d\d$/)
        expect(await moreRows(page)).toEqual(['Download the untimed draft', 'Studio help'])
        await expectWindowScrolls(page)

        // The Arabic translation's captions read right to left in their rows.
        await choice.tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Language')
        await expect(page.getByRole('radio')).toHaveCount(2)
        await chooseAnswer(page, 'العربية')
        await expect(choice.locator('.phone-choice__answer')).toHaveText('العربية')
        expect(await readsRightToLeft(cues.first().locator('.phone-cue__line').first())).toBe(true)
        await expectNoSidewaysScroll(page, 'Arabic captions')
      })

      test(`${language}: translations are a row a language with Add a language; a language's page pairs each paragraph with its field (§7.6)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'Translations')
        await expectBar(page, 'Translations', size)
        const list = rows(page)
        await expect(list).toHaveCount(2)
        await expect(list.nth(0).locator('.phone-item__line1')).toHaveText('العربية')
        await expect(list.nth(0).getByRole('button', { name: 'More actions for العربية' })).toBeVisible()
        await expect(list.nth(1).locator('.phone-item__line1')).toHaveText('Add a language')
        expect(await moreRows(page)).toEqual(['Studio help'])

        // Add a language: the languages not yet added, searched.
        await list.nth(1).locator('.phone-item__main').tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Add a language')
        const search = page.getByRole('searchbox', { name: 'Search languages' })
        await expect(search).toBeVisible()
        await expect(page.getByText('Arabic', { exact: true })).toHaveCount(0)
        await search.fill('Fre')
        await expect(rows(page)).toHaveCount(1)
        await expect(rows(page).first().locator('.phone-item__line1')).toHaveText('French')
        await rows(page).first().locator('.phone-item__main').tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Translations')
        await expect(rows(page).locator('.phone-item__line1')).toHaveText(['العربية', 'French', 'Add a language'])
        // A row's menu removes its language.
        await rows(page).nth(1).getByRole('button', { name: 'More actions for French' }).tap()
        await page.getByRole('menuitem', { name: 'Remove French' }).tap()
        await expect(rows(page)).toHaveCount(2)

        // The language's page.
        await rows(page).first().locator('.phone-item__main').tap()
        await expectBar(page, 'العربية', size)
        const choices = page.locator('.phone-instrument .phone-items--grouped').first().locator('.phone-item')
        await expect(choices.locator('.phone-choice__label')).toHaveText(['Register', 'Numerals'])
        await expect(choices.locator('.phone-choice__answer')).toHaveText(['Unspecified', 'Western'])
        const sections = page.locator('.phone-tr-section')
        await expect(sections).toHaveCount(6)
        await expect(sections.first().locator('.phone-group__heading')).toHaveText('A word you already know')
        const source = sections.first().locator('.phone-tr__source').first()
        expect(await styleOf(source, 'font-size')).toBe('15px')
        const field = sections.first().locator('.phone-field__input').first()
        expect(await styleOf(field, 'font-size')).toBe('17px')
        expect(await field.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
        await expect(field).toHaveValue(/^كل صباح/)
        await expect(page.locator('.phone-tr__marks').first()).toHaveText(/^\d+ marks?$/)
        await expect(page.locator('.phone-tr__chip').first()).toBeVisible()
        await expect(page.locator('.phone-tr__chip').first().getByRole('button', { name: /^Stop keeping/ })).toBeVisible()
        await expect(sections.first().locator('.phone-items--grouped .phone-item__line1')).toHaveText(['Add a note', 'Add a note on the العربية'])
        expect(await moreRows(page)).toEqual(['Remove العربية', 'Studio help'])
        await expectWindowScrolls(page)

        // Register: the pack's answers, chosen, come back on the row.
        await choices.nth(0).locator('.phone-item__main').tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Register')
        await chooseAnswer(page, 'Egyptian')
        await expect(choices.nth(0).locator('.phone-choice__answer')).toHaveText('Egyptian')
        await bar(page).getByRole('button', { name: 'Back to Translations' }).tap()
        await expect(rows(page).first().locator('.phone-item__line2')).toHaveText('Egyptian · Western')
      })

      test(`${language}: pronunciation is rows of 64 with a create button; a term is a record; a new term opens on Term and is not kept empty (§7.7)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'Pronunciation')
        await expectBar(page, 'Pronunciation', size)
        const list = rows(page)
        await expect(list).toHaveCount(1)
        near((await boxOf(list.first())).height, 64, 'the term row')
        await expect(list.first().locator('.phone-item__line1')).toHaveText('kahve')
        await expect(list.first().locator('.phone-item__line2')).toHaveText('kah-VEH')
        const create = page.getByRole('button', { name: 'Add a term' })
        const createBox = await boxOf(create)
        near(createBox.width, 56, 'the create button')
        near(createBox.x + createBox.width, size.width - GUTTER, 'the create button 16 from the edge')
        expect(await moreRows(page)).toEqual(['Download CSV', 'Studio help'])

        // The record.
        await list.first().locator('.phone-item__main').tap()
        await expectBar(page, 'kahve', size)
        const term = await expectField(page, 'Term')
        await expect(term).toHaveValue('kahve')
        await expect((await expectField(page, 'Say it like'))).toHaveValue('kah-VEH')
        await expectField(page, 'Transliteration (optional)')
        await expectField(page, 'IPA (optional)')
        await expectField(page, 'Variant (optional)')
        await expectDocked(page, 'Previous term', 'Next term', size)
        expect(await moreRows(page)).toEqual(['Remove kahve', 'Studio help'])
        await bar(page).getByRole('button', { name: 'Back to Pronunciation' }).tap()

        // An empty new term is not kept on Back.
        await create.tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('New term')
        await expect(page.locator('.phone-field').filter({ hasText: 'Term' }).first().locator('.phone-field__input')).toBeFocused()
        await bar(page).getByRole('button', { name: 'Back to Pronunciation' }).tap()
        await expect(rows(page)).toHaveCount(1)

        // A typed one is, in its words' direction, and its name follows the typing.
        await create.tap()
        await page.locator('.phone-field__input:focus').fill(typed.term)
        expect(await page.locator('.phone-field__input:focus').evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(typed.term)
        await bar(page).getByRole('button', { name: 'Back to Pronunciation' }).tap()
        await expect(rows(page)).toHaveCount(2)
        await expect(rows(page).nth(1).locator('.phone-item__line1')).toHaveText(typed.term)

        // Previous and Next step through the records; Remove takes one out with Undo offered.
        await rows(page).nth(1).locator('.phone-item__main').tap()
        await expect(docked(page).getByRole('button', { name: 'Next term' })).toHaveAttribute('aria-disabled', 'true')
        await docked(page).getByRole('button', { name: 'Previous term' }).tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('kahve')
        await docked(page).getByRole('button', { name: 'Next term' }).tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(typed.term)
        await runMore(page, `Remove ${typed.term}`)
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText('Pronunciation')
        await expect(rows(page)).toHaveCount(1)
        await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
      })

      test(`${language}: Shorts to cut is a row of 88 from the project's screen; a Short draws its frame in a card over its fields (§7.8)`, async ({ page }) => {
        await openTutorial(page)
        await openInstrument(page, 'Shorts to cut')
        await expectBar(page, 'Shorts to cut', size)
        const list = rows(page)
        await expect(list).toHaveCount(1)
        near((await boxOf(list.first())).height, 88, 'the Short row')
        await expect(list.first().locator('.phone-item__line1')).toHaveText("Where the word 'coffee' comes from")
        await expect(list.first().locator('.phone-item__line2')).toHaveText(/^Say four words/)
        await expect(list.first().locator('.phone-item__line3')).toHaveText(/^\d+:\d\d · Appears at ~\d\d:\d\d$/)
        expect(await moreRows(page)).toEqual(['Download CSV', 'Studio help'])

        await list.first().locator('.phone-item__main').tap()
        await expectBar(page, 'The sound change that got you here', size)
        const card = page.locator('.phone-frame-card')
        const cardBox = await boxOf(card)
        near(cardBox.x, GUTTER, 'the card at the gutter')
        near(cardBox.width, size.width - 2 * GUTTER, 'the card at the column width')
        const frame = card.locator('.dl-sframe')
        near((await boxOf(frame)).width, size.width - 4 * GUTTER, 'the frame inside the card padding')
        const plate = card.locator('.dl-sframe__plate')
        const plateBox = await boxOf(plate)
        near(plateBox.width, 176, 'the plate')
        near(plateBox.height, (176 * 16) / 9, 'the plate at 9:16', 2)
        await expect(card.locator('.dl-sframe__cover')).toHaveText('One word, four languages')
        await expect(card.locator('.dl-sframe__badge')).toHaveText(/^\d+:\d\d$/)
        await expect(card.locator('.dl-sframe__title')).toHaveText("Where the word 'coffee' comes from")
        const words = page.locator('.phone-short__words')
        await expect(words.locator('.phone-item__line1')).toHaveText(/^From Yemen/)
        expect(await styleOf(words.locator('.phone-item__line1'), 'font-size')).toBe('15px')
        await expectField(page, 'Opening line')
        const title = await expectField(page, 'Title')
        await expectField(page, 'Cover line')
        await expectField(page, 'Description')
        await expectDocked(page, 'Previous Short', 'Next Short', size)
        expect(await moreRows(page)).toEqual(['Remove mark', 'Studio help'])

        // Typing the title redraws the frame; the help shows only while the field has focus.
        await expect(page.locator('.phone-field__help')).toHaveCount(0)
        await title.fill(typed.title)
        await expect(page.locator('.phone-field__help')).toHaveText('This short’s own title.')
        await expect(card.locator('.dl-sframe__title')).toHaveText(typed.title)
        expect(await card.locator('.dl-sframe__title').evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))

        // A tap on the frame opens it full screen.
        await card.tap()
        const full = page.getByRole('dialog', { name: 'Preview' })
        await expect(full).toBeVisible()
        expect((await boxOf(full.locator('.dl-sframe__plate'))).width).toBeGreaterThan(200)
        await full.getByRole('button', { name: 'Close' }).tap()
        await expect(full).toBeHidden()

        // The words row goes to the page.
        await words.locator('.phone-item__main').tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
      })

      test(`${language}: the teaser post is its frame over Picture, Caption and the premiere row; the editor handoff is a page to read (§7.9, §7.10)`, async ({ page }) => {
        await openTutorial(page)
        await openDeliverable(page, 'Teaser post')
        await expectBar(page, 'Teaser post', size)
        const card = page.locator('.phone-frame-card')
        near((await boxOf(card)).width, size.width - 2 * GUTTER, 'the card at the column width')
        await expect(card.locator('.dl-tframe')).toBeVisible()
        await expect(card.locator('.dl-sframe__caption')).toHaveText(/older than English/)
        const picture = await expectField(page, 'Picture')
        await expect(picture).toHaveValue(/^A cup of coffee/)
        await expectField(page, 'Caption')
        const premiere = page.locator('.phone-choice').first()
        await expect(premiere.locator('.phone-choice__label')).toHaveText('Premiere time')
        await expect(premiere.locator('.phone-choice__answer')).toHaveText(/2026/)
        expect(await moreRows(page)).toEqual(['Studio help'])
        await picture.fill(typed.picture)
        await expect(card.locator('.dl-sframe__cover')).toHaveText(typed.picture)
        expect(await picture.evaluate((element) => getComputedStyle(element).direction)).toBe(directionFor(language))
        await premiere.tap()
        await expect(page.locator('.phone-bar').first().getByRole('heading', { level: 1 })).toHaveText('Packaging')

        await toProjectScreen(page)
        await openDeliverable(page, 'Editor handoff')
        await expectBar(page, 'Editor handoff', size)
        await expect(page.getByText('Read only')).toHaveCount(0)
        const body = page.locator('.dl-handoff__body').first()
        expect(await styleOf(body, 'font-size')).toBe('17px')
        expect(await styleOf(page.locator('.dl-handoff__section-title').first(), 'font-size')).toBe('20px')
        expect(await styleOf(page.locator('.dl-handoff__meta').first(), 'font-size')).toBe('15px')
        await expect(page.locator('.dl-handoff__cue').first()).toHaveText(/^LOWER THIRD: /)
        // The tutorial keeps no names and terms, so that part of the page is not drawn.
        await expect(page.locator('.dl-handoff__title')).toHaveText([
          'The script, with what goes over it',
          'How to say it',
          'Shorts to cut',
          /^Captions/,
        ])
        expect(await moreRows(page)).toEqual(['Studio help'])
        await expectWindowScrolls(page)
      })
    }
  })
}

/** Each screen at 390×844, beside its mock (not committed). */
test.describe('pictures at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dir = 'e2e-shots/p3a'

  for (const language of LANGUAGES) {
    test(`${language}: every screen`, async ({ page }, info) => {
      mkdirSync(dir, { recursive: true })
      const typed = TYPED[language]
      const shot = (name: string) => page.screenshot({ path: `${dir}/${name}-${language}-${info.project.name}.png`, fullPage: false })
      // A phone's keyboard: the Insert sheet below stands in its place (`runInsertAct`).
      await withKeyboard(page)

      // The tutorial FIRST, always: its own "Open the YouTube video tutorial project" row shows only
      // while the Library is empty (`PhoneLibrary.tsx`), gone the moment either Arabic
      // project below is made.
      await openTutorial(page)

      if (language === 'ar') {
        // Mocks 37, 38 and 50 show a genuinely Arabic passage row (a shot's, and a Short's
        // "the section's words" row); the tutorial's own script is English, so these three
        // come from their own projects whose words really are Arabic (the coordinator's
        // finding, 2026-09-27, against `41-lower-third-ar-mobile-webkit.png`, the same
        // fault).
        await openStudio(page)
        await openArabicProject(page)
        await runSectionAct(page, 'Mark as a Short')
        await toProjectScreen(page)
        await openInstrument(page, 'Shorts to cut')
        await shot('49-shorts-to-cut')
        await rows(page).first().locator('.phone-item__main').tap()
        await shot('50-short')
        await openStudio(page)

        await openArabicProject(page)
        await runInsertAct(page, 'Add to shot list')
        await toProjectScreen(page)
        await openDeliverable(page, 'Shot list')
        await shot('37-shot-list')
        await rows(page).first().locator('.phone-item__main').tap()
        // The established idiom for this overlay's optional shape (`arabic-project.spec.ts`).
        const arShotColumns = LONG_VIDEO_VOCAB_AR.shotColumns
        if (!arShotColumns) throw new Error('the Arabic shot-list vocabulary names no columns')
        await (await expectField(page, arShotColumns.visual)).fill(typed.visual)
        await page.locator('.phone-field__input:focus').blur()
        await shot('38-shot')
        await toProjectScreen(page)
        await openStudio(page)

        // The tutorial is a normal row now, not the empty Library's own button.
        await page.getByRole('button', { name: `Open ${TUTORIAL}`, exact: true }).first().tap()
        await toProjectScreen(page)
      }
      await openInstrument(page, 'Deliverables')
      await shot('36-deliverables')
      if (language !== 'ar') {
        await rows(page).filter({ hasText: 'Shot list' }).locator('.phone-item__main').tap()
        await shot('37-shot-list')
        await rows(page).first().locator('.phone-item__main').tap()
        await (await expectField(page, 'Visual')).fill(typed.visual)
        await page.locator('.phone-field__input:focus').blur()
        await shot('38-shot')
      }
      await toProjectScreen(page)
      await openDeliverable(page, 'Captions')
      if (language === 'ar') {
        await page.locator('.phone-choice').first().tap()
        await chooseAnswer(page, 'العربية')
      }
      await shot('44-captions')
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await shot('44b-captions-end')
      await toProjectScreen(page)
      await openDeliverable(page, 'Translations')
      await shot('45-translations')
      await rows(page).first().locator('.phone-item__main').tap()
      await shot('46-language-page')
      await toProjectScreen(page)
      await openDeliverable(page, 'Pronunciation')
      await shot('47-pronunciation')
      await rows(page).first().locator('.phone-item__main').tap()
      await shot('48-term')
      await toProjectScreen(page)
      if (language !== 'ar') {
        await openInstrument(page, 'Shorts to cut')
        await shot('49-shorts-to-cut')
        await rows(page).first().locator('.phone-item__main').tap()
        await shot('50-short')
        await toProjectScreen(page)
      }
      await openDeliverable(page, 'Teaser post')
      await shot('51-teaser-post')
      await toProjectScreen(page)
      await openDeliverable(page, 'Editor handoff')
      await shot('52-editor-handoff')
    })
  }
})
