/**
 * A MATERIAL'S KEPT FILE, ON THE SERVER (MB-3; ADR 0244 §1, ADR 0249 points 1 and 8).
 *
 * A file added to a material in a shared project is kept on the device that added it, at
 * once, and sent to the server under the same key; a second device, which never had it, opens
 * it too — fetched from the server the moment the material is opened, then kept for next time
 * (ADR 0249 point 8, "fetched on a device when the material is opened"). A file over the
 * studio's own 25 MB is refused before anything is kept, in the pattern record's own words
 * (`reference/patterns/a-limit-on-use.md`). The server is its own code (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { LIMITS_ON_USE } from '@katib/core/sharedProject'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const
type Language = keyof typeof CONTENT

const SHOTS = new URL('../e2e-shots/MB-3/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in, signed in as `person`, with the project open from its link. */
async function openProject(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].body)
  return { context, page }
}

/**
 * A writer's new material from a file: the Navigator's "+" ▸ From a file…, a real file chosen.
 * `chooseFile.ts` makes its `<input type="file">` only inside the press and clicks it at once,
 * the browser's own dialog — so the listener goes up first and the dialog is answered, rather
 * than the input hunted for afterward (it is never in the DOM long enough for that).
 */
async function addFileMaterial(page: Page, file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
  const branch = page.locator('[data-materials-branch]')
  await branch.hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'From a file…' }).click()
  await (await chooser).setFiles(file)
}

const pane = (page: Page) => page.locator('.mr-pane')

for (const language of ['en', 'ar'] as const) {
  const content = CONTENT[language]
  test.describe(`a material's kept file, on the server (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('is kept on the device that added it and sent to the server; a second device fetches it, and can download it', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const ben = server.person('ben')
      const id = await server.createProject(ana, projectSeed(content))
      await server.share(id, ana, ben, 'editor')
      const first = await openProject(browser, server, ana, id, language)
      const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4])

      await addFileMaterial(first.page, { name: 'map.png', mimeType: 'image/png', buffer: png })
      await expect(pane(first.page)).toBeVisible()
      await expect(pane(first.page).locator('.mr-page__file')).toHaveText('PNG image · 12 bytes')
      await shot(first.page, `${language}-added-on-first`, browserName)

      // The server holds the bytes, under the material's own key, once the upload lands.
      await expect.poll(() => server.fileBucket.objects.size).toBeGreaterThan(0)
      const [stored] = [...server.fileBucket.objects.values()]
      expect(new Uint8Array(stored!.bytes)).toEqual(new Uint8Array(png))

      // A second device signs in, opens the same project, and has never held this file: the
      // Materials button opens the pane on it (the only one), fetched from the server.
      const second = await openProject(browser, server, ben, id, language)
      await second.page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
      await expect(pane(second.page)).toBeVisible()
      await expect(pane(second.page).locator('.mr-page__file')).toHaveText('PNG image · 12 bytes')
      await shot(second.page, `${language}-opened-on-second`, browserName)

      await pane(second.page).getByRole('button', { name: /More actions/ }).click()
      const [download] = await Promise.all([second.page.waitForEvent('download'), second.page.getByRole('menuitem', { name: 'Download' }).click()])
      expect(download.suggestedFilename()).toBe('map.png')
      const path = await download.path()
      expect(path).not.toBeNull()

      await first.context.close()
      await second.context.close()
    })

    test('refuses a file over the studio\'s own 25 MB, before anything is kept, and nothing is added', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content))
      const { context, page } = await openProject(browser, server, ana, id, language)
      const big = Buffer.alloc(LIMITS_ON_USE.fileBytes + 1)

      await addFileMaterial(page, { name: 'big.bin', mimeType: 'application/octet-stream', buffer: big })
      const notice = page.locator('.toast__text')
      await expect(notice).toHaveText(`This file is over the ${LIMITS_ON_USE.fileMegabytes} MB limit.`)
      await expect(pane(page)).toHaveCount(0)
      expect(server.fileBucket.objects.size).toBe(0)
      await shot(page, `${language}-too-large`, browserName)
      await context.close()
    })
  })
}
