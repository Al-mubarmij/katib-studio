/**
 * SENT, WHAT A CHANGE PASSED OVER, AND WORDS WITH A LAST DAY, at the desk (C9-8, ADR 0259 point 8): jobs 42 and
 * 43, the night the price changes after email 2 went out; job 46, the week the roaster broke; and job 47,
 * Tuesday noon. Two people are in `lastDayShared.spec.ts`; the phone's walk is `phone-last-day.spec.ts` and the
 * tablet's `tablet-last-day.spec.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { extractZip } from './helpers'
import { after, catchUpRow, clean, group, kept, LANGUAGES, line, look, menu, openWeek, plain, properties, select, setDay, told, treeRow, WEEK, words, writing } from './weekSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', timezoneId: 'Asia/Riyadh' })

const rows = (page: Page, name: string) => group(page, name).locator('.fp-row')
const button = (page: Page, name: string | RegExp) => page.locator('.fp-view').getByRole('button', { name, exact: typeof name === 'string' })
const find = async (page: Page, typed: string) => {
  await menu(page, 'Edit', 'Find in project')
  await expect(page.getByRole('textbox', { name: 'Find', exact: true })).toBeFocused()
  await page.keyboard.type(typed, { delay: 30 })
}
const SIDE = { en: 'left', ar: 'right' } as const

for (const language of LANGUAGES) {
  const w = WEEK[language]

  test(`${language}: email 2 is shown as it was sent, and the new price passes it over`, async ({ page }) => {
    test.setTimeout(150_000)
    // Sunday the 7th, 20:15.
    await openWeek(page, language, '2027-03-07T17:15:00.000Z')
    await treeRow(page, w.two).click()
    await expect(writing(page)).toContainText(w.sentWords)
    // ONE PRESS, with its day.
    await properties(page).getByText('Sent', { exact: true }).click()
    await expect(line(page)).toBeVisible()
    const said = await plain(line(page))
    // On the side the writing starts from, level with it.
    const edge = (of: Locator) => of.evaluate((one, side) => Math.round(one.getBoundingClientRect()[side]), SIDE[language])
    expect(Math.abs((await edge(line(page).locator('bdi'))) - (await edge(writing(page).locator('.pc-para').filter({ hasText: w.sentWords }).first())))).toBeLessThanOrEqual(1)
    expect(said).toMatch(language === 'ar' ? /^Sent، الأحد، 7 مارس، 09:00$/ : /^Sent, Sunday, March 7, 09:00$/)
    await menu(page, 'File', 'Save')
    await expect.poll(async () => (await kept(page, 'email-2')).episodeStage).toBe('sent')
    const card = properties(page).getByRole('region', { name: 'As it was sent' })
    await card.scrollIntoViewIfNeeded()
    await expect(card).toContainText(w.sentWords)
    await clean(page, '.ed-insp')
    await look(page, `desk-${language}-sent`)

    // THE NEW PRICE. What stays is said before it, each in its line with why.
    await find(page, w.price)
    await expect(rows(page, w.three)).toHaveCount(1)
    await expect(group(page, 'Not changed')).toHaveCount(0)
    await page.getByRole('textbox', { name: 'Replace with' }).fill(w.now)
    const passed = rows(page, 'Not changed')
    await expect(passed.filter({ hasText: w.two })).toContainText('Sent')
    await expect(passed.filter({ hasText: w.two }).getByRole('checkbox')).toHaveCount(0)
    await expect(passed.filter({ hasText: w.old })).toContainText('Published')
    if (language === 'en') {
      const loud = passed.filter({ hasText: w.page })
      await expect(loud.getByRole('checkbox')).not.toBeChecked()
      await expect(loud).toContainText('Other capitals')
      await loud.getByRole('checkbox').check()
      await expect(loud.locator('ins')).toHaveText('109')
    }
    await clean(page, '.fp-view')
    await look(page, `desk-${language}-not-changed`)
    await button(page, /^Replace \d+$/).click()
    await told(page, /2 places replaced in 2 pages/)
    await expect.poll(() => words(page, 'page')).toContain(w.nowLoud)
    expect(await words(page, 'email-2')).toBe(w.sentWords)
    expect(await words(page, 'old')).toContain(w.price)
    // After it, the same list says what stayed.
    await expect(rows(page, 'Not changed').filter({ hasText: w.two })).toBeVisible()

    // SHE OPENS IT, and somebody types in it: the line says so, and Compare shows what differs.
    await rows(page, 'Not changed').filter({ hasText: w.two }).getByRole('button').first().click()
    await properties(page).getByRole('button', { name: /^Open/ }).first().click()
    await expect(line(page)).toBeVisible()
    await expect(line(page)).not.toContainText('Changed')
    await after(page, w.sentWords.slice(0, 7))
    await page.keyboard.type('x', { delay: 50 })
    await expect(line(page)).toContainText('Changed since it was sent')
    await expect(card).toContainText(w.sentWords)
    await clean(page, '.wt-line')
    await look(page, `desk-${language}-changed-since`)
    await line(page).getByRole('button', { name: 'Compare' }).click()
    await expect(page.getByRole('main').locator('del, ins').filter({ hasText: 'x' }).first()).toBeVisible()
    await look(page, `desk-${language}-compare-sent`, ['ink'])
  })

  test(`${language}: for this week, nine places say another day, and next week the usual one is back`, async ({ page }) => {
    test.setTimeout(180_000)
    // Monday the 15th, 17:40.
    await openWeek(page, language, '2027-03-15T14:40:00.000Z', { sent: true })
    await expect(writing(page)).toBeVisible()
    await expect(catchUpRow(page)).toHaveCount(0)
    await find(page, w.usual)
    await page.getByRole('textbox', { name: 'Replace with' }).fill(w.short)
    await button(page, 'Until…').click()
    const until = page.getByRole('group', { name: 'Until' })
    await setDay(until.getByLabel('Until'), '2027-03-21')
    await expect(rows(page, 'Not changed')).toHaveCount(1)
    await clean(page, '.fp-view')
    await look(page, `desk-${language}-until`)
    await button(page, 'Replace 9').click()
    await told(page, /9 places replaced in 8 pages/)
    await expect.poll(() => words(page, 'strings')).toContain(w.short)
    await expect.poll(() => words(page, 'reel')).toContain(w.short)

    // On its page: the mark, the usual words, and the day. This one is written again before the week is over.
    await treeRow(page, w.message).click()
    await expect(writing(page).locator('.ut-mark')).toHaveText(w.short)
    const card = properties(page).getByRole('region', { name: 'Until a day' })
    await card.scrollIntoViewIfNeeded()
    await expect(card).toContainText(w.usual)
    await expect(card).toContainText(language === 'ar' ? 'الأحد، 21 مارس' : 'Sunday, March 21')
    await clean(page, '.ed-insp')
    await look(page, `desk-${language}-held`)
    await select(page, w.short)
    await page.keyboard.type(w.other, { delay: 30 })
    await menu(page, 'File', 'Save')
    await expect.poll(() => words(page, 'message')).toContain(w.other)

    // Until the day it is one line of Catch up, and nothing is asked for.
    await expect(catchUpRow(page)).toHaveText('Catch up')
    await catchUpRow(page).click()
    await expect(group(page, 'Until a day').getByRole('listitem')).toHaveCount(1)
    await expect(group(page, 'Until a day')).toContainText('9 places')
    await expect(group(page, 'For you')).toHaveCount(0)
    await look(page, `desk-${language}-before-the-day`, ['ink'])

    // MONDAY THE 22nd. Two lines: eight that go back, and the one that is hers to choose.
    await page.clock.fastForward(6.5 * 86_400_000)
    await expect(catchUpRow(page)).toHaveText('Catch up2')
    const lines = group(page, 'For you').getByRole('listitem')
    await expect(lines).toHaveCount(2)
    await expect(lines.first()).toContainText('8 places to put back')
    await expect(lines.nth(1)).toContainText('written since')
    expect(await words(page, 'strings')).toContain(w.short)
    await lines.first().getByRole('button').first().focus()
    await expect(properties(page).getByRole('region', { name: 'Until a day' }).locator('.cu-place-go')).toHaveCount(8)
    expect(await page.locator('.cu-place-words').first().evaluate((one) => getComputedStyle(one).textAlign === 'start' && getComputedStyle(one).direction)).toBe(SIDE[language] === 'left' ? 'ltr' : 'rtl')
    await clean(page, '.cu-view')
    await clean(page, '.ed-insp')
    await look(page, `desk-${language}-to-put-back`)
    await lines.first().getByRole('button', { name: 'Put back', exact: true }).click()
    await told(page, '8 places put back in 7 pages.')
    for (const id of ['email-3', 'email-4', 'phone', 'page', 'ad', 'strings', 'reel']) await expect.poll(() => words(page, id), id).not.toContain(w.short)
    expect(await words(page, 'strings')).toContain(w.usual)
    await expect(lines).toHaveCount(1)
    // One Undo takes all of it back, and one Redo puts it back again.
    await page.keyboard.press('ControlOrMeta+z')
    await expect.poll(() => words(page, 'strings')).toContain(w.short)
    await expect(lines).toHaveCount(2)
    await page.keyboard.press('ControlOrMeta+Shift+z')
    await expect.poll(() => words(page, 'strings')).toContain(w.usual)
    // Both wordings, and she keeps hers.
    await expect(lines).toHaveCount(1)
    await expect(lines.first()).toContainText(w.usual)
    await lines.first().getByRole('button', { name: 'Keep', exact: true }).click()
    await told(page, 'Kept as it is.')
    await expect(page.getByRole('main').getByText('Nothing waits for you.')).toBeVisible()
    await expect.poll(() => words(page, 'message')).toContain(w.other)
    // Opened again, nothing of it is left.
    await treeRow(page, w.phone).click()
    await expect(writing(page)).toContainText(w.usual)
    await expect(writing(page).locator('.ut-mark')).toHaveCount(0)
    await expect(catchUpRow(page)).toHaveCount(0)
  })

  test(`${language}: "this week" until Tuesday noon, handed over with "next week" and the hour`, async ({ page }) => {
    test.setTimeout(150_000)
    await openWeek(page, language, '2027-03-15T14:40:00.000Z')
    await treeRow(page, w.page).click()
    await select(page, w.thisWeek)
    await menu(page, 'Edit', 'Change until…')
    const window = page.getByRole('dialog', { name: 'Change until' })
    await expect(window.getByLabel('Now')).toHaveValue(w.thisWeek)
    await expect(window.getByRole('button', { name: 'Change', exact: true })).toBeDisabled()
    await window.getByLabel('After').fill(w.nextWeek)
    await setDay(window.getByLabel('Until'), '2027-03-16')
    await window.getByLabel('Hour').fill('12:00')
    await clean(page, '[role=dialog]')
    await look(page, `desk-${language}-change-until`)
    await window.getByRole('button', { name: 'Change', exact: true }).click()
    await expect(window).toHaveCount(0)
    await expect(writing(page).locator('.ut-mark')).toHaveText(w.thisWeek)
    await expect(writing(page)).toContainText(w.order)

    // The folder Sara gets says both, and the hour.
    await menu(page, 'File', 'Save')
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    const saved = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Make the folder' }).click()
    const folder = test.info().outputPath('folder')
    extractZip((await (await saved).path()), folder)
    const said = readdirSync(folder, { recursive: true, withFileTypes: true }).filter((one) => one.isFile() && /^(pages\.html|strings\.csv)$/.test(one.name)).map((one) => readFileSync(join(one.parentPath, one.name), 'utf8').replace(/[\u2066-\u2069]/g, ''))
    const both = language === 'ar' ? `حتى الثلاثاء، ١٦ مارس، ١٢:٠٠: «${w.thisWeek}». وبعده: «${w.nextWeek}».` : `Until Tuesday, March 16, 12:00: “${w.thisWeek}”. After: “${w.nextWeek}”.`
    expect(said.filter((text) => text.includes(both))).toHaveLength(2)

    // 12:01.
    await page.clock.fastForward(18.4 * 3_600_000)
    await expect(catchUpRow(page)).toHaveText('Catch up1')
    await catchUpRow(page).click()
    const first = group(page, 'For you').getByRole('listitem').first()
    await expect(first).toContainText('1 place to put back')
    await expect(first).toContainText(w.nextWeek)
    await first.getByRole('button', { name: 'Put back', exact: true }).click()
    await treeRow(page, w.page).click()
    await expect(writing(page)).toContainText(w.nextWeek)
    await expect(writing(page).locator('.ut-mark')).toHaveCount(0)
    await menu(page, 'File', 'Save')
    await expect.poll(() => words(page, 'page')).toContain(w.nextWeek)
  })
}
