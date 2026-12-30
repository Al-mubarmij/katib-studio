/**
 * THE SECOND ROUND, WITH TWO PEOPLE (ADR 0259, ADR 0236): each keeps another price that is right, one of them offline,
 * and both have both; the live words one takes are in the other's page; a commenter reads what differs and changes
 * nothing; and a copy of a shared project is asked for, is the person's own, and leads back. The desk's walk is
 * `secondRound.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { inspector, menu, root, tree } from './factsHelpers'
import { LANGUAGES, PAGES, PRICE, type Language } from './priceSaidTwiceSeed'
import { manuscript } from './rolesSeed'
import { duplicateWindow, landingOf, ROUND, secondRound, type Round } from './secondRoundSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
test.afterEach(async ({ browser }) => {
  for (const context of browser.contexts()) await context.close()
})

async function open(browser: Browser, server: ShareStandIn, person: StandInPerson, language: Language, at: string): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await page.goto(at)
  return page
}
async function shared(baseURL: string | undefined, language: Language, role: 'editor' | 'commenter', round: Round = {}) {
  const server = new ShareStandIn(baseURL)
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const { project, documents } = secondRound(language, round)
  const id = await server.createProject(ana, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] } as never, manuscript))
  await server.share(id, ana, basma, role)
  return { server, ana, basma, id }
}
const numbers = async (page: Page) => {
  const shelf = page.getByRole('region', { name: 'Shelf' })
  if (!(await shelf.isVisible())) {
    await menu(page, 'View')
    await page.getByRole('menuitem', { name: /^Review writing/ }).click()
  }
  await shelf.getByRole('button', { name: /^Run( again)?$/ }).first().click()
  await page.waitForTimeout(600)
  return shelf.locator('li').filter({ hasText: 'No fact says' })
}
const compare = async (page: Page) => {
  await page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
  await page.locator('.mr-pane').getByRole('button', { name: /More actions/ }).click()
  await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).click()
  return page.locator('.mr-pane .lw-page')
}

for (const language of LANGUAGES) {
  const landing = landingOf(language)

  test(`${language}: each keeps another price, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const [one, two] = [PAGES.landingAr!, PAGES.landingEn!]
    const { server, ana, basma, id } = await shared(baseURL, language, 'editor', {
      change: (pages) => {
        for (const [key, words] of [['landingAr', 'والمطحنة بـ٣٥٠ ر.س.'], ['landingEn', 'A mug is SAR 45.']] as const)
          pages[key] = { ...pages[key]!, sections: pages[key]!.sections.map((part, at) => (at === 1 ? { ...part, body: `${part.body}\n${words}` } : part)) }
      },
    })
    const first = await open(browser, server, ana, language, `/?project=${id}`)
    const second = await open(browser, server, basma, language, `/?project=${id}`)
    for (const page of [first, second]) await expect(root(page, 'Facts')).toBeVisible({ timeout: 30_000 })
    await tree(first, one.title).click()
    await tree(second, two.title).click()
    server.cut(second.context())
    for (const page of [first, second]) {
      const mine = await numbers(page)
      await expect(mine).toHaveCount(1)
      await mine.getByRole('button', { name: 'Ignore all of these words in this project' }).click()
      await expect(mine).toHaveCount(0)
    }
    server.restore(second.context())
    await tree(first, two.title).click()
    await tree(second, one.title).click()
    for (const page of [first, second]) await expect(async () => expect(await (await numbers(page)).count()).toBe(0)).toPass({ timeout: 30_000 })
  })

  test(`${language}: the live words one takes are in the page for both, and a commenter takes none`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const { server, ana, basma, id } = await shared(baseURL, language, 'commenter')
    const first = await open(browser, server, ana, language, `/?project=${id}`)
    const second = await open(browser, server, basma, language, `/?project=${id}`)
    for (const page of [first, second]) await tree(page, landing.title).click({ timeout: 30_000 })
    const [mine, theirs] = [await compare(first), await compare(second)]
    const name = `Put in the page: ${ROUND.changed[language]}`
    await expect(theirs.getByRole('button', { name })).toHaveAttribute('aria-disabled', 'true')
    await mine.getByRole('button', { name }).click()
    await expect(second.locator('.ProseMirror').first()).toContainText(ROUND.changed[language], { timeout: 30_000 })
    await expect(theirs.getByRole('button', { name })).toHaveCount(0)
  })

  test(`${language}: a copy of a shared project is asked for, and leads back`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const { server, basma } = await shared(baseURL, language, 'editor')
    const page = await open(browser, server, basma, language, '/')
    const title = PRICE.project[language]
    await page.getByRole('button', { name: title, exact: true }).click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Duplicate' }).click()
    const window = duplicateWindow(page)
    await expect(window.getByRole('checkbox', { name: new RegExp(ROUND.offer) })).not.toBeChecked({ timeout: 30_000 })
    await window.getByRole('textbox', { name: 'Name' }).fill(ROUND.second[language])
    await window.getByRole('button', { name: 'Duplicate', exact: true }).click()
    await expect.poll(() => server.ownedBy(basma).map((project) => project.name), { timeout: 30_000 }).toEqual([ROUND.second[language]])
    await page.getByRole('button', { name: ROUND.second[language], exact: true }).click()
    await tree(page, landing.title).click({ timeout: 30_000 })
    const from = inspector(page).getByRole('button', { name: `Copied from ${title}`, exact: true })
    await from.scrollIntoViewIfNeeded()
    await from.click()
    await expect(inspector(page).getByText('Copied from')).toHaveCount(0, { timeout: 30_000 })
    await expect(page.locator('.ProseMirror').first()).toContainText(PRICE.now[language], { timeout: 30_000 })
  })
}
