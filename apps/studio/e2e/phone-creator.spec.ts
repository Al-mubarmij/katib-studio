/** A PAGE FOR A CREATOR, ON A PHONE (C10-9d, ADR 0258): a post given to her, her posts beside her page, and the
 *  page sent. The desk's half is `creator.spec.ts`. */
import { expect, test } from '@playwright/test'
import { shot } from './approveHelpers'
import { DANA, PROJECT, writeLaunch } from './launchSeed'
import { newPages } from './postingSheetHelpers'
import { documentBar, openDocumentMore } from './phoneDocument'
import { expectNoSidewaysScroll, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  test(`${language}: whose account a post goes out on, and the page sent`, async ({ page, baseURL }) => {
    const pages = newPages(baseURL)
    await pages.attach(page.context())
    await writeLaunch(page, language, DANA)
    await openProjectByTouch(page, PROJECT[language])
    await toProjectScreen(page)
    await openProjectRow(page, 'دانة')
    const writing = page.locator('.ProseMirror').first()
    await expect(writing).toContainText('DANA10')
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Properties' }).tap()
    const list = page.getByRole('button', { name: /أول كيس/ })
    await list.scrollIntoViewIfNeeded()
    await expectNoSidewaysScroll(page, 'Properties')
    await shot(page, `${language}-creator-properties`, undefined, 'C10-9')
    await list.tap()
    await expect(writing).toContainText('وصلني أول كيس')
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Properties' }).tap()
    const row = page.getByRole('button', { name: /^Creator/ })
    await expect(row).toContainText('دانة')
    await row.tap()
    await page.locator('label', { has: page.getByRole('radio', { name: 'None' }) }).tap()
    await expect(row).toContainText('None')
    await row.tap()
    await page.locator('label', { has: page.getByRole('radio', { name: 'دانة' }) }).tap()
    await expect(row).toContainText('دانة')
    await shot(page, `${language}-post-of-a-creator`, undefined, 'C10-9')
    await page.keyboard.press('Escape')
    await expect(documentBar(page)).toBeVisible()
    await toProjectScreen(page)
    await openProjectRow(page, 'دانة')
    await expect(writing).toContainText('DANA10')
    await shot(page, `${language}-creator`, undefined, 'C10-9')
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Send a page…' }).tap()
    const window = page.getByRole('dialog', { name: 'Send a page' })
    await expect(window.getByLabel('Page', { exact: true })).toHaveValue('creator')
    await window.getByLabel('For', { exact: true }).fill('Dana')
    await window.getByRole('button', { name: 'Create link' }).tap()
    await expect(window.getByRole('button', { name: 'Copy link' }).first()).toBeVisible()
    await shot(page, `${language}-creator-sending`, undefined, 'C10-9')
  })
}
