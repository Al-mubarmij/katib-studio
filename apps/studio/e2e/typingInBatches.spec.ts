/**
 * What a shared project's typing costs the server (COST-1; ADR 0249 points 2 to 4): alone, the
 * words go in one batch once 10 seconds have gone by, and no caret goes, since nobody is there to
 * see it; a batch waiting for its turn is expected, so the footer never says "Syncing" on a
 * healthy connection. The moment someone else arrives, what waits goes, and from then on a batch
 * goes every second, with each person's caret. Signing out sends what waits first, so it asks
 * nothing; closing the tab with a batch unsent asks first.
 * The phone's checks are `phone-typing-in-batches.spec.ts`. The server is its own code
 * (`shareStandIn.ts`), and it counts every frame a studio sends it.
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { signOutFromMenu } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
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

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in, signed in as `person`, with the project open from its link. */
async function openProject(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].words.body)
  return { context, page }
}

/** Types at the end of the section's words: per key in English, whole in Arabic
 *  (typing Arabic key by key is `arabicTyping.spec.ts`'s subject). */
async function typeAtEnd(page: Page, text: string, language: Language): Promise<void> {
  await page.locator('.ProseMirror .pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.keyboard.press('End')
  if (language === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

/** Watches the footer from now on; the answer is whether it has said "Syncing" since. */
async function watchForSyncing(page: Page): Promise<() => Promise<boolean>> {
  await page.evaluate(() => {
    const bar = document.querySelector('.ed-statusbar')!
    const seen = window as unknown as { saidSyncing: boolean }
    seen.saidSyncing = bar.textContent?.includes('Syncing') ?? false
    new MutationObserver(() => {
      if (bar.textContent?.includes('Syncing')) seen.saidSyncing = true
    }).observe(bar, { subtree: true, childList: true, characterData: true })
  })
  return () => page.evaluate(() => (window as unknown as { saidSyncing: boolean }).saidSyncing)
}

/** The frames `person`'s studios sent the project since `from`, by kind. */
function sentBy(server: ShareStandIn, id: string, person: StandInPerson, from: number): { kind: string; at: number }[] {
  return server.received.slice(from).filter((frame) => frame.projectId === id && frame.userId === person.id)
}

for (const language of ['en', 'ar'] as const) {
  const content = CONTENT[language]
  test.describe(`typing in batches (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('alone, the words go in one batch after 10 seconds, the footer never says Syncing, and no caret goes', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      const { context, page } = await openProject(browser, server, ana, id, language)
      const footer = page.locator('.ed-statusbar')
      await expect(footer).toContainText('Saved')
      const saidSyncing = await watchForSyncing(page)
      const from = server.received.length
      const typedAt = Date.now()
      await typeAtEnd(page, content.typed, language)
      // The batch waits for its turn, and the footer reads Saved.
      expect(server.textOf(id, DOCUMENT)).not.toContain(content.typed.trim())
      await expect(footer).toContainText('Saved')
      await shot(page, `${language}-alone-waiting`, browserName)

      await expect.poll(() => server.textOf(id, DOCUMENT), { timeout: 20_000 }).toContain(`${content.words.body}${content.typed}`)
      await expect(footer).toContainText('Saved')
      await shot(page, `${language}-alone-sent`, browserName)
      expect(await saidSyncing()).toBe(false)
      const sent = sentBy(server, id, ana, from)
      const batches = sent.filter((frame) => frame.kind === 'steps')
      expect(batches).toHaveLength(1)
      expect(batches[0]!.at - typedAt).toBeGreaterThanOrEqual(9_000)
      expect(sent.filter((frame) => frame.kind === 'presence')).toHaveLength(0)
      await context.close()
    })

    test('someone arriving gets what waits at once; then a batch a second, and each sees the other\'s caret', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const ben = server.person('ben')
      const id = await server.createProject(ana, projectSeed(content.words))
      await server.share(id, ana, ben, 'editor')
      const first = await openProject(browser, server, ana, id, language)
      const from = server.received.length
      await typeAtEnd(first.page, content.typed, language)
      // Alone, and nobody there: no caret has gone.
      expect(sentBy(server, id, ana, from).filter((frame) => frame.kind === 'presence')).toHaveLength(0)

      const second = await openProject(browser, server, ben, id, language)
      const joined = server.received.find((frame, index) => index >= from && frame.userId === ben.id && frame.kind === 'join')!
      await expect(second.page.locator('.ProseMirror').first()).toContainText(`${content.words.body}${content.typed}`)
      const batch = sentBy(server, id, ana, from).find((frame) => frame.kind === 'steps')!
      // Sent because Ben came, not because Ana's window was up.
      expect(batch.at - joined.at).toBeLessThan(3_000)

      // Together: the next words reach Ben within about a second.
      const next = server.received.length
      const typedAt = Date.now()
      if (language === 'ar') await first.page.keyboard.insertText(content.more)
      else await first.page.keyboard.type(content.more)
      await expect(second.page.locator('.ProseMirror').first()).toContainText(content.more.trim())
      const together = sentBy(server, id, ana, next).find((frame) => frame.kind === 'steps')!
      expect(together.at - typedAt).toBeLessThan(3_000)

      // Each sees the other's caret, with their name.
      await second.page.locator('.ProseMirror .pc-para').first().click()
      await expect(first.page.locator('.people-caret', { hasText: 'ben' })).toBeVisible()
      await expect(second.page.locator('.people-caret', { hasText: 'ana' })).toBeVisible()
      expect(sentBy(server, id, ana, from).some((frame) => frame.kind === 'presence')).toBe(true)
      await shot(first.page, `${language}-together-ana`, browserName)
      await shot(second.page, `${language}-together-ben`, browserName)
      await first.context.close()
      await second.context.close()
    })

    test('signing out sends what waits first, so it asks nothing', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      const { context, page } = await openProject(browser, server, ana, id, language)
      await typeAtEnd(page, content.typed, language)
      expect(server.textOf(id, DOCUMENT)).not.toContain(content.typed.trim())
      await signOutFromMenu(page)
      await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
      await expect(page.getByRole('dialog', { name: 'Sync your offline changes' })).toHaveCount(0)
      expect(server.textOf(id, DOCUMENT)).toContain(`${content.words.body}${content.typed}`)
      await shot(page, `${language}-signed-out`, browserName)
      await context.close()
    })

    test('closing the tab with a batch unsent asks first', async ({ browser }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      const { context, page } = await openProject(browser, server, ana, id, language)
      await typeAtEnd(page, content.typed, language)
      expect(server.textOf(id, DOCUMENT)).not.toContain(content.typed.trim())
      const asked = page.waitForEvent('dialog')
      await page.close({ runBeforeUnload: true })
      const dialog = await asked
      expect(dialog.type()).toBe('beforeunload')
      await dialog.dismiss()
      // Kept open, the batch goes when it is due.
      await expect.poll(() => server.textOf(id, DOCUMENT), { timeout: 20_000 }).toContain(`${content.words.body}${content.typed}`)
      await context.close()
    })
  })
}
