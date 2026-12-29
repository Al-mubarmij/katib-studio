/**
 * FOLDERS AND TWO LANGUAGES ON A TABLET (ADR 0259 point 12; jobs 15 and 37), on its side and upright: a page put
 * in a folder from a held row, the tree narrowed, and the two pages side by side, each pressed to be written in.
 */
import { expect, test, type Page } from '@playwright/test'
import { sideOf } from './gigSeed'
import { PROJECT, treeRow, writeLaunch } from './launchSeed'
import { expectNoSidewaysScroll, longPress, TABLET_SIZES } from './phoneHelpers'
import { shot } from './shots'
import { more, NAMES, TIED } from './twoLanguagesSeed'

const tree = async (page: Page) => {
  if (!(await page.getByRole('tree', { name: 'Project' }).isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
  await expect(page.getByRole('tree', { name: 'Project' })).toBeVisible()
  await page.waitForTimeout(400)
}

for (const { width, height } of TABLET_SIZES.flatMap(({ width, height }) => [{ width: height, height: width }, { width, height }]))
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })
    for (const language of ['en', 'ar'] as const)
      test(`${language}: a page into a folder, and the two languages side by side`, async ({ page }) => {
        // Arabic on paper, English on ink.
        if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
        test.setTimeout(120_000)
        page.setDefaultTimeout(15_000)
        await writeLaunch(page, language, more(24), TIED)
        await page.locator('.project-card', { hasText: PROJECT[language] }).locator('.project-open').tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        await tree(page)
        await treeRow(page, NAMES.emails[0]).scrollIntoViewIfNeeded()
        await page.waitForTimeout(200)
        await longPress(page, treeRow(page, NAMES.emails[0]))
        await page.getByRole('menuitem', { name: 'Move to a folder…' }).tap()
        await page.getByRole('dialog', { name: 'Move to a folder' }).getByRole('button', { name: 'Move', exact: true }).tap()
        await page.getByRole('dialog', { name: 'New folder' }).getByRole('textbox', { name: 'Name' }).fill('Emails')
        await page.getByRole('dialog', { name: 'New folder' }).getByRole('button', { name: 'Create', exact: true }).tap()
        await tree(page)
        await expect(treeRow(page, 'Emails')).toHaveAttribute('aria-expanded', 'false')
        // Found in the closed folder.
        await page.getByRole('searchbox', { name: 'Filter documents' }).fill('welcome')
        await expect(treeRow(page, NAMES.emails[0])).toBeVisible()
        await expect(treeRow(page, NAMES.emails[1])).toHaveCount(0)
        await page.getByRole('searchbox', { name: 'Filter documents' }).fill('')
        await shot(page, `tablet-tree-${width}-${language}`)

        await treeRow(page, NAMES.arabic).getByRole('button', { name: 'English' }).tap()
        await expect(page.locator('.ProseMirror').first()).toContainText('89 riyals')
        await page.waitForTimeout(400)
        await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
        const beside = page.getByRole('menuitemcheckbox', { name: 'Side by side', exact: true })
        if (!(await beside.isVisible())) await page.getByRole('menuitem', { name: 'View', exact: true }).tap()
        await beside.tap()
        const other = page.locator('.tl-part')
        await expect(other.first()).toContainText('ما نحمّصها إلا')
        expect(await sideOf(other.first().getByText('ما نحمّصها إلا'))).toBe('right')
        await expectNoSidewaysScroll(page, 'two pages', '.pt-note, .pt-label')
        await shot(page, `tablet-beside-${width}-${language}`)
        // A press in the other one makes it the one that is typed in.
        await other.getByText('ما نحمّصها إلا').tap()
        await expect(page.locator('.ProseMirror').first()).toContainText('قهوة تليق بضيوف')
        await expect(page.locator('.ProseMirror')).toHaveCount(1)
        await page.waitForTimeout(300)
        await page.keyboard.insertText('حقًا ')
        await expect(page.locator('.ProseMirror').first()).toContainText('حقًا')
        await expect(other.first()).toContainText("hasn't been roasted")
      })
  })
