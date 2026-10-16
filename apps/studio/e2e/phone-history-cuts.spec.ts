/**
 * Version history and Cuts on a phone (P2F; ADR 0247; the phone design's §6.20 and §7.17, mocks
 * 34, 35, 67 and 67b).
 *
 *  · More ▸ Version history opens a screen over the page: "Name current version" as a field
 *    whose Return names it, "Only show named versions", and one list by time (ADR 0236 S-14). A row
 *    shows that version: the page as it was, read-only, with the bar's More (Rename this
 *    version, Say what changed), Restore (an alert first) and Older · Newer at the foot. Back
 *    returns to the list, then to the page; the browser's Back does the same.
 *  · The project's Cuts row opens the tray: Search cuts, a row a cut (its title, the start of
 *    its text, when it was cut), Restore in the row's ⋯, on a held finger and on a swipe; a tap
 *    shows the cut whole with Restore in the bar. A restored section is shown back in the page.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812 and 430×932,
 * in English (the tutorial, which holds a named version and a cut) and Arabic (a new Arabic
 * project). Pictures beside the mocks go to `P2_SHOTS` (the builder's scratchpad) or
 * `e2e-shots/P2F/` (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { ARABIC, documentBar, openArabicProject, openDocumentMore, openTutorialScript, writing } from './phoneDocument'
import { boxOf, directionOf, expectNoSidewaysScroll, longPress, MIN_TARGET, openTutorial, PHONE_SIZES, swipeRow, toProjectScreen } from './phoneHelpers'

const SHOTS = `${process.env.P2_SHOTS ?? 'e2e-shots'}/P2F`

const historyOf = (page: Page) => page.getByRole('dialog', { name: 'Version history', exact: true })
const cutsOf = (page: Page) => page.locator('.phone-cuts')
const alertOf = (page: Page) => page.getByRole('alertdialog')

async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

async function shoot(page: Page, name: string, width: number): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/${name}-${width}-${test.info().project.name}.png` })
}

/** More ▸ Version history. */
async function openHistory(page: Page): Promise<Locator> {
  const more = await openDocumentMore(page)
  await more.getByRole('menuitem', { name: 'Version history', exact: true }).tap()
  const history = historyOf(page)
  await expect(history).toBeVisible()
  await settled(page)
  return history
}

const versionRow = (history: Locator, name: string) => history.locator('.phone-history__row').filter({ has: history.page().locator('.phone-item__line1', { hasText: name }) })
const titleOf = (screen: Locator) => screen.locator('.phone-bar').first().getByRole('heading', { level: 1 })

/** Name the current version in the list's field: its Return names it. */
async function nameDraft(page: Page, history: Locator, name: string): Promise<void> {
  const field = history.getByRole('textbox', { name: 'Name current version' })
  await field.tap()
  await page.keyboard.insertText(name)
  await page.keyboard.press('Enter')
  await expect(field).toHaveValue('')
  await expect(versionRow(history, name)).toBeVisible()
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
}

