/**
 * WORDS WITH A LAST DAY AND A PAGE THAT WAS SENT, WITH OTHER PEOPLE IN THE PROJECT (C9-8, ADR 0259 point 8): two
 * people who were apart each set another day, one puts the words back while the other writes over them, one
 * marks an email Sent while the other changes the price. Nothing either of them wrote is lost, and both end on
 * the same page. Somebody who may only comment or read sees all of it and changes none. One person's own walks
 * are in `lastDay.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { catchUpRow, group, LANGUAGES, line, look, menu, properties, select, setDay, told, treeRow, WEEK, weekRecords, writing, type Language } from './weekSeed'

test.use({ serviceWorkers: 'block' })
// Two people a walk: a browser left open slows WebKit for the next one.
test.afterEach(async ({ browser }) => {
  for (const context of browser.contexts()) await context.close()
})
/** Monday the 15th, 17:40 in Riyadh. */
const MONDAY = '2027-03-15T14:40:00.000Z'

async function comeIn(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', timezoneId: 'Asia/Riyadh' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await page.clock.install({ time: new Date(MONDAY) })
  await page.goto(`/?project=${id}`)
  await expect(writing(page)).toBeVisible({ timeout: 30_000 })
  return page
}
async function shared(baseURL: string | undefined, language: Language, role: 'editor' | 'commenter' | 'viewer', sent = false) {
  const server = new ShareStandIn(baseURL)
  const [noura, sami] = [server.person('noura'), server.person('sami')]
  const id = await server.createProject(noura, buildProjectSeed({ ...weekRecords(language, { sent }), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, noura, sami, role)
  return { server, noura, sami, id }
}
const button = (page: Page, name: string | RegExp) => page.locator('.fp-view').getByRole('button', { name, exact: typeof name === 'string' })
const card = (page: Page) => properties(page).getByRole('region', { name: 'Until a day' })

/** `final`: the page that is marked Final, which a change leaves alone unless it is ticked. */
async function replace(page: Page, was: string, to: string, until?: string, final?: string): Promise<void> {
  await menu(page, 'Edit', 'Find in project')
  await page.getByRole('textbox', { name: 'Find', exact: true }).fill(was)
  await page.getByRole('textbox', { name: 'Replace with' }).fill(to)
  if (until) {
    await button(page, 'Until…').click()
    await setDay(page.getByRole('group', { name: 'Until' }).getByLabel('Until'), until)
  }
  if (final) await group(page, 'Not changed').locator('.fp-row').filter({ hasText: final }).getByRole('checkbox').check()
  await button(page, /^Replace \d+$/).click()
  await told(page, /places? replaced in/)
}
const onPage = async (page: Page, name: string) => {
  await treeRow(page, name).click()
  await expect(writing(page)).toBeVisible()
  await page.waitForTimeout(300)
}
/** The writing without what is drawn among it, such as where the other person is. */
const says = (page: Page) =>
  writing(page).evaluate((element) => {
    const copy = element.cloneNode(true) as HTMLElement
    for (const drawn of copy.querySelectorAll('.ProseMirror-widget')) drawn.remove()
    return copy.textContent
  })

for (const language of LANGUAGES) {
  const w = WEEK[language]

  test(`${language}: two days set apart, and words written over while they are put back`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const { server, noura, sami, id } = await shared(baseURL, language, 'editor')
    const [one, two] = [await comeIn(browser, server, noura, id, language), await comeIn(browser, server, sami, id, language)]
    await replace(one, w.usual, w.short, '2027-03-21')
    await onPage(two, w.message)
    await expect(writing(two).locator('.ut-mark')).toHaveText(w.short)
    // The other person has the same quiet line, and the usual words.
    await expect(catchUpRow(two)).toHaveText('Catch up')
    await expect(card(two)).toContainText(w.usual)

    // APART, each sets another day for the same words: one day holds, the same for both.
    await onPage(one, w.message)
    server.cut(two.context())
    const another = async (page: Page, day: string) => {
      await card(page).getByRole('button', { name: 'Change…' }).click()
      const window = page.getByRole('dialog', { name: 'Change until' })
      await setDay(window.getByLabel('Until', { exact: true }), day)
      await window.getByRole('button', { name: 'Change', exact: true }).click()
      await expect(window).toHaveCount(0)
    }
    await another(one, '2027-03-20')
    await another(two, '2027-03-19')
    server.restore(two.context())
    await expect.poll(async () => {
      const said = await Promise.all([card(one).innerText(), card(two).innerText()])
      return said[0] === said[1] && /19|20/.test(said[0])
    }, { timeout: 30_000 }).toBe(true)
    await expect(writing(one).locator('.ut-mark')).toHaveText(w.short)
    await expect(card(one).getByRole('group')).toHaveCount(1)

    // APART AGAIN: Sami writes another day over the words of email 4 as Noura puts all of them back.
    await onPage(two, w.four)
    server.cut(two.context())
    await select(two, w.short)
    await two.keyboard.type(w.other, { delay: 40 })
    await one.clock.fastForward(6.5 * 86_400_000)
    await two.clock.fastForward(6.5 * 86_400_000)
    await catchUpRow(one).click()
    const due = group(one, 'For you').getByRole('listitem')
    await expect(due.first()).toContainText('to put back')
    while (await due.count()) {
      const left = await due.count()
      await due.first().getByRole('button', { name: 'Put back', exact: true }).click()
      await expect(due).toHaveCount(left - 1)
    }
    server.restore(two.context())
    await onPage(one, w.four)
    // Every letter he typed is there, the usual word is too, and nobody is asked about it again. His first
    // letter went over the word and the rest after it, so the usual one, put there meanwhile, is between them.
    const both = new RegExp(`${w.other[0]}.*${w.usual}.*${w.other.slice(1)}`)
    for (const page of [two, one]) await expect.poll(() => says(page), { timeout: 30_000 }).toMatch(both)
    expect(await says(one)).toBe(await says(two))
    await expect(writing(two).locator('.ut-mark')).toHaveCount(0)
    for (const page of [one, two]) await expect(catchUpRow(page).filter({ hasText: /\d/ })).toHaveCount(0)
    await onPage(two, w.phone)
    await expect(writing(two)).toContainText(w.usual)
    await expect(writing(two)).not.toContainText(w.short)
  })

  test(`${language}: marked sent by one while the other changes the price offline`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const { server, noura, sami, id } = await shared(baseURL, language, 'editor')
    const [one, two] = [await comeIn(browser, server, noura, id, language), await comeIn(browser, server, sami, id, language)]
    await onPage(one, w.two)
    await onPage(two, w.two)
    server.cut(two.context())
    await replace(two, w.price, w.now, undefined, w.two)
    await properties(one).getByText('Sent', { exact: true }).click()
    await expect(line(one)).toBeVisible()
    await expect(properties(one).getByRole('region', { name: 'As it was sent' })).toContainText(w.price)
    server.restore(two.context())
    // The email keeps his words, says it was sent and that it is not what went, and what went is there.
    await onPage(two, w.two)
    for (const page of [one, two]) {
      await expect(writing(page)).toContainText(w.now, { timeout: 30_000 })
      await expect(line(page)).toContainText('Changed since it was sent')
      await expect(properties(page).getByRole('region', { name: 'As it was sent' })).toContainText(w.price)
    }
    // From here on a change passes it over, for him too.
    await menu(two, 'Edit', 'Find in project')
    await two.getByRole('textbox', { name: 'Find', exact: true }).fill(w.now)
    await two.getByRole('textbox', { name: 'Replace with' }).fill(w.price)
    await expect(group(two, 'Not changed').locator('.fp-row').filter({ hasText: w.two })).toContainText('Sent')
  })
}

