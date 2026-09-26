/**
 * THE "@" MENU IN A REAL BROWSER (ADR 0145) — and above all, the RTL gate.
 *
 * `@` is the one trigger character with a REAL, dated, primary bug report against it:
 * Pachli (a Mastodon client), GitHub issue #870, "@usernames should not determine bidi
 * direction" — a Latin `@name` at the start of an RTL-authored line becomes the
 * paragraph's first strong character and flips the WHOLE paragraph's rendering
 * direction. This studio has exactly that exposure by construction: every canvas
 * paragraph is drawn `dir="auto"` (`canvas/schema.ts`).
 *
 * So the RTL case here is not a nice-to-have; it is the reason the feature was allowed
 * to ship. It is written as a POSITIVE CONTROL rather than a bare assertion: in the same
 * page, in the same engine, an identical paragraph WITHOUT the fix is built and measured
 * — and it must flip. A test that only checked the real paragraph would pass just as
 * happily on an engine that never had the bug, and would prove nothing at all.
 *
 * The fix under test is the one that report names: while the menu is open, the typed
 * `@` and its filter live inside a real `<bdi>` element, which HTML's own "first strong
 * character" walk SKIPS. See `canvas/atTrigger.ts`.
 *
 * Real-driver facts this file works around, on purpose: Arabic goes in through
 * `insertText`, never per-key, because Firefox + ProseMirror scatters per-key Arabic at
 * word boundaries (OPEN-QUESTIONS B12, isolated by this suite in 2026-08-26); and macOS
 * has no caret-moving Home key, so the caret is put at the paragraph's logical start
 * through the DOM selection rather than by a keystroke.
 *
 * THE SECOND TRIGGER (ADR 0145 addendum, register row 51): `/` rides the same plugin
 * and the same contract — word-start only, Escape keeps the literal character — with
 * the COMMAND REGISTRY as its contents. Its cases mirror the `@` ones below.
 *
 * THE INLINE LAYER, UNIT 1 (ADR 0145 addendum 2, register row 67): a trigger typed over
 * a SELECTION now holds the words instead of replacing them, typing it twice at a caret
 * makes one plain literal character, and `/`'s contents are the curated at-the-caret
 * acts rather than the whole registry. Those cases sit with the ones they change.
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject } from './helpers'

const ARABIC = 'هذه فقرة عربية تكتب من اليمين إلى اليسار'

/** Click into the first body paragraph and wait for real focus (the helpers.ts rule). */
async function focusFirstParagraph(page: Page): Promise<void> {
  await page.locator('.ProseMirror .pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
}

/** Put the caret at the very start of the paragraph holding `needle`. */
async function caretAtParagraphStart(page: Page, needle: string): Promise<void> {
  await page.evaluate((text) => {
    const paragraph = [...document.querySelectorAll('.ProseMirror .pc-para')].find((el) =>
      el.textContent?.includes(text),
    )
    if (!paragraph?.firstChild) throw new Error('no paragraph to aim at')
    const range = document.createRange()
    range.setStart(paragraph.firstChild, 0)
    range.collapse(true)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  }, needle)
  // Let the browser's own `selectionchange` task run before anything is typed.
  // ProseMirror learns where the caret is from that event, and a keystroke that beat it
  // would be typed at ProseMirror's PREVIOUS caret — which is a test racing itself, and
  // was seen to do so under load on 2026-08-28.
  await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => done())))
}

/** The rendered direction of the paragraph holding `needle`. */
const paragraphDirection = (page: Page, needle: string) =>
  page.evaluate((text) => {
    const paragraph = [...document.querySelectorAll('.ProseMirror .pc-para')].find((el) =>
      el.textContent?.includes(text),
    )
    return paragraph ? getComputedStyle(paragraph).direction : null
  }, needle)

const menu = (page: Page) => page.getByRole('listbox', { name: 'Sources and actions' })

