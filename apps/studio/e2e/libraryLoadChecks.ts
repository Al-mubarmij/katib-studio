/**
 * The library loads for someone invited to a shared project, and goes on loading when the
 * browser's storage fails under it (roadmap row L13; the grounding is
 * `research/a-failed-or-dropped-indexeddb-connection.md`). On 2026-09-28 a real invitee saw
 * "Sorry, your documents could not be loaded." on a shared project. These checks walk that
 * person's path, then force each way the read was found to fail (`libraryLoadHelpers.ts` says
 * how each is produced), and read the screen and the console after each.
 *
 * The same checks run on a desk (`libraryLoads.spec.ts`: Chromium, Firefox, WebKit, at
 * 1280×720) and on a phone (`phone-library-loads.spec.ts`: an iPhone in WebKit, a Pixel in
 * Chromium, at 375×812), with the projects in English and in Arabic. The share server is its own
 * code (`shareStandIn.ts`). Pictures go to `e2e-shots/L13/` (not committed).
 *
 * Not a `.spec` file: the two specs call `libraryLoadChecks()`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { seedThisBrowser, type HereProject } from './accountHelpers'
import { currentDocumentRow, isPhone, openTheDocument, toProjectScreen, topBarOf } from './phoneHelpers'
import { projectSeed, ShareStandIn } from './shareStandIn'
import {
  COULD_NOT_LOAD,
  NOT_READ,
  WORDS,
  deviceOf,
  documentIds,
  dropConnections,
  failNextOpens,
  openNewerDatabase,
  putRecord,
  refuseLocalStorageFromNowOn,
  said,
  signInFromTheLink,
  type Language,
} from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = new URL('../e2e-shots/L13/', import.meta.url)

async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname })
}

/** The invited person's own project, as this browser keeps it signed out. */
function ownProject(language: Language): HereProject {
  const words = WORDS[language].own
  return { id: 'p-own', title: words.project, documents: [{ id: 'd-own', title: words.document, heading: words.heading, body: words.body }] }
}

