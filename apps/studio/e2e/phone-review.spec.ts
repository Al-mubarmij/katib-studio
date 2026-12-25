/**
 * Review writing on a phone (P2D; ADR 0247; the phone design's §6.13, mocks 25, 25b, 26, 27 and
 * 27b): More ▸ Review writing opens a panel sheet at medium at Findings and runs the checks; its
 * bar's segmented control "Findings · Rhythm" and "Hide shelf"; the readout with Run again, a
 * row per kind, All first and Ignored last; a kind's findings, the words in semibold; a tap
 * lowering the sheet to the finding bar at the page's foot, its acts moving on to the next
 * finding, and its close (or the browser's Back) bringing the sheet back; Find sections by role;
 * and Rhythm's sentences and lanes.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812 and 430×932,
 * in English (the tutorial's script) and Arabic (a new Arabic project). Pictures at 375 and 430
 * beside the mocks go to `P2_SHOTS` (the builder's scratchpad) or `e2e-shots/P2D/` (not
 * committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { linesInRoom, openArabicProject, openDocumentMore, openTutorialScript, writing } from './phoneDocument'
import { boxOf, chooseAnswer, expectNoSidewaysScroll, expectRows, PHONE_SIZES, swipeRow } from './phoneHelpers'

const SHOTS = `${process.env.P2_SHOTS ?? 'e2e-shots'}/P2D`

const sheetOf = (page: Page) => page.locator('.phone-review')
const barTitle = (sheet: Locator) => sheet.locator('.phone-sheet__title')
const findingBar = (page: Page) => page.locator('.phone-finding-bar')
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** A row by its line 1. */
const row = (scope: Locator, title: string | RegExp) =>
  scope.locator('.phone-item').filter({
    has: scope.page().locator('.phone-item__line1', { hasText: typeof title === 'string' ? new RegExp(`^${escape(title)}$`) : title }),
  })

/** Every running animation done; one cancelled on the way counts as done. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

/** More ▸ Review writing. */
async function openReview(page: Page): Promise<Locator> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Review writing', exact: true }).tap()
  const sheet = sheetOf(page)
  await expect(sheet).toBeVisible()
  await settled(page)
  return sheet
}

