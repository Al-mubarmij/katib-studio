/**
 * A PAGE IN THE OTHER LANGUAGE, ON A PHONE (ADR 0259 point 12; jobs 15 and 58): tied in Properties, opened from
 * the project's screen by either language, and read over the page being written, at the part it is on.
 */
import { expect, test, type Page } from '@playwright/test'
import { sideOf } from './gigSeed'
import { PROJECT, writeLaunch } from './launchSeed'
import { openDocumentMore } from './phoneDocument'
import { expectNoSidewaysScroll, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'
import { shot } from './shots'
import { more, NAMES } from './twoLanguagesSeed'

test.use({ serviceWorkers: 'block' })
const writing = (page: Page) => page.locator('.ProseMirror').first()

for (const language of ['en', 'ar'] as const)
  test(`${language}: tied, opened by its language, and read over the page at the same part`, async ({ page }) => {
    // Arabic on paper, English on ink.
    if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    test.setTimeout(150_000)
    page.setDefaultTimeout(15_000)
    await writeLaunch(page, language, more(8))
    await openProjectByTouch(page, PROJECT[language])
    await toProjectScreen(page)
    await openProjectRow(page, NAMES.arabic)
    await expect(writing(page)).toContainText('قهوة تليق بضيوف')
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Properties' }).tap()
    const row = page.getByRole('button', { name: /^Other language/ })
    await row.scrollIntoViewIfNeeded()
    await expect(row).toContainText('None')
    await row.tap()
    await shot(page, `phone-choose-${language}`)
    await page.getByRole('button', { name: NAMES.english }).tap()
    await expect(row).toContainText(NAMES.english)
    await expectNoSidewaysScroll(page, 'Properties')
    await row.tap()
    await shot(page, `phone-tied-${language}`)
    await page.getByRole('button', { name: 'Side by side' }).tap()
    // Over the page, with its own words on their own side.
    const other = page.locator('.tl-part')
    await expect(other.first()).toContainText('hasn’t been roasted'.replace('’', "'"))
    expect(await sideOf(other.first().getByText("hasn't been"))).toBe('left')
    await shot(page, `phone-beside-${language}`)
    await expectNoSidewaysScroll(page, 'the other page')
    // A press in it goes there, and the Arabic is over it in turn.
    await other.filter({ hasText: '89 riyals' }).getByText('89 riyals').tap()
    await expect(writing(page)).toContainText('89 riyals a month')
    await expect(other.filter({ hasText: 'بـ89 ريالًا' })).toBeVisible()
    await shot(page, `phone-beside-arabic-${language}`)
    await expect.poll(() => sideOf(other.getByText('ما نحمّصها إلا'))).toBe('right')
    await page.getByRole('button', { name: 'Close side by side' }).tap()
    await expect(other).toHaveCount(0)

    // One row in the project, and a press for each.
    await toProjectScreen(page)
    await expect(page.locator('.phone-pair')).toHaveCount(1)
    await shot(page, `phone-pair-${language}`)
    await page.locator('.phone-pair').getByRole('button', { name: 'Arabic' }).tap()
    await expect(writing(page)).toContainText('قهوة تليق بضيوف')
  })
