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

test('"/" opens the command registry at the caret, filters, and Enter runs the command', async ({
  page,
}) => {
  await newProject(page)
  await focusFirstParagraph(page)
  await page.keyboard.type('A line of script ')
  await page.keyboard.type('/')
  await expect(slashMenu(page)).toBeVisible()
  // The whole registry is there before anything is typed — this is the command menu,
  // not a curated subset.
  await expect(slashMenu(page).getByRole('option')).not.toHaveCount(0)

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
