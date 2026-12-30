/**
 * THE STUDIO'S WINDOWS ON A PHONE (ADR 0247 P1E; the phone design's Part 8, mocks 73 to 83).
 * The writer's job: from the Library or a document, open a window, reach one of its pages and
 * come back one screen at a time, then close it, by the window's own controls, a swipe down on
 * its bar, or the browser's Back.
 *
 * Each window is the phone's window sheet: the full height less 12px, one bar and no grabber,
 * the screen's own colour with its rows in grouped cards. Preferences, Studio help and the
 * account are lists whose rows push their pages; Sign in, Share and About keep their forms, at
 * a phone's measures; the command palette's bar is its field.
 *
 * Journey: `reference/patterns/journeys/status-settings-and-help-on-a-phone.md` (steps 4 to
 * 6) and `signing-in-and-sharing-on-a-phone.md`. Records: `a-window-on-a-phone.md`,
 * `a-sheet-and-its-heights.md`, `the-navigation-stack.md`.
 *
 * The account server is stood in for at the page (`standIn`), as `invitationOnAPhone.spec.ts`
 * does: signed out, or signed in as one person with no shared projects.
 */
import { mkdirSync } from 'node:fs'
import { test, expect, type Locator, type Page } from '@playwright/test'
import {
  CONTENT,
  LANGUAGES,
  PHONE_SIZES,
  boxOf,
  dragDown,
  expectInsideWindow,
  expectRows,
  expectTargets,
  openProjectByTouch,
  openStudio,
  projectNamed,
  topBarOf,
} from './phoneHelpers'
import { openDocumentMore } from './phoneDocument'
import { openLibrary } from './library'

// A page the studio's own service worker controls sends its requests past `page.route` and
// `context.route` alike in WebKit, to the real server — `shareStandIn.ts`'s own finding, for
// every spec that opens its own `browser.newContext`. This file's tests share the default
// `page` instead, so the block goes here, file-wide: found when `Sign in…` timed out out of
// the Library's More after this file's own second reload (`projectNamed`, then `page.goto`)
// let the worker take the page — its first load never has one, and Playwright's WebKit lost
// the real `/api/switch` past it to the real server, its real CORS answer, 403 (never a real
// iPhone's own, which asks no mock).
test.use({ serviceWorkers: 'block' })

/** The account server the built studio asks (`invitationOnAPhone.spec.ts`'s own). */
const SERVER = 'https://share.katibstudio.com'
const PERSON = { id: 'user-amina', name: 'Amina Yusuf', email: 'amina@example.com' }

/**
 * The account server, stood in for: signed out until `signedIn`, then this one person. A
 * CONTEXT route, as `invitationOnAPhone.spec.ts`'s own is: a route on the `Page` itself does
 * not survive every reload in WebKit (found here — after `projectNamed`'s own `page.goto`,
 * the next `/api/switch` reached the real server and its real CORS answer, 403, leaving
 * `accountsShown` false and "Sign in…" missing from the Library's More; a real iPhone asks no
 * mock and would never see this). The context's route holds across every navigation.
 */
