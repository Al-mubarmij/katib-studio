/**
 * THE PROFILE, at the desk (C10-9b, ADR 0258; drawings 04 and 06), on job 27 of the launch: a bio for each
 * account against its limit, another from the 14th, the pinned posts in their order, and the day it changes
 * in the Calendar and on the sheet somebody posts from. A phone's checks are `phone-profile.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { copied, holdClipboard } from './captionSeed'
import { BIOS, openLaunch, PROFILE, treeRow } from './launchSeed'
import { makeLink, newPages, OPENING, openSending, reader, sending } from './postingSheetHelpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const picture = (page: Page, name: string, themes?: string[]) => shot(page, name, themes, 'C10-9')
const violations = async (page: Page, over: string) =>
  (await new AxeBuilder({ page }).include(over).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const row = (page: Page, label: string) => page.locator('.ed-insp-row').filter({ has: page.locator('.ed-insp-key', { hasText: new RegExp(`^${label}$`) }) })
const bios = (page: Page) => page.locator('.cal-card--do')

for (const language of ['en', 'ar'] as const) {
  const march = language === 'ar' ? '14 مارس' : 'Mar 14'

  test(`${language}: a bio from the 14th, its count, its pins, and the day in the Calendar`, async ({ page }) => {
    await holdClipboard(page)
    await openLaunch(page, language, [PROFILE])
    await treeRow(page, 'Profile').click()
    const writing = page.locator('.ProseMirror')
    await writing.locator('[data-section-id="profile-0"] p').first().click()
    await expect(row(page, 'Length').first()).toContainText('characters left of 150')
    // The account as it looks, with what is pinned to it, in the order it goes out.
    const pane = page.getByRole('complementary', { name: 'Instagram profile' })
    await expect(pane.locator('.profile__bio')).toHaveText(BIOS.now)
    const pinned = language === 'ar' ? ['من نحن', 'كيف تعمل', 'كم تكلف'] : ['من نحن', 'How it works', 'What it costs']
    await expect(pane.locator('.profile__pinned li')).toHaveText(pinned)
    await expect(page.locator('.bio-pinned li')).toHaveCount(3)

    // Another wording for the same account, from the day the café opens.
    await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
    await page.getByRole('menuitem', { name: 'New bio' }).click()
    await page.getByRole('menuitem', { name: 'Instagram', exact: true }).click()
    const second = writing.locator('[data-section-id]').nth(1)
    await expect(second.locator('h2')).toHaveText('Instagram')
    await page.keyboard.insertText(BIOS.opened.split('\n')[0]!)
    await page.keyboard.press('Shift+Enter')
    await page.keyboard.insertText(BIOS.opened.split('\n')[1]!)
    await page.getByLabel('From', { exact: true }).fill('2027-03-14')
    await expect(writing.locator('.pc-heading-note')).toHaveText([`from ${march}`, `from ${march}`, `from ${march}`])
    await page.getByRole('button', { name: 'Copy bio' }).click()
    expect(await copied(page)).toBe(BIOS.opened)
    await expect(pane.locator('.profile__bio')).toHaveText(BIOS.opened)
    await second.locator('h2').scrollIntoViewIfNeeded()
    await picture(page, `${language}-profile`)
    expect(await violations(page, '.mr-pane')).toEqual([])
    expect(await violations(page, '.ed-insp')).toEqual([])

    // The day stands in the Calendar, one thing to do for three accounts, and moves there.
    if (!(await treeRow(page, 'Calendar').isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
    await treeRow(page, 'Calendar').click()
    await page.getByRole('button', { name: 'Next month' }).click()
    await expect(bios(page)).toHaveCount(1)
    await expect(bios(page)).toHaveText(/^New bioInstagram · X · TikTok$/)
    await bios(page).click()
    await expect(page.getByRole('region', { name: 'New bio' })).toBeVisible()
    await picture(page, `${language}-calendar-bio`)
    expect(await violations(page, '.cal-stage')).toEqual([])
    const to = page.locator('[data-day="2027-03-17"]')
    await bios(page).dragTo(to)
    await expect(to.locator('.cal-card--do')).toHaveCount(1)
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect(page.locator('[data-day="2027-03-14"] .cal-card--do')).toHaveCount(1)
    // By the keyboard: from the day to it, a day on, and in.
    await page.locator('[data-day="2027-03-14"]').focus()
    await page.keyboard.press('ArrowDown')
    await expect(bios(page)).toBeFocused()
    await page.keyboard.press(language === 'ar' ? 'Alt+ArrowLeft' : 'Alt+ArrowRight')
    await expect(page.locator('[data-day="2027-03-15"] .cal-card--do')).toBeFocused()
    await page.keyboard.press(language === 'ar' ? 'Alt+ArrowRight' : 'Alt+ArrowLeft')
    await expect(page.locator('[data-day="2027-03-14"] .cal-card--do')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(writing).toContainText('الرياض، حي الملقا. اطلب من الرابط.')
  })

  test(`${language}: whoever posts puts the new bios on the accounts, and says so once`, async ({ page, browser, baseURL }) => {
    test.setTimeout(90_000)
    const pages = newPages(baseURL)
    await page.context().clock.install({ time: OPENING })
    await pages.attach(page.context())
    await holdClipboard(page)
    await openLaunch(page, language, [PROFILE])
    await treeRow(page, 'Calendar').click()
    const url = await makeLink(page, language)
    await expect(sending(page).locator('.share-check').filter({ hasText: 'TikTok' })).toContainText('new bio')
    const { page: reem } = await reader(browser, pages, url, language)
    // In the language the posts are written in.
    const done = 'تم'
    await expect(reem.locator('.days section[data-day="2027-03-14"] li').first()).toContainText('نبذة جديدة')
    await reem.waitForTimeout(300)
    await reem.screenshot({ path: new URL(`../e2e-shots/C10-9/${language}-sheet-bios.png`, import.meta.url).pathname })
    await reem.locator('.days a').filter({ hasText: 'نبذة جديدة' }).first().click()
    const open = reem.locator('article:not([hidden])')
    await open.getByRole('button', { name: 'نسخ', exact: true }).click()
    expect(await copied(reem)).toBe('محمصة قهوة في الرياض، حي الملقا.')
    await open.getByRole('button', { name: done, exact: true }).click()
    await expect(open.locator('.said')).toContainText(done)
    await reem.screenshot({ path: new URL(`../e2e-shots/C10-9/${language}-sheet-bio-done.png`, import.meta.url).pathname })
    // The writer hears of it once, and what is done stays done when the sheet is sent again.
    await page.keyboard.press('Escape')
    await openSending(page)
    await expect(page.locator('.notice, .w-notice, [role=status]').filter({ hasText: 'bio is done' }).first()).toBeVisible()
    await sending(page).getByRole('button', { name: 'Update', exact: true }).first().click()
    await reem.reload()
    await expect(open.locator('.said')).toContainText(done)
    await reem.context().close()
  })
}
