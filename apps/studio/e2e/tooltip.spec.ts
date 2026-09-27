/**
 * THE TOOLTIP, IN A REAL ENGINE (ADR 0142; owner register row 44 / G23 finding #1).
 *
 * This file owns the half jsdom structurally cannot see (HANDOFF constraint 7): a real
 * POINTER — enter, dwell, leave, and the move from one control to the next — and real
 * LAYOUT, so the bubble has a measured position at all. `Tooltip.test.tsx` beside the
 * component pins the mechanics with fake timers; what is proved here is that the same
 * mechanics survive a real mouse and a real clock:
 *
 *  · the delay is real (nothing at 200ms, the bubble at 600ms),
 *  · a pointer merely crossing a control summons nothing,
 *  · the app stays WARM — the next control along the row shows at once,
 *  · Escape puts it away while the pointer is still sitting on the control,
 *  · and the bubble never covers the control it is explaining, which is the one
 *    positioning promise that needs a layout engine to check at all.
 *
 * The status bar is the surface used throughout, deliberately: it sits at the very
 * BOTTOM of the window, which is where the flip-above branch of the placement is the
 * only branch that can run.
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject } from './helpers'

const bubble = (page: Page) => page.locator('.w-tooltip')
const statusToggle = (page: Page, name: string) =>
  page.locator('.ed-statusbar').getByRole('button', { name, exact: true })

test('a hovered control waits out the delay, then says its piece', async ({ page }) => {
  await newProject(page)
  await statusToggle(page, 'Navigator').hover()

  // Nothing yet — a cursor that has only just arrived has said nothing.
  await page.waitForTimeout(200)
  await expect(bubble(page)).toHaveCount(0)

  // …and then it appears, on its own, with no further input.
  await expect(bubble(page)).toHaveText('Navigator', { timeout: 2_000 })
})

test('a pointer merely crossing a control summons nothing', async ({ page }) => {
  await newProject(page)
  const navigator = statusToggle(page, 'Navigator')
  const box = (await navigator.boundingBox())!

  // Across and away well inside the delay — the case the delay exists for.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(120)
  await page.mouse.move(box.x + box.width / 2, box.y - 200)
  await page.waitForTimeout(900)
  await expect(bubble(page)).toHaveCount(0)
})

test('the next control along the row shows at once — the app is still warm', async ({ page }) => {
  await newProject(page)
  await statusToggle(page, 'Outline').hover()
  await expect(bubble(page)).toHaveText('Outline', { timeout: 2_000 })

  // Straight onto its neighbour. No second wait: a toolbar answers as fast as the
  // pointer moves once the first hint has been earned.
  await statusToggle(page, 'Shorts').hover()
  await page.waitForTimeout(120)
  await expect(bubble(page)).toHaveText('Shorts')
})

test('Escape puts it away, and it stays away while the pointer sits there', async ({ page }) => {
  await newProject(page)
  await statusToggle(page, 'Properties').hover()
  await expect(bubble(page)).toHaveText('Properties', { timeout: 2_000 })

  await page.keyboard.press('Escape')
  await expect(bubble(page)).toHaveCount(0)

  // Still hovering the same control: it does not come straight back.
  await page.waitForTimeout(900)
  await expect(bubble(page)).toHaveCount(0)
})

test('a mouse press leaves no hint behind; a Tab brings one at once', async ({
  page,
  browserName,
}) => {
  await newProject(page)

  // Pressing a control answers the question its tooltip was there to answer, and the
  // pointer is still sitting on it afterwards — nothing should hang over the result.
  await statusToggle(page, 'Shelf').click()
  await page.waitForTimeout(900)
  await expect(bubble(page)).toHaveCount(0)

  // The half a native `title` never had: it appears on KEYBOARD focus, and with no
  // delay, because a Tab is deliberate in a way pointer travel is not.
  //
  // WEBKIT'S OWN DEFAULT, ALREADY RECORDED (ADR 0126 finding 1): real Safari's Tab key
  // visits only text fields and tabindexed elements unless the user has switched on
  // "Full Keyboard Access" — a plain `<button>` (every status-bar control, this one
  // included) is skipped, so a bare Tab never reaches it and leaves focus on `<body>`.
  // Confirmed directly on this engine: `Tooltip`'s own `:focus-visible` gate is fine —
  // it never even runs, because no focus event fires at all. That is Safari's real,
  // documented behaviour, not a defect in this component or this test's premise.
  // Option+Tab is Safari's OWN way to reach every control (buttons included; links are
  // the one exception) without that system setting on — confirmed here too — and is
  // the community-known Playwright workaround for the identical report
  // (microsoft/playwright#2114; maintainer: "we stick with the browser defaults for
  // testing", and a later comment: "I just discovered a bug where we don't dispatch
  // Tab on WebKit" — fixed upstream, so what remains is Safari's real policy, not a
  // Playwright bug). ADR 0142 records the diagnosis in full.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  // "At once" means faster than the 400ms pointer delay could ever allow: the bubble
  // gets less than that to appear, and its wiring is read only once it shows. (The
  // bare next-tick read this replaces raced React's own commit — latent all along,
  // surfaced when the row-54 merge changed which control follows Shelf in the bar.)
  await expect(bubble(page)).toBeVisible({ timeout: 350 })
  const focused = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    return {
      name: el?.getAttribute('aria-label') ?? el?.textContent?.trim() ?? '',
      describedby: el?.getAttribute('aria-describedby') ?? null,
    }
  })
  // Tab landed on the next control along (Properties, since the row-54 merge), the
  // bubble is a real `role="tooltip"` saying that control's name — and the trigger
  // deliberately carries NO `aria-describedby`, because this tip merely repeats the
  // accessible name and a name read twice is noise (the component's own recorded
  // rule; both wiring branches are pinned in jsdom by `Tooltip.test.tsx`, which is
  // where a describing tip's `aria-describedby` is proven).
  expect(focused.name).toBe('Properties')
  expect(focused.describedby).toBeNull()
  await expect(bubble(page)).toHaveText('Properties')
  expect(await bubble(page).getAttribute('role')).toBe('tooltip')
})

test('the bubble never covers the control it is explaining, even at the bottom edge', async ({
  page,
}) => {
  await newProject(page)
  const shelf = statusToggle(page, 'Shelf')
  await shelf.hover()
  await expect(bubble(page)).toBeVisible({ timeout: 2_000 })

  const control = (await shelf.boundingBox())!
  const hint = (await bubble(page).boundingBox())!

  // The status bar sits on the window's bottom edge, so "below" is not available and
  // the bubble has to flip above it. Either way the promise is the same one.
  expect(hint.y + hint.height).toBeLessThanOrEqual(control.y + 1)

  // And it is fully on screen, not clipped off an edge.
  const viewport = page.viewportSize()!
  expect(hint.x).toBeGreaterThanOrEqual(0)
  expect(hint.x + hint.width).toBeLessThanOrEqual(viewport.width)
  expect(hint.y).toBeGreaterThanOrEqual(0)
})
