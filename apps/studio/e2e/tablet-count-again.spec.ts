/** A LIST COUNTED AGAIN ON A TABLET (ADR 0261 point 6): the desk's page under a finger. The desk's checks are `count-again.spec.ts`. */
import { expect, test } from '@playwright/test'
import { AGAIN, answerJanuary, DECEMBER, enter, JANUARY, months, onTheServer } from './countAgainSeed'
import { COUNT, countedShort, LANGUAGES, newCount, paste, shot, SHORT } from './countSeed'
import { expectTargets, TABLET_SIZES } from './phoneHelpers'
import { ShareStandIn } from './shareStandIn'

for (const size of TABLET_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = COUNT[language]
      const a = AGAIN[language]
      test(`${language}: January beside December by touch`, async ({ page }) => {
        test.setTimeout(120_000)
        await page.clock.setFixedTime(new Date(DECEMBER))
        await newCount(page, language)
        await countedShort(page, language)
        await page.clock.setFixedTime(new Date(JANUARY))
        // The document's More, in the top bar.
        await page.getByRole('button', { name: 'More', exact: true }).first().tap()
        await page.getByRole('menuitem', { name: 'Count again' }).tap()
        await paste(page.getByRole('textbox', { name: w.paste }), a.flats.join('\n'))
        await page.getByRole('button', { name: w.start, exact: true }).tap()
        await answerJanuary(page, language)
        // Between its panels the page is as narrow as a phone's, and laid out as one.
        const fits = () => page.locator('.count-ends').evaluate((el) => el.scrollWidth - el.clientWidth)
        await expect(page.locator('.count-head .count-end__yes')).toHaveText(['2', '4'])
        await expectTargets(page.locator('.count-heads'))
        expect(await fits()).toBeLessThanOrEqual(0)
        await shot(page, `${language}-${size.width}-again-narrow`)
        for (const hide of ['Hide navigator', 'Hide properties']) {
          const button = page.getByRole('button', { name: hide })
          if (await button.count()) await button.first().tap()
        }
        await expect(page.locator('.count-column .count-end__yes')).toHaveText(['2', '4'])
        await expect(page.locator('.count-end__pile .count-side__name')).toHaveText([...a.months])
        expect(await fits()).toBeLessThanOrEqual(0)
        await page.getByRole('textbox', { name: SHORT[language].write }).fill(SHORT[language].sentence)
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await shot(page, `${language}-${size.width}-again`)
        await page.locator('.count-column').nth(1).locator('.count-line__go').first().tap()
        await expect(page.locator('.count-given')).toHaveText(w.yes)
        await expectTargets(page.locator('.count-foot'))
        await shot(page, `${language}-${size.width}-again-december`, ['paper'])
      })
      test(`${language}: a year of months`, async ({ browser, baseURL }) => {
        const server = new ShareStandIn(baseURL)
        const id = await onTheServer(server, months(language, 12, 40))
        const page = await enter(browser, server, server.person('ana'), { viewport: size, hasTouch: true })
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.count-head')).toHaveCount(12, { timeout: 30_000 })
        await shot(page, `${language}-${size.width}-again-a-year`, ['paper'])
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      })
    }
  })
