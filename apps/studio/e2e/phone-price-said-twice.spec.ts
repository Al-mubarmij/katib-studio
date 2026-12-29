/**
 * WHAT THE TUTORIAL CAMPAIGN COULD NOT HOLD, ON A PHONE (C9-14, ADR 0259): the old price said on purpose, the
 * landing page's words for a search, and two threads that are one in two languages. The desk's walk is
 * `priceSaidTwice.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { noViolations, notice } from './factsHelpers'
import { sideOf } from './gigSeed'
import { openDocumentMore } from './phoneDocument'
import { expectNoSidewaysScroll, expectTargets, openProjectRow, toProjectScreen } from './phoneHelpers'
import { LANGUAGES, look, openNight, PAGES, price, PRICE } from './priceSaidTwiceSeed'

test.use({ serviceWorkers: 'block' })
const row = (page: Page, name: string | RegExp) => page.locator('.phone-item__main').filter({ hasText: name, visible: true }).first()
const screen = (page: Page) => page.locator('.phone-instrument').filter({ visible: true }).last()
const writing = (page: Page) => page.locator('.ProseMirror').first()

for (const language of LANGUAGES) {
  const told = PRICE.told[language]

  test(`${language}: the old price that is right where it is`, async ({ page }) => {
    await openNight(page, language, { facts: [price(true)] })
    await toProjectScreen(page)
    await openProjectRow(page, 'Facts')
    await row(page, PRICE.name).tap()
    const list = screen(page).getByRole('list', { name: /^Still/ })
    // The last row of the list is Replace all.
    const still = list.getByRole('listitem').filter({ has: page.getByRole('button', { name: /^Replace: / }) })
    const passed = screen(page).getByRole('list', { name: /^Not changed/ })
    await expect(still).toHaveCount(15)
    const mine = still.filter({ hasText: told })
    await mine.scrollIntoViewIfNeeded()
    await expectTargets(screen(page))
    await look(page, `${language}-still`)
    await noViolations(page, '.phone-instrument')
    await mine.getByRole('button', { name: /^Ignore/ }).tap()
    await expect(still).toHaveCount(14)
    const ignored = passed.getByRole('listitem').filter({ hasText: told })
    await expect(ignored).toContainText('Ignored')
    await ignored.scrollIntoViewIfNeeded()
    await expectNoSidewaysScroll(page, 'a fact')
    await look(page, `${language}-ignored`)
    await list.getByRole('button', { name: 'Replace all' }).tap()
    await expect(notice(page, /^14 places replaced/)).toBeVisible()
    await expect(ignored).toBeVisible()
    await ignored.getByRole('button', { name: /^Restore/ }).tap()
    await expect(still).toHaveCount(1)
  })

  test(`${language}: the page in a search, from Insert to Preview`, async ({ page }) => {
    const landing = PAGES[language === 'ar' ? 'landingAr' : 'landingEn']!
    await openNight(page, language, { facts: [] })
    await toProjectScreen(page)
    await openProjectRow(page, landing.title)
    for (const [part, words] of [['SEO title', PRICE.search[language]], ['Meta description', PRICE.under[language]]] as const) {
      await writing(page).locator('p').first().tap()
      await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
      const group = page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Part of the page' })
      await group.scrollIntoViewIfNeeded()
      await group.tap()
      const add = page.getByRole('menuitem', { name: part, exact: true })
      await expect(add).toBeVisible()
      if (part === 'SEO title') await look(page, `${language}-insert`, ['ink'])
      await add.tap()
      await page.waitForTimeout(400)
      await page.keyboard.insertText(words)
    }
    await expect(writing(page)).toContainText(PRICE.under[language])
    await openDocumentMore(page)
    await page.getByRole('menuitemcheckbox', { name: 'Preview' }).tap()
    const shown = page.locator('.sent')
    await expect(shown).toContainText(PRICE.search[language])
    expect(await sideOf(shown.getByText(PRICE.search[language]).first())).toBe(language === 'ar' ? 'right' : 'left')
    await expectNoSidewaysScroll(page, 'the search result')
    await look(page, `${language}-search`)
    await noViolations(page, '.sent')
    await shown.getByRole('button').first().tap()
    await expect(writing(page)).toBeVisible()
  })

  test(`${language}: two threads tied, and read over each other`, async ({ page }) => {
    await openNight(page, language, { facts: [] })
    await toProjectScreen(page)
    await openProjectRow(page, 'Calendar')
    await page.getByRole('button', { name: new RegExp(PAGES.threadAr!.title) }).or(row(page, PAGES.threadAr!.title)).first().tap()
    await expect(writing(page)).toContainText('الرياض ما ينقصها قهوة')
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Properties' }).tap()
    const tie = page.getByRole('button', { name: /^Other language/ })
    await tie.scrollIntoViewIfNeeded()
    await tie.tap()
    await page.getByRole('button', { name: PAGES.threadEn!.title }).tap()
    await expect(tie).toContainText(PAGES.threadEn!.title)
    await tie.tap()
    await page.getByRole('button', { name: 'Side by side' }).tap()
    const other = page.locator('.tl-part')
    await expect(other.first()).toContainText('no coffee')
    await expectNoSidewaysScroll(page, 'the other thread')
    await look(page, `${language}-beside`)
    await other.first().getByText('We opened').tap()
    await expect(writing(page)).toContainText('We opened')
    await expect.poll(() => sideOf(other.getByText('الرياض ما ينقصها'))).toBe('right')
  })
}
