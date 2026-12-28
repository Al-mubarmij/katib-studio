/** A COUNT ON A TABLET (ADR 0261): the desk's page under a finger, with controls the size of one.
 *  The desk's checks are `count.spec.ts`. */
import { expect, test } from '@playwright/test'
import { answer, bringIn, CAME, copiedPage, COUNT, countedShort, example, LANGUAGES, newCount, says, shot, SHORT, writeFromIt } from './countSeed'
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
    for (const language of LANGUAGES)
      test(`${language}: a video from it, with the count beside the script`, async ({ page }) => {
        await newCount(page, language)
        await countedShort(page, language)
        await page.getByRole('textbox', { name: SHORT[language].write }).fill(SHORT[language].sentence)
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await expectTargets(page.locator('.count-foot'))
        await writeFromIt(page, language).tap()
        const window = page.getByRole('dialog', { name: 'Write from it' })
        await shot(page, `${language}-${size.width}-write-from-it`)
        await window.getByRole('button', { name: 'Create' }).tap()
        await expect(page.locator('.ProseMirror .pc-source-passage')).toHaveText(SHORT[language].sentence)
        await expect(page.locator('.proof--number')).toContainText(CAME[language])
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
        await shot(page, `${language}-${size.width}-in-the-piece`)
      })
  })
