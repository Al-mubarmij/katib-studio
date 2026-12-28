/**
 * Full-page axe scans in a REAL browser — the half jsdom cannot do: computed contrast,
 * real layout, the full document. Tag set and failure format transcribed from this
 * repo's own shipped precedent, app/e2e/wp0-a11y.spec.ts (ADR 0123 addendum records the
 * tag decision: WCAG tags only; the best-practice family was triaged once by the
 * verification pass rather than gated forever).
 */
import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { newProject } from './helpers'
import { openLibrary } from './library'

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectClean(page: Page, label: string, disable: string[] = []) {
  let builder = new AxeBuilder({ page }).withTags(AXE_TAGS)
  if (disable.length) builder = builder.disableRules(disable)
  const results = await builder.analyze()
  if (results.violations.length) {
    // A readable failure beats a stack trace: name the rule, the impact and the node.
    const summary = results.violations
      .map(
        (v) =>
          `${v.impact ?? '?'} · ${v.id}: ${v.help}\n    ${v.nodes.map((n) => n.target.join(' ')).join('\n    ')}`,
      )
      .join('\n\n')
    throw new Error(`axe found ${results.violations.length} violation(s) on ${label}:\n\n${summary}`)
  }
  expect(results.violations).toEqual([])
}

test('library front door is axe-clean', async ({ page }) => {
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'New project' })).toBeVisible()
  await expectClean(page, 'library')
})

test('the New project window is axe-clean', async ({ page }) => {
  await openLibrary(page)
  await page.getByRole('button', { name: 'New project' }).click()
  await expect(page.getByRole('dialog', { name: 'New project' })).toBeVisible()
  await expectClean(page, 'the New project window')
})

test('editor with an open project is axe-clean', async ({ page }) => {
  await newProject(page)
  await expectClean(page, 'editor')
})

test('open File menu is axe-clean (scrollable-region-focusable excepted)', async ({ page }) => {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File' }).click()
  await expect(page.getByRole('menu', { name: 'File' })).toBeVisible()
  // scrollable-region-focusable false-positives on APG roving-tabindex menus: the rule
  // checks for TABBABLE content, and menu rows are deliberately tabindex="-1" with
  // arrow-key focus + scrollIntoView (ADR 0096). Open upstream: dequelabs/axe-core#4914
  // (this exact repro) and #4830 (the maintainers' own needs-review intent). Recorded
  // in ADR 0123's addendum; revisit when axe ships the change.
  await expectClean(page, 'File menu', ['scrollable-region-focusable'])
})

test('command palette is axe-clean, results and empty states both', async ({ page }) => {
  await newProject(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('.cmdk-input')).toBeVisible()
  await expectClean(page, 'palette with results')
  await page.keyboard.type('zzzz-no-such-command')
  await expectClean(page, 'palette empty state')
  await page.keyboard.press('Escape')
})

test('Preferences window is axe-clean', async ({ page }) => {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Preferences/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expectClean(page, 'Preferences')
  await page.keyboard.press('Escape')
})

test('Hand off surface is axe-clean', async ({ page }) => {
  await newProject(page)
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
  await expectClean(page, 'Hand off')
})

// The two lens scans are separate tests on purpose: the palette's command list is
// CONTEXTUAL (a lens already open changes which rows exist), so each starts clean.
test('Preview lens is axe-clean (deferred here by unit 1)', async ({ page }) => {
  await newProject(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('.cmdk-input')).toBeVisible()
  await page.keyboard.type('Preview')
  await page.getByRole('option', { name: 'Preview', exact: true }).click()
  await expect(page.locator('.pv-stage, [class*="pv-"]').first()).toBeVisible()
  await expectClean(page, 'Preview lens')
})

test('Teleprompter lens is axe-clean (deferred here by unit 1)', async ({ page }) => {
  await newProject(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('.cmdk-input')).toBeVisible()
  await page.keyboard.type('Teleprompter')
  // Two palette rows match ("Teleprompter script (.txt)" first); pick the lens row.
  await page.getByRole('option', { name: 'Teleprompter', exact: true }).click()
  await expect(page.locator('[class*="tp-"], [class*="prompter"]').first()).toBeVisible()
  await expectClean(page, 'Teleprompter lens')
})

test('dark scheme editor is axe-clean (real computed contrast)', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await newProject(page)
  await expectClean(page, 'editor (dark)')
})