/**
 * The first paragraph's WRITING, with any ghost trigger taken out.
 *
 * In held mode the trigger and its filter are a WIDGET decoration hanging at the end of
 * the held range — they are drawn inside the paragraph element but they are not in the
 * document, which is the whole claim. So `toHaveText` on the element would read them and
 * report words that were never typed; this reads what the script really holds.
 */
const writing = (page: Page) =>
  page.evaluate(() => {
    const paragraph = document.querySelector('.ProseMirror .pc-para')
    if (!paragraph) return null
    const copy = paragraph.cloneNode(true) as HTMLElement
    for (const ghost of copy.querySelectorAll('bdi.pc-at-trigger')) ghost.remove()
    return copy.textContent
  })

/**
 * Pick a word the way a writer does — a double-click over the words themselves.
 *
 * Then WAIT for the studio to see it. A pointer selection reaches ProseMirror's own state
 * (and from there the toolbar) a beat after the browser paints it — about 27ms here — and
 * a test that typed instantly would be racing the writer's own hand, not testing
 * anything. `marks.spec.ts` waits on the same control for the same reason.
 */
async function pickAWord(page: Page): Promise<string> {
  await page.locator('.ProseMirror .pc-para').first().dblclick({ position: { x: 24, y: 8 } })
  await expect(
    page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Add comment' }),
  ).toBeEnabled()
  const picked = await page.evaluate(() => window.getSelection()?.toString() ?? '')
  expect(picked.trim().length).toBeGreaterThan(0)
  return picked
}

test('the trigger opens a menu at the caret, filters as you type, and Escape leaves the literal "@"', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('The reactor ')

  // A word start: the menu opens.
  await page.keyboard.type('@')
  await expect(menu(page)).toBeVisible()
  // The whole bounded list is there before anything is typed, sources first.
  await expect(menu(page).getByRole('option')).not.toHaveCount(0)

  // Filtering narrows it to the one row whose own label matches.
  await page.keyboard.type('breath')
  await expect(menu(page).getByRole('option', { name: /Add breath mark/ })).toBeVisible()
  await expect(menu(page).getByRole('option')).toHaveCount(1)

  // The manuscript itself is the combobox while the menu is open, and it names the
  // highlighted row — the APG pattern, on the only element there is to put it on.
  const combo = page.locator('.ProseMirror[role="combobox"]')
  await expect(combo).toHaveAttribute('aria-expanded', 'true')
  await expect(combo).toHaveAttribute('aria-activedescendant', /at-menu-option-/)

  // Escape closes and leaves every typed character exactly where it is — the writer's
  // route to a literal "@" (Notion's own convention).
  await page.keyboard.press('Escape')
  await expect(menu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toContainText('The reactor @breath')
  // And the manuscript is a plain editable again, not a combobox with nothing behind it.
  await expect(page.locator('.ProseMirror[role="combobox"]')).toHaveCount(0)
})

test('typing "@" inside a word opens nothing — an email address types normally', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('write@example.com')
  await expect(menu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toContainText('write@example.com')
})

test('choosing a row takes the typed "@" back out and runs the command', async ({ page }) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('A line of script ')
  await page.keyboard.type('@breath')
  await expect(menu(page).getByRole('option', { name: /Add breath mark/ })).toBeVisible()
  await page.keyboard.press('Enter')

  // The menu is gone, the typed characters are gone with it, and the command ran.
  await expect(menu(page)).toHaveCount(0)
  const paragraph = page.locator('.ProseMirror .pc-para').first()
  await expect(paragraph).not.toContainText('@breath')
  await expect(paragraph).toContainText('A line of script')
  await expect(page.locator('.ed-breath-marker')).toHaveCount(1)
})

/**
 * ── HELD MODE: THE SELECTION SURVIVES ITS TRIGGER (ADR 0145 addendum 2) ──────────
 *
 * The owner's report was "@ loses the highlighted text". The fix is VS Code's own
 * `editor.autoSurround` rule — a meaningful character typed over a selection WRAPS it —
 * and this is the case that proves it end to end in a real browser: pick words, type the
 * trigger, and the words are still there, still selected, with the act that needs them
 * armed and able to run.
 */
