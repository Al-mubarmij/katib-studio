/** THE PROFILE ON A PHONE (C10-9b, ADR 0258; drawing 05). The desk's half is `profile.spec.ts`. */
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { BIOS, PROFILE, PROJECT, writeLaunch } from './launchSeed'
import { openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, longPress, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })
const act = (page: Page, name: string) => page.getByRole('menuitem', { name }).first().tap()

for (const language of ['en', 'ar'] as const) {
  test(`${language}: a bio from the 14th, written and dated on the phone, and its day`, async ({ page }) => {
    await writeLaunch(page, language, [PROFILE])
    await openProjectByTouch(page, PROJECT[language])
    await toProjectScreen(page)
    await openProjectRow(page, 'Profile')
    const writing = page.locator('.ProseMirror').first()
    await writing.locator('[data-section-id="profile-0"] p').first().tap()
    await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
    await act(page, 'New bio')
    await act(page, 'Instagram')
    await expect(writing.locator('[data-section-id] h2').nth(1)).toHaveText('Instagram')
    // The caret stands in the new one, with nothing pressed.
    await expect.poll(() => writing.evaluate(() => getSelection()?.anchorNode?.parentElement?.closest('[data-section-id]')?.previousElementSibling?.getAttribute('data-section-id') ?? null)).toBe('profile-0')
    await page.keyboard.insertText(BIOS.opened.split('\n')[1]!)
    await openDocumentMore(page)
    await act(page, 'Properties')
    await page.getByLabel('From', { exact: true }).fill('2027-03-14')
    await expect(page.getByRole('dialog')).toContainText('characters left of 150')
    await expect(page.getByText('Pinned', { exact: true }).last()).toBeVisible()
    await expectNoSidewaysScroll(page, 'Properties')
    await shot(page, `${language}-profile-properties`, undefined, 'C10-9')
    await page.keyboard.press('Escape')
    await expect(writing).toBeVisible()
    await shot(page, `${language}-profile`, undefined, 'C10-9')
    await toProjectScreen(page)
    await openProjectRow(page, 'Calendar')
    await page.getByRole('button', { name: 'Next month' }).tap()
    await page.locator('.cal-dot-day[data-day="2027-03-14"]').tap()
    const bio = page.locator('[data-post="bio:2027-03-14"]')
    await expect(bio).toContainText('Instagram')
    await expect(bio).toContainText('TikTok')
    await expectInsideWindow(page)
    await shot(page, `${language}-calendar-bio`, undefined, 'C10-9')
    await longPress(page, bio)
    await expect(page.getByRole('menuitem', { name: 'Move to…' })).toBeVisible()
    await act(page, 'Open')
    await expect(writing).toContainText('الرياض، حي الملقا. اطلب من الرابط.')
  })
}
