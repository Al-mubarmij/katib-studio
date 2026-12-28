/**
 * Signed in, every project is made on the account (ACCT-2; ADR 0248 point 5, in the words of
 * `reference/patterns/moving-work-to-the-account.md`): a new project, a duplicate (of a shared
 * project too) and one made offline all end on the account, through the one mover
 * (`features/sharing/moveToAccount.ts`), with nothing said when the move works. The same
 * person's second device finds each one with its writing; this browser keeps one project, never
 * two. Words typed while the project moves stay on the page and reach the account. The phone's
 * checks are `phone-made-on-the-account.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { wordInLanguage } from '@katib/core'
import { landingSeed, projectTypeFor } from '@katib/packs'
import { ownProjects } from './accountHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary } from './library'

const DESK = { width: 1440, height: 900 }
const VIDEO = projectTypeFor('project.long-video')
const WORDS = {
  en: {
    language: 'English',
    line: 'Three things changed this week.',
    more: ' And one did not.',
    shared: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'The river rose at night.' },
  },
  ar: {
    language: 'Arabic',
    line: 'ثلاثة أشياء تغيّرت هذا الأسبوع.',
    more: ' وشيء واحد لم يتغيّر.',
    shared: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ارتفع النهر في الليل.' },
  },
} as const
type Language = keyof typeof WORDS

const SHOTS = new URL('../e2e-shots/ACCT-2/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in, signed in as `person`, on the library. */
async function desk(browser: Browser, server: ShareStandIn, person: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  return { context, page }
}

/** Types `text` at the end of the page's first paragraph: per key in English, whole in Arabic
 *  (typing Arabic key by key is `arabicTyping.spec.ts`'s subject). */
async function typeLine(page: Page, text: string, language: Language): Promise<void> {
  await page.locator('.ProseMirror .pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.keyboard.press('End')
  if (language === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

/** New project, a video in `language`, from the library; lands in its Script. */
async function makeProject(page: Page, language: Language): Promise<void> {
  await page.getByRole('button', { name: 'New project' }).click()
  const window = page.getByRole('dialog', { name: 'New project' })
  await window.getByRole('radio', { name: VIDEO.label, exact: true }).check()
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: WORDS[language].language })
  await window.getByRole('button', { name: 'Create' }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/** The project's page, on the person's other device, from its library card. */
async function expectOnTheOtherDevice(page: Page, name: string, words: string): Promise<void> {
  await openLibrary(page)
  const card = page.getByRole('button', { name, exact: true })
  await expect(card).toBeVisible()
  await card.click()
  await expect(page.locator('.ProseMirror').first()).toContainText(words)
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  const script = wordInLanguage({ label: landingSeed(VIDEO)!.title, labels: landingSeed(VIDEO)!.titleLabels }, language)

  test.describe(`made on the account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('New project goes to the account at once; the words typed as it moves stay; the other device opens it', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const first = await desk(browser, server, ana, language)
      // The server answers the move a moment late, so the writer types while it moves.
      server.holdCreates(1500)
      await makeProject(first.page, language)
      await typeLine(first.page, words.line, language)
      await expect(first.page.locator('.ed-statusbar')).not.toContainText('Saved')
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name)).toEqual([VIDEO.label])
      // The page is the account's now, and the caret is where it was: the writer types on. Alone,
      // the words go to the server in a batch once its window is up (ADR 0249 point 2).
      await expect(first.page.locator('.ed-statusbar')).toContainText('Saved', { timeout: 20_000 })
      if (language === 'ar') await first.page.keyboard.insertText(words.more)
      else await first.page.keyboard.type(words.more)
      const canvas = first.page.locator('.ProseMirror').first()
      await expect(canvas).toContainText(`${words.line}${words.more}`)
      // Nothing is said when the move works.
      await expect(first.page.getByText(/upload/i)).toHaveCount(0)
      await shot(first.page, `${language}-new-project-moved`, browserName)
      // This browser keeps one project, never two: the local one is gone.
      await expect.poll(() => ownProjects(first.page)).toEqual([])

      const second = await desk(browser, server, ana, language)
      await expectOnTheOtherDevice(second.page, VIDEO.label, `${words.line}${words.more}`)
      await expect(second.page.getByRole('treeitem', { name: new RegExp(script) }).first()).toBeVisible()
      await shot(second.page, `${language}-new-project-other-device`, browserName)
      await first.context.close()
      await second.context.close()
    })

    test('a project made offline moves when the connection is back', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const first = await desk(browser, server, ana, language)
      // The server cannot be reached; the studio's own files still load, as from its cache.
      server.cut(first.context)
      await makeProject(first.page, language)
      await typeLine(first.page, words.line, language)
      await first.page.keyboard.press('ControlOrMeta+S')
      await first.page.waitForTimeout(500)
      expect(server.ownedBy(ana)).toEqual([])
      await expect.poll(() => ownProjects(first.page)).toEqual([VIDEO.label])
      await shot(first.page, `${language}-offline-made-here`, browserName)

      // The connection comes back, and the browser says so.
      server.restore(first.context)
      await first.context.setOffline(true)
      await first.context.setOffline(false)
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name), { timeout: 15_000 }).toEqual([VIDEO.label])
      await expect.poll(() => ownProjects(first.page)).toEqual([])
      await expect(first.page.locator('.ProseMirror').first()).toContainText(words.line)
      await shot(first.page, `${language}-offline-moved`, browserName)

      const second = await desk(browser, server, ana, language)
      await expectOnTheOtherDevice(second.page, VIDEO.label, words.line)
      await first.context.close()
      await second.context.close()
    })

    test("Duplicate of a shared project lands on the account, its name and writing whole", async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const bo = server.person('bo')
      const id = await server.createProject(bo, projectSeed(words.shared))
      await server.share(id, bo, ana, 'editor')
      const first = await desk(browser, server, ana, language)
      await first.page.getByRole('button', { name: words.shared.project, exact: true }).click({ button: 'right' })
      await first.page.getByRole('menuitem', { name: 'Duplicate' }).click()
      const copy = `${words.shared.project} (Copy)`
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name)).toEqual([copy])
      await expect(first.page.getByRole('button', { name: copy, exact: true })).toBeVisible()
      await expect.poll(() => ownProjects(first.page)).toEqual([])
      await shot(first.page, `${language}-duplicate-moved`, browserName)

      const second = await desk(browser, server, ana, language)
      await expectOnTheOtherDevice(second.page, copy, words.shared.body)
      await first.context.close()
      await second.context.close()
    })
  })
}
