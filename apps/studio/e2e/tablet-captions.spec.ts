/** CAPTIONS, ON A TABLET (ADR 0258): on its side the feed stands beside the post; upright it is Preview,
 *  in the page's place. The desk's checks are `captions.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CAFE, LANGUAGES } from './calendarSeed'
import { CAPTIONS, holdClipboard, sidesOf, writeCaptions } from './captionSeed'
import { expectNoSidewaysScroll, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.CAPTION_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}

for (const language of LANGUAGES) {
  const w = CAPTIONS[language]
  const open = async (page: Page) => {
    await holdClipboard(page)
    await writeCaptions(page, language)
    await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').tap()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    const calendar = page.getByRole('treeitem', { name: /^Calendar/ }).first()
    if (!(await calendar.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
    await calendar.tap()
    const card = page.locator('.cal-stage .cal-card').filter({ has: page.getByText(w.instagram.title, { exact: true }) })
    await card.tap()
    await card.dblclick()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
  }

  for (const { width, height } of TABLET_SIZES) {
    test.describe(`${height}×${width}, on its side`, () => {
      test.use({ viewport: { width: height, height: width }, serviceWorkers: 'block' })
      test(`${language}: the feed beside the post`, async ({ page }) => {
        await open(page)
        const feed = page.getByRole('complementary', { name: 'Instagram feed' })
        await expect(feed).toBeVisible()
        const [paper, pane] = [(await page.locator('.ProseMirror').first().boundingBox())!, (await feed.boundingBox())!]
        expect(paper.x + paper.width).toBeLessThanOrEqual(pane.x + 1)
        expect(pane.x + pane.width).toBeLessThanOrEqual(height + 1)
        await expectNoSidewaysScroll(page, 'a post and its feed')
        await shot(page, `${language}-${height}-beside`)
        const more = feed.getByRole('button', { name: 'more', exact: true })
        expect((await more.boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TARGET)
        await more.tap()
        expect(await sidesOf(feed.locator('.feed-words'))).toEqual(w.instagram.sides)
        await feed.getByRole('button', { name: 'Close preview' }).tap()
        await expect(page.locator('.feed')).toHaveCount(0)
      })
    })
    test.describe(`${width}×${height}, upright`, () => {
      test.use({ viewport: { width, height }, serviceWorkers: 'block' })
      test(`${language}: the feed as Preview, and the page back`, async ({ page }) => {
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
        await expect(page.getByRole('complementary', { name: 'Instagram feed' })).toHaveCount(0)
        await expectNoSidewaysScroll(page, 'the feed as Preview')
        await shot(page, `${language}-${width}-preview`)
        await preview()
        await expect(page.locator('.feed')).toHaveCount(0)
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
      })
    })
  }
}
