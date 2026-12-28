/**
 * THE PATH SEPARATOR SPEAKS — real-engine accessibility-tree proof (ADR 0147).
 *
 * ADR 0108 standardised the rendered menu-path separator to a spaced `>` and named
 * the deferred half: Google's accessible form, `<span aria-label="and then">></span>`,
 * so a screen reader does not read "Menu > Go To > Folders" as "Menu Go To Folders"
 * (Microsoft's own stated risk). The accessible NAME is what a screen reader speaks,
 * and jsdom does not compute names the way a real engine's accessibility tree does —
 * so the proof lives here, on all three engines.
 *
 * The first test is the positive control, kept permanently per this project's rule
 * that a test which cannot fail proves nothing: the SAME accessible-name assertion
 * must pass on a wrapped bracket and FAIL on a raw one in the same page. The other
 * tests then assert the shipped sites. Before the fix landed, the shipped-site tests
 * failed on all three engines (no wrapped span existed anywhere) — the red run is
 * recorded in ADR 0147.
 */
import { expect, test } from '@playwright/test'
import { newProject } from './helpers'
import { openLibrary } from './library'

test('the mechanism, with its control: aria-label names the wrapped bracket; a raw ">" fails the same assertion', async ({
  page,
}) => {
  await openLibrary(page)
  await page.evaluate(() => {
    const host = document.createElement('p')
    host.id = 'sep-control'
    host.innerHTML =
      'File <span id="sep-raw">&gt;</span> Export — File <span id="sep-wrapped" aria-label="and then">&gt;</span> Export'
    document.body.append(host)
  })
  await expect(page.locator('#sep-wrapped')).toHaveAccessibleName('and then')
  // The control: the exact same assertion must fail against the unwrapped bracket —
  // a mechanism that cannot tell the two apart would prove nothing about the sites.
  await expect(page.locator('#sep-raw')).not.toHaveAccessibleName('and then')
})

test('Help prose announces "and then" at each menu-path separator, visible text unchanged', async ({
  page,
}) => {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'Help' }).click()
  await page.getByRole('menuitem', { name: 'Studio help' }).click()
  const para = page.locator('.hw-para', { hasText: 'The shortest way in' })
  await expect(para).toBeVisible()
  // What the eye sees is exactly what ADR 0108 shipped — the wrap changes nothing visible.
  await expect(para).toContainText('New project > YouTube video > Create')
  // What the accessibility tree carries: one named separator per bracket.
  const separators = para.locator('span[aria-label]')
  await expect(separators).toHaveCount(2)
  for (const separator of await separators.all()) {
    await expect(separator).toHaveAccessibleName('and then')
    await expect(separator).toHaveText('>')
  }
})

// The command palette's group label is ADR 0147's one named in-app exclusion: it sits
// inside the `role="listbox"` composite, where a named generic span is an invalid
// child — measured as an axe `aria-required-children` CRITICAL violation on all three
// engines when it was tried. So the second shipped site asserted here is Preferences
// prose instead.
test('Preferences prose announces "and then" at its menu-path separator', async ({ page }) => {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Preferences/ }).click()
  await page.getByRole('tab', { name: 'Editor' }).click()
  const note = page.locator('.pw-note', { hasText: 'View > Editor width' })
  await expect(note).toBeVisible()
  const separator = note.locator('span[aria-label]')
  await expect(separator).toHaveCount(1)
  await expect(separator).toHaveAccessibleName('and then')
})
