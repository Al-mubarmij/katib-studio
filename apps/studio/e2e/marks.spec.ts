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
 *  · a PLAIN click on a comment's marked words places the caret AND picks the
 *    comment — its card lights in the margin (ADR 0237 C-4, layered on top of
 *    ADR 0139: a comment's card is already on the page, so lighting it is not the
 *    "open" ADR 0139 reserves for Cmd/Ctrl+click; `chrome.ts`'s `handleClick` says
 *    so in so many words);
 *  · Cmd+click (the Word/VS Code follow-the-link chord; the suite runs on a macOS
 *    host, playwright.config.ts) picks it the same way — for a comment the two
 *    chords now land on the same `pickComment` call, so this suite checks the
 *    shared outcome rather than a difference that no longer exists;
 *  · a Cmd+click on a comment already picked keeps it picked, and so does a second one
 *    on the same words, as in Word and Docs (CX-1), English AND Arabic;
 *  · an edit away from the boundary leaves the mark's coverage alone.
 *
 * Real-driver facts this file works around, on purpose: macOS has no caret-moving
 * End/Home (they scroll), so the caret is placed by clicking the mark's own edge; and
 * macOS arrow keys move VISUALLY, so extending a selection backward from the logical
 * end of an RTL run needs the opposite arrow from the LTR case — the helper tries
 * both rather than hard-coding either engine's answer.
 *
 * A machine-speed fact too: ProseMirror counts a press within 500 ms and 10 px of the one
 * before as a double click, by its own clock, whatever `event.detail` the browser sends
 * (`prosemirror-view`'s `input.ts`). A double click never reaches `handleClick`, so it
 * picks nothing, and a third press selects the paragraph. This suite presses the same few
 * pixels of a short mark faster than a writer's separate clicks come (the Arabic test's
 * second try in Firefox came 481–496 ms after the first, and picked nothing), so every
 * press on a mark waits that window out first (`pressMark`).
 *
 * Cmd on a Mac, Ctrl elsewhere, is also ProseMirror's own select-the-node modifier. Until
 * CX-1, a chorded click the canvas left unclaimed went on to select the whole paragraph
 * around the words (`ProseMirror-selectednode`, seen in all three engines): the caret
 * never landed, a letter typed next replaced the paragraph, and a picked comment let go,
 * because its words no longer held the selection. `chrome.ts`'s `handleClick` now lands
 * the caret and claims the chord once it has opened a record, so the chord is tried here
 * on a comment the edits before it already picked, twice.
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject } from './helpers'

/** ProseMirror's double-click window (the top of this file), with a margin. */
const DOUBLE_CLICK_WINDOW_MS = 550
let lastPressAt = 0

/** Press the first mark at `position`, once ProseMirror's double-click window is over. */
async function pressMark(page: Page, position?: { x: number; y: number }, modifiers: 'Meta'[] = []): Promise<void> {
  const wait = lastPressAt + DOUBLE_CLICK_WINDOW_MS - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('.pc-comment').first().click({ position, modifiers })
  lastPressAt = Date.now()
}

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
  // ADR 0237 C-4: the box opens beside the selected words, in the margin
  // (`.ed-comment-compose`), never the Properties dock — its field and its post
  // button are both named "Comment".
  const composer = page.locator('.ed-comment-compose').getByRole('textbox', { name: 'Comment' })
  await composer.waitFor()
  await composer.fill('Check this word')
  await page.locator('.ed-comment-compose').getByRole('button', { name: 'Comment', exact: true }).click()
  // The post is a store write the box's own click does not wait out; give the mark
  // a moment to land before the caller reads it (replaces the old dock-hidden wait,
  // which happened to absorb the same delay).
  await page.locator('.pc-comment').first().waitFor()
}

