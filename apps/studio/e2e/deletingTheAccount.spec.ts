/**
 * Deleting the account, with its export (ACCT-8; ADR 0248 point 10, in the words of
 * `reference/patterns/deleting-an-account-that-owns-shared-items.md` and its Differences).
 * "Start export" downloads one ZIP whose project file a signed-out browser adds back with
 * "Add a Project Copy (.ktb)…". The confirmation says every project goes, names the ones other
 * people are in and counts all of them. After the deletion this browser keeps nothing of the
 * person's projects, its other tab is signed out too, and the server holds none of them. The
 * phone's checks are `phone-deleting-the-account.spec.ts`. The server is its own code
 * (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { keptHere, ownDocumentsHold, ownProjects, storedZipFiles } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', second: 'Launch plan', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.', file: 'projects/01-episode-12.ktb' },
  ar: { project: 'الحلقة ١٢', second: 'خطة الإطلاق', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.', file: 'projects/01-الحلقة-١٢.ktb' },
} as const

const SHOTS = new URL('../e2e-shots/ACCT-8/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

async function openAccountWindow(page: Page) {
  await page.getByRole('button', { name: 'Open user menu' }).click()
  await page.getByRole('menuitem', { name: 'Manage account' }).click()
  const account = page.getByRole('dialog', { name: 'Account' })
  await expect(account).toBeVisible()
  return account
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  const locale = language === 'ar' ? 'ar-SA' : 'en-GB'
  test.describe(`deleting the account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test('Start export downloads one ZIP, and its project opens again in a signed-out browser', async ({ browser, baseURL, browserName }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale })
      const ana = server.person('ana')
      server.signIn(context, ana)
      await server.attach(context)
      const id = await server.createProject(ana, projectSeed(words))
      const page = await context.newPage()
      await openLibrary(page)
      await expect(page.getByText(words.project, { exact: true }).first()).toBeVisible()

      const account = await openAccountWindow(page)
      const [download] = await Promise.all([page.waitForEvent('download'), account.getByRole('button', { name: 'Start export' }).click()])
      expect(download.suggestedFilename()).toBe('katib-account-data.zip')
      const files = storedZipFiles(await readFile(await download.path()))
      expect([...files.keys()]).toEqual(['account.json', words.file])
      const rows = JSON.parse(files.get('account.json')!) as { account: { email: string }; projects: unknown[] }
      expect(rows.account.email).toBe(ana.email)
      expect(rows.projects).toEqual([{ id, name: words.project, file: words.file }])
      await shot(page, `${language}-account-window`, browserName)

      // Another browser, signed out: the project file is added as any Project Copy is.
      const saved = testInfo.outputPath('project.ktb')
      await writeFile(saved, files.get(words.file)!)
      const elsewhere = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale })
      await server.attach(elsewhere)
      const fresh = await elsewhere.newPage()
      await fresh.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showOpenFilePicker
      })
      await openLibrary(fresh)
      await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
      const input = fresh.locator('input[type="file"][accept=".ktb"]')
      await input.waitFor({ state: 'attached' })
      await input.setInputFiles(saved)
      await expect(fresh.getByText(/Imported 1 document/)).toBeVisible()
      await expect(fresh.getByText(words.project, { exact: true }).first()).toBeVisible()
      expect(await ownProjects(fresh)).toContain(words.project)
      expect(await ownDocumentsHold(fresh, words.body)).toBe(true)
      await shot(fresh, `${language}-added-back-signed-out`, browserName)

      server.close()
      await elsewhere.close()
      await context.close()
    })

    test('the confirmation says what goes, and after it nothing of the account is here, in another tab or on the server', async ({ browser, baseURL, browserName }) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale })
      const ana = server.person('ana')
      const bo = server.person('bo')
      server.signIn(context, ana)
      await server.attach(context)
      const alone = await server.createProject(ana, projectSeed(words))
      const shared = await server.createProject(ana, projectSeed({ ...words, project: words.second }, { project: 'project-second', document: 'doc-second' }))
      await server.share(shared, ana, bo, 'editor')
      const page = await context.newPage()
      await openLibrary(page)
      await expect(page.getByText(words.project, { exact: true }).first()).toBeVisible()
      await expect(page.getByText(words.second, { exact: true }).first()).toBeVisible()
      // Both projects are kept on this device before the account goes (ACCT-6).
      await expect.poll(async () => (await keptHere(page)).copies.map((copy) => copy.sharedId).sort()).toEqual([alone, shared].sort())
      const other = await context.newPage()
      await openLibrary(other)
      await expect(other.getByText(words.project, { exact: true }).first()).toBeVisible()

      const account = await openAccountWindow(page)
      await account.getByRole('button', { name: 'Delete account' }).click()
      const block = account.locator('.acct-delete-block')
      await expect(block.getByRole('heading', { name: 'Delete your entire account permanently?' })).toBeVisible()
      await expect(block.locator('p')).toHaveText([
        'This action cannot be undone. This will permanently delete your entire account. All your projects will be deleted, and you will be removed from all shared projects.',
        'These will be deleted for everyone in them:',
        'Type "Delete account" below to continue.',
      ])
      await expect(block.locator('li')).toHaveText([words.second])
      const confirm = block.getByRole('button', { name: 'Permanently delete account and 2 projects' })
      await expect(confirm).toBeDisabled()
      await shot(page, `${language}-confirmation`, browserName)
      await account.getByLabel('Confirmation').fill('Delete account')
      await confirm.click()

      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expect(account).toBeHidden()
      await expect(page.getByText(words.project, { exact: true })).toHaveCount(0)
      await expect(page.getByText(words.second, { exact: true })).toHaveCount(0)
      await expect.poll(async () => (await keptHere(page)).copies).toEqual([])
      const kept = await keptHere(page)
      expect(kept.people).toEqual([])
      expect(Object.keys(kept.lastDocuments)).toEqual([])
      await shot(page, `${language}-after`, browserName)
      // The other tab follows, as it does at Sign out.
      await expect(other.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expect(other.getByText(words.project, { exact: true })).toHaveCount(0)
      // The server holds neither project, and nobody is in them.
      expect(server.ownedBy(ana)).toEqual([])
      expect(server.members(alone)).toEqual([])
      expect(server.members(shared)).toEqual([])

      server.close()
      await context.close()
    })
  })
}
