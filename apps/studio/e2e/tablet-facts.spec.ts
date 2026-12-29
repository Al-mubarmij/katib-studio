/** FACTS, ON A TABLET (C9-6, ADR 0259 point 5): the desk's own page and Inspector, by touch. The desk's walk is `facts.spec.ts`. */
import { expect, test } from '@playwright/test'
import { card, factButton, look, main, noViolations, notice, openFacts, places, root } from './factsHelpers'
import { fact, LANGUAGES, linkedTo, priceWas, SAID, TOLD } from './factsSeed'
import { expectNoSidewaysScroll, expectTargets } from './phoneHelpers'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: the price is changed everywhere it stands`, async ({ page }) => {
    const w = SAID[language]
    await page.setViewportSize(TABLET.landscape11)
    await openFacts(page, language, { facts: [priceWas(language), fact('roasted', TOLD.roasted, { condition: w.condition })], change: ({ cup }) => linkedTo(cup, 0, 'أقل من 3 ريالات للفنجان', 'price') })
    await root(page, 'Facts').tap()
    await expectTargets(main(page))
    await look(page, `${language}-facts`)
    await factButton(page, w.price).tap()
    // The page's row under the finger shows its Move buttons, and its note is cut to make way (ADR 0242 §5).
    await expectNoSidewaysScroll(page, 'a fact', '.pt-note, .pt-label')
    await expectTargets(main(page))
    await expectTargets(card(page, 'Fact'))
    await look(page, `${language}-price`)
    await noViolations(page, 'main')
    await places(page, /^Still 89/).getByRole('button', { name: 'Replace all' }).tap()
    await expect(notice(page, '4 places replaced in 4 pages.')).toBeVisible()
    await page.setViewportSize(TABLET.portrait11)
    // The panels close as the tablet is turned; the tree's own cut-off words are not this page's.
    await expect.poll(() => page.locator('.fc-view').evaluate((view) => view.scrollWidth - view.clientWidth), { message: 'a fact, upright, is as wide as its page' }).toBe(0)
    await expect(places(page, /^109/).getByRole('listitem')).toHaveCount(4)
    await look(page, `${language}-price-upright`, ['ink'])
  })