/**
 * A PLAIN click on the mark's END edge: places the caret exactly at the range's end
 * (macOS End scrolls instead of moving the caret, so the pointer is the honest route)
 * and doubles as the pick assertion. The logical end sits at the RIGHT edge of an LTR
 * mark and the LEFT edge of an RTL one.
 *
 * A click anywhere on `.pc-comment` — including at 2px from its own edge, still
 * squarely inside the decorated span — lands on the `data-comment-id` element
 * `chrome.ts`'s `handleClick` reads, so it picks the comment (the comments record,
 * row 9: "A click on them opens or lights the card") exactly as Cmd/Ctrl+click does;
 * ADR 0139's plain-click-does-not-open rule still holds because "picking" only lights
 * a card that is already on the page, never opens a new one.
 */
async function plainClickAtMarkEnd(page: Page, direction: 'ltr' | 'rtl'): Promise<void> {
  const mark = page.locator('.pc-comment').first()
  const box = await mark.boundingBox()
  if (!box) throw new Error('mark not visible')
  await pressMark(page, { x: direction === 'ltr' ? box.width - 2 : 2, y: box.height / 2 })
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(400)
  // The plain click both places the caret and picks the comment (ADR 0237 C-4): the
  // mark and its card in the margin light (`CommentCard.tsx`'s `is-picked`, set on
  // both by `chrome.ts`'s `handleClick`, the non-modifier branch).
  await expect(page.locator('.pc-comment.is-picked')).toHaveCount(1)
}

/**
 * Cmd+click the mark and prove the comment is picked once the click has settled: the mark
 * and its card light, and the card's Reply field shows (ADR 0237 C-4). The settle is the
 * same 400 ms `plainClickAtMarkEnd` waits, so a pick that lets go after the click has
 * landed is caught, not read before it happens. The caret landed in the words: no block
 * wears ProseMirror's selected-node class (CX-1, the top of this file).
 */
async function metaClickKeepsPicked(page: Page): Promise<void> {
  await pressMark(page, undefined, ['Meta'])
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(400)
  await expect(page.locator('.pc-comment.is-picked')).toHaveCount(1)
  await expect(page.locator('.ed-comment-margin').getByRole('textbox', { name: 'Reply' })).toBeVisible()
  await expect(page.locator('.ProseMirror .ProseMirror-selectednode')).toHaveCount(0)
  expect(await page.evaluate(() => window.getSelection()?.isCollapsed)).toBe(true)
}

/** The live selection's offset inside `expectedText`, or -1 if the caret is not a
 *  collapsed point strictly inside that exact text, inside a `.pc-comment`. */
async function interiorOffset(page: Page, expectedText: string): Promise<number> {
  return page.evaluate((text) => {
    const sel = window.getSelection()
    if (!sel?.isCollapsed || !sel.anchorNode || sel.anchorNode.nodeType !== Node.TEXT_NODE) return -1
    if (!sel.anchorNode.parentElement?.closest('.pc-comment')) return -1
    if (sel.anchorNode.textContent !== text) return -1
    return sel.anchorOffset > 0 && sel.anchorOffset < text.length ? sel.anchorOffset : -1
  }, expectedText)
}

/**
 * Click STRICTLY INSIDE the mark and return the caret's LOGICAL offset in the mark's
 * text, proven from the live selection before anything is typed. The pointer is the
 * honest route here too: arrow-key caret movement through bidi text is engine-lore
 * (at an RTL mark's logical end, ArrowLeft holds still and ArrowRight jumps past the
 * paragraph start into the previous block — observed in all three engines), while a
 * click resolves to a caret identically everywhere — for a mark with ROOM inside it.
 *
 * A two-letter mark (the Arabic RTL test's own state after ADR 0245's edge rule keeps
 * one edge letter out — see the top of this file) has none: two Arabic letters joined
 * by shaping render as one connected glyph, and WebKit's own per-character ranges for
 * the pair overlap almost completely (checked directly against `getBoundingClientRect`)
 * — there is no honest pixel a pointer can land on that WebKit reads as "between them".
 * Only there, after the click search is exhausted, is the caret placed at a known edge
 * (`plainClickAtMarkEnd`'s own two positions) and stepped ONE character inward by
 * keyboard instead — both edges and both arrow directions are tried, the same
 * try-and-verify-from-the-live-selection shape as `selectBack` above, so this still
 * never assumes which arrow key or which edge answers in a given engine.
 */
