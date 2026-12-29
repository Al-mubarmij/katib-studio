/**
 * SOMEBODY WITH SOME PAGES, AND WHAT A PAGE KEEPS ONCE IT GOES OUT (C9-12 with C9-8 and C9-11, ADR 0259 points 8
 * to 10): Sami writes four pages of the week's ten. He puts another day in his own pages for the week, marks an
 * email Sent, and a change of his passes it over. Dana reads the same pages and changes none of it. Neither has
 * Ads or Hand off, and nothing of either ever reaches them. The server is its own code (`shareStandIn.ts`).
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { everythingKept, picture } from './somePagesSeed'
import { after, group, LANGUAGES, line, menu, properties, setDay, told, tree, treeRow, WEEK, weekRecords, writing, type Language } from './weekSeed'

test.use({ serviceWorkers: 'block' })
test.afterEach(async ({ browser }) => {
  for (const context of browser.contexts()) await context.close()
})
const MONDAY = '2027-03-15T14:40:00.000Z'
const HELD_BACK = 'HELD-BACK-WORDS'
const MINE = ['email-2', 'email-4', 'page', 'ad']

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
const button = (page: Page, name: string | RegExp) => page.locator('.fp-view').getByRole('button', { name, exact: typeof name === 'string' })
async function find(page: Page, was: string, to: string): Promise<void> {
  await menu(page, 'Edit', 'Find in project')
  await page.getByRole('textbox', { name: 'Find', exact: true }).fill(was)
  await page.getByRole('textbox', { name: 'Replace with' }).fill(to)
}
const onPage = async (page: Page, name: string, says: string) => {
  await treeRow(page, name).click()
  await expect(writing(page)).toContainText(says)
  await page.waitForTimeout(300)
}
/** The project's own places and acts: absent where nothing of them is theirs, greyed with why where a menu has them. */
async function theProjects(page: Page, name: string): Promise<void> {
  for (const place of ['Ads', 'Hand off', 'Brief', 'Facts']) await expect(tree(page).getByRole('treeitem', { name: place, exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Hand off' })).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'File', exact: true }).first().click()
  for (const act of ['Bring in an ad sheet…', 'Hand off']) await expect(page.getByRole('menuitem', { name: act })).toHaveAttribute('aria-disabled', 'true')
  await picture(page, `${name}-file-menu`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
}

for (const language of LANGUAGES) {
  const w = WEEK[language]
  test(`${language}: a page of theirs is sent, a change passes it over, and what the project keeps of it stays away`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const server = new ShareStandIn(baseURL)
    const [noura, sami, dana] = [server.person('noura'), server.person('sami'), server.person('dana')]
    const { project, documents } = weekRecords(language, { sent: true, metadata: { adNames: { ad: HELD_BACK }, outKeys: { page: HELD_BACK }, refused: { [`ad ${MONDAY}`]: { why: HELD_BACK, words: [] } } } })
    const handed = { ...project, handOvers: [{ id: 'over', at: MONDAY, for: HELD_BACK, items: [], language: 'en', pages: { 'email-2': 'out' } }], wentOut: [{ id: 'out', page: 'email-2', title: w.two, parts: [{ id: 'email-2-0', label: '', words: HELD_BACK }] }] }
    const id = await server.createProject(noura, buildProjectSeed({ project: handed, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
    const some = { pages: { pages: MINE, folders: [] }, untilDay: null, timeZone: 'Asia/Riyadh' }
    await server.share(id, noura, sami, 'editor', false, some)
    await server.share(id, noura, dana, 'viewer', false, some)

    const one = await comeIn(browser, server, sami, id, language)
    await theProjects(one, `sent-${language}-editor`)

    // FOR THE WEEK, in his pages alone; and another day for one of them.
    await find(one, w.usual, w.short)
    await button(one, 'Until…').click()
    await setDay(one.getByRole('group', { name: 'Until' }).getByLabel('Until'), '2027-03-21')
    await button(one, /^Replace \d+$/).click()
    await told(one, /4 places replaced in 3 pages/)
    await onPage(one, w.page, w.short)
    const card = (page: Page) => properties(page).getByRole('region', { name: 'Until a day' })
    await card(one).getByRole('button', { name: 'Change…' }).click()
    const change = one.getByRole('dialog', { name: 'Change until' })
    await setDay(change.getByLabel('Until', { exact: true }), '2027-03-20')
    await change.getByRole('button', { name: 'Change', exact: true }).click()
    await expect(card(one)).toContainText('20')
    await card(one).scrollIntoViewIfNeeded()
    await picture(one, `sent-${language}-editor-until`)

    // SENT, as he left it, and written in since.
    await onPage(one, w.four, w.short)
    await properties(one).getByText('Sent', { exact: true }).click()
    await expect(line(one)).toBeVisible()
    const as = (page: Page) => properties(page).getByRole('region', { name: 'As it was sent' })
    await expect(as(one)).toContainText(w.short)
    await after(one, w.short)
    await one.keyboard.type('x', { delay: 50 })
    await expect(line(one)).toContainText('Changed since it was sent')
    await as(one).scrollIntoViewIfNeeded()
    await picture(one, `sent-${language}-editor-sent`)

    // A CHANGE OF HIS passes it over, and says so before and after.
    await find(one, w.short, w.other)
    const passed = group(one, 'Not changed').locator('.fp-row').filter({ hasText: w.four })
    await expect(passed).toContainText('Sent')
    await picture(one, `sent-${language}-editor-not-changed`)
    await button(one, /^Replace \d+$/).click()
    await told(one, /3 places replaced in 2 pages/)
    await expect(passed).toBeVisible()

    // THE AD: where it leads is the page's own. What came back of it is not here, and is not said to be nothing.
    await onPage(one, w.ad, w.other)
    const leads = properties(one).getByRole('textbox', { name: 'Leads to' })
    await leads.scrollIntoViewIfNeeded()
    await leads.fill('rawa.example/start')
    await leads.press('Enter')
    for (const name of ['Refused', 'Reason', 'Add a figure']) await expect(properties(one).getByLabel(name)).toHaveCount(0)
    await expect(properties(one)).not.toContainText('Refused')
    await picture(one, `sent-${language}-editor-ad`)
    await expect.poll(() => server.holds(id, 'rawa.example/start'), { timeout: 15_000 }).toBe(true)
    await expect.poll(() => server.textOf(id, 'page'), { timeout: 15_000 }).toContain(w.other)
    // A sheet dropped on the project opens no Ads.
    await writing(one).evaluate((element) => {
      const files = new DataTransfer()
      files.items.add(new File(['Ad,Status\nA-1,Rejected\n'], 'ads.csv', { type: 'text/csv' }))
      for (const type of ['dragover', 'drop']) element.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: files }))
    })
    await one.waitForTimeout(600)
    await expect(one.getByRole('main').getByRole('heading', { name: 'Ads' })).toHaveCount(0)
    await expect(one.locator('.toast-region')).not.toContainText('You can change only the pages you see.')

    // DANA reads all of it, and changes none.
    const two = await comeIn(browser, server, dana, id, language)
    await theProjects(two, `sent-${language}-viewer`)
    await onPage(two, w.four, w.short)
    await expect(line(two)).toContainText('Changed since it was sent')
    await expect(as(two)).toContainText(w.short)
    for (const status of await properties(two).getByRole('radio').all()) expect(await status.evaluate((input: HTMLInputElement) => input.disabled || input.getAttribute('aria-disabled') === 'true')).toBe(true)
    await picture(two, `sent-${language}-viewer-sent`)
    await line(two).getByRole('button', { name: 'Compare' }).click()
    await expect(two.getByRole('main').locator('del, ins').filter({ hasText: 'x' }).first()).toBeVisible()
    await picture(two, `sent-${language}-viewer-compare`)
    await onPage(two, w.ad, w.other)
    await expect(properties(two)).toContainText('Leads to')
    await expect(properties(two)).not.toContainText('Refused')
    await picture(two, `sent-${language}-viewer-ad`)

    for (const page of [one, two]) {
      const everything = `${server.everythingSent(page.context())}\n${await everythingKept(page)}`
      expect(everything).toContain(w.sentWords)
      for (const never of [HELD_BACK, w.reel, w.lines[7]]) expect(everything, never).not.toContain(never)
    }
    server.close()
  })
}
