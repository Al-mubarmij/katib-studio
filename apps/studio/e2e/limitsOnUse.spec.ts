/**
 * Limits on use (G-2; ADR 0240 point 4, as ADR 0248 amends it): what a person reads when the
 * server stops an act at a limit, in the words of `reference/patterns/a-limit-on-use.md`, and
 * that nothing was changed. The server is its own code (`shareStandIn.ts`): the routes, the
 * list's tables and the project's object, so the refusals are the server's own, reached as a
 * studio reaches them.
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { hourOf, LIMITS_ON_USE } from '../../share/src/limits'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const
type Language = keyof typeof CONTENT

const SHOTS = new URL('../e2e-shots/G-2/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** One signed-in desk on the stand-in, with `owner`'s project open from its link. */
async function openProject(browser: Browser, server: ShareStandIn, owner: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page; id: string }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, owner)
  await server.attach(context)
  const id = await server.createProject(owner, projectSeed(CONTENT[language]))
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  const canvas = page.locator('.ProseMirror').first()
  await expect(canvas).toContainText(CONTENT[language].heading)
  return { context, page, id }
}

async function invite(page: Page, addresses: string): Promise<void> {
  await page.getByRole('button', { name: 'Share', exact: true }).click()
  const share = page.getByRole('dialog').filter({ has: page.getByLabel('Add people by email') })
  await share.getByLabel('Add people by email').fill(addresses)
  await share.getByRole('button', { name: 'Send' }).click()
}

for (const language of ['en', 'ar'] as const) {
  test.describe(`limits on use (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('past 50 invitations in a day in an account\'s first month, Send says the sharing quota and sends nothing', async ({ browser, browserName }) => {
      const owner = server.person('owner')
      server.sqlite.prepare('INSERT INTO sent_by_person (user_id, hour, count) VALUES (?, ?, ?)').run(owner.id, hourOf(Date.now()), LIMITS_ON_USE.invitationsFirstMonth)
      const { context, page, id } = await openProject(browser, server, owner, language)
      await invite(page, 'ed@example.com')
      const alert = page.getByRole('alert').filter({ hasText: 'quota' })
      await expect(alert).toHaveText('Sorry, you have exceeded your sharing quota. Try again later.')
      expect(server.mail.sent).toEqual([])
      expect(server.members(id)).toEqual([{ userId: owner.id, role: 'owner' }])
      await shot(page, `${language}-sharing-quota`, browserName)
      await context.close()
    })

    test('a project with 100 people takes no one more, and Send says so', async ({ browser, browserName }) => {
      const owner = server.person('owner')
      const { context, page, id } = await openProject(browser, server, owner, language)
      for (let index = 0; index < LIMITS_ON_USE.peoplePerProject - 1; index += 1) {
        const filler = server.person(`filler${index}`)
        server.sqlite.prepare(`INSERT INTO project_member (project_id, user_id, role, added_at) VALUES (?, ?, 'viewer', 0)`).run(id, filler.id)
      }
      const ed = server.person('ed')
      await invite(page, ed.email)
      const alert = page.getByRole('alert').filter({ hasText: '100 people' })
      await expect(alert).toHaveText('You can share a project with up to 100 people.')
      expect(server.members(id)).toHaveLength(LIMITS_ON_USE.peoplePerProject)
      expect(server.mail.sent).toEqual([])
      await shot(page, `${language}-project-full`, browserName)
      await context.close()
    })

    test('at 15 GB a new document is not added and the studio says why; typing still saves', async ({ browser, browserName }) => {
      const owner = server.person('owner')
      const { context, page, id } = await openProject(browser, server, owner, language)
      server.sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?').run(LIMITS_ON_USE.storageBytes, id)
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: /^Add document/ }).first().click()
      const addMenu = page.getByRole('menu').last()
      await addMenu.getByRole('menuitem').first().click()
      await expect(page.getByText('Your projects are over the 15 GB limit.')).toBeVisible()
      // The new document is not in the project, and the writer is back in the one that is.
      const canvas = page.locator('.ProseMirror').first()
      await expect(canvas).toContainText(CONTENT[language].body)
      const tree = page.getByRole('tree', { name: 'Project' })
      await expect(tree.getByRole('treeitem', { name: CONTENT[language].document, exact: true })).toBeVisible()
      await expect(tree.getByRole('treeitem', { name: 'Documents', exact: true })).toHaveText(/Documents\s*1$/)
      await shot(page, `${language}-storage-full`, browserName)
      const room = server.rooms.get(id)!
      await expect.poll(() => room.store.documentIds().length).toBe(1)
      // Typing in the document already there is never refused. Alone, it goes in a batch once
      // its window is up (ADR 0249 point 2).
      await canvas.getByText(CONTENT[language].body).click()
      await page.keyboard.press('End')
      await page.keyboard.type(' 42')
      await expect.poll(() => JSON.stringify(room.core.currentDocument(room.store.documentIds()[0]!)?.doc ?? null), { timeout: 20_000 }).toContain(' 42')
      await context.close()
    })
  })
}
