/**
 * Annotated text edits like text (ADR 0139, ADR 0245) — the real-browser checks:
 *
 *  · text typed at a comment's END stays OUTSIDE the marked range, in English AND
 *    Arabic (ADR 0245 §2, reversing ADR 0139 §2's growth) — asserted through the DOM
 *    the writer sees (the `.pc-comment` decoration's own covered text), because in an
 *    RTL paragraph "the end of the range" and "the end of the visual line" point
 *    opposite ways and only a real engine resolves that;
 *  · an edit made INSIDE the marked range — insert, replace, delete — keeps the
 *    decoration attached and covering the edited run (ADR 0139 addendum, §G22, owner
 *    register row 29: "when you modify it it becomes normal again"), English AND
 *    Arabic;
 *  · a PLAIN click on a marked range only places the caret — nothing opens;
 *  · Cmd+click (the Word/VS Code follow-the-link chord; the suite runs on a macOS
 *    host, playwright.config.ts) opens the record's own home;
 *  · an edit away from the boundary leaves the mark's coverage alone.
 *
 * Real-driver facts this file works around, on purpose: macOS has no caret-moving
 * End/Home (they scroll), so the caret is placed by clicking the mark's own edge; and
 * macOS arrow keys move VISUALLY, so extending a selection backward from the logical
 * end of an RTL run needs the opposite arrow from the LTR case — the helper tries
 * both rather than hard-coding either engine's answer.
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject } from './helpers'

/** The text every `.pc-comment` span covers, joined — one comment, one answer. */
const markText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.pc-comment')].map((el) => el.textContent ?? '').join(''),
  )

/** The first body paragraph's whole text — what was typed, inside the mark or not. */
const paragraphText = (page: Page) =>
  page.evaluate(() => document.querySelector('.ProseMirror .pc-para')?.textContent ?? '')

