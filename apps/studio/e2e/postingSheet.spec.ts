/**
 * THE POSTS, POSTED FROM A FILE OR A LINK, at the desk (C10-7, ADR 0258 point 14; jobs 28 and 69): the
 * file in the folder, which works with no internet and reads whole where nothing runs in it; the window
 * the link is sent from, by the keyboard too; a post that is open in a project of the writer's own waits
 * for Save; and two people in one project, who both see that a post is out. Reem's own walk is
 * `phone-posting-sheet.spec.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { storedPost, toCalendar } from './calendarSeed'
import { copied, holdClipboard } from './captionSeed'
import { extractZip } from './helpers'
import { act, box, card, DAY, dayRecords, LANGUAGES, later, makeLink, newPages, openCalendar, openPost, OPENING, openSending, post, postRow, reader, sending, shot, sideways, treeRow, violations, writer } from './postingSheetHelpers'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { reloadInLibrary } from './library'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const MINUTE = 60_000

for (const language of LANGUAGES) {
  const w = DAY[language]

  test(`${language}: the file from the folder, with no internet`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const hala = await writer(browser, newPages(baseURL), language)
    await openCalendar(hala, language)
    await hala.getByRole('button', { name: 'Hand off', exact: true }).click()
    const item = hala.getByRole('checkbox', { name: /Posts to publish/ })
    await expect(item).toBeChecked()
    await item.scrollIntoViewIfNeeded()
    await shot(hala, `${language}-hand-off`)
    const saved = hala.waitForEvent('download')
    await hala.getByRole('button', { name: 'Make the folder', exact: true }).click()
    const [out, zip] = [test.info().outputPath('folder'), test.info().outputPath('folder.zip')]
    await (await saved).saveAs(zip)
    extractZip(zip, out)
    const file = readdirSync(out, { recursive: true }).map(String).find((name) => name.normalize('NFC').includes(w.file) && name.endsWith('.html'))!
    expect(file).toMatch(/social/)
    const html = readFileSync(join(out, file), 'utf8')
    for (const kept of [w.secret, w.film.words, w.lawyer.words]) expect(html).not.toContain(kept)

    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
    await context.clock.install({ time: OPENING })
    // Playwright's WebKit opens no file while it is offline; there, that nothing is asked for says it.
    if (browser.browserType().name() !== 'webkit') await context.setOffline(true)
    const page = await context.newPage()
    const wrong: string[] = []
    page.on('pageerror', (error) => wrong.push(error.message))
    page.on('request', (request) => request.url().startsWith('file:') || wrong.push(request.url()))
    await holdClipboard(page)
    await page.goto(`file://${join(out, file)}`)
    await expect(postRow(page, 'open')).toBeVisible()
    await expect(post(page, 'open')).toBeHidden()
    await postRow(page, 'open').click()
    await box(page, 'open', w.open.boxes[0]).getByRole('button').click()
    await expect(box(page, 'open', w.open.boxes[0]).getByRole('button')).toHaveText(w.copied)
    expect((await copied(page))!.replace(/[\u200E\u200F]/g, '')).toBe(w.open.caption)
    await act(page, 'open', w.published).click()
    await expect(act(page, 'open', w.undo)).toBeVisible()
    await expect(post(page, 'open').locator('.said')).not.toContainText(w.waits)
    expect(await violations(page)).toEqual([])
    // Kept on this phone, and Back goes to the days.
    await reloadInLibrary(page)
    await expect(act(page, 'open', w.undo)).toBeVisible()
    await post(page, 'open').locator('.top a').click()
    await expect(postRow(page, 'open').locator('.state')).toHaveText(w.published)
    await expect(postRow(page, 'thread').locator('.state')).toHaveText('')
    expect(wrong).toEqual([])

    // Where nothing in it runs, as in a phone's preview of a file, it reads from the top to the bottom.
    const still = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
    const read = await still.newPage()
    await read.goto(`file://${join(out, file)}`)
    await expect(read.locator('article')).toHaveCount(4)
    for (const words of [w.thread.words[5], w.open.alt, w.film.stage]) await expect(read.getByText(words).last()).toBeVisible()
    await expect(read.getByRole('button')).toHaveCount(0)
    await shot(read, `${language}-file-nothing-runs`, true)
  })

  test(`${language}: the window, by the keyboard, and a post open in the writer's own project`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const pages = newPages(baseURL)
    const hala = await writer(browser, pages, language)
    await openCalendar(hala, language)
    await openPost(hala, w.open.title)
    // From a post the window offers the page to approve; the sheet is a choice away.
    const window = await openSending(hala)
    const page = window.getByLabel('Page', { exact: true })
    await expect(page).toHaveValue('approve')
    await expect(window.getByRole('group', { name: 'Pages' })).toBeVisible()
    await page.selectOption('To post from')
    await expect(window.getByRole('checkbox')).toHaveCount(3)
    await expect(window.getByLabel('Expiration')).toHaveValue('30')
    const accounts = window.getByRole('group', { name: 'Accounts' })
    for (const box of await accounts.getByRole('checkbox').all()) await box.press('Space')
    await expect(window.getByRole('button', { name: 'Create link' })).toBeDisabled()
    await accounts.getByRole('checkbox', { name: /Instagram/ }).press('Space')
    await window.getByLabel('For', { exact: true }).fill(w.reem)
    await window.getByLabel('For', { exact: true }).press('Enter')
    const link = window.locator('.share-section .acct-value')
    await expect(link).toBeVisible()
    for (const theme of ['ink', 'paper']) {
      await hala.locator('html').evaluate((element, value) => { (element as HTMLElement).dataset.theme = value }, theme)
      await hala.waitForTimeout(250)
      expect(await violations(hala, '[role="dialog"]')).toEqual([])
      await shot(hala, `${language}-window-${theme}`)
    }
    const { page: reem } = await reader(browser, pages, (await link.textContent())!, language)
    await expect(reem.locator('.days a')).toHaveCount(1)
    await postRow(reem, 'open').click()
    await act(reem, 'open', w.published).press('Enter')
    await expect(act(reem, 'open', w.undo)).toBeFocused()

    // It is open, and hers alone: Published stands on it and waits for Save.
    await window.getByRole('button', { name: 'Close' }).click()
    await later(pages, 2 * MINUTE, hala)
    await hala.evaluate(() => globalThis.dispatchEvent(new Event('focus')))
    await expect(hala.getByText(/“.*” is published\./)).toBeVisible()
    expect((await storedPost(hala, 'open')).episodeStage).toBe('approved')
    await toCalendar(hala)
    await expect(card(hala, w.open.title)).toContainText('Unsaved')
    await expect(card(hala, w.open.title)).toContainText('Published')
    // Closed without saving, it comes again.
    hala.on('dialog', (dialog) => void dialog.accept())
    await reloadInLibrary(hala)
    await hala.locator('.project-card').locator('.project-open').click()
    await expect(hala.locator('.ProseMirror').first()).toBeVisible()
    await expect(hala.getByText(/“.*” is published\./)).toBeVisible({ timeout: 30_000 })
    await hala.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => (await storedPost(hala, 'open')).episodeStage).toBe('published')
    await later(pages, 2 * MINUTE, hala)
    await hala.evaluate(() => globalThis.dispatchEvent(new Event('focus')))
    await expect(hala.locator('html')).toBeAttached()
    await hala.waitForTimeout(500)
    await expect(hala.getByText(/“.*” is published\./)).toHaveCount(0)
  })

  test(`${language}: two people in the project, and a post Hala put on hold while Reem was posting it`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const pages = newPages(baseURL)
    const server = new ShareStandIn(baseURL)
    const [owner, second] = [server.person(language === 'ar' ? 'هالة' : 'Hala', 'hala@example.com'), server.person(language === 'ar' ? 'سارة' : 'Sara', 'sara@example.com')]
    const id = await server.createProject(owner, buildProjectSeed({ ...dayRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, owner, second, 'editor')
    const comeIn = async (person: typeof owner) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      await context.clock.install({ time: OPENING })
      server.signIn(context, person)
      await server.attach(context)
      await pages.attach(context, false)
      const page = await context.newPage()
      page.setDefaultTimeout(15_000)
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
      await treeRow(page, 'Calendar').click()
      await expect(page.locator('.cal-card').first()).toBeVisible()
      return page
    }
    const [hala, sara] = [await comeIn(owner), await comeIn(second)]
    const url = await makeLink(hala, language)
    await hala.keyboard.press('Escape')
    const { page: reem } = await reader(browser, pages, url, language)
    await postRow(reem, 'thread').click()

    await card(hala, w.thread.title).click()
    await hala.getByRole('region', { name: 'Post', exact: true }).getByLabel('Stage').selectOption({ label: 'On hold' })
    await expect(sara.locator('.tv-counts')).toContainText('2 on hold')
    await act(reem, 'thread', w.published).click()
    await expect(act(reem, 'thread', w.undo)).toBeVisible()

    // The window reads what came back too.
    await openSending(hala)
    await expect(hala.getByText(/“.*” is published\. It was on hold\./)).toBeVisible()
    await shot(hala, `${language}-was-on-hold`)
    await expect(card(sara, w.thread.title)).toContainText('Published')
    await expect(sara.locator('.tv-counts')).toContainText('1 published')
    // Taken back, it is on hold again, for both.
    await act(reem, 'thread', w.undo).click()
    await expect(act(reem, 'thread', w.published)).toBeVisible()
    await sending(hala).getByRole('button', { name: 'Close' }).click()
    await openSending(hala)
    await expect(hala.getByText(/“.*” is not published\./)).toBeVisible()
    await expect(sara.locator('.tv-counts')).toContainText('2 on hold')
    // Updated, Reem is told, and cannot copy it any more.
    await expect(sending(hala).getByRole('listitem')).toContainText('1 post changed since')
    await later(pages, MINUTE)
    await sending(hala).getByRole('button', { name: 'Update', exact: true }).click()
    await expect(sending(hala).getByRole('listitem')).not.toContainText('changed since')
    await later(pages, 2 * MINUTE, reem)
    await expect(post(reem, 'thread').locator('.state')).toHaveText(w.film.stage)
    await expect(post(reem, 'thread').getByRole('button', { name: w.copy })).toHaveCount(0)
    expect(await sideways(reem)).toBeLessThanOrEqual(0)
  })
}
