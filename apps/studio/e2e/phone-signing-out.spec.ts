/**
 * Signing out on a phone takes the account's projects off this browser (ACCT-4; ADR 0248 point
 * 8, `reference/patterns/signing-out-where-the-account-keeps-a-copy.md`): from the library's
 * account menu, nothing of the person's projects stays, the next person who signs in sees none
 * of them, and the person finds them again at their next sign-in. With work not yet on the
 * server, the question comes first. The desk's checks, with two tabs, are `signingOut.spec.ts`.
 * The server is its own code (`shareStandIn.ts`).
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { keptHere, signInWithCode, signOutFromMenu } from './accountHelpers'
import { expectInsideWindow } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const

const SHOTS = new URL('../e2e-shots/ACCT-4/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

/** From a document of the project to the library, by the top bar's Back twice. */
async function backToLibrary(page: Page, project: string): Promise<void> {
  await page.getByRole('button', { name: `Back to “${project}”` }).click()
  await page.getByRole('button', { name: 'Back to the Library' }).click()
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
}

/** Nothing of `id` is kept in this browser. */
async function expectNothingKept(page: Page, id: string): Promise<void> {
  await expect.poll(async () => (await keptHere(page)).copies).toEqual([])
  const kept = await keptHere(page)
  expect(kept.people).toEqual([])
  expect(Object.keys(kept.lastDocuments)).not.toContain(id)
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test.describe(`on a phone, signing out (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    let context: BrowserContext
    let page: Page
    let id: string
    test.beforeEach(async ({ browser, baseURL }, testInfo) => {
      server = new ShareStandIn(baseURL)
      context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      const ana = server.person('ana')
      server.signIn(context, ana)
      await server.attach(context)
      id = await server.createProject(ana, projectSeed(words))
      page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.body)
      await expect.poll(async () => (await keptHere(page)).copies).toEqual([{ userId: ana.id, sharedId: id }])
    })
    test.afterEach(async () => {
      server.close()
      await context.close()
    })

    test('Sign out leaves nothing of the projects here; the next person sees none; the person finds them again', async () => {
      const testInfo = test.info()
      await backToLibrary(page, words.project)
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expectNothingKept(page, id)
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toHaveCount(0)
      await shot(page, `${language}-signed-out`, testInfo.project.name)

      const asked = server.asked.length
      await signInWithCode(page, 'bo@example.com')
      await expect.poll(() => server.asked.slice(asked)).toContain('GET /api/projects')
      await expect(page.getByText(/^No projects yet — make your first one/)).toBeVisible()
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toHaveCount(0)
      expect((await keptHere(page)).copies).toEqual([])
      await shot(page, `${language}-next-person`, testInfo.project.name)
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()

      await signInWithCode(page, 'ana@example.com')
      const open = page.getByRole('button', { name: `Open ${words.project}` })
      await expect(open).toBeVisible()
      await shot(page, `${language}-signed-in-again`, testInfo.project.name)
      await open.click()
      await expect(page.locator('.ProseMirror').first()).toContainText(words.body)
    })

    test('with a change not yet on the server, the question comes first; Discard & Sign out leaves nothing here', async () => {
      const testInfo = test.info()
      server.cut(context)
      const canvas = page.locator('.ProseMirror').first()
      await canvas.getByText(words.body).click()
      await page.keyboard.press('End')
      await page.keyboard.type(' 42')
      await backToLibrary(page, words.project)
      await signOutFromMenu(page)
      const question = page.getByRole('dialog', { name: 'Sync your offline changes' })
      await expect(question).toBeVisible()
      const discard = question.getByRole('button', { name: 'Discard & Sign out' })
      await expectInsideWindow(page, [discard])
      await shot(page, `${language}-unsent-question`, testInfo.project.name)
      await discard.click()
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expectNothingKept(page, id)
      await shot(page, `${language}-discarded`, testInfo.project.name)
      server.restore(context)
      const room = server.rooms.get(id)!
      expect(JSON.stringify(room.core.currentDocument(room.store.documentIds()[0]!)?.doc ?? null)).not.toContain(' 42')
    })
  })
}
