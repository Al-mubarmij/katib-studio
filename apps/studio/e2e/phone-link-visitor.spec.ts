/**
 * Someone with the link and no account, on a phone (S-13; ADR 0236 §2a,
 * `reference/patterns/a-link-visitor-without-an-account.md`): a commenter's link open to anyone
 * opens with nothing asked, the page as Commenting; words selected bring the bar's Add comment,
 * which opens sign-in, as tldraw's comment tool does (`sign-in-when-an-app-works-signed-out.md`
 * row 2). The writer, on a second screen, sees the visitor's caret named Anonymous Panda. The
 * desk's checks are `linkVisitor.spec.ts`.
 *
 * Runs in the phone profiles at 375×812 and 430×932, in English and Arabic, with the on-screen
 * keyboard emulated (`onScreenKeyboard.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { withKeyboard } from './onScreenKeyboard'
import { writing } from './phoneDocument'
import { selectWordsIn } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SIZES = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
] as const
/** The words selected stand clear of the writer's caret at the start of the line. */
const WORDS = {
  en: { locale: 'en-GB', seed: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' }, quote: 'this week' },
  ar: { locale: 'ar-SA', seed: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' }, quote: 'هذا الأسبوع' },
} as const

const SHOTS = new URL('../e2e-shots/S-13/', import.meta.url)

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  for (const size of SIZES) {
    test(`a commenter's link opens on a phone with no account, and Add comment opens sign-in (${language}, ${size.width})`, async ({ browser, baseURL }, testInfo) => {
      const server = new ShareStandIn(baseURL)
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(words.seed))
      await server.setLinkAccess(id, ana, 'commenter')

      const desk = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: words.locale })
      server.signIn(desk, ana)
      await server.attach(desk)
      const deskPage = await desk.newPage()
      await deskPage.goto(`/?project=${id}`)
      await expect(deskPage.locator('.ProseMirror').first()).toContainText(words.seed.body)

      const phone = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
      await server.attach(phone)
      const page = await phone.newPage()
      await withKeyboard(page)
      await page.goto(`/?project=${id}`)
      // The project opens on its own screen (the phone design's §1.4); the document is its row.
      await page.getByText(words.seed.document, { exact: true }).first().tap()
      await expect(writing(page)).toContainText(words.seed.body)
      await expect(page.getByRole('dialog', { name: 'Sign in to Katib Studio' })).toHaveCount(0)
      // The writer sees the visitor as an animal: the caret's name (this profile's desk draws the
      // tablet's bar, with no faces).
      await expect(deskPage.locator('.people-caret', { hasText: 'Anonymous Panda' })).toBeVisible()

      await selectWordsIn(page, '.ProseMirror', words.quote)
      await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Add comment' }).tap()
      await expect(page.getByRole('dialog', { name: 'Sign in to Katib Studio' })).toBeVisible()
      await expect(page.locator('.phone-comments-sheet--new')).toHaveCount(0)
      mkdirSync(SHOTS, { recursive: true })
      await page.screenshot({ path: new URL(`${testInfo.project.name}-${language}-${size.width}-phone-comment.png`, SHOTS).pathname })
      server.close()
      await phone.close()
      await desk.close()
    })
  }
}
