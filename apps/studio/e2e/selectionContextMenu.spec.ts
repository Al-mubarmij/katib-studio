/**
 * The first right-click annotate holds the page still (register row 46, ADR 0033
 * addendum 2026-08-27).
 *
 * The owner's report: right-click a selection to annotate it and the page jumps to the
 * top, the caret with it — the second try works. Reproduced in real Chromium: the jump
 * was NOT the menu's placement (hidden-until-measured held) but the menu's close-time
 * focus RESTORE. Add comment mounts its composer in the same React commit that unmounts
 * the menu; the composer's `autoFocus` fires during the commit, and the menu's passive
 * cleanup ran after it, yanking focus back into the contenteditable — Chromium answers
 * that re-focus (selection now living in the textarea) by dropping the caret at the
 * document START and scrolling the manuscript to the top (measured: scrollTop 1483 → 48,
 * caret on the title). Second try: the composer is already mounted, `autoFocus` fires
 * only on mount, nothing fights — which is exactly why it read as intermittent.
 *
 * Pinned here, engine-independently: the FIRST open holds the scroller still and lands
 * at the pointer; the FIRST activation of Add comment holds the scroller still, keeps
 * the caret's paragraph, and leaves the keyboard in the composer field the command
 * focused. jsdom can prove none of this — no layout, no focusability rules (HANDOFF
 * constraint 7, blindness 6) — so it lives in the real-browser suite.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'

async function fillPastTheFold(page: Page): Promise<void> {
  await newProject(page)
  await page.locator('.ProseMirror').first().click()
  for (let i = 0; i < 30; i++) {
    await page.keyboard.insertText(`Paragraph ${i} with several selectable words to read aloud.`)
    await page.keyboard.press('Enter')
  }
}

const scrollTop = (page: Page) =>
  page.evaluate(() => Math.round(document.querySelector('.ed-ms-scroll')!.scrollTop))

test('first right-click annotate: the menu opens at the pointer, the page never scrolls, the composer keeps the caret', async ({
  page,
}) => {
  await fillPastTheFold(page)

  // A selection well below the fold. The target is chosen by POSITION — the deepest
  // paragraph with real words — because Firefox's ProseMirror lands the typed
  // paragraphs in reverse document order, so a NAME picks a different depth per
  // engine. The scroll position is then set deterministically (each engine's own
  // scroll-into-view centres differently), and the word is selected by a real
  // double-click on the already-visible paragraph.
  const idx = await page.evaluate(() => {
    const ps = Array.from(document.querySelectorAll('.ProseMirror p'))
    for (let i = ps.length - 1; i >= 0; i--) {
      if ((ps[i]!.textContent ?? '').length > 20) return i
    }
    return -1
  })
  expect(idx).toBeGreaterThan(0)
  const paragraph = page.locator('.ProseMirror p').nth(idx)
  await paragraph.evaluate((p) => {
    const scroller = p.closest('.ed-ms-scroll')!
    scroller.scrollTop =
      scroller.scrollTop + p.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 200
  })
  await page.waitForTimeout(150)
  await paragraph.dblclick()
  await page.waitForTimeout(250)

  const before = await scrollTop(page)
  expect(before).toBeGreaterThan(300) // honest precondition: we really are below the fold

  const box = (await paragraph.boundingBox())!
  const point = { x: box.x + 40, y: box.y + 12 }

  // THE GESTURE UNDER TEST — the very first right-click on the selection.
  await paragraph.click({ button: 'right', position: { x: 40, y: 12 } })

  const menu = page.getByRole('menu', { name: 'Selection' })
  await expect(menu).toBeVisible()

  // It opened AT the pointer: the menu's box contains the click point (a tall menu may
  // clamp upward to stay on screen — ADR 0044's family — but it still touches the
  // pointer), and opening it scrolled nothing.
  const menuBox = (await menu.boundingBox())!
  expect(point.x).toBeGreaterThanOrEqual(menuBox.x - 1)
  expect(point.x).toBeLessThanOrEqual(menuBox.x + menuBox.width + 1)
  expect(point.y).toBeGreaterThanOrEqual(menuBox.y - 1)
  expect(point.y).toBeLessThanOrEqual(menuBox.y + menuBox.height + 1)
  expect(await scrollTop(page)).toBe(before)

  // THE FIRST ANNOTATE. Pre-fix this jumped: scrollTop 1483 → 48, caret on the title,
  // focus stolen back out of the composer into the editor.
  await page.getByRole('menuitem', { name: 'Add comment' }).click()
  await page.waitForTimeout(400)

  // The page held still.
  expect(await scrollTop(page)).toBe(before)

  // The caret never left the paragraph — it did not collapse to the document start.
  const anchorText = await page.evaluate(
    () => window.getSelection()?.anchorNode?.textContent?.slice(0, 40) ?? '',
  )
  expect(anchorText).not.toContain('Script')

  // And the keyboard sits in the field the command focused: the composer's textarea,
  // ready to type the comment — not yanked back into the manuscript.
  const composerField = page.locator('.ed-comment-compose textarea')
  await expect(composerField).toBeVisible()
  await expect(composerField).toBeFocused()
})

test('a second right-click while a menu is open: the page holds still and the new menu stays open (register F9)', async ({
  page,
}) => {
  await fillPastTheFold(page)

  // Same deterministic positioning as the first test: the deepest long paragraph,
  // scrolled to a known offset, a word selected by a real double-click.
  const idx = await page.evaluate(() => {
    const ps = Array.from(document.querySelectorAll('.ProseMirror p'))
    for (let i = ps.length - 1; i >= 0; i--) {
      if ((ps[i]!.textContent ?? '').length > 20) return i
    }
    return -1
  })
  expect(idx).toBeGreaterThan(1)
  const paragraph = page.locator('.ProseMirror p').nth(idx)
  await paragraph.evaluate((p) => {
    const scroller = p.closest('.ed-ms-scroll')!
    scroller.scrollTop =
      scroller.scrollTop + p.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 200
  })
  await page.waitForTimeout(150)
  await paragraph.dblclick()
  await page.waitForTimeout(250)

  await paragraph.click({ button: 'right', position: { x: 40, y: 12 } })
  await expect(page.getByRole('menu', { name: 'Selection' })).toBeVisible()
  const before = await scrollTop(page)
  expect(before).toBeGreaterThan(300)

  // THE GESTURE UNDER TEST — a second right-click on a DIFFERENT, visible paragraph
  // while the first menu is still open. Pre-fix (probe V3, 2026-08-27): the manuscript
  // nudged ~90px and the freshly opened menu dismissed itself on that scroll.
  const other = page.locator('.ProseMirror p').nth(idx - 1)
  await other.click({ button: 'right', position: { x: 30, y: 8 } })
  await page.waitForTimeout(400)

  // The page held still, and exactly one menu — the new one — is on screen.
  expect(await scrollTop(page)).toBe(before)
  await expect(page.getByRole('menu')).toHaveCount(1)
})
