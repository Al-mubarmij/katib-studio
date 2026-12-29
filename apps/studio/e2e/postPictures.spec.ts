/**
 * THE PICTURE IN A POST, AT THE DESK (C10-10, ADR 0258 point 4; jobs 40, 57 and 69). The designer's pictures are in
 * Noura's folder: she puts four in, in four ways, sends the month, and Lina answers what people will see.
 * Another picture after the yes; two people changing one; a viewer, a commenter; a project whose files are
 * not here yet. The phone's half is `phone-post-pictures.spec.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { approves, client, EVENING, fillWindow, fold, LANGUAGES, later, MINUTE, monthRecords, newPages, noura, openProject, post, press, sending, titleOf, toMarch, WORDS } from './approvePostsHelpers'
import { storedPost, toCalendar } from './calendarSeed'
import { extractZip } from './helpers'
import { DANA, openLaunch, treeRow } from './launchSeed'
import { chooseFrom, colourAt, draw, drawn, give, PLACE, saysWhere, shot, takenInRiyadh, theme } from './pictureHelpers'
import { card, OPENING, openPost, openSending, reader, sideways, violations } from './postingSheetHelpers'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const inspector = (page: Page) => page.locator('.ed-insp')
const window_ = (page: Page, name = 'Picture') => page.getByRole('dialog', { name, exact: true })
const undo = (page: Page) => page.keyboard.press('ControlOrMeta+z')
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.01)
async function open(page: Page, at: number): Promise<void> {
  await toCalendar(page)
  await card(page, titleOf(at)).dblclick()
  await expect(page.locator('.feed')).toBeVisible()
}
async function ratioIn(place: Locator): Promise<number> {
  const { width, height } = await drawn(place)
  return width / height
}

for (const language of LANGUAGES) {
  const w = WORDS[language]

  test(`${language}: four pictures put in four ways, sent, approved, and one changed after`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language)
    // Held upright: the phone keeps it on its side, and says so.
    const tall = takenInRiyadh(await draw(writer, { width: 2400, height: 1800, mark: 'A' }), 6)
    const wide = await draw(writer, { width: 2400, height: 800, mark: 'B', hue: 200 })
    const square = await draw(writer, { width: 1000, height: 1000, type: 'image/png', mark: 'C', hue: 120 })
    expect(saysWhere(tall)).toBe(true)
    await openProject(writer, language)
    await toMarch(writer)

    // One: from the Calendar, a file.
    await card(writer, titleOf(3)).click()
    await inspector(writer).getByRole('button', { name: 'Choose…' }).click()
    await expect(window_(writer)).toBeVisible()
    await shot(writer, `${language}-choose-empty`)
    await chooseFrom(writer, window_(writer).getByRole('button', { name: 'Choose a file…' }), 'bag-final.jpg', 'image/jpeg', tall)
    await expect(window_(writer)).toBeHidden()
    await expect(inspector(writer)).toContainText('bag-final.jpg')
    await drawn(inspector(writer).locator('.picture-thumb'))
    await open(writer, 3)
    const plate = writer.locator('.feed-plate')
    near(await ratioIn(plate), 3 / 4)
    // Right way up: its letter is at the right, where the phone's own screen had it.
    const [there] = await colourAt(plate.locator('img'), 0.9, 0.08)
    expect(there).toBeGreaterThan(200)
    await expect(plate.locator('img')).toHaveAttribute('alt', 'كيس فارغ على طاولة.')
    for (const one of ['ink', 'paper'] as const) {
      await theme(writer, one)
      expect(await violations(writer, '.feed')).toEqual([])
      expect(await violations(writer, '.ed-insp')).toEqual([])
      await shot(writer, `${language}-post-${one}`)
    }

    // Two: dropped on the slide that shows, and pasted on another.
    await open(writer, 6)
    await writer.locator('.feed-strip button').nth(1).click()
    await give(writer.locator('.feed-card'), 'drop', 'slide.png', 'image/png', square)
    near(await ratioIn(plate), 1)
    await expect(writer.locator('.feed-strip button').nth(1).locator('img')).toBeVisible()
    await expect(writer.locator('.feed-slide__place')).toHaveText('2/7')
    const words = writer.locator('.ProseMirror p', { hasText: 'الأح' }).first()
    await words.click()
    await give(writer.locator('.ProseMirror').first(), 'paste', 'wide.jpg', 'image/jpeg', wide)
    await expect(inspector(writer)).toContainText('wide.jpg')
    near(await ratioIn(plate), 1.91)
    await shot(writer, `${language}-slides`)
    await undo(writer)
    await expect(inspector(writer)).toContainText('slide.png')
    expect((await storedPost(writer, 'p7')).materials ?? []).toHaveLength(0)

    // Three: pasted on X, under its words, as X shows a wide one.
    await open(writer, 4)
    await writer.locator('.ProseMirror p').first().click()
    await give(writer.locator('.ProseMirror').first(), 'paste', 'line.jpg', 'image/jpeg', wide)
    near(await ratioIn(writer.locator('.feed-shot')), 2)
    const [text, picture] = [await writer.locator('.feed-text').boundingBox(), await writer.locator('.feed-shot').boundingBox()]
    expect(picture!.y).toBeGreaterThan(text!.y)
    await shot(writer, `${language}-x`)

    // Four: one the project has, on a film as its cover.
    await open(writer, 7)
    await inspector(writer).getByRole('button', { name: 'Choose…' }).first().click()
    await expect(window_(writer, 'Cover').locator('.picture-choice')).toHaveCount(3)
    await expect(window_(writer, 'Cover').locator('img')).toHaveCount(3)
    expect(await violations(writer, '[role="dialog"]')).toEqual([])
    await shot(writer, `${language}-choose`)
    await window_(writer, 'Cover').getByRole('button', { name: 'bag-final.jpg' }).click()
    await expect(writer.locator('.feed-steps')).toContainText('Cover')
    near(await ratioIn(writer.locator('.feed-film')), 9 / 16)
    await shot(writer, `${language}-cover`)
    await writer.getByRole('button', { name: 'Next shot' }).click()
    await expect(writer.locator('.feed-film img')).toHaveCount(0)

    // One this browser cannot open is said to be, and nothing is put in.
    await inspector(writer).getByRole('button', { name: 'Change cover…' }).click()
    await chooseFrom(writer, window_(writer, 'Cover').getByRole('button', { name: 'Choose a file…' }), 'IMG_4031.HEIC', '', Buffer.from('not a picture'))
    await expect(writer.getByText('This browser cannot open a HEIC picture. Save it as a JPEG first.')).toBeVisible()
    await window_(writer, 'Cover').getByRole('button', { name: 'Close' }).click()
    await expect(inspector(writer)).toContainText('bag-final.jpg')
    await writer.getByRole('button', { name: 'Dismiss' }).first().click()

    // The month as its feed.
    await toCalendar(writer)
    await writer.getByLabel('Month or Feed').selectOption({ label: 'Feed' })
    const inFeed = writer.locator('.post-whole').filter({ hasText: titleOf(3) })
    await inFeed.scrollIntoViewIfNeeded()
    await drawn(inFeed.locator('.feed-plate'))
    await shot(writer, `${language}-feed`)

    // Sent: her page has the small ones and nothing of where they were taken.
    const window = await openSending(writer)
    await expect(window.getByRole('group', { name: 'Pictures' })).toHaveCount(0)
    const url = await fillWindow(writer, w.lina)
    await window.getByRole('button', { name: 'Close' }).click()
    const sent = [...pages.objects.pictures.values()].map((bytes) => Buffer.from(bytes))
    expect(sent).toHaveLength(4)
    for (const one of sent) {
      expect(one.length).toBeLessThanOrEqual(100_000)
      expect(saysWhere(one)).toBe(false)
    }
    expect(pages.heldPages().join('')).not.toContain(PLACE)

    const { page: lina, context } = await client(browser, pages, url, language, { viewport: { width: 390, height: 844 } })
    const elsewhere: string[] = []
    context.on('request', (request) => new URL(request.url()).origin !== new URL(url).origin && elsewhere.push(request.url()))
    const bag = post(lina, 4)
    await bag.scrollIntoViewIfNeeded()
    near(await ratioIn(bag.locator('.plate')), 3 / 4)
    await expect(press(bag, w.approve)).toBeEnabled()
    for (const one of ['light', 'dark'] as const) {
      await lina.emulateMedia({ colorScheme: one })
      expect(await violations(lina)).toEqual([])
      await shot(lina, `${language}-lina-${one}`)
    }
    await bag.evaluate((one) => scrollTo(0, one.getBoundingClientRect().top + scrollY - 8))
    await shot(lina, `${language}-lina-post`)
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
    await approves(lina, 4, language, w.lina)
    await approves(lina, 5, language)
    expect(elsewhere).toEqual([])

    // Another picture after the yes is another post to say yes to.
    await writer.getByLabel('Month or Feed').selectOption({ label: 'Month' })
    await later(pages, 2 * MINUTE, writer)
    await writer.evaluate(() => globalThis.dispatchEvent(new Event('focus')))
    const ticked = card(writer, titleOf(3)).getByRole('img', { name: 'Approved' })
    await expect(ticked).toBeVisible({ timeout: 15_000 })
    await card(writer, titleOf(3)).click()
    await inspector(writer).getByRole('button', { name: 'Change picture…' }).click()
    await window_(writer).getByRole('button', { name: 'slide.png' }).click()
    await expect(ticked).toHaveCount(0)
    await expect(inspector(writer)).toContainText('Changed since approved')
    await shot(writer, `${language}-changed`)
    await (await openSending(writer)).getByLabel('Page', { exact: true }).selectOption('approve')
    const row = sending(writer).locator('.share-person')
    await expect(row).toContainText('1 post changed since')
    await row.getByRole('button', { name: 'Update' }).click()
    await expect(row).toContainText('Updated')
    // It was on her page already, on a slide: nothing is sent twice.
    expect(pages.asked.filter(({ method, path }) => method === 'PUT' && path.includes('/pictures/'))).toHaveLength(4)
    await lina.reload()
    await expect(post(lina, 4)).toContainText(w.changed)
    near(await ratioIn(post(lina, 4).locator('.plate')), 1)
    await expect(fold(post(lina, 5))).toContainText(w.approved)
    await writer.keyboard.press('Escape')
    // The one she said yes to, put back, has her yes.
    await inspector(writer).getByRole('button', { name: 'Change picture…' }).click()
    await window_(writer).getByRole('button', { name: 'bag-final.jpg' }).click()
    await expect(ticked).toBeVisible()
    // Taken out, the words are there again.
    await open(writer, 3)
    await inspector(writer).getByRole('button', { name: 'Remove picture' }).click()
    await expect(plate.locator('img')).toHaveCount(0)
    await expect(plate.locator('.feed-plate__shows')).toBeVisible()
  })
}

test('two people change one picture, a viewer and a commenter see it, and a file not here yet shows the words', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const language = 'en'
  const pages = newPages(baseURL)
  const server = new ShareStandIn(baseURL)
  const [owner, sami, viewer, commenter] = ['Noura', 'Sami', 'Vera', 'Cass'].map((name) => server.person(name, `${name.toLowerCase()}@example.com`))
  const id = await server.createProject(owner!, buildProjectSeed({ ...monthRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, owner!, sami!, 'editor')
  await server.share(id, owner!, viewer!, 'viewer')
  await server.share(id, owner!, commenter!, 'commenter')
  const comeIn = async (person: typeof owner) => {
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: 'en-GB' })
    await context.clock.install({ time: EVENING })
    server.signIn(context, person!)
    await server.attach(context)
    await pages.attach(context, false)
    const page = await context.newPage()
    page.setDefaultTimeout(15_000)
    await page.goto(`/?project=${id}`)
    await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
    await toMarch(page)
    await open(page, 3)
    return page
  }
  const noura = await comeIn(owner)
  const other = await comeIn(sami)
  const a = await draw(noura, { width: 1200, height: 1200, mark: 'A' })
  const b = await draw(noura, { width: 1200, height: 1600, mark: 'B', hue: 200 })
  await give(noura.locator('.feed-card'), 'drop', 'a.jpg', 'image/jpeg', a)
  near(await ratioIn(noura.locator('.feed-plate')), 1)
  // His device asks the server for it.
  near(await ratioIn(other.locator('.feed-plate')), 1)
  await give(other.locator('.feed-card'), 'drop', 'b.jpg', 'image/jpeg', b)
  for (const page of [noura, other]) {
    await expect(page.locator('.ed-insp')).toContainText('b.jpg')
    await expect.poll(() => ratioIn(page.locator('.feed-plate'))).toBeCloseTo(3 / 4, 2)
  }

  for (const person of [viewer, commenter]) {
    const page = await comeIn(person)
    near(await ratioIn(page.locator('.feed-plate')), 3 / 4)
    await expect(inspector(page).getByRole('button', { name: 'Change picture…' })).toHaveAttribute('aria-disabled', 'true')
    await give(page.locator('.feed-card'), 'drop', 'a.jpg', 'image/jpeg', a)
    await page.waitForTimeout(500)
    await expect(inspector(page)).toContainText('b.jpg')
    await page.context().close()
  }

  // The server cannot be asked for the file: the words, and no empty box; then the file.
  const file = /\/files\//
  const late = await comeIn(sami)
  await late.context().route(file, (route) => route.abort('failed'))
  const c = await draw(noura, { width: 1600, height: 1200, mark: 'C', hue: 90 })
  await give(noura.locator('.feed-card'), 'drop', 'c.jpg', 'image/jpeg', c)
  await expect(inspector(late)).toContainText('c.jpg')
  await expect(late.locator('.feed-plate img')).toHaveCount(0)
  await expect(late.locator('.feed-plate__shows')).toBeVisible()
  await shot(late, 'not-here-yet')
  await late.context().unroute(file)
  await late.evaluate(() => window.dispatchEvent(new Event('online')))
  near(await ratioIn(late.locator('.feed-plate')), 4 / 3)
})

test('the picture in Same idea, on a creator\u2019s page, and in the files of the folder', async ({ page, browser, baseURL }) => {
  test.setTimeout(120_000)
  const pages = newPages(baseURL)
  await page.context().clock.install({ time: OPENING })
  await pages.attach(page.context())
  await openLaunch(page, 'ar', DANA)
  await toCalendar(page)
  await openPost(page, 'الكيس الفارغ')
  await give(page.locator('.feed-card'), 'drop', 'bag.jpg', 'image/jpeg', takenInRiyadh(await draw(page, { width: 1500, height: 1500, mark: 'A' })))
  near(await ratioIn(page.locator('.feed-plate')), 1)
  await page.keyboard.press('ControlOrMeta+s')
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Same idea' }).click()
  await drawn(page.locator('.idea-stage'))
  await shot(page, 'same-idea')
  await page.locator('.idea-stage').getByRole('button', { name: 'Close', exact: true }).click()

  await toCalendar(page)
  await openPost(page, 'أول كيس')
  await give(page.locator('.feed-film'), 'drop', 'kitchen.jpg', 'image/jpeg', await draw(page, { width: 900, height: 1600, mark: 'B', hue: 200 }))
  await expect(inspector(page)).toContainText('kitchen.jpg')
  await page.keyboard.press('ControlOrMeta+s')
  if (!(await treeRow(page, 'دانة').isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
  await treeRow(page, 'دانة').click()
  await openSending(page)
  await sending(page).getByLabel('For', { exact: true }).fill('Dana')
  await sending(page).getByRole('button', { name: 'Create link' }).click()
  const url = (await sending(page).locator('.send-page-link p').textContent())!.trim()
  await page.keyboard.press('Escape')
  const { page: dana } = await reader(browser, pages, url, 'ar')
  await post(dana, 1).scrollIntoViewIfNeeded()
  near(await ratioIn(post(dana, 1)), 9 / 16)
  await shot(dana, 'creator')

  await page.getByRole('button', { name: 'Hand off', exact: true }).click()
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
  const [out, zip] = [test.info().outputPath('folder'), test.info().outputPath('folder.zip')]
  await (await saved).saveAs(zip)
  extractZip(zip, out)
  const names = readdirSync(out, { recursive: true }).map(String)
  const there = await browser.newPage({ viewport: { width: 375, height: 812 }, offline: true })
  for (const [name, at] of [['creator.html', /\/creators\/.+\.html$/], ['posts-to-publish.html', /\/posts-to-publish\.html$/]] as const) {
    const html = readFileSync(join(out, names.find((one) => at.test(one))!), 'utf8')
    const [held] = /data:image\/jpeg;base64,([^"]+)/u.exec(html)!.slice(1)
    expect(saysWhere(Buffer.from(held!, 'base64'))).toBe(false)
    await there.setContent(html)
    await expect(there.locator('img.picture').first()).toHaveJSProperty('complete', true)
    await there.screenshot({ path: new URL(`../e2e-shots/C10-10/${test.info().project.name}-${name}.png`, import.meta.url).pathname, fullPage: true })
  }
  await there.close()
})
