/**
 * THE TABLET'S CHECKS, their shared parts (ADR 0247 point 8; the tablet design,
 * `reference/tablet-design-2026-10-09/tablet-design.md`, Part 10).
 *
 * The sizes are the spec's: an 11-inch iPad on its side and upright, an iPad mini upright, a
 * 13-inch on its side, and its Split View halves. Each check sets its own window.
 */
import { mkdirSync } from 'node:fs'
import { expect, type Locator, type Page } from '@playwright/test'
import { CONTENT, boxOf, newProjectByTouch, openStudio } from './phoneHelpers'

export const TABLET = {
  landscape11: { width: 1194, height: 834 },
  portrait11: { width: 834, height: 1194 },
  miniPortrait: { width: 744, height: 1133 },
  landscape13: { width: 1366, height: 1024 },
  halfOf13: { width: 678, height: 1024 },
  twoThirdsOf13: { width: 981, height: 1024 },
} as const
export type TabletSize = keyof typeof TABLET
export const TABLET_NAMES = Object.keys(TABLET) as TabletSize[]

/** A third of an 11-inch screen in Split View: a phone, whatever the device. */
export const THIRD_OF_11 = { width: 375, height: 834 }

/** The Inspector docks from here at the default widths, and Redo has its own button
 *  (the design's Parts 3.2 and 4.1). */
export const INSPECTOR_DOCKS_FROM = 707
/** The sidebar and the Inspector both dock from here at the default widths. */
export const BOTH_DOCK_FROM = 939

const SHOTS = new URL('../e2e-shots/tablet/', import.meta.url)

/** A picture of the window, to put beside its mock (ADR 0246); never committed. */
export async function shoot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  const engine = page.context().browser()?.browserType().name() ?? 'browser'
  await page.screenshot({ path: new URL(`${engine}-${name}.png`, SHOTS).pathname })
}

export const topBar = (page: Page): Locator => page.locator('.phone-bar--editor:visible').first()
export const tree = (page: Page): Locator => page.getByRole('tree', { name: 'Project' })
export const writing = (page: Page): Locator => page.locator('.ProseMirror').first()
export const sidebarHead = (page: Page): Locator => page.locator('.tablet-sidebar-head')
/** The sidebar, docked or over the page (`NavigatorDock.tsx`). */
export const sidebar = (page: Page): Locator => page.locator('aside#ed-navigator')
/** The dim over the page while the sidebar is over it. */
export const sidebarDim = (page: Page): Locator => page.locator('.ed-nav-scrim')
/** The Inspector docked at the trailing edge. */
export const dockedInspector = (page: Page): Locator => page.locator('aside.ed-dock--right')
/** The bar's sidebar button, whichever name it has now. */
export const sidebarButton = (page: Page): Locator => topBar(page).getByRole('button', { name: /^(Show|Hide) navigator$/ })

/** A new project, open on its script, with a line of the language's words in it. */
export async function openProject(page: Page, language: 'en' | 'ar' = 'en'): Promise<void> {
  await openStudio(page)
  if (language === 'ar') {
    // From 600 the window's Language is a pop-up at its foot (`NewProjectWindow.tsx`).
    await page.getByRole('button', { name: 'New project' }).tap()
    const window = page.getByRole('dialog', { name: 'New project' })
    await window.locator('label.np-choice').filter({ hasText: /^YouTube video$/ }).tap()
    await window.locator('.np-language__select').selectOption({ label: 'Arabic' })
    await window.getByRole('button', { name: 'Create' }).tap()
  } else {
    await newProjectByTouch(page)
  }
  await expect(topBar(page)).toBeVisible({ timeout: 20_000 })
  await writing(page).tap()
  await page.keyboard.type(CONTENT[language].text)
  await expect(writing(page)).toContainText(CONTENT[language].text)
}

/** A menu's rows' words, top level only. */
export async function rowsOf(menu: Locator): Promise<string[]> {
  await expect(menu).toBeVisible()
  return (await menu.getByRole('menuitem').allInnerTexts()).map((word) => word.trim().split('\n')[0] ?? '')
}

/** The controls of the bar, by name, in the order they stand from the leading edge. */
export async function barOrder(page: Page, names: readonly string[]): Promise<void> {
  let edge = -1
  for (const name of names) {
    const control = topBar(page).getByRole('button', { name, exact: true })
    await expect(control, name).toBeVisible()
    const box = await boxOf(control)
    expect(box.x, `${name} stands after the control before it`).toBeGreaterThanOrEqual(edge - 0.5)
    edge = box.x + box.width
  }
}
