/**
 * The Outline and Word count on a phone (P2A; ADR 0247; the phone design's §6.10, §6.14, and
 * Part 2 decision 3): the Outline sheet from the top bar's icon, its head line and filter, its
 * rows, a tap that goes to a section, the filter over the list and the page, Edit's reorder by
 * drag, the section's menu from a held row; Word count from More, from the head line and from
 * the counter, the counter itself; and what §6.23 lists as gone from the page: the Keywords
 * row over the writing and the reading-time pill floating over it.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812 and 430×932,
 * in English (the tutorial's script) and Arabic (a new Arabic project). Pictures at 375 and 430
 * beside mocks 19, 19b, 28 and 28b go to `P2_SHOTS` (the builder's scratchpad) or
 * `e2e-shots/P2A/` (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { withKeyboard } from './onScreenKeyboard'
import { documentBar, openArabicProject, openDocumentMore, openTutorialScript, writing } from './phoneDocument'
import { boxOf, dragDown, expectInsideWindow, longPress, MIN_TARGET, PHONE_SIZES } from './phoneHelpers'
import { reloadInLibrary } from './library'

const SHOTS = `${process.env.P2_SHOTS ?? 'e2e-shots'}/P2A`

/** The tutorial script's sections, in order, as the Outline lists them (mock 19). */
const SECTIONS = [
  'A word you already know',
  'Where the word starts',
  'The sound change that got you here',
  'How the word traveled',
  "A word from today's sponsor",
  "What's next",
] as const

const outlineButton = (page: Page) => documentBar(page).getByRole('button', { name: 'Outline' })
const outlineSheet = (page: Page) => page.getByRole('dialog', { name: 'Outline' })
const rowsOf = (sheet: Locator) => sheet.locator('.phone-outline__row')
const headOf = (sheet: Locator) => sheet.locator('.phone-outline__length')
const filterOf = (sheet: Locator) => sheet.locator('.phone-outline__filter')

/** The visual viewport's height, what a sheet's heights are measured from. */
const viewportHeight = (page: Page) => page.evaluate(() => window.visualViewport?.height ?? window.innerHeight)

/** Whether the writing's page holds the focus (the caret, and on a phone the keyboard). */
const pageHasFocus = (page: Page) => page.evaluate(() => Boolean(document.activeElement?.closest('.pc-editor')))

/** Every running animation done; one cancelled on the way rejects, and counts as done. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

async function openOutline(page: Page): Promise<Locator> {
  await outlineButton(page).tap()
  const sheet = outlineSheet(page)
  await expect(sheet).toBeVisible()
  await settled(page)
  return sheet
}

async function chooseFilter(page: Page, sheet: Locator, name: string): Promise<void> {
  await filterOf(sheet).tap()
  await page.getByRole('menuitemcheckbox', { name, exact: true }).or(page.getByRole('menuitem', { name, exact: true })).tap()
  await settled(page)
}

/** Word count, from the document's More. */
async function openWordCountFromMore(page: Page): Promise<Locator> {
  const more = await openDocumentMore(page)
  await more.getByRole('menuitem', { name: 'Word count' }).tap()
  const sheet = page.getByRole('dialog', { name: /^(Video script|Selection)$/ })
  await expect(sheet).toBeVisible()
  await settled(page)
  return sheet
}

/** Word count's rows, label and value. */
const wordCountRows = (sheet: Locator): Promise<[string, string][]> =>
  sheet.locator('.phone-item').evaluateAll((items) =>
    items.map((item): [string, string] => [
      item.querySelector('.phone-item__line1')?.textContent?.trim() ?? '',
      item.querySelector('.phone-item__value')?.textContent?.trim() ?? '',
    ]),
  )

/** Word count's values by their labels. */
const wordCountValues = async (sheet: Locator): Promise<Record<string, string>> => Object.fromEntries(await wordCountRows(sheet))

async function turnCounterOn(page: Page): Promise<void> {
  const more = await openDocumentMore(page)
  await more.getByRole('menuitem', { name: 'View options' }).tap()
  await page.getByRole('menuitemcheckbox', { name: 'Show Word Count' }).tap()
  await settled(page)
}

