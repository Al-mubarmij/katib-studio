/**
 * THE CLIENT'S ANSWER ON EACH POST, AT THE DESK (C10-8, ADR 0258 point 15; jobs 40 and 57): what an answer
 * does in the project. Two editors in one project; answers given while nobody has it open; a post put on
 * hold and one published meanwhile; a project of the writer's own, whose open post waits for Save; words
 * changed after a yes, compared, and sent again; the page by the keyboard, and with no script. Lina's own
 * walk is `phone-approve-posts.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { answersHeld, approves, asksFor, client, count, EVENING, fillWindow, fold, LANGUAGES, later, MINUTE, monthRecords, newPages, noura, openProject, post, press, sending, settled, shot, titleOf, toMarch, WORDS } from './approvePostsHelpers'
import { addTo, card as answers, note } from './approveHelpers'
import { storedPost } from './calendarSeed'
import { card, openSending, sideways, treeRow, violations } from './postingSheetHelpers'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { reloadInLibrary } from './library'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const PHONE = { viewport: { width: 390, height: 844 } }
const focusOn = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('focus')))
const ticked = (page: Page, at: number) => card(page, titleOf(at)).getByRole('img', { name: 'Approved' })
const stage = (page: Page) => page.getByRole('region', { name: 'Post', exact: true }).getByLabel('Stage')

/** The names the open page's versions have. */
async function versionsOf(page: Page): Promise<string[]> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menuitem', { name: 'See version history' }).click()
  const history = page.locator('aside[aria-label="Version history"]')
  await expect(history).toContainText('Approved by')
  return history.locator('.vh-pick-name').allTextContents()
}

