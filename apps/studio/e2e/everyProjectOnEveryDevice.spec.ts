/**
 * Every project on every device (ACCT-6; ADR 0248 point 1, ADR 0249 point 8): a device signed in
 * keeps each project of the person's list in its own copy, fetched in the background, so every
 * one opens with no connection though none was opened here; a project made on another device
 * while this one is online is kept too, once the list is read again as the page comes back into
 * view; and a project fetched once is not fetched again until its change time moves. The phone's
 * checks are `phone-every-project-on-every-device.spec.ts`. The server is its own code
 * (`shareStandIn.ts`).
 *
 * Each check runs with projects in English and in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { keptCopies, WORDS_ON_EVERY_DEVICE } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const SHOTS = new URL('../e2e-shots/ACCT-6/', import.meta.url)
type Language = keyof typeof WORDS_ON_EVERY_DEVICE

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in, signed in as `person`, on the library. */
async function desk(browser: Browser, server: ShareStandIn, person: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  return { context, page }
}

/** The project's card opens it, with its words on the page. */
async function opensWith(page: Page, name: string, body: string): Promise<void> {
  await page.getByRole('button', { name, exact: true }).click()
  await expect(page.locator('.ProseMirror').first()).toContainText(body)
}

for (const language of ['en', 'ar'] as const) {
  const [one, two, three] = WORDS_ON_EVERY_DEVICE[language]

  test.describe(`every project on every device (${language === 'en' ? 'English' : 'Arabic'} projects)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('a device keeps every project of the list, and opens each with no connection', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const first = await server.createProject(ana, projectSeed(one, { project: 'p-one', document: 'd-one' }))
      const second = await server.createProject(ana, projectSeed(two, { project: 'p-two', document: 'd-two' }))
      const { context, page } = await desk(browser, server, ana, language)
      // Nothing is opened here: the library alone keeps them.
      await expect.poll(async () => (await keptCopies(page)).map((copy) => copy.sharedId).sort(), { timeout: 20_000 }).toEqual([first, second].sort())
      // Each project was fetched once, and nothing of either is open.
      const joins = server.received.filter((frame) => frame.kind === 'join').length
      expect(joins).toBe(2)

      // The same list again (the page comes back into view): nothing is fetched again.
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await page.waitForTimeout(1500)
      expect(server.received.filter((frame) => frame.kind === 'join').length).toBe(joins)

      // The plane: no connection, and the studio opened again.
      server.cut(context)
      await openLibrary(page)
      await expect(page.getByRole('button', { name: one.project, exact: true })).toBeVisible()
      await shot(page, `${language}-offline-library`, browserName)
      await opensWith(page, one.project, one.body)
      await shot(page, `${language}-offline-first`, browserName)
      await openLibrary(page)
      await opensWith(page, two.project, two.body)
      await context.close()
    })

    test('a project made on another device while this one is online is kept here once the list is read again', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      await server.createProject(ana, projectSeed(one, { project: 'p-one', document: 'd-one' }))
      const { context, page } = await desk(browser, server, ana, language)
      await expect.poll(async () => (await keptCopies(page)).length, { timeout: 20_000 }).toBe(1)

      // Made on the person's other device: the server has it, this device does not yet.
      const made = await server.createProject(ana, projectSeed(three, { project: 'p-three', document: 'd-three' }))
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await expect.poll(async () => (await keptCopies(page)).map((copy) => copy.sharedId), { timeout: 20_000 }).toContain(made)
      await expect(page.getByRole('button', { name: three.project, exact: true })).toBeVisible()

      server.cut(context)
      await openLibrary(page)
      await opensWith(page, three.project, three.body)
      await shot(page, `${language}-made-elsewhere-offline`, browserName)
      await context.close()
    })
  })
}
