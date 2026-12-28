/**
 * Room on the account, on a phone (ACCT-7; ADR 0248 point 9, `a-limit-on-use.md` rows 5 to 7):
 * the Account window has a "Storage used" row, and the Library says "Storage low" once as nine
 * tenths is held, with "Free up space", which opens the Trash. The desk's checks, with "Storage
 * full", are `roomOnTheAccount.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import { expectInsideWindow, topBarOf } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const

const SHOTS = new URL('../e2e-shots/ACCT-7/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test.describe(`on a phone, room on the account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test('low is said once with the way to the Trash, and the Account window has the row', async ({ browser, baseURL }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      const ana = server.person('ana')
      server.signIn(context, ana)
      await server.attach(context)
      const id = await server.createProject(ana, projectSeed(words))
      const page = await context.newPage()
      await openLibrary(page)
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toBeVisible()
      await expect(page.getByText('Storage low', { exact: true })).toHaveCount(0)
      // The project's own count is written as it is made; the ledger is set once that has landed.
      server.sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?').run(Math.round(LIMITS_ON_USE.storageBytes * 0.92), id)
      await openLibrary(page)
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toBeVisible()

      const low = page.getByText('Storage low', { exact: true })
      await expect(low).toBeVisible()
      const free = page.getByRole('button', { name: 'Free up space' })
      await expectInsideWindow(page, [low, free])
      await shot(page, `${language}-storage-low`, testInfo.project.name)
      await free.tap()
      await expect(page.getByRole('heading', { level: 1, name: 'Trash' })).toBeVisible()
      await shot(page, `${language}-trash`, testInfo.project.name)

      // Read again: not said a second time, and the Account window has the row.
      await openLibrary(page)
      await expect(page.getByRole('button', { name: `Open ${words.project}` })).toBeVisible()
      await topBarOf(page).getByRole('button', { name: 'Open user menu' }).tap()
      await page.getByRole('menuitem', { name: 'Manage account' }).tap()
      const sheet = page.getByRole('dialog', { name: 'Account' })
      const row = sheet.locator('.phone-item', { hasText: 'Storage used' })
      await expect(row.locator('.phone-item__value')).toHaveText('942 MB of 1 GB')
      await expectInsideWindow(page, [row])
      await expect(low).toHaveCount(0)
      await shot(page, `${language}-account-row`, testInfo.project.name)

      server.close()
      await context.close()
    })
  })
}
