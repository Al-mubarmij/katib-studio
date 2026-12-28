/**
 * A window taller than the screen (`studioWindow.css`): it stays inside the screen and scrolls
 * under its title bar, so its last control can be reached. The Account window with its delete
 * confirmation open is the tall one; on a 1440×900 screen its last button was below the edge
 * with no way to it. The server is its own code (`shareStandIn.ts`).
 *
 * Runs on a short laptop's screen, 1280×640, with a project in English and one in Arabic.
 */
import { expect, test } from '@playwright/test'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const SHORT = { width: 1280, height: 640 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test(`the Account window stays inside a short screen and scrolls to its last button (${language === 'en' ? 'English' : 'Arabic'} project)`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: SHORT, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
    const ana = server.person('ana')
    server.signIn(context, ana)
    await server.attach(context)
    await server.createProject(ana, projectSeed(words))
    const page = await context.newPage()
    await openLibrary(page)
    await expect(page.getByText(words.project, { exact: true }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Open user menu' }).click()
    await page.getByRole('menuitem', { name: 'Manage account' }).click()
    const account = page.getByRole('dialog', { name: 'Account' })
    await expect(account).toBeVisible()

    const inside = async () => {
      const box = (await account.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(SHORT.height)
    }
    await inside()
    // The title bar stays put; the body under it scrolls to the last section.
    await account.getByRole('button', { name: 'Delete account' }).click()
    const cancel = account.locator('.acct-delete-block').getByRole('button', { name: 'Cancel' })
    await cancel.scrollIntoViewIfNeeded()
    await expect(cancel).toBeInViewport({ ratio: 1 })
    await expect(account.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 })
    await inside()
    await cancel.click()
    await expect(account.locator('.acct-delete-block')).toHaveCount(0)

    server.close()
    await context.close()
  })
}