/** Click into the first body paragraph and wait for real focus (the helpers.ts rule). */
async function focusFirstParagraph(page: Page): Promise<void> {
  await page.locator('.ProseMirror .pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
}

/**
 * Extend the selection back over the last `letters` characters from the caret at the
 * end of the typed run. Arrows are VISUAL on macOS: backward is ArrowLeft in LTR but
 * ArrowRight at the end of an RTL run — try one, verify, try the other.
 */
async function selectBack(page: Page, letters: number): Promise<void> {
  for (const key of ['Shift+ArrowLeft', 'Shift+ArrowRight']) {
    for (let i = 0; i < letters; i += 1) await page.keyboard.press(key)
    const text = await page.evaluate(() => window.getSelection()?.toString() ?? '')
    if (text.length > 0) return
  }
  throw new Error('selection never extended')
}

/** Comment the current selection through the toolbar's own Add comment control. */
async function commentSelection(page: Page): Promise<void> {
  // The toolbar control enables once the selection reaches React state — Playwright's
  // own enabled-wait absorbs that (a raw ⌥⌘M chord would race it and lose).
  const add = page
    .getByRole('toolbar', { name: 'Formatting' })
    .getByRole('button', { name: 'Add comment' })
  await expect(add).toBeEnabled()
  await add.click()
  const composer = page.locator('section[aria-label="Comments"] textarea')
  await composer.waitFor()
  await composer.fill('Check this word')
  await page
    .locator('section[aria-label="Comments"]')
    .getByRole('button', { name: 'Add comment' })
    .click()
  // The composer opened the Properties dock; close it so "did a click open the
  // record?" below is observable as the dock appearing, not already-there.
  await page.getByRole('button', { name: 'Properties', exact: true }).click()
  await expect(page.locator('section[aria-label="Comments"]')).toBeHidden()
}

/**
 * A PLAIN click on the mark's END edge: places the caret exactly at the range's end
 * (macOS End scrolls instead of moving the caret, so the pointer is the honest route)
 * and doubles as the nothing-opens assertion. The logical end sits at the RIGHT edge
 * of an LTR mark and the LEFT edge of an RTL one.
 */
async function plainClickAtMarkEnd(page: Page, direction: 'ltr' | 'rtl'): Promise<void> {
  const mark = page.locator('.pc-comment').first()
  const box = await mark.boundingBox()
  if (!box) throw new Error('mark not visible')
  await mark.click({ position: { x: direction === 'ltr' ? box.width - 2 : 2, y: box.height / 2 } })
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(400)
  await expect(page.locator('section[aria-label="Comments"]')).toBeHidden()
}

/**
 * Click STRICTLY INSIDE the mark and return the caret's LOGICAL offset in the mark's
 * text, proven from the live selection before anything is typed. The pointer is the
 * honest route here too: arrow-key caret movement through bidi text is engine-lore
 * (at an RTL mark's logical end, ArrowLeft holds still and ArrowRight jumps past the
 * paragraph start into the previous block — observed in all three engines), while a
 * click resolves to a caret identically everywhere. Tries the box middle first, then
 * nearby points, and only accepts a collapsed caret inside the mark's own single text
 * node away from both edges — so the caller can compute the exact expected remap from
 * the returned offset instead of guessing where the engine put the caret.
 */
async function clickInsideMark(page: Page, expectedText: string): Promise<number> {
  const mark = page.locator('.pc-comment').first()
  const box = await mark.boundingBox()
  if (!box) throw new Error('mark not visible')
  for (const fraction of [0.5, 0.4, 0.6]) {
    await mark.click({ position: { x: box.width * fraction, y: box.height / 2 } })
    await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
    const offset = await page.evaluate((text) => {
      const sel = window.getSelection()
      if (!sel?.isCollapsed || !sel.anchorNode || sel.anchorNode.nodeType !== Node.TEXT_NODE) return -1
      if (!sel.anchorNode.parentElement?.closest('.pc-comment')) return -1
      if (sel.anchorNode.textContent !== text) return -1
      return sel.anchorOffset > 0 && sel.anchorOffset < text.length ? sel.anchorOffset : -1
    }, expectedText)
    if (offset > 0) return offset
  }
  throw new Error('never clicked strictly inside the mark')
}

test('typing at a comment\'s edge stays outside the mark; plain click only places the caret (English)', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('The falcon dives')
  await selectBack(page, 5)
  await commentSelection(page)
  expect(await markText(page)).toBe('dives')

  // A PLAIN click on the marked words: the caret lands, nothing opens (ADR 0139,
  // reversing ADR 0054's plain-click half) — and typing at the range's END stays
  // outside it (ADR 0245 §2): the letters land, the decoration does not reach them.
  await plainClickAtMarkEnd(page, 'ltr')
  await page.keyboard.type('xy')
  await expect.poll(() => paragraphText(page)).toBe('The falcon divesxy')
  expect(await markText(page)).toBe('dives')

  // An edit AWAY from the boundary leaves the mark's coverage alone (⌘← is the macOS
  // line-start move; visual left = logical start in LTR).
  await page.keyboard.press('Meta+ArrowLeft')
  await page.keyboard.type('Z')
  await expect.poll(() => paragraphText(page)).toBe('ZThe falcon divesxy')
  expect(await markText(page)).toBe('dives')

  // An edit INSIDE the mark keeps it attached and covering the edited run (ADR 0139
  // addendum — the owner's "when you modify it it becomes normal again", fixed).
  // Insert inside, at whatever interior offset the engine's own caret took:
  const at = await clickInsideMark(page, 'dives')
  await page.keyboard.type('q')
  const inserted = `${'dives'.slice(0, at)}q${'dives'.slice(at)}`
  await expect.poll(() => markText(page)).toBe(inserted)
  // Replace inside (select the typed letter, type over it):
  await selectBack(page, 1)
  await page.keyboard.type('Q')
  await expect.poll(() => markText(page)).toBe(inserted.replace('q', 'Q'))
  // Delete inside:
  await page.keyboard.press('Backspace')
  await expect.poll(() => markText(page)).toBe('dives')

  // The mark wears the modifier hint as its native tooltip (Word's own paired cue).
  const title = await page.locator('.pc-comment').first().getAttribute('title')
  expect(['⌘-click to open', 'Ctrl+click to open']).toContain(title)

  // Cmd+click follows the mark to its record: the Comments card opens.
  await page.locator('.pc-comment').first().click({ modifiers: ['Meta'] })
  await expect(page.locator('section[aria-label="Comments"]')).toBeVisible()
})

