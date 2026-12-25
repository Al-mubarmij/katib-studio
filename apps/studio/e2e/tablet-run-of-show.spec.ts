/** THE RUN OF SHOW, ON A TABLET (P-3b, ADR 0238): the desk's table under a finger, a part dragged
 *  by its handle and its controls the size of a finger. The desk's checks are
 *  `runOfShow.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { dragDown, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'
import { LANGUAGES, SHOW, writeShow } from './podcastSeed'
import { RUN, runDocuments } from './runOfShowSeed'
import { topBar } from './tabletHelpers'

const SHOTS = process.env.PODCAST_SHOTS

for (const size of TABLET_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES)
      test(`${language}: the table fits, a part is dragged by its handle, and its length is typed`, async ({ page }) => {
        page.setDefaultTimeout(10_000)
        const w = RUN[language]
        await writeShow(page, language, () => runDocuments(language))
        await page.getByText(SHOW[language].show, { exact: true }).first().tap()
        await page.locator('.ep-open').filter({ hasText: w.episode }).tap()
        await expect(page.locator('.ProseMirror .pc-heading-text').first()).toBeVisible()
        await topBar(page).getByRole('button', { name: 'More', exact: true }).tap()
        await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'View', exact: true }).tap()
        await page.getByRole('menuitemcheckbox', { name: 'Run of show' }).tap()
        const table = page.getByRole('grid', { name: 'Run of show' })
        const rows = table.locator('tbody tr')
        await expect(rows).toHaveCount(9)
        if (SHOTS) {
          mkdirSync(SHOTS, { recursive: true })
          await page.waitForTimeout(300)
          await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${language}-${size.width}-the-run-of-show.png` })
        }
        // The sidebar stands beside it, so the table has the narrow page; nothing in it goes sideways.
        const wide = await page.locator('.ed-ms-scroll, .rs-view, .rs-view table').evaluateAll((all) => all.filter((each) => each.scrollWidth > each.clientWidth + 1).map((each) => `${each.tagName} ${each.className}`))
        expect(wide).toEqual([])
        const widths = await table.locator('th[scope="col"]').evaluateAll((heads) => heads.map((head) => head.getBoundingClientRect().width))
        expect(widths[1]).toBe(Math.max(...widths))
        expect(widths[1]).toBeGreaterThanOrEqual(130)
        for (const control of [rows.nth(5).locator('.ep-handle'), rows.nth(5).locator('.ep-open'), rows.nth(5).locator('.rs-length'), page.getByRole('button', { name: /^Cut “/ }).first()]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TARGET)
        // Every name, mark and lock is all there, in both tables.
        const cut = await page.locator('.rs-view :is(.rs-cell--part, .ep-open, .rs-cell--ends)').evaluateAll((all) => all.filter((each) => each.scrollWidth > each.clientWidth + 1 && each.clientWidth > 0 && getComputedStyle(each).display !== 'inline').map((each) => `${each.className}: ${each.textContent}`))
        expect(cut).toEqual([])
        const [from, to] = [(await rows.nth(2).boundingBox())!, (await rows.nth(1).boundingBox())!]
        await dragDown(page, rows.nth(2).locator('.ep-handle'), to.y + 6 - (from.y + from.height / 2))
        await expect(rows.nth(1)).toContainText(w.parts[2])
        await rows.nth(1).locator('.rs-length').tap()
        const field = table.getByRole('textbox')
        await expect(field).toBeFocused()
        await field.fill('4:30')
        await field.press('Enter')
        await expect(rows.nth(1).locator('.rs-length')).toHaveText('4:30')
        await expect(page.locator('.rs-facts')).toContainText('Under by')
        await rows.nth(1).locator('.ep-open').tap()
        await expect(page.locator('.ProseMirror')).toBeVisible()
      })
  })