async function standIn(page: Page, state: { signedIn: boolean }): Promise<void> {
  await page.context().route(`${SERVER}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const origin = request.headers().origin ?? '*'
    // No store: the answer changes when the person signs in, and WebKit keeps a plain answer.
    const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin', 'Cache-Control': 'no-store' }
    const json = (value: unknown, status = 200) =>
      route.fulfill({ status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(value) })
    if (method === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' },
      })
    }
    if (url.pathname === '/api/switch') return json({ signIn: 'open', google: true })
    if (url.pathname === '/api/auth/get-session') return json(state.signedIn ? { user: PERSON, session: { userId: PERSON.id } } : null)
    if (url.pathname === '/api/auth/email-otp/send-verification-otp') return json({ success: true })
    if (url.pathname === '/api/account/notifications') return json({ comments: 'all', lang: 'en' })
    if (url.pathname === '/api/projects' && method === 'GET') return json({ projects: [] })
    return json({ error: 'not-found' }, 404)
  })
}

/** Open a row of the Library's More. */
async function fromLibraryMore(page: Page, row: string): Promise<void> {
  await topBarOf(page).getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: row }).tap()
}

/** The window is the phone's window sheet: the window's width, from 12px under the top to the
 *  foot, one bar and no grabber (§3.2). The sheet is named by its bar's title, which a pushed
 *  page changes, so what comes back finds it by its kind. */
async function expectWindowSheet(page: Page, name: string, { fieldInBar = false } = {}): Promise<Locator> {
  const size = page.viewportSize()!
  const sheet = page.getByRole('dialog', { name })
  await expect(sheet).toBeVisible()
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  const box = await boxOf(sheet)
  expect(box.x).toBeLessThanOrEqual(0.5)
  expect(box.width).toBeGreaterThanOrEqual(size.width - 0.5)
  expect(Math.abs(box.y + box.height - size.height)).toBeLessThanOrEqual(1)
  expect(box.height).toBeGreaterThanOrEqual(size.height - 60)
  await expect(sheet.locator('.phone-sheet__grabber')).toHaveCount(0)
  await expectInsideWindow(page, [sheet])
  const head = sheet.locator('.phone-sheet__head')
  expect((await boxOf(head)).height).toBeGreaterThanOrEqual(47.5)
  if (fieldInBar) {
    // A search field in the bar is 36 tall, as iOS's own (the phone design's Part 8, mock 81);
    // the bar's buttons are targets of their own.
    expect(Math.round((await boxOf(head.getByRole('searchbox'))).height)).toBe(36)
    for (const button of await head.getByRole('button').all()) expect((await boxOf(button)).height).toBeGreaterThanOrEqual(43.5)
  } else {
    await expectTargets(head)
  }
  return page.locator('.phone-sheet--window')
}

/** The rows of the list a window shows now (a pushed page hides its list). */
const listRows = (sheet: Locator) => sheet.locator('.phone-window__list:not([hidden]) .phone-item__main')

for (const size of PHONE_SIZES) {
  test.describe(`the windows at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('Preferences: its categories and a red last row that asks first; a category pushes its page, and the browser’s Back goes back a page, then closes', async ({ page }) => {
      await openStudio(page)
      await fromLibraryMore(page, 'Preferences…')
      const sheet = await expectWindowSheet(page, 'Preferences')
      await expect(sheet.getByRole('button', { name: 'Close' })).toBeVisible()
      const rows = listRows(sheet)
      await expect(rows).toHaveText(['General', 'Editor', 'Appearance', 'Backups', 'Put everything back to the studio’s defaults'])
      await expectRows(rows)
      // The first card stands 16px under the bar, in the 16px gutter.
      const bar = await boxOf(sheet.locator('.phone-sheet__head'))
      const card = await boxOf(sheet.locator('.phone-items--grouped').first())
      expect(Math.round(card.y - (bar.y + bar.height))).toBe(16)
      expect(Math.round(card.x)).toBe(16)

      // The reset asks in an alert first; Cancel keeps everything.
      await rows.filter({ hasText: 'Put everything back' }).tap()
      const alert = page.getByRole('alertdialog')
      await expect(alert.getByRole('button')).toHaveText(['Cancel', 'Put everything back'])
      await alert.getByRole('button', { name: 'Cancel' }).tap()
      await expect(alert).toBeHidden()

      // A category pushes its page inside the sheet, with Back to the list.
      await rows.filter({ hasText: 'Appearance' }).tap()
      const back = sheet.getByRole('button', { name: 'Back to Preferences' })
      await expect(back).toBeVisible()
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Appearance')
      const choices = sheet.locator('.phone-option .phone-item__line1')
      await expect(choices).toHaveText(['Paper', 'Ink', 'Follow the system'])
      await expectRows(sheet.locator('.phone-option'))
      await back.tap()
      await expect(rows).toHaveCount(5)
      await expect(rows.filter({ hasText: 'Appearance' })).toBeFocused()

      // The browser's Back goes back a page, then closes the window.
      await rows.filter({ hasText: 'Backups' }).tap()
      await expect(sheet.getByText('Storage used')).toBeVisible()
      await expect(sheet.getByText('This browser’s storage')).toBeVisible()
      await page.goBack()
      await expect(rows).toHaveCount(5)
      await page.goBack()
      await expect(sheet).toBeHidden()
      await expect(topBarOf(page).getByRole('heading', { name: 'Library' })).toBeVisible()
    })

    test('Preferences ▸ General: the two paces, each a field in its row with its unit after it, on the number pad', async ({ page }) => {
      await openStudio(page)
      await fromLibraryMore(page, 'Preferences…')
      const sheet = await expectWindowSheet(page, 'Preferences')
      await listRows(sheet).filter({ hasText: 'General' }).tap()
      await expect(sheet.locator('.phone-group__heading')).toHaveText('Your pace')
      const paces = sheet.locator('.phone-pace')
      await expect(paces.locator('.phone-item__line1')).toHaveText(['Speaking', 'Reading'])
      await expect(paces.locator('.phone-pace__unit')).toHaveText(['words a minute', 'words a minute'])
      await expectRows(paces)
      const field = sheet.getByRole('spinbutton', { name: /^Speaking/ })
      await expect(field).toHaveAttribute('inputmode', 'numeric')
      await field.tap()
      await expect(field).toBeFocused()
      await expectInsideWindow(page, [paces.first(), paces.last()])
      // The help under the card, in the gutter.
      await expect(sheet.locator('.phone-group__footer')).toContainText('Used for the speaking clock')
    })

    test('Studio help opens on the Library’s topic, read the phone’s way; Back reaches its search and its sections', async ({ page }) => {
      await openStudio(page)
      await fromLibraryMore(page, 'Studio help')
      const sheet = await expectWindowSheet(page, 'Getting started')
      const article = sheet.getByRole('article', { name: 'Getting started' })
      await expect(article).toContainText('the + button in the Library')
      await expect(article).not.toContainText('File > New project')
      await expect(article.getByRole('button', { name: 'Open the YouTube video tutorial project' })).toBeVisible()
      await expectTargets(article)
      // Its words at 17 in the 16px column.
      const para = article.locator('.hw-para').first()
      expect(await para.evaluate((el) => getComputedStyle(el).fontSize)).toBe('17px')
      expect(Math.round((await boxOf(para)).x)).toBe(16)
      await sheet.getByRole('button', { name: 'Back to Studio help' }).tap()
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Studio help')
      await expect(sheet.getByRole('searchbox', { name: 'Search help' })).toBeVisible()
      await expect(sheet.locator('.phone-group__heading')).toHaveText([
        'Start here',
        'Writing',
        'The pipeline',
        'Deliverables',
        'Keeping your work',
        'Working with others',
      ])
      const rows = listRows(sheet)
      await expect(rows.first()).toHaveText('Getting started')
      await expectRows(rows)
      // A search narrows the pages; a row pushes its page.
      await sheet.getByRole('searchbox', { name: 'Search help' }).fill('backups')
      await rows.first().tap()
      await expect(sheet.getByRole('button', { name: 'Back to Studio help' })).toBeVisible()
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()
    })

    test('a window closes by a swipe down on its bar', async ({ page }) => {
      await openStudio(page)
      await fromLibraryMore(page, 'Preferences…')
      const sheet = await expectWindowSheet(page, 'Preferences')
      await dragDown(page, sheet.locator('.phone-sheet__title'), size.height * 0.5)
      await expect(sheet).toBeHidden()
    })

    test('Sign in: Cancel and its title in the bar; Google, the "or" line, the address and Continue, each 48 and the column’s width; then the code', async ({ page }) => {
      await standIn(page, { signedIn: false })
      await openStudio(page)
      await fromLibraryMore(page, 'Sign in…')
      const sheet = await expectWindowSheet(page, 'Sign in to Katib Studio')
      await expect(sheet.locator('.phone-sheet__head button')).toHaveText(['Cancel'])
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Sign in to Katib Studio')
      const google = sheet.getByRole('button', { name: 'Continue with Google' })
      const email = sheet.getByRole('textbox', { name: 'Email address' })
      const next = sheet.getByRole('button', { name: 'Continue', exact: true })
      // The address sits in the phone's own field (`PhoneField`): the 48px control the design
      // means is its box, border to border (`phone.css`'s `.phone-field__box`) — the bare
      // input inside it is 2px shorter by design, filling the box less the box's own edge.
      const emailBox = email.locator('xpath=..')
      for (const control of [google, emailBox, next]) {
        const box = await boxOf(control)
        expect(box.height).toBeGreaterThanOrEqual(47.5)
        expect(Math.round(box.x)).toBe(16)
        expect(Math.round(box.width)).toBe(size.width - 32)
      }
      await email.fill('amina@example.com')
      await next.tap()
      await expect(sheet.getByRole('heading', { name: 'Check your email' })).toBeVisible()
      await expect(sheet.getByRole('textbox', { name: 'Enter the code' })).toBeVisible()
      await sheet.getByRole('button', { name: 'Cancel' }).tap()
      await expect(sheet).toBeHidden()
    })

    test('the account: grouped rows that push their pages, the name saved from the bar', async ({ page }) => {
      await standIn(page, { signedIn: true })
      await openStudio(page)
      await topBarOf(page).getByRole('button', { name: 'Open user menu' }).tap()
      await page.getByRole('menuitem', { name: 'Manage account' }).tap()
      const sheet = await expectWindowSheet(page, 'Account')
      const rows = listRows(sheet)
      await expect(rows.locator('.phone-item__line1')).toHaveText(['Full name', 'Email address', 'Notifications', 'Export account data', 'Delete account'])
      await expect(rows.locator('.phone-item__value')).toHaveText([PERSON.name, PERSON.email, 'All comments'])
      await expectRows(rows)
      await rows.filter({ hasText: 'Notifications' }).tap()
      await expect(sheet.locator('.phone-option .phone-item__line1')).toHaveText(['All comments', 'Comments for you', 'None'])
      await sheet.getByRole('button', { name: 'Back to Account' }).tap()
      await rows.filter({ hasText: 'Full name' }).tap()
      await expect(sheet.getByRole('textbox', { name: 'Full name' })).toHaveValue(PERSON.name)
      await expect(sheet.locator('.phone-sheet__head button')).toHaveText(['', 'Save', ''])
      await sheet.getByRole('button', { name: 'Back to Account' }).tap()
      await expect(rows).toHaveCount(5)
    })

    test('the command palette: its bar is the field, with Cancel; rows under their paths; a tap runs its command', async ({ page }) => {
      await openStudio(page)
      await fromLibraryMore(page, 'Command palette')
      const sheet = await expectWindowSheet(page, 'Command palette', { fieldInBar: true })
      const field = sheet.getByRole('searchbox', { name: 'Command palette' })
      await expect(field).toBeFocused()
      await expect(field).toHaveAttribute('placeholder', 'Type a command…')
      await expect(sheet.locator('.phone-sheet__head button')).toHaveText(['Cancel'])
      await expect(sheet.locator('kbd, .w-kbd')).toHaveCount(0)
      await expectRows(sheet.locator('.phone-item__main'))
      await field.fill('preferences')
      await sheet.locator('.phone-item__main').filter({ hasText: 'Preferences…' }).tap()
      await expect(page.locator('.phone-window--palette')).toBeHidden()
      await expect(page.getByRole('dialog', { name: 'Preferences' })).toBeVisible()
    })

    test('About: the two wordmarks and the copyright line, centred, with the close glyph', async ({ page }) => {
      await openStudio(page)
      await fromLibraryMore(page, 'About Katib Studio')
      const sheet = await expectWindowSheet(page, 'About Katib Studio')
      await expect(sheet.locator('.phone-sheet__head button')).toHaveCount(1)
      const name = await boxOf(sheet.locator('.aw-name').first())
      expect(Math.abs(name.x + name.width / 2 - size.width / 2)).toBeLessThanOrEqual(1)
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()
    })
  })
}