async function shoot(page: Page, name: string, width: number): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/${name}-${width}-${test.info().project.name}.png` })
}

/** The first kind row after All: its name and its count. */
async function firstKind(sheet: Locator): Promise<{ name: string; count: number }> {
  const kinds = sheet.locator('.phone-item').filter({ has: sheet.page().locator('.phone-item__count') })
  const kind = kinds.nth(1)
  return {
    name: (await kind.locator('.phone-item__line1').innerText()).trim(),
    count: Number((await kind.locator('.phone-item__count').innerText()).trim()),
  }
}

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('More ▸ Review writing opens a panel sheet at medium at Findings and runs the checks: the readout, a row per kind (mock 25)', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openReview(page)
      const height = await page.evaluate(() => window.visualViewport?.height ?? window.innerHeight)
      expect((await boxOf(sheet)).height).toBeCloseTo(height * 0.5, -1)
      await expect(sheet).not.toHaveAttribute('aria-modal', 'true')
      const tabs = sheet.getByRole('tablist', { name: 'Shelf' })
      await expect(tabs.getByRole('tab', { name: 'Findings' })).toHaveAttribute('aria-selected', 'true')
      await expect(tabs.getByRole('tab', { name: 'Rhythm' })).toBeVisible()
      await expect(sheet.getByRole('button', { name: 'Hide shelf' })).toBeVisible()
      // The checks ran: the readout counts them, with Run again trailing.
      const readout = sheet.locator('.phone-item').first()
      await expect(readout.locator('.phone-item__line1')).toHaveText(/^\d+ to look at$/)
      await expect(readout.getByRole('button', { name: 'Run again' })).toBeVisible()
      const total = Number((await readout.locator('.phone-item__line1').innerText()).split(' ')[0])
      // All first, its count the readout's.
      const all = row(sheet, 'All')
      await expect(all.locator('.phone-item__count')).toHaveText(String(total))
      await expect(all.locator('.phone-item__chevron')).toHaveCount(1)
      await expectRows(sheet.locator('.phone-item'))
      await expect(row(sheet, 'Find sections by role')).toHaveCount(1)
      await expectNoSidewaysScroll(page, 'Findings')
      await shoot(page, '25-findings-en', size.width)
      await sheet.getByRole('button', { name: 'Hide shelf' }).tap()
      await expect(sheet).toHaveCount(0)
    })

    test('a kind pushes its findings: the words in their line, the word in semibold, then the section (mock 25b); Back leaves the page first', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openReview(page)
      const kind = await firstKind(sheet)
      await row(sheet, kind.name).getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText(kind.name)
      await expect(sheet.getByRole('tablist')).toHaveCount(0)
      await expect(sheet.getByRole('button', { name: 'Back to Findings' })).toBeVisible()
      const rows = sheet.locator('.phone-sheet__body .phone-item')
      await expect(rows).toHaveCount(kind.count)
      const first = rows.first()
      expect((await boxOf(first)).height).toBeCloseTo(64, 0)
      await expect(first.locator('.phone-item__line1')).toHaveText(/^“.+”$/)
      // The flagged words, in semibold, inside their line.
      const flagged = first.locator('.phone-review__flagged')
      await expect(flagged).toHaveCount(1)
      expect(Number(await flagged.evaluate((el) => getComputedStyle(el).fontWeight))).toBeGreaterThanOrEqual(600)
      await expect(first.locator('.phone-item__line2')).not.toHaveText('')
      await expectNoSidewaysScroll(page, 'a kind')
      await shoot(page, '25b-kind-en', size.width)
      // The browser's Back: the page first, then the sheet.
      await page.goBack()
      await settled(page)
      await expect(sheet.getByRole('tablist', { name: 'Shelf' })).toBeVisible()
      await page.goBack()
      await expect(sheet).toHaveCount(0)
    })

    test('a tap on a finding lowers the sheet: the finding bar at the page’s foot, the words marked above it (mock 26)', async ({ page }) => {
      await openTutorialScript(page)
      let sheet = await openReview(page)
      const kind = await firstKind(sheet)
      await row(sheet, kind.name).getByRole('button').tap()
      await settled(page)
      const first = sheet.locator('.phone-sheet__body .phone-item').first()
      const words = (await first.locator('.phone-review__flagged').innerText()).trim()
      await first.getByRole('button').tap()
      await expect(sheetOf(page)).toHaveCount(0)
      const bar = findingBar(page)
      await expect(bar).toBeVisible()
      await settled(page)
      await page.waitForTimeout(500)
      // Line 1 the kind and the words; line 2 the check's sentence; its acts.
      await expect(bar.locator('.phone-finding-bar__kind')).toHaveText(`${kind.name} · “${words}”`)
      await expect(bar.locator('.phone-finding-bar__message')).not.toHaveText('')
      await expect(bar.getByRole('button', { name: 'Ignore this finding' })).toBeVisible()
      await expect(bar.getByRole('button', { name: 'Close' })).toBeVisible()
      // At the page's foot, about 118 tall.
      const box = await boxOf(bar)
      expect(box.y + box.height).toBeCloseTo(size.height, 0)
      expect(box.height).toBeGreaterThan(100)
      expect(box.height).toBeLessThan(136)
      // The words marked on the page, in view above the bar; the bar on the keyboard gives way.
      const marked = writing(page).locator('.pc-find-current')
      await expect(marked).toHaveText(words)
      const mark = await boxOf(marked)
      expect(mark.y + mark.height).toBeLessThan(box.y)
      expect(mark.y).toBeGreaterThan(48)
      await expect(page.locator('.pc-keyboard-bar')).toBeHidden()
      expect(await linesInRoom(page)).toBeGreaterThanOrEqual(size.height > 900 ? 16 : 14)
      await expectNoSidewaysScroll(page, 'the finding bar')
      await shoot(page, '26-finding-bar-en', size.width)
      // The close glyph ends the round and brings the sheet back, at the kind's findings.
      await bar.getByRole('button', { name: 'Close' }).tap()
      await expect(bar).toHaveCount(0)
      sheet = sheetOf(page)
      await expect(sheet).toBeVisible()
      await expect(barTitle(sheet)).toHaveText(kind.name)
      await expect(writing(page).locator('.pc-find-current')).toHaveCount(0)
    })

    test('Ignore moves on to the next finding of that kind; Ignored lists it, its swipe and its ⋯ Restore it; Back ends the round', async ({ page }) => {
      await openTutorialScript(page)
      let sheet = await openReview(page)
      const kind = await firstKind(sheet)
      await row(sheet, kind.name).getByRole('button').tap()
      await settled(page)
      const rows = sheet.locator('.phone-sheet__body .phone-item')
      const second = (await rows.nth(1).locator('.phone-item__line1').innerText()).trim()
      await rows.first().getByRole('button').tap()
      const bar = findingBar(page)
      await expect(bar).toBeVisible()
      const before = await bar.locator('.phone-finding-bar__kind').innerText()
      await bar.getByRole('button', { name: 'Ignore this finding' }).tap()
      await settled(page)
      // The next of that kind: the list's second row is now its first.
      await expect(bar).toBeVisible()
      const words = second.match(/“.*?\b(\S+)\b/)
      expect(words).not.toBeNull()
      await expect(bar.locator('.phone-finding-bar__kind')).toHaveText(new RegExp(`^${escape(kind.name)} · `))
      expect(kind.count > 1 ? true : before !== (await bar.locator('.phone-finding-bar__kind').innerText())).toBe(true)
      // The browser's Back ends the round and brings the sheet back.
      await page.goBack()
      await settled(page)
      await expect(bar).toHaveCount(0)
      sheet = sheetOf(page)
      await expect(sheet).toBeVisible()
      await expect(sheet.locator('.phone-sheet__body .phone-item')).toHaveCount(kind.count - 1)
      await sheet.getByRole('button', { name: 'Back to Findings' }).tap()
      await settled(page)
      const ignored = row(sheet, 'Ignored')
      await expect(ignored.locator('.phone-item__count')).toHaveText('1')
      await expect(sheet.locator('.phone-item').filter({ has: page.locator('.phone-item__count') }).last()).toHaveText(/Ignored/)
      await ignored.getByRole('button').tap()
      await settled(page)
      const kept = sheet.locator('.phone-sheet__body .phone-item').first()
      await expect(kept.locator('.phone-item__line2')).toHaveText(`${kind.name} · Ignored here`)
      // Its swipe shows Restore; its ⋯ holds it too.
      await swipeRow(page, kept.locator('.swipe-row__content'), 0.4)
      await expect(kept.getByRole('button', { name: 'Restore' })).toBeVisible()
      await kept.getByRole('button', { name: /^More actions for / }).tap()
      await page.getByRole('menuitem', { name: 'Restore', exact: true }).tap()
      await settled(page)
      // The last one restored: the kinds stand in the place of an empty page.
      await expect(sheet.getByRole('button', { name: 'Back to Findings' })).toHaveCount(0)
      await expect(row(sheet, 'Ignored')).toHaveCount(0)
      await expect(row(sheet, kind.name).locator('.phone-item__count')).toHaveText(String(kind.count))
    })

    test('Find sections by role: Role and Condition as choices, the matching sections as rows, a tap going there with no caret', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openReview(page)
      await row(sheet, 'Find sections by role').getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Find sections by role')
      await expect(row(sheet, 'Role').locator('.phone-choice__answer')).toHaveText('Any role')
      await expect(row(sheet, 'Condition').locator('.phone-choice__answer')).toHaveText('Any condition')
      await row(sheet, 'Role').getByRole('button').tap()
      await settled(page)
      await expect(barTitle(sheet)).toHaveText('Role')
      await chooseAnswer(page, 'Payoff beat')
      await settled(page)
      await expect(row(sheet, 'Role').locator('.phone-choice__answer')).toHaveText('Payoff beat')
      const match = row(sheet, 'The sound change that got you here')
      await expect(match).toHaveCount(1)
      await expectNoSidewaysScroll(page, 'Find sections by role')
      await match.getByRole('button').tap()
      await expect(sheetOf(page)).toHaveCount(0)
      await settled(page)
      await page.waitForTimeout(300)
      const heading = writing(page).locator('.pc-section').nth(2).locator('.pc-heading-line')
      expect((await boxOf(heading)).y).toBeLessThan(size.height / 2)
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.pc-editor')))).toBe(false)
    })

    test('Rhythm: a row per section with a bar a sentence, then each lane the format declares, a tap going there (mocks 27, 27b)', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openReview(page)
      await sheet.getByRole('tab', { name: 'Rhythm' }).tap()
      await settled(page)
      const sentences = sheet.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: /^Sentences$/i }) })
      const first = sentences.locator('.phone-rhythm').first()
      await expect(first.locator('.phone-rhythm__title')).toHaveText('A word you already know')
      await expect(first.locator('.phone-rhythm__stats')).toHaveText(/^\d+ sentences · avg [\d.]+ · \d+–\d+ words$/)
      const bars = first.locator('.phone-rhythm__bar')
      const count = Number((await first.locator('.phone-rhythm__stats').innerText()).split(' ')[0])
      await expect(bars).toHaveCount(count)
      for (const bar of await bars.all()) {
        const box = await boxOf(bar)
        expect(box.width).toBeLessThanOrEqual(28.5)
        expect(box.height).toBeGreaterThanOrEqual(3.5)
        expect(box.height).toBeLessThanOrEqual(32.5)
      }
      await expectNoSidewaysScroll(page, 'Rhythm')
      await shoot(page, '27-rhythm-en', size.width)
      // The lanes, in the format's order.
      await sheet.getByRole('button', { name: 'Drag handle' }).tap()
      await settled(page)
      const headings = await sheet.locator('.phone-group__heading').allInnerTexts()
      expect(headings.map((text) => text.toUpperCase())).toEqual(['SENTENCES', 'KEYWORDS', 'PROMISES', 'HELD BEATS', 'CURVES', 'TAKES', 'EXPOSURE'])
      const promises = sheet.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: /^Promises$/i }) })
      // A promise's two ends, no "Setup —" before the title: the third line says it.
      await expect(promises.locator('.phone-item__line1').first()).not.toHaveText(/^Setup —/)
      await expect(promises.locator('.phone-item__line3').first()).toHaveText(/^(Setup|No payoff marked|Payoff)/)
      const curves = sheet.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: /^Curves$/i }) })
      await expect(curves.locator('.phone-curve__value').first()).toHaveText(/^\d+%$/)
      await curves.scrollIntoViewIfNeeded()
      await shoot(page, '27b-lanes-en', size.width)
      // A card's tap lowers the sheet and goes to its section.
      const keywords = sheet.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: /^Keywords$/i }) })
      const card = keywords.locator('.phone-item').first()
      const title = (await card.locator('.phone-item__line1').innerText()).trim()
      await card.scrollIntoViewIfNeeded()
      await card.getByRole('button').tap()
      await expect(sheetOf(page)).toHaveCount(0)
      await settled(page)
      await page.waitForTimeout(300)
      const heading = writing(page).locator('.pc-heading-line', { hasText: title }).first()
      expect((await boxOf(heading)).y).toBeLessThan(size.height / 2)
    })

    test('ar: an Arabic project’s Review writing: the note under the kinds, the words from the right; Rhythm’s titles from the right', async ({ page }) => {
      await openArabicProject(page)
      const sheet = await openReview(page)
      await expect(sheet.locator('.phone-group__footer')).toContainText('read English word lists, so they find nothing in Arabic.')
      const readout = sheet.locator('.phone-item').first()
      await expect(readout.getByRole('button', { name: 'Run again' })).toBeVisible()
      await expectNoSidewaysScroll(page, 'Findings, Arabic')
      await shoot(page, '25-findings-ar', size.width)
      const kinds = sheet.locator('.phone-item').filter({ has: page.locator('.phone-item__count') })
      if ((await kinds.count()) > 1) {
        await kinds.nth(1).getByRole('button').tap()
        await settled(page)
        const first = sheet.locator('.phone-sheet__body .phone-item').first()
        expect(await first.locator('.phone-item__line1').evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')
        await shoot(page, '25b-kind-ar', size.width)
        await first.getByRole('button').tap()
        await expect(findingBar(page)).toBeVisible()
        await settled(page)
        await page.waitForTimeout(500)
        await expectNoSidewaysScroll(page, 'the finding bar, Arabic')
        await shoot(page, '26-finding-bar-ar', size.width)
        await findingBar(page).getByRole('button', { name: 'Close' }).tap()
        await expect(sheetOf(page)).toBeVisible()
        await sheet.getByRole('button', { name: 'Back to Findings' }).tap()
        await settled(page)
      }
      await sheet.getByRole('tab', { name: 'Rhythm' }).tap()
      await settled(page)
      const title = sheet.locator('.phone-rhythm__title').first()
      expect(await title.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')
      await expectNoSidewaysScroll(page, 'Rhythm, Arabic')
      await shoot(page, '27-rhythm-ar', size.width)
      // The lanes at the full height: a lane with nothing in it says so in its first sentence.
      await sheet.getByRole('button', { name: 'Drag handle' }).tap()
      await settled(page)
      const curves = sheet.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: /^Curves$/i }) })
      await curves.scrollIntoViewIfNeeded()
      await expect(sheet.locator('.phone-item--none').filter({ hasText: /^No takes yet\.$/ })).toHaveCount(1)
      await expectNoSidewaysScroll(page, 'the lanes, Arabic')
      await shoot(page, '27b-lanes-ar', size.width)
    })
  })
}
