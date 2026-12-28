/**
 * The move at sign-in (ACCT-3; ADR 0248 point 4, in the words of
 * `reference/patterns/moving-work-to-the-account.md`): a writer with ten projects in this browser
 * signs in, and every one moves to the account by itself, unasked and unannounced: one with a
 * named version, which Version history then lists; one in the Trash, which arrives in the
 * account's Trash; one with a document in the Trash. The person's second device finds them all,
 * and this browser keeps none of its own once each is read back. A project larger than the server
 * takes stays, under "On this device", with one notice and Try again, and is tried again silently
 * at the next start. A connection dropped while a project moves, and a tab closed while it moves,
 * leave one project on the account, never two, and none left behind. The phone's checks are
 * `phone-move-at-sign-in.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Each check runs with projects in English and in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test'
import { ownProjects, seedThisBrowser, signInWithCode, trashHere, type HereProject } from './accountHelpers'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const SHOTS = new URL('../e2e-shots/ACCT-3/', import.meta.url)
type Language = 'en' | 'ar'

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

const DIGITS = '٠١٢٣٤٥٦٧٨٩'
const arabicNumber = (n: number) => String(n).replace(/\d/g, (digit) => DIGITS[Number(digit)]!)

/** Ten projects of this browser's own: the eighth with a named version, the ninth in the Trash,
 *  the tenth with a document in the Trash. */
function tenProjects(language: Language): HereProject[] {
  return Array.from({ length: 10 }, (_, index) => {
    const n = index + 1
    const title = language === 'en' ? `Episode ${n}` : `الحلقة ${arabicNumber(n)}`
    const document = {
      id: `d-${n}`,
      title: language === 'en' ? `Episode ${n} script` : `نص الحلقة ${arabicNumber(n)}`,
      heading: language === 'en' ? 'The cold open' : 'الافتتاحية',
      body: language === 'en' ? `Line ${n} of the draft.` : `السطر ${arabicNumber(n)} من المسودة.`,
    }
    const project: HereProject = { id: `p-${n}`, title, documents: [document] }
    if (n === 8) project.named = language === 'en' ? 'First draft' : 'المسودة الأولى'
    if (n === 9) project.trashedAt = '2026-09-22T09:00:00.000Z'
    if (n === 10) {
      project.trashedDocuments = [
        {
          id: 'd-10-cut',
          title: language === 'en' ? 'Cut scene' : 'مشهد محذوف',
          heading: language === 'en' ? 'The scene' : 'المشهد',
          body: language === 'en' ? 'Nobody crossed that day.' : 'لم يعبر أحد ذلك اليوم.',
          deletedAt: '2026-09-21T09:00:00.000Z',
        },
      ]
    }
    return project
  })
}

/** A project too large for the server to take in one piece: one document over its row. */
function tooLarge(language: Language): HereProject {
  return {
    id: 'p-big',
    title: language === 'en' ? 'The long one' : 'الطويلة',
    documents: [{ id: 'd-big', title: language === 'en' ? 'The long one' : 'الطويلة', heading: 'x', body: (language === 'en' ? 'a' : 'ا').repeat(2_000_000) }],
  }
}

/** A desk on the stand-in, signed out, with `projects` in this browser, on the library. */
async function signedOutDesk(browser: Browser, server: ShareStandIn, projects: readonly HereProject[], language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await seedThisBrowser(page, projects)
  await reloadInLibrary(page)
  return { context, page }
}

/** A second desk, signed in as `person`, on the library. */
async function signedInDesk(browser: Browser, server: ShareStandIn, person: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  return { context, page }
}

/** A project's card on the account, and one of this browser's own. */
const card = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const localCard = (page: Page | Locator, name: string) => page.getByRole('button', { name: `Open ${name}`, exact: true })
/** The facts line of the card named `name`, in this browser or on the account. */
const factsOf = (page: Page, name: string) => page.locator('li').filter({ has: page.locator('.project-name').getByText(name, { exact: true }) }).locator('.project-meta')

