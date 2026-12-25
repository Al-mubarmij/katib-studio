/**
 * The document's screen on a phone (P1C; ADR 0247; the phone design's §6.2, §6.3, §6.5, §6.16,
 * §6.21 and §6.22): its one top bar in each of the three states, the page under it, each
 * section's heading as two lines, the section's ⋯ on the section the caret is in, the bar
 * sliding away on the writer's drag, Reading View, a shared page the writer may only read, a
 * phone on its side, and an Arabic page.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), at 375×812 and 430×932
 * and at the iPhone 13's own Safari window (390×664, the mocks' measure), with the on-screen
 * keyboard emulated (`onScreenKeyboard.ts`). Pictures at 390×844 beside mocks 11, 12, 12b, 30
 * and 86 go to `e2e-shots/P1C/` (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { KEYBOARD, keyboardTop, withKeyboard } from './onScreenKeyboard'
import { ARABIC, documentBar, dragPage, linesInRoom, openArabicProject, openTutorialScript, writing } from './phoneDocument'
import { boxOf, expectInsideWindow, MIN_TARGET, openProjectLink, PHONE_SIZES } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

/** The tutorial script's first section, as its heading shows it. */
const FIRST = { title: 'A word you already know', role: 'Hook' } as const

/** Whether the writing's page holds the focus (the caret, and on a phone the keyboard). */
const pageHasFocus = (page: Page) => page.evaluate(() => Boolean(document.activeElement?.closest('.pc-editor')))

/** Whether the caret's line stands wholly in a band of the window. */
const caretIn = (page: Page, band: { top: number; bottom: number }) =>
  page.evaluate(({ top, bottom }) => {
    const selection = getSelection()
    if (!selection || selection.rangeCount === 0) return false
    const range = selection.getRangeAt(0)
    const rect = range.getClientRects()[0] ?? range.startContainer.parentElement?.getBoundingClientRect()
    return rect !== undefined && rect.top >= top && rect.bottom <= bottom
  }, band)

/** The bar's buttons, leading to trailing, by their accessible names. */
async function barButtons(page: Page): Promise<string[]> {
  return documentBar(page).evaluate((bar) =>
    [...bar.querySelectorAll('button')]
      .filter((button) => button.getBoundingClientRect().width > 0)
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
      .map((button) => button.getAttribute('aria-label') ?? button.textContent?.trim() ?? ''),
  )
}