test('select words, type "@", and the words are HELD — the act runs on them', async ({ page }) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('The reactor was running blind')

  const picked = await pickAWord(page)

  await page.keyboard.type('@')
  await expect(menu(page)).toBeVisible()
  // NOT ONE CHARACTER MOVED, and the words are still the writer's selection.
  expect(await writing(page)).toBe('The reactor was running blind')
  expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).toBe(picked)
  // The held range is painted, and the dim trigger hangs at its end rather than in it.
  await expect(page.locator('.pc-held-range')).toHaveCount(1)
  await expect(page.locator('bdi.pc-at-trigger')).toHaveText('@')

  // Filtering happens in the plugin's own state: the typed letters never reach the page.
  await page.keyboard.type('comment')
  expect(await writing(page)).toBe('The reactor was running blind')
  await expect(page.locator('bdi.pc-at-trigger')).toHaveText('@comment')
  const row = menu(page).getByRole('option', { name: /Add comment/ })
  await expect(row).toBeVisible()
  // The selection-gated row is ARMED, because a selection really is there — the whole
  // point of holding it.
  await expect(row).not.toHaveAttribute('aria-disabled', 'true')

  await page.keyboard.press('Enter')
  await expect(menu(page)).toHaveCount(0)
  // The composer opened against the held words, and the script is untouched. It
  // opens beside the words in the margin (ADR 0237 C-4), not the Properties dock.
  await expect(page.locator('.ed-comment-compose').getByRole('textbox', { name: 'Comment' })).toBeVisible()
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText(
    'The reactor was running blind',
  )
  await expect(page.locator('.pc-held-range')).toHaveCount(0)
  await expect(page.locator('bdi.pc-at-trigger')).toHaveCount(0)
})

test('Escape over held words closes the menu and leaves the writing exactly as it was', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('Keep every word of this')
  await pickAWord(page)
  await page.keyboard.type('@')
  await expect(menu(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu(page)).toHaveCount(0)
  // No stray "@" anywhere: in held mode the character was never typed into the script.
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText('Keep every word of this')
  await expect(page.locator('.pc-held-range')).toHaveCount(0)
})

/**
 * ── THE DOUBLE-TAP LITERAL ───────────────────────────────────────────────────────
 *
 * The first trigger is a ghost — a request, not yet a character. Typing it again makes it
 * one plain character and closes the menu; kin to Fountain's own `\*` escape.
 */
test('typing the trigger twice types ONE plain character and closes the menu', async ({ page }) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('Write to ')
  await page.keyboard.type('@')
  await expect(menu(page)).toBeVisible()
  await page.keyboard.type('@')
  await expect(menu(page)).toHaveCount(0)
  // One "@", not two, and no ghost left on it.
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText('Write to @')
  await expect(page.locator('bdi.pc-at-trigger')).toHaveCount(0)

  // And typing carries straight on from there.
  await page.keyboard.type('example.com')
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText('Write to @example.com')
})

/**
 * ── THE RTL GATE ────────────────────────────────────────────────────────────────
 */