/** A project's card in the library: the account's by its name, this browser's own by "Open …". */
function card(page: Page, name: string): Locator {
  return page.getByRole('button', { name: new RegExp(`^(Open )?${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first()
}

/** Every message on screen: the toast's and the banner's. */
const messages = (page: Page): Locator => page.locator('.toast__text, .notice-banner__text')

/** Nothing told the writer the library failed, and the console holds no failed read. */
async function expectReadQuietly(page: Page): Promise<void> {
  await expect(messages(page).filter({ hasText: COULD_NOT_LOAD })).toHaveCount(0)
  expect((await said(page)).filter((line) => line.includes(NOT_READ) || line.includes('The projects could not be read'))).toEqual([])
}

/** The project just opened from its link or its card, on its document's page. A project on the
 *  account is fetched first, so its page is given longer than a step's five seconds. */
async function expectTheDocument(page: Page, body: string): Promise<void> {
  const opened = isPhone(page) ? currentDocumentRow(page) : page.locator('.ProseMirror').first()
  await expect(opened).toBeVisible({ timeout: 20_000 })
  await openTheDocument(page)
  await expect(page.locator('.ProseMirror').first()).toContainText(body)
}

/** From the open document, back to the library by the studio's own Back. */
async function backToTheLibrary(page: Page): Promise<void> {
  if (isPhone(page)) {
    await toProjectScreen(page)
    await topBarOf(page).getByRole('button', { name: 'Back to the Library' }).tap()
  } else {
    await page.getByRole('button', { name: 'Back to the Library' }).first().click()
  }
}

/** This browser, signed out, on the library with a project of its own. */
async function withOwnProject(page: Page, language: Language): Promise<void> {
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'New project' }).first()).toBeVisible({ timeout: 20_000 })
  await seedThisBrowser(page, [ownProject(language)])
  await reloadInLibrary(page)
  await expect(card(page, WORDS[language].own.project)).toBeVisible({ timeout: 20_000 })
}

export function libraryLoadChecks(): void {
  for (const language of ['en', 'ar'] as const) {
    const words = WORDS[language]

    test.describe(`the library loads (${language === 'en' ? 'English' : 'Arabic'} projects)`, () => {
      let server: ShareStandIn
      test.beforeEach(({ baseURL }) => {
        // Each check loads the studio several times; a loaded machine needs more than a minute.
        test.setTimeout(150_000)
        server = new ShareStandIn(baseURL)
      })
      test.afterEach(() => {
        server.close()
      })

      for (const withOwn of [false, true]) {
        test(`someone invited opens the project and their library reads, ${withOwn ? 'with a project of their own' : 'with nothing of their own'}; then the browser ends the connection`, async ({ browser }, testInfo) => {
          const maya = server.person('maya')
          const omar = server.person('omar')
          const id = await server.createProject(maya, projectSeed(words.shared))
          await server.share(id, maya, omar, 'editor')
          const { page } = await deviceOf(browser, server, testInfo, language)
          if (withOwn) await withOwnProject(page, language)

          // The project's link, signed out; the Sign in window; the project.
          await page.goto(`/?project=${id}`)
          await signInFromTheLink(page, omar.email)
          await expectTheDocument(page, words.shared.body)
          await expectReadQuietly(page)

          // The browser ends the studio's connections, as Safari sometimes does. Before L13
          // the next read of the library failed here, for the tab's life:
          // "The library could not be read InvalidStateError: … The database connection is closing."
          expect(await dropConnections(page)).toBeGreaterThan(0)
          await backToTheLibrary(page)
          await expect(card(page, words.shared.project)).toBeVisible()
          if (withOwn) await expect(card(page, words.own.project)).toBeVisible()
          await expectReadQuietly(page)
          await shot(page, `${language}-${withOwn ? 'own' : 'none'}-library-after-the-drop`)

          // And the project opens again from the library.
          await card(page, words.shared.project).click()
          await expectTheDocument(page, words.shared.body)
          await expectReadQuietly(page)
        })
      }

      test('an open that fails once is opened again; one that keeps failing says so with Try again, which reads the library', async ({ browser }, testInfo) => {
        const { page } = await deviceOf(browser, server, testInfo, language)
        await withOwnProject(page, language)

        // Once: the studio opens the database again by itself, and nothing is said. Before L13
        // the failed open was kept, so the library stayed unread until a reload.
        await failNextOpens(page, 1)
        await reloadInLibrary(page)
        await expect(card(page, words.own.project)).toBeVisible()
        await expectReadQuietly(page)

        // Every open fails: the writer is told, with something to do.
        await failNextOpens(page, 50)
        await reloadInLibrary(page)
        const told = messages(page).filter({ hasText: COULD_NOT_LOAD })
        await expect(told).toHaveCount(1)
        await expect(told).toHaveText(/^Sorry, your (documents|projects) could not be loaded\.$/)
        const again = page.getByRole('button', { name: 'Try again' })
        await expect(again).toBeVisible()
        await shot(page, `${language}-could-not-be-loaded`)

        // The cause goes, and Try again reads what a reload would.
        await failNextOpens(page, 0)
        await again.click()
        await expect(told).toHaveCount(0)
        await reloadInLibrary(page)
        await expect(card(page, words.own.project)).toBeVisible()
        await expectReadQuietly(page)
      })

      test('one record the library cannot read is left out and kept, and the rest shows', async ({ browser }, testInfo) => {
        const { page } = await deviceOf(browser, server, testInfo, language)
        await withOwnProject(page, language)
        // A document with no change time and no sections, and a project with no dates: before
        // L13 either one made the whole library unreadable.
        await putRecord(page, 'documents', { id: 'd-bad', title: words.own.document, projectId: 'p-own' })
        await putRecord(page, 'projects', { id: 'p-bad', title: words.own.heading })
        await reloadInLibrary(page)

        await expect(card(page, words.own.project)).toBeVisible()
        await expectReadQuietly(page)
        expect(await documentIds(page)).toEqual(['d-bad', 'd-own'])

        await card(page, words.own.project).click()
        await expectTheDocument(page, words.own.body)
      })

      test('a Trash that cannot be read, and a browser that refuses localStorage, do not stop the library', async ({ browser }, testInfo) => {
        const { page } = await deviceOf(browser, server, testInfo, language)
        await withOwnProject(page, language)

        await page.evaluate(() => localStorage.setItem('katib.trash.v1', '{not json'))
        await reloadInLibrary(page)
        await expect(card(page, words.own.project)).toBeVisible()
        await expectReadQuietly(page)
        await expect(messages(page)).toHaveCount(0)

        await page.evaluate(() => localStorage.removeItem('katib.trash.v1'))
        await refuseLocalStorageFromNowOn(page)
        await reloadInLibrary(page)
        await expect(card(page, words.own.project)).toBeVisible()
        await expectReadQuietly(page)
        await expect(messages(page)).toHaveCount(0)
      })

      test('a newer studio in another tab is not kept waiting, and this tab offers the reload', async ({ browser }, testInfo) => {
        const { context, page } = await deviceOf(browser, server, testInfo, language)
        await withOwnProject(page, language)

        // The other tab's studio is one version on. Before L13 its open waited for good,
        // because this tab held its connection ("blocked").
        const other = await context.newPage()
        await openLibrary(other)
        await expect(card(other, words.own.project)).toBeVisible()
        expect(await openNewerDatabase(other, 4)).toBe('opened')
        await other.close()

        // This tab is the older one now. Its next read says so, with the reload.
        await reloadInLibrary(page)
        const ready = messages(page).filter({ hasText: 'A new version of Katib Studio is ready.' })
        await expect(ready).toHaveCount(1)
        await expect(page.getByRole('button', { name: 'Reload to update' })).toBeVisible()
        await expect(messages(page).filter({ hasText: COULD_NOT_LOAD })).toHaveCount(0)
        await shot(page, `${language}-a-newer-studio`)
      })
    })
  }
}