async function clickInsideMark(page: Page, expectedText: string): Promise<number> {
  const mark = page.locator('.pc-comment').first()
  const box = await mark.boundingBox()
  if (!box) throw new Error('mark not visible')
  for (const fraction of [0.5, 0.4, 0.6]) {
    await pressMark(page, { x: box.width * fraction, y: box.height / 2 })
    await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
    const offset = await interiorOffset(page, expectedText)
    if (offset > 0) return offset
  }
  for (const edgeX of [box.width - 2, 2]) {
    for (const key of ['ArrowLeft', 'ArrowRight']) {
      await pressMark(page, { x: edgeX, y: box.height / 2 })
      await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
      await page.keyboard.press(key)
      const offset = await interiorOffset(page, expectedText)
      if (offset > 0) return offset
    }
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

  // A PLAIN click on the marked words: the caret lands and the comment picks
  // (ADR 0237 C-4; `plainClickAtMarkEnd` asserts it) — and typing at the range's END
  // stays outside it (ADR 0245 §2): the letters land, the decoration does not reach
  // them.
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

  // Cmd+click follows the mark to its record: the comment picks — the mark and its
  // card in the margin light, and the card's Reply field shows (ADR 0237 C-4; the
  // comments record's Steps 4). The edits just above already picked this same comment
  // (a plain click on it, or a caret moved into its words, both pick it), so the chord
  // lands on a comment already picked and keeps it; a second chord on the same words
  // keeps it again, as Word and Docs do. Escape from the writing still lets go
  // (ADR 0019 §5).
  await expect(page.locator('.pc-comment.is-picked')).toHaveCount(1)
  await metaClickKeepsPicked(page)
  await metaClickKeepsPicked(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.pc-comment.is-picked')).toHaveCount(0)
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
  // spot a naive LTR-minded check would get wrong. The caret lands there and the
  // comment picks (ADR 0237 C-4). Then the typed letters land OUTSIDE the range
  // (ADR 0245 §2): the rule is logical, so it holds at the visual left edge exactly
  // as at an English mark's right edge.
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
  // The two keystrokes land differently, and both are ADR 0245 working correctly. The
  // first, 'و', REPLACES the selected pair — an edit inside the range, however close
  // to its edge — so it joins, growing the mark to 'ينو'. That leaves the caret sitting
  // exactly at the mark's new end; the second keystroke, 'ا', is now a plain letter
  // TYPED AT that edge with nothing selected — ADR 0245 §2's own case — and alef is a
  // plain letter, not a combining mark (the ADR's own example), so it stays outside.
  await page.keyboard.type('وا')
  await expect.poll(() => markText(page)).toBe('ينو')
  // Delete inside (the range's last character, now 'و'). The caret is re-placed first:
  // Firefox parks it at the START of a replaced backward selection, not its end,
  // so a bare Backspace here would delete OUTSIDE the range. Backspace itself is
  // logically-previous in every engine — only the caret needed pinning.
  await plainClickAtMarkEnd(page, 'rtl')
  await page.keyboard.press('Backspace')
  await expect.poll(() => markText(page)).toBe('ين')
  // And a strictly interior insertion, away from both edges, at whatever interior
  // offset the engine's own caret took:
  const at = await clickInsideMark(page, 'ين')
  await page.keyboard.type('ب')
  await expect.poll(() => markText(page)).toBe(`${'ين'.slice(0, at)}ب${'ين'.slice(at)}`)

  // Cmd+click still follows the mark to its record: the mark and its card in the
  // margin light, and the card's Reply field shows. The edits above already picked
  // this same comment; the chord keeps it, twice over, and Escape still lets go, same
  // as the English test.
  await expect(page.locator('.pc-comment.is-picked')).toHaveCount(1)
  await metaClickKeepsPicked(page)
  await metaClickKeepsPicked(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.pc-comment.is-picked')).toHaveCount(0)
})
