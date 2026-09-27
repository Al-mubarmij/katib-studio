/**
 * The status bar's narrow-width overflow (ADR 0137 addendum, 2026-08-27; register
 * row 17's remaining "missing buttons" suspect). This file owns the GEOMETRY half of
 * the contract, the half jsdom structurally cannot see (no layout engine, no
 * ResizeObserver — HANDOFF constraint 7, blindness 6): WHEN the bar's own width
 * forces trailing cluster toggles into the kebab, and that they come back when room
 * returns. The mechanism itself is the SAME shared collapse the formatting toolbar
 * ships (`shared/overflowCollapse.ts`, e2e-proven in `toolbar.spec.ts`); the menu
 * contract in jsdom is `ViewRail.integration.test.tsx`'s and
 * `overflowCollapse.test.tsx`'s job.
 *
 * Two widths, the same discipline as `toolbar.spec.ts`. Wide is the suite's 1280
 * default, where every cluster toggle wears its own button and no kebab renders.
 * Narrow is 840: under 840 the phone's and the tablet's shell gives the bar's place to
 * one status readout (ADR 0247), so 840 is the narrowest width at which this bar exists
 * at all; until PH-1 it was 601. The THIRTEEN-toggle bar measured ~633px of rigid
 * content at 601 (Chromium/WebKit, 2026-08-27 probe) and clipped before the kebab shipped — that
 * red run is in the ADR addendum. Since the row-54 merge (2026-08-28, the Findings
 * toggle folded into an icon-wearing Shelf) the TWELVE-toggle icon-only cluster
 * fits at 601, so the narrow claim flipped from "overflows into the kebab" to
 * "fits — nothing clips, no kebab": the collapse mechanism stays armed for future
 * growth, its live geometry exercised by `toolbar.spec.ts` over the same shared
 * `overflowCollapse`, and the cluster's own menu contract pinned at the mocked seam
 * in `ViewRail.integration.test.tsx`.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'

/** The trailing cluster, in its pinned on-bar order (ADR 0137 §4). */
const CLUSTER = [
  'Focus',
  'Outline',
  'Shorts',
  'Teleprompter',
  'Preview',
  'Brief',
  'Packaging',
  'Deliverables',
  'Materials',
  'Shelf',
  'Properties',
] as const

const bar = (page: Page) => page.locator('.ed-statusbar')

test('wide: every cluster control sits on the bar, and no kebab renders', async ({ page }) => {
  await newProject(page)
  for (const name of CLUSTER) {
    await expect(bar(page).getByRole('button', { name, exact: true })).toBeVisible()
  }
  await expect(bar(page).getByRole('button', { name: 'More actions' })).toHaveCount(0)
})

test('narrow: at the narrowest desktop width the twelve fit — nothing clips, no kebab', async ({
  page,
}) => {
  await newProject(page)
  await expect(bar(page).getByRole('button', { name: 'Properties' })).toBeVisible()

  await page.setViewportSize({ width: 840, height: 720 })
  // The merged, fully icon-only cluster (row 54) fits the narrowest width at which
  // this bar exists — the thirteen-toggle bar needed the kebab at 601 (the head
  // comment's story), the twelve-toggle bar fits even there, so the kebab has nothing
  // to hold: every control sits on the bar itself.
  for (const name of CLUSTER) {
    await expect(bar(page).getByRole('button', { name, exact: true })).toBeVisible()
  }
  await expect(bar(page).getByRole('button', { name: 'More actions' })).toHaveCount(0)
  // And "fits" is measured, not assumed: nothing pokes past the window's edge.
  const clipped = await bar(page)
    .locator('button')
    .evaluateAll((els) =>
      els
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5)
        .map((el) => el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''),
    )
  expect(clipped).toEqual([])
})

test('the length leads, in the format’s own unit, before the reading clock (ADR 0247)', async ({ page }) => {
  // The phone design's Part 2, decision 3: every surface's first figure is the format's own
  // length, the desk's status bar included. A video script's is its run time.
  await newProject(page)
  const length = bar(page).locator('.ed-statusbar-length')
  await expect(length).toHaveText(/^\d+ min run · [\d,]+ words?$/)
  const order = await bar(page).evaluate((footer) =>
    [...footer.querySelectorAll('.ed-statusbar-length, .ed-statusbar-clocks')].map((item) =>
      item.classList.contains('ed-statusbar-length') ? 'length' : 'clock',
    ),
  )
  expect(order).toEqual(['length', 'clock'])
})