test('typing at a comment\'s edge stays outside the mark in an RTL Arabic paragraph', async ({ page }) => {
  await newProject(page)
  await focusFirstParagraph(page)
  // insertText, not per-key typing: Firefox+ProseMirror scatters per-key Arabic at
  // WORD boundaries (OPEN-QUESTIONS B12); the append below is space-free per-key,
  // which that isolation showed lands intact in every engine.
  await page.keyboard.insertText('الصقر ينقض')
  await selectBack(page, 4)
  await commentSelection(page)
  expect(await markText(page)).toBe('ينقض')

  // Plain click at the range's END — the VISUAL LEFT edge of this RTL mark, the exact
  // spot a naive LTR-minded check would get wrong. Caret only; nothing opens. Then
  // the typed letters land OUTSIDE the range (ADR 0245 §2): the rule is logical, so it
  // holds at the visual left edge exactly as at an English mark's right edge.
  await plainClickAtMarkEnd(page, 'rtl')
  await page.keyboard.type('ين')
  await expect.poll(() => paragraphText(page)).toBe('الصقر ينقضين')
  expect(await markText(page)).toBe('ينقض')

  // An edit INSIDE the RTL mark keeps it attached and covering the edited run
  // (ADR 0139 addendum). Replace the mark's own last two letters — a selection
  // replacement whose edit region sits inside the range, ending at its edge. A
  // non-empty selection is not proof enough here: Firefox extends Shift+ArrowLeft
  // FORWARD across the block boundary at an RTL paragraph end (observed in this
  // suite), and from the mark's end one arrow direction selects the typed letters
  // outside it instead, so the selection's CONTENT is verified before anything types
  // over it — both keys tried, the caret re-placed between attempts.
  let selectedPair = false
  for (const key of ['Shift+ArrowRight', 'Shift+ArrowLeft'] as const) {
    await plainClickAtMarkEnd(page, 'rtl')
    await page.keyboard.press(key)
    await page.keyboard.press(key)
    const text = await page.evaluate(() => window.getSelection()?.toString() ?? '')
    if (text === 'قض') { selectedPair = true; break }
  }
  expect(selectedPair, "the mark's last two letters were never selected").toBe(true)
  await page.keyboard.type('وا')
  await expect.poll(() => markText(page)).toBe('ينوا')
  // Delete inside (the range's last character). The caret is re-placed first:
  // Firefox parks it at the START of a replaced backward selection, not its end,
  // so a bare Backspace here would delete OUTSIDE the range. Backspace itself is
  // logically-previous in every engine — only the caret needed pinning.
  await plainClickAtMarkEnd(page, 'rtl')
  await page.keyboard.press('Backspace')
  await expect.poll(() => markText(page)).toBe('ينو')
  // And a strictly interior insertion, away from both edges, at whatever interior
  // offset the engine's own caret took:
  const at = await clickInsideMark(page, 'ينو')
  await page.keyboard.type('ب')
  await expect.poll(() => markText(page)).toBe(`${'ينو'.slice(0, at)}ب${'ينو'.slice(at)}`)

  // Cmd+click still follows the mark to its record.
  await page.locator('.pc-comment').first().click({ modifiers: ['Meta'] })
  await expect(page.locator('section[aria-label="Comments"]')).toBeVisible()
})
