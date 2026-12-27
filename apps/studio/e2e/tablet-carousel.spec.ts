/** CAROUSELS, ON A TABLET (ADR 0258): on its side the open slide stands beside the page; upright it is
 *  Preview, in the page's place. The desk's checks are `carousel.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CAFE, LANGUAGES } from './calendarSeed'
import { CAROUSEL, writeCarousel } from './carouselSeed'
import { boxOf, expectNoSidewaysScroll, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}

for (const language of LANGUAGES) {
  const w = CAROUSEL[language]
  const open = async (page: Page) => {
    await writeCarousel(page, language)
    await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    const calendar = page.getByRole('treeitem', { name: /^Calendar/ }).first()
    if (!(await calendar.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
    await calendar.tap()
    const card = page.locator('.cal-stage .cal-card').filter({ has: page.getByText(w.title, { exact: true }) })
    await card.tap()
    await card.dblclick()
    await expect(page.locator('.ProseMirror .sl-row')).toHaveCount(7)
  }
  /** The strip under the slide: a slide of it opens, each big enough for a finger, in the reading's order. */
  const strip = async (page: Page) => {
    const slides = page.locator('.feed-strip button')
    await slides.nth(4).tap()
    await expect(page.locator('.feed-slide__place')).toHaveText('5/7')
    const [first, second] = [await boxOf(slides.nth(0)), await boxOf(slides.nth(1))]
    expect(first.x > second.x).toBe(language === 'ar')
    expect(Math.min(first.width, first.height)).toBeGreaterThanOrEqual(MIN_TARGET)
  }

  for (const { width, height } of TABLET_SIZES) {
    test.describe(`${height}×${width}, on its side`, () => {
      test.use({ viewport: { width: height, height: width }, serviceWorkers: 'block' })
      test(`${language}: the open slide beside the page`, async ({ page }) => {
        await open(page)
        const feed = page.getByRole('complementary', { name: 'Instagram feed' })
        await expect(feed).toBeVisible()
        await strip(page)
        await expectNoSidewaysScroll(page, 'a carousel and its feed', '.feed-strip')
        await shot(page, `carousel-${language}-${height}-beside`)
      })
    })
    test.describe(`${width}×${height}, upright`, () => {
      test.use({ viewport: { width, height }, serviceWorkers: 'block' })
      test(`${language}: the open slide as Preview, and the page back on it`, async ({ page }) => {
        await open(page)
        await expect(page.locator('.feed')).toHaveCount(0)
        const preview = async () => {
          await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
          const row = page.getByRole('menuitemcheckbox', { name: 'Preview', exact: true })
          if (!(await row.isVisible())) await page.getByRole('menuitem', { name: 'View', exact: true }).tap()
          await row.tap()
        }
        await preview()
        await expect(page.locator('.feed')).toBeVisible()
        await strip(page)
        await expectNoSidewaysScroll(page, 'the carousel as Preview', '.feed-strip')
        await shot(page, `carousel-${language}-${width}-preview`)
        await preview()
        await expect(page.locator('.feed')).toHaveCount(0)
        await expect(page.locator('.ProseMirror .sl-row')).toHaveCount(7)
      })
    })
  }
}
