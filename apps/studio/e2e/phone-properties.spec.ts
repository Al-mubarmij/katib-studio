/**
 * Properties on a phone (P2C; ADR 0247; the phone design's §6.12, mocks 23, 23b, 23c, 24 and
 * 24b): the panel sheet from More ▸ Properties and from the section's menu, at the section the
 * caret is in; its bar's segmented control "Inspector · Craft" and "Hide properties"; the
 * Inspector's groups, the section's first and Document last, each choice and link a page pushed
 * inside the sheet; Craft's three pages; and the browser's Back leaving a page before the sheet.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812 and 430×932,
 * in English (the tutorial's script) and Arabic (a new Arabic project). Pictures at 375 and 430
 * beside the mocks go to `P2_SHOTS` (the builder's scratchpad) or `e2e-shots/P2C/` (not
 * committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { ARABIC, openArabicProject, openDocumentMore, openTutorialScript, tapWords, writing } from './phoneDocument'
import { boxOf, chooseAnswer, expectNoSidewaysScroll, expectRows, MIN_TARGET, PHONE_SIZES, swipeRow } from './phoneHelpers'

const SHOTS = `${process.env.P2_SHOTS ?? 'e2e-shots'}/P2C`

/** The tutorial script's third section, the one mock 23 shows. */
const SECTION = 'The sound change that got you here'

const sheetOf = (page: Page) => page.locator('.phone-properties')
const bodyOf = (sheet: Locator) => sheet.locator('.phone-sheet__body')
const barTitle = (sheet: Locator) => sheet.locator('.phone-sheet__title')
const group = (sheet: Locator, heading: string) =>
  sheet.locator('.phone-group').filter({ has: sheet.page().locator('.phone-group__heading', { hasText: new RegExp(`^${heading}$`, 'i') }) })
/** A row by its label (a fact, a choice, a switch) or its title. */
const row = (scope: Locator, label: string) =>
  scope.locator('.phone-item').filter({ has: scope.page().locator('.phone-item__line1', { hasText: new RegExp(`^${escape(label)}$`) }) })
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The visual viewport's height, what a sheet's heights are measured from. */
const viewportHeight = (page: Page) => page.evaluate(() => window.visualViewport?.height ?? window.innerHeight)

/** Every running animation done; one cancelled on the way (a sheet re-aimed) rejects, and counts as done. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

/** The caret in a section, then the keyboard down, as a writer leaves it to open More. */
async function caretIn(page: Page, index: number): Promise<void> {
  await tapWords(writing(page).locator('.pc-section').nth(index).locator('.pc-para').first())
  await page.waitForTimeout(200)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await settled(page)
}

/** More ▸ Properties. */
async function openProperties(page: Page): Promise<Locator> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  const sheet = sheetOf(page)
  await expect(sheet).toBeVisible()
  await settled(page)
  return sheet
}

/** The sheet at its large height, a tap on the grabber. */
async function large(page: Page, sheet: Locator): Promise<void> {
  await sheet.getByRole('button', { name: 'Drag handle' }).tap()
  await settled(page)
}

/** A row's own ⋯ and one of its acts. */
async function rowAct(page: Page, scope: Locator, title: string, act: string): Promise<void> {
  const button = scope.getByRole('button', { name: `More actions for ${title}` })
  await button.scrollIntoViewIfNeeded()
  await button.tap()
  await page.getByRole('menuitem', { name: act, exact: true }).tap()
  await settled(page)
}

