/**
 * TYPING ON A TABLET (ADR 0247 point 8, unit T3; the tablet design's Part 7 and Part 4.5).
 * The writer's job: write with the on-screen keyboard up and still see the bar, the toolbar and
 * the line being written; and with a hardware keyboard, use the desk's shortcuts.
 *
 * Journey: `reference/patterns/journeys/a-tablet-in-each-posture.md`. Record:
 * `the-tablet-sidebar-and-split-layouts.md`. Mocks: 05, 05-ar, 06.
 *
 * Playwright's tablets have no on-screen keyboard, so it is stood in for (`onScreenKeyboard.ts`):
 * the visual viewport reads shorter while the page or a field has the focus, and the layout is
 * left alone, as Safari leaves it. What this cannot show is Safari's own pan on focus, the
 * keyboard's real heights, and which shortcuts Safari keeps for itself (the design's Part 11).
 */
import { test, expect, type Page } from '@playwright/test'
import { KEYBOARD, keyboardTop, withKeyboard } from './onScreenKeyboard'
import { boxOf } from './phoneHelpers'
import { TABLET, TABLET_NAMES, openProject, shoot, topBar, writing } from './tabletHelpers'

const frame = (page: Page) => page.locator('.ed-root')
const stage = (page: Page) => page.locator('.ed-centre')
const shelf = (page: Page) => page.locator('section.ed-shelf')
const keyboardUp = (page: Page) => page.evaluate(() => document.documentElement.getAttribute('data-visual-frame') === 'keyboard')
/** The iPad keyboard's own dismiss key: the focus leaves the page and the keyboard goes. */
const dismissKeyboard = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

/** The foot of the caret's line, in the window. */
const caretFoot = (page: Page) =>
  page.evaluate(() => {
    const selection = document.getSelection()
    const node = selection?.focusNode ?? null
    const element = node instanceof Element ? node : (node?.parentElement ?? null)
    if (!selection || selection.rangeCount === 0 || !element) return Number.POSITIVE_INFINITY
    return (selection.getRangeAt(0).getClientRects()[0] ?? element.getBoundingClientRect()).bottom
  })

for (const name of TABLET_NAMES) {
  const size = TABLET[name]

  test.describe(`${name}, ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of ['en', 'ar'] as const) {
      test(`the frame ends at the keyboard and the bar stays at the top (${language})`, async ({ page }) => {
        await withKeyboard(page)
        await openProject(page, language)
        // The page has the focus, so the keyboard is up.
        await expect.poll(() => keyboardUp(page)).toBe(true)
        const top = await keyboardTop(page)
        expect(top).toBe(size.height - KEYBOARD)
        await expect.poll(async () => (await boxOf(frame(page))).height, { message: 'the frame is the room above the keyboard' }).toBe(top)
        expect((await boxOf(frame(page))).y).toBe(0)
        // The bar and the toolbar where they were; the page's foot on the keyboard's top.
        expect((await boxOf(topBar(page))).y).toBe(0)
        await expect(page.getByRole('toolbar', { name: 'Formatting' })).toBeVisible()
        const centre = await boxOf(stage(page))
        expect(Math.abs(centre.y + centre.height - top), 'the page ends at the keyboard').toBeLessThanOrEqual(1)
        expect(centre.height, 'the page keeps room to write').toBeGreaterThan(200)
        await shoot(page, `typing-${name}-${language}`)
        // The keyboard goes: the frame is the window again.
        await dismissKeyboard(page)
        await expect.poll(() => keyboardUp(page)).toBe(false)
        await expect.poll(async () => (await boxOf(frame(page))).height).toBe(size.height)
      })

      test(`a line under the keyboard comes above it (${language})`, async ({ page }) => {
        await withKeyboard(page)
        await openProject(page, language)
        // One long paragraph, so the page runs past the window's foot and the caret's own line
        // is what is measured, not its paragraph.
        await page.keyboard.insertText((language === 'ar' ? ' جملة أخرى تطيل الفقرة حتى آخر النافذة.' : ' One more sentence to run the paragraph past the window.').repeat(140))
        await dismissKeyboard(page)
        await expect.poll(() => keyboardUp(page)).toBe(false)
        // Back to the page's top, then a tap on a line that the keyboard will cover.
        await writing(page).evaluate((element) => {
          let scroller: HTMLElement | null = element.parentElement
          while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) {
            scroller = scroller.parentElement
          }
          if (scroller) scroller.scrollTop = 0
        })
        const centre = await boxOf(stage(page))
        const y = size.height - 90
        expect(y, 'the tap is under where the keyboard will be').toBeGreaterThan(size.height - KEYBOARD + 24)
        const paragraph = await boxOf(writing(page))
        expect(paragraph.y + paragraph.height, 'the writing runs past the foot').toBeGreaterThan(size.height)
        await page.touchscreen.tap(centre.x + centre.width / 2, y)
        await expect.poll(() => keyboardUp(page)).toBe(true)
        const top = await keyboardTop(page)
        await expect.poll(() => caretFoot(page), { message: 'the caret is above the keyboard' }).toBeLessThanOrEqual(top)
        expect(await caretFoot(page)).toBeGreaterThan((await boxOf(topBar(page))).height)
      })
    }

    test('the Shelf is not drawn while the keyboard is up, and comes back', async ({ page }) => {
      await withKeyboard(page)
      await openProject(page)
      await topBar(page).getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'View', exact: true }).tap()
      await page.getByRole('menuitemcheckbox', { name: 'Show shelf' }).tap()
      await dismissKeyboard(page)
      await expect.poll(() => keyboardUp(page)).toBe(false)
      await expect(shelf(page)).toBeVisible()
      await writing(page).tap()
      await expect.poll(() => keyboardUp(page)).toBe(true)
      await expect(shelf(page)).toBeHidden()
      const top = await keyboardTop(page)
      const centre = await boxOf(stage(page))
      expect(Math.abs(centre.y + centre.height - top), 'the page takes the room').toBeLessThanOrEqual(1)
      await dismissKeyboard(page)
      await expect(shelf(page)).toBeVisible()
    })

    test('a hardware keyboard: Save and Find by key', async ({ page, browserName }) => {
      // No stand-in: with a hardware keyboard the on-screen one stays down.
      await openProject(page)
      const mod = browserName === 'webkit' ? 'Meta' : 'Control'
      // The bar says the state under the title and offers Save, while there is something to save.
      const state = topBar(page).getByText('Unsaved changes')
      const save = topBar(page).getByRole('button', { name: 'Save', exact: true })
      await expect(state).toBeVisible()
      await expect(save).toBeVisible()
      await page.keyboard.press(`${mod}+s`)
      await expect(state).toHaveCount(0)
      await expect(save).toHaveCount(0)
      await page.keyboard.press(`${mod}+f`)
      const find = page.getByRole('search', { name: 'Find and replace' })
      await expect(find).toBeVisible()
      // The desk's bar above the page, not the phone's row on the keyboard.
      await expect(find).not.toHaveClass(/ed-find--phone/)
      expect((await boxOf(find)).y).toBeLessThan((await boxOf(writing(page))).y)
      expect(await page.evaluate(() => document.documentElement.getAttribute('data-visual-frame'))).not.toBe('keyboard')
    })
  })
}