const counter = (page: Page) => page.locator('.phone-counter')

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('what goes from the page (§6.23): no Keywords row, no reading-time pill, nothing floating', async ({ page }) => {
      await openTutorialScript(page)
      await expect(page.locator('.ed-lanes-toggle')).toHaveCount(0)
      await expect(page.locator('.phone-status')).toHaveCount(0)
      await expect(page.getByText(/^Reading ≈/)).toHaveCount(0)
      // The counter is off until the writer turns it on.
      await expect(counter(page)).toHaveCount(0)
      // Nothing stands over the writing but the top bar.
      const fixed = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((element) => {
            const style = getComputedStyle(element)
            const box = element.getBoundingClientRect()
            return (style.position === 'fixed' || style.position === 'sticky') && box.width > 0 && box.height > 0 && style.visibility !== 'hidden'
          })
          .filter((element) => !element.closest('.phone-document-bar'))
          .map((element) => element.className),
      )
      expect(fixed).toEqual([])
    })

    test('the Outline opens at the large height: its bar, and the head line and filter in one 44px row', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openOutline(page)
      const height = (await boxOf(sheet)).height
      expect(height).toBeCloseTo((await viewportHeight(page)) - 12, -1)
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Outline')
      await expect(sheet.getByRole('button', { name: 'Edit' })).toBeVisible()
      await expect(sheet.getByRole('button', { name: 'Close' })).toBeVisible()
      const head = headOf(sheet)
      await expect(head).toHaveText(/^\d+ min run · \d+ words$/)
      const filter = filterOf(sheet)
      await expect(filter).toHaveText('All sections')
      const headBox = await boxOf(head)
      const filterBox = await boxOf(filter)
      expect(headBox.height).toBeGreaterThanOrEqual(MIN_TARGET)
      expect(Math.abs(headBox.y - filterBox.y)).toBeLessThan(2)
      expect((await boxOf(sheet.locator('.phone-outline__head'))).height).toBeCloseTo(44, 0)
      expect(filterBox.x).toBeGreaterThan(headBox.x)
      await expectInsideWindow(page, [head, filter])
    })

    test('a row per section: its small line, its title, its opening words and length; the section in view is current', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openOutline(page)
      const rows = rowsOf(sheet)
      await expect(rows).toHaveCount(SECTIONS.length)
      for (const [index, title] of SECTIONS.entries()) {
        await expect(rows.nth(index).locator('.phone-outline__title')).toHaveText(title)
      }
      const first = rows.first()
      await expect(first.locator('.phone-outline__small-line')).toHaveText('Hook · Setup · 2 takes', { ignoreCase: true })
      await expect(first.locator('.phone-outline__section-length')).toHaveText(/^\d+:\d\d$/)
      await expect(first.locator('.phone-outline__opening')).toContainText('Every morning')
      expect((await boxOf(first)).height).toBeCloseTo(88, 0)
      await expect(rows.nth(2).locator('.phone-outline__small-line')).toHaveText('Payoff beat · Payoff · Short · 1 source', { ignoreCase: true })
      await expect(first.getByRole('button')).toHaveAttribute('aria-current', 'true')
      // The bar marks the current row at its leading edge.
      const bar = await first.evaluate((row) => {
        const style = getComputedStyle(row, '::before')
        return { width: style.width, left: row.getBoundingClientRect().left }
      })
      expect(bar.width).toBe('3px')
    })

    test('a tap on a row closes the sheet and puts its heading at the top of the page, the keyboard down', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openOutline(page)
      await rowsOf(sheet).nth(3).tap()
      await expect(sheet).toHaveCount(0)
      await settled(page)
      await page.waitForTimeout(400)
      const heading = writing(page).locator('.pc-section').nth(3).locator('.pc-heading-line')
      const top = (await boxOf(heading)).y
      const barBottom = (await boxOf(documentBar(page))).y + 48
      expect(top).toBeGreaterThanOrEqual(barBottom - 1)
      expect(top).toBeLessThanOrEqual(barBottom + 40)
      expect(await pageHasFocus(page)).toBe(false)
    })

    test('dragged down, the Outline keeps the medium height (mock 19b)', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openOutline(page)
      const vh = await viewportHeight(page)
      await dragDown(page, sheet.getByRole('button', { name: 'Drag handle' }), vh * 0.4)
      await settled(page)
      expect((await boxOf(sheet)).height).toBeCloseTo(vh * 0.5, -1)
    })

    test('the filter: a choice filters the list and the page, the head line counts it, and the Outline icon is filled', async ({ page }) => {
      await openTutorialScript(page)
      let sheet = await openOutline(page)
      await chooseFilter(page, sheet, 'Marked as a Short')
      await expect(rowsOf(sheet)).toHaveCount(1)
      await expect(rowsOf(sheet).first().locator('.phone-outline__title')).toHaveText(SECTIONS[2])
      await expect(headOf(sheet)).toHaveText('1 of 6 sections')
      await expect(filterOf(sheet)).toHaveText('Marked as a Short')
      // Edit is not offered while a filter hides rows.
      await expect(sheet.getByRole('button', { name: 'Edit' })).toHaveCount(0)
      // The page: the sections outside the filter recede.
      await expect(writing(page).locator('.pc-section.is-off-lane')).toHaveCount(5)
      await expect(writing(page).locator('.pc-section').nth(2)).not.toHaveClass(/is-off-lane/)
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(outlineButton(page)).toHaveAttribute('aria-pressed', 'true')
      sheet = await openOutline(page)
      await chooseFilter(page, sheet, 'No source linked')
      await expect(rowsOf(sheet)).toHaveCount(5)
      await chooseFilter(page, sheet, 'Linked to a source')
      await expect(rowsOf(sheet)).toHaveCount(1)
      await chooseFilter(page, sheet, 'etymology')
      await expect(rowsOf(sheet)).toHaveCount(1)
      await expect(rowsOf(sheet).first().locator('.phone-outline__title')).toHaveText(SECTIONS[3])
      await chooseFilter(page, sheet, 'All sections')
      await expect(rowsOf(sheet)).toHaveCount(6)
      await expect(headOf(sheet)).toHaveText(/min run/)
      await expect(writing(page).locator('.pc-section.is-off-lane')).toHaveCount(0)
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(outlineButton(page)).toHaveAttribute('aria-pressed', 'false')
    })

    test('Edit: a handle on each row; a drag moves the section and the page follows; Done ends it', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openOutline(page)
      await sheet.getByRole('button', { name: 'Edit' }).tap()
      const handles = sheet.getByRole('button', { name: /^Reorder “/ })
      await expect(handles).toHaveCount(6)
      const handle = await boxOf(handles.first())
      expect(handle.width).toBeGreaterThanOrEqual(MIN_TARGET)
      expect(handle.height).toBeGreaterThanOrEqual(MIN_TARGET)
      // The fourth section, dragged up past the second.
      const rows = rowsOf(sheet)
      const from = await boxOf(rows.nth(3))
      const to = await boxOf(rows.nth(1))
      await dragDown(page, handles.nth(3), to.y + 10 - (from.y + from.height / 2))
      await settled(page)
      await expect(rows.nth(1).locator('.phone-outline__title')).toHaveText(SECTIONS[3])
      await expect(writing(page).locator('.pc-section').nth(1).locator('.pc-heading-text')).toHaveText(SECTIONS[3])
      await sheet.getByRole('button', { name: 'Done' }).tap()
      await expect(handles).toHaveCount(0)
      await expect(sheet.getByRole('button', { name: 'Edit' })).toBeVisible()
    })

    test('a long press on a row opens the section’s menu, titled with its title', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openOutline(page)
      await longPress(page, rowsOf(sheet).nth(2))
      const menu = page.getByRole('menu', { name: SECTIONS[2], exact: true })
      await expect(menu).toBeVisible()
      await expect(menu.getByRole('menuitem', { name: 'Move section up' })).toBeVisible()
    })

    test('Word count from More: titled by the format, as tall as its rows, the page above it', async ({ page }) => {
      await openTutorialScript(page)
      const sheet = await openWordCountFromMore(page)
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Video script')
      const rows = await wordCountRows(sheet)
      // The desk's status bar facts, in its order: the language, the save state where there is
      // one, the length (the run time, which is the speaking figure: the desk states it once,
      // ADR 0042), the words and the reading clock.
      expect(rows.map(([label]) => label).filter((label) => label !== 'Saved')).toEqual(['Language', 'Length', 'Words', 'Reading'])
      const values = Object.fromEntries(rows) as Record<string, string>
      expect(values.Language).toBe('Automatic')
      expect(values.Length).toMatch(/^\d+ min run$/)
      expect(values.Words).toMatch(/^\d[\d,]*$/)
      expect(values.Reading).toMatch(/^≈ \d+ min$/)
      for (const row of await sheet.locator('.phone-item').all()) expect((await boxOf(row)).height).toBeCloseTo(48, 0)
      // As tall as its rows: the page keeps the top of the screen.
      const box = await boxOf(sheet)
      expect(box.height).toBeLessThan(420)
      expect(box.y).toBeGreaterThan(size.height - 420)
    })

    test('the Outline’s head line opens Word count', async ({ page }) => {
      await openTutorialScript(page)
      const outline = await openOutline(page)
      await headOf(outline).tap()
      await expect(page.getByRole('dialog', { name: 'Video script' })).toBeVisible()
    })

    test('Word count counts a selection, and reads "Selection"', async ({ page }) => {
      await withKeyboard(page)
      await openTutorialScript(page)
      const paragraph = writing(page).locator('.pc-section').nth(1).locator('.pc-para').first()
      await paragraph.tap()
      await page.waitForTimeout(150)
      // Select the paragraph's first three words.
      await page.evaluate(() => {
        const para = document.querySelectorAll('.ProseMirror .pc-section')[1]?.querySelector('.pc-para')
        const text = para?.firstChild
        if (!text) return
        let node: Node | null = text
        while (node && node.nodeType !== Node.TEXT_NODE) node = node.firstChild
        if (!node) return
        const words = (node.textContent ?? '').split(' ').slice(0, 3).join(' ')
        const range = document.createRange()
        range.setStart(node, 0)
        range.setEnd(node, words.length)
        const selection = getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
      })
      await page.waitForTimeout(200)
      const sheet = await openWordCountFromMore(page)
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Selection')
      const values = await wordCountValues(sheet)
      expect(values.Words).toBe('3')
    })

    test('the counter: turned on in View options, a tap opens Word count, dragged to a corner it stays there', async ({ page }) => {
      await openTutorialScript(page)
      await turnCounterOn(page)
      const pill = counter(page)
      await expect(pill).toBeVisible()
      await expect(pill).toHaveText(/^\d+ min run$/)
      const target = await boxOf(pill)
      expect(target.height).toBeGreaterThanOrEqual(MIN_TARGET)
      expect((await boxOf(pill.locator('.phone-counter__pill'))).height).toBeCloseTo(32, 0)
      // Near the bottom, in the middle.
      expect(target.x + target.width / 2).toBeCloseTo(size.width / 2, -1)
      expect(target.y + target.height).toBeGreaterThan(size.height - 80)
      await pill.tap()
      const sheet = page.getByRole('dialog', { name: 'Video script' })
      await expect(sheet).toBeVisible()
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toHaveCount(0)
      // Dragged up and to the right: it stands in the top trailing corner.
      await page.evaluate(() => window.scrollTo(0, 0))
      const drag = await boxOf(pill)
      await pill.dispatchEvent('pointerdown', { pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: drag.x + 20, clientY: drag.y + 20, buttons: 1, bubbles: true })
      for (let step = 1; step <= 8; step++) {
        await pill.dispatchEvent('pointermove', {
          pointerType: 'touch',
          pointerId: 9,
          isPrimary: true,
          clientX: drag.x + 20 + ((size.width - 40 - drag.x) * step) / 8,
          clientY: drag.y + 20 + ((120 - drag.y) * step) / 8,
          buttons: 1,
          bubbles: true,
        })
      }
      await pill.dispatchEvent('pointerup', { pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: size.width - 20, clientY: 140, buttons: 0, bubbles: true })
      await settled(page)
      await expect(page.getByRole('dialog', { name: 'Video script' })).toHaveCount(0)
      const moved = await boxOf(pill)
      expect(moved.y).toBeLessThan(140)
      expect(moved.x + moved.width).toBeGreaterThan(size.width - 40)
      // Remembered: the studio opened again, the script opened again from the Library.
      await reloadInLibrary(page)
      await page.getByRole('button', { name: 'Open Tutorial project' }).tap()
      const onPage = await writing(page)
        .waitFor({ state: 'visible', timeout: 8000 })
        .then(() => true)
        .catch(() => false)
      if (!onPage) await page.getByText('The word for coffee', { exact: true }).first().tap()
      await expect(writing(page)).toContainText('coffee', { timeout: 20_000 })
      await expect(counter(page)).toBeVisible()
      expect((await boxOf(counter(page))).y).toBeLessThan(140)
    })

    test('the counter hides while the keyboard is up', async ({ page }) => {
      await withKeyboard(page)
      await openTutorialScript(page)
      await turnCounterOn(page)
      await expect(counter(page)).toBeVisible()
      await writing(page).locator('.pc-section').nth(1).locator('.pc-para').first().tap()
      await expect.poll(() => pageHasFocus(page)).toBe(true)
      await expect(counter(page)).toBeHidden()
    })

    test('Arabic: the rows read right to left, the current bar at the right, the length at the left', async ({ page }) => {
      await openArabicProject(page)
      await page.evaluate(() => window.scrollTo(0, 0))
      const sheet = await openOutline(page)
      await expect(headOf(sheet)).toHaveText(/^\d+ min run · \d+ words$/)
      const first = rowsOf(sheet).first()
      await expect(first).toHaveAttribute('dir', 'rtl')
      const titleBox = await boxOf(first.locator('.phone-outline__title'))
      const lengthBox = await boxOf(first.locator('.phone-outline__section-length'))
      const rowBox = await boxOf(first)
      expect(lengthBox.x).toBeLessThan(titleBox.x + titleBox.width / 2)
      expect(titleBox.x + titleBox.width).toBeCloseTo(rowBox.x + rowBox.width - 16, -1)
      const bar = await first.evaluate((row) => {
        const style = getComputedStyle(row, '::before')
        return { right: style.right, width: style.width }
      })
      expect(bar.width).toBe('3px')
      expect(bar.right).toBe('0px')
      await sheet.getByRole('button', { name: 'Close' }).tap()
      const count = await openWordCountFromMore(page)
      expect((await wordCountValues(count)).Language).toBe('Arabic')
    })
  })
}

