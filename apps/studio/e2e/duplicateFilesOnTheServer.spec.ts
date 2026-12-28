/**
 * A DUPLICATED PROJECT'S MATERIAL FILES REACH ITS OWN PLACE ON THE SERVER (ADR 0248 point 5,
 * ADR 0244 §1, ADR 0249 point 8). The server keeps a material's file under its project's id
 * (`apps/share/src/projectRoom.ts`, `storedFileKey`), and a duplicate names the same keys as its
 * original, so the copy's files are sent to the copy's own place by the device that makes it,
 * before its copy here is let go (`features/sharing/projectFiles.ts`). A device that never held
 * a file fetches it from the original first. The move survives a connection dropped while the
 * file is on its way, and a tab closed then: the copy stays whole in this browser, and goes when
 * the connection or the next visit comes. A copy whose files have no room on the account stays
 * whole in this browser too, said once in the limit's words (`a-limit-on-use.md`). A second device, which never held the file, opens it
 * from the copy and gets the same bytes. The server is its own code (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { LIMITS_ON_USE } from '@katib/core/sharedProject'
import { ownProjects } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const
type Language = keyof typeof CONTENT

const PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4, 5, 6, 7, 8])
const SHOTS = new URL('../e2e-shots/duplicate-files/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in, signed in as `person`. */
async function device(browser: Browser, server: ShareStandIn, person: StandInPerson, language: Language): Promise<BrowserContext> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  return context
}

/** A page of `context` with project `id` open from its link. */
async function openProject(context: BrowserContext, id: string, language: Language): Promise<Page> {
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].body)
  return page
}

/** A page of `context` on the library. */
async function library(context: BrowserContext): Promise<Page> {
  const page = await context.newPage()
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  return page
}

/** The Navigator's "+" ▸ From a file…, a real file chosen (`materialFileOnTheServer.spec.ts`). */
async function addFileMaterial(page: Page, buffer: Buffer = PNG): Promise<void> {
  await page.locator('[data-materials-branch]').hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'From a file…' }).click()
  await (await chooser).setFiles({ name: 'map.png', mimeType: 'image/png', buffer })
}

/** The files the server keeps for project `id`. */
const filesOf = (server: ShareStandIn, id: string): string[] => [...server.fileBucket.objects.keys()].filter((key) => key.startsWith(`${id}/`))

/** The id of `person`'s project named `name` on the server, once it is there. */
async function idOf(server: ShareStandIn, person: StandInPerson, name: string): Promise<string> {
  await expect.poll(() => server.ownedBy(person).map((project) => project.name)).toContain(name)
  return server.ownedBy(person).find((project) => project.name === name)!.id
}

/** A project of `ana`'s on the account, holding one material that keeps `map.png`, added on
 *  `context` (a device of its own when none is given, closed again once the file and the
 *  material are on the server). */
async function projectWithAFile(browser: Browser, server: ShareStandIn, ana: StandInPerson, language: Language, context?: BrowserContext, buffer: Buffer = PNG): Promise<string> {
  const id = await server.createProject(ana, projectSeed(CONTENT[language]))
  const adding = context ?? (await device(browser, server, ana, language))
  const page = await openProject(adding, id, language)
  await addFileMaterial(page, buffer)
  await expect(page.locator('.mr-pane .mr-page__file')).toContainText('PNG image')
  await expect.poll(() => filesOf(server, id).length).toBe(1)
  await expect(page.locator('.ed-statusbar')).toContainText('Saved', { timeout: 20_000 })
  if (context) await page.close()
  else await adding.close()
  return id
}

/** Duplicate, from the project's card in the library. */
async function duplicate(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name, exact: true }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
}

/** On a device that never held the file: the copy's material opens on it, and Download gives
 *  the very bytes. */
async function expectTheFileOn(context: BrowserContext, copyId: string, language: Language, browserName: string, name: string): Promise<void> {
  const page = await openProject(context, copyId, language)
  await page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
  const pane = page.locator('.mr-pane')
  await expect(pane.locator('.mr-page__file')).toHaveText('PNG image · 16 bytes')
  await shot(page, name, browserName)
  await pane.getByRole('button', { name: /More actions/ }).click()
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: 'Download' }).click()])
  expect(download.suggestedFilename()).toBe('map.png')
  expect(new Uint8Array(readFileSync(await download.path()))).toEqual(new Uint8Array(PNG))
}

