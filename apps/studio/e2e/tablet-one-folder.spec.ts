/** ONE FOLDER AND THE ADS, ON A TABLET (C9-11, ADR 0259 point 9): the desk's own pages, by touch, the tablet on its side and upright. The desk's walk is `oneFolder.spec.ts`. */
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { APPROVED, LANGUAGES, look, makeFolder, openFolder, openHandOff, REFUSED, sheetBack, treeRow, YUSUF } from './oneFolderSeed'
import { expectNoSidewaysScroll, expectTargets } from './phoneHelpers'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: the folder for Yusuf, and his sheet back`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize(TABLET.landscape11)
    await openFolder(page, language)
    await openHandOff(page, YUSUF[language])
    await expectNoSidewaysScroll(page, 'Hand off', '.pt-note, .pt-label')
    const { at } = await makeFolder(page)
    await expect(page.getByText(`Kept as given to ${YUSUF[language]}`)).toBeVisible()
    await look(page, `${language}-hand-off`)
    const said = sheetBack(join(at, 'ads.csv'), language, { 'A-1-EN': [APPROVED[language], '', '4,140', '46'], 'B-1-AR': [...REFUSED[language], '', ''] })
    await treeRow(page, 'Ads').tap()
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Bring in a sheet…' }).tap()])
    await chooser.setFiles({ name: 'results.csv', mimeType: 'text/csv', buffer: Buffer.from(said) })
    await expect(page.getByRole('list', { name: 'Changes' }).getByRole('listitem')).toHaveCount(2)
    // The boxes are pressed by their words.
    for (const pressed of await page.locator('.fc-view :is(select, .fc-ticks label, button)').all()) expect((await pressed.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
    await look(page, `${language}-sheet-back`)
    await page.getByRole('button', { name: 'Keep changes' }).tap()
    const ads = page.getByRole('list', { name: 'Ads' }).getByRole('listitem')
    await expect(ads.first()).toContainText(`Refused: ${REFUSED[language][1]}`)
    await ads.first().getByRole('button').tap()
    await expect(page.getByRole('complementary', { name: 'Properties' }).getByRole('checkbox', { name: 'Refused' })).toBeChecked()
    await expectTargets(page.locator('.fc-view'))
    await page.setViewportSize(TABLET.portrait11)
    await expect.poll(() => page.locator('.fc-view').evaluate((view) => view.scrollWidth - view.clientWidth), { message: 'Ads, upright, is as wide as its page' }).toBe(0)
    await look(page, `${language}-ads-upright`)
  })
