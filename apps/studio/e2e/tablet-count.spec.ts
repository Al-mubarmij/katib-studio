/** A COUNT ON A TABLET (ADR 0261): the desk's page under a finger, with controls the size of one.
 *  The desk's checks are `count.spec.ts`. */
import { expect, test } from '@playwright/test'
import { answer, bringIn, copiedPage, COUNT, example, LANGUAGES, newCount, says, shot } from './countSeed'
import { expectTargets, TABLET_SIZES } from './phoneHelpers'

for (const size of TABLET_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES)
      test(`${language}: a list brought in and counted by touch`, async ({ page }) => {
        const w = COUNT[language]
        await newCount(page, language)
        await bringIn(page, language, copiedPage(w))
        await expect(page.locator('.count-line')).toHaveCount(100)
        await expectTargets(page.locator('.count-foot'))
        await shot(page, `${language}-${size.width}-list`)
        await page.getByRole('button', { name: w.start, exact: true }).tap()
        for (let n = 0; n < 12; n += 1) await answer(page, says(n) ? w.yes : w.no).tap()
        await expect(example(page)).toHaveText(w.adverts[12]!)
        await expectTargets(page.locator('.count-foot'))
        expect(await page.locator('.count').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
        await shot(page, `${language}-${size.width}-counting`)
      })
  })
