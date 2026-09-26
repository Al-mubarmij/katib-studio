/**
 * The formatting toolbar's five selection actions as ICON buttons, and the kebab as
 * the responsive-collapse target only (ADR 0136 + its addendum; owner register row
 * 30; grounding §G12). This file owns the GEOMETRY half of the contract — the half
 * jsdom structurally cannot see (no layout engine, no ResizeObserver; HANDOFF
 * constraint 7, blindness 6): WHEN the bar's own width forces trailing actions into
 * the kebab, and that they come back when room returns. The mechanism itself (the
 * measure loop, the menu contract, greyed reasons) is pinned in
 * `FormattingToolbar.test.tsx` against a driven observer.
 *
 * Two widths, as the grounding requires: wide (the suite's 1280 default) where all
 * five wear their own buttons and no kebab renders, and narrow (500px) where the
 * trailing actions tuck away in declaration order, keeping their accessible names
 * and greyed-with-reason states inside the menu. Why 500: the bar's full content
 * measures ~522px (measured in Chromium, 2026-08-27), so a window of 600 or more always
 * fits the whole bar today, and the width that actually squeezes it is a phone's, under
 * 600, where the same toolbar still renders until PH-2 gives the phone the bar above
 * the keyboard (ADR 0247). There the menu is the phone's: a greyed row carries its
 * reason as its second line, not in a tooltip. The collapse also serves any future
 * squeeze of the bar's own pane (a beside-split, a wider action set) — width is width,
 * wherever it comes from.
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

const FIVE = [
  'Add on-screen text',
  'Add quote card',
  'Add to shot list',
  'Keep as-is (do not translate)',
  'Add pronunciation guide',
] as const

const bar = (page: Page) => page.getByRole('toolbar', { name: 'Formatting' })

test('wide: the five actions are icon buttons on the bar, and no kebab renders', async ({ page }) => {
  await newProject(page)
  for (const name of FIVE) {
    await expect(bar(page).getByRole('button', { name, exact: true })).toBeVisible()
  }
  await expect(bar(page).getByRole('button', { name: 'More actions' })).toHaveCount(0)
})

test('the buttons carry the registry\'s own greyed-with-reason state, and arm on a selection', async ({
  page,
}) => {
  await newProject(page)
  const quote = bar(page).getByRole('button', { name: 'Add quote card', exact: true })
  // A fresh project has no selection: greyed, with the registry's own sentence.
  await expect(quote).toHaveAttribute('aria-disabled', 'true')
  // The reason now lives in the studio's own tooltip (ADR 0142), so it is read the way
  // a person reads it: hover, and wait out the delay.
  await quote.hover()
  await expect(page.locator('.w-tooltip')).toHaveText(
    'Select the line of script this belongs to first.',
    { timeout: 2_000 },
  )
  // Select some words: the same button arms, and its tooltip returns to its name.
  await typeInCanvas(page, 'Hello brave world')
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('Shift+ArrowLeft')
  await expect(quote).not.toHaveAttribute('aria-disabled', 'true')
})

test('narrow: trailing actions collapse into the kebab, names and reasons intact — and return', async ({
  page,
}) => {
  await newProject(page)
  await expect(bar(page).getByRole('button', { name: FIVE[4], exact: true })).toBeVisible()

  await page.setViewportSize({ width: 500, height: 720 })
  const more = bar(page).getByRole('button', { name: 'More actions' })
  await expect(more).toBeVisible()
  // Priority order = declaration order: the LAST action is the first to tuck away.
  await expect(bar(page).getByRole('button', { name: FIVE[4], exact: true })).toHaveCount(0)

  await more.click()
  const menu = page.getByRole('menu', { name: 'More actions' })
  await expect(menu).toBeVisible()
  const collapsedRow = menu.getByRole('menuitem', { name: FIVE[4], exact: true })
  await expect(collapsedRow).toBeVisible()
  // The collapsed row keeps the registry's greyed state and its reason (no selection),
  // shown under a phone's width as the row's second line and read as its description.
  await expect(collapsedRow).toHaveAttribute('aria-disabled', 'true')
  const reason = 'Select the word at its first mention in the script first.'
  await expect(collapsedRow.locator('.ed-menu-reason')).toHaveText(reason)
  await expect(collapsedRow).toHaveAccessibleDescription(reason)
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)

  // Room comes back: the buttons return and the kebab leaves.
  await page.setViewportSize({ width: 1280, height: 720 })
  for (const name of FIVE) {
    await expect(bar(page).getByRole('button', { name, exact: true })).toBeVisible()
  }
  await expect(bar(page).getByRole('button', { name: 'More actions' })).toHaveCount(0)
})
