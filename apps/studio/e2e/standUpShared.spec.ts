/**
 * AN ACT WITH OTHER PEOPLE IN IT (ADR 0262 SU-1 and SU-2, ADR 0236): two people keep an ending of one line
 * and change one set at once, one of them offline, and nothing either did is lost; a viewer reads the set.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { manuscript } from './rolesSeed'
import { ACT, actDocuments, actProject, nameOf } from './setSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { JOKE, lineOnPage, select, stepsOf, typeWords, type Comic } from './standUpSeed'

test.use({ serviceWorkers: 'block' })
const TOLD: Record<Comic, string> = { en: 'I drive an hour to fix it', ar: 'وأمشي ليها ساعة كاملة', mixed: 'قلت ليه عرس' }
const grid = (page: Page) => page.getByRole('grid', { name: 'Jokes in the set' })
const names = (page: Page) => grid(page).locator('tbody tr[data-reorder-row] .ep-title-line').allInnerTexts()
const row = (page: Page, name: string) => grid(page).locator('tbody tr[data-reorder-row]').filter({ has: page.locator('.ep-title-line', { hasText: new RegExp(`^${name}$`) }) })
const card = (page: Page) => page.getByRole('region', { name: 'Takes of a line' })
const tree = (page: Page, words: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words}$`) }) }).first()
const menu = async (page: Page, ...all: string[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: all[0]!, exact: true }).click()
  for (const name of all.slice(1)) await page.getByRole('menuitem', { name, exact: true }).click()
}
async function toSet(page: Page, comic: Comic) {
  const node = tree(page, ACT[comic].set)
  if ((await node.count()) === 0) await tree(page, 'Sets').locator('.pt-twisty-hit').click()
  await node.click()
  await expect(grid(page)).toBeVisible()
}

async function shared(server: ShareStandIn, comic: Comic, role: 'editor' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const documents = actDocuments(comic)
  const id = await server.createProject(ana, buildProjectSeed({ project: actProject(comic, documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}
async function opened(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 } })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(pageOf(page)).toBeVisible({ timeout: 30_000 })
  return page
}

for (const comic of ['en', 'ar'] as const)
  test(`${comic}: two people keep an ending of one line and change one set, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, comic, 'editor')
    const [one, two] = [await opened(browser, server, ana, id), await opened(browser, server, basma, id)]
    const errors = [errorsOf(one), errorsOf(two)]
    const name = (at: number) => nameOf(comic, at)

    // A take Ana keeps is told on both pages.
    await select(one, TOLD[comic])
    await menu(one, 'Insert', 'Add take of the selection')
    await typeWords(one, JOKE[comic].kept)
    for (const page of [one, two]) await expect(lineOnPage(page)).toHaveText(JOKE[comic].kept)
    await expect(stepsOf(two)).toHaveText('Take 2 of 2')

    // Apart, each adds one more, and each changes the set.
    server.cut(two.context())
    for (const [page, words] of [[one, `${JOKE[comic].third} 1`], [two, `${JOKE[comic].third} 2`]] as const) {
      await lineOnPage(page).click()
      await card(page).getByRole('button', { name: 'Add take' }).click()
      await typeWords(page, words)
      await expect(stepsOf(page)).toHaveText('Take 3 of 3')
    }
    await toSet(one, comic)
    await row(one, name(5)).focus()
    await one.keyboard.press('Alt+ArrowDown')
    await expect.poll(() => names(one)).toEqual([1, 5, 0, 2, 3, 4].map(name))
    await toSet(two, comic)
    await two.getByRole('list', { name: 'Jokes to add' }).getByRole('button', { name: `Add “${name(7)}” to the set` }).click()
    await row(two, name(3)).focus()
    await two.keyboard.press('Delete')
    await expect.poll(() => names(two)).toEqual([5, 1, 0, 2, 4, 7].map(name))

    server.restore(two.context())
    for (const page of [one, two]) await expect.poll(() => names(page), { timeout: 30_000 }).toEqual([1, 5, 0, 2, 4, 7].map(name))
    await shot(one, `shared-set-${comic}`, ['paper'])
    // Every ending has its own words, whatever the two made of the page, and one press tells one of them.
    for (const page of [one, two]) {
      await tree(page, 'Jokes').click()
      await expect(stepsOf(page)).toHaveText(/of 4$/)
      await lineOnPage(page).first().click()
      for (const n of [1, 2]) await expect(card(page).getByRole('button', { name: `${JOKE[comic].third} ${n}`, exact: true })).toBeVisible()
    }
    await shot(one, `shared-takes-${comic}`, ['paper'])
    await card(one).getByRole('button', { name: `${JOKE[comic].third} 2`, exact: true }).click()
    for (const page of [one, two]) {
      await expect.poll(async () => (await lineOnPage(page).allInnerTexts()).join('').replace(/\n.*\n/g, '')).toBe(`${JOKE[comic].third} 2`)
      await expect(stepsOf(page)).toHaveText('Take 4 of 4')
    }
    expect(errors.flat()).toEqual([])
  })

test('a viewer reads a set and its times, and changes nothing', async ({ browser, baseURL }) => {
  test.setTimeout(90_000)
  const server = new ShareStandIn(baseURL)
  const { basma, id } = await shared(server, 'en', 'viewer')
  const page = await opened(browser, server, basma, id)
  await toSet(page, 'en')
  await expect(grid(page).locator('tfoot')).toContainText('left')
  await row(page, nameOf('en', 1)).focus()
  await page.keyboard.press('Alt+ArrowUp')
  await page.keyboard.press('Delete')
  expect(await names(page)).toEqual([5, 1, 0, 2, 3, 4].map((at) => nameOf('en', at)))
  await expect(page.getByRole('region', { name: 'Set', exact: true }).getByLabel('Time on stage')).toBeDisabled()
  await shot(page, 'viewer-set', ['paper'])
})
