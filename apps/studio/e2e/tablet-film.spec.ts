/** FILMS AND STORIES, ON A TABLET (ADR 0258): the table on the page, its frame beside it when the tablet is
 *  on its side and as Preview when it is upright. The desk's checks are `film.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { LANGUAGES } from './calendarSeed'
import { FILM, openFilmOnATablet } from './filmSeed'
import { boxOf, expectNoSidewaysScroll, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const cell = (page: Page, id: string) => page.locator(`.ProseMirror [data-section-id="${id}"]`)

for (const language of LANGUAGES) {
  const w = FILM[language]
  /** Four columns on one line, from the side the film is read from, and every shot's words whole. */
  const table = async (page: Page) => {
    const [seen, said] = [await boxOf(cell(page, 'a3')), await boxOf(cell(page, 'c3'))]
    expect(Math.abs(seen.y - said.y)).toBeLessThan(2)
    expect(seen.x > said.x).toBe(language === 'ar')
    await expect(cell(page, 'c4')).toContainText(w.shots[3][3])
    await expectNoSidewaysScroll(page, 'a reel')
    // The bar over the page has the name of what is open.
    await expect(page.locator('.phone-bar, .ed-titlebar').filter({ visible: true }).first()).toContainText(w.title)
  }
  const step = async (page: Page) => {
    const next = page.getByRole('button', { name: 'Next shot' })
    const target = await boxOf(next)
    expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(MIN_TARGET)
    await next.tap()
    await expect(page.locator('.feed-film__words')).toHaveText(w.shots[3][2])
  }

  for (const { width, height } of TABLET_SIZES) {
    test.describe(`${height}×${width}, on its side`, () => {
      test.use({ viewport: { width: height, height: width }, serviceWorkers: 'block' })
      test(`${language}: the table and its frame`, async ({ page }) => {
        await openFilmOnATablet(page, language)
        await cell(page, 'b3').locator('p').tap()
        await expect(page.getByRole('complementary', { name: 'Instagram reel' })).toBeVisible()
        await table(page)
        await shot(page, `film-${language}-${height}-beside`)
        await step(page)
      })
    })
    test.describe(`${width}×${height}, upright`, () => {
      test.use({ viewport: { width, height }, serviceWorkers: 'block' })
      test(`${language}: the table, and its frame as Preview`, async ({ page }) => {
        await openFilmOnATablet(page, language)
        await cell(page, 'b3').locator('p').tap()
        // Between its panels the page is too narrow for columns, and a shot is a block, as on a phone.
        await shot(page, `film-${language}-${width}-narrow`)
        expect((await boxOf(cell(page, 'c3'))).y).toBeGreaterThan((await boxOf(cell(page, 'a3'))).y)
        await expectNoSidewaysScroll(page, 'a reel between two panels')
        for (const panel of ['Hide navigator', 'Hide properties', 'Hide inspector', 'Hide Properties']) {
          const button = page.locator('.phone-bar').getByRole('button', { name: panel, exact: true })
          if (await button.count()) await button.tap()
        }
        await page.waitForTimeout(300)
        await table(page)
        await shot(page, `film-${language}-${width}-page`)
        const preview = async () => {
          await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
          const row = page.getByRole('menuitemcheckbox', { name: 'Preview', exact: true })
          if (!(await row.isVisible())) await page.getByRole('menuitem', { name: 'View', exact: true }).tap()
          await row.tap()
        }
        await preview()
        await expect(page.locator('.feed-film__words')).toHaveText(w.shots[2][2])
        await step(page)
        await shot(page, `film-${language}-${width}-preview`)
        await preview()
        await expect(page.locator('.ProseMirror .tr-time')).toHaveCount(5)
      })
    })
  }
}
