/**
 * SAME IDEA AND FEED, at the desk (C10-9a, ADR 0258; drawing 05), on job 16 of the launch: the posts that
 * carry one idea side by side, the pages that carry it by name, and the month as its feed. A phone's checks
 * are `phone-same-idea.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { IDEAS, openLaunch, treeRow } from './launchSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const picture = (page: Page, name: string, themes?: string[]) => shot(page, name, themes, 'C10-9')
const violations = async (page: Page, over: string) =>
  (await new AxeBuilder({ page }).include(over).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const view = (page: Page) => page.locator('.idea-stage')
const post = (page: Page, title: string) => page.locator('.post-whole').filter({ has: page.getByRole('button', { name: title, exact: true }) })

for (const language of ['en', 'ar'] as const) {
  const [first, second] = IDEAS[language]
  const bag = language === 'ar' ? 'الكيس الفارغ' : 'This bag is empty'

  test(`${language}: one idea on three platforms, side by side, and the pages that carry it`, async ({ page }) => {
    await openLaunch(page, language)
    // From the post itself, in its facts.
    await treeRow(page, 'Calendar').click()
    await page.locator('.cal-card', { hasText: bag }).click()
    await page.getByRole('button', { name: 'Same idea', exact: true }).click()
    await expect(view(page).getByRole('heading', { level: 1 })).toHaveText(`Same idea: ${first}`)
    await expect(view(page).locator('.idea-head__rest')).toContainText('5 posts')
    // In the order they go out, one with no day last.
    await expect(view(page).locator('.post-whole__press')).toHaveText(['ننتظر طلبك', language === 'ar' ? 'أربع ثوانٍ صامتة' : 'Four silent seconds', bag, 'ليش قهوتك طعمها قديم؟', language === 'ar' ? 'وجبة الفريق' : 'Staff meal'])
    await expect(view(page).locator('.idea-page')).toHaveCount(2)
    // Whole: both wordings of the caption, and no fold.
    await expect(post(page, bag)).toContainText('at your door in Riyadh on Sunday.')
    await expect(view(page).getByRole('button', { name: 'more' })).toHaveCount(0)
    // Three stand at once.
    const [left, port] = [await view(page).locator('.idea-post').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().width)), (await view(page).boundingBox())!.width]
    expect(Math.round(port / left[0]!)).toBe(3)
    // A carousel turns its slides here.
    await post(page, 'ليش قهوتك طعمها قديم؟').getByRole('button', { name: 'Slide 3' }).click()
    await expect(post(page, 'ليش قهوتك طعمها قديم؟').locator('.feed-slide__place')).toHaveText('3/3')
    await view(page).locator('.idea-posts').evaluate((list) => (list.scrollLeft = 0))
    await picture(page, `${language}-same-idea`)
    expect(await violations(page, '.idea-stage')).toEqual([])

    // Another idea, from the menu of its name.
    await view(page).getByRole('button', { name: 'Idea', exact: true }).click()
    await page.getByRole('menuitemcheckbox', { name: second }).or(page.getByRole('menuitemradio', { name: second })).or(page.getByRole('menuitem', { name: second })).first().click()
    await expect(view(page).locator('.idea-head__rest')).toContainText('2 posts')
    await view(page).getByRole('button', { name: 'Close', exact: true }).click()
    await expect(page.locator('.cal-grid')).toBeVisible()

    // The page that carries it, and back by View from a post that is open.
    await page.locator('.cal-card', { hasText: bag }).dblclick()
    await expect(page.locator('.ProseMirror')).toContainText('هذا الكيس فاضي')
    await page.getByRole('menuitem', { name: 'View', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Same idea' }).click()
    await view(page).locator('.idea-page').first().click()
    await expect(page.locator('.ProseMirror')).toContainText('ما نحمّصها إلا إذا طلبتها')
  })

  test(`${language}: a pillar of the Message, and what it became`, async ({ page }) => {
    await openLaunch(page, language)
    await treeRow(page, language === 'ar' ? 'الرسالة' : 'Message').click()
    await page.locator('.ProseMirror').getByText('نحمّص يوم الأربعاء، بعد إغلاق الطلبات.').click()
    await page.getByRole('button', { name: 'Same idea', exact: true }).click()
    await expect(view(page).locator('.post-whole')).toHaveCount(5)
    // The Inspector holds the idea's own words.
    await expect(page.locator('.ed-insp-card')).toContainText('نحمّص يوم الأربعاء، بعد إغلاق الطلبات.')
    await view(page).getByRole('button', { name: 'Close', exact: true }).click()
    await expect(page.locator('.ProseMirror')).toBeVisible()
  })

  test(`${language}: the month as its feed`, async ({ page }) => {
    await openLaunch(page, language)
    await treeRow(page, 'Calendar').click()
    await page.getByLabel('Month or Feed').selectOption('feed')
    const feed = page.locator('.post-days')
    // The month of the next post, then the one after it.
    await expect(feed.locator('.post-whole')).toHaveCount(1)
    await page.getByRole('button', { name: 'Next month' }).click()
    await expect(feed.locator('.post-whole')).toHaveCount(7)
    await expect(page.locator('.tv-counts')).toContainText('7 posts')
    await expect(page.locator('.cal-tray')).toHaveCount(0)
    await expect(feed.getByRole('heading', { level: 2 }).last()).toContainText(language === 'ar' ? 'نفتح' : 'We open')
    // A thread is its posts, whole.
    await expect(post(page, 'ليش جينا؟').locator('.feed-card')).toHaveCount(3)
    await expect(feed.locator('.feed-room')).toHaveCount(0)
    await post(page, bag).getByRole('button', { name: bag }).click()
    await expect(page.getByRole('region', { name: 'Post', exact: true })).toBeVisible()
    await post(page, bag).scrollIntoViewIfNeeded()
    await picture(page, `${language}-feed`)
    expect(await violations(page, '.cal-stage')).toEqual([])
    // Narrowed as the month is.
    await page.getByLabel('Platform').selectOption('x')
    await expect(feed.locator('.post-whole')).toHaveCount(2)
    // And in the month the post is where it was.
    await page.getByLabel('Platform').selectOption('')
    await page.getByLabel('Month or Feed').selectOption('month')
    await page.locator('.cal-card', { hasText: 'ليش جينا؟' }).click()
    await page.getByLabel('Month or Feed').selectOption('feed')
    await expect(post(page, 'ليش جينا؟')).toBeInViewport()
    const name = post(page, 'ليش جينا؟').getByRole('button', { name: 'ليش جينا؟' })
    await (language === 'ar' ? name.dblclick() : name.press('Enter'))
    await expect(page.locator('.ProseMirror')).toContainText('ليش جينا الرياض؟')
  })
}
