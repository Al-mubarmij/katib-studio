/** EPISODES, ON A TABLET (P-1c, ADR 0238): the desk's table under a finger, a row dragged by its
 *  handle and its controls the size of a finger. The desk's checks are `episodes.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { dragDown, expectNoSidewaysScroll, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'
import { LANGUAGES, SEASON, SHOW, writeSeason } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS

for (const size of TABLET_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES)
      test(`${language}: a row dragged by its handle takes its number from its place`, async ({ page }) => {
        const w = SEASON[language]
        await writeSeason(page, language)
        await page.getByText(SHOW[language].show, { exact: true }).first().tap()
        const rows = page.locator('tr[data-reorder-row]')
        await expect(rows).toHaveCount(9)
        await expectNoSidewaysScroll(page, 'Episodes')
        // The title has the most room, with both side panels open too.
        const widths = await page.locator('.ep-colhead').evaluateAll((heads) => heads.map((head) => head.getBoundingClientRect().width))
        expect(widths[1]).toBe(Math.max(...widths))
        expect(widths[1]).toBeGreaterThanOrEqual(130)
        expect((await page.getByRole('button', { name: 'New episode' }).boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TARGET)
        for (const control of [page.getByRole('combobox', { name: 'Stage', exact: true }), rows.nth(5).locator('.ep-handle'), rows.nth(5).getByRole('combobox'), rows.nth(5).locator('.ep-open')]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TARGET)
        const [from, to] = [(await rows.nth(5).boundingBox())!, (await rows.nth(4).boundingBox())!]
        await dragDown(page, rows.nth(5).locator('.ep-handle'), to.y + 6 - (from.y + from.height / 2))
        await expect(rows.nth(4)).toContainText(w.titles[5])
        await expect(rows.nth(4).locator('.ep-cell--number')).toContainText('4')
        if (SHOTS) {
          mkdirSync(SHOTS, { recursive: true })
          await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${language}-${size.width}-the-season.png` })
        }
        await rows.nth(4).getByRole('button', { name: w.titles[5], exact: true }).tap()
        await expect(page.locator('.ProseMirror')).toBeVisible()
      })
  })