test('an "@" typed at the start of an Arabic paragraph does NOT flip its direction', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.insertText(ARABIC)
  expect(await paragraphDirection(page, ARABIC)).toBe('rtl')

  await caretAtParagraphStart(page, ARABIC)
  await page.keyboard.type('@')
  await expect(menu(page)).toBeVisible()
  await page.keyboard.type('breath')

  // 1. The typed text is really inside a <bdi>, which is the whole fix.
  const trigger = page.locator('.ProseMirror bdi.pc-at-trigger')
  await expect(trigger).toHaveCount(1)
  await expect(trigger).toHaveText('@breath')

  // 2. THE POSITIVE CONTROL. The same paragraph text with the same leading "@breath",
  //    built here WITHOUT the <bdi>, in this same engine: it must flip to ltr. If this
  //    ever stops flipping, the assertion below has stopped proving anything and this
  //    test says so instead of passing quietly.
  const unprotected = await page.evaluate((text) => {
    const probe = document.createElement('p')
    probe.setAttribute('dir', 'auto')
    probe.textContent = `@breath${text}`
    document.body.append(probe)
    const direction = getComputedStyle(probe).direction
    probe.remove()
    return direction
  }, ARABIC)
  expect(
    unprotected,
    'the documented "@" bidi hazard must be real in this engine, or the assertion below proves nothing',
  ).toBe('ltr')

  // 3. The real paragraph, with the fix, stays right-to-left while the menu is open.
  expect(await paragraphDirection(page, ARABIC)).toBe('rtl')

  // 4. The menu hangs beside the caret rather than off the screen — the popup-anchoring
  //    half of the RTL obligation. Measured against the viewport and the paragraph's own
  //    box, never against a hard-coded coordinate.
  const anchored = await page.evaluate(() => {
    const drop = document.querySelector('.at-menu')
    const paragraph = document.querySelector('.ProseMirror .pc-para')
    if (!drop || !paragraph) return null
    const box = drop.getBoundingClientRect()
    const line = paragraph.getBoundingClientRect()
    return {
      onScreen:
        box.left >= 0 &&
        box.top >= 0 &&
        box.right <= window.innerWidth + 1 &&
        box.top <= window.innerHeight,
      belowTheLine: box.top >= line.top,
      nearTheLine: Math.abs(box.top - line.bottom) < 200,
      wide: box.width > 0 && box.height > 0,
    }
  })
  expect(anchored).toEqual({ onScreen: true, belowTheLine: true, nearTheLine: true, wide: true })

  // 5. And after the COMMIT the paragraph is still right-to-left, with the Arabic
  //    untouched and not one typed trigger character left behind.
  await page.keyboard.press('Enter')
  await expect(menu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror bdi.pc-at-trigger')).toHaveCount(0)
  const paragraph = page.locator('.ProseMirror .pc-para').first()
  await expect(paragraph).not.toContainText('@breath')
  await expect(paragraph).toContainText(ARABIC)
  expect(await paragraphDirection(page, ARABIC)).toBe('rtl')
})

test('the trigger fires MID-paragraph in Arabic too, and the menu still reads', async ({
  page,
  browserName,
}) => {
  // FIREFOX, THE ALREADY-KNOWN DEFECT (OPEN-QUESTIONS B12, isolated by this suite on
  // 2026-08-26): ProseMirror + Firefox scatters PER-KEY typing that follows a space in
  // an RTL run — the caret jumps past the next section heading and the characters land
  // in the wrong block. This run reproduced it exactly ("breath…@" landed in the section
  // heading), and it is NOT an "@"-menu defect: the RTL gate above types the same
  // "@breath" into the same Arabic paragraph with the caret placed directly, and passes
  // on Firefox. fixme, not skip: the day the upstream fix lands, this starts passing and
  // flags itself.
  test.fixme(
    browserName === 'firefox',
    'ProseMirror+Firefox scatters per-key typing after a space in an RTL run — OPEN-QUESTIONS B12',
  )
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.insertText(`${ARABIC} `)
  // The caret is already at the end, after a space — a word start.
  await page.keyboard.type('@breath')
  await expect(menu(page).getByRole('option', { name: /Add breath mark/ })).toBeVisible()
  expect(await paragraphDirection(page, ARABIC)).toBe('rtl')

  await page.keyboard.press('Escape')
  // Escape leaves the literal characters, exactly as in the LTR case — and this is the
  // honest limit stated in ADR 0145: once dismissed they are ordinary typed text and
  // obey the document's ordinary bidi rules, like any other Latin word typed there.
  await expect(page.locator('.ProseMirror .pc-para').first()).toContainText('@breath')
})