async function shoot(page: Page, name: string, width: number): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/${name}-${width}-${test.info().project.name}.png` })
}

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('More ▸ Properties opens a panel sheet at medium, at the section the caret is in: its group first (mock 23)', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      expect((await boxOf(sheet)).height).toBeCloseTo((await viewportHeight(page)) * 0.5, -1)
      await expect(sheet).not.toHaveAttribute('aria-modal', 'true')
      await expect(sheet).toHaveAttribute('aria-label', 'Properties')
      const tabs = sheet.getByRole('tablist', { name: 'Properties' })
      await expect(tabs.getByRole('tab', { name: 'Inspector' })).toHaveAttribute('aria-selected', 'true')
      await expect(sheet.getByRole('button', { name: 'Hide properties' })).toBeVisible()
      // The section's own group, headed by its title, first.
      const first = sheet.locator('.phone-group').first()
      await expect(first.locator('.phone-group__heading')).toHaveText(SECTION)
      await expect(row(first, 'Role').locator('.phone-choice__answer')).toHaveText('Payoff beat')
      await expect(first.getByRole('switch', { name: 'Short' })).toBeChecked()
      await expect(row(first, 'Appears at').locator('.phone-choice__answer')).toHaveText(/^~\d\d:\d\d$/)
      await expect(row(first, 'Words').locator('.phone-choice__answer')).toHaveText('140')
      await expect(row(first, 'Runtime').locator('.phone-choice__answer')).toHaveText(/^≈ \d+ min$/)
      // A fact that fits beside its label trails it on one 48px line.
      expect((await boxOf(row(first, 'Words'))).height).toBeCloseTo(48, 0)
      await expectRows(first.locator('.phone-item'))
      // The rows stand on the sheet's own colour.
      const colours = await sheet.evaluate((el) => ({
        sheet: getComputedStyle(el).backgroundColor,
        panel: getComputedStyle(el.querySelector('.ed-tabpanel')!).backgroundColor,
      }))
      expect(colours.panel).toBe('rgba(0, 0, 0, 0)')
      await expectNoSidewaysScroll(page, 'the Inspector')
      await shoot(page, '23-inspector-en', size.width)
      await sheet.getByRole('button', { name: 'Hide properties' }).tap()
      await expect(sheet).toHaveCount(0)
    })

    test('with no caret on the page, Properties opens at the first section on screen', async ({ page }) => {
      await openTutorialScript(page)
      // The fourth section's heading at the top of the window, the third wholly above it.
      await writing(page).locator('.pc-section').nth(3).locator('.pc-heading-line').evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await page.evaluate(() => window.scrollBy(0, 20))
      await settled(page)
      await page.waitForTimeout(400)
      const sheet = await openProperties(page)
      await expect(sheet.locator('.phone-group').first().locator('.phone-group__heading')).toHaveText('How the word traveled')
    })

    test('a choice pushes its page inside the sheet; a tap chooses and comes back; the browser’s Back leaves the page first', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await row(sheet, 'Role').getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Role')
      await expect(sheet.getByRole('tablist')).toHaveCount(0)
      const back = sheet.getByRole('button', { name: 'Back to Inspector' })
      await expect(back).toBeVisible()
      const options = sheet.getByRole('group', { name: 'Role' })
      await expect(options.getByRole('radio', { name: 'Payoff beat' })).toBeChecked()
      await chooseAnswer(page, 'No role')
      await settled(page)
      await expect(sheet.getByRole('tablist', { name: 'Properties' })).toBeVisible()
      await expect(row(sheet, 'Role').locator('.phone-choice__answer')).toHaveText('No role')
      // The page's heading says it too.
      await expect(writing(page).locator('.pc-section').nth(2).locator('.pc-heading-line')).not.toContainText('Payoff beat', { ignoreCase: true })
      await row(sheet, 'Role').getByRole('button').tap()
      await chooseAnswer(page, 'Payoff beat')
      await settled(page)
      await expect(row(sheet, 'Role').locator('.phone-choice__answer')).toHaveText('Payoff beat')
      // The browser's Back: the page first, then the sheet.
      await row(sheet, 'Role').getByRole('button').tap()
      await expect(barTitle(sheet)).toHaveText('Role')
      await page.goBack()
      await settled(page)
      await expect(sheet.getByRole('tablist', { name: 'Properties' })).toBeVisible()
      await page.goBack()
      await expect(sheet).toHaveCount(0)
    })

    test('Short is a switch; Appears at shows only while the section is marked', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      const short = sheet.getByRole('switch', { name: 'Short' })
      await short.tap()
      await expect(short).not.toBeChecked()
      await expect(row(sheet, 'Appears at')).toHaveCount(0)
      await short.tap()
      await expect(short).toBeChecked()
      await expect(row(sheet, 'Appears at')).toHaveCount(1)
    })

    test('Takes: Add take, then the takes page with the one in the section ticked; Say why names a version', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await large(page, sheet)
      const takes = group(sheet, 'Takes')
      await expect(row(takes, 'Take')).toHaveCount(0)
      await row(takes, 'Add take').getByRole('button').tap()
      await settled(page)
      const take = row(takes, 'Take')
      await expect(take.locator('.phone-item__value')).toHaveText('1 of 2')
      await take.getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Takes')
      const now = row(sheet, 'In the section now')
      await expect(now.locator('.phone-item__check')).not.toHaveClass(/is-off/)
      const kept = bodyOf(sheet).locator('.phone-item').nth(1)
      const keptTitle = (await kept.locator('.phone-item__line1').innerText()).trim()
      await rowAct(page, sheet, keptTitle, 'Say why')
      await expect(barTitle(sheet)).toHaveText('Say why')
      const name = sheet.getByLabel('Name for this version')
      await name.fill('First pass')
      await sheet.getByLabel('Why you wrote this version').tap()
      await sheet.getByRole('button', { name: 'Back to Takes' }).tap()
      await settled(page)
      await expect(row(sheet, 'First pass')).toHaveCount(1)
      await expectNoSidewaysScroll(page, 'the takes')
    })

    test('Keywords: + keyword adds a chip, each a 48px target; its name pushes the sections it tags, and a tap goes there', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      let sheet = await openProperties(page)
      await large(page, sheet)
      const keywords = sheet.locator('.phone-properties__keywords')
      await keywords.getByRole('button', { name: `Add a keyword to ${SECTION}` }).tap()
      await keywords.getByRole('combobox', { name: `Add a keyword to ${SECTION}` }).or(keywords.getByRole('textbox', { name: `Add a keyword to ${SECTION}` })).fill('origins')
      await page.keyboard.press('Enter')
      await settled(page)
      const chip = keywords.getByRole('button', { name: 'origins', exact: true })
      await expect(chip).toBeVisible()
      // The chip's name and its × each take the 6px over and under the 36px pill: 48 tall.
      for (const target of [chip, keywords.getByRole('button', { name: `Remove keyword origins from ${SECTION}` })]) {
        const box = await boxOf(target)
        expect(box.height).toBeCloseTo(36, 0)
        for (const dy of [-5, box.height + 5]) {
          const hit = await page.evaluate(
            ({ x, y }) => document.elementFromPoint(x, y)?.closest('button')?.getAttribute('aria-label') ?? document.elementFromPoint(x, y)?.closest('button')?.textContent,
            { x: box.x + box.width / 2, y: box.y + dy },
          )
          expect(hit).toBe(await target.evaluate((el) => el.getAttribute('aria-label') ?? el.textContent))
        }
      }
      await chip.tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Sections tagged “origins”')
      await row(sheet, SECTION).getByRole('button').tap()
      await expect(sheetOf(page)).toHaveCount(0)
      await settled(page)
      await page.waitForTimeout(300)
      const heading = writing(page).locator('.pc-section').nth(2).locator('.pc-heading-line')
      expect((await boxOf(heading)).y).toBeLessThan(size.height / 2)
      // As the Outline's rows go: no caret, so no keyboard rises.
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.pc-editor')))).toBe(false)
      // The chip comes off by its ×.
      await caretIn(page, 2)
      sheet = await openProperties(page)
      await large(page, sheet)
      await sheet.getByRole('button', { name: `Remove keyword origins from ${SECTION}` }).tap()
      await expect(sheet.locator('.phone-properties__keywords').getByRole('button', { name: 'origins', exact: true })).toHaveCount(0)
    })

    test('Sources: a row a link; a tap pushes both quotes and the link’s acts, Unlink in red (mock 23b)', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await large(page, sheet)
      const sources = group(sheet, 'Sources')
      const link = sources.locator('.phone-item').first()
      await expect(link.locator('.phone-item__line1')).toHaveText(/^How the Word "Coffee" Crossed/)
      await expect(link.locator('.phone-item__line2')).toHaveText(/^“The dictionary dates/)
      await expect(link.locator('.phone-item__line3')).toHaveText('Source attached · Manuscript attached')
      expect((await boxOf(link)).height).toBeCloseTo(88, 0)
      await shoot(page, '23b-inspector-large-en', size.width)
      await link.getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText(/^How the Word "Coffee" Crossed/)
      await expect(row(sheet, 'Source').locator('.phone-item__line2')).toHaveText(/^“/)
      await expect(row(sheet, 'Manuscript').locator('.phone-item__line2')).toHaveText(/^“/)
      for (const act of ['Go to passage', 'Go to source']) await expect(row(sheet, act)).toHaveCount(1)
      await expect(row(sheet, 'Unlink').locator('.phone-item__main')).toHaveClass(/phone-item__main--destructive/)
      await expectNoSidewaysScroll(page, 'a source link')
      await row(sheet, 'Go to passage').getByRole('button').tap()
      await expect(sheetOf(page)).toHaveCount(0)
    })

    test('Promises: Mark as setup; each list named by its 13px line; a row’s act is its swipe and its ⋯', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await large(page, sheet)
      const promises = sheet.locator('.phone-properties__promises')
      const paidLine = promises.locator('.phone-properties__sublist', { hasText: 'Paid off' })
      await expect(paidLine).toBeVisible()
      expect(await paidLine.evaluate((el) => getComputedStyle(el).fontSize)).toBe('13px')
      const paid = row(promises, 'A word you already know')
      await expect(paid.locator('.phone-item__line2')).toHaveText(`Paid off in ${SECTION}`)
      // The swipe shows the row's one act.
      await swipeRow(page, paid, 0.35)
      await expect(paid.getByRole('button', { name: 'Reopen' })).toBeVisible()
      // Mark as setup: an Open list comes, its row removed by its ⋯.
      await row(promises, 'Mark as setup').getByRole('button').tap()
      await settled(page)
      const openLine = promises.locator('.phone-properties__sublist', { hasText: /^Open$/ })
      await expect(openLine).toBeVisible()
      const opened = promises.getByRole('list', { name: 'Open', exact: true }).locator('.phone-item').first()
      const openedTitle = (await opened.locator('.phone-item__line1').innerText()).trim()
      await expect(opened.locator('.phone-item__line2')).toHaveText(`Set up in ${SECTION}`)
      await rowAct(page, promises, openedTitle, 'Remove')
      await expect(openLine).toHaveCount(0)
      await expect(paid).toHaveCount(1)
    })

    test('Held Beats: Add Held Beat pushes its form, Cancel and the act in its bar; a beat is a row; its ⋯ moves and removes it; Edit shows the handles', async ({ page }) => {
      test.setTimeout(120_000)
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await large(page, sheet)
      const held = sheet.locator('.phone-properties__held')
      const add = async (seconds: string, intention: string) => {
        await row(held, 'Add Held Beat').getByRole('button').tap()
        await settled(page)
        await expect(sheet.getByRole('button', { name: 'Cancel' })).toBeVisible()
        const act = sheet.locator('.phone-sheet__act')
        await expect(act).toHaveText('Add Held Beat')
        await expect(sheet.getByRole('button', { name: 'Hide properties' })).toHaveCount(0)
        const duration = sheet.getByLabel('Duration in seconds')
        await expect(duration).toHaveAttribute('inputmode', 'decimal')
        await duration.fill('0')
        await expect(act).toHaveAttribute('aria-disabled', 'true')
        await expect(sheet.getByRole('alert')).toHaveText('Enter a duration greater than zero.')
        await duration.fill(seconds)
        await expect(act).not.toHaveAttribute('aria-disabled', 'true')
        await sheet.getByLabel('Playable intention (optional)').fill(intention)
        await act.tap()
        await settled(page)
      }
      await add('2', 'Hold on the map')
      await add('3', 'Let the word land')
      const beats = held.locator('.phone-properties__beat')
      await expect(beats).toHaveCount(2)
      await expect(beats.nth(0).locator('.phone-item__line1')).toHaveText('2 sec')
      await expect(beats.nth(0).locator('.phone-item__line2')).toHaveText('Hold on the map')
      // Without a drag: the row's ⋯ moves it (WCAG 2.5.7).
      await rowAct(page, held, 'Held Beat 1', 'Move later')
      await expect(beats.nth(0).locator('.phone-item__line1')).toHaveText('3 sec')
      // Edit: a handle on each row, 44 square at least.
      await held.getByRole('button', { name: 'Edit', exact: true }).tap()
      const handles = held.getByRole('button', { name: /^Reorder Held Beat/ })
      await expect(handles).toHaveCount(2)
      const handle = await boxOf(handles.first())
      expect(handle.width).toBeGreaterThanOrEqual(MIN_TARGET)
      expect(handle.height).toBeGreaterThanOrEqual(MIN_TARGET)
      await held.getByRole('button', { name: 'Done', exact: true }).tap()
      // A tap on a beat pushes it, to change.
      await beats.nth(0).getByRole('button', { name: /^Edit Held Beat 1/ }).tap()
      await settled(page)
      await expect(sheet.locator('.phone-sheet__act')).toHaveText('Save changes')
      await expect(sheet.getByLabel('Duration in seconds')).toHaveValue('3')
      await sheet.getByRole('button', { name: 'Cancel' }).tap()
      await settled(page)
      await rowAct(page, held, 'Held Beat 1', 'Remove')
      await rowAct(page, held, 'Held Beat 1', 'Remove')
      await expect(beats).toHaveCount(0)
    })

    test('the section’s menu ▸ Add Held Beat opens Properties at the new beat’s form', async ({ page }) => {
      await openTutorialScript(page)
      const section = writing(page).locator('.pc-section').nth(2)
      await tapWords(section.locator('.pc-para').first())
      await section.locator('.ed-section-more').tap()
      await page.getByRole('menu', { name: SECTION }).getByRole('menuitem', { name: 'Add Held Beat' }).tap()
      const sheet = sheetOf(page)
      await expect(sheet).toBeVisible()
      await settled(page)
      await expect(sheet.getByRole('button', { name: 'Cancel' })).toBeVisible()
      await expect(sheet.locator('.phone-sheet__act')).toHaveText('Add Held Beat')
      await sheet.getByRole('button', { name: 'Cancel' }).tap()
      await settled(page)
      await expect(sheet.getByRole('tablist', { name: 'Properties' })).toBeVisible()
    })

    test('Document, last: the promise, the facts, Status as a choice, the runtime goal as a number in its row (mock 23c)', async ({ page }) => {
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await large(page, sheet)
      const documentGroup = sheet.locator('.phone-group').last()
      await expect(documentGroup.locator('.phone-group__heading')).toHaveText('Document')
      await documentGroup.scrollIntoViewIfNeeded()
      await expect(row(documentGroup, 'Promise').locator('.phone-item__line2')).toContainText('The English word "coffee"')
      await expect(row(documentGroup, 'Format').locator('.phone-choice__answer')).toHaveText('Video script')
      await expect(row(documentGroup, 'Length').locator('.phone-choice__answer')).toHaveText(/^\d+ min run · \d+ words$/)
      await expect(row(documentGroup, 'Time').locator('.phone-choice__answer')).toHaveText(/^Reading ≈ \d+ min · Speaking ≈ \d+ min$/)
      for (const label of ['Created', 'Updated']) await expect(row(documentGroup, label)).toHaveCount(1)
      // Status: a choice.
      await expect(row(documentGroup, 'Status').locator('.phone-choice__answer')).toHaveText('Draft')
      await row(documentGroup, 'Status').getByRole('button').tap()
      await expect(sheet.getByRole('group', { name: 'Status' }).getByRole('radio', { name: 'Draft' })).toBeChecked()
      await chooseAnswer(page, 'Revised')
      await settled(page)
      await expect(row(documentGroup, 'Status').locator('.phone-choice__answer')).toHaveText('Revised')
      await row(documentGroup, 'Status').getByRole('button').tap()
      await chooseAnswer(page, 'Draft')
      await settled(page)
      // The runtime goal: a tap anywhere on its row puts the caret in its field.
      const target = sheet.locator('#ed-insp-target-minutes')
      await expect(target).toHaveAttribute('inputmode', 'decimal')
      await row(documentGroup, 'Runtime target').locator('.phone-item__line1').tap()
      await expect(target).toBeFocused()
      await target.fill('5')
      await expect(row(documentGroup, 'Pace')).toHaveCount(1)
      await expect(row(documentGroup, 'Words').locator('.phone-choice__answer')).toHaveText(/ of .* (to go|over)$/)
      await expect(row(documentGroup, 'Plays').locator('.phone-choice__answer')).toHaveText(/^≈ \d+ min$/)
      await target.fill('')
      await expect(row(documentGroup, 'Pace')).toHaveCount(0)
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await bodyOf(sheet).evaluate((el) => el.scrollTo(0, el.scrollHeight))
      await settled(page)
      await expectNoSidewaysScroll(page, 'Document')
      await shoot(page, '23c-document-en', size.width)
    })

    test('Craft: Method, Ideate and Memory, each a page; a method as rows of 106; the beat sheet ticks; a worry parked and let go (mocks 24, 24b)', async ({ page }) => {
      test.setTimeout(120_000)
      await openTutorialScript(page)
      await caretIn(page, 2)
      const sheet = await openProperties(page)
      await sheet.getByRole('tab', { name: 'Craft' }).tap()
      await settled(page)
      const craftRows = bodyOf(sheet).locator('.phone-item')
      await expect(craftRows.locator('.phone-item__line1')).toHaveText(['Method', 'Ideate', 'Memory'])
      // The first row stands right under the bar.
      const barBottom = (await boxOf(sheet.locator('.phone-sheet__head'))).y + 48
      expect((await boxOf(craftRows.first())).y - barBottom).toBeLessThan(12)
      await shoot(page, '24-craft-en', size.width)
      await row(sheet, 'Method').getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Method')
      const ruler = row(sheet, 'Act-structure ruler')
      expect((await boxOf(ruler)).height).toBeCloseTo(106, -1)
      await expect(ruler.locator('.phone-item__line3')).toHaveText(/public domain/)
      await shoot(page, '24b-craft-method-en', size.width)
      await row(sheet, '15-beat sheet').getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('15-beat sheet')
      const ticked = sheet.locator('.phone-group__heading', { hasText: /of 15 ticked/ })
      const before = (await ticked.textContent()) ?? ''
      const firstBeat = bodyOf(sheet).locator('.phone-item').first()
      await firstBeat.getByRole('button').tap()
      await expect(ticked).not.toHaveText(before)
      await firstBeat.getByRole('button').tap()
      await expect(ticked).toHaveText(before)
      await sheet.getByRole('button', { name: 'Back to Method' }).tap()
      await sheet.getByRole('button', { name: 'Back to Craft' }).tap()
      await settled(page)
      await row(sheet, 'Memory').getByRole('button').tap()
      await settled(page)
      const worry = sheet.getByRole('textbox', { name: 'Worries' })
      await worry.fill('Is the middle too long?')
      await row(sheet, 'Park it').getByRole('button').tap()
      await settled(page)
      await expect(row(sheet, 'Is the middle too long?')).toHaveCount(1)
      await rowAct(page, sheet, 'Is the middle too long?', 'Let it go')
      await expect(row(sheet, 'Is the middle too long?')).toHaveCount(0)
      await expectNoSidewaysScroll(page, 'Memory')
      await sheet.getByRole('button', { name: 'Back to Craft' }).tap()
      await row(sheet, 'Ideate').getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Ideate')
      await expectNoSidewaysScroll(page, 'Ideate')
    })

    test('ar: an Arabic project’s Properties: the section’s title as typed, from the right; the chrome keeps its layout (mock 23, AR)', async ({ page }) => {
      test.setTimeout(120_000)
      await openArabicProject(page)
      await caretIn(page, 1)
      const sheet = await openProperties(page)
      const first = sheet.locator('.phone-group').first()
      const heading = first.locator('.phone-group__heading')
      await expect(heading).toHaveText(ARABIC.heading)
      expect(await heading.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')
      expect(await heading.evaluate((el) => getComputedStyle(el).textTransform)).toBe('none')
      // The words stand at the sheet's right, 16 in.
      const words = await heading.evaluate((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return range.getBoundingClientRect().right
      })
      expect(words).toBeCloseTo(size.width - 16, -1)
      // The chrome's rows keep their layout: the label leading, the value trailing.
      const role = row(first, 'Role')
      const label = await boxOf(role.locator('.phone-choice__label'))
      const answer = await boxOf(role.locator('.phone-choice__answer'))
      expect(label.x).toBeLessThan(answer.x)
      await expect(first.getByRole('switch', { name: 'Short' })).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Inspector, Arabic')
      await shoot(page, '23-inspector-ar', size.width)
      // An Arabic keyword and an Arabic intention read in their own direction.
      await large(page, sheet)
      const keywords = sheet.locator('.phone-properties__keywords')
      await keywords.getByRole('button', { name: /^Add a keyword to / }).tap()
      await keywords.locator('input').fill('أصول')
      await page.keyboard.press('Enter')
      const chip = keywords.getByRole('button', { name: 'أصول', exact: true })
      await expect(chip).toBeVisible()
      expect(await chip.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')
      const held = sheet.locator('.phone-properties__held')
      await row(held, 'Add Held Beat').getByRole('button').tap()
      await sheet.getByLabel('Duration in seconds').fill('2')
      await sheet.getByLabel('Playable intention (optional)').fill('توقّف عند الخريطة')
      await sheet.locator('.phone-sheet__act').tap()
      await settled(page)
      const intention = held.locator('.phone-properties__beat .phone-item__line2').first()
      await expect(intention).toHaveText('توقّف عند الخريطة')
      expect(await intention.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')
      await expectNoSidewaysScroll(page, 'the Inspector, Arabic, large')
      await shoot(page, '23b-inspector-large-ar', size.width)
      await sheet.locator('.phone-group').last().scrollIntoViewIfNeeded()
      await settled(page)
      await shoot(page, '23c-document-ar', size.width)
      await sheet.getByRole('tab', { name: 'Craft' }).tap()
      await settled(page)
      await shoot(page, '24-craft-ar', size.width)
      await row(sheet, 'Method').getByRole('button').tap()
      await expect(row(sheet, 'Constraints')).toHaveCount(1)
      await expect(row(sheet, 'Act-structure ruler')).toHaveCount(1)
      await settled(page)
      await expectNoSidewaysScroll(page, 'Method, Arabic')
      await shoot(page, '24b-craft-method-ar', size.width)
    })
  })
}
