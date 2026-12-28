/**
 * Every project on every device, on a phone (ACCT-6; ADR 0248 point 1, ADR 0249 point 8; the
 * phone design's J3.3): a phone signed in keeps each project of the person's list in its own
 * copy, fetched in the background, so every one opens on the plane though none was opened on the
 * phone; one made on another device while the phone is online is kept too, once the list is read
 * again as the app comes back into view. The desk's checks are
 * `everyProjectOnEveryDevice.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Each check runs with projects in English and in Arabic, in the phone profiles.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test'
import { keptCopies, WORDS_ON_EVERY_DEVICE } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary } from './library'

type Language = keyof typeof WORDS_ON_EVERY_DEVICE
const SHOTS = new URL('../e2e-shots/ACCT-6/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

/** A phone on the stand-in, signed in as `person`, on the library. */
async function phone(browser: Browser, testInfo: TestInfo, server: ShareStandIn, person: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  return { context, page }
}

/** The project's row opens it, with its words on the page. */
async function opensWith(page: Page, name: string, body: string): Promise<void> {
  await page.getByRole('button', { name: `Open ${name}` }).tap()
  await expect(page.locator('.ProseMirror').first()).toContainText(body)
}

for (const language of ['en', 'ar'] as const) {
  const [one, two, three] = WORDS_ON_EVERY_DEVICE[language]

  test.describe(`on a phone, every project on every device (${language === 'en' ? 'English' : 'Arabic'} projects)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('the phone keeps every project of the list, and opens each on the plane', async ({ browser }) => {
      const testInfo = test.info()
      const ana = server.person('ana')
      const first = await server.createProject(ana, projectSeed(one, { project: 'p-one', document: 'd-one' }))
      const second = await server.createProject(ana, projectSeed(two, { project: 'p-two', document: 'd-two' }))
      const { context, page } = await phone(browser, testInfo, server, ana, language)
      await expect.poll(async () => (await keptCopies(page)).map((copy) => copy.sharedId).sort(), { timeout: 20_000 }).toEqual([first, second].sort())

      server.cut(context)
      await openLibrary(page)
      await expect(page.getByRole('button', { name: `Open ${one.project}` })).toBeVisible()
      await shot(page, `${language}-offline-library`, testInfo.project.name)
      await opensWith(page, one.project, one.body)
      await shot(page, `${language}-offline-first`, testInfo.project.name)
      await openLibrary(page)
      await opensWith(page, two.project, two.body)
      await context.close()
    })

    test('a project made on another device is kept on the phone once the app comes back into view', async ({ browser }) => {
      const testInfo = test.info()
      const ana = server.person('ana')
      await server.createProject(ana, projectSeed(one, { project: 'p-one', document: 'd-one' }))
      const { context, page } = await phone(browser, testInfo, server, ana, language)
      await expect.poll(async () => (await keptCopies(page)).length, { timeout: 20_000 }).toBe(1)

      const made = await server.createProject(ana, projectSeed(three, { project: 'p-three', document: 'd-three' }))
      await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
      await expect.poll(async () => (await keptCopies(page)).map((copy) => copy.sharedId), { timeout: 20_000 }).toContain(made)

      server.cut(context)
      await openLibrary(page)
      await opensWith(page, three.project, three.body)
      await shot(page, `${language}-made-elsewhere-offline`, testInfo.project.name)
      await context.close()
    })
  })
}
