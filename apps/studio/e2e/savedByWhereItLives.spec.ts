/**
 * Saving and the safety surfaces follow where the project is kept (ACCT-5; ADR 0248 points 6
 * and 7, `reference/sync-mechanisms-grounding-2026-09-28.md` Part 5). Signed in, the project is
 * on the account: what was typed is still there after the page goes out of sight and is loaded
 * again, nothing is offered back in a strip, File has no Back up now, Save has nothing to do,
 * and Preferences lists no Backups. Signed out, each of those is where it was. The phone's
 * checks are `phone-saved-by-where-it-lives.spec.ts`. The server is its own code
 * (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { copyHolds, hideThePage } from './accountHelpers'
import { newProject, typeInCanvas } from './helpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { reloadInLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.', more: ' And one did not.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.', more: ' وشيء واحد لم يتغيّر.' },
} as const

const SHOTS = new URL('../e2e-shots/ACCT-5/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

const fileMenu = async (page: Page) => {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  const menu = page.getByRole('menu', { name: 'File' })
  await expect(menu).toBeVisible()
  return menu
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test.describe(`saved by where it lives (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test('signed in: the words survive the page going out of sight and a reload, and no backup surface shows', async ({ browser, baseURL, browserName }) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      const ana = server.person('ana')
      server.signIn(context, ana)
      await server.attach(context)
      const id = await server.createProject(ana, projectSeed(words))
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      const canvas = page.locator('.ProseMirror').first()
      await expect(canvas).toContainText(words.body)

      await canvas.getByText(words.body).click()
      await page.keyboard.press('End')
      if (language === 'ar') await page.keyboard.insertText(words.more)
      else await page.keyboard.type(words.more)
      await expect(canvas).toContainText(words.more.trim())
      await hideThePage(page)
      // This browser's copy holds the words, and so does the server.
      await expect.poll(() => copyHolds(page, words.more.trim())).toBe(true)
      await expect
        .poll(() => {
          const room = server.rooms.get(id)
          return JSON.stringify(room?.core.currentDocument(room.store.documentIds()[0]!)?.doc ?? null).includes(words.more.trim())
        })
        .toBe(true)

      await reloadInLibrary(page)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.more.trim())
      // Nothing is offered back: the account kept it.
      await expect(page.locator('.ed-banner')).toHaveCount(0)
      await shot(page, `${language}-after-reload`, browserName)

      // File has no Back up now, and Save has nothing to do.
      const menu = await fileMenu(page)
      await expect(menu.getByRole('menuitem', { name: /^Back up now/ })).toHaveCount(0)
      await expect(menu.getByRole('menuitem', { name: /^Download a copy/ })).toBeVisible()
      await expect(menu.getByRole('menuitem', { name: /^Save/ }).first()).toBeDisabled()
      await shot(page, `${language}-file-menu`, browserName)

      // Preferences lists no Backups.
      await menu.getByRole('menuitem', { name: /Preferences/ }).click()
      const preferences = page.getByRole('dialog', { name: 'Preferences' })
      await expect(preferences.getByRole('tab', { name: 'General' })).toBeVisible()
      await expect(preferences.getByRole('tab', { name: 'Backups' })).toHaveCount(0)
      await shot(page, `${language}-preferences`, browserName)

      server.close()
      await context.close()
    })

    test('signed out: Back up now and Backups are where they were', async ({ page, browserName }) => {
      await page.setViewportSize(DESK)
      await newProject(page)
      if (language === 'ar') {
        await page.locator('.ProseMirror p').first().click()
        await page.keyboard.insertText(words.body)
      } else {
        await typeInCanvas(page, words.body)
      }
      const menu = await fileMenu(page)
      await expect(menu.getByRole('menuitem', { name: /^Back up now/ })).toBeVisible()
      await expect(menu.getByRole('menuitem', { name: /^Save/ }).first()).toBeEnabled()
      await menu.getByRole('menuitem', { name: /Preferences/ }).click()
      const preferences = page.getByRole('dialog', { name: 'Preferences' })
      await expect(preferences.getByRole('tab', { name: 'Backups' })).toBeVisible()
      await shot(page, `${language}-signed-out-preferences`, browserName)
    })
  })
}
