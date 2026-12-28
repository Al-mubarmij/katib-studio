/**
 * THE POSTS, POSTED FROM A TABLET (C10-7, ADR 0258 point 14): the sheet held upright and on its side, and
 * the window it is sent from. The walks are `phone-posting-sheet.spec.ts` and `postingSheet.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { act, box, DAY, LANGUAGES, makeLink, newPages, openCalendar, post, postRow, reader, shot, sideways, writer } from './postingSheetHelpers'
import { expectTargets } from './phoneHelpers'
import { TABLET } from './tabletHelpers'

for (const language of LANGUAGES)
  test(`${language}: sent and posted from on a tablet`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const w = DAY[language]
    const use = test.info().project.use
    const pages = newPages(baseURL)
    const hala = await writer(browser, pages, language, { ...use, viewport: TABLET.landscape11 })
    await openCalendar(hala, language)
    const url = await makeLink(hala, language)
    for (const account of await hala.getByRole('group', { name: 'Accounts' }).locator('label').all()) expect((await account.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
    await shot(hala, `${language}-window`)
    const { page: reem } = await reader(browser, pages, url, language, { ...use, viewport: { width: 744, height: 1133 } })
    await shot(reem, `${language}-days`)
    await postRow(reem, 'open').tap()
    await box(reem, 'open', w.open.boxes[0]).getByRole('button').tap()
    await expect(box(reem, 'open', w.open.boxes[0]).getByRole('button')).toHaveText(w.copied)
    await shot(reem, `${language}-post`)
    await reem.setViewportSize({ width: 1133, height: 744 })
    expect(await sideways(reem)).toBeLessThanOrEqual(0)
    await expectTargets(post(reem, 'open'))
    await act(reem, 'open', w.published).tap()
    await expect(act(reem, 'open', w.undo)).toBeVisible()
  })
