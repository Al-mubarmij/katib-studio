/**
 * Requests and ownership on a phone (S-16; ADR 0236): a commenter's document More holds
 * "Request edit access", which opens the note and Send request (`a-waiting-access-request.md`);
 * the owner's Share sheet shows "Pending access requests" with Review, the request's note, its
 * role, Notify, Approve and Deny; and the person an ownership transfer waits for finds
 * "Accept ownership?" at the top of Share, which opens as the project does
 * (`transferring-ownership.md`). The desk's checks are `presenceAndRequests.spec.ts`; the faces
 * and following are the desk's alone, as the phone's bar has no faces.
 *
 * Runs in the phone profiles at 375×812 and 430×932, in English and Arabic, with the on-screen
 * keyboard emulated (`onScreenKeyboard.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { withKeyboard } from './onScreenKeyboard'
import { openDocumentMore, writing } from './phoneDocument'
import { boxOf, expectNoSidewaysScroll, expectTargets, openProjectLink } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const SIZES = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
] as const
const WORDS = {
  en: {
    locale: 'en-GB',
    seed: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    names: { ana: 'Ana Silva', ben: 'Ben Okafor', vic: 'Vic Moreau' },
    note: 'I edit the next episode.',
  },
  ar: {
    locale: 'ar-SA',
    seed: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    names: { ana: 'آنا سيلفا', ben: 'بن أوكافور', vic: 'فيك مورو' },
    note: 'أنا من يحرر الحلقة القادمة.',
  },
} as const

const SHOTS = new URL('../e2e-shots/S-16/', import.meta.url)

async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${name}.png`, SHOTS).pathname })
}

/** Share, from the document's More ▸ Command palette, as `phone-windows.spec.ts` reaches it. */
async function openShare(page: Page, project: string) {
  const more = await openDocumentMore(page)
  await more.getByRole('menuitem', { name: 'Command palette' }).tap()
  await page.getByRole('searchbox', { name: 'Command palette' }).fill('share')
  await page.locator('.phone-window--palette .phone-item__main').filter({ hasText: /^Share/ }).first().tap()
  const sheet = page.getByRole('dialog', { name: `Share “${project}”` })
  await expect(sheet).toBeVisible()
  return sheet
}

/**
 * Nothing a finger can scroll sideways: `expectNoSidewaysScroll`'s check, less a line cut short
 * with an ellipsis (`overflow: hidden`), which WebKit lets a script move by a pixel though no
 * finger can, as an address beside its role pop-up in the people list is.
 */
