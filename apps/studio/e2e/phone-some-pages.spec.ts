/**
 * SOME PAGES, UNTIL A DAY, ON A PHONE (C9-12, ADR 0259 point 10): Noura lets Tareq into the ideas alone from
 * the Share sheet, then until a day from his row; he opens them in a taxi (job 11 of
 * `reference/copywriting-studio/08-one-real-job.md`), and his day passes. The desk's walks are
 * `somePages.spec.ts` and `somePagesPeople.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore } from './phoneDocument'
import { docked, expectInsideWindow, expectNoSidewaysScroll, expectRows, MIN_TARGET, openProjectRow, toProjectScreen } from './phoneHelpers'
import { comeIn, day, dayEnds, LANGUAGES, onlyThese, picture, sharedLaunch, some, W, written } from './somePagesSeed'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  const w = W[language]
  test(`${language}: Dana is let into the ideas until a day, and reads them on a phone`, async ({ browser, baseURL }, info) => {
    test.setTimeout(180_000)
    const look = (page: Page, name: string) => picture(page, `${info.project.name}-${language}-${name}`)
    const all = await sharedLaunch(baseURL, language)
    const one = await comeIn(browser, all, all.noura, language, info.project.use)
    await expect(one.locator('.phone-project-screen')).toBeVisible({ timeout: 30_000 })
    await toProjectScreen(one)
    await one.getByRole('button', { name: 'More', exact: true }).tap()
    await one.waitForTimeout(300)
    await one.getByRole('menuitem', { name: 'Share…' }).tap()
    const sheet = one.getByRole('dialog', { name: /^Share/ })
    await sheet.getByLabel('Add people by email').fill('dana@example.com')
    await sheet.getByRole('combobox', { name: 'Role', exact: true }).selectOption('commenter')
    await sheet.getByRole('combobox', { name: 'Pages' }).selectOption('some')
    const box = sheet.locator('.share-pages label', { hasText: w.ideas })
    await box.scrollIntoViewIfNeeded()
    await box.tap()
    await expect(box.getByRole('checkbox')).toBeChecked()
    // A box is ticked by its whole row.
    await expectRows(sheet.locator('.share-pages .share-check'), MIN_TARGET)
    await expectNoSidewaysScroll(one, 'the pages to choose')
    await look(one, '1-inviting')
    await sheet.getByRole('button', { name: 'Send' }).tap()
    const row = sheet.locator('li', { hasText: 'dana@example.com' })
    await expect(row).toContainText('1 page')
    // Her last day, from the menu of her row.
    await row.getByRole('combobox').selectOption({ label: 'Until…' })
    await sheet.getByRole('button', { name: 'Until…' }).tap()
    await sheet.locator('input[type="date"]').fill(day(3))
    await look(one, '2-until')
    await sheet.getByRole('button', { name: 'Save' }).tap()
    await expect(row).toContainText(/1 page · until/)
    await expectInsideWindow(one, [row])
    await look(one, '3-her-row')

    const two = await comeIn(browser, all, all.dana, language, info.project.use)
    await expect(two.getByText(w.ideas).filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 })
    await toProjectScreen(two)
    const list = two.locator('.phone-project-screen')
    await expect(list).toContainText(w.ideas)
    for (const name of [w.fee, w.scraps, w.message, 'Brief', 'Sequence', 'Calendar', 'Materials']) await expect(list.getByText(name, { exact: true })).toHaveCount(0)
    await expectNoSidewaysScroll(two, 'her project')
    await look(two, '4-her-project')
    await openProjectRow(two, w.ideas)
    await expect(written(two)).toContainText(w.said.ideas)
    await look(two, '5-the-ideas')
    await onlyThese(two, all.server, language, ['ideas'])
    // Her day passes while she has the page before her.
    dayEnds(all, all.dana, 12_000)
    await two.reload()
    await expect(two.locator('.phone-project-screen')).toBeVisible()
    if (!(await written(two).isVisible())) await openProjectRow(two, w.ideas)
    await expect(written(two)).toContainText(w.said.ideas)
    await expect(two.getByRole('dialog', { name: /^You need access/ })).toBeVisible({ timeout: 20_000 })
    await expect(two.getByText(w.said.ideas)).toHaveCount(0)
    await look(two, '6-the-day-passed')
    for (const page of [one, two]) await page.context().close()
    all.server.close()
  })
  test(`${language}: an ad of theirs says where it leads and nothing that came back of it`, async ({ browser, baseURL }, info) => {
    test.setTimeout(120_000)
    const all = await sharedLaunch(baseURL, language, 0, undefined, 'format.google-search-ad')
    await all.server.share(all.id, all.noura, all.sami, 'editor', false, some(['four', 'five']))
    const page = await comeIn(browser, all, all.sami, language, info.project.use)
    await expect(page.locator('.phone-project-screen')).toBeVisible({ timeout: 30_000 })
    await toProjectScreen(page)
    for (const name of ['Ads', 'Hand off', 'Facts']) await expect(page.locator('.phone-project-screen').getByText(name, { exact: true })).toHaveCount(0)
    // Replace is his, in his own pages.
    await page.getByRole('button', { name: 'More', exact: true }).tap()
    await page.waitForTimeout(300)
    await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
    const field = page.getByLabel('Find', { exact: true }).first()
    await field.fill(w.said.five)
    await field.press('Enter')
    await docked(page).getByRole('button', { name: 'Replace…' }).tap()
    const sheet = page.getByRole('dialog', { name: 'Replace' })
    await sheet.getByRole('textbox', { name: 'Replace with' }).fill(w.ask)
    await page.waitForTimeout(400)
    await picture(page, `${info.project.name}-${language}-7-replace`)
    await sheet.getByRole('button', { name: 'Replace 1', exact: true }).tap()
    await expect.poll(() => all.server.textOf(all.id, 'five'), { timeout: 15_000 }).toContain(w.ask)
    await toProjectScreen(page)
    await openProjectRow(page, w.four)
    await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
    const leads = page.getByRole('textbox', { name: 'Leads to' })
    await leads.scrollIntoViewIfNeeded()
    await expect(leads).toBeEditable()
    await expect(page.getByRole('switch', { name: 'Refused' })).toHaveCount(0)
    await expect(page.getByText('Add a figure')).toHaveCount(0)
    await expectNoSidewaysScroll(page, 'Properties of an ad')
    await picture(page, `${info.project.name}-${language}-8-leads-to`)
    await page.context().close()
    all.server.close()
  })
}
