/**
 * Room on the account (ACCT-7; ADR 0248 point 9, in the words of
 * `reference/patterns/a-limit-on-use.md` rows 5 to 7): the Account window says how much the
 * person's own projects hold of what they may, and the projects screen says "Storage low" once
 * as nine tenths is held and "Storage full" once at the limit, each with "Free up space", which
 * opens the Trash. The refusals at the limit are `limitsOnUse.spec.ts`'s. The phone's checks are
 * `phone-room-on-the-account.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import { signOutFromMenu } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const
const LIMIT = LIMITS_ON_USE.storageBytes
const MB = 1024 ** 2

const SHOTS = new URL('../e2e-shots/ACCT-7/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** The Account window's "Storage used" line. */
async function storageUsed(page: Page): Promise<string | null> {
  await page.getByRole('button', { name: 'Open user menu' }).click()
  await page.getByRole('menuitem', { name: 'Manage account' }).click()
  const account = page.getByRole('dialog', { name: 'Account' })
  await expect(account.getByText('Storage used', { exact: true })).toBeVisible()
  const value = await account.locator('.acct-section', { hasText: 'Storage used' }).locator('.acct-value').textContent()
  await page.keyboard.press('Escape')
  await expect(account).toBeHidden()
  return value
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test.describe(`room on the account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test('low is said once with the way to the Trash, then full once; the Account window says how much is used', async ({ browser, baseURL, browserName }) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      const ana = server.person('ana')
      server.signIn(context, ana)
      await server.attach(context)
      const id = await server.createProject(ana, projectSeed(words))
      const setBytes = (bytes: number) => server.sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?').run(bytes, id)
      const page = await context.newPage()

      // With room: nothing is said, and the window gives the number.
      setBytes(12 * MB)
      await openLibrary(page)
      await expect(page.getByText(words.project, { exact: true }).first()).toBeVisible()
      await expect(page.getByText('Storage low', { exact: true })).toHaveCount(0)
      expect(await storageUsed(page)).toBe('12 MB of 1 GB')

      // Nine tenths held: "Storage low", once.
      setBytes(Math.round(LIMIT * 0.92))
      await reloadInLibrary(page)
      const low = page.getByText('Storage low', { exact: true })
      await expect(low).toBeVisible()
      const free = page.getByRole('button', { name: 'Free up space' })
      await expect(free).toBeVisible()
      await shot(page, `${language}-storage-low`, browserName)
      await free.click()
      await expect(page.getByText('Nothing in Trash.', { exact: true })).toBeVisible()
      await reloadInLibrary(page)
      await expect(page.getByText(words.project, { exact: true }).first()).toBeVisible()
      expect(await storageUsed(page)).toBe('942 MB of 1 GB')
      await expect(low).toHaveCount(0)
      await shot(page, `${language}-account-window-line`, browserName)

      // At the limit: "Storage full", once, and it stays until dismissed.
      setBytes(LIMIT)
      await reloadInLibrary(page)
      const full = page.getByText('Storage full', { exact: true })
      await expect(full).toBeVisible()
      await expect(page.getByRole('button', { name: 'Free up space' })).toBeVisible()
      await shot(page, `${language}-storage-full`, browserName)
      await reloadInLibrary(page)
      await expect(page.getByText(words.project, { exact: true }).first()).toBeVisible()
      expect(await storageUsed(page)).toBe('1 GB of 1 GB')
      await expect(full).toHaveCount(0)

      // Signing out leaves nothing here of what was said.
      expect(await page.evaluate(() => localStorage.getItem('katib.account.storageTold'))).toBe('full')
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expect.poll(() => page.evaluate(() => localStorage.getItem('katib.account.storageTold'))).toBe('')

      server.close()
      await context.close()
    })
  })
}