/**
 * ── THE "/" TRIGGER (ADR 0145 addendum, register row 51) ─────────────────────────
 */
const slashMenu = (page: Page) => page.getByRole('listbox', { name: 'Commands' })

test('"/" offers the acts that work HERE — not the whole registry — and Enter runs one', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('A line of script ')
  await page.keyboard.type('/')
  await expect(slashMenu(page)).toBeVisible()

  // The scoped contents (addendum 2, register row 67): the acts that work at this point,
  // in the design's four groups. Notion's own rule — never settings, export or
  // navigation — so the rows that used to be here are gone.
  const rows = slashMenu(page).getByRole('option')
  // 27, not 24: ADR 0166 ("a section divides at the caret and joins back") added the
  // caret's own split/insert/join trio to the "This section" group — this count was
  // never bumped for it (`contextMenus.ts`'s `SLASH_MENU_ROWS`, unrelated to C-4/AE-1).
  await expect(rows).toHaveCount(27)
  await expect(slashMenu(page).getByRole('option', { name: /^Bold/ })).toBeVisible()
  await expect(slashMenu(page).getByRole('option', { name: /Add comment/ })).toBeVisible()
  await expect(slashMenu(page).getByRole('option', { name: /Add breath mark/ })).toBeVisible()
  await expect(slashMenu(page).getByRole('option', { name: /^Mark .* as a Short$/ })).toBeVisible()
  // The split/join trio (ADR 0166; `commands.ts` ids `edit.splitSection`,
  // `edit.insertSectionHere`, `edit.joinSectionWithNext`) — the studio's own take on
  // Descript's and Ulysses' "divide right where you are" gesture, so it belongs at the
  // caret exactly like the rest of "This section".
  await expect(slashMenu(page).getByRole('option', { name: /^Split/ })).toBeVisible()
  await expect(slashMenu(page).getByRole('option', { name: 'Insert a section here' })).toBeVisible()
  await expect(slashMenu(page).getByRole('option', { name: /^Join with/ })).toBeVisible()
  // Three rules, one between each pair of the four groups.
  await expect(slashMenu(page).locator('[role="separator"]')).toHaveCount(3)
  // What "/" deliberately no longer carries — it lives in the menus and in ⌘K, which
  // searches the whole studio.
  await expect(slashMenu(page).getByRole('option', { name: /^Undo/ })).toHaveCount(0)
  await expect(slashMenu(page).getByRole('option', { name: /Hand off/ })).toHaveCount(0)
  await expect(slashMenu(page).getByRole('option', { name: /Find and replace/ })).toHaveCount(0)

  // Filter to one command by name; the matching row is the highlighted one, and Enter
  // runs it — the same act as its own menu-bar row.
  await page.keyboard.type('breath')
  const breath = slashMenu(page).getByRole('option', { name: /Add breath mark/ })
  await expect(breath).toBeVisible()
  await expect(breath).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Enter')

  await expect(slashMenu(page)).toHaveCount(0)
  const paragraph = page.locator('.ProseMirror .pc-para').first()
  await expect(paragraph).not.toContainText('/breath')
  await expect(paragraph).toContainText('A line of script')
  await expect(page.locator('.ed-breath-marker')).toHaveCount(1)
})

