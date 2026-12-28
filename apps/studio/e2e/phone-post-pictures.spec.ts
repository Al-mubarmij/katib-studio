/**
 * THE PICTURE IN A POST, ON A PHONE (C10-10, ADR 0258 point 4; jobs 40, 57 and 69). Noura puts one in from her phone
 * and sends the month; Lina answers on a line that drops, and says yes to nothing she has not seen; Reem posts
 * from the sheet with the picture saved among her photos. The desk's half is `postPictures.spec.ts`.
 */
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { approves, client, fillWindow, LANGUAGES, newPages, noura, post, press, WORDS } from './approvePostsHelpers'
import { chooseFrom, draw, drawn, give, saysWhere, shot, takenInRiyadh } from './pictureHelpers'
import { openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'
import * as sheet from './postingSheetHelpers'

test.use({ serviceWorkers: 'block' })
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.01)
const act = async (page: Page, name: string) => {
  const menu = await openDocumentMore(page)
  const own = menu.getByRole('menuitemcheckbox', { name, exact: true }).or(menu.getByRole('menuitem', { name, exact: true }))
  if ((await own.count()) === 0) await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
  await page.getByRole('menuitemcheckbox', { name, exact: true }).or(page.getByRole('menuitem', { name, exact: true })).first().tap()
}

for (const language of LANGUAGES) {
  const w = WORDS[language]

  test(`${language}: put in from the phone, sent, and answered on a line that drops`, async ({ browser, baseURL }) => {
    test.setTimeout(200_000)
    const pages = newPages(baseURL)
    pages.clock.ms = Date.parse('2027-03-01T09:00:00.000Z')
    const writer = await noura(browser, pages, language, {})
    const photo = takenInRiyadh(await draw(writer, { width: 2400, height: 1800, mark: 'A' }), 6)
    await openProjectByTouch(writer, w.project)
    await toProjectScreen(writer)
    await openProjectRow(writer, 'Calendar')
    await writer.locator('.cal-dot-day[data-day="2027-03-04"]').tap()
    await writer.locator('.cal-phone [data-post="p4"]').tap()
    await expect(writer.locator('.ProseMirror').first()).toContainText('هذا الكيس فاضي')
    await act(writer, 'Properties')
    const row = writer.getByRole('button', { name: /^Picture (None|bag)/ })
    await row.scrollIntoViewIfNeeded()
    await expect(row).toContainText('None')
    await row.tap()
    await chooseFrom(writer, writer.getByRole('button', { name: 'Choose a file…' }), 'bag-final.jpg', 'image/jpeg', photo)
    await expect(row).toContainText('bag-final.jpg')
    await row.scrollIntoViewIfNeeded()
    await expect(writer.getByRole('button', { name: 'Remove picture' })).toBeVisible()
    await expectNoSidewaysScroll(writer, 'Properties')
    await shot(writer, `${language}-properties`)
    await row.tap()
    const choice = writer.locator('.picture-choice')
    await expect(choice).toHaveCount(1)
    await drawn(choice)
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await expectTargets(writer.locator('.picture-list'))
    expect(await sheet.violations(writer, '.picture-choices')).toEqual([])
    await shot(writer, `${language}-choices`)
    await choice.tap()
    await writer.keyboard.press('Escape')
    await act(writer, 'Preview')
    const full = writer.getByRole('dialog').filter({ has: writer.locator('.feed') })
    const seen = await drawn(full.locator('.feed-plate'))
    near(seen.width / seen.height, 3 / 4)
    await expectInsideWindow(writer)
    await shot(writer, `${language}-preview`)
    await full.getByRole('button', { name: 'Done' }).tap()
    await openDocumentMore(writer)
    await writer.getByRole('menuitem', { name: 'Send a page…' }).tap()
    const url = await fillWindow(writer, w.lina)

    // Her line drops before the picture is here.
    const { page: lina, context } = await client(browser, pages, url, language)
    const pictures = /\/pictures\//
    await context.route(pictures, (route) => route.abort('failed'))
    await lina.reload()
    await expect(lina.locator('.counts')).toBeVisible()
    const bag = post(lina, 1)
    await bag.scrollIntoViewIfNeeded()
    const show = bag.getByRole('button', { name: language === 'ar' ? 'عرض الصورة' : 'Show picture' })
    await expect(show).toBeVisible()
    await expect(bag.locator('.plate')).toContainText('كيس قهوة فاضي')
    await expect(press(bag, w.approve)).toBeDisabled()
    await expect(press(bag, w.ask)).toBeEnabled()
    await expectTargets(bag)
    expect(await sheet.violations(lina)).toEqual([])
    const box = (await bag.locator('.plate').boundingBox())!
    await shot(lina, `${language}-lina-waits`)
    await context.unroute(pictures)
    await show.tap()
    await drawn(bag)
    await expect(show).toHaveCount(0)
    // It came into a place kept for it: nothing under it moved.
    expect((await bag.locator('.plate').boundingBox())!.height).toBeCloseTo(box.height, 0)
    await shot(lina, `${language}-lina-has-it`)
    expect(await sheet.sideways(lina)).toBeLessThanOrEqual(0)
    await approves(lina, 1, language, w.lina)
  })
}