for (const role of ['commenter', 'viewer'] as const)
  test(`a ${role} sees what was sent and what is held, and changes none of it`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = WEEK.ar
    const { server, noura, sami, id } = await shared(baseURL, 'ar', role, true)
    const one = await comeIn(browser, server, noura, id, 'ar')
    await replace(one, w.usual, w.short, '2027-03-21')
    const two = await comeIn(browser, server, sami, id, 'ar')
    await onPage(two, w.two)
    await expect(line(two)).toBeVisible()
    for (const status of await properties(two).getByRole('radio').all()) expect(await status.evaluate((input: HTMLInputElement) => input.disabled || input.getAttribute('aria-disabled') === 'true')).toBe(true)
    await onPage(two, w.message)
    await expect(writing(two).locator('.ut-mark')).toHaveText(w.short)
    await expect(card(two)).toContainText(w.usual)
    for (const name of ['Put back', 'Change…']) await expect(card(two).getByRole('button', { name, exact: true })).toHaveAttribute('aria-disabled', 'true')
    await look(two, `desk-ar-${role}-held`, ['ink'])
    // The day is over: nobody asks them for what they cannot do.
    await two.clock.fastForward(6.5 * 86_400_000)
    await two.waitForTimeout(1000)
    await expect(catchUpRow(two).filter({ hasText: /\d/ })).toHaveCount(0)
    await expect(writing(two)).toContainText(w.short)
  })