/** The bar and its slide settled. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

/** A paragraph of the first section that carries no comment, so a tap only places the caret. */
const plainParagraph = (page: Page) => writing(page).locator('.pc-section').nth(1).locator('.pc-para').first()

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('Reading: one bar of Back, the title, the comments, Outline and More over the page', async ({ page }) => {
      await openTutorialScript(page)
      const bar = documentBar(page)
      const box = await boxOf(bar)
      expect(box.y).toBeCloseTo(0, 0)
      expect(box.height).toBeCloseTo(48, 0)
      expect(box.width).toBeCloseTo(size.width, 0)
      const names = await barButtons(page)
      expect(names[0]).toMatch(/^Back to “.+”$/)
      expect(names.slice(1)).toEqual(['Comments, 3', 'Outline', 'More'])
      // The title is the document's, on one line, leading.
      const title = bar.locator('.phone-bar__title')
      await expect(title).toHaveText('The word for coffee')
      expect((await boxOf(title)).height).toBeLessThanOrEqual(24)
      for (const button of await bar.getByRole('button').all()) {
        const target = await boxOf(button)
        expect(target.height).toBeGreaterThanOrEqual(MIN_TARGET)
        expect(target.width).toBeGreaterThanOrEqual(MIN_TARGET)
      }
      await expect(bar.getByRole('button', { name: 'Done' })).toHaveCount(0)
      await expectInsideWindow(page, [bar])
    })

    test('the page: a 16px margin, and each heading two lines with its title the column wide', async ({ page }) => {
      await openTutorialScript(page)
      const column = await boxOf(writing(page).locator('.pc-para').first())
      expect(column.x).toBeCloseTo(16, 0)
      expect(column.x + column.width).toBeCloseTo(size.width - 16, 0)
      const section = writing(page).locator('.pc-section').first()
      const line = section.locator('.ed-section-line')
      const title = section.locator('.pc-heading-text')
      // The small line: the role's word, the promise tag, the facts, as words.
      await expect(line.locator('.ed-section-line__words')).toHaveText(`${FIRST.role} · Setup · 2 takes`, { ignoreCase: true })
      const lineBox = await boxOf(line.locator('.ed-section-line__words'))
      const titleBox = await boxOf(title)
      const paragraphBox = await boxOf(section.locator('.pc-para').first())
      expect(lineBox.height).toBeCloseTo(18, 0)
      // The title: one line of 28 at the column's full width, 4 under the small line.
      await expect(title).toHaveText(FIRST.title)
      expect(titleBox.height).toBeCloseTo(28, 0)
      expect(titleBox.x).toBeCloseTo(column.x, 0)
      expect(titleBox.width).toBeGreaterThanOrEqual(column.width - 1)
      expect(titleBox.y - (lineBox.y + lineBox.height)).toBeCloseTo(4, 0)
      // Two lines, 59px from the small line's top to the writing's.
      expect(paragraphBox.y - lineBox.y).toBeGreaterThanOrEqual(58)
      expect(paragraphBox.y - lineBox.y).toBeLessThanOrEqual(64)
      // Nothing is drawn beside a title while reading: no chips, no "+", no "×", no ⋯.
      await expect(writing(page).locator('.ed-section-tools button:visible')).toHaveCount(0)
      await expect(writing(page).locator('.ed-section-chip, .ed-section-add, .ed-section-remove')).toHaveCount(0)
      // Every heading's title keeps the column: none is squeezed to a word a line.
      const widths = await writing(page)
        .locator('.pc-heading-text')
        .evaluateAll((titles) => titles.map((node) => node.getBoundingClientRect().width))
      for (const width of widths) expect(width).toBeGreaterThanOrEqual(column.width - 1)
    })

    test('Writing: a tap raises the keyboard, the bar holds More and Done, and Done lowers it', async ({ page }) => {
      await withKeyboard(page)
      await openTutorialScript(page)
      const scrolled = await page.evaluate(() => window.scrollY)
      await plainParagraph(page).tap()
      await expect.poll(() => pageHasFocus(page)).toBe(true)
      await expect.poll(() => keyboardTop(page)).toBe(size.height - KEYBOARD)
      const bar = documentBar(page)
      await expect(bar.getByRole('button', { name: 'Done' })).toBeVisible()
      const names = await barButtons(page)
      expect(names[0]).toMatch(/^Back to “/)
      // Undo now stands on the bar on the keyboard (P1D, §6.4), not here: the Writing top
      // bar is just Back, the title, More and Done (§6.2's own table).
      expect(names.slice(1)).toEqual(['More', 'Done'])
      // The bar stands at the top of what the writer sees.
      expect((await boxOf(bar)).y).toBeCloseTo(await page.evaluate(() => window.visualViewport?.offsetTop ?? 0), 0)
      // The caret's line comes into the room between the bar and the keyboard.
      await expect.poll(() => caretIn(page, { top: 48, bottom: size.height - KEYBOARD })).toBe(true)
      await bar.getByRole('button', { name: 'Done' }).tap()
      await expect.poll(() => pageHasFocus(page)).toBe(false)
      await expect.poll(() => keyboardTop(page)).toBe(size.height)
      await expect(bar.getByRole('button', { name: 'Outline' })).toBeVisible()
      await expect(bar.getByRole('button', { name: 'Done' })).toHaveCount(0)
      // The page stays where it was.
      expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrolled)).toBeLessThanOrEqual(await page.evaluate(() => window.innerHeight))
    })

    test('the section the caret is in shows its ⋯, and the ⋯ opens the section’s menu', async ({ page }) => {
      await withKeyboard(page)
      await openTutorialScript(page)
      const sections = writing(page).locator('.pc-section')
      const menus = writing(page).locator('.ed-section-more')
      await expect(menus.filter({ visible: true })).toHaveCount(0)
      await sections.first().locator('.pc-para').first().tap()
      await expect.poll(() => pageHasFocus(page)).toBe(true)
      const more = sections.first().locator('.ed-section-more')
      await expect(more).toBeVisible()
      await expect(menus.filter({ visible: true })).toHaveCount(1)
      await expect(more).toHaveAccessibleName(`More actions for “${FIRST.title}”`)
      const target = await boxOf(more)
      expect(target.width).toBeGreaterThanOrEqual(MIN_TARGET)
      expect(target.height).toBeGreaterThanOrEqual(MIN_TARGET)
      // At the small line's trailing end, inside the window, costing no line.
      const line = await boxOf(sections.first().locator('.ed-section-line__words'))
      expect(target.y).toBeLessThanOrEqual(line.y + line.height)
      expect(target.y + target.height).toBeGreaterThanOrEqual(line.y)
      expect(target.x + target.width).toBeLessThanOrEqual(size.width)
      expect(target.x).toBeGreaterThan(line.x + line.width - 1)
      await more.tap()
      const menu = page.getByRole('menu', { name: FIRST.title })
      await expect(menu).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
    })

    test('the bar slides away on the writer’s drag down the page and comes back on a drag up', async ({ page }) => {
      await openTutorialScript(page)
      const bar = documentBar(page)
      // The page's own scroll moves no bar.
      await page.evaluate(() => window.scrollTo(0, 600))
      await settled(page)
      expect((await boxOf(bar)).y).toBeCloseTo(0, 0)
      await dragPage(page, 600, 200)
      await settled(page)
      await expect(page.locator('.phone-document-bar')).toHaveAttribute('data-away', 'true')
      const away = await page.locator('.phone-document-bar').boundingBox()
      expect(away!.y + away!.height).toBeLessThanOrEqual(1)
      // While away it takes no focus.
      await expect(page.locator('.phone-document-bar')).toHaveAttribute('inert', '')
      await dragPage(page, 200, 400)
      await settled(page)
      await expect(page.locator('.phone-document-bar')).not.toHaveAttribute('data-away', 'true')
      expect((await boxOf(bar)).y).toBeCloseTo(0, 0)
    })

    test('Reading View: More opens it, a tap places no caret, Edit leaves it', async ({ page }) => {
      await withKeyboard(page)
      await openTutorialScript(page)
      const bar = documentBar(page)
      await bar.getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menuitem', { name: 'Reading View' }).tap()
      await expect(bar.getByRole('button', { name: 'Edit' })).toBeVisible()
      const names = await barButtons(page)
      expect(names.slice(1)).toEqual(['Comments, 3', 'Outline', 'More', 'Edit'])
      await plainParagraph(page).tap()
      await page.waitForTimeout(300)
      expect(await pageHasFocus(page)).toBe(false)
      expect(await keyboardTop(page)).toBe(size.height)
      await expect(writing(page)).toHaveAttribute('contenteditable', 'false')
      // A tap on a comment's words opens its thread in the Comments sheet (P2B), its words
      // picked, and still no caret; the sheet's close puts it away.
      await writing(page).locator('.pc-comment').first().tap()
      await expect(writing(page).locator('.pc-comment.is-picked').first()).toBeVisible()
      const comments = page.locator('.phone-comments-sheet')
      await expect(comments.locator('.phone-sheet__title')).toHaveText('Comment')
      expect(await pageHasFocus(page)).toBe(false)
      await comments.getByRole('button', { name: 'Close' }).tap()
      await expect(comments).toHaveCount(0)
      // Edit places no caret; the next tap does.
      await bar.getByRole('button', { name: 'Edit' }).tap()
      await expect(bar.getByRole('button', { name: 'Edit' })).toHaveCount(0)
      expect(await pageHasFocus(page)).toBe(false)
      await plainParagraph(page).tap()
      await expect.poll(() => pageHasFocus(page)).toBe(true)
      await expect(bar.getByRole('button', { name: 'Done' })).toBeVisible()
    })
  })
}

