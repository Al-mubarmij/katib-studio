/**
 * CAROUSELS WITH OTHER PEOPLE IN THEM (ADR 0258, ADR 0236 §1.8): two people move slides at once, one of
 * them offline, and both end with one order and every slide once; a commenter and a viewer read what the
 * designer is told and can change none of it. The writer's own checks are `carousel.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { LANGUAGES, toCalendar, type CalendarLanguage } from './calendarSeed'
import { CAROUSEL, carouselRecords } from './carouselSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })

const rows = (page: Page) => page.locator('.ProseMirror .sl-row')
const orderOf = (page: Page) => rows(page).evaluateAll((all) => all.map((row) => row.getAttribute('data-section-id')))
const told = (page: Page) => page.getByRole('region', { name: 'For the designer' })
const start = ['s1', 's2', 's3', 's4', 's5', 's6', 's7']

async function carousel(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: CalendarLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  await toCalendar(page)
  await page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: CAROUSEL[language].title }) }).dblclick()
  await expect(rows(page)).toHaveCount(7)
  return page
}

async function shared(server: ShareStandIn, language: CalendarLanguage, role: 'editor' | 'commenter' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const id = await server.createProject(ana, buildProjectSeed({ ...carouselRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}

for (const language of LANGUAGES) {
  const w = CAROUSEL[language]

  test(`${language}: two people move slides, one of them offline, and both have one order`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const [one, two] = [await carousel(browser, server, ana, id, language), await carousel(browser, server, basma, id, language)]
    const into = async (page: Page, slide: number) => {
      await rows(page).nth(slide).locator('p').click()
      await page.waitForTimeout(200)
    }
    // Together: a move is seen by both, and only the one who made it takes it back.
    await into(one, 3)
    await one.keyboard.press('Control+Meta+ArrowUp')
    const moved = ['s1', 's2', 's4', 's3', 's5', 's6', 's7']
    for (const page of [one, two]) await expect.poll(() => orderOf(page)).toEqual(moved)
    await one.keyboard.press('ControlOrMeta+z')
    for (const page of [one, two]) await expect.poll(() => orderOf(page)).toEqual(start)

    // One is offline: they move the same slide two ways, one of them others besides, and write in one.
    server.cut(two.context())
    await into(two, 3)
    await two.keyboard.press('Control+Meta+ArrowDown')
    await into(two, 6)
    await two.keyboard.press('Control+Meta+ArrowUp')
    await into(two, 1)
    await told(two).getByLabel('Meaning').fill('Written on a train.')
    await into(one, 3)
    await one.keyboard.press('Control+Meta+ArrowUp')
    await one.keyboard.press('Control+Meta+ArrowUp')
    await into(one, 1)
    await told(one).getByLabel('Meaning').fill('For the first of them.')
    await into(one, 5)
    await one.keyboard.press('End')
    await one.keyboard.type(' ONE', { delay: 30 })
    server.restore(two.context())
    await expect(rows(two).filter({ hasText: 'ONE' })).toHaveCount(1, { timeout: 30_000 })
    await expect.poll(async () => JSON.stringify(await orderOf(one)) === JSON.stringify(await orderOf(two)), { timeout: 30_000 }).toBe(true)
    const order = await orderOf(one)
    expect([...order].sort()).toEqual(start)
    expect(order).not.toEqual(start)
    for (const page of [one, two]) {
      expect(await rows(page).locator('.sl-number').allTextContents()).toEqual(['1', '2', '3', '4', '5', '6', '7'])
      await expect(page.locator('.feed-strip button')).toHaveCount(7)
      // What each said of its own slide is there for the other.
      await page.locator('.ProseMirror [data-section-id="s2"] p').click()
      await expect(told(page).getByLabel('Meaning')).toHaveValue('Written on a train.')
    }
  })

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: a carousel as a ${role} reads it`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const { basma, id } = await shared(server, language, role)
      const page = await carousel(browser, server, basma, id, language)
      await page.locator('.feed-strip button').nth(4).click()
      await expect(page.locator('.feed-slide__place')).toHaveText('5/7')
      await expect(told(page)).toContainText(w.meaning)
      await expect(told(page)).toContainText(w.note)
      await expect(told(page).locator('textarea:not([readonly]):not([disabled])')).toHaveCount(0)
      // Nothing of theirs moves a slide, adds one or takes one away.
      await expect(rows(page).locator('button:not(.sl-number):not([aria-disabled="true"])')).toHaveCount(0)
      const [from, to] = [(await rows(page).nth(3).locator('.sl-number').boundingBox())!, (await rows(page).nth(2).boundingBox())!]
      await page.mouse.move(from.x + 5, from.y + 5)
      await page.mouse.down()
      await page.mouse.move(to.x + 20, to.y + 3, { steps: 6 })
      await expect(page.locator('.row-landing')).toHaveCount(0)
      await page.mouse.up()
      const [thumb, before] = [(await page.locator('.feed-strip button').nth(3).boundingBox())!, (await page.locator('.feed-strip button').nth(1).boundingBox())!]
      await page.mouse.move(thumb.x + 20, thumb.y + 20)
      await page.mouse.down()
      await page.mouse.move(before.x + 20, before.y + 20, { steps: 6 })
      await expect(page.locator('.row-landing')).toHaveCount(0)
      await page.mouse.up()
      await rows(page).nth(3).locator('p').click()
      await page.keyboard.press('Control+Meta+ArrowUp')
      await page.keyboard.press('Enter')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(400)
      expect(await orderOf(page)).toEqual(start)
    })
}
