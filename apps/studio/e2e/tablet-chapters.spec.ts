/**
 * CHAPTERS ON A TABLET (P-4a, ADR 0238): the desk's table by a finger, on its side and upright, with
 * its rows and buttons as large as a finger needs. The desk's walks are `chapters.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { chapterDocuments } from './chaptersSeed'
import { expectNoSidewaysScroll, expectRows, expectTargets, MIN_TARGET } from './phoneHelpers'
import { LANGUAGES, SHOW, writeShow } from './podcastSeed'
import { RUN } from './runOfShowSeed'
import { TABLET } from './tabletHelpers'

test.use({ viewport: TABLET.landscape11, serviceWorkers: 'block' })

const SHOTS = process.env.PODCAST_SHOTS
/** In a theme, once its colours have finished changing. */
async function inTheme(page: Page, theme: 'paper' | 'ink'): Promise<void> {
  await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), theme)
  await page.waitForFunction(() => !document.getAnimations().some((each) => each instanceof CSSTransition && each.playState === 'running'))
}
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const table = (page: Page) => page.getByRole('grid', { name: 'Chapters' })
const timeOf = (page: Page, title: string) => table(page).locator('tbody tr').filter({ hasText: title }).locator('.ch-typed')

for (const language of LANGUAGES)
  test(`${language}: a time typed and a chapter added, by a finger`, async ({ page }) => {
    const w = RUN[language]
    page.setDefaultTimeout(10_000)
    await writeShow(page, language, () => chapterDocuments(language))
    await page.getByText(SHOW[language].show, { exact: true }).first().tap()
    await expect(page.getByRole('treeitem').first()).toBeVisible({ timeout: 30_000 })
    if (!(await treeRow(page, w.episode).isVisible())) await treeRow(page, 'Episodes').locator('.pt-twisty-hit').tap()
    await treeRow(page, w.episode).tap()
    await expect(page.locator('.ProseMirror .pc-section .pc-heading-text').first()).toBeVisible()
    if ((await treeRow(page, 'Chapters').count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').tap()
    await treeRow(page, 'Chapters').tap()
    await expect(table(page)).toBeVisible()
    await expectRows(table(page).locator('tbody tr'), MIN_TARGET)
    await expectTargets(page.locator('.ch-head'))
    await expectNoSidewaysScroll(page, 'the chapters', '.pt-note, .pt-label')
    await timeOf(page, w.parts[1]).tap()
    await page.keyboard.type('1:12')
    await page.keyboard.press('Enter')
    await expect(timeOf(page, w.parts[1])).toHaveText('01:12')
    await expect(timeOf(page, w.parts[0])).toHaveText('00:00')
    await page.getByRole('button', { name: 'New chapter…' }).tap()
    const window = page.getByRole('dialog', { name: 'New chapter' })
    const flour = language === 'ar' ? 'الدقيق يتضاعف سعره' : 'Flour doubles'
    await window.getByRole('textbox', { name: 'Title' }).fill(flour)
    await window.getByRole('textbox', { name: 'Time' }).fill('12:20')
    await expectTargets(window)
    await shot(page, `${language}-new-chapter`)
    await window.getByRole('button', { name: 'Add' }).tap()
    await expect(timeOf(page, flour)).toHaveText('12:20')
    await shot(page, `${language}-chapters`)
    // Upright, in the other theme.
    await inTheme(page, 'paper')
    await page.setViewportSize(TABLET.portrait11)
    await expect(table(page)).toBeVisible()
    await expectNoSidewaysScroll(page, 'the chapters, upright', '.pt-note, .pt-label')
    await shot(page, `${language}-chapters-upright-paper`)
    const { violations } = await new AxeBuilder({ page }).include('.ch-view').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
  })