test.describe('the Safari window of an iPhone 13 (390×664), the mocks’ own measure', () => {
  test.use({ viewport: { width: 390, height: 664 } })

  test('the room: the heading and the writing start 16 under the bar; the caret section keeps its lines', async ({ page }) => {
    await withKeyboard(page)
    await openTutorialScript(page)
    const bar = await boxOf(documentBar(page))
    // The first thing of the page under the bar and whatever else the page still holds above
    // the writing (the desk's formatting bar and the Keywords row go with P1D and P2A).
    const firstLine = await boxOf(writing(page).locator('.pc-section').first().locator('.ed-section-line__words'))
    expect(firstLine.y).toBeGreaterThanOrEqual(bar.y + bar.height + 16 - 1)
    // And no further: the first section has no 37 above it (mock 11).
    expect(firstLine.y).toBeLessThanOrEqual(bar.y + bar.height + 16 + 1)
    const reading = await linesInRoom(page)
    await plainParagraph(page).tap()
    await expect.poll(() => keyboardTop(page)).toBe(664 - KEYBOARD)
    await expect.poll(() => caretIn(page, { top: 48, bottom: 664 - KEYBOARD })).toBe(true)
    const typing = await linesInRoom(page)
    test.info().annotations.push({ type: 'lines', description: `reading ${reading}, writing ${typing}` })
    expect(reading).toBeGreaterThanOrEqual(12)
    // The room while typing, the spec's own sum (§6.5's method): 664 − 336 (the keyboard,
    // `KEYBOARD`) − 48 (the top bar) − 45 (the bar on the keyboard, P1D, §6.4) = 235px,
    // measured the same here (kbBox.top 283 − docBar.bottom 48). The tutorial's own text
    // fits 5 whole lines in that band (measured 2026-09-28), not 6: P1D's bar is 45px the
    // room did not give up before it existed, costing the one line the extra height buys.
    expect(typing).toBeGreaterThanOrEqual(5)
  })
})

