/** FIND IN PROJECT, ON A TABLET (ADR 0258 point 13), upright and on its side, by touch. The desk's checks are
 *  `findInProject.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { LANGUAGES } from './calendarSeed'
import { boxOf, expectNoSidewaysScroll, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'
import { PRICE } from './priceNight'
import { openPriceNight } from './priceNightSeed'

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}

for (const { width, height } of TABLET_SIZES)
  for (const [w, h] of [[width, height], [height, width]] as const)
    test.describe(`${w}×${h}`, () => {
      test.use({ viewport: { width: w, height: h }, serviceWorkers: 'block' })
      for (const language of LANGUAGES)
        test(`${language}: found, held, replaced and taken back`, async ({ page }) => {
          test.setTimeout(90_000)
          await openPriceNight(page, language)
          await page.locator('.project-card', { hasText: PRICE[language].project }).locator('.project-open').tap()
          await expect(page.locator('.ProseMirror').first()).toBeVisible()
          await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
          await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
          const view = page.locator('.fp-view')
          await view.getByRole('textbox', { name: 'Find', exact: true }).fill('89')
          await expect(view.locator('.fp-count')).toHaveText('19 places in 10 pages')
          // The tree cuts a long kind beside a page's name, as everywhere.
          await expectNoSidewaysScroll(page, 'the places', '.pt-note')
          await shot(page, `find-${language}-${w}`)
          for (const control of [view.getByRole('button', { name: 'Put 6 on hold' }), view.getByRole('button', { name: 'Replace', exact: true }), view.getByRole('textbox', { name: 'Find', exact: true }), view.getByRole('combobox', { name: 'Look in' })]) expect((await boxOf(control)).height).toBeGreaterThanOrEqual(MIN_TARGET)
          await view.getByRole('button', { name: 'Put 6 on hold' }).tap()
          await expect(view.getByRole('region', { name: 'Waiting' })).toContainText('On hold')
          await view.getByRole('textbox', { name: 'Replace with' }).fill('109')
          await view.getByRole('button', { name: 'Replace', exact: true }).tap()
          await expect(view.locator('.fp-count')).toHaveText('5 places in 4 pages')
          await shot(page, `find-${language}-${w}-again`)
          await page.locator('body').getByRole('button', { name: 'Undo', exact: true }).last().tap()
          await expect(view.locator('.fp-count')).toHaveText('19 places in 10 pages')
        })
    })
