/**
 * Limits on use on a phone (G-2; ADR 0240 point 4, as ADR 0248 amends it): past 50 invitations
 * in a day in an account's first month, Send in the project's Share window says so in the words
 * of `reference/patterns/a-limit-on-use.md`, and sends nothing. The desk's checks, with the
 * other limits, are `limitsOnUse.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { hourOf, LIMITS_ON_USE } from '../../share/src/limits'
import { expectInsideWindow } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const

const SHOTS = new URL('../e2e-shots/G-2/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

for (const language of ['en', 'ar'] as const) {
  test(`on a phone, Send past the day's invitations says the sharing quota and sends nothing (${language === 'en' ? 'English' : 'Arabic'} project)`, async ({ browser, baseURL }, testInfo) => {
    const server = new ShareStandIn(baseURL)
    const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
    const owner = server.person('owner')
    server.sqlite.prepare('INSERT INTO sent_by_person (user_id, hour, count) VALUES (?, ?, ?)').run(owner.id, hourOf(Date.now()), LIMITS_ON_USE.invitationsFirstMonth)
    server.signIn(context, owner)
    await server.attach(context)
    const id = await server.createProject(owner, projectSeed(CONTENT[language]))
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].body)
    await page.getByRole('button', { name: `Back to “${CONTENT[language].project}”` }).click()
    await page.getByRole('button', { name: 'More', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Share…' }).click()
    await page.getByLabel('Add people by email').fill('ed@example.com')
    await page.getByRole('button', { name: 'Send' }).click()
    const alert = page.getByRole('alert').filter({ hasText: 'quota' })
    await expect(alert).toHaveText('Sorry, you have exceeded your sharing quota. Try again later.')
    await expectInsideWindow(page, [alert])
    expect(server.mail.sent).toEqual([])
    expect(server.members(id)).toEqual([{ userId: owner.id, role: 'owner' }])
    await shot(page, `${language}-sharing-quota`, testInfo.project.name)
    server.close()
    await context.close()
  })
}