test('Escape keeps the literal "/", and one typed mid-word — a fraction — opens nothing', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('Cut at ')
  await page.keyboard.type('/')
  await expect(slashMenu(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(slashMenu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toContainText('Cut at /')

  // Mid-word, the character just types: a fraction never summons a menu.
  await page.keyboard.type('1/2')
  await expect(slashMenu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toContainText('Cut at /1/2')
})

test('"/" over a selection holds the words too — one wrap rule for both triggers', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('Make these words bold')
  const picked = await pickAWord(page)
  await page.keyboard.type('/')
  await expect(slashMenu(page)).toBeVisible()
  expect(await writing(page)).toBe('Make these words bold')
  expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).toBe(picked)
  await expect(page.locator('.pc-held-range')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(slashMenu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText('Make these words bold')
})

/**
 * ── THE INLINE ENTRY FLOW (unit 2, ADR 0145 addendum 3) ──────────────────────────
 *
 * Tab on an act that carries text of its own opens the ENTRY: the annotation is typed
 * right there in the line — Fountain's mid-line notes that never reach the printed
 * page, entered with VS Code's snippet Tab-through — and Enter lifts it out into the
 * record. These are the real-keyboard proofs: the whole flow, hands never leaving the
 * line, in all three engines.
 */
test('select words, "@comment", Tab, type the note, Enter — the comment exists and the script never held a character of it', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('The reactor was running blind')
  const picked = await pickAWord(page)

  await page.keyboard.type('@comment')
  await expect(menu(page).getByRole('option', { name: /Add comment/ })).toBeVisible()
  await page.keyboard.press('Tab')

  // The list is gone; the ghost grew its opening paren; the manuscript is a plain
  // editable again (no combobox with no list behind it).
  await expect(menu(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror[role="combobox"]')).toHaveCount(0)
  await expect(page.locator('bdi.pc-at-trigger')).toHaveText('@comment(')

  await page.keyboard.type('check the year here')
  // Every typed character went into the ghost, not the script, and the held words are
  // still painted and still the writer's selection.
  await expect(page.locator('bdi.pc-at-trigger')).toHaveText('@comment(check the year here')
  expect(await writing(page)).toBe('The reactor was running blind')
  expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).toBe(picked)
  await expect(page.locator('.pc-held-range')).toHaveCount(1)

  await page.keyboard.press('Enter')
  // The record landed — the words wear the comment's own mark, and the provider said
  // so in its live-region notice — and the script reads as if nothing was ever typed.
  await expect(menu(page)).toHaveCount(0)
  await expect(page.locator('bdi.pc-at-trigger')).toHaveCount(0)
  await expect(page.locator('.pc-held-range')).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText(
    'The reactor was running blind',
  )
  await expect(page.locator('.pc-comment')).toHaveCount(1)
  await expect(page.getByText('Comment added to the selected words.')).toBeVisible()
})

test('Escape abandons an entry — no record, the words untouched', async ({ page }) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('Keep every word of this')
  await pickAWord(page)
  await page.keyboard.type('@comment')
  await page.keyboard.press('Tab')
  await page.keyboard.type('half a thought')
  await page.keyboard.press('Escape')

  await expect(page.locator('bdi.pc-at-trigger')).toHaveCount(0)
  await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText('Keep every word of this')
  await expect(page.locator('.pc-comment')).toHaveCount(0)
})

test('a held beat typed from the caret: "/held", Tab, the intention, Enter', async ({ page }) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('Let the line sit ')

  // The Held Beat row lives in the "/" menu's Insert group ("@" carries the annotate
  // family); the entry flow is one contract across both triggers.
  await page.keyboard.type('/held')
  await expect(slashMenu(page).getByRole('option', { name: /Add Held Beat/ })).toBeVisible()
  await page.keyboard.press('Tab')
  await page.keyboard.type('let it land')
  await page.keyboard.press('Enter')

  // The typed trigger, filter and intention all came back out of the script; the beat
  // exists with the typed intention as its own record (the provider's notice names it).
  const paragraph = page.locator('.ProseMirror .pc-para').first()
  await expect(paragraph).not.toContainText('/held')
  await expect(paragraph).not.toContainText('let it land')
  await expect(paragraph).toContainText('Let the line sit')
  await expect(page.locator('.pc-held-beat')).toHaveCount(1)
  // `formatHeldSeconds(1)` prints "1 sec" — the provider's own wording, verbatim.
  await expect(page.getByText(/Added 1 sec Held Beat/)).toBeVisible()
})
