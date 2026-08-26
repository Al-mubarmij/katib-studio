/**
 * Teleprompter playback in a real browser (owner report 2026-08-27, issue 1 of
 * reference/owner-feedback-2026-08-27.md). The browser pane fires zero rAF frames
 * (HANDOFF constraint 7), so scroll playback can only ever be proven here.
 *
 * The failure this pins: the play loop advanced the browser's own snapped
 * `scrollTop` by a sub-pixel delta each frame (`scrollTop += …`), so the write
 * rounded back to the value it read and the scroll never moved at reading pace.
 * The fix accumulates the position in a float and assigns it.
 */
import { expect, test } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

// Enough words that .tp-scroll (≈432px at 720p) genuinely overflows at 48pt, and the
// honest reading pace stays slow — the exact regime where the sub-pixel stall bites.
const SCRIPT = Array.from(
  { length: 12 },
  () =>
    'Every episode opens with a clear promise to the viewer, and the middle of the ' +
    'script has to keep that promise line by line without wasting a breath. ',
).join('')

test('Play really scrolls the prompter at reading pace', async ({ page }) => {
  await newProject(page)
  await typeInCanvas(page, SCRIPT)

  await page.getByRole('button', { name: 'Teleprompter' }).click()
  const scroller = page.locator('.tp-scroll')
  await expect(scroller).toBeVisible()

  // The box must actually overflow, or "no distance to cover" ends play honestly.
  const overflow = await scroller.evaluate((el) => el.scrollHeight - el.clientHeight)
  expect(overflow).toBeGreaterThan(100)

  await page.getByRole('button', { name: 'Play', exact: true }).click()
  // The default 3-2-1 countdown runs first; play has begun once the button says Pause.
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible({
    timeout: 6000,
  })

  // At the honest pace the scroll is slow (tens of px/s) — after a few seconds it must
  // have visibly moved. The broken loop sits at 0 forever.
  await page.waitForTimeout(3000)
  const moved = await scroller.evaluate((el) => el.scrollTop)
  expect(moved).toBeGreaterThan(5)

  // And it keeps going — the position is a real accumulating read, not a one-off jump.
  await page.waitForTimeout(2000)
  const movedMore = await scroller.evaluate((el) => el.scrollTop)
  expect(movedMore).toBeGreaterThan(moved)
})
