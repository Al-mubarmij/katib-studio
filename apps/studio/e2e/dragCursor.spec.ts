/**
 * Drag-cursor affordance at REST (ADR 0146; owner register row 44, craft F5). This
 * file makes only the claim a real browser can actually stand behind: BEFORE any drag
 * starts, a reorderable tree row wears `cursor: grab`, and a row that only opens a
 * view keeps its click affordance (`pointer`). The ACTIVE-drag `grabbing` cursor is
 * deliberately NOT asserted here as a computed-style fact: browsers largely ignore a
 * CSS cursor override during a native HTML5 drag (Firefox/Safari/Edge reliably,
 * Chrome inconsistently — `research/interaction-craft-and-polish.md`, F5 extension),
 * so a passing mid-drag assertion in this harness could show something different on a
 * real screen — the trap HANDOFF constraint 7 warns about. The `grabbing` rules'
 * existence is pinned at the stylesheet level instead (`src/app/pressStates.test.ts`),
 * per the grounding spec (`reference/continuation-grounding-2026-08-27.md` §Q1e).
 */
import { test, expect } from '@playwright/test'
import { newProject } from './helpers'

test('a reorderable tree row shows grab at rest; a plain row keeps pointer', async ({
  page,
}) => {
  await newProject(page)
  const tree = page.getByRole('tree', { name: 'Project' })
  await expect(tree).toBeVisible()

  // A fresh project can open with no sections at all; the canvas's own "Add section"
  // control makes one, and the outline (expanded by default for the open document)
  // shows it as a reorderable row.
  if ((await tree.locator('[draggable="true"]').count()) === 0) {
    await page.getByRole('button', { name: 'Add section' }).click()
  }
  const draggable = tree.locator('[role="treeitem"][draggable="true"]').first()
  await expect(draggable).toBeVisible()
  expect(await draggable.evaluate((el) => getComputedStyle(el).cursor)).toBe('grab')

  // The grab cursor is scoped to rows that can actually be picked up — every other
  // row keeps the tree's own click affordance, so the two facts stay distinguishable.
  const plain = tree.locator('[role="treeitem"][draggable="false"]').first()
  await expect(plain).toBeVisible()
  expect(await plain.evaluate((el) => getComputedStyle(el).cursor)).toBe('pointer')
})
