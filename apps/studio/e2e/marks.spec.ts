/**
 * Annotated text edits like text (ADR 0139) — the §G9 real-browser obligation:
 *
 *  · text typed at a comment's END joins the marked range, in English AND Arabic —
 *    asserted through the DOM the writer sees (the `.pc-comment` decoration's own
 *    covered text), because in an RTL paragraph "the end of the range" and "the end
 *    of the visual line" point opposite ways and only a real engine resolves that;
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

test('typing at a comment\'s edge grows the mark; plain click only places the caret (English)', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('The falcon dives')
  await selectBack(page, 5)
  await commentSelection(page)
  expect(await markText(page)).toBe('dives')

  // A PLAIN click on the marked words: the caret lands, nothing opens (ADR 0139,
  // reversing ADR 0054's plain-click half) — and typing at the range's END joins it:
  // the decoration extends over the typed run.
  await plainClickAtMarkEnd(page, 'ltr')
  await page.keyboard.type('xy')
  await expect.poll(() => markText(page)).toBe('divesxy')

  // An edit AWAY from the boundary leaves the mark's coverage alone (⌘← is the macOS
  // line-start move; visual left = logical start in LTR).
  await page.keyboard.press('Meta+ArrowLeft')
  await page.keyboard.type('Z')
  await page.waitForTimeout(300)
  expect(await markText(page)).toBe('divesxy')

  // The mark wears the modifier hint as its native tooltip (Word's own paired cue).
  const title = await page.locator('.pc-comment').first().getAttribute('title')
  expect(['⌘-click to open', 'Ctrl+click to open']).toContain(title)

  // Cmd+click follows the mark to its record: the Comments card opens.
  await page.locator('.pc-comment').first().click({ modifiers: ['Meta'] })
  await expect(page.locator('section[aria-label="Comments"]')).toBeVisible()
})

test('typing at a comment\'s edge grows the mark in an RTL Arabic paragraph', async ({ page }) => {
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
  // the typed letters must join the range.
  await plainClickAtMarkEnd(page, 'rtl')
  await page.keyboard.type('ين')
  await expect.poll(() => markText(page)).toBe('ينقضين')

  // Cmd+click still follows the mark to its record.
  await page.locator('.pc-comment').first().click({ modifiers: ['Meta'] })
  await expect(page.locator('section[aria-label="Comments"]')).toBeVisible()
})
