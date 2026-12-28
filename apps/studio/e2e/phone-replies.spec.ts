/** REPLIES ON A PHONE (C10-9c, ADR 0258): a reply written with who is called, and sent. The desk's half is
 *  `replies.spec.ts`. */
import { expect, test } from '@playwright/test'
import { shot } from './approveHelpers'
import { PROJECT, REPLIES, writeLaunch } from './launchSeed'
import { newPages } from './postingSheetHelpers'
import { documentBar, openDocumentMore } from './phoneDocument'
import { expectNoSidewaysScroll, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  test(`${language}: the notes of a reply, and the page sent`, async ({ page, baseURL }) => {
    const pages = newPages(baseURL)
    await pages.attach(page.context())
    await writeLaunch(page, language, [REPLIES])
    await openProjectByTouch(page, PROJECT[language])
    await toProjectScreen(page)
    await openProjectRow(page, 'الردود')
    const writing = page.locator('.ProseMirror').first()
    await writing.locator('[data-section-id="replies-1"] p').first().tap()
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Properties' }).tap()
    const notes = page.getByRole('textbox', { name: /^Notes for/ })
    await expect(notes).toHaveAttribute('placeholder', 'Who to call, and by when')
    await notes.fill('لينا، قبل المغرب')
    await expectNoSidewaysScroll(page, 'Properties')
    await shot(page, `${language}-replies-properties`, undefined, 'C10-9')
    await page.keyboard.press('Escape')
    await expect(documentBar(page)).toBeVisible()
    await shot(page, `${language}-replies`, undefined, 'C10-9')
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Send a page…' }).tap()
    const window = page.getByRole('dialog', { name: 'Send a page' })
    await expect(window.getByLabel('Page', { exact: true })).toHaveValue('replies')
    await window.getByLabel('For', { exact: true }).fill('Reem')
    await window.getByRole('button', { name: 'Create link' }).tap()
    await expect(window.getByRole('button', { name: 'Copy link' }).first()).toBeVisible()
    await shot(page, `${language}-replies-sending`, undefined, 'C10-9')
  })
}