test.describe('Share on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } })
  for (const language of LANGUAGES) {
    test(`${language}: the field on the page, the people and general access in cards, Copy link an act row; Done, or Cancel and Send, in the bar`, async ({ page }) => {
      await standIn(page, { signedIn: true })
      const words = CONTENT[language]
      await openStudio(page)
      await projectNamed(page, words.title)
      await openProjectByTouch(page, words.title)
      const more = await openDocumentMore(page)
      await more.getByRole('menuitem', { name: 'Command palette' }).tap()
      await page.getByRole('searchbox', { name: 'Command palette' }).fill('share')
      await page.locator('.phone-window--palette .phone-item__main').filter({ hasText: /^Share/ }).first().tap()
      const sheet = await expectWindowSheet(page, `Share “${words.title}”`)
      // The title is the studio's words around the project's name, which keeps its own direction.
      await expect(sheet.locator('.phone-sheet__title')).toHaveText(`Share “${words.title}”`)
      await expect(sheet.locator('.phone-sheet__head button')).toHaveText(['Done'])
      await expect(sheet.locator('.share-section > .w-sub')).toHaveText(['People with access', 'General access'])
      await expectRows(sheet.locator('.share-person'))
      const copy = sheet.getByRole('button', { name: 'Copy link' })
      expect((await boxOf(copy)).height).toBeGreaterThanOrEqual(47.5)
      await expect(sheet.locator('.share-footer .ed-control--primary')).toBeHidden()
      const field = sheet.getByRole('textbox', { name: 'Add people by email' })
      await field.fill('sam@example.com')
      await expect(sheet.locator('.phone-sheet__head button')).toHaveText(['Cancel', 'Send'])
      await expect(sheet.locator('.share-footer--end')).toBeHidden()
      await sheet.locator('.phone-sheet__head').getByRole('button', { name: 'Cancel' }).tap()
      await expect(sheet.locator('.phone-sheet__head button')).toHaveText(['Done'])
      await sheet.locator('.phone-sheet__head').getByRole('button', { name: 'Done' }).tap()
      await expect(sheet).toBeHidden()
    })
  }
})

