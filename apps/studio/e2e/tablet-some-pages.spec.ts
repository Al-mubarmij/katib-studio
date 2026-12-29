/**
 * SOME PAGES, UNTIL A DAY, ON A TABLET (C9-12, ADR 0259 point 10): the desk's window by touch, on its side and
 * upright, and what somebody with a folder and the facts has. The desk's walks are `somePages.spec.ts` and
 * `somePagesPeople.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { expectNoSidewaysScroll, expectRows, MIN_TARGET } from './phoneHelpers'
import { comeIn, day, LANGUAGES, onlyThese, picture, sharedLaunch, W, written } from './somePagesSeed'
import { TABLET } from './tabletHelpers'
import { treeRow } from './twoLanguagesSeed'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  const w = W[language]
  test(`${language}: Sami is let into a folder and the facts until a day`, async ({ browser, baseURL }, info) => {
    test.setTimeout(150_000)
    const look = (page: Page, name: string) => picture(page, `${info.project.name}-${language}-${name}`)
    const all = await sharedLaunch(baseURL, language)
    const one = await comeIn(browser, all, all.noura, language, { ...info.project.use, viewport: TABLET.landscape11 })
    await expect(written(one)).toBeVisible({ timeout: 30_000 })
    await one.getByRole('button', { name: 'More' }).nth(1).tap()
    await one.waitForTimeout(300)
    await one.getByRole('menuitem', { name: 'Share…', exact: true }).tap()
    const share = one.getByRole('dialog', { name: /^Share/ })
    await share.getByLabel('Add people by email').fill('sami@example.com')
    await share.getByRole('combobox', { name: 'Pages' }).selectOption('some')
    for (const name of ['Facts', w.emails]) await share.locator('.share-pages label', { hasText: name }).tap()
    await share.getByRole('button', { name: 'Until…' }).tap()
    await share.locator('input[type="date"]').fill(day(3))
    // A box is ticked by its whole row.
    await expectRows(share.locator('.share-pages .share-check'), MIN_TARGET)
    await expectNoSidewaysScroll(one, 'the pages to choose', '.pt-note, .pt-label')
    await look(one, '1-inviting')
    await one.setViewportSize({ width: 744, height: 1133 })
    await expectNoSidewaysScroll(one, 'the pages to choose, upright', '.pt-note, .pt-label')
    await look(one, '2-inviting-upright')
    await share.getByRole('button', { name: 'Send' }).tap()
    await expect(share.locator('li', { hasText: 'sami@example.com' })).toContainText(/2 pages, Facts · until/)
    await look(one, '3-his-row')

    const two = await comeIn(browser, all, all.sami, language, { ...info.project.use, viewport: TABLET.landscape11 })
    await expect(written(two)).toBeVisible({ timeout: 30_000 })
    await expect(treeRow(two, w.emails)).toBeVisible()
    await expect(treeRow(two, w.message)).toHaveCount(0)
    await look(two, '4-his-project')
    await onlyThese(two, all.server, language, ['four', 'five'])
    for (const page of [one, two]) await page.context().close()
    all.server.close()
  })
}
