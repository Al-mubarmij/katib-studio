/**
 * SENT, WHAT A CHANGE PASSED OVER, AND WORDS WITH A LAST DAY, ON A PHONE (C9-8, ADR 0259 point 8; jobs 42, 43, 46
 * and 47 of the campaign): Noura is on her way home when the roaster breaks. The desk's walk is `lastDay.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore } from './phoneDocument'
import { bar, chooseAnswer, docked, expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectRow, selectWordsIn, toProjectScreen } from './phoneHelpers'
import { clean, kept, LANGUAGES, line, look, openWeek, setDay, told, WEEK, words, writing } from './weekSeed'

test.use({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', timezoneId: 'Asia/Riyadh' })

const places = (page: Page, name: string) => page.getByRole('region', { name, exact: true }).locator('.phone-item')
const lines = (page: Page, name: string) => page.getByRole('list', { name }).getByRole('listitem')
const sheetOf = (page: Page, name: string) => page.getByRole('dialog', { name })
async function find(page: Page, typed: string): Promise<void> {
  await page.locator('.phone-bar').first().getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
  await expect(bar(page).getByRole('heading', { level: 1, name: 'Find in project' })).toBeVisible()
  const field = page.getByLabel('Find', { exact: true }).first()
  await field.fill(typed)
  await field.press('Enter')
}

for (const language of LANGUAGES) {
  const w = WEEK[language]

  test(`${language}: email 2 marked sent, and the new price passes it over`, async ({ page }) => {
    test.setTimeout(150_000)
    await openWeek(page, language, '2027-03-07T17:15:00.000Z')
    await toProjectScreen(page)
    await openProjectRow(page, w.two)
    await expect(writing(page)).toContainText(w.sentWords)
    await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
    const status = page.locator('.phone-sheet .phone-item').filter({ hasText: /^Status/ }).first()
    await status.scrollIntoViewIfNeeded()
    await status.getByRole('button').tap()
    await chooseAnswer(page, 'Sent')
    await expect(status).toContainText('Sent')
    await expect(page.locator('.phone-sheet .wt-phone-words')).toContainText(w.sentWords)
    await page.waitForTimeout(400)
    await expectTargets(page.locator('.phone-sheet .phone-item').filter({ hasText: /^Status/ }))
    await look(page, `phone-${language}-sent-properties`)
    await clean(page, '.phone-sheet')
    await page.getByRole('button', { name: 'Hide properties' }).filter({ visible: true }).tap()
    await expect(line(page)).toBeVisible()
    await expectNoSidewaysScroll(page, 'the page that was sent')
    await look(page, `phone-${language}-sent`)

    await toProjectScreen(page)
    await find(page, w.price)
    await expect(page.getByRole('region', { name: 'Not changed' })).toHaveCount(0)
    await docked(page).getByRole('button', { name: 'Replace…' }).tap()
    const sheet = sheetOf(page, 'Replace')
    await sheet.getByRole('textbox', { name: 'Replace with' }).fill(w.now)
    await expect(sheet.getByRole('button', { name: `Replace ${language === 'ar' ? 2 : 1}`, exact: true })).toBeVisible()
    await expectTargets(sheet)
    await sheet.getByRole('button', { name: /^Replace \d$/ }).tap()
    await told(page, /places? replaced in/)
    const passed = places(page, 'Not changed')
    await expect(passed.filter({ hasText: w.two })).toContainText('Sent')
    if (language === 'en') {
      // The one in other capitals is left over, and changes by a tap and one press more.
      const loud = passed.filter({ hasText: w.page })
      await expect(loud).toContainText('Other capitals')
      await loud.locator('.phone-item__main').tap()
      await expectTargets(page.getByRole('region', { name: 'Not changed' }))
      await look(page, `phone-${language}-not-changed`)
      await clean(page, '.phone-instrument')
      await docked(page).getByRole('button', { name: 'Replace…' }).tap()
      await sheet.getByRole('button', { name: 'Replace 1', exact: true }).tap()
    } else {
      await look(page, `phone-${language}-not-changed`)
      await clean(page, '.phone-instrument')
    }
    await expect.poll(() => words(page, 'page')).toContain(w.nowLoud)
    expect(await words(page, 'email-2')).toBe(w.sentWords)
    await expectNoSidewaysScroll(page, 'what was not changed')
    // It opens where it is.
    await passed.filter({ hasText: w.two }).getByRole('button').last().tap()
    await expect(line(page)).toBeVisible()
    await expect.poll(async () => (await kept(page, 'email-2')).episodeStage).toBe('sent')
  })

  test(`${language}: another day until Sunday, and Monday it is put back`, async ({ page }) => {
    test.setTimeout(150_000)
    await openWeek(page, language, '2027-03-15T14:40:00.000Z', { sent: true })
    await toProjectScreen(page)
    await find(page, w.usual)
    await docked(page).getByRole('button', { name: 'Replace…' }).tap()
    const sheet = sheetOf(page, 'Replace')
    await sheet.getByRole('textbox', { name: 'Replace with' }).fill(w.short)
    await setDay(sheet.getByLabel('Until', { exact: true }).locator('visible=true').last(), '2027-03-21')
    await expect(sheet.getByLabel('Hour', { exact: true })).toBeAttached()
    await expectTargets(sheet)
    await expectInsideWindow(page)
    await look(page, `phone-${language}-until`)
    await clean(page, '.phone-sheet')
    await sheet.getByRole('button', { name: 'Replace 9', exact: true }).tap()
    await told(page, /9 places replaced in 8 pages/)
    await expect.poll(() => words(page, 'strings')).toContain(w.short)

    // On its page, and in its Properties.
    await toProjectScreen(page)
    await expect(page.getByRole('region', { name: 'Catch up' })).toContainText('9 places')
    await openProjectRow(page, w.phone)
    await expect(writing(page).locator('.ut-mark')).toHaveText(w.short)
    await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
    const held = page.locator('.phone-sheet').last().locator('.phone-group').filter({ hasText: /^Until / })
    await held.scrollIntoViewIfNeeded()
    await expect(page.locator('.phone-sheet').last()).toContainText(w.usual)
    await page.waitForTimeout(400)
    await expectTargets(held)
    await look(page, `phone-${language}-held`)
    await clean(page, '.phone-sheet')
    await page.getByRole('button', { name: 'Hide properties' }).filter({ visible: true }).tap()

    // Monday the 22nd: over the project's own lists, first of all.
    await page.clock.fastForward(6.5 * 86_400_000)
    await toProjectScreen(page)
    const due = lines(page, 'For you').first()
    await expect(due).toContainText('9 places to put back')
    await expectTargets(page.getByRole('region', { name: 'Catch up' }))
    await expectNoSidewaysScroll(page, 'the project’s screen')
    await look(page, `phone-${language}-to-put-back`)
    await clean(page, '.phone-project-screen')
    // The whole list has each place under its line.
    await due.getByRole('button').first().tap()
    await expect(page.getByRole('heading', { level: 1, name: 'Catch up' })).toBeVisible()
    await expect(page.locator('.cu-place')).toHaveCount(9)
    await expectTargets(page.locator('.phone-instrument'))
    await expectNoSidewaysScroll(page, 'the whole list')
    await look(page, `phone-${language}-places`)
    await clean(page, '.phone-instrument')
    await lines(page, 'For you').first().getByRole('button', { name: 'Put back', exact: true }).tap()
    await told(page, '9 places put back in 8 pages.')
    for (const id of ['message', 'strings', 'reel', 'ad']) await expect.poll(() => words(page, id), id).not.toContain(w.short)
    // One Undo.
    await page.getByRole('button', { name: 'Undo', exact: true }).filter({ visible: true }).first().tap()
    await expect.poll(() => words(page, 'strings')).toContain(w.short)
  })

  test(`${language}: one passage until Tuesday noon, from the bar over the keyboard`, async ({ page }) => {
    test.setTimeout(120_000)
    await openWeek(page, language, '2027-03-15T14:40:00.000Z')
    await toProjectScreen(page)
    await openProjectRow(page, w.page)
    await writing(page).getByText(w.order).first().tap()
    await selectWordsIn(page, '.ProseMirror', w.thisWeek)
    await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
    const act = page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Change until…' })
    await act.scrollIntoViewIfNeeded()
    await act.tap()
    const sheet = sheetOf(page, 'Change until')
    await expect(sheet.getByLabel('Now')).toHaveValue(w.thisWeek)
    await sheet.getByLabel('After').fill(w.nextWeek)
    await setDay(sheet.getByLabel('Until', { exact: true }).locator('visible=true').last(), '2027-03-16')
    await sheet.getByLabel('Hour', { exact: true }).fill('12:00')
    await expectTargets(sheet)
    await expectInsideWindow(page)
    await look(page, `phone-${language}-change-until`)
    await clean(page, '.phone-sheet')
    await sheet.getByRole('button', { name: 'Change', exact: true }).filter({ visible: true }).tap()
    await expect(writing(page).locator('.ut-mark')).toHaveText(w.thisWeek)
    await expect(writing(page)).toContainText(w.order)
  })
}