/** A row of the project's own screen. */
const projectRow = (page: Page, name: string) => page.locator('.phone-project-screen > .phone-group .phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${name}$`) }) })

async function openCuts(page: Page): Promise<Locator> {
  await projectRow(page, 'Cuts').locator('.phone-item__main').tap()
  const cuts = cutsOf(page)
  await expect(cuts).toBeVisible()
  await expect(titleOf(cuts)).toHaveText('Cuts')
  await settled(page)
  return cuts
}

/** Remove a section from the page by its own ⋯: it goes to Cuts. */
async function removeSection(page: Page, index: number): Promise<string> {
  const section = writing(page).locator('.pc-section').nth(index)
  const title = (await section.locator('.pc-heading-text').innerText()).trim()
  await section.locator('.pc-para').first().tap()
  const more = section.locator('.ed-section-more')
  await expect(more).toBeVisible()
  await more.tap()
  await page.getByRole('menuitem', { name: 'Remove section' }).tap()
  await expect(writing(page).locator('.pc-heading-text', { hasText: title })).toHaveCount(0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  return title
}

for (const size of PHONE_SIZES) {
  test.describe(`Version history and Cuts at ${size.width}×${size.height}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('Version history: the list, naming the draft, a version with its More, Older and Newer, and Restore', async ({ page }) => {
      await openTutorialScript(page)
      // Words the named version does not hold, so a restore shows.
      const added = 'A LINE WRITTEN AFTER THE DRAFT.'
      await writing(page).locator('.pc-section').first().locator('.pc-para').first().tap()
      await page.waitForTimeout(150)
      await page.keyboard.insertText(added)
      await expect(writing(page)).toContainText(added)
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

      const history = await openHistory(page)
      const box = await boxOf(history)
      expect([box.x, box.y, Math.round(box.width), Math.round(box.height)]).toEqual([0, 0, size.width, size.height])
      expect(await page.locator('#root').evaluate((root) => (root as HTMLElement).inert)).toBe(true)
      await expectNoSidewaysScroll(page, 'Version history')
      await expect(titleOf(history)).toHaveText('Version history')
      await expect(history.getByRole('button', { name: /^Back to / })).toBeVisible()
      await expect(history.getByRole('textbox', { name: 'Name current version' })).toHaveAttribute('enterkeyhint', 'done')
      const namedOnly = history.getByRole('switch', { name: 'Only show named versions' })
      await expect(namedOnly).not.toBeChecked()
      // One list by time, with no group headings (S-14).
      await expect(history.locator('.phone-group__heading')).toHaveCount(0)
      const first = versionRow(history, 'First full draft')
      await expect(first).toBeVisible()
      await expect(first.locator('.phone-item__line2')).toHaveText(/\d.* · [\d,]+ words$/)
      expect((await boxOf(first)).height).toBeGreaterThanOrEqual(64)
      await shoot(page, '34-version-history', size.width)

      // Name current version: Return names it, and it shows with the named versions.
      await nameDraft(page, history, 'Second pass')
      await namedOnly.locator('xpath=ancestor::label').tap()
      await expect(namedOnly).toBeChecked()
      await expect(versionRow(history, 'Second pass')).toBeVisible()
      await expect(first).toBeVisible()
      await namedOnly.locator('xpath=ancestor::label').tap()
      await expect(namedOnly).not.toBeChecked()

      // A version: its page as it was, read-only, under its own bar.
      await first.locator('.phone-item__main').tap()
      await expect(titleOf(history)).toHaveText('First full draft')
      await expect(history.getByRole('button', { name: 'Back to Version history' })).toBeVisible()
      const restore = history.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true })
      await expect(restore).toBeVisible()
      const versionPage = history.locator('.vh-page')
      await expect(versionPage).toBeVisible()
      await expect(versionPage).toHaveAttribute('contenteditable', 'false')
      await expect(versionPage).not.toContainText(added)
      expect(await versionPage.locator('.pc-para').first().evaluate((element) => getComputedStyle(element).fontSize)).toBe('17px')
      await expect(history.locator('.phone-version__facts').first().locator('time')).toBeVisible()
      // The first section's title stands close under the facts line, as on the page (mock 35).
      const factsBox = await boxOf(history.locator('.phone-version__facts').first())
      const headingBox = await boxOf(versionPage.locator('.pc-heading-text').first())
      expect(headingBox.y - (factsBox.y + factsBox.height)).toBeLessThanOrEqual(28)
      expect(await versionPage.locator('.pc-heading-text').first().evaluate((element) => getComputedStyle(element).fontSize)).toBe('22px')
      const older = page.locator('.phone-docked').getByRole('button', { name: 'Older' })
      const newer = page.locator('.phone-docked').getByRole('button', { name: 'Newer' })
      await expect(older).toHaveAttribute('aria-disabled', 'true')
      await expect(newer).not.toHaveAttribute('aria-disabled', 'true')
      for (const act of [restore, older, newer]) expect((await boxOf(act)).height).toBeGreaterThanOrEqual(MIN_TARGET)
      await expectNoSidewaysScroll(page, 'a version')
      await settled(page)
      await shoot(page, '35-version', size.width)

      // More: Rename this version turns the title into a field; Say what changed is a sheet.
      await history.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menuitem', { name: 'Rename this version' }).tap()
      const nameField = history.getByRole('textbox', { name: 'Version name' })
      await expect(nameField).toHaveValue('First full draft')
      await nameField.fill('First draft')
      await page.keyboard.press('Enter')
      await expect(titleOf(history)).toHaveText('First draft')
      await history.locator('.phone-bar').getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menuitem', { name: 'Say what changed' }).tap()
      // The notice that the draft was named has gone by now on a phone in hand; wait it out.
      await expect(page.locator('.toast__text')).toBeHidden({ timeout: 20_000 })
      const sheet = page.locator('.phone-history-sheet')
      await expect(sheet).toBeVisible()
      await sheet.getByRole('textbox', { name: 'What changed in this version' }).fill('Cut the sponsor read.')
      await shoot(page, '35-say-what-changed', size.width)
      await sheet.getByRole('button', { name: 'Save', exact: true }).tap()
      await expect(sheet).toHaveCount(0)

      // Newer steps to the draft named after it; Older comes back.
      await newer.tap()
      await expect(titleOf(history)).toHaveText('Second pass')
      await expect(history.locator('.vh-page')).toContainText(added)
      await expect(older).not.toHaveAttribute('aria-disabled', 'true')
      await older.tap()
      await expect(titleOf(history)).toHaveText('First draft')

      // The browser's Back returns to the list, where the note is the row's third line.
      await page.goBack()
      await expect(titleOf(history)).toHaveText('Version history')
      const renamed = versionRow(history, 'First draft')
      await expect(renamed.locator('.phone-item__line3')).toHaveText('Cut the sponsor read.')
      await shoot(page, '34-version-history-note', size.width)

      // Restore asks first, then the page holds that version and shows.
      await renamed.locator('.phone-item__main').tap()
      await restore.tap()
      const alert = alertOf(page)
      await expect(alert).toContainText('Restore this version?')
      await expect(alert).toContainText('Your current draft stays one Undo away.')
      await shoot(page, '35-restore-alert', size.width)
      await alert.getByRole('button', { name: 'Cancel' }).tap()
      await expect(alert).toHaveCount(0)
      await expect(titleOf(history)).toHaveText('First draft')
      await restore.tap()
      await alertOf(page).getByRole('button', { name: 'Restore', exact: true }).tap()
      await expect(history).toHaveCount(0)
      await expect(documentBar(page)).toBeVisible()
      await expect(writing(page)).not.toContainText(added)

      // Back from the list returns to the page; More ▸ Properties still opens Properties.
      const again = await openHistory(page)
      await again.getByRole('button', { name: /^Back to / }).tap()
      await expect(again).toHaveCount(0)
      await expect(writing(page)).toBeVisible()
    })

    test('Cuts: the tray, its search, a cut whole, and Restore from the row and from the bar', async ({ page }) => {
      await openTutorial(page)
      await expect(projectRow(page, 'Cuts').locator('.phone-item__count')).toHaveText('1')
      const cuts = await openCuts(page)
      await expectNoSidewaysScroll(page, 'Cuts')
      await expect(cuts.getByRole('button', { name: /^Back to / })).toBeVisible()
      const search = cuts.getByRole('searchbox', { name: 'Search cuts' })
      await expect(search).toBeVisible()
      const rows = cuts.locator('.phone-cut-row')
      await expect(rows).toHaveCount(1)
      const title = (await rows.first().locator('.phone-item__line1').innerText()).trim()
      expect(title.length).toBeGreaterThan(3)
      await expect(rows.first().locator('.phone-item__line3')).toHaveText(/^Cut /)
      expect((await boxOf(rows.first())).height).toBeGreaterThanOrEqual(88)
      await shoot(page, '67-cuts', size.width)

      // Search narrows by the cut's words.
      await search.fill('zzzz')
      await expect(rows).toHaveCount(0)
      await expect(cuts).toContainText('No cuts match your search.')
      await search.fill(title.slice(0, 5))
      await expect(rows).toHaveCount(1)
      await search.fill('')
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

      // Restore is in the row's ⋯ and on a held finger.
      const more = rows.first().getByRole('button', { name: `More actions for ${title}` })
      expect((await boxOf(more)).width).toBeGreaterThanOrEqual(MIN_TARGET)
      await more.tap()
      await expect(page.getByRole('menuitem', { name: 'Restore', exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)
      await longPress(page, rows.first().locator('.phone-item__main'))
      await expect(page.getByRole('menuitem', { name: 'Restore', exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toHaveCount(0)

      // A tap shows the cut whole, read-only, with Restore last in the bar.
      await rows.first().locator('.phone-item__main').tap()
      await expect(titleOf(cuts)).toHaveText(title)
      await expect(cuts.getByRole('button', { name: 'Back to Cuts' })).toBeVisible()
      await expect(cuts.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true })).toBeVisible()
      const para = cuts.locator('.phone-cut__para').first()
      await expect(para).toBeVisible()
      expect(await para.evaluate((element) => getComputedStyle(element).fontSize)).toBe('17px')
      await expectNoSidewaysScroll(page, 'a cut')
      await shoot(page, '67b-cut', size.width)
      await page.goBack()
      await expect(titleOf(cuts)).toHaveText('Cuts')

      // A swipe shows Restore; it puts the section back and shows it in the page.
      await swipeRow(page, rows.first(), 0.35)
      const swiped = rows.first().getByRole('button', { name: 'Restore', exact: true })
      await expect(swiped).toBeVisible()
      await shoot(page, '67-cuts-swipe', size.width)
      await swiped.tap()
      await expect(cuts).toHaveCount(0)
      await expect(documentBar(page)).toBeVisible()
      const heading = writing(page).locator('.pc-heading-text', { hasText: title })
      await expect(heading).toHaveCount(1)
      await expect(heading).toBeInViewport()

      // Removed again from the page, it is in the tray; Restore in its bar puts it back.
      const index = await writing(page)
        .locator('.pc-section')
        .evaluateAll((sections, wanted) => sections.findIndex((section) => section.querySelector('.pc-heading-text')?.textContent?.trim() === wanted), title)
      expect(index).toBeGreaterThanOrEqual(0)
      await removeSection(page, index)
      await toProjectScreen(page)
      const tray = await openCuts(page)
      await tray.locator('.phone-cut-row').first().locator('.phone-item__main').tap()
      await tray.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true }).tap()
      await expect(tray).toHaveCount(0)
      await expect(writing(page).locator('.pc-heading-text', { hasText: title })).toHaveCount(1)
      await toProjectScreen(page)
      await expect(projectRow(page, 'Cuts').locator('.phone-item__count')).toHaveCount(0)
    })

    test('Arabic: a named draft and its page read right to left; a removed section waits in Cuts and comes back', async ({ page }) => {
      await openArabicProject(page)
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      const draft = 'المسودة الأولى'
      const history = await openHistory(page)
      await nameDraft(page, history, draft)
      const row = versionRow(history, draft)
      expect(await directionOf(row.locator('.phone-item__line1'))).toBe('rtl')
      await expectNoSidewaysScroll(page, 'Version history, Arabic')
      await shoot(page, '34-version-history-ar', size.width)
      await row.locator('.phone-item__main').tap()
      await expect(titleOf(history)).toHaveText(draft)
      const versionPage = history.locator('.vh-page')
      await expect(versionPage).toContainText(ARABIC.heading)
      expect(await directionOf(versionPage.locator('.pc-para').first())).toBe('rtl')
      await expectNoSidewaysScroll(page, 'a version, Arabic')
      await settled(page)
      await shoot(page, '35-version-ar', size.width)
      await history.getByRole('button', { name: 'Back to Version history' }).tap()
      await history.getByRole('button', { name: /^Back to / }).tap()
      await expect(history).toHaveCount(0)

      // Nothing cut yet; then the second section is removed and waits in the tray.
      await toProjectScreen(page)
      const empty = await openCuts(page)
      await expect(empty).toContainText('No cuts yet.')
      await expect(empty.getByRole('searchbox')).toHaveCount(0)
      await empty.getByRole('button', { name: /^Back to / }).tap()
      await page.locator('.phone-project-screen .phone-item.is-current .phone-item__main').tap()
      await expect(writing(page)).toBeVisible()
      const removed = await removeSection(page, 1)
      expect(removed).toBe(ARABIC.heading)
      await toProjectScreen(page)
      const cuts = await openCuts(page)
      const cut = cuts.locator('.phone-cut-row').first()
      await expect(cut.locator('.phone-item__line1')).toHaveText(ARABIC.heading)
      expect(await directionOf(cut.locator('.phone-item__line1'))).toBe('rtl')
      await expectNoSidewaysScroll(page, 'Cuts, Arabic')
      await shoot(page, '67-cuts-ar', size.width)
      await cut.locator('.phone-item__main').tap()
      expect(await directionOf(cuts.locator('.phone-cut__para').first())).toBe('rtl')
      await shoot(page, '67b-cut-ar', size.width)
      await cuts.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true }).tap()
      await expect(cuts).toHaveCount(0)
      await expect(writing(page).locator('.pc-heading-text', { hasText: ARABIC.heading })).toHaveCount(1)
    })
  })
}
