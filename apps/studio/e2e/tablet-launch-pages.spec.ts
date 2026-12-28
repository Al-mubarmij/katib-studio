/** THE LAUNCH'S SMALL PAGES, ON A TABLET (C10-9, ADR 0258 points 16 to 19): Same idea, the month as its feed,
 *  the bios, the replies and a creator's page, each opened by a finger, whole, and nothing off to a side. The
 *  desk's walks and the phone's are beside each page's own name. */
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { DANA, PROFILE, PROJECT, REPLIES, writeLaunch } from './launchSeed'
import { newPages, openSending, sending, sideways } from './postingSheetHelpers'
import { MIN_TARGET, TABLET_SIZES } from './phoneHelpers'

for (const size of TABLET_SIZES)
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of ['en', 'ar'] as const)
      test(`${language}: every page of the launch opens whole`, async ({ page, baseURL }) => {
        page.setDefaultTimeout(12_000)
        test.setTimeout(90_000)
        const pages = newPages(baseURL)
        await pages.attach(page.context())
        await writeLaunch(page, language, [PROFILE, REPLIES, ...DANA])
        await page.locator('.project-card', { hasText: PROJECT[language] }).locator('.project-open').tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        const look = async (name: string) => {
          expect(await sideways(page), name).toBe(0)
          await shot(page, `${size.width}-${language}-${name}`, undefined, 'C10-9')
        }
        const open = async (name: string, page_: Page = page) => {
          const row = page_.getByRole('treeitem', { name: new RegExp(`^${name}`) }).first()
          if (!(await row.isVisible())) await page_.getByRole('button', { name: /^Show (navigator|sidebar)/i }).first().tap()
          await row.locator('.pt-label').first().tap()
        }
        await open('Calendar')
        await page.getByLabel('Month or Feed').selectOption('feed')
        await expect(page.locator('.post-days .post-whole').first()).toBeVisible()
        await look('feed')
        await page.getByLabel('Month or Feed').selectOption('month')
        await page.locator('.cal-card', { hasText: 'ننتظر طلبك' }).first().tap()
        // The narrow tablet keeps Properties away until it is asked for.
        const properties = page.getByRole('button', { name: 'Show properties' })
        const same = page.getByRole('button', { name: 'Same idea', exact: true })
        if (!(await same.isVisible())) await properties.tap()
        expect((await same.boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TARGET)
        await same.tap()
        await expect(page.locator('.idea-stage .post-whole')).toHaveCount(5)
        // The caption stands clear of the words on the film, in the narrowest column too.
        const [words, foot] = await page.locator('.idea-stage .feed-film').filter({ hasText: 'ناقصنا طلبك' }).first().locator('> *').evaluateAll((all) => all.map((one) => one.getBoundingClientRect()))
        expect(words!.height).toBeGreaterThan(0)
        expect(words!.bottom).toBeLessThanOrEqual(foot!.top)
        await look('same-idea')
        await page.locator('.idea-stage').getByRole('button', { name: 'Close', exact: true }).tap()
        for (const [name, title, words] of [['profile', 'Profile', 'نفتح في الرياض'], ['replies', 'الردود', 'أقل من 3 ريالات'], ['creator', 'دانة', 'DANA10']] as const) {
          await open(title)
          await expect(page.locator('.ProseMirror').first()).toContainText(words)
          await look(name)
        }
        await openSending(page)
        await expect(sending(page).getByLabel('Page', { exact: true })).toHaveValue('creator')
        await look('creator-sending')
      })
  })
