/**
 * FILMS WITH OTHER PEOPLE IN THEM (ADR 0258, ADR 0236 §1.8): two people in one shot and in two, one of them
 * offline, moving the same shot; both end with one film, every part of every shot once and in its shot.
 * Someone who comments does so on one cell, and a viewer changes nothing. The writer's own checks are
 * `film.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { LANGUAGES, toCalendar, type CalendarLanguage } from './calendarSeed'
import { FILM, filmRecords } from './filmSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })

const cell = (page: Page, id: string) => page.locator(`.ProseMirror [data-section-id="${id}"]`)
const orderOf = (page: Page) => page.locator('.ProseMirror [data-section-id]').evaluateAll((all) => all.map((one) => one.getAttribute('data-section-id')))
const starts = (page: Page) => page.locator('.ProseMirror .tr-start__at').allTextContents()
const row = (at: number) => [`a${at}`, `b${at}`, `c${at}`]
const start = [...[1, 2, 3, 4, 5].flatMap(row), 'cap']

async function film(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: CalendarLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  await toCalendar(page)
  await page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: FILM[language].title }) }).dblclick()
  await expect(page.locator('.tr-time')).toHaveCount(5)
  // The feed comes in beside the page and the columns take their width.
  await expect(page.locator('.feed-steps')).toBeVisible()
  await page.waitForTimeout(300)
  return page
}

async function shared(server: ShareStandIn, language: CalendarLanguage, role: 'editor' | 'commenter' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const id = await server.createProject(ana, buildProjectSeed({ ...filmRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}
const into = async (page: Page, id: string) => {
  await cell(page, id).locator('p').last().click()
  await cell(page, id).locator('p').last().evaluate((line) => getSelection()!.collapse(line, line.childNodes.length))
  await page.waitForTimeout(200)
}

for (const language of LANGUAGES) {
  test(`${language}: two people in one shot and moving the same one, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const [one, two] = [await film(browser, server, ana, id, language), await film(browser, server, basma, id, language)]
    const both = async (order: string[]) => {
      for (const page of [one, two]) await expect.poll(() => orderOf(page)).toEqual(order)
    }
    // Together: two columns of one shot, and a move that both see whole and its own maker takes back.
    await into(one, 'b2')
    await into(two, 'c2')
    await Promise.all([one.keyboard.type(' ONE', { delay: 30 }), two.keyboard.type(' TWO', { delay: 30 })])
    for (const page of [one, two]) {
      await expect(cell(page, 'b2')).toContainText('ONE')
      await expect(cell(page, 'c2')).toContainText('TWO')
    }
    await into(one, 'b3')
    await one.keyboard.press('Control+Meta+ArrowUp')
    await both([...[1, 3, 2, 4, 5].flatMap(row), 'cap'])
    for (const page of [one, two]) await expect.poll(() => starts(page)).toEqual(['0:00', '0:03', '0:09', '0:14', '0:18'])
    await one.keyboard.press('ControlOrMeta+z')
    await both(start)

    // One is offline: the same shot is moved two ways, a shot is added on each side, one is written in,
    // and one they are writing in is taken out by the other.
    server.cut(two.context())
    await into(two, 'b3')
    await two.keyboard.press('Control+Meta+ArrowDown')
    await into(two, 'c2')
    await two.keyboard.press('Enter')
    await two.waitForTimeout(300)
    await two.keyboard.type('OFFLINE', { delay: 30 })
    await into(two, 'a5')
    await two.keyboard.type(' HERE', { delay: 30 })
    await into(one, 'c3')
    await one.keyboard.press('Control+Meta+ArrowUp')
    await one.keyboard.press('Control+Meta+ArrowUp')
    await into(one, 'c2')
    await one.keyboard.press('Enter')
    await one.waitForTimeout(300)
    await one.keyboard.type('ONLINE', { delay: 30 })
    server.restore(two.context())
    await expect(one.locator('.ProseMirror')).toContainText('OFFLINE', { timeout: 30_000 })
    await expect(two.locator('.ProseMirror')).toContainText('ONLINE', { timeout: 30_000 })
    await expect.poll(async () => JSON.stringify(await orderOf(one)) === JSON.stringify(await orderOf(two)), { timeout: 30_000 }).toBe(true)
    // Seven shots, none with a part missing or twice, each part beside its own.
    for (const page of [one, two]) {
      await expect(page.locator('.tr-time')).toHaveCount(7)
      const order = await orderOf(page)
      expect(order).toHaveLength(22)
      for (const at of [1, 2, 3, 4, 5]) expect(order.slice(order.indexOf(`a${at}`), order.indexOf(`a${at}`) + 3)).toEqual(row(at))
      for (const column of [1, 2, 3]) await expect(page.locator(`.ProseMirror .tr-cell--${column}`)).toHaveCount(7)
      await expect(cell(page, 'a5')).toContainText('HERE')
    }
  })

  test(`${language}: a comment on one cell stays on it, and its shot can be moved`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'commenter')
    const page = await film(browser, server, basma, id, language)
    await cell(page, 'b3').locator('p').click({ clickCount: 3 })
    await page.keyboard.press('Alt+Meta+KeyM')
    const box = page.getByRole('textbox', { name: /comment/i }).last()
    await box.fill('Shorter?')
    await page.getByRole('button', { name: 'Comment', exact: true }).last().click()
    await expect(cell(page, 'b3').locator('.ed-comment-anchor, .cm-anchor, [data-comment-id], [data-comment]')).not.toHaveCount(0)
    // They write in none of the cells, and no shot of theirs is added, moved or taken out.
    await page.keyboard.press('Escape')
    await into(page, 'c2')
    for (const key of ['Enter', 'Control+Meta+ArrowUp', 'Backspace']) await page.keyboard.press(key)
    await page.waitForTimeout(400)
    expect(await orderOf(page)).toEqual(start)
    await expect(page.locator('.tr-cell.is-row button:not([aria-disabled="true"])')).toHaveCount(0)

    const writer = await film(browser, server, ana, id, language)
    await into(writer, 'c3')
    await writer.keyboard.press('Control+Meta+ArrowUp')
    for (const each of [page, writer]) {
      await expect.poll(() => orderOf(each)).toEqual([...[1, 3, 2, 4, 5].flatMap(row), 'cap'])
      await expect(cell(each, 'b3').locator('.ed-comment-anchor, .cm-anchor, [data-comment-id], [data-comment]')).not.toHaveCount(0)
    }
  })

  test(`${language}: a film as a viewer reads it`, async ({ browser, baseURL, browserName }) => {
    test.setTimeout(120_000)
    const server = new ShareStandIn(baseURL)
    const { basma, id } = await shared(server, language, 'viewer')
    const page = await film(browser, server, basma, id, language)
    expect(await starts(page)).toEqual(['0:00', '0:03', '0:08', '0:14', '0:18'])
    await page.getByRole('button', { name: 'Next shot' }).click()
    await expect(page.locator('.feed-steps')).toContainText('2 of 5')
    await into(page, 'c2')
    // In the test's WebKit, Backspace outside a field goes back a page.
    for (const key of ['Enter', 'x', ...(browserName === 'webkit' ? [] : ['Backspace']), 'Control+Meta+ArrowUp']) await page.keyboard.press(key)
    // A shot is not lifted by its time.
    const [from, to] = [(await page.locator('.tr-start').nth(3).boundingBox())!, (await page.locator('.tr-time').nth(1).boundingBox())!]
    await page.mouse.move(from.x + 5, from.y + 5)
    await page.mouse.down()
    await page.mouse.move(to.x + 5, to.y + 5, { steps: 6 })
    await expect(page.locator('.row-landing')).toHaveCount(0)
    await page.mouse.up()
    await page.waitForTimeout(300)
    expect(await orderOf(page)).toEqual(start)
    await expect(cell(page, 'c2')).toContainText(FILM[language].shots[1][3])
    await expect(page.locator('.ed-insp').getByLabel('Seconds').and(page.locator('input:not([readonly]):not([disabled])'))).toHaveCount(0)
  })
}
