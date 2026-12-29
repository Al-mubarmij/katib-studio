/** THE OLD PRICE SAID ON PURPOSE, AND A PAGE IN A SEARCH, ON A TABLET (C9-14, ADR 0259): the desk's own page, by
 *  touch. The desk's walk is `priceSaidTwice.spec.ts`. */
import { expect, test } from '@playwright/test'
import { factButton, main, noViolations, places, root, tree } from './factsHelpers'
import { expectTargets } from './phoneHelpers'
import { LANGUAGES, look, openNight, PAGES, price, PRICE } from './priceSaidTwiceSeed'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: a place ignored and taken back, and the page in a search`, async ({ page }) => {
    await page.setViewportSize(TABLET.landscape11)
    const landing = PAGES[language === 'ar' ? 'landingAr' : 'landingEn']!
    await openNight(page, language, {
      facts: [price(true)],
      change: (pages) => {
        const page = pages[language === 'ar' ? 'landingAr' : 'landingEn']!
        page.sections.push({ id: 'seo', role: 'seo-title', title: 'SEO title', body: PRICE.search[language] }, { id: 'meta', role: 'meta-description', title: 'Meta description', body: PRICE.under[language] })
      },
    })
    await root(page, 'Facts').tap()
    await factButton(page, PRICE.name).tap()
    const mine = places(page, /^Still/).getByRole('listitem').filter({ hasText: PRICE.told[language] })
    await mine.getByRole('button', { name: /^Ignore:/ }).tap()
    const ignored = places(page, /^Not changed/).getByRole('listitem').filter({ hasText: PRICE.told[language] })
    await expect(ignored).toContainText('Ignored')
    await ignored.scrollIntoViewIfNeeded()
    await expectTargets(main(page))
    await look(page, `${language}-ignored`)
    await page.setViewportSize(TABLET.portrait11)
    await expect.poll(() => page.locator('.fc-view').evaluate((view) => view.scrollWidth - view.clientWidth), { message: 'a fact, upright, is as wide as its page' }).toBe(0)
    await look(page, `${language}-ignored-upright`, ['ink'])
    await page.setViewportSize(TABLET.landscape11)
    await ignored.getByRole('button', { name: /^Restore:/ }).tap()
    await expect(mine).toBeVisible()

    await tree(page, landing.title).tap()
    await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
    const preview = page.getByRole('menuitemcheckbox', { name: 'Preview', exact: true })
    if (!(await preview.isVisible())) await page.getByRole('menuitem', { name: 'View', exact: true }).tap()
    await preview.tap()
    await expect(page.locator('.sent')).toContainText(PRICE.search[language])
    await look(page, `${language}-search`)
    await noViolations(page, '.sent')
  })
