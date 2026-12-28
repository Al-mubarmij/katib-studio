/**
 * Someone with the link and no account (S-13; ADR 0236 §2a,
 * `reference/patterns/a-link-visitor-without-an-account.md`): a project set to "Anyone with the
 * link" opens at the link's role with nothing asked; everyone in it sees the visitor as an
 * anonymous animal, a face and a named caret; an editor's link lets them type, and the comment
 * box gives way to "Sign in to comment", which opens sign-in. A link that is not open to anyone
 * asks them to sign in first.
 *
 * Two browsers on the stand-in (`shareStandIn.ts`, the server's own routes and object): Ana,
 * signed in, who shares; and a visitor with no account. Each check runs with a project in
 * English and one in Arabic, at 1440×900.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { projectSeed, ShareStandIn, SIGN_IN_CODE, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
const DOCUMENT = 'doc-seeded'
const CONTENT = {
  en: {
    words: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    typed: ' And one did not.',
  },
  ar: {
    words: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    typed: ' وشيء واحد لم يتغيّر.',
  },
} as const
type Language = keyof typeof CONTENT

const SHOTS = new URL('../e2e-shots/S-13/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A desk on the stand-in at the project's link: signed in as `person`, or with no account. */
async function openLink(browser: Browser, server: ShareStandIn, person: StandInPerson | null, id: string, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  if (person) server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  return { context, page }
}