test.describe('pictures beside the mocks', () => {
  for (const width of [375, 430]) {
    test.describe(`at ${width}`, () => {
      test.use({ viewport: { width, height: width === 375 ? 812 : 932 } })
      const shoot = async (page: Page, name: string) => {
        mkdirSync(SHOTS, { recursive: true })
        await settled(page)
        await page.screenshot({ path: `${SHOTS}/${name}-${width}-${test.info().project.name}.png` })
      }

      test('English: the Outline (19), at half height (19b), Word count (28), the counter (28b)', async ({ page }) => {
        await openTutorialScript(page)
        let sheet = await openOutline(page)
        await shoot(page, '19-outline-en')
        await dragDown(page, sheet.getByRole('button', { name: 'Drag handle' }), (await viewportHeight(page)) * 0.4)
        await shoot(page, '19b-outline-half-en')
        await sheet.getByRole('button', { name: 'Close' }).tap()
        sheet = await openWordCountFromMore(page)
        await shoot(page, '28-word-count-en')
        await sheet.getByRole('button', { name: 'Close' }).tap()
        await writing(page).locator('.pc-section').nth(2).scrollIntoViewIfNeeded()
        await turnCounterOn(page)
        await shoot(page, '28b-word-count-counter-en')
      })

      test('Arabic: the Outline (19) and Word count (28)', async ({ page }) => {
        await openArabicProject(page)
        const sheet = await openOutline(page)
        await shoot(page, '19-outline-ar')
        await sheet.getByRole('button', { name: 'Close' }).tap()
        await openWordCountFromMore(page)
        await shoot(page, '28-word-count-ar')
      })
    })
  }
})