for (const language of ['en', 'ar'] as const) {
  const content = CONTENT[language]
  const copy = `${content.project} (Copy)`

  test.describe(`a duplicate's material files (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('the device that holds the file sends it to the copy; a second device opens it', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      // The device that added the file, and so holds it, duplicates the project.
      const first = await device(browser, server, ana, language)
      await projectWithAFile(browser, server, ana, language, first)
      const shelf = await library(first)
      await duplicate(shelf, content.project)
      const copyId = await idOf(server, ana, copy)
      await expect.poll(() => filesOf(server, copyId).length).toBe(1)
      await expect.poll(() => ownProjects(shelf)).toEqual([])
      await shot(shelf, `${language}-copied-on-first`, browserName)

      const second = await device(browser, server, ana, language)
      await expectTheFileOn(second, copyId, language, browserName, `${language}-opened-on-second`)
      await first.close()
      await second.close()
    })

    test('a device that never held the file fetches it from the original first, and sends it to the copy', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      await projectWithAFile(browser, server, ana, language)
      const first = await device(browser, server, ana, language)
      const shelf = await library(first)
      await duplicate(shelf, content.project)
      const copyId = await idOf(server, ana, copy)
      await expect.poll(() => filesOf(server, copyId).length).toBe(1)
      await expect.poll(() => ownProjects(shelf)).toEqual([])

      const second = await device(browser, server, ana, language)
      await expectTheFileOn(second, copyId, language, browserName, `${language}-fetched-then-sent`)
      await first.close()
      await second.close()
    })

    test('a connection dropped while the file is on its way: the copy stays whole here, and moves when it is back', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      await projectWithAFile(browser, server, ana, language)
      const first = await device(browser, server, ana, language)
      const shelf = await library(first)
      server.holdFiles(2000)
      await duplicate(shelf, content.project)
      const copyId = await idOf(server, ana, copy)
      // The copy is on the account, its file not yet: the network goes.
      server.cut(first)
      await shelf.waitForTimeout(2500)
      expect(filesOf(server, copyId)).toEqual([])
      // Nothing of the copy here is let go while its file has not arrived.
      expect(await ownProjects(shelf)).toEqual([copy])
      await shot(shelf, `${language}-dropped-mid-move`, browserName)

      server.holdFiles(0)
      server.restore(first)
      await first.setOffline(true)
      await first.setOffline(false)
      await expect.poll(() => filesOf(server, copyId).length, { timeout: 20_000 }).toBe(1)
      await expect.poll(() => ownProjects(shelf), { timeout: 20_000 }).toEqual([])
      expect(server.ownedBy(ana).map((project) => project.name).filter((name) => name === copy)).toHaveLength(1)

      const second = await device(browser, server, ana, language)
      await expectTheFileOn(second, copyId, language, browserName, `${language}-after-the-drop`)
      await first.close()
      await second.close()
    })

    test('a copy whose files have no room on the account stays whole in this browser, said once', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const first = await device(browser, server, ana, language)
      const id = await projectWithAFile(browser, server, ana, language, first, Buffer.alloc(200_000, 7))
      // The account holds all but 100 kB: room for the copy's writing, none for its file.
      server.sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?').run(LIMITS_ON_USE.storageBytes - 100_000, id)
      const shelf = await library(first)
      await duplicate(shelf, content.project)
      await expect(shelf.locator('.toast__text')).toHaveText(`Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`)
      await expect.poll(() => ownProjects(shelf)).toEqual([copy])
      expect(server.ownedBy(ana).map((project) => project.name)).toEqual([content.project])
      await shot(shelf, `${language}-no-room-for-the-files`, browserName)
      await first.close()
    })

    test('a tab closed while the file is on its way: the next visit sends it', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      await projectWithAFile(browser, server, ana, language)
      const first = await device(browser, server, ana, language)
      const shelf = await library(first)
      server.holdFiles(3000)
      await duplicate(shelf, content.project)
      const copyId = await idOf(server, ana, copy)
      await expect.poll(() => server.asked.some((line) => line.startsWith(`PUT /api/projects/${copyId}/materials/files/`))).toBe(true)
      await shelf.close()
      server.holdFiles(0)
      await new Promise((resolve) => setTimeout(resolve, 3500))
      expect(filesOf(server, copyId)).toEqual([])

      const again = await library(first)
      await expect.poll(() => filesOf(server, copyId).length, { timeout: 20_000 }).toBe(1)
      await expect.poll(() => ownProjects(again), { timeout: 20_000 }).toEqual([])
      expect(server.ownedBy(ana).map((project) => project.name).filter((name) => name === copy)).toHaveLength(1)
      await shot(again, `${language}-after-the-tab-closed`, browserName)

      const second = await device(browser, server, ana, language)
      await expectTheFileOn(second, copyId, language, browserName, `${language}-after-the-tab`)
      await first.close()
      await second.close()
    })
  })
}
