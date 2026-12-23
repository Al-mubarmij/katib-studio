/**
 * Teleprompter playback in a real browser (owner report 2026-08-27, issues 1–4 + F1
 * of reference/owner-feedback-2026-08-27.md). The browser pane fires zero rAF frames
 * (HANDOFF constraint 7), so scroll playback can only ever be proven here.
 *
 * What this pins: Play really scrolls at reading pace — including the sub-pixel
 * regime, where the per-frame delta is under 1px. The original diagnosis run
 * "refuted" a sub-pixel-stall hypothesis with exactly this flow, but only in
 * Chromium, which keeps fractional scrollTop; real Safari rounds scrollTop to whole
 * pixels and DID stall until the play loop kept its position as its own float (ADR
 * 0132 addendum). Note the honest limit: this suite's WebKit is Playwright's build
 * of the engine, not the Safari app (see playwright.config.ts), so a green run here
 * is evidence, not proof, for real Safari. Also pinned: the lead-in padding
 * puts the first line ON the reading line at rest (Cuevora/Eyevinn's asymmetric
 * padding — its absence made Play a silent no-op on a short script, the confirmed
 * root of "Play does nothing"); and the transport is the icon pair with accessible
 * names, so these locators break if the names do.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

const SCRIPT = Array.from(
  { length: 12 },
  () =>
    'Every episode opens with a clear promise to the viewer, and the middle of the ' +
    'script has to keep that promise line by line without wasting a breath. ',
).join('')

async function openPrompter(page: Page) {
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  await expect(page.locator('.tp-scroll')).toBeVisible()
}

async function playThroughCountdown(page: Page) {
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  // The default 3-2-1 countdown shows on the stage; play has begun once it clears.
  await expect(page.locator('.tp-countdown')).toBeVisible()
  // The script is dimmed behind the numeral, so the two are never one white shape.
  await expect(page.locator('.tp-countdown')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(page.locator('.tp-countdown')).toBeHidden({ timeout: 6000 })
}

test('Play really scrolls the prompter at reading pace', async ({ page }) => {
  await newProject(page)
  await typeInCanvas(page, SCRIPT)
  await openPrompter(page)

  const scroller = page.locator('.tp-scroll')
  const overflow = await scroller.evaluate((el) => el.scrollHeight - el.clientHeight)
  expect(overflow).toBeGreaterThan(100)

  await playThroughCountdown(page)

  // At the honest pace the scroll is slow (tens of px/s) — after a few seconds it must
  // have visibly moved. The broken state sat at 0 forever.
  await page.waitForTimeout(3000)
  const moved = await scroller.evaluate((el) => el.scrollTop)
  expect(moved).toBeGreaterThan(5)

  // And it keeps going — a real accumulating read, not a one-off jump.
  await page.waitForTimeout(2000)
  const stillMoving = await scroller.evaluate((el) => el.scrollTop)
  expect(stillMoving).toBeGreaterThan(moved)

  // The SUB-PIXEL regime pin (ADR 0132 addendum). At the default settings the honest
  // pace advances the scroll by well under 1px a frame — the exact regime Safari's
  // integer scrollTop rounding stalled, which the float-accumulated playhead survives.
  // Two samples ~a second apart must show a plausibly SMALL advance: more than a few
  // px (it moves) but far less than 200 (it is still reading pace). A "just scroll
  // faster" hack cannot pass this and still hide a stall class; the check reads only
  // scrollTop, so it stays engine-generic.
  await page.waitForTimeout(1000)
  const advance = (await scroller.evaluate((el) => el.scrollTop)) - stillMoving
  expect(advance).toBeGreaterThan(5)
  expect(advance).toBeLessThan(200)
})

test('the first line rests on the reading line, and even a short script has scroll room', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'One short line that fits on a single prompter screen.')
  await openPrompter(page)

  const scroller = page.locator('.tp-scroll')

  // Lead-in: at rest the feed's first element sits AT the reading position (40% down
  // the box), not at the box top — the prompter convention whose absence read as
  // broken. (The feed opens with the small bracketed section cue, so the first
  // spoken line begins just under the reading line — the cue is what the eye meets
  // on it.)
  const { boxTop, boxHeight, feedTop } = await scroller.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const first = el.firstElementChild?.getBoundingClientRect()
    return { boxTop: box.top, boxHeight: box.height, feedTop: first?.top ?? 0 }
  })
  const leadFraction = (feedTop - boxTop) / boxHeight
  expect(leadFraction).toBeGreaterThan(0.3)
  expect(leadFraction).toBeLessThan(0.5)

  // Lead-out: the padding gives even a one-line script real distance to cover, so
  // Play can never silently no-op on "nothing to scroll".
  const overflow = await scroller.evaluate((el) => el.scrollHeight - el.clientHeight)
  expect(overflow).toBeGreaterThan(20)

  await playThroughCountdown(page)
  await page.waitForTimeout(2500)
  expect(await scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(5)
})

test('the transport is the icon pair with accessible names', async ({ page }) => {
  await newProject(page)
  await typeInCanvas(page, SCRIPT)
  await openPrompter(page)

  const play = page.getByRole('button', { name: 'Play', exact: true })
  await expect(play).toBeVisible()
  // With a real script, Play is armed — the greyed state below is for zero words only.
  await expect(play).not.toHaveAttribute('aria-disabled', 'true')
  await expect(play.locator('svg')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Restart' })).toBeVisible()

  // Pressing Play starts the 3-2-1. During it the button face shows the countdown
  // NUMERAL — the stage's own number, not the pause glyph (ADR 0132 addendum 2, audit
  // G4(i)) — with aria-pressed on, which is what makes cancelling the start a visible
  // act.
  await play.click()
  const pause = page.getByRole('button', { name: 'Pause', exact: true })
  await expect(pause).toHaveAttribute('aria-pressed', 'true')
  await expect(pause.locator('.tp-play-count')).toHaveText(/^[123]$/)

  // Once the countdown clears, the same button wears the pause icon (an svg face, the
  // numeral gone) and stays pressed.
  await expect(page.locator('.tp-countdown')).toBeHidden({ timeout: 6000 })
  await expect(pause.locator('svg')).toBeVisible()
  await expect(pause).toHaveAttribute('aria-pressed', 'true')

  // Restart returns to rest: the button reads Play again and the scroll is at 0.
  await page.getByRole('button', { name: 'Restart' }).click()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  expect(await page.locator('.tp-scroll').evaluate((el) => el.scrollTop)).toBe(0)
})

test('an empty script greys Play with its reason instead of a silent no-op', async ({
  page,
}) => {
  // Not one word typed: the fresh script has its seeded section slots and nothing to
  // read. Before this fix (ADR 0132 addendum 4, register F3) the whole transport was
  // hidden with the empty-state message, and the play loop's own `seconds <= 0` bail
  // meant a press could only ever flip playing on and instantly off, showing nothing.
  await newProject(page)
  await page.getByRole('button', { name: 'Teleprompter' }).click()

  const play = page.getByRole('button', { name: 'Play', exact: true })
  await expect(play).toBeVisible()
  await expect(play).toHaveAttribute('aria-disabled', 'true')

  // aria-disabled, never the disabled attribute: the control stays focusable, so the
  // keyboard can reach the reason too (ADR 0047's own rule — the disabled-vs-aria-
  // disabled mistake would silently make the button unfocusable).
  await play.focus()
  await expect(play).toBeFocused()

  // The reason is read the way a person reads it: hover, and wait out the delay.
  await play.hover()
  await expect(page.locator('.w-tooltip')).toHaveText('Nothing to read yet.', {
    timeout: 2_000,
  })

  // Pressing it starts nothing: no countdown, no pressed state, the name still Play.
  // (force: Playwright's own actionability check refuses aria-disabled controls — the
  // press is exactly what this proves harmless, so the check is skipped, not the click.)
  await play.click({ force: true })
  await page.waitForTimeout(300)
  await expect(page.locator('.tp-countdown')).toHaveCount(0)
  await expect(play).toHaveAttribute('aria-pressed', 'false')
  await expect(play).toBeVisible()

  // The empty prompter still says so in the reading area, as it always has.
  await expect(page.locator('.tp-none')).toBeVisible()

  // And the moment there are words, the same control arms (the second press on the
  // rail's Teleprompter button returns to the script — the shipped toggle).
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  await typeInCanvas(page, 'Now there is a line to read.')
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).not.toHaveAttribute(
    'aria-disabled',
    'true',
  )
})
