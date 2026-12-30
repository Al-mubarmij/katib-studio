/**
 * Deleting the account, with its export, on a phone (ACCT-8; ADR 0248 point 10,
 * `deleting-an-account-that-owns-shared-items.md` and its Differences): the Account window's
 * "Export account data" row downloads the one ZIP, and its "Delete account" row opens the
 * confirmation, which says every project goes, names the ones other people are in and counts
 * all of them. After it the phone keeps nothing of the person's projects and the server holds
 * none. The desk's checks, with the project file added back, are `deletingTheAccount.spec.ts`.
 * The server is its own code (`shareStandIn.ts`).
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { keptHere, storedZipFiles } from './accountHelpers'
import { expectInsideWindow, expectSignedOutOnPhone, topBarOf } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const CONTENT = {
  en: { project: 'Episode 12', second: 'Launch plan', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.', files: ['projects/01-episode-12.ktb', 'projects/02-launch-plan.ktb'] },
  ar: { project: 'الحلقة ١٢', second: 'خطة الإطلاق', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.', files: ['projects/01-الحلقة-١٢.ktb', 'projects/02-خطة-الإطلاق.ktb'] },
} as const

const SHOTS = new URL('../e2e-shots/ACCT-8/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test.describe(`on a phone, deleting the account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test('the export is one ZIP; the confirmation says what goes; after it nothing of the account is here or on the server', async ({ browser, baseURL }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      const ana = server.person('ana')
      const bo = server.person('bo')
      server.signIn(context, ana)
      await server.attach(context)
      const alone = await server.createProject(ana, projectSeed(words))
      const shared = await server.createProject(ana, projectSeed({ ...words, project: words.second }, { project: 'project-second', document: 'doc-second' }))
      await server.share(shared, ana, bo, 'editor')
      const page = await context.newPage()
      await openLibrary(page)
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toBeVisible()
      await expect(page.getByRole('button', { name: `Open ${words.second}` })).toBeVisible()
      await expect.poll(async () => (await keptHere(page)).copies.map((copy) => copy.sharedId).sort()).toEqual([alone, shared].sort())

      await topBarOf(page).getByRole('button', { name: 'Open user menu' }).tap()
      await page.getByRole('menuitem', { name: 'Manage account' }).tap()
      const sheet = page.getByRole('dialog', { name: 'Account' })
      const [download] = await Promise.all([page.waitForEvent('download'), sheet.getByRole('button', { name: 'Export account data' }).tap()])
      expect(download.suggestedFilename()).toBe('katib-account-data.zip')
      const files = storedZipFiles(await readFile(await download.path()))
      expect([...files.keys()].sort()).toEqual(['account.json', ...words.files])
      const listed = (JSON.parse(files.get('account.json')!) as { projects: { name: string }[] }).projects.map((project) => project.name)
      expect([...listed].sort()).toEqual([words.project, words.second].sort())

      await sheet.getByRole('button', { name: 'Delete account' }).tap()
      const block = page.locator('.acct-delete-block')
      await expect(block.getByRole('heading', { name: 'Delete your entire account permanently?' })).toBeVisible()
      await expect(block.locator('p')).toHaveText([
        'This action cannot be undone. This will permanently delete your entire account. All your projects will be deleted, and you will be removed from all shared projects.',
        'These will be deleted for everyone in them:',
        'Type "Delete account" below to continue.',
      ])
      await expect(block.locator('li')).toHaveText([words.second])
      const confirm = block.getByRole('button', { name: 'Permanently delete account and 2 projects' })
      await expect(confirm).toBeDisabled()
      await expectInsideWindow(page, [block.locator('p').first(), block.locator('li')])
      await shot(page, `${language}-confirmation`, testInfo.project.name)
      await page.getByLabel('Confirmation').fill('Delete account')
      await confirm.scrollIntoViewIfNeeded()
      await expectInsideWindow(page, [confirm])
      await confirm.tap()

      await expectSignedOutOnPhone(page)
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toHaveCount(0)
      await expect(page.getByRole('button', { name: `Open ${words.second}` })).toHaveCount(0)
      await expect.poll(async () => (await keptHere(page)).copies).toEqual([])
      const kept = await keptHere(page)
      expect(kept.people).toEqual([])
      expect(Object.keys(kept.lastDocuments)).toEqual([])
      await shot(page, `${language}-after`, testInfo.project.name)
      expect(server.ownedBy(ana)).toEqual([])
      expect(server.members(alone)).toEqual([])
      expect(server.members(shared)).toEqual([])

      server.close()
      await context.close()
    })
  })
}
