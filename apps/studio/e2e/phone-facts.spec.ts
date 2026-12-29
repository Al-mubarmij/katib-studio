/**
 * FACTS ON A PHONE (C9-6, ADR 0259 points 5 and 6): Noura keeps a claim from her page and changes it where it
 * stands, Hala corrects one on hers, and the Brief's line is asked of the kinds of page ticked. The desk's
 * walk, with every job to its end, is `facts.spec.ts`. Record: `reference/patterns/a-fact-and-its-places.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { comeIn, team } from './approveHelpers'
import { look, noViolations, notice, openFacts } from './factsHelpers'
import { fact, factsCampaign, LANGUAGES, linkedTo, PAGES, priceWas, SAID, TOLD } from './factsSeed'
import { expectNoSidewaysScroll, expectRows, expectTargets, runMore } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })
const row = (page: Page, name: string | RegExp) => page.locator('.phone-item__main').filter({ hasText: name, visible: true }).first()
const back = (page: Page) => page.getByRole('button', { name: /^Back to/ }).filter({ visible: true }).first()
const field = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true }).filter({ visible: true }).first()
const screen = (page: Page) => page.locator('.phone-instrument').filter({ visible: true }).last()

for (const language of LANGUAGES) {
  const w = SAID[language]
  test(`${language}: a claim kept from the page, its condition, and the price replaced where it stands`, async ({ page }) => {
    await openFacts(page, language, { facts: [priceWas(language), fact('best', TOLD.best, { state: 'overruled', settledBy: w.lawyer, on: '2026-03-03', why: w.no })], change: ({ cup }) => linkedTo(cup, 0, 'أقل من 3 ريالات للفنجان', 'price') })
    // From the words, by the bar over the keyboard.
    await row(page, PAGES.pageAr.title).tap()
    const writing = page.locator('.ProseMirror').first()
    await writing.getByText(TOLD.roasted.ar).first().tap()
    await expect(async () => {
      await writing.evaluate((element, wanted) => {
        const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        for (let node = walk.nextNode(); node; node = walk.nextNode()) {
          const at = node.textContent!.indexOf(wanted)
          if (at >= 0) return getSelection()!.setBaseAndExtent(node, at, node, at + wanted.length)
        }
      }, TOLD.roasted.ar)
      await page.waitForTimeout(100)
      expect(await page.evaluate(() => getSelection()!.toString())).toBe(TOLD.roasted.ar)
    }).toPass()
    await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
    const keep = page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Keep as a fact' })
    await keep.scrollIntoViewIfNeeded()
    await keep.tap()
    await notice(page, 'Kept as a fact.').waitFor()
    await page.getByRole('button', { name: 'Open', exact: true }).tap()
    await field(page, 'English').fill(TOLD.roasted.en)
    await field(page, 'Only if').fill(w.condition)
    await field(page, 'Only if').blur()
    await expect(screen(page).getByRole('list', { name: 'Now' }).getByRole('listitem')).toHaveCount(4)
    await expectNoSidewaysScroll(page, 'a fact')
    await expectTargets(screen(page))
    await look(page, `${language}-roasted`)
    await noViolations(page, '.phone-instrument')
    await back(page).tap()
    // The list: what still stands as it was is in its row.
    await expect(row(page, TOLD.best.en)).toContainText('Overruled')
    await expect(row(page, TOLD.best.en).locator('.fc-old')).toHaveText('Still said')
    await expect(row(page, w.price)).toContainText('Still 89')
    await expectNoSidewaysScroll(page, 'the facts')
    await look(page, `${language}-facts`)
    await row(page, TOLD.best.en).tap()
    await expect(screen(page).getByRole('list', { name: 'Still said' }).getByRole('listitem')).toHaveCount(2)
    await look(page, `${language}-overruled`)
    await back(page).tap()
    await row(page, w.price).tap()
    const still = screen(page).getByRole('list', { name: /^Still 89/ })
    await expect(still.getByRole('button', { name: /^Replace:/ })).toHaveCount(4)
    await look(page, `${language}-price`)
    await still.getByRole('button', { name: 'Replace all' }).tap()
    await expect(notice(page, '4 places replaced in 4 pages.')).toBeVisible()
    await still.getByRole('button', { name: /^Still right:/ }).tap()
    await expect(still).toHaveCount(0)
    // To the words and back.
    await row(page, PAGES.email.title).or(row(page, PAGES.pageAr.title)).first().tap()
    await expect(page.locator('.ProseMirror').first()).toContainText('١٠٩ ريالات')
  })

  test(`${language}: the rows under the fold of a short phone are reached`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 520 })
    await openFacts(page, language)
    for (const name of [/^Keywords/, /^Facts/]) {
      await row(page, name).scrollIntoViewIfNeeded()
      await expect(row(page, name)).toBeInViewport({ ratio: 1 })
    }
    await row(page, /^Facts/).tap()
    await expect(screen(page)).toContainText('No facts yet.')
  })

  test(`${language}: a fact written with nothing decided, whom it waits for, and who settles it`, async ({ page }) => {
    await openFacts(page, language)
    await row(page, /^Facts/).tap()
    await expect(screen(page)).toContainText('No facts yet.')
    await page.getByRole('button', { name: 'Add a fact' }).tap()
    await expect(field(page, 'Name')).toBeFocused()
    await page.keyboard.insertText(w.price)
    await field(page, 'Name').blur()
    await row(page, 'State').tap()
    await page.getByRole('dialog', { name: 'State' }).getByText('Settled', { exact: true }).tap()
    await field(page, 'Settled by').fill(w.lina)
    await field(page, 'English').fill(TOLD.priceNow.en)
    await field(page, 'English').blur()
    await back(page).tap()
    await expect(row(page, w.price)).toContainText('Settled')
    await expect(row(page, w.price)).toContainText(w.lina)
    // Its proof, from the words of a source.
    await row(page, w.price).tap()
    await row(page, 'Choose…').tap()
    await page.getByRole('dialog', { name: 'Proof' }).getByText(w.voice).tap()
    await expect(page.locator('[id$="-body"]').filter({ visible: true }).first()).toContainText(w.buyers[1])
  })

  test(`${language}: Hala corrects one of what she said, and it waits for Noura`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const all = await team(baseURL, 'en', 'commenter', factsCampaign(language, { facts: [fact('stop', TOLD.stop), fact('roasted', TOLD.roasted, { condition: w.condition })] }) as never)
    const use = test.info().project.use
    const hala = await comeIn(browser, all, all.lina, language, use)
    await row(hala, /^Facts/).tap({ timeout: 30_000 })
    await expect(hala.getByRole('button', { name: 'Add a fact' })).toHaveCount(0)
    await row(hala, TOLD.stop.en).tap()
    await row(hala, /^Approve$/).tap()
    await expect(screen(hala)).toContainText('Approved')
    await back(hala).tap()
    await row(hala, TOLD.roasted.en).tap()
    await row(hala, 'Request a change…').tap()
    const sheet = hala.getByRole('dialog', { name: 'Request a change' })
    await sheet.getByRole('textbox', { name: 'Change' }).fill(w.fixed)
    await sheet.getByRole('button', { name: 'Send' }).tap()
    await expect(screen(hala)).toContainText(w.fixed)
    await look(hala, `${language}-hala`, ['ink'])
    const noura = await comeIn(browser, all, all.noura, language, use)
    // It is at the top of the project's screen, with what waits for her.
    await row(noura, w.fixed).tap({ timeout: 30_000 })
    await expect(field(noura, 'English')).toHaveValue(TOLD.roasted.en)
    await expect(screen(noura)).toContainText(w.fixed)
  })

  test(`${language}: a line of the Brief, and the kinds of page that owe it`, async ({ page }) => {
    await openFacts(page, language, { metadata: { brief: { fields: { mandatories: w.must } } } })
    await row(page, /^Brief/).tap()
    await row(page, w.must).tap()
    const ads = page.getByRole('switch', { name: 'Ads' })
    await expect(page.getByRole('switch', { name: 'Pages' })).toBeChecked()
    await expect(ads).not.toBeChecked()
    await ads.tap()
    await expect(ads).toBeChecked()
    await expect(screen(page)).toContainText('Not said')
    await expectRows(screen(page).locator('.phone-item'))
    await look(page, `${language}-a-line`)
    await noViolations(page, '.phone-instrument')
    await back(page).tap()
    await expect(row(page, w.must)).toContainText('Pages, Ads')
    await row(page, 'Add a line').tap()
    await page.keyboard.insertText(TOLD.always[language])
    await expect(screen(page)).toContainText('Said')
    await runMore(page, 'Remove this line')
    await expect(row(page, TOLD.always[language])).toHaveCount(0)
  })
}
