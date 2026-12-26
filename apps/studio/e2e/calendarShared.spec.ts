/**
 * A MONTH OF POSTS WITH OTHER PEOPLE IN IT (ADR 0258, ADR 0236 §1.8): two people move one post and
 * both see where it ends, and a commenter and a viewer read the month and cannot change it. The
 * writer's own checks are `calendar.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { CAFE, cafeRecords, LANGUAGES, postsOf, type CalendarLanguage } from './calendarSeed'
import { expectGreyed } from './greyed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })

const day = (page: Page, date: string) => page.locator(`.cal-grid [data-day="2027-${date}"]`)
const card = (page: Page, title: string) => page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title}$`) }) })

async function month(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: CalendarLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  await page.getByRole('treeitem', { name: /^Calendar/ }).first().click()
  await expect(page.locator('.cal-card').first()).toBeVisible()
  return page
}

for (const language of LANGUAGES) {
  const title = postsOf(language)[3]!.title
  const forward = language === 'ar' ? 'ArrowLeft' : 'ArrowRight'

  test(`${language}: two people move one post, and both have it where it was moved last`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const server = new ShareStandIn(baseURL)
    const [ana, editor] = [server.person('ana'), server.person('basma')]
    const { project, documents } = cafeRecords(language)
    const id = await server.createProject(ana, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, ana, editor, 'editor')
    const [one, two] = [await month(browser, server, ana, id, language), await month(browser, server, editor, id, language)]
    await card(one, title).focus()
    await one.keyboard.press(`Alt+${forward}`)
    await expect(day(one, '03-09')).toContainText(title)
    await day(two, '03-09').getByRole('button', { name: '2 more' }).click()
    await expect(day(two, '03-09')).toContainText(title)
    await card(two, title).focus()
    await two.keyboard.press('Alt+ArrowDown')
    await expect(day(two, '03-16')).toContainText(title)
    await expect(day(one, '03-16')).toContainText(title)
    await expect(card(one, title)).toHaveCount(1)
    // The first's own undo does not take back what the second did.
    await card(one, title).focus()
    await one.keyboard.press('ControlOrMeta+z')
    await one.waitForTimeout(500)
    await expect(day(one, '03-16')).toContainText(title)
    await expect(day(two, '03-16')).toContainText(title)
  })

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: the month as a ${role} reads it`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const [ana, reader] = [server.person('ana'), server.person('basma')]
      const { project, documents } = cafeRecords(language)
      const id = await server.createProject(ana, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
      await server.share(id, ana, reader, role)
      const page = await month(browser, server, reader, id, language)
      await expect(day(page, '03-14')).toContainText(CAFE[language].notes['2027-03-14'])
      await card(page, title).click()
      await page.keyboard.press(`Alt+${forward}`)
      const [a, b] = [(await card(page, title).boundingBox())!, (await day(page, '03-18').boundingBox())!]
      await page.mouse.move(a.x + 20, a.y + 10)
      await page.mouse.down()
      await page.mouse.move(b.x + 20, b.y + 40, { steps: 8 })
      await page.mouse.up()
      await expect(day(page, '03-08')).toContainText(title)
      const facts = page.getByRole('region', { name: 'Post', exact: true })
      await expectGreyed(facts.getByRole('combobox', { name: 'Stage' }), role)
      await expectGreyed(facts.getByRole('textbox', { name: 'Title' }), role)
      await card(page, title).click({ button: 'right' })
      await expect(page.getByRole('menuitem', { name: 'Move to…' })).toHaveAttribute('aria-disabled', 'true')
      await page.keyboard.press('Escape')
      await expectGreyed(page.locator('.cal-stage').getByRole('button', { name: 'Post', exact: true }), role)
      await expectGreyed(day(page, '03-17').getByRole('button', { name: /^New post on/ }), role)
      await card(page, title).dblclick()
      await expect(page.locator('.ProseMirror').first()).toContainText(CAFE[language].words)
    })
}
