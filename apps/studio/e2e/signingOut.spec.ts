/**
 * Signing out takes the account's projects off this browser (ACCT-4; ADR 0248 point 8, in the
 * words of `reference/patterns/signing-out-where-the-account-keeps-a-copy.md`): after the
 * account menu's Sign out, nothing of the person's projects stays here, the next person who
 * signs in here sees none of them, and the person finds them all again at their next sign-in,
 * from the server. With work not yet on the server, the question comes first. Two tabs of one
 * browser sign out together. The phone's checks are `phone-signing-out.spec.ts`. The server
 * is its own code (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { keptHere, signInWithCode, signOutFromMenu } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const
type Language = keyof typeof CONTENT

const SHOTS = new URL('../e2e-shots/ACCT-4/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in, signed in as `owner`, with `owner`'s project open from its link. */
async function openProject(browser: Browser, server: ShareStandIn, owner: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page; id: string }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, owner)
  await server.attach(context)
  const id = await server.createProject(owner, projectSeed(CONTENT[language]))
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].heading)
  // This browser keeps a copy of the project, and the document last open in it.
  await expect.poll(async () => (await keptHere(page)).copies).toEqual([{ userId: owner.id, sharedId: id }])
  expect(Object.keys((await keptHere(page)).lastDocuments)).toContain(id)
  return { context, page, id }
}

/** Nothing of `id` is kept in this browser. */
async function expectNothingKept(page: Page, id: string): Promise<void> {
  await expect.poll(async () => (await keptHere(page)).copies).toEqual([])
  const kept = await keptHere(page)
  expect(kept.people).toEqual([])
  expect(Object.keys(kept.lastDocuments)).not.toContain(id)
}

for (const language of ['en', 'ar'] as const) {
  test.describe(`signing out (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('Sign out leaves nothing of the projects here; the next person sees none; the person finds them again', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const { context, page, id } = await openProject(browser, server, ana, language)
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expectNothingKept(page, id)
      await expect(page.getByText(CONTENT[language].project, { exact: true })).toHaveCount(0)
      await shot(page, `${language}-signed-out`, browserName)

      // Someone else signs in on this browser: none of Ana's projects, and nothing of hers here.
      const asked = server.asked.length
      await signInWithCode(page, 'bo@example.com')
      await expect.poll(() => server.asked.slice(asked)).toContain('GET /api/projects')
      await expect(page.getByText(/^No projects yet — make your first one/)).toBeVisible()
      await expect(page.getByText(CONTENT[language].project, { exact: true })).toHaveCount(0)
      expect((await keptHere(page)).copies).toEqual([])
      await shot(page, `${language}-next-person`, browserName)
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()

      // Ana signs in again: her project is back, from the server, with its words.
      await signInWithCode(page, ana.email)
      const project = page.getByText(CONTENT[language].project, { exact: true }).first()
      await expect(project).toBeVisible()
      await shot(page, `${language}-signed-in-again`, browserName)
      await project.click()
      await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].body)
      await context.close()
    })

    test('with a change not yet on the server, the question comes first; Discard & Sign out leaves nothing here', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const { context, page, id } = await openProject(browser, server, ana, language)
      server.cut(context)
      const canvas = page.locator('.ProseMirror').first()
      await canvas.getByText(CONTENT[language].body).click()
      await page.keyboard.press('End')
      await page.keyboard.type(' 42')
      await signOutFromMenu(page)
      const question = page.getByRole('dialog', { name: 'Sync your offline changes' })
      await expect(question).toBeVisible()
      await shot(page, `${language}-unsent-question`, browserName)
      await question.getByRole('button', { name: 'Discard & Sign out' }).click()
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expectNothingKept(page, id)
      await shot(page, `${language}-discarded`, browserName)
      // The change never reached the server.
      server.restore(context)
      const room = server.rooms.get(id)!
      expect(JSON.stringify(room.core.currentDocument(room.store.documentIds()[0]!)?.doc ?? null)).not.toContain(' 42')
      await context.close()
    })

    test('signing out in one tab signs the other tab out too, and leaves nothing here', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const { context, page, id } = await openProject(browser, server, ana, language)
      const other = await context.newPage()
      await other.goto(`/?project=${id}`)
      await expect(other.locator('.ProseMirror').first()).toContainText(CONTENT[language].heading)
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      // The other tab closes the project and shows the library, signed out.
      await expect(other.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expect(other.locator('.ProseMirror')).toHaveCount(0)
      await expectNothingKept(other, id)
      await expect(other.getByText(CONTENT[language].project, { exact: true })).toHaveCount(0)
      await shot(other, `${language}-other-tab`, browserName)
      await context.close()
    })
  })
}