async function typeAtEnd(page: Page, text: string, language: Language): Promise<void> {
  await page.locator('.ProseMirror .pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.keyboard.press('End')
  if (language === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

/** Selects the section's words and asks for a comment: the toolbar's Add comment where the page
 *  has one (an editor's), else its shortcut (a commenter's page has no toolbar). */
async function askToComment(page: Page): Promise<void> {
  // By the mouse, as a person does: words selected by script are lost when the page takes the focus back.
  await page.locator('.ProseMirror .pc-para').first().click({ clickCount: 3 })
  await page.waitForFunction(() => (window.getSelection()?.toString() ?? '').trim().length > 0)
  const button = page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Add comment' })
  if ((await button.count()) > 0) {
    await expect(button).toBeEnabled()
    await button.click()
    return
  }
  // The selection reaches the page's state a beat after the browser paints it (`atMenu.spec.ts`).
  await page.waitForTimeout(100)
  await page.keyboard.press('Meta+Alt+M')
}

for (const language of ['en', 'ar'] as const) {
  const content = CONTENT[language]
  test.describe(`a link visitor without an account (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test("an editor's link opens with nothing asked; each sees the other, the visitor as Anonymous Panda, and the visitor types", async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      await server.setLinkAccess(id, ana, 'editor')
      const owner = await openLink(browser, server, ana, id, language)
      await expect(owner.page.locator('.ProseMirror').first()).toContainText(content.words.body)

      const visitor = await openLink(browser, server, null, id, language)
      await expect(visitor.page.locator('.ProseMirror').first()).toContainText(content.words.body)
      await expect(visitor.page.getByRole('dialog', { name: 'Sign in to Katib Studio' })).toHaveCount(0)
      // Ana sees an animal's face, named; the visitor sees Ana by name.
      const face = owner.page.getByRole('list', { name: 'People here' }).getByRole('button', { name: 'Anonymous Panda' })
      await expect(face).toBeVisible()
      await expect(face.locator('svg')).toBeVisible()
      await expect(visitor.page.getByRole('list', { name: 'People here' }).getByRole('button', { name: 'ana' })).toBeVisible()

      await typeAtEnd(visitor.page, content.typed, language)
      await expect(owner.page.locator('.ProseMirror').first()).toContainText(content.typed.trim())
      await expect.poll(() => server.textOf(id, DOCUMENT), { timeout: 20_000 }).toContain(`${content.words.body}${content.typed}`)
      await expect(owner.page.locator('.people-caret', { hasText: 'Anonymous Panda' })).toBeVisible()
      await shot(owner.page, `${language}-editor-link-owner`, browserName)
      await shot(visitor.page, `${language}-editor-link-visitor`, browserName)

      // A comment asks them to sign in first, and Version history is not theirs: no Last edit
      // clock, and File ▸ Version history greyed, every row in it being greyed (S-14).
      await expect(visitor.page.getByRole('button', { name: 'Last edit', exact: true })).toHaveCount(0)
      await visitor.page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await expect(visitor.page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' })).toHaveAttribute('aria-disabled', 'true')
      await visitor.page.keyboard.press('Escape')
      await expect(visitor.page.getByRole('menu')).toHaveCount(0)
      await askToComment(visitor.page)
      const signInToComment = visitor.page.locator('.ed-comment-compose').getByRole('button', { name: 'Sign in to comment' })
      await expect(signInToComment).toBeVisible()
      await shot(visitor.page, `${language}-editor-link-comment`, browserName)
      await signInToComment.click()
      const window = visitor.page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
      await expect(window).toBeVisible()
      await shot(visitor.page, `${language}-editor-link-sign-in`, browserName)

      // Signed in, the project opens again as them, on the same document, with what they typed;
      // the comment box is a field now. Ana still sees an animal: they were not invited by name.
      await window.getByLabel('Email address').fill('vic@example.com')
      await window.getByRole('button', { name: 'Continue', exact: true }).click()
      await window.getByLabel('Enter the code').fill(SIGN_IN_CODE)
      await window.getByRole('button', { name: 'Continue', exact: true }).click()
      await expect(visitor.page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
      await expect(visitor.page.locator('.ProseMirror').first()).toContainText(`${content.words.body}${content.typed}`)
      await expect.poll(() => server.received.some((frame) => frame.projectId === id && frame.userId === 'user-vic' && frame.kind === 'join')).toBe(true)
      // The page is drawn again as the project reopens, so the words are picked once it has.
      await expect(async () => {
        await askToComment(visitor.page)
        await expect(visitor.page.getByRole('textbox', { name: 'Comment' })).toBeVisible({ timeout: 2_000 })
      }).toPass({ timeout: 20_000 })
      await expect(face).toBeVisible()
      await shot(visitor.page, `${language}-editor-link-signed-in`, browserName)
      await owner.context.close()
      await visitor.context.close()
    })

    test("a commenter's link opens in Viewing, Suggesting asks to sign in, and the comment box is Sign in to comment", async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      await server.setLinkAccess(id, ana, 'commenter')
      const visitor = await openLink(browser, server, null, id, language)
      await expect(visitor.page.locator('.ProseMirror').first()).toContainText(content.words.body)
      // A suggestion carries its suggester's name, so with no account the mode is Viewing and
      // Suggesting stays in the menu, greyed, with the reason on hover (S-17).
      await expect(visitor.page.locator('.mode-button')).toContainText('Viewing')
      await visitor.page.locator('.mode-button').click()
      const suggesting = visitor.page.getByRole('menuitemcheckbox', { name: /Suggesting/ })
      await expect(suggesting).toHaveAttribute('aria-disabled', 'true')
      await suggesting.hover()
      await expect(visitor.page.getByRole('tooltip')).toHaveText('Sign in to suggest.')
      await visitor.page.keyboard.press('Escape')
      await askToComment(visitor.page)
      await expect(visitor.page.locator('.ed-comment-compose').getByRole('button', { name: 'Sign in to comment' })).toBeVisible()
      await expect(visitor.page.getByRole('textbox', { name: 'Comment' })).toHaveCount(0)
      await shot(visitor.page, `${language}-commenter-link`, browserName)
      // "Request edit access" asks them to sign in too: a request is made by name.
      await visitor.page.getByRole('button', { name: 'Request edit access' }).click()
      await expect(visitor.page.getByRole('dialog', { name: 'Sign in to Katib Studio' })).toBeVisible()
      await visitor.context.close()
    })

    test('a link that is not open to anyone asks them to sign in', async ({ browser, browserName }) => {
      const ana = server.person('ana')
      const id = await server.createProject(ana, projectSeed(content.words))
      const visitor = await openLink(browser, server, null, id, language)
      await expect(visitor.page.getByRole('dialog', { name: 'Sign in to Katib Studio' })).toBeVisible()
      expect(server.received.filter((frame) => frame.projectId === id)).toHaveLength(0)
      await shot(visitor.page, `${language}-restricted-link`, browserName)
      await visitor.context.close()
    })
  })
}
