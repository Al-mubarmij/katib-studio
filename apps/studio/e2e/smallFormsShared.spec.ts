/**
 * THE SMALL FORMS WITH OTHER PEOPLE IN THEM (ADR 0259 point 11, ADR 0236): two people write one message and its
 * facts, one of them offline, and both end with the same; what stands for a field is each field's own; and a
 * commenter and a viewer see the count, the inbox and the room, and can change none of it.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { LANGUAGES, openPage, SMALL, smallRecords, type Language } from './smallFormsSeed'

test.use({ serviceWorkers: 'block' })

const field = (page: Page, name: string) => page.locator('.ed-insp').getByRole(name === 'Room' ? 'spinbutton' : 'textbox', { name, exact: true })
const count = (page: Page) => page.locator('.ProseMirror .tv-under')

async function open(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language, title: string): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  await openPage(page, title)
  return page
}
async function shared(server: ShareStandIn, language: Language, role: 'editor' | 'commenter' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const { project, documents } = smallRecords(language)
  const w = SMALL[language]
  const written = documents.map((one) =>
    one.id === 'text' ? { ...one, goesTo: w.list, day: '2027-03-16', sections: [{ ...one.sections[0]!, body: w.text.short }] } : one.id === 'strings' ? { ...one, sections: one.sections.map((section) => (section.id === 's0' ? { ...section, room: 18 } : section)) } : one,
  )
  const id = await server.createProject(ana, buildProjectSeed({ project, documents: written, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}

for (const language of LANGUAGES) {
  const w = SMALL[language]

  test(`${language}: two people at one message, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const [one, two] = [await open(browser, server, ana, id, language, w.text.title), await open(browser, server, basma, id, language, w.text.title)]
    for (const page of [one, two]) {
      await expect(count(page)).toHaveText(w.counts.short)
      await expect(field(page, 'Goes to')).toHaveValue(w.list)
    }
    // The words of one change the count both read.
    await one.locator('.ProseMirror [data-section-id="w0"] p').last().click()
    await one.keyboard.press('End')
    await one.keyboard.press('ControlOrMeta+ArrowDown')
    await one.keyboard.insertText(w.text.stop)
    for (const page of [one, two]) await expect(count(page)).toHaveText(w.counts.stopped)

    // Apart, each sets something else, and both set who it is from.
    server.cut(two.context())
    await field(two, 'Goes to').fill('B')
    await field(two, 'From').fill('B')
    await two.locator('.ed-insp').getByLabel('Hour', { exact: true }).fill('09:30')
    await field(one, 'From').fill(w.from)
    await one.locator('.ed-insp').getByLabel('Day', { exact: true }).fill('2027-03-17')
    server.restore(two.context())
    for (const page of [one, two]) {
      await expect(field(page, 'Goes to')).toHaveValue('B', { timeout: 30_000 })
      await expect(page.locator('.ed-insp').getByLabel('Day', { exact: true })).toHaveValue('2027-03-17')
      await expect(page.locator('.ed-insp').getByLabel('Hour', { exact: true })).toHaveValue('09:30')
    }
    await expect.poll(async () => (await field(one, 'From').inputValue()) === (await field(two, 'From').inputValue())).toBe(true)

    // What stands for a field: one gives the example, the other what stands without it.
    for (const page of [one, two]) await openPage(page, w.emails[0][0])
    await field(one, 'Example').fill(w.example)
    await field(two, 'If missing').fill(w.missing)
    await expect(field(one, 'If missing')).toHaveValue(w.missing)
    await expect(field(two, 'Example')).toHaveValue(w.example)
  })

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: as a ${role} reads them`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const { basma, id } = await shared(server, language, role)
      const page = await open(browser, server, basma, id, language, w.text.title)
      await expect(count(page)).toHaveText(w.counts.short)
      await expect(page.locator('.sent-bubble')).toBeVisible()
      await expect(page.locator('.ed-insp')).toContainText(language === 'ar' ? /16 مارس/ : /16 March/)
      const locked = async () => {
        const names = ['Goes to', 'From', 'Example', 'If missing', 'Room']
        for (const name of names) for (const one of await field(page, name).all()) await expect(one).toHaveAttribute('readonly', '')
      }
      await expect(field(page, 'Goes to')).toHaveValue(w.list)
      await locked()
      await openPage(page, w.emails[0][0])
      await page.locator('.ed-statusbar').getByRole('button', { name: 'Preview', exact: true }).click()
      await expect(page.locator('.sent-subject')).toHaveCount(2)
      await locked()
      await openPage(page, 'Checkout')
      await expect(field(page, 'Room')).toHaveValue('18')
      await locked()
      await expect(count(page)).toContainText(w.over)
      await openPage(page, 'B-1')
      await page.getByRole('menuitem', { name: 'View', exact: true }).click()
      await page.getByRole('menuitem', { name: 'Compare with another page', exact: true }).click()
      await expect(page.locator('.cmp-other')).not.toHaveCount(0)
    })
}
