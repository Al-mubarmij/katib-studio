/**
 * THE SECOND ROUND ON A PHONE (ADR 0259): the copy's window as a sheet, where a page came from, a price no fact holds in
 * the review, and what went live against what was approved. The desk's walk, with every job to its end, is
 * `secondRound.spec.ts`. Records: `reference/patterns/duplicating-a-project.md`, `two-versions-beside-each-other.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { noViolations } from './factsHelpers'
import { sideOf } from './gigSeed'
import { openDocumentMore, writing } from './phoneDocument'
import { expectNoSidewaysScroll, expectTargets, openProjectRow, toProjectScreen } from './phoneHelpers'
import { LANGUAGES, PRICE } from './priceSaidTwiceSeed'
import { duplicateWindow, kept, landingOf, look, ROUND, writeRound } from './secondRoundSeed'

test.use({ serviceWorkers: 'block' })
const row = (page: Page, name: string | RegExp) => page.locator('.phone-item__main').filter({ hasText: name, visible: true }).first()
const inLibrary = (page: Page, title: string) => page.locator('.phone-item').filter({ hasText: title }).first()

for (const language of LANGUAGES) {
  const landing = landingOf(language)
  const title = PRICE.project[language]

  test(`${language}: the second round brings what is chosen, and says where it came from`, async ({ page }) => {
    await writeRound(page, language)
    const before = (await kept(page))[title]
    await inLibrary(page, title).getByRole('button', { name: `More actions for ${title}` }).tap()
    await page.getByRole('menuitem', { name: 'Duplicate', exact: true }).tap()
    const window = duplicateWindow(page)
    await expect(window.getByRole('checkbox', { name: new RegExp(ROUND.offer) })).not.toBeChecked()
    await expect(window.getByRole('checkbox', { name: new RegExp(PRICE.name) })).toBeChecked()
    await expectNoSidewaysScroll(page, 'Duplicate project')
    // A tick is pressed by its whole row.
    for (const label of await window.locator('label.share-check').all()) expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
    await look(page, `${language}-duplicate`)
    await noViolations(page, '[role="dialog"]')
    await window.getByRole('textbox', { name: 'Name' }).fill(ROUND.second[language])
    await window.getByRole('checkbox', { name: /^Open questions/ }).tap()
    await window.getByRole('checkbox', { name: new RegExp(language === 'ar' ? 'الإعلانات' : 'The ads') }).tap()
    await look(page, `${language}-duplicate-chosen`, ['paper'])
    await page.getByRole('button', { name: 'Duplicate', exact: true }).filter({ visible: true }).last().tap()
    await expect(window).toHaveCount(0)
    await expect(inLibrary(page, ROUND.second[language])).toBeVisible()
    const after = await kept(page)
    expect(after[title]).toEqual(before)
    expect(after[ROUND.second[language]]).toMatchObject({ facts: ['price'] })
    expect(after[ROUND.second[language]]!.pages).toHaveLength(before!.pages.length - 4)

    await row(page, ROUND.second[language]).tap()
    await row(page, landing.title).tap()
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Properties' }).tap()
    const from = row(page, 'Copied from')
    await from.scrollIntoViewIfNeeded()
    await expect(from).toContainText(title)
    await look(page, `${language}-copied-from`)
    await from.tap()
    await expect(writing(page)).toContainText(PRICE.now[language])
    await expect.poll(() => page.locator('.phone-bar:visible').first().innerText()).not.toContain(ROUND.second[language])
  })

  test(`${language}: a price that no fact holds is named and made right`, async ({ page }) => {
    await writeRound(page, language, { wrong: true })
    await row(page, title).tap()
    await row(page, landing.title).tap()
    await openDocumentMore(page)
    await page.getByRole('menuitem', { name: 'Review writing' }).tap()
    const sheet = page.locator('.phone-review')
    await sheet.locator('.phone-item').filter({ hasText: /^Facts/ }).getByRole('button').first().tap()
    const mine = sheet.locator('.phone-sheet__body .phone-item').first()
    await expect(mine).toContainText(ROUND.wrong[language])
    await look(page, `${language}-number`)
    await mine.getByRole('button').first().tap()
    const accept = page.getByRole('button', { name: `Accept “${PRICE.now[language]}”`, exact: true })
    await expect(accept).toBeVisible()
    await look(page, `${language}-number-bar`, ['ink'])
    await accept.tap()
    await expect(writing(page)).toContainText(PRICE.now[language])
    await expect(writing(page)).not.toContainText(ROUND.wrong[language])
  })

  test(`${language}: what went live against what was approved`, async ({ page }) => {
    await writeRound(page, language)
    await row(page, title).tap()
    await row(page, landing.title).tap()
    await expect(writing(page)).toContainText(PRICE.now[language])
    await toProjectScreen(page)
    await openProjectRow(page, 'Materials')
    await row(page, ROUND.live[language]).tap()
    await page.locator('.phone-material > .phone-bar').getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).tap()
    const live = page.locator('.lw-page').filter({ visible: true })
    const put = live.getByRole('button', { name: `Put in the page: ${ROUND.changed[language]}` })
    await expect(put).toBeVisible()
    expect(await sideOf(live.locator('.lw-line').first())).toBe(language === 'ar' ? 'right' : 'left')
    await expectNoSidewaysScroll(page, 'the live words')
    await expectTargets(live)
    await look(page, `${language}-live`)
    await noViolations(page, '.phone-material')
    await put.tap()
    await expect(put).toHaveCount(0)
    await page.locator('.phone-material > .phone-bar').getByRole('button', { name: 'Back to Materials' }).tap()
    await page.locator('.phone-materials .phone-bar').getByRole('button', { name: /^Back to/ }).tap()
    await row(page, landing.title).tap()
    await expect(writing(page)).toContainText(ROUND.changed[language])
    // And over the page, as a source is read there.
    await toProjectScreen(page)
    await openProjectRow(page, 'Materials')
    await page.locator('.phone-item').filter({ hasText: ROUND.live[language] }).getByRole('button', { name: /^More actions/ }).tap()
    await page.getByRole('menuitem', { name: /^Read beside the/ }).tap()
    const beside = page.locator('.phone-material-beside')
    await beside.getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).tap()
    await expect(live.getByText('Missing here').first()).toBeVisible()
    await look(page, `${language}-live-over-the-page`)
  })
}
