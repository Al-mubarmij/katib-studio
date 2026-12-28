/**
 * The move at sign-in, on a phone (ACCT-3; ADR 0248 point 4; the grounding's J3): a phone with ten
 * projects of its own signs in from the Library's More, and every one moves to the account by
 * itself, the one in the Trash into the account's Trash, with nothing said; the phone keeps none of
 * its own once each is read back. A project larger than the server takes stays, under "On this
 * device", with one notice and Try again. A connection dropped while a project moves leaves it on
 * the account once. The desk's checks are `moveAtSignIn.spec.ts`. The server is its own code
 * (`shareStandIn.ts`).
 *
 * Each check runs with projects in English and in Arabic, in the phone profiles.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test'
import { ownProjects, seedThisBrowser, signInWithCode, trashHere, type HereProject } from './accountHelpers'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { topBarOf } from './phoneHelpers'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = new URL('../e2e-shots/ACCT-3/', import.meta.url)
type Language = 'en' | 'ar'

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

const DIGITS = '٠١٢٣٤٥٦٧٨٩'
const arabicNumber = (n: number) => String(n).replace(/\d/g, (digit) => DIGITS[Number(digit)]!)

/** Ten projects of the phone's own, the ninth in its Trash. */
function tenProjects(language: Language): HereProject[] {
  return Array.from({ length: 10 }, (_, index) => {
    const n = index + 1
    const project: HereProject = {
      id: `p-${n}`,
      title: language === 'en' ? `Episode ${n}` : `الحلقة ${arabicNumber(n)}`,
      documents: [
        {
          id: `d-${n}`,
          title: language === 'en' ? `Episode ${n} script` : `نص الحلقة ${arabicNumber(n)}`,
          heading: language === 'en' ? 'The cold open' : 'الافتتاحية',
          body: language === 'en' ? `Line ${n} of the draft.` : `السطر ${arabicNumber(n)} من المسودة.`,
        },
      ],
    }
    if (n === 9) project.trashedAt = '2026-09-22T09:00:00.000Z'
    return project
  })
}

/** A phone on the stand-in, signed out, with `projects` of its own, on the library. */
async function signedOutPhone(browser: Browser, testInfo: TestInfo, server: ShareStandIn, projects: readonly HereProject[], language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  await expect(topBarOf(page).getByRole('button', { name: 'More' })).toBeVisible()
  await seedThisBrowser(page, projects)
  await reloadInLibrary(page)
  return { context, page }
}

const row = (page: Page, name: string) => page.getByRole('button', { name: `Open ${name}`, exact: true })

for (const language of ['en', 'ar'] as const) {
  test.describe(`on a phone, the move at sign-in (${language === 'en' ? 'English' : 'Arabic'} projects)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test("the phone's ten projects move to the account at sign-in, and nothing is said", async ({ browser }) => {
      test.setTimeout(180_000)
      const testInfo = test.info()
      const ten = tenProjects(language)
      const { context, page } = await signedOutPhone(browser, testInfo, server, ten, language)
      await expect(row(page, ten[0]!.title)).toBeVisible()
      const order = await page.locator('.phone-project__title').allTextContents()
      const facts = await page.locator('.phone-project__facts').allTextContents()
      expect(facts[0]).toMatch(/document/)
      await shot(page, `${language}-before-sign-in`, testInfo.project.name)

      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name).sort(), { timeout: 90_000 }).toEqual(ten.map((project) => project.title).sort())
      await expect.poll(() => ownProjects(page), { timeout: 30_000 }).toEqual([])
      await expect.poll(() => trashHere(page), { timeout: 30_000 }).toEqual({ projects: [], documents: [] })
      await expect(page.getByText(/upload/i)).toHaveCount(0)
      await expect(page.getByRole('region', { name: 'On this device' })).toHaveCount(0)
      for (const project of ten.filter((candidate) => !candidate.trashedAt)) await expect(row(page, project.title)).toBeAttached()
      // Hers alone, so no row carries the sharing mark (the grounding's J2.3).
      await expect(page.locator('.phone-project__shared')).toHaveCount(0)
      // In the order the writer left them, the one worked on last on top, and each row says what
      // it said on this phone: its type, its documents, when it was last worked on.
      expect(await page.locator('.phone-project__title').allTextContents()).toEqual(order)
      await expect.poll(() => page.locator('.phone-project__facts').allTextContents(), { timeout: 30_000 }).toEqual(facts)
      await shot(page, `${language}-after-sign-in`, testInfo.project.name)
      await row(page, ten[0]!.title).tap()
      await expect(page.locator('.ProseMirror').first()).toContainText(ten[0]!.documents[0]!.body)
      await context.close()
    })

    test('a project larger than the server takes stays under "On this device", said once with Try again', async ({ browser }) => {
      test.setTimeout(120_000)
      const testInfo = test.info()
      const small = tenProjects(language)[0]!
      const big: HereProject = {
        id: 'p-big',
        title: language === 'en' ? 'The long one' : 'الطويلة',
        documents: [{ id: 'd-big', title: language === 'en' ? 'The long one' : 'الطويلة', heading: 'x', body: (language === 'en' ? 'a' : 'ا').repeat(2_000_000) }],
      }
      const { context, page } = await signedOutPhone(browser, testInfo, server, [small, big], language)
      const smallFacts = page.locator('.phone-project').filter({ has: row(page, small.title) }).locator('.phone-project__facts')
      const before = await smallFacts.textContent()
      expect(before).toMatch(/document/)
      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name), { timeout: 60_000 }).toEqual([small.title])
      await expect(page.getByText(`${big.title} is too large to upload to your account.`)).toBeVisible({ timeout: 30_000 })
      await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
      const here = page.getByRole('region', { name: 'On this device' })
      await expect(here.getByRole('button', { name: `Open ${big.title}`, exact: true })).toBeVisible()
      // The one that moved says what it said here, with no later event to bring it: the last
      // project to move is followed by no reading of the list.
      await expect(smallFacts).toHaveText(before!, { timeout: 10_000 })
      await shot(page, `${language}-on-this-device`, testInfo.project.name)
      await context.close()
    })

    test('a connection dropped while a project moves leaves it on the account once', async ({ browser }) => {
      test.setTimeout(120_000)
      const testInfo = test.info()
      const two = tenProjects(language).slice(0, 2)
      const { context, page } = await signedOutPhone(browser, testInfo, server, two, language)
      server.holdCreates(1500)
      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      // The first project is on its way: the server has it, and holds its answer.
      await expect.poll(() => server.asked.includes('POST /api/projects'), { timeout: 30_000 }).toBe(true)
      server.cut(context)
      await expect.poll(() => server.ownedBy(ana).length, { timeout: 10_000 }).toBe(1)
      server.holdCreates(0)
      server.restore(context)
      await page.evaluate(() => window.dispatchEvent(new Event('online')))
      await expect.poll(() => ownProjects(page), { timeout: 60_000 }).toEqual([])
      expect(server.ownedBy(ana).map((project) => project.name).sort()).toEqual(two.map((project) => project.title).sort())
      await context.close()
    })
  })
}
