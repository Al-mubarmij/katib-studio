/**
 * FIND IN PROJECT WITH OTHER PEOPLE IN IT (ADR 0258 point 13, ADR 0259 point 3): the price changed on every
 * page while somebody writes on one of them, and while somebody is offline on another; Undo takes back the
 * price and none of their words. What was approved says that it changed, on a shot, a slide and a caption.
 * Somebody who comments or reads finds every place, and changes none. The writer's own checks are
 * `findInProject.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { LANGUAGES, toCalendar, type CalendarLanguage } from './calendarSeed'
import { PRICE, priceRecords } from './priceNight'
import { findInProject } from './priceNightSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
// Two people a walk: a browser left open slows WebKit for the next one.
test.afterEach(async ({ browser }) => {
  for (const context of browser.contexts()) await context.close()
})

const count = (page: Page) => page.locator('.fp-count')
const waiting = (page: Page) => page.getByRole('region', { name: 'Waiting', exact: true }).locator('.fp-row')
const button = (page: Page, name: string | RegExp) => page.locator('.fp-view').getByRole('button', { name, exact: true })
const section = (page: Page, id: string) => page.locator(`.ProseMirror [data-section-id="${id}"]`)

async function comeIn(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: CalendarLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  return page
}
async function shared(server: ShareStandIn, language: CalendarLanguage, role: 'editor' | 'commenter' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const id = await server.createProject(ana, buildProjectSeed({ ...priceRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}
async function openPost(page: Page, title: string, id: string): Promise<void> {
  await toCalendar(page)
  await page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: title }) }).dblclick()
  await expect(section(page, id)).toBeVisible()
  await page.waitForTimeout(400)
}
async function atTheEnd(page: Page, id: string): Promise<void> {
  const line = section(page, id).locator('.pc-para').last()
  await line.click()
  await line.evaluate((element) => getSelection()!.collapse(element, element.childNodes.length))
  await page.waitForTimeout(200)
}
async function look(page: Page): Promise<void> {
  await findInProject(page)
  await page.keyboard.type('89')
  await expect(count(page)).toHaveText('19 places in 10 pages')
}
async function approve(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Approvals' }).click()
  await page.getByRole('menuitem', { name: 'Approve section', exact: true }).click()
}

for (const language of LANGUAGES) {
  const w = PRICE[language]
  test(`${language}: the price changes under somebody who is writing, and under somebody offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const [one, two] = [await comeIn(browser, server, ana, id, language), await comeIn(browser, server, basma, id, language)]
    await look(one)
    await one.getByRole('textbox', { name: 'Replace with' }).fill('109')

    // Basma is in a caption that has the price, and does not stop.
    await openPost(two, w.titles.boxes, 'o0')
    await atTheEnd(two, 'o0')
    const typing = two.keyboard.type(' and this is written while it changes', { delay: 45 })
    await one.waitForTimeout(500)
    await button(one, /^Replace \d+$/).click()
    await expect(one.locator('body')).toContainText('14 places replaced in 8 pages.')
    await typing
    await expect(section(two, 'o0')).toContainText('109')
    await expect(section(two, 'o0')).toContainText('and this is written while it changes')

    // Undo takes back the price, and not a letter of hers.
    await one.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect(section(two, 'o0')).toContainText('89')
    await expect(section(two, 'o0')).not.toContainText('109')
    await expect(section(two, 'o0')).toContainText('and this is written while it changes')

    // Offline now, she writes beside two of the prices, on two pages; Ana changes them all.
    server.cut(two.context())
    await atTheEnd(two, 'o0')
    await two.keyboard.type(' OFFLINE', { delay: 30 })
    await openPost(two, w.titles.why, 'w4')
    await atTheEnd(two, 'w4')
    await two.keyboard.type(' HERE', { delay: 30 })
    await expect(count(one)).toHaveText('19 places in 10 pages')
    await button(one, /^Replace \d+$/).click()
    await expect(count(one)).toHaveText('5 places in 4 pages')
    server.restore(two.context())
    await expect(section(two, 'w4')).toContainText('109', { timeout: 30_000 })
    await expect(section(two, 'w4')).toContainText('HERE')
    await openPost(two, w.titles.boxes, 'o0')
    await expect(section(two, 'o0')).toContainText('109')
    await expect(section(two, 'o0')).toContainText('OFFLINE')
    await openPost(one, w.titles.why, 'w4')
    await expect(section(one, 'w4')).toContainText('HERE')
  })
}

test('what was approved says that it changed: a shot, a slide and a caption', async ({ browser, baseURL }) => {
  test.setTimeout(150_000)
  const w = PRICE.en
  const server = new ShareStandIn(baseURL)
  const { ana, basma, id } = await shared(server, 'en', 'commenter')
  const [one, two] = [await comeIn(browser, server, ana, id, 'en'), await comeIn(browser, server, basma, id, 'en')]
  const parts = [[w.titles.tomorrow, 't0'], [w.titles.week, 's6'], [w.titles.film, 'c2']] as const
  for (const [title, part] of parts) {
    await openPost(two, title, part)
    await atTheEnd(two, part)
    await approve(two)
    await expect(two.locator('.an-row, [aria-label="Answers"]').first()).toContainText(/approved/i)
  }
  await look(one)
  await one.getByRole('textbox', { name: 'Replace with' }).fill('109')
  await button(one, /^Replace \d+$/).click()
  await expect(count(one)).toHaveText('5 places in 4 pages')
  for (const [title, part] of parts) {
    for (const page of [one, two]) {
      await openPost(page, title, part)
      await expect(section(page, part)).toContainText('109')
      await expect(page.locator('.an-note').first(), title).toContainText('Changed since approved')
    }
  }
})

for (const role of ['commenter', 'viewer'] as const)
  test(`a ${role} finds every place and changes none`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const server = new ShareStandIn(baseURL)
    const { basma, id } = await shared(server, 'ar', role)
    const page = await comeIn(browser, server, basma, id, 'ar')
    await look(page)
    await waiting(page).nth(3).locator('.fp-row__go').click()
    await expect(page.locator('.ed-insp')).toContainText('X · Thread')
    // Greyed, never hidden, each with its reason; and a press does nothing.
    for (const control of [button(page, 'Replace'), button(page, 'Put 6 on hold'), page.getByRole('textbox', { name: 'Replace with' }), waiting(page).first().getByRole('checkbox'), page.getByRole('checkbox', { name: 'All of Waiting' })]) {
      await expect(control).toBeVisible()
      await expect(control).toHaveAttribute('aria-disabled', 'true')
      await expect(control).toHaveAttribute('aria-describedby', /project-limit/)
    }
    await button(page, 'Put 6 on hold').click({ force: true })
    await waiting(page).first().getByRole('checkbox').click({ force: true })
    await page.waitForTimeout(300)
    await expect(waiting(page).first().getByRole('checkbox')).toBeChecked()
    await expect(waiting(page).first()).toContainText('Approved')
    // Reading is theirs: the page opens at the words.
    await waiting(page).first().locator('.fp-row__go').dblclick()
    await expect(section(page, 't0')).toBeVisible()
  })