async function expectNothingScrollsSideways(page: Page): Promise<void> {
  const movable = await page.evaluate(() =>
    [document.scrollingElement!, ...document.querySelectorAll('body *')]
      .filter((element) => !['hidden', 'clip'].includes(getComputedStyle(element).overflowX) || element === document.scrollingElement)
      .filter((element) => element.scrollWidth > element.clientWidth + 0.5 && getComputedStyle(element).overflowX !== 'visible')
      .map((element) => `${element.tagName.toLowerCase()}.${[...element.classList].join('.')}: ${element.scrollWidth} in ${element.clientWidth}`),
  )
  expect(movable, 'nothing scrolls sideways').toEqual([])
  expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  for (const size of SIZES) {
    test(`a commenter requests edit access with a note, and the owner approves it from Share (${language}, ${size.width})`, async ({ browser, baseURL }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const named = (key: keyof typeof words.names): StandInPerson => {
        const person = server.person(key)
        server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(words.names[key], person.id)
        return { ...person, name: words.names[key] }
      }
      const ana = named('ana')
      const vic = named('vic')
      const id = await server.createProject(ana, projectSeed(words.seed))
      await server.share(id, ana, vic, 'commenter')
      const engine = testInfo.project.name

      const asking = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
      server.signIn(asking, vic)
      await server.attach(asking)
      const page = await asking.newPage()
      await withKeyboard(page)
      await openProjectLink(page, id)
      await expect(writing(page)).toContainText(words.seed.body)
      const more = await openDocumentMore(page)
      await more.getByRole('menuitem', { name: 'Request edit access' }).tap()
      const window = page.getByRole('dialog', { name: 'Request edit access' })
      await expect(window).toBeVisible()
      await window.getByRole('textbox', { name: 'Request edit access' }).fill(words.note)
      await expectNoSidewaysScroll(page, 'Request edit access')
      await shot(page, `${engine}-${language}-${size.width}-phone-request-note`)
      await window.getByRole('button', { name: 'Send request' }).tap()
      await expect(window).toHaveCount(0)
      await expect.poll(() => server.sqlite.prepare('SELECT note FROM access_request WHERE user_id = ?').get(vic.id)).toEqual({ note: words.note })

      const owning = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
      server.signIn(owning, ana)
      await server.attach(owning)
      const owner = await owning.newPage()
      await withKeyboard(owner)
      await openProjectLink(owner, id)
      await expect(writing(owner)).toContainText(words.seed.body)
      const sheet = await openShare(owner, words.seed.project)
      const requests = sheet.getByRole('region', { name: 'Pending access requests' })
      await expect(requests).toBeVisible()
      await requests.getByRole('button', { name: 'Review' }).tap()
      await expect(requests.getByText(words.note)).toBeVisible()
      await requests.getByRole('combobox', { name: `Role for ${vic.name}` }).selectOption('editor')
      await requests.getByRole('checkbox', { name: 'Notify' }).uncheck()
      await expectNothingScrollsSideways(owner)
      // Each control is a 44-point target: the role, Notify's whole row (its label), Approve, Deny.
      for (const target of [requests.getByRole('combobox'), requests.locator('label.share-check'), requests.getByRole('button', { name: 'Approve' }), requests.getByRole('button', { name: 'Deny' })]) {
        const box = await boxOf(target)
        expect(box.height).toBeGreaterThanOrEqual(43.5)
        expect(box.width).toBeGreaterThanOrEqual(43.5)
      }
      await shot(owner, `${engine}-${language}-${size.width}-phone-review`)
      await requests.getByRole('button', { name: 'Approve' }).tap()
      await expect.poll(() => server.members(id).find((member) => member.userId === vic.id)?.role).toBe('editor')
      await expect(sheet.getByRole('region', { name: 'Pending access requests' })).toHaveCount(0)
      server.close()
      await asking.close()
      await owning.close()
    })

    test(`the person an ownership transfer waits for accepts it from Accept ownership? (${language}, ${size.width})`, async ({ browser, baseURL }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const ana = server.person('ana')
      const ben = server.person('ben')
      server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(words.names.ben, ben.id)
      const id = await server.createProject(ana, projectSeed(words.seed))
      await server.share(id, ana, ben, 'editor')
      server.sqlite.prepare('INSERT INTO ownership_transfer (project_id, from_user_id, to_user_id, created_at) VALUES (?, ?, ?, 0)').run(id, ana.id, ben.id)

      const context = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
      server.signIn(context, ben)
      await server.attach(context)
      const page = await context.newPage()
      await withKeyboard(page)
      await page.goto(`/?project=${id}`)
      const sheet = page.getByRole('dialog', { name: `Share “${words.seed.project}”` })
      await expect(sheet).toBeVisible()
      const question = sheet.getByRole('button', { name: 'Accept ownership?' })
      await question.tap()
      const accept = sheet.getByRole('button', { name: 'Accept', exact: true })
      await expect(accept).toBeVisible()
      await expectTargets(question.locator('..'))
      await expectNoSidewaysScroll(page, 'Accept ownership?')
      await shot(page, `${testInfo.project.name}-${language}-${size.width}-phone-accept-ownership`)
      await accept.tap()
      await expect
        .poll(() => (server.sqlite.prepare('SELECT owner_user_id AS owner FROM shared_project WHERE id = ?').get(id) as { owner: string }).owner)
        .toBe(ben.id)
      server.close()
      await context.close()
    })
  }
}