for (const language of sheet.LANGUAGES) {
  const w = sheet.DAY[language]

  test(`${language}: posted from the sheet, with the picture saved at its own size`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const pages = sheet.newPages(baseURL)
    const hala = await sheet.writer(browser, pages, language)
    const photo = takenInRiyadh(await draw(hala, { width: 2400, height: 3200, mark: 'A' }))
    await sheet.openCalendar(hala, language)
    await sheet.openPost(hala, w.open.title)
    await give(hala.locator('.feed-card'), 'drop', 'door.jpg', 'image/jpeg', photo)
    await drawn(hala.locator('.feed-plate'))
    await hala.getByRole('treeitem').filter({ hasText: 'Calendar' }).first().or(hala.getByRole('button', { name: 'Navigator', exact: true })).first().click()
    if (!(await hala.locator('.cal-stage').isVisible())) await sheet.treeRow(hala, 'Calendar').click()
    const url = await sheet.makeLink(hala, language)
    const { page: reem } = await sheet.reader(browser, pages, url, language)
    await sheet.postRow(reem, 'open').tap()
    const open = sheet.post(reem, 'open')
    const its = await drawn(open.locator('.pictures'))
    expect([its.width, its.height]).toEqual([2400, 3200])
    await expect(open.locator('.pictures img')).toHaveAttribute('alt', w.open.alt)
    const save = open.locator('.save')
    await expect(save).toHaveText(language === 'ar' ? 'حفظ الصورة' : 'Save picture')
    await expect(save).toBeEnabled()
    await expectTargets(open)
    expect(await sheet.violations(reem)).toEqual([])
    expect(await sheet.sideways(reem)).toBeLessThanOrEqual(0)
    await shot(reem, `${language}-sheet`)

    // By the phone's own sheet, which can put it among her photos.
    await reem.evaluate(() => {
      const given: { name: string; size: number }[] = []
      Object.assign(window, { given })
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
      Object.defineProperty(navigator, 'share', { configurable: true, value: ({ files }: { files: File[] }) => Promise.resolve(void given.push(...files.map(({ name, size }) => ({ name, size })))) })
    })
    await save.tap()
    await expect(save).toHaveText(language === 'ar' ? 'حُفظت' : 'Saved')
    const [given] = await reem.evaluate(() => (window as unknown as { given: { name: string; size: number }[] }).given)
    const name = language === 'ar' ? 'نفتح-اليوم.jpg' : 'we-open-today.jpg'
    expect(given!.name).toBe(name)
    // And where there is none, as a file.
    await reem.evaluate(() => Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }))
    await expect(save).not.toHaveText(language === 'ar' ? 'حُفظت' : 'Saved', { timeout: 6_000 })
    const [download] = await Promise.all([reem.waitForEvent('download'), save.tap()])
    expect(download.suggestedFilename()).toBe(name)
    const kept = readFileSync(await download.path())
    expect(kept.length).toBe(given!.size)
    expect(saysWhere(kept)).toBe(false)
    await sheet.act(reem, 'open', w.published).tap()
    await expect(open.locator('.said')).toContainText(w.published)
  })
}
