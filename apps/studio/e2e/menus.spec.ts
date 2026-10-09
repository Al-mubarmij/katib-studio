/**
 * Menu drop geometry in a real browser (owner report 2026-08-27, issue 7 of
 * reference/owner-feedback-2026-08-27.md). jsdom has no layout engine (HANDOFF
 * constraint 7, blindness 6), so where a menu LANDS can only be proven here.
 *
 * The failure this pins: the menu bar's old viewport clamp slid a taller-than-the-
 * remaining-space drop UP over its own bar (top = 8px), covering every trigger. A
 * top-level drop now keeps its top below the anchor and takes the bound on its
 * HEIGHT, scrolling internally — the way every OS menu handles the same overflow
 * (ADR 0096's own cited convention).
 */
import { expect, test } from '@playwright/test'
import { newProject } from './helpers'

test('a tall File menu opens below the bar, never over it, and scrolls to its last row', async ({
  page,
}) => {
  await newProject(page)

  const barBox = await page.locator('.ed-menubar').boundingBox()
  expect(barBox).not.toBeNull()

  await page.getByRole('menuitem', { name: 'File' }).click()
  const drop = page.getByRole('menu', { name: 'File' })
  await expect(drop).toBeVisible()

  // The drop's top edge sits below the bar — it must never paint over its trigger.
  const dropBox = await drop.boundingBox()
  expect(dropBox).not.toBeNull()
  expect(dropBox!.y).toBeGreaterThanOrEqual(barBox!.y + barBox!.height - 1)

  // And the bar itself stays hit-testable while the menu is open: the point at the
  // centre of another trigger resolves to that trigger, not to the drop.
  const viewTrigger = page.getByRole('menuitem', { name: 'View', exact: true })
  const viewBox = await viewTrigger.boundingBox()
  expect(viewBox).not.toBeNull()
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.textContent?.trim() ?? '',
    [viewBox!.x + viewBox!.width / 2, viewBox!.y + viewBox!.height / 2] as const,
  )
  expect(hit).toBe('View')

  // The height took the clamp instead: the drop stays inside the viewport and its
  // internal scroll still reaches the very last row.
  expect(dropBox!.y + dropBox!.height).toBeLessThanOrEqual(720)
  const lastRow = page.getByRole('menuitem', { name: /Preferences/ })
  await lastRow.scrollIntoViewIfNeeded()
  await expect(lastRow).toBeVisible()
})
