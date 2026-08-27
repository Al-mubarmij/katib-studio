/**
 * The status bar as the view rail (ADR 0137) — the real-browser half of the split:
 * jsdom asserts the invariant calls (`ViewRail.integration.test.tsx`); where a press
 * actually LANDS is layout, which only a real engine can show (HANDOFF constraint 7,
 * blindness 6). One flow: a view button goes there from the script, view-to-view is
 * one press, and a lens press from a project view returns to the script WITH the lens
 * applied — never a dead greyed control (the retired F5 state).
 */
import { expect, test } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

test('the bottom bar goes there from anywhere: views land, and a lens press returns with the lens on', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'A real line for the view rail to land on.')

  const rail = page.locator('.ed-statusbar')

  // Brief, from the script — the bar's own button, not the tree.
  await rail.getByRole('button', { name: 'Brief', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Brief', level: 1 })).toBeVisible()
  await expect(page.locator('.ProseMirror').first()).toBeHidden()

  // View to view directly — no going home first, nothing greyed in between.
  await rail.getByRole('button', { name: 'Deliverables', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Brief', level: 1 })).toBeHidden()
  await expect(page.locator('.dl-head__title').first()).toBeVisible()

  // The go-there lens press: ONE click on Teleprompter while Deliverables shows
  // returns to the script and applies the lens.
  await rail.getByRole('button', { name: 'Teleprompter', exact: true }).click()
  await expect(page.locator('.tp-lens')).toBeVisible()
  await expect(page.locator('.dl-head__title')).toBeHidden()

  // And on the script it is still the plain toggle: a second press puts the lens away.
  await rail.getByRole('button', { name: 'Teleprompter', exact: true }).click()
  await expect(page.locator('.tp-lens')).toBeHidden()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
})
