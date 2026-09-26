/**
 * On a phone, signed in, a new project is made on the account (ACCT-2; ADR 0248 point 5, in the
 * words of `reference/patterns/moving-work-to-the-account.md`): New project, and the words typed
 * while it moves stay on the page and reach the account, with nothing said; this phone keeps one
 * project, never two; the person's other phone opens it with its writing. The desk's checks are
 * `madeOnTheAccount.spec.ts`. The server is its own code (`shareStandIn.ts`).
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium), with a project in
 * English and one in Arabic.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test'
import { projectTypeFor } from '@katib/packs'
import { ownProjects } from './accountHelpers'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const VIDEO = projectTypeFor('project.long-video')
const WORDS = {
  en: { language: 'English', line: 'Three things changed this week.', more: ' And one did not.' },
  ar: { language: 'Arabic', line: 'ثلاثة أشياء تغيّرت هذا الأسبوع.', more: ' وشيء واحد لم يتغيّر.' },
} as const
type Language = keyof typeof WORDS

const SHOTS = new URL('../e2e-shots/ACCT-2/', import.meta.url)

async function shot(page: Page, name: string, project: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${project}-${name}.png`, SHOTS).pathname })
}

/** A phone on the stand-in, signed in as `person`, on the library. */
async function phone(browser: Browser, testInfo: TestInfo, server: ShareStandIn, person: StandInPerson, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...testInfo.project.use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  return { context, page }
}

/** The create button's sheet: the video kind, the language, Create; lands in its Script. */
async function makeProject(page: Page, language: Language): Promise<void> {
  await page.getByRole('button', { name: 'New project' }).tap()
  const sheet = page.getByRole('dialog', { name: 'New project' })
  await sheet.getByRole('radio', { name: VIDEO.label, exact: true }).check()
  await sheet.locator('#np-language-row').tap()
  const languages = sheet.getByRole('radiogroup', { name: 'Language' })
  await languages.locator('label.np-choice').filter({ hasText: new RegExp(`^${WORDS[language].language}$`) }).tap()
  await expect(languages).toBeHidden()
  await sheet.getByRole('button', { name: 'Create' }).tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  test.describe(`on a phone, made on the account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('New project goes to the account at once; the words typed as it moves stay; the other phone opens it', async ({ browser }) => {
      const testInfo = test.info()
      const ana = server.person('ana')
      const first = await phone(browser, testInfo, server, ana, language)
      // The server answers the move a moment late, so the writer types while it moves.
      server.holdCreates(1500)
      await makeProject(first.page, language)
      await first.page.locator('.ProseMirror .pc-para').first().tap()
      await first.page.waitForTimeout(120)
      await first.page.keyboard.insertText(words.line)
      await expect.poll(() => server.ownedBy(ana).map((project) => project.name)).toEqual([VIDEO.label])
      // This phone keeps one project, never two; the page is the account's, the caret where it was.
      await expect.poll(() => ownProjects(first.page)).toEqual([])
      await first.page.waitForTimeout(300)
      await first.page.keyboard.insertText(words.more)
      await expect(first.page.locator('.ProseMirror').first()).toContainText(`${words.line}${words.more}`)
      await expect(first.page.getByText(/upload/i)).toHaveCount(0)
      await shot(first.page, `${language}-new-project-moved`, testInfo.project.name)

      const second = await phone(browser, testInfo, server, ana, language)
      await second.page.getByRole('button', { name: `Open ${VIDEO.label}` }).tap()
      await expect(second.page.locator('.ProseMirror').first()).toContainText(`${words.line}${words.more}`)
      await shot(second.page, `${language}-new-project-other-phone`, testInfo.project.name)
      await first.context.close()
      await second.context.close()
    })
  })
}
