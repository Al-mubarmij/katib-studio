/**
 * ONE FOLDER AND THE ADS, ON A PHONE (C9-11, ADR 0259 point 9): Hand off is for somebody, and says what changed
 * since; Yusuf's sheet is brought in, read and kept; the refused ad is first, with why. The desk's walk, every job
 * to its end, is `oneFolder.spec.ts`. Records: `reference/patterns/what-changed-since.md`,
 * `an-ad-sheet-out-and-back.md`.
 */
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { APPROVED, expectAtTheirOwnEdge, LANGUAGES, look, lookAt, makeFolder, openFile, openFolder, REFUSED, SARA, sheetBack, YUSUF } from './oneFolderSeed'
import { bar, expectNoSidewaysScroll, expectRows, runPaletteCommand, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })
const row = (page: Page, name: string | RegExp) => page.locator('.phone-item__main').filter({ hasText: name, visible: true }).first()
const screen = (page: Page) => page.locator('.phone-instrument').filter({ visible: true }).last()
const field = (page: Page, name: string) => screen(page).getByRole('textbox', { name, exact: true })

async function handOff(page: Page, who?: string) {
  await runPaletteCommand(page, 'Hand off')
  await expect(bar(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
  if (who === undefined) return
  await row(page, /^For/).tap()
  await field(page, 'Name').fill(who)
  await field(page, 'Name').press('Enter')
  await expect(row(page, /^For/)).toContainText(who)
}

for (const language of LANGUAGES) {
  test(`${language}: a folder for Sara, then what changed in it`, async ({ page }) => {
    test.setTimeout(120_000)
    await openFolder(page, language)
    await handOff(page, SARA[language])
    await expect(row(page, /^What changed/)).toHaveCount(0)
    await expectNoSidewaysScroll(page, 'Hand off')
    await expectRows(screen(page).locator('.phone-item'))
    const one = await makeFolder(page)
    await expect(row(page, /^Undo/)).toContainText(`Kept as given to ${SARA[language]}`)
    // The files as whoever is sent them opens them on a phone.
    const start = await openFile(page, join(one.at, 'start.html'))
    await lookAt(start, `${language}-phone-folderone`)
    await start.getByRole('link', { name: 'pages.html' }).click()
    await lookAt(start, `${language}-phone-pages`)

    await bar(page).getByRole('button', { name: /^Back/ }).tap()
    await toProjectScreen(page)
    await row(page, 'A-1').tap()
    const words = page.locator('.ProseMirror p').first()
    await words.tap()
    await page.keyboard.press('End')
    await page.keyboard.insertText(' OK')
    await handOff(page)
    await expect(row(page, /^What changed/)).toContainText('1 changed')
    await row(page, /^What changed/).tap()
    await expect(screen(page).locator('ins')).toContainText('OK')
    await expectNoSidewaysScroll(page, 'What changed')
    await expectRows(screen(page).locator('.phone-item'))
    await look(page, `${language}-changed`)
    await bar(page).getByRole('button', { name: /^Back/ }).tap()
    await look(page, `${language}-hand-off`)
    const two = await makeFolder(page)
    const again = await openFile(page, join(two.at, 'start.html'))
    await expect(again.locator('ins')).toContainText('OK')
    await lookAt(again, `${language}-phone-foldertwo`)
  })

  test(`${language}: the sheet that came back, and the ad that was refused`, async ({ page }) => {
    test.setTimeout(120_000)
    await openFolder(page, language)
    await handOff(page, YUSUF[language])
    const { at } = await makeFolder(page)
    const said = sheetBack(join(at, 'ads.csv'), language, { 'A-1-EN': [APPROVED[language], '', '4,140', '46'], 'B-1-AR': [...REFUSED[language], '', ''] })
    await bar(page).getByRole('button', { name: /^Back/ }).tap()
    await toProjectScreen(page)
    await row(page, /^Ads/).tap()
    await expect(bar(page).getByRole('heading', { level: 1, name: 'Ads' })).toBeVisible()
    await expectRows(screen(page).locator('.phone-item'))
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Bring in a sheet' }).tap()])
    await chooser.setFiles({ name: 'results.csv', mimeType: 'text/csv', buffer: Buffer.from(said) })
    const changes = screen(page).getByRole('list', { name: 'Changes' }).getByRole('listitem')
    await expect(changes).toHaveCount(2)
    await expect(changes.first()).toContainText(`Refused: ${REFUSED[language][1]}`)
    await expectNoSidewaysScroll(page, 'the sheet')
    await expectRows(screen(page).locator('.phone-item'))
    await look(page, `${language}-sheet-back`)
    await bar(page).getByRole('button', { name: 'Keep' }).tap()

    const ads = screen(page).getByRole('list', { name: 'Ads' }).getByRole('listitem')
    await expect(ads).toHaveCount(6)
    await expect(ads.first()).toContainText(`Refused: ${REFUSED[language][1]}`)
    await expect(ads.filter({ hasText: 'A-1-EN' })).toContainText('4,140')
    await expectAtTheirOwnEdge(ads.filter({ hasText: 'A-1-AR' }), true)
    await expectAtTheirOwnEdge(ads.filter({ hasText: 'A-1-EN' }), false)
    await expectNoSidewaysScroll(page, 'Ads')
    await look(page, `${language}-ads`)
    await ads.first().locator('.phone-item__main').tap()
    await expect(field(page, 'Reason')).toHaveValue(REFUSED[language][1])
    await look(page, `${language}-ad`)
    // A figure by hand.
    await row(page, 'Add a figure').tap()
    const sheet = page.getByRole('dialog', { name: 'Add a figure' })
    await sheet.getByRole('textbox', { name: 'Name' }).fill('Seen')
    await sheet.getByRole('textbox', { name: 'Figure' }).fill('41,000')
    await sheet.getByRole('button', { name: 'Add' }).tap()
    await expect(field(page, 'Seen')).toHaveValue('41,000')
    // On its page as well, among what is known of it.
    await row(page, 'Open').tap()
    await expect(page.locator('.ProseMirror').first()).toContainText('Out of coffee again?')
  })
}
