/**
 * On a phone, saving and what protects the work follow where the project is kept (ACCT-5 with
 * the phone design's Part 9; ADR 0248 points 6 and 7, ADR 0247 point 7). Signed in, what was
 * typed is on this device's copy and on the server once the phone is locked, and Preferences
 * lists no Backups. Signed out, a backup newer than the saved document is taken in as the
 * document opens, with no strip, and a save the browser refuses is said once, in an alert. The
 * desk's checks are `savedByWhereItLives.spec.ts`. The server is its own code
 * (`shareStandIn.ts`).
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { copyHolds, hideThePage } from './accountHelpers'
import { expectInsideWindow, newProjectByTouch, openProjectByTouch, openProjectLink, openStudio, topBarOf, writeAndSave } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const CONTENT = {
  en: { language: 'English', project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.', more: ' And one did not.' },
  ar: { language: 'Arabic', project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.', more: ' وشيء واحد لم يتغيّر.' },
} as const

const SHOTS = new URL('../e2e-shots/ACCT-5/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

for (const language of ['en', 'ar'] as const) {
  const words = CONTENT[language]
  test.describe(`on a phone, saved by where it lives (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test('signed in: the words are kept once the phone is locked, and Preferences lists no Backups', async ({ browser, baseURL }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      const ana = server.person('ana')
      server.signIn(context, ana)
      await server.attach(context)
      const id = await server.createProject(ana, projectSeed(words))
      const page = await context.newPage()
      await openProjectLink(page, id)
      const canvas = page.locator('.ProseMirror').first()
      await expect(canvas).toContainText(words.body)

      await canvas.getByText(words.body).tap()
      await page.keyboard.press('End')
      await page.keyboard.insertText(words.more)
      await expect(canvas).toContainText(words.more.trim())
      await hideThePage(page)
      await expect.poll(() => copyHolds(page, words.more.trim())).toBe(true)
      await expect
        .poll(() => {
          const room = server.rooms.get(id)
          return JSON.stringify(room?.core.currentDocument(room.store.documentIds()[0]!)?.doc ?? null).includes(words.more.trim())
        })
        .toBe(true)

      // Opened again: the words, and nothing offered back.
      await openProjectLink(page, id)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.more.trim())
      await expect(page.locator('.ed-banner')).toHaveCount(0)
      await expect(page.getByRole('alertdialog')).toHaveCount(0)

      // The Library's Preferences, signed in.
      await openLibrary(page)
      await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
      await topBarOf(page).getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Preferences…' }).tap()
      const sheet = page.getByRole('dialog', { name: 'Preferences' })
      await expect(sheet).toBeVisible()
      await expect(sheet.locator('.phone-item__main')).toHaveText(['General', 'Editor', 'Appearance', 'Put everything back to the studio’s defaults'])
      await shot(page, `${language}-preferences`, testInfo.project.name)

      server.close()
      await context.close()
    })

    test('signed out: a backup newer than the saved document is taken in as it opens, with no strip', async ({ page }, testInfo) => {
      await openStudio(page)
      await newProjectByTouch(page, 'YouTube video', words.language)
      await writeAndSave(page, words.body)

      // What the last save missed, as the crash backup holds it.
      await page.evaluate(
        async ({ from, to }) => {
          const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const opening = indexedDB.open('katib-studio')
            opening.onsuccess = () => resolve(opening.result)
            opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
          })
          const all = await new Promise<{ id: string; updatedAt: string }[]>((resolve, reject) => {
            const read = db.transaction('documents').objectStore('documents').getAll()
            read.onsuccess = () => resolve(read.result as { id: string; updatedAt: string }[])
            read.onerror = () => reject(read.error ?? new Error('katib-studio could not be read'))
          })
          db.close()
          const saved = all.find((document) => JSON.stringify(document).includes(from))
          if (!saved) throw new Error('the document was never saved')
          const later = JSON.parse(JSON.stringify(saved).replace(from, to)) as { id: string }
          const backedUpAt = new Date(Date.parse(saved.updatedAt) + 60_000).toISOString()
          localStorage.setItem(`katib.backup.${saved.id}`, JSON.stringify({ doc: later, backedUpAt }))
        },
        { from: words.body, to: words.body + words.more },
      )

      await openLibrary(page)
      await openProjectByTouch(page, 'YouTube video')
      await expect(page.locator('.ProseMirror').first()).toContainText(words.more.trim())
      await expect(page.locator('.ed-banner')).toHaveCount(0)
      await expect(page.getByRole('alertdialog')).toHaveCount(0)
      await shot(page, `${language}-backup-taken-in`, testInfo.project.name)
    })

    test('signed out: a save the browser refuses for want of room is said once, in an alert', async ({ page }, testInfo) => {
      await openStudio(page)
      await newProjectByTouch(page, 'YouTube video', words.language)
      await writeAndSave(page, words.body)
      // The browser's store is full for documents from here on.
      await page.evaluate(() => {
        const put = Object.getOwnPropertyDescriptor(IDBObjectStore.prototype, 'put')?.value as (this: IDBObjectStore, ...args: unknown[]) => IDBRequest<IDBValidKey>
        Object.defineProperty(IDBObjectStore.prototype, 'put', {
          configurable: true,
          value(this: IDBObjectStore, ...args: unknown[]) {
            if (this.name === 'documents') throw new DOMException('full', 'QuotaExceededError')
            return put.apply(this, args)
          },
        })
      })
      await page.keyboard.insertText(words.more)
      const alert = page.getByRole('alertdialog', { name: 'This change did not save' })
      await expect(alert).toBeVisible()
      await expect(alert).toContainText('This browser’s storage for Katib Studio is full. Your work is still on screen.')
      const buttons = alert.getByRole('button')
      await expect(buttons).toHaveText(['Download a copy', 'Try again'])
      await expectInsideWindow(page, [buttons.first(), buttons.last()])
      await shot(page, `${language}-save-refused`, testInfo.project.name)
      // Try again fails too; it is not said a second time, and the words are still on the page.
      await buttons.last().tap()
      await expect(alert).toBeHidden()
      await page.waitForTimeout(3_000)
      await expect(page.getByRole('alertdialog')).toHaveCount(0)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.more.trim())
    })
  })
}
