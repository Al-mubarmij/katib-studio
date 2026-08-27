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
 * default, where all thirteen cluster toggles wear their own buttons and no kebab
 * renders. Narrow is 601: the bar's rigid content measures ~633px (Chromium/WebKit,
 * 2026-08-27 probe — the readouts shrink first, the `flex: none` cluster never
 * yields), and the mobile shell replaces the whole bar at 600 and below
 * (`editor.css`, the 37.5rem block), so 601 is the narrowest width at which this bar
 * exists at all — and before the fix it clipped there: Properties sat entirely
 * outside the viewport (right edge 633 > 601) with no way to reach it. That red run
 * is recorded in the ADR addendum, per the rule that a test that has never failed
 * proves nothing (`recoveryBanner.spec.ts` set the shape).
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'

/** The trailing cluster, in its pinned on-bar order (ADR 0137 §4). */
const CLUSTER = [
  'Focus',
  'Skim',
  'Shorts',
  'Coverage',
  'Teleprompter',
  'Preview',
  'Brief',
  'Packaging',
  'Deliverables',
  'Materials',
  'Shelf',
  'Findings',
  'Properties',
] as const

const bar = (page: Page) => page.locator('.ed-statusbar')

/** Every control on the bar, by the name a writer would hear (label or text). */
const namesOnBar = (page: Page) =>
  bar(page)
    .locator('.ed-statusbar-toggle')
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''),
    )

test('wide: every cluster control sits on the bar, and no kebab renders', async ({ page }) => {
  await newProject(page)
  for (const name of CLUSTER) {
    await expect(bar(page).getByRole('button', { name, exact: true })).toBeVisible()
  }
  await expect(bar(page).getByRole('button', { name: 'More actions' })).toHaveCount(0)
})

test('narrow: the bar overflows into the kebab — every control reachable, none greyed by the current view', async ({
  page,
}) => {
  await newProject(page)
  await expect(bar(page).getByRole('button', { name: 'Properties' })).toBeVisible()

  await page.setViewportSize({ width: 601, height: 720 })
  const more = bar(page).getByRole('button', { name: 'More actions' })
  await expect(more).toBeVisible()
  // Priority order: the trailing panel toggles tuck away first — Properties leads.
  await expect(bar(page).getByRole('button', { name: 'Properties' })).toHaveCount(0)
  // Nothing left on the bar pokes past the viewport — the clip is really gone, not
  // merely joined by a kebab.
  const clipped = await bar(page)
    .locator('button')
    .evaluateAll((els) =>
      els
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5)
        .map((el) => el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''),
    )
  expect(clipped).toEqual([])

  await more.click()
  const menu = bar(page).getByRole('menu', { name: 'More actions' })
  await expect(menu).toBeVisible()
  // The bar and the menu together still offer every cluster control, once each.
  const rowNames = await menu
    .getByRole('menuitemcheckbox')
    .evaluateAll((els) => els.map((el) => el.querySelector('.ed-menu-label')?.textContent ?? ''))
  const barNames = await namesOnBar(page)
  for (const name of CLUSTER) {
    const seen = rowNames.filter((n) => n === name).length + barNames.filter((n) => n === name).length
    expect(seen, `${name} is on the bar or in the kebab, once`).toBe(1)
  }
  // The never-grey-by-current-view contract (ADR 0137) holds inside the kebab too:
  // the only grey this cluster may carry is the per-project-TYPE one, and this
  // project declares all three views — so no row is greyed.
  for (const el of await menu.getByRole('menuitemcheckbox').all()) {
    await expect(el).not.toHaveAttribute('aria-disabled', 'true')
  }
  // A collapsed toggle keeps its state: Properties is open on a fresh project.
  await expect(menu.getByRole('menuitemcheckbox', { name: 'Properties' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  // And it still RUNS: the collapsed Findings row raises the shelf on Findings.
  await menu.getByRole('menuitemcheckbox', { name: 'Findings' }).click()
  await expect(menu).toHaveCount(0)
  await expect(page.getByRole('tab', { name: 'Findings' })).toBeVisible()

  // Room comes back: the buttons return and the kebab leaves.
  await page.setViewportSize({ width: 1280, height: 720 })
  for (const name of CLUSTER) {
    await expect(bar(page).getByRole('button', { name, exact: true })).toBeVisible()
  }
  await expect(bar(page).getByRole('button', { name: 'More actions' })).toHaveCount(0)
})