test.describe('a phone on its side (844×390)', () => {
  test.use({ viewport: { width: 844, height: 390 } })

  test('the column keeps the reading width, centred; the one bar slides away as the writer types', async ({ page }) => {
    await withKeyboard(page, 209)
    await openTutorialScript(page)
    const column = await boxOf(writing(page).locator('.pc-para').first())
    const readingWidth = await page.evaluate(() => {
      const probe = document.createElement('div')
      probe.style.inlineSize = 'var(--w-reading-column)'
      document.body.append(probe)
      const width = probe.getBoundingClientRect().width
      probe.remove()
      return width
    })
    expect(column.width).toBeLessThanOrEqual(readingWidth + 1)
    expect(column.x + column.width / 2).toBeCloseTo(844 / 2, -1)
    await plainParagraph(page).tap()
    await expect.poll(() => pageHasFocus(page)).toBe(true)
    await expect(documentBar(page).getByRole('button', { name: 'Done' })).toBeVisible()
    await page.keyboard.insertText(' More')
    await settled(page)
    await expect(page.locator('.phone-document-bar')).toHaveAttribute('data-away', 'true')
    // A drag up brings it back, Done in it.
    await dragPage(page, 150, 300)
    await settled(page)
    await expect(page.locator('.phone-document-bar')).not.toHaveAttribute('data-away', 'true')
    await expect(documentBar(page).getByRole('button', { name: 'Done' })).toBeVisible()
  })
})

test.describe('an Arabic page', () => {
  test('each heading reads right to left, its title 33 tall at the column’s right; the ⋯ at the left', async ({ page }) => {
    await withKeyboard(page)
    await openArabicProject(page)
    const width = page.viewportSize()!.width
    const section = writing(page).locator('.pc-section').nth(1)
    const title = section.locator('.pc-heading-text')
    await expect(title).toHaveText(ARABIC.heading)
    expect(await section.locator('.pc-heading-line').evaluate((line) => getComputedStyle(line).direction)).toBe('rtl')
    const titleBox = await boxOf(title)
    expect(titleBox.height).toBeCloseTo(33, 0)
    const words = await boxOf(section.locator('.pc-heading-text'))
    expect(words.x + words.width).toBeCloseTo(width - 16, 0)
    // The paragraph reads right to left, from the column's right edge.
    const paragraph = section.locator('.pc-para').first()
    expect(await paragraph.evaluate((node) => getComputedStyle(node).direction)).toBe('rtl')
    expect(await paragraph.evaluate((node) => parseFloat(getComputedStyle(node).lineHeight))).toBeCloseTo(28.9, 0)
    await paragraph.tap()
    await expect.poll(() => pageHasFocus(page)).toBe(true)
    const more = section.locator('.ed-section-more')
    await expect(more).toBeVisible()
    const moreBox = await boxOf(more)
    // A heading with no small line keeps the ⋯ at its title's first line's end: the left.
    expect(moreBox.x).toBeLessThan(width / 2)
    expect(moreBox.x).toBeGreaterThanOrEqual(0)
    expect(moreBox.y).toBeLessThanOrEqual(titleBox.y + titleBox.height)
    // The bar's title is the document's, its words at the leading side 4 after Back, never
    // drifting to the icons' side (§3.1, mock 12-ar).
    await expect(documentBar(page).locator('.phone-bar__title')).toHaveText('النص')
    const back = await boxOf(documentBar(page).getByRole('button', { name: /^Back to / }))
    const barWords = await documentBar(page)
      .locator('.phone-bar__title-line')
      .evaluate((line) => {
        const range = document.createRange()
        range.selectNodeContents(line)
        return range.getBoundingClientRect().left
      })
    expect(barWords - (back.x + back.width)).toBeGreaterThanOrEqual(0)
    expect(barWords - (back.x + back.width)).toBeLessThanOrEqual(8)
  })
})