for (const language of ['en', 'ar'] as const) {
  test.describe(`the move at sign-in (${language === 'en' ? 'English' : 'Arabic'} projects)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('ten projects in this browser move to the account at sign-in, whole, and nothing is said', async ({ browser, browserName }) => {
      test.setTimeout(180_000)
      const ten = tenProjects(language)
      const { context, page } = await signedOutDesk(browser, server, ten, language)
      await expect(localCard(page, ten[0]!.title)).toBeVisible()
      const order = await page.locator('.project-name').allTextContents()
      const facts = await page.locator('.project-list .project-meta').allTextContents()
      expect(facts[0]).toMatch(/document/)
      await shot(page, `${language}-before-sign-in`, browserName)

      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name).sort(), { timeout: 90_000 }).toEqual(ten.map((project) => project.title).sort())
      // Each read back from the server whole, then let go: this browser keeps none of its own.
      await expect.poll(() => ownProjects(page), { timeout: 30_000 }).toEqual([])
      await expect.poll(() => trashHere(page), { timeout: 30_000 }).toEqual({ projects: [], documents: [] })
      // Nothing is said when the move works, and nothing stays "On this device".
      await expect(page.getByText(/upload/i)).toHaveCount(0)
      await expect(page.getByText('On this device')).toHaveCount(0)
      for (const project of ten.filter((candidate) => !candidate.trashedAt)) await expect(card(page, project.title)).toBeVisible()
      // In the order the writer left them, the one worked on last on top, and each card says what
      // it said in this browser: its type, its documents, when it was last worked on.
      expect(await page.locator('.project-name').allTextContents()).toEqual(order)
      await expect.poll(() => page.locator('.project-list .project-meta').allTextContents(), { timeout: 30_000 }).toEqual(facts)
      await shot(page, `${language}-after-sign-in`, browserName)

      // The document of the Trash is the project's deleted one on the server; the trashed
      // project is in the account's Trash.
      const onServer = new Map(server.ownedBy(ana).map((project) => [project.name, project.id]))
      expect(server.textOf(onServer.get(ten[9]!.title)!, 'd-10-cut')).toContain(ten[9]!.trashedDocuments![0]!.body)
      await page.getByRole('button', { name: /^Trash, / }).click()
      await expect(page.getByText(ten[8]!.title, { exact: true })).toBeVisible()
      await shot(page, `${language}-trash`, browserName)
      await page.getByRole('button', { name: 'Back to your projects' }).click()

      // The named version is in Version history.
      await card(page, ten[7]!.title).click()
      await expect(page.locator('.ProseMirror').first()).toContainText(ten[7]!.documents[0]!.body)
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
      await page.getByRole('menu', { name: 'Version history' }).getByRole('menuitem', { name: 'See version history' }).click()
      await expect(page.getByText(ten[7]!.named!, { exact: true }).first()).toBeVisible()
      await shot(page, `${language}-version-history`, browserName)

      // The person's other device: every project, each opening with its words.
      const other = await signedInDesk(browser, server, ana, language)
      for (const project of ten.filter((candidate) => !candidate.trashedAt)) await expect(card(other.page, project.title)).toBeVisible()
      await card(other.page, ten[9]!.title).click()
      await expect(other.page.locator('.ProseMirror').first()).toContainText(ten[9]!.documents[0]!.body)
      await shot(other.page, `${language}-other-device`, browserName)
      // The document that was in this browser's Trash is among the project's deleted documents.
      await other.page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await other.page.getByRole('menuitem', { name: 'Show deleted documents' }).click()
      await expect(other.page.getByRole('dialog', { name: 'Trash' }).getByText(ten[9]!.trashedDocuments![0]!.title, { exact: true })).toBeVisible()
      await shot(other.page, `${language}-deleted-documents`, browserName)
      await other.context.close()
      await context.close()
    })

    test('a project larger than the server takes stays under "On this device", said once with Try again', async ({ browser, browserName }) => {
      test.setTimeout(120_000)
      const small = tenProjects(language)[0]!
      const big = tooLarge(language)
      const { context, page } = await signedOutDesk(browser, server, [small, big], language)
      const smallFacts = factsOf(page, small.title)
      const before = await smallFacts.textContent()
      expect(before).toMatch(/document/)
      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name), { timeout: 60_000 }).toEqual([small.title])
      const notice = page.getByText(`${big.title} is too large to upload to your account.`)
      await expect(notice).toBeVisible({ timeout: 30_000 })
      await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
      const here = page.getByRole('region', { name: 'On this device' })
      await expect(localCard(here, big.title)).toBeVisible()
      // The one that moved says what it said here, with no later event to bring it: the last
      // project to move is followed by no reading of the list.
      await expect(smallFacts).toHaveText(before!, { timeout: 10_000 })
      await shot(page, `${language}-on-this-device`, browserName)
      expect(await ownProjects(page)).toEqual([big.title])

      // The next start: tried again, silently; it is still here, under its heading.
      await reloadInLibrary(page)
      await expect(localCard(page.getByRole('region', { name: 'On this device' }), big.title)).toBeVisible({ timeout: 30_000 })
      await page.waitForTimeout(3000)
      await expect(page.getByText(/upload/i)).toHaveCount(0)
      expect(server.ownedBy(ana).map((project) => project.name)).toEqual([small.title])
      await context.close()
    })

    test('a connection dropped while a project moves leaves it on the account once, and nothing behind', async ({ browser }) => {
      test.setTimeout(120_000)
      const three = tenProjects(language).slice(0, 3)
      const { context, page } = await signedOutDesk(browser, server, three, language)
      // The server makes the first project, and the connection goes before its answer arrives.
      server.holdCreates(1500)
      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      // The first project is on its way: the server has it, and holds its answer.
      await expect.poll(() => server.asked.includes('POST /api/projects'), { timeout: 30_000 }).toBe(true)
      server.cut(context)
      await expect.poll(() => server.ownedBy(ana).length, { timeout: 10_000 }).toBe(1)
      await page.waitForTimeout(2000)
      expect(await ownProjects(page)).toEqual(three.map((project) => project.title).sort())
      // Back online: the one it made is the one it finds, and the others follow.
      server.holdCreates(0)
      server.restore(context)
      await page.evaluate(() => window.dispatchEvent(new Event('online')))
      await expect.poll(() => ownProjects(page), { timeout: 60_000 }).toEqual([])
      expect(server.ownedBy(ana).map((project) => project.name).sort()).toEqual(three.map((project) => project.title).sort())
      await context.close()
    })

    test('a project shared the moment after sign-in, while it moves, is on the account once with the person in it', async ({ browser, browserName }) => {
      test.setTimeout(120_000)
      const [first] = tenProjects(language)
      const { context, page } = await signedOutDesk(browser, server, [first!], language)
      const ben = server.person('ben')
      // The server takes its time making the project, so Share is pressed while it moves.
      server.holdCreates(6000)
      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      await localCard(page, first!.title).click()
      await expect(page.locator('.ProseMirror').first()).toContainText(first!.documents[0]!.body)
      await page.getByRole('button', { name: 'Share', exact: true }).click()
      const share = page.getByRole('dialog').filter({ has: page.getByLabel('Add people by email') })
      await share.getByLabel('Add people by email').fill(ben.email)
      await share.getByRole('button', { name: 'Send' }).click()
      await expect.poll(() => server.ownedBy(ana).length, { timeout: 30_000 }).toBe(1)
      const id = server.ownedBy(ana)[0]!.id
      await expect
        .poll(() => server.members(id).some((member) => member.userId === ben.id) || JSON.stringify(server.mail.sent).includes(ben.email), { timeout: 30_000 })
        .toBe(true)
      server.holdCreates(0)
      await expect.poll(() => ownProjects(page), { timeout: 60_000 }).toEqual([])
      expect(server.ownedBy(ana)).toHaveLength(1)
      await expect(page.getByRole('alert')).toHaveCount(0)
      await shot(page, `${language}-shared-while-moving`, browserName)
      await context.close()
    })

    test('a tab closed while a project moves leaves it on the account once when the studio opens again', async ({ browser }) => {
      test.setTimeout(120_000)
      const two = tenProjects(language).slice(0, 2)
      const { context, page } = await signedOutDesk(browser, server, two, language)
      server.holdCreates(1500)
      await signInWithCode(page, 'ana@example.com')
      const ana = server.person('ana')
      // The first project is on its way: the server has it, and holds its answer.
      await expect.poll(() => server.asked.includes('POST /api/projects'), { timeout: 30_000 }).toBe(true)
      await page.close()
      await expect.poll(() => server.ownedBy(ana).length, { timeout: 10_000 }).toBe(1)
      server.holdCreates(0)
      const again = await context.newPage()
      await openLibrary(again)
      await expect.poll(() => ownProjects(again), { timeout: 60_000 }).toEqual([])
      expect(server.ownedBy(ana).map((project) => project.name).sort()).toEqual(two.map((project) => project.title).sort())
      for (const project of two) await expect(card(again, project.title)).toBeVisible()
      await context.close()
    })
  })
}
