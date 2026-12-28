/** THE CUPBOARD, ON A TABLET (C9-2, ADR 0259 point 2; jobs 6, 31 and 54), upright and on its side, by touch. The
 *  desk's walk is `cupboard.spec.ts`. */
import { expect, test } from '@playwright/test'
import { CUPBOARD, CUPBOARD_LANGUAGES, openCupboard, picture } from './cupboard'
import { boxOf, expectNoSidewaysScroll, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'

for (const { width, height } of TABLET_SIZES)
  for (const [w, h] of [[width, height], [height, width]] as const)
    test.describe(`${w}×${h}`, () => {
      test.use({ viewport: { width: w, height: h }, serviceWorkers: 'block' })
      for (const language of CUPBOARD_LANGUAGES)
        test(`${language}: a sentence in a call, and a cut from another page`, async ({ page }) => {
          test.setTimeout(90_000)
          const words = CUPBOARD[language]
          await openCupboard(page, language, true)
          await page.locator('.project-card', { hasText: words.project }).locator('.project-open').tap()
          const writing = page.locator('.ProseMirror').first()
          await expect(writing).toBeVisible()
          const row = page.getByRole('treeitem', { name: words.pages[1] }).first()
          if (!(await row.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
          await row.tap()
          await expect(writing).toContainText(words.email)
          const find = async (what: string) => {
            await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
            await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
            await page.getByRole('textbox', { name: 'Find', exact: true }).fill(what)
          }
          const place = (group: string) => page.getByRole('region', { name: group, exact: true }).locator('.fp-row__go')
          await find(words.deadWord)
          await place('Cuts').tap()
          const act = page.getByRole('button', { name: 'Insert into the writing' })
          // Upright, Properties is behind its button in the bar.
          const facts = async () => {
            if (!(await page.locator('.ed-insp').isVisible())) await page.getByRole('button', { name: 'Show properties' }).first().tap()
          }
          await facts()
          await expect(act).toBeVisible()
          await expectNoSidewaysScroll(page, 'the cut', '.pt-note, .pt-label')
          await picture(page, `${language}-${w}-the-cut`)
          expect((await boxOf(act)).height).toBeGreaterThanOrEqual(MIN_TARGET)
          await act.tap()
          await expect(writing).toContainText(words.dead)
          await find(words.cupboard)
          await place('Materials').tap()
          await facts()
          await page.getByRole('button', { name: 'Open', exact: true }).tap()
          await expect(page.locator('.mr-page__found')).toHaveText(words.cupboard)
          await expect(page.locator('.mr-page__found')).toBeInViewport()
          await picture(page, `${language}-${w}-her-sentence`)
        })
    })
