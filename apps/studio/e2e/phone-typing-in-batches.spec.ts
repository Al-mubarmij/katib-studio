/**
 * What a shared project's typing costs the server, on a phone (COST-1; ADR 0249 points 2 to 4):
 * alone, the words go in one batch once 10 seconds have gone by, the document's status sheet
 * reading Saved meanwhile, and no caret goes; the moment someone else arrives, what waits
 * goes, then a batch every second, with each person's caret; signing out sends what waits
 * first, so it asks nothing. The desk's checks, with closing the tab, are
 * `typingInBatches.spec.ts`. The server is its own code (`shareStandIn.ts`), and it counts
 * every frame a studio sends it.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test'
import { signOutFromMenu } from './accountHelpers'
import { openDocumentMore } from './phoneDocument'
import { expectSignedOutOnPhone, openProjectLink } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DOCUMENT = 'doc-seeded'
const CONTENT = {
  en: {
    words: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    typed: ' And one did not.',
    more: ' Then the rain.',
  },
  ar: {
    words: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    typed: ' وشيء واحد لم يتغيّر.',
    more: ' ثم جاء المطر.',
  },
} as const
type Language = keyof typeof CONTENT

const SHOTS = new URL('../e2e-shots/COST-1/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

/** A phone on the stand-in, signed in as `person`, with the project open from its link. */
async function openProject(browser: Browser, testInfo: TestInfo, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await openProjectLink(page, id)
  await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].words.body)
  return { context, page }
}

/** A tap just past the last letter of the section's words, where a writer puts the caret to
 *  go on: its right in English, its left in Arabic. */
async function tapAtEnd(page: Page, language: Language): Promise<void> {
  const at = await page
    .locator('.ProseMirror .pc-para')
    .first()
    .evaluate((paragraph, rtl) => {
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
      let last: Text | null = null
      while (walker.nextNode()) last = walker.currentNode as Text
      const range = document.createRange()
      range.setStart(last!, last!.length - 1)
      range.setEnd(last!, last!.length)
      const letter = range.getBoundingClientRect()
      return { x: rtl ? letter.left - 6 : letter.right + 6, y: letter.top + letter.height / 2 }
    }, language === 'ar')
  await page.touchscreen.tap(at.x, at.y)
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
}

/** Types at the end of the section's words: per key in English, whole in Arabic. */
async function typeAtEnd(page: Page, text: string, language: Language): Promise<void> {
  await tapAtEnd(page, language)
  if (language === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

/** What Word count says of the saving, read and closed again: Saved, and never "Syncing" on a
 *  healthy connection (§6.14: the one place the save state shows while nothing is wrong). */
async function savingSays(page: Page, words: string, project: string, name: string): Promise<void> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Word count' }).tap()
  const sheet = page.locator('.phone-word-count')
  await expect(sheet).toContainText(words)
  await expect(sheet).not.toContainText('Syncing')
  await shot(page, name, project)
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await expect(sheet).toBeHidden()
}

/** The frames `person`'s studios sent the project since `from`, by kind. */
function sentBy(server: ShareStandIn, id: string, person: StandInPerson, from: number): { kind: string; at: number }[] {
  return server.received.slice(from).filter((frame) => frame.projectId === id && frame.userId === person.id)
}

for (const language of ['en', 'ar'] as const) {
  const content = CONTENT[language]
  test.describe(`on a phone, typing in batches (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('alone, the words go in one batch after 10 seconds, Saved meanwhile, and no caret goes', async ({ browser }) => {
      const testInfo = test.info()
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      const { context, page } = await openProject(browser, testInfo, server, ana, id, language)
      const from = server.received.length
      const typedAt = Date.now()
      await typeAtEnd(page, content.typed, language)
      await savingSays(page, 'Saved', testInfo.project.name, `${language}-phone-alone-waiting`)
      expect(server.textOf(id, DOCUMENT)).not.toContain(content.typed.trim())

      await expect.poll(() => server.textOf(id, DOCUMENT), { timeout: 20_000 }).toContain(`${content.words.body}${content.typed}`)
      await expect.poll(() => sentBy(server, id, ana, from).some((frame) => frame.kind === 'steps')).toBe(true)
      await savingSays(page, 'Saved', testInfo.project.name, `${language}-phone-alone-saved`)
      const sent = sentBy(server, id, ana, from)
      const batches = sent.filter((frame) => frame.kind === 'steps')
      expect(batches).toHaveLength(1)
      expect(batches[0]!.at - typedAt).toBeGreaterThanOrEqual(9_000)
      expect(sent.filter((frame) => frame.kind === 'presence')).toHaveLength(0)
      await context.close()
    })

    test("someone arriving gets what waits at once; then a batch a second, and each sees the other's caret", async ({ browser }) => {
      const testInfo = test.info()
      const ana = server.person('ana')
      const ben = server.person('ben')
      const id = await server.createProject(ana, projectSeed(content.words))
      await server.share(id, ana, ben, 'editor')
      const first = await openProject(browser, testInfo, server, ana, id, language)
      const from = server.received.length
      await typeAtEnd(first.page, content.typed, language)
      expect(sentBy(server, id, ana, from).filter((frame) => frame.kind === 'presence')).toHaveLength(0)

      const second = await openProject(browser, testInfo, server, ben, id, language)
      const joined = server.received.find((frame, index) => index >= from && frame.userId === ben.id && frame.kind === 'join')!
      await expect(second.page.locator('.ProseMirror').first()).toContainText(`${content.words.body}${content.typed}`)
      const batch = sentBy(server, id, ana, from).find((frame) => frame.kind === 'steps')!
      expect(batch.at - joined.at).toBeLessThan(3_000)

      const next = server.received.length
      const typedAt = Date.now()
      if (language === 'ar') await first.page.keyboard.insertText(content.more)
      else await first.page.keyboard.type(content.more)
      await expect(second.page.locator('.ProseMirror').first()).toContainText(content.more.trim())
      const together = sentBy(server, id, ana, next).find((frame) => frame.kind === 'steps')!
      expect(together.at - typedAt).toBeLessThan(3_000)

      await tapAtEnd(second.page, language)
      await expect(first.page.locator('.people-caret', { hasText: 'ben' })).toBeVisible()
      await expect(second.page.locator('.people-caret', { hasText: 'ana' })).toBeVisible()
      await shot(first.page, `${language}-phone-together-ana`, testInfo.project.name)
      await shot(second.page, `${language}-phone-together-ben`, testInfo.project.name)
      await first.context.close()
      await second.context.close()
    })

    test('signing out sends what waits first, so it asks nothing', async ({ browser }) => {
      const testInfo = test.info()
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      const { context, page } = await openProject(browser, testInfo, server, ana, id, language)
      await typeAtEnd(page, content.typed, language)
      await page.getByRole('button', { name: `Back to “${content.words.project}”` }).click()
      await page.getByRole('button', { name: 'Back to the Library' }).click()
      await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
      await signOutFromMenu(page)
      await expectSignedOutOnPhone(page)
      await expect(page.getByRole('dialog', { name: 'Sync your offline changes' })).toHaveCount(0)
      expect(server.textOf(id, DOCUMENT)).toContain(`${content.words.body}${content.typed}`)
      await shot(page, `${language}-phone-signed-out`, testInfo.project.name)
      await context.close()
    })
  })
}