for (const role of ['viewer', 'commenter'] as const) {
  test(`a page shared with a ${role} is only read: the second line says so, and More asks to edit`, async ({ browser, baseURL }, testInfo) => {
    const server = new ShareStandIn(baseURL)
    const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER })
    const owner = server.person('owner')
    const reader = server.person('reader')
    const words = { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' }
    const id = await server.createProject(owner, projectSeed(words))
    server.sqlite.prepare('INSERT INTO project_member (project_id, user_id, role, added_at) VALUES (?, ?, ?, 0)').run(id, reader.id, role)
    server.signIn(context, reader)
    await server.attach(context)
    const page = await context.newPage()
    await withKeyboard(page)
    await openProjectLink(page, id)
    await expect(writing(page)).toContainText(words.body)
    const bar = documentBar(page)
    await expect(bar.locator('.phone-bar__state')).toHaveText(role === 'viewer' ? 'View only' : 'Commenting')
    await expect(bar.getByRole('button', { name: 'Edit' })).toHaveCount(0)
    await writing(page).locator('.pc-para').first().tap()
    await page.waitForTimeout(300)
    expect(await pageHasFocus(page)).toBe(false)
    expect(await keyboardTop(page)).toBe(page.viewportSize()!.height)
    await bar.getByRole('button', { name: 'More' }).tap()
    await expect(page.getByRole('menuitem').first()).toHaveText(/^Request edit access/)
    server.close()
    await context.close()
  })
}

test.describe('pictures beside the mocks, at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dir = 'e2e-shots/P1C'

  const shoot = async (page: Page, name: string) => {
    mkdirSync(dir, { recursive: true })
    await settled(page)
    await page.screenshot({ path: `${dir}/${name}-${test.info().project.name}.png` })
  }

  test('English: Reading (11), Writing (12), Writing at the top (12b), Reading View (30)', async ({ page }) => {
    await withKeyboard(page)
    await openTutorialScript(page)
    await shoot(page, '11-reading-en')
    await plainParagraph(page).tap()
    await expect.poll(() => pageHasFocus(page)).toBe(true)
    await shoot(page, '12-writing-en')
    await documentBar(page).getByRole('button', { name: 'Done' }).tap()
    await page.evaluate(() => window.scrollTo(0, 0))
    await writing(page).locator('.pc-section').first().locator('.pc-para').first().tap()
    await page.evaluate(() => window.scrollTo(0, 0))
    await shoot(page, '12b-writing-top-en')
    await documentBar(page).getByRole('button', { name: 'Done' }).tap()
    await documentBar(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: 'Reading View' }).tap()
    await page.evaluate(() => window.scrollTo(0, 0))
    await shoot(page, '30-reading-view-en')
  })

  test('Arabic: Reading (11) and Writing (12)', async ({ page }) => {
    await withKeyboard(page)
    await openArabicProject(page)
    await shoot(page, '11-reading-ar')
    await writing(page).locator('.pc-section').nth(1).locator('.pc-para').first().tap()
    await expect.poll(() => pageHasFocus(page)).toBe(true)
    await shoot(page, '12-writing-ar')
  })
})

test.describe('a picture beside mock 86, on its side', () => {
  test.use({ viewport: { width: 844, height: 390 } })
  test('English: Writing on its side (86)', async ({ page }) => {
    await withKeyboard(page, 209)
    await openTutorialScript(page)
    await plainParagraph(page).tap()
    await expect.poll(() => pageHasFocus(page)).toBe(true)
    mkdirSync('e2e-shots/P1C', { recursive: true })
    await settled(page)
    await page.screenshot({ path: `e2e-shots/P1C/86-on-its-side-en-${test.info().project.name}.png` })
  })
})
