/**
 * THE CLIENT'S ANSWER ON EACH POST, ON A TABLET (C10-8, ADR 0258 point 15): the month held upright and on its
 * side, and the window it is sent from. The walks are `phone-approve-posts.spec.ts` and `approvePosts.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { approves, asksFor, client, count, fillWindow, LANGUAGES, later, MINUTE, newPages, noura, openProject, post, press, sending, shot, titleOf, toMarch, WORDS } from './approvePostsHelpers'
import { expectTargets } from './phoneHelpers'
import { card, openSending, sideways } from './postingSheetHelpers'
import { TABLET } from './tabletHelpers'

for (const language of LANGUAGES)
  test(`${language}: sent and answered on a tablet`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const w = WORDS[language]
    const use = test.info().project.use
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language, { ...use, viewport: TABLET.landscape11 })
    await openProject(writer, language)
    await toMarch(writer)
    const window = await openSending(writer)
    await window.getByLabel('Page', { exact: true }).selectOption('approve')
    for (const row of (await window.getByRole('group', { name: 'Posts' }).locator('label').all()).slice(0, 4)) expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
    await shot(writer, `${language}-window`)
    const url = await fillWindow(writer, w.lina)
    await sending(writer).getByRole('button', { name: 'Close' }).tap()
    const { page: lina } = await client(browser, pages, url, language, { ...use, viewport: { width: 744, height: 1133 } })
    await shot(lina, `${language}-upright`)
    await approves(lina, 1, language, w.lina)
    await lina.setViewportSize({ width: 1133, height: 744 })
    await asksFor(lina, 7, language, w.asks)
    await expect(count(lina, w.change)).toContainText('1')
    await expectTargets(post(lina, 8))
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
    await press(post(lina, 15), w.next).tap()
    await expect(post(lina, 15).getByText(w.slide(2), { exact: true })).toBeInViewport({ ratio: 0.9 })
    await shot(lina, `${language}-on-its-side`)
    await later(pages, 2 * MINUTE, writer)
    await writer.evaluate(() => globalThis.dispatchEvent(new Event('focus')))
    await expect(writer.getByText(/is approved\. A change is requested on/)).toBeVisible()
    await expect(card(writer, titleOf(0)).getByRole('img', { name: 'Approved' })).toBeVisible()
    await shot(writer, `${language}-calendar`)
  })
