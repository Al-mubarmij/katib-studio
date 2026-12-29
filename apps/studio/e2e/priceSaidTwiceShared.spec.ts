/**
 * TWO PEOPLE ON THE NIGHT THE PRICE CHANGED (C9-14, ADR 0259, ADR 0236): each says of another place that it is
 * right as it is, one of them offline, and both keep both; one takes it back and it is so for both; the search
 * title and the description are written by two; and two posts are tied for everybody. A commenter sees what is
 * ignored and can change none of it. The desk's walk is `priceSaidTwice.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { factButton, main, places, root, tree } from './factsHelpers'
import { LANGUAGES, PAGES, price, PRICE, priceNight, type Language } from './priceSaidTwiceSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
test.afterEach(async ({ browser }) => {
  for (const context of browser.contexts()) await context.close()
})

async function open(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await page.goto(`/?project=${id}`)
  await expect(root(page, 'Facts')).toBeVisible({ timeout: 30_000 })
  return page
}
async function shared(baseURL: string | undefined, language: Language, role: 'editor' | 'commenter') {
  const server = new ShareStandIn(baseURL)
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const { project, documents } = priceNight(language, { facts: [price(true)] })
  const id = await server.createProject(ana, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] } as never, manuscript))
  await server.share(id, ana, basma, role)
  return { server, ana, basma, id }
}
const thePrice = async (page: Page) => {
  await root(page, 'Facts').click()
  await factButton(page, PRICE.name).click()
}
const still = (page: Page, words: string) => places(page, /^Still/).getByRole('listitem').filter({ hasText: words })
const ignored = (page: Page, words: string) => places(page, /^Not changed/).getByRole('listitem').filter({ hasText: words })

for (const language of LANGUAGES) {
  test(`${language}: each lets one place stand, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const { server, ana, basma, id } = await shared(baseURL, language, 'editor')
    const [one, two] = [await open(browser, server, ana, id, language), await open(browser, server, basma, id, language)]
    for (const page of [one, two]) await thePrice(page)
    server.cut(two.context())
    await still(one, PRICE.told.ar).getByRole('button', { name: /^Ignore:/ }).click()
    await still(two, PRICE.told.en).getByRole('button', { name: /^Ignore:/ }).click()
    // And while she is away the words beside it change.
    await places(one, /^Still/).getByRole('listitem').filter({ hasText: PAGES.landingEn!.title }).getByRole('button', { name: /^Replace:/ }).click()
    server.restore(two.context())
    for (const page of [one, two]) {
      for (const words of [PRICE.told.ar, PRICE.told.en]) await expect(ignored(page, words)).toContainText('Ignored', { timeout: 30_000 })
      await expect(places(page, /^Still/).getByRole('listitem')).toHaveCount(12)
    }
    await ignored(two, PRICE.told.ar).getByRole('button', { name: /^Restore:/ }).click()
    for (const page of [one, two]) await expect(still(page, PRICE.told.ar)).toHaveCount(1)
    await expect(ignored(one, PRICE.told.en)).toHaveCount(1)
  })

  test(`${language}: a search title and its description by two people, and two threads tied for both`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const { server, ana, basma, id } = await shared(baseURL, language, 'editor')
    const [one, two] = [await open(browser, server, ana, id, language), await open(browser, server, basma, id, language)]
    const put = async (page: Page, part: string, words: string) => {
      await tree(page, PAGES.landingEn!.title).click()
      await expect(page.locator('.ProseMirror')).toContainText('Order a box')
      await page.getByRole('menuitem', { name: 'Insert' }).first().click()
      await page.getByRole('menuitem', { name: 'Part of the page' }).click()
      await page.getByRole('menuitem', { name: part, exact: true }).click()
      await page.waitForTimeout(400)
      await page.keyboard.insertText(words)
    }
    await put(one, 'SEO title', PRICE.search.en)
    await expect(two.getByRole('main')).toBeVisible()
    await put(two, 'Meta description', PRICE.under.en)
    for (const page of [one, two]) {
      await expect(page.locator('.ProseMirror')).toContainText(PRICE.search.en)
      await expect(page.locator('.ProseMirror')).toContainText(PRICE.under.en)
    }
    await root(one, 'Calendar').focus()
    await one.keyboard.press('ArrowRight')
    await tree(one, PAGES.threadAr!.title).click()
    const row = one.getByRole('button', { name: /^Other language/ })
    await row.scrollIntoViewIfNeeded()
    await one.waitForTimeout(200)
    await row.click()
    await one.getByRole('menuitem', { name: PAGES.threadEn!.title }).click()
    await root(two, 'Calendar').focus()
    await two.keyboard.press('ArrowRight')
    await expect(two.getByRole('treeitem').filter({ hasText: PAGES.threadAr!.title }).getByRole('button', { name: /^(Arabic|English)/ })).toHaveCount(2)
  })

  test(`${language}: a commenter reads what is ignored`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const { server, ana, basma, id } = await shared(baseURL, language, 'commenter')
    const [one, two] = [await open(browser, server, ana, id, language), await open(browser, server, basma, id, language)]
    for (const page of [one, two]) await thePrice(page)
    await still(one, PRICE.told.ar).getByRole('button', { name: /^Ignore:/ }).click()
    await expect(ignored(two, PRICE.told.ar)).toContainText('Ignored', { timeout: 30_000 })
    const restore = ignored(two, PRICE.told.ar).getByRole('button', { name: /^Restore:/ })
    if (await restore.count()) await expect(restore).toHaveAttribute('aria-disabled', 'true')
    await expect(main(two)).toContainText(PRICE.now.ar)
  })
}