for (const language of LANGUAGES) {
  const w = WORDS[language]

  test(`${language}: two editors, answers while nobody has the project open, one post on hold and one out`, async ({ browser, baseURL }) => {
    test.setTimeout(200_000)
    const pages = newPages(baseURL)
    const server = new ShareStandIn(baseURL)
    const [owner, second] = [server.person(language === 'ar' ? 'نورة' : 'Noura', 'noura@example.com'), server.person(language === 'ar' ? 'سامي' : 'Sami', 'sami@example.com')]
    const id = await server.createProject(owner, buildProjectSeed({ ...monthRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, owner, second, 'editor')
    const comeIn = async (person: typeof owner) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      await context.clock.install({ time: EVENING })
      server.signIn(context, person)
      await server.attach(context)
      await pages.attach(context, false)
      const page = await context.newPage()
      page.setDefaultTimeout(15_000)
      const enter = async () => {
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
        await toMarch(page)
      }
      await enter()
      return { page, enter }
    }
    const [{ page: writer, enter: comeBack }, { page: sami }] = [await comeIn(owner), await comeIn(second)]
    await openSending(writer)
    const url = await fillWindow(writer, w.lina)
    // Noura shuts her window. Sami holds one back and says that another is out.
    await writer.goto('about:blank')
    await card(sami, titleOf(3)).click()
    await stage(sami).selectOption({ label: 'On hold' })
    await card(sami, titleOf(4)).click()
    await stage(sami).selectOption({ label: 'Published' })
    await expect(sami.locator('.tv-counts')).toContainText('1 published')

    const { page: lina } = await client(browser, pages, url, language, PHONE)
    await approves(lina, 1, language, w.lina)
    await asksFor(lina, 2, language, w.asks)
    await approves(lina, 3, language)
    await approves(lina, 4, language)
    await asksFor(lina, 5, language, w.asks)
    // It is her page, not Sami's: he hears nothing until Noura's window has brought the answers in.
    await expect(ticked(sami, 0)).toHaveCount(0)

    await comeBack()
    await expect(writer.getByText('3 posts are approved. Changes are requested on 2 posts. 1 is on hold still. 1 is published already.')).toBeVisible({ timeout: 30_000 })
    await shot(writer, `${language}-shared-notice`)
    for (const page of [writer, sami]) {
      for (const at of [0, 2]) await expect(ticked(page, at)).toBeVisible()
      for (const at of [1, 3, 4]) await expect(ticked(page, at)).toHaveCount(0)
      await expect(page.locator('.tv-counts')).toContainText('1 published')
      await expect(page.locator('.tv-counts')).toContainText('1 on hold')
    }
    await card(sami, titleOf(4)).click()
    await expect(answers(sami)).toContainText(w.lina)
    await expect(answers(sami)).toContainText(w.asks)
    await shot(sami, `${language}-shared-published`)

    // What Sami does with it after stands, and nothing comes twice.
    await card(sami, titleOf(0)).click()
    await stage(sami).selectOption({ label: 'Queued' })
    await comeBack()
    await writer.waitForTimeout(800)
    await expect(writer.getByText(/approved\. Changes/)).toHaveCount(0)
    await card(writer, titleOf(0)).click()
    await expect(stage(writer).locator('option:checked')).toHaveText('Queued')
    await card(writer, titleOf(0)).dblclick()
    await expect(writer.locator('.ProseMirror').first()).toBeVisible()
    expect((await versionsOf(writer)).filter((name) => name.includes(w.lina))).toEqual([expect.stringMatching(new RegExp(`^Approved by ${w.lina}, `))])
  })

  test(`${language}: a post open in the writer's own project, its words changed after a yes, and sent again`, async ({ browser, baseURL }) => {
    test.setTimeout(200_000)
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language)
    await openProject(writer, language)
    await toMarch(writer)
    await card(writer, titleOf(9)).dblclick()
    await expect(writer.locator('.ProseMirror')).toContainText('The date on the bag')
    // From a post, that post alone is ticked, and the month is one press away.
    const window = await openSending(writer)
    await expect(window.getByLabel('Page', { exact: true })).toHaveValue('approve')
    await expect(window.getByRole('group', { name: 'Posts' })).toContainText('1 of 28')
    await expect(window.getByRole('checkbox', { name: new RegExp(titleOf(9)) })).toBeChecked()
    await window.getByRole('checkbox', { name: /^All posts/ }).press('Space')
    await window.getByRole('checkbox', { name: /^(Message|الرسالة)$/ }).press('Space')
    for (const theme of ['ink', 'paper']) {
      await writer.locator('html').evaluate((element, value) => { (element as HTMLElement).dataset.theme = value }, theme)
      await writer.waitForTimeout(250)
      expect(await violations(writer, '[role="dialog"]')).toEqual([])
      await shot(writer, `${language}-window-${theme}`)
    }
    const url = await fillWindow(writer, w.lina)
    await window.getByRole('button', { name: 'Close' }).click()

    const { page: lina } = await client(browser, pages, url, language, { viewport: { width: 1280, height: 800 } })
    await expect(lina.locator('article[data-of]')).toHaveCount(29)
    await shot(lina, `${language}-wide`)
    // By the keyboard: a yes, and the caret goes on to what folded.
    await press(post(lina, 10), w.approve).focus()
    await lina.keyboard.press('Enter')
    await expect(post(lina, 10).locator('input')).toBeFocused()
    await lina.keyboard.type(w.lina)
    await lina.keyboard.press('Enter')
    await expect(fold(post(lina, 10))).toBeFocused()
    await expect(fold(post(lina, 10))).toHaveAttribute('aria-expanded', 'false')
    await lina.keyboard.press('Enter')
    await expect(post(lina, 10).locator('.look')).toBeVisible()
    await lina.keyboard.press('Enter')
    await settled(lina)
    await approves(lina, 29, language)

    // On the open post, waiting for Save: closed without it, the answer comes again.
    await later(pages, 2 * MINUTE, writer)
    await focusOn(writer)
    await expect(writer.getByText(/“.*” is approved\./)).toBeVisible()
    await expect(answers(writer)).toContainText(w.lina)
    expect((await storedPost(writer, 'p10')).episodeStage).toBe('review')
    writer.on('dialog', (dialog) => void dialog.accept())
    await reloadInLibrary(writer)
    await writer.locator('.project-card').locator('.project-open').click()
    await expect(writer.locator('.ProseMirror').first()).toBeVisible()
    await expect(writer.getByText(/“.*” is approved\./)).toBeVisible({ timeout: 30_000 })
    await toMarch(writer)
    await card(writer, titleOf(9)).dblclick()
    await expect(writer.locator('.ProseMirror')).toContainText('The date on the bag')
    await writer.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => (await storedPost(writer, 'p10')).episodeStage).toBe('approved')

    // One line mended: In review, the words she approved beside the new ones.
    await addTo(writer, 0, 'x')
    await expect(note(writer)).toContainText('Changed since approved')
    await note(writer).getByRole('button', { name: 'Compare' }).click()
    await expect(note(writer).locator('.an-note__words')).toContainText('The date on the bag is the day it was roasted.')
    await shot(writer, `${language}-compared`)
    await writer.keyboard.press('ControlOrMeta+s')
    await toMarch(writer)
    await expect(ticked(writer, 9)).toHaveCount(0)
    await card(writer, titleOf(9)).click()
    await expect(stage(writer).locator('option:checked')).toHaveText('In review')
    // A stage she chooses over the new words is hers.
    await stage(writer).selectOption({ label: 'Approved' })
    await expect(ticked(writer, 9)).toBeVisible()
    await stage(writer).selectOption({ label: 'In review' })
    await expect(ticked(writer, 9)).toHaveCount(0)

    const again = await openSending(writer)
    await again.getByLabel('Page', { exact: true }).selectOption('approve')
    const link = again.getByRole('listitem').filter({ hasText: w.lina })
    await expect(link).toContainText('1 post changed since')
    await expect(link).toContainText('2 answers')
    await link.getByRole('button', { name: 'Update', exact: true }).click()
    await expect(link).toContainText('Updated ')
    await later(pages, 2 * MINUTE, lina)
    await expect(count(lina, w.waiting)).toContainText('28')
    await expect(lina.locator('article[data-of]').first()).toHaveAttribute('data-of', '10')
    await expect(post(lina, 10)).toContainText('x')
    await approves(lina, 10, language)
    expect(answersHeld(pages).map(({ on }) => on)).toEqual(['10', '29', '10.2'])
    await again.getByRole('button', { name: 'Close' }).click()
    await later(pages, 2 * MINUTE, writer)
    await focusOn(writer)
    await expect(ticked(writer, 9)).toBeVisible()
    await card(writer, titleOf(9)).click()
    await expect(answers(writer).getByRole('listitem')).toHaveCount(1)
    await expect(answers(writer)).toContainText('Approved')

    // Deleted, the link opens nothing.
    await openSending(writer)
    await sending(writer).getByLabel('Page', { exact: true }).selectOption('approve')
    await link.getByRole('button', { name: 'Delete' }).click()
    await sending(writer).getByRole('button', { name: 'Delete link' }).click()
    await expect(link).toHaveCount(0)
    expect((await lina.goto(url))?.status()).toBeGreaterThanOrEqual(400)
  })

  test(`${language}: the page where nothing in it runs, and where motion is reduced`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language)
    await openProject(writer, language)
    await treeRow(writer, 'Calendar').click()
    await openSending(writer)
    const url = await fillWindow(writer, w.lina)
    const still = await browser.newContext({ ...PHONE, javaScriptEnabled: false, serviceWorkers: 'block' })
    await pages.attach(still)
    const read = await still.newPage()
    await read.goto(url)
    await expect(read.locator('article')).toHaveCount(28)
    await expect(read.getByRole('button')).toHaveCount(0)
    await expect(read.locator('article').nth(6).locator('.plate')).toHaveCount(7)
    await shot(read, `${language}-nothing-runs`)
    const { page: lina } = await client(browser, pages, url, language, { ...PHONE, reducedMotion: 'reduce' })
    await press(post(lina, 7), w.next).click()
    await expect(post(lina, 7).getByText(w.slide(2), { exact: true })).toBeInViewport({ ratio: 0.9 })
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
  })
}