test.describe('the pictures, beside the design’s mocks', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  /** Takes a picture once what it shows is in place and still. */
  const shooter = (page: Page, language: string, engine: string) => {
    const dir = 'e2e-shots/p1e'
    mkdirSync(dir, { recursive: true })
    return async (name: string, shown: Locator) => {
      await expect(shown).toBeVisible()
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
      await page.screenshot({ path: `${dir}/${name}-${language}-${engine}.png` })
    }
  }

  for (const language of LANGUAGES) {
    test(`${language}: the windows signed out (mocks 73 to 78, 81, 83)`, async ({ page }, info) => {
      test.setTimeout(120_000)
      const shoot = shooter(page, language, info.project.name)
      await standIn(page, { signedIn: false })
      await openStudio(page)
      await projectNamed(page, CONTENT[language].title)
      await openLibrary(page)

      await fromLibraryMore(page, 'Preferences…')
      const prefs = page.locator('.phone-window--preferences')
      await shoot('73-preferences', prefs.locator('.phone-item').first())
      await listRows(prefs).filter({ hasText: 'General' }).tap()
      await prefs.getByRole('spinbutton', { name: /^Speaking/ }).tap()
      await shoot('74-preferences-general', prefs.locator('.phone-pace').first())
      await prefs.getByRole('button', { name: 'Close' }).tap()

      await fromLibraryMore(page, 'Studio help')
      const help = page.locator('.phone-window--help')
      await shoot('76-help-page', help.getByRole('article'))
      await help.getByRole('button', { name: 'Back to Studio help' }).tap()
      await shoot('75-studio-help', page.getByRole('searchbox', { name: 'Search help' }))
      await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap()

      await fromLibraryMore(page, 'Sign in…')
      const signIn = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
      await signIn.getByRole('textbox', { name: 'Email address' }).fill('name@example.com')
      await shoot('77-sign-in-email', signIn.getByRole('button', { name: 'Continue with Google' }))
      await signIn.getByRole('button', { name: 'Continue', exact: true }).tap()
      await shoot('78-sign-in-code', signIn.getByRole('textbox', { name: 'Enter the code' }))
      await signIn.getByRole('button', { name: 'Cancel' }).tap()

      await fromLibraryMore(page, 'Command palette')
      await page.getByRole('searchbox', { name: 'Command palette' }).fill('preferences')
      await shoot('81-command-palette-library', page.locator('.phone-window--palette .phone-item').first())
      await page.locator('.phone-window--palette').getByRole('button', { name: 'Cancel' }).tap()

      await fromLibraryMore(page, 'About Katib Studio')
      await shoot('83-about', page.locator('.aw'))
    })

    test(`${language}: the windows signed in (mocks 79, 80, 81)`, async ({ page }, info) => {
      test.setTimeout(120_000)
      const shoot = shooter(page, language, info.project.name)
      await standIn(page, { signedIn: true })
      await openStudio(page)
      await projectNamed(page, CONTENT[language].title)
      await openLibrary(page)
      await topBarOf(page).getByRole('button', { name: 'Open user menu' }).tap()
      await page.getByRole('menuitem', { name: 'Manage account' }).tap()
      await shoot('79-account', page.getByRole('dialog', { name: 'Account' }).locator('.phone-item').first())
      await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap()

      await openProjectByTouch(page, CONTENT[language].title)
      const more = await openDocumentMore(page)
      await more.getByRole('menuitem', { name: 'Command palette' }).tap()
      await page.getByRole('searchbox', { name: 'Command palette' }).fill('export')
      await shoot('81-command-palette', page.locator('.phone-window--palette .phone-item').first())
      await page.getByRole('searchbox', { name: 'Command palette' }).fill('share')
      await page.locator('.phone-window--palette .phone-item__main').filter({ hasText: /^Share/ }).first().tap()
      await shoot('80-share', page.getByRole('button', { name: 'Copy link' }))
    })
  }
})
