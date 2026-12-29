/**
 * SENT, WHAT A CHANGE PASSED OVER, AND WORDS WITH A LAST DAY, ON A TABLET (C9-8, ADR 0259 point 8): the desk's
 * screens by touch, on its side and upright. The desk's walk is `lastDay.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { expectNoSidewaysScroll, expectTargets, selectWordsIn } from './phoneHelpers'
import { TABLET } from './tabletHelpers'
import { catchUpRow, clean, group, LANGUAGES, line, look, openWeek, properties, setDay, told, treeRow, WEEK, words, writing } from './weekSeed'

test.use({ serviceWorkers: 'block', timezoneId: 'Asia/Riyadh' })

const rows = (page: Page, name: string) => group(page, name).locator('.fp-row')
async function find(page: Page, typed: string): Promise<void> {
  await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
  await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
  await page.locator('.fp-view').getByRole('textbox', { name: 'Find', exact: true }).fill(typed)
}

for (const language of LANGUAGES) {
  const w = WEEK[language]

  test(`${language}: sent, passed over, held until Sunday and put back, on its side`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize(TABLET.landscape11)
    await openWeek(page, language, '2027-03-15T14:40:00.000Z')
    await treeRow(page, w.two).tap()
    await properties(page).getByText('Sent', { exact: true }).tap()
    await expect(line(page)).toBeVisible()
    await expectNoSidewaysScroll(page, 'the page that was sent', '.pt-note')
    await look(page, `tablet-${language}-sent`)

    await find(page, w.usual)
    const view = page.locator('.fp-view')
    await view.getByRole('textbox', { name: 'Replace with' }).fill(w.short)
    await view.getByRole('button', { name: 'Until…' }).tap()
    await setDay(view.getByRole('group', { name: 'Until' }).getByLabel('Until'), '2027-03-21')
    await expect(view.getByRole('button', { name: 'Replace 9', exact: true })).toBeVisible()
    await expectTargets(view.locator('.fp-fields'))
    await expectNoSidewaysScroll(page, 'the places', '.pt-note')
    await look(page, `tablet-${language}-until`)
    await clean(page, '.fp-view')
    await view.getByRole('button', { name: 'Replace 9', exact: true }).tap()
    await told(page, /9 places replaced in 8 pages/)

    // The price: email 2 is in the second part, and opens.
    await find(page, w.price)
    await view.getByRole('textbox', { name: 'Replace with' }).fill(w.now)
    const two = rows(page, 'Not changed').filter({ hasText: w.two })
    await expect(two).toContainText('Sent')
    await look(page, `tablet-${language}-not-changed`, ['ink'])
    await two.getByRole('button').first().tap()

    await page.clock.fastForward(6.5 * 86_400_000)
    await catchUpRow(page).tap()
    const due = group(page, 'For you').getByRole('listitem').first()
    await expect(due).toContainText('9 places to put back')
    await expectTargets(due)
    await expectNoSidewaysScroll(page, 'the list', '.pt-note')
    await look(page, `tablet-${language}-to-put-back`)
    await clean(page, '.cu-view')
    await due.getByRole('button', { name: 'Put back', exact: true }).tap()
    await told(page, '9 places put back in 8 pages.')
    for (const id of ['message', 'strings', 'reel', 'ad']) await expect.poll(() => words(page, id), id).not.toContain(w.short)
  })

  test(`${language}: one passage until Tuesday noon, upright`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize(TABLET.portrait11)
    await openWeek(page, language, '2027-03-15T14:40:00.000Z')
    await expect(writing(page)).toBeVisible()
    if (!(await treeRow(page, w.page).isVisible())) await page.locator('.phone-bar').getByRole('button', { name: /sidebar|navigator/i }).first().tap()
    await treeRow(page, w.page).tap()
    await writing(page).getByText(w.order).first().tap()
    await selectWordsIn(page, '.ProseMirror', w.thisWeek)
    await page.locator('.phone-bar').getByRole('button', { name: 'More' }).first().tap()
    await page.getByRole('menuitem', { name: 'Change until…' }).tap()
    const window = page.getByRole('dialog', { name: 'Change until' })
    await expect(window.getByLabel('Now')).toHaveValue(w.thisWeek)
    await window.getByLabel('After').fill(w.nextWeek)
    await setDay(window.getByLabel('Until', { exact: true }), '2027-03-16')
    await window.getByLabel('Hour').fill('12:00')
    await expectTargets(window)
    await expectNoSidewaysScroll(page, 'the window', '.pt-note, .pt-label')
    await look(page, `tablet-${language}-change-until`)
    await clean(page, '[role=dialog]')
    await window.getByRole('button', { name: 'Change', exact: true }).tap()
    await expect(writing(page).locator('.ut-mark')).toHaveText(w.thisWeek)
  })
}
