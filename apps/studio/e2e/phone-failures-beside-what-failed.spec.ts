/**
 * A FAILED ACT SAYS WHY BESIDE THE CONTROL IT WAS MADE WITH, ON A PHONE (ADR 0237 C-4; ADR 0246,
 * the checks first). The phone's own screens for the failures the notices audit moved out of the
 * notice (`reference/patterns/notices-that-pass.md` step 6), each made to fail and read where it
 * now shows, never in a notice:
 *
 *  · the Cuts tray's Restore, under the Cut's row (its swipe) and on the Cut's own page (its bar);
 *  · Version history's Restore, on the version's own screen;
 *  · the finding bar's Ignore after the words moved on, in the bar;
 *  · the Library's search, in place of its results;
 *  · Names and terms' and Keywords' Rename in every document, on the word's own page;
 *  · Send a page's Create link, in the sheet's form;
 *  · Share's calls: Send under the address field, General access under its section, Copy link
 *    under the sheet's buttons;
 *  · the failures on the service's side, said with `FailedLine`'s pair of lines where the act was
 *    made: Sign in's Google, address and code, the Account sheet's name, notification choice,
 *    export and deletion, Share's list of people, and a request for access.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812 and 430×932,
 * in English (the tutorial where it has what the check needs) and Arabic (a new Arabic project).
 * The desk's checks are `failuresBesideWhatFailed.spec.ts`; the failures are made the same way
 * (`failingStorage.ts`, `pagesStandIn.ts`, `shareStandIn.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { refuseClipboard, refuseCutWrites, refuseDatabase, writeTwoDocumentProject } from './failingStorage'
import { documentBar, openArabicProject, openDocumentMore, openTutorialScript, writing } from './phoneDocument'
import { bar, expectNoSidewaysScroll, openInstrument, openProjectByTouch, PHONE_SIZES, runPaletteCommand, swipeRow, toProjectScreen, topBarOf } from './phoneHelpers'
import { PagesStandIn, SERVER as PAGES_SERVER } from './pagesStandIn'
import { projectSeed, SERVER, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const WORDS = {
  en: {
    open: openTutorialScript,
    named: 'Before the cut',
    query: 'Kaffee',
    two: {
      project: 'Two documents',
      titles: ['Episode one', 'Episode two'],
      headings: ['The city', 'The road'],
      bodies: ['Cordoba at dawn.', 'The road out of Cordoba.'],
      name: 'Cordoba',
      keyword: 'Rivers',
    },
    renamed: { name: 'Córdoba', keyword: 'Water' },
    short: 'It rose.',
    reader: 'Sam',
    seed: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    locale: 'en-GB',
  },
  ar: {
    open: openArabicProject,
    named: 'قبل الحذف',
    query: 'قهوة',
    two: {
      project: 'وثيقتان',
      titles: ['الحلقة الأولى', 'الحلقة الثانية'],
      headings: ['المدينة', 'الطريق'],
      bodies: ['قرطبة عند الفجر.', 'الطريق إلى خارج قرطبة.'],
      name: 'قرطبة',
      keyword: 'الأنهار',
    },
    renamed: { name: 'قُرطُبة', keyword: 'الماء' },
    short: 'نعم.',
    reader: 'مها',
    seed: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    locale: 'ar-SA',
  },
} as const

const SHOTS = `${process.env.C4_SHOTS ?? 'e2e-shots'}/C-4`

async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  const size = page.viewportSize()!
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${size.width}-${name}.png` })
}

async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

const SERVICE_PROBLEM = ['Sorry, there is a problem with the service', 'Try again later.']

/** The failure is said where it was made, and no notice says it too. `words` is one sentence, or
 *  the service problem's two lines. */
async function expectSaidHere(page: Page, line: Locator, words: string | string[], where: string): Promise<void> {
  const first = typeof words === 'string' ? words : words[0]!
  if (typeof words === 'string') await expect(line).toHaveText(words)
  else await expect(line.locator('p')).toHaveText(words)
  await expect(line).toHaveAttribute('role', 'alert')
  await expect(line).toBeVisible()
  await expect(page.locator('.toast__text', { hasText: first })).toHaveCount(0)
  await expect(page.locator('.notice-banner__text', { hasText: first })).toHaveCount(0)
  const box = (await line.boundingBox())!
  const size = page.viewportSize()!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(size.width + 0.5)
  await expectNoSidewaysScroll(page, where)
}

/** How far a line's words stand in from the screen's edge on their starting side, in either
 *  direction: the gutter is padding inside the line, so its box alone starts at the edge. */
async function wordsInset(line: Locator): Promise<number> {
  return line.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const words = range.getBoundingClientRect()
    return getComputedStyle(element).direction === 'rtl' ? window.innerWidth - words.right : words.left
  })
}

const projectRow = (page: Page, name: string) => page.locator('.phone-project-screen > .phone-group .phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${name}$`) }) })

/** Remove a section from the page by its own ⋯: it goes to Cuts (`phone-history-cuts.spec.ts`). */
async function removeSection(page: Page, index: number): Promise<string> {
  const section = writing(page).locator('.pc-section').nth(index)
  const title = (await section.locator('.pc-heading-text').innerText()).trim()
  await section.locator('.pc-para').first().tap()
  const more = section.locator('.ed-section-more')
  await expect(more).toBeVisible()
  await more.tap()
  await page.getByRole('menuitem', { name: 'Remove section' }).tap()
  await expect(writing(page).locator('.pc-heading-text', { hasText: title })).toHaveCount(0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  return title
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  for (const size of PHONE_SIZES) {
    test.describe(`a failure said beside what failed, phone, ${language === 'en' ? 'English' : 'Arabic'}, ${size.width}×${size.height}`, () => {
      test.use({ viewport: size, serviceWorkers: 'block' })

      test("Version history and the Cuts tray: a Restore that cannot be done says why on the version's screen and under the Cut", async ({ page }) => {
        await words.open(page)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

        // A named version holding the second section, then the section goes to Cuts.
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Version history', exact: true }).tap()
        const history = page.getByRole('dialog', { name: 'Version history', exact: true })
        await expect(history).toBeVisible()
        await settled(page)
        const field = history.getByRole('textbox', { name: 'Name current version' })
        await field.tap()
        await page.keyboard.insertText(words.named)
        await page.keyboard.press('Enter')
        await expect(field).toHaveValue('')
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await history.getByRole('button', { name: /^Back to / }).tap()
        await expect(history).toHaveCount(0)
        const title = await removeSection(page, 1)

        // Restore that version with the tray unable to be written: said on its own screen.
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Version history', exact: true }).tap()
        await settled(page)
        await history.locator('.phone-history__row').filter({ has: page.locator('.phone-item__line1', { hasText: words.named }) }).locator('.phone-item__main').tap()
        await expect(history.locator('.phone-bar').first().getByRole('heading', { level: 1 })).toHaveText(words.named)
        await refuseCutWrites(page, true)
        await history.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true }).tap()
        await page.getByRole('alertdialog').getByRole('button', { name: 'Restore', exact: true }).tap()
        const stopped = history.locator('.phone-failed[role="alert"]')
        await expectSaidHere(page, stopped, 'Restore was stopped because conflicting Cuts could not be safely removed. The current document and Cuts were kept.', 'a version whose restore stopped')
        await settled(page)
        await shot(page, `version-${language}`)
        await history.locator('.phone-bar').first().getByRole('button', { name: /^Back to / }).tap()
        await history.locator('.phone-bar').first().getByRole('button', { name: /^Back to / }).tap()
        await expect(history).toHaveCount(0)

        // The Cuts tray: Restore on a swipe, said under the Cut's row.
        await toProjectScreen(page)
        await projectRow(page, 'Cuts').locator('.phone-item__main').tap()
        const cuts = page.locator('.phone-cuts')
        await expect(cuts).toBeVisible()
        await settled(page)
        const row = cuts.locator('.phone-cut-row').filter({ has: page.locator('.phone-item__line1', { hasText: title }) })
        await swipeRow(page, row, 0.35)
        await row.getByRole('button', { name: 'Restore', exact: true }).tap()
        const underRow = row.locator('.phone-cut-row__stopped')
        await expectSaidHere(page, underRow, 'This Cut remains in the tray because its restore could not be verified.', 'a Cut whose restore stopped')
        await settled(page)
        await shot(page, `cuts-row-${language}`)
        // Under the row's own lines, not over them.
        const lines = (await row.locator('.phone-item__main').boundingBox())!
        expect((await underRow.boundingBox())!.y).toBeGreaterThanOrEqual(lines.y + lines.height - 1)

        // The Cut's own page: Restore in its bar, said on the page.
        await row.locator('.phone-item__main').tap()
        await expect(cuts.locator('.phone-bar').first().getByRole('heading', { level: 1 })).toHaveText(title)
        await cuts.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true }).tap()
        await expectSaidHere(page, cuts.locator('.phone-failed[role="alert"]').first(), 'This Cut remains in the tray because its restore could not be verified.', 'a Cut page whose restore stopped')
        await shot(page, `cut-page-${language}`)

        // Writable again, the same Restore puts the section back.
        await refuseCutWrites(page, false)
        await cuts.locator('.phone-bar').getByRole('button', { name: 'Restore', exact: true }).tap()
        await expect(cuts).toHaveCount(0)
        await expect(writing(page).locator('.pc-heading-text', { hasText: title })).toHaveCount(1)
      })

      test('the finding bar: an Ignore after the words moved on says so in the bar', async ({ page }) => {
        await words.open(page)
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Review writing', exact: true }).tap()
        const sheet = page.locator('.phone-review')
        await expect(sheet).toBeVisible()
        await settled(page)
        // The first kind after All, then its first finding.
        const kinds = sheet.locator('.phone-item').filter({ has: page.locator('.phone-item__count') })
        await kinds.nth(1).getByRole('button').tap()
        await settled(page)
        await sheet.locator('.phone-sheet__body .phone-item').first().getByRole('button').tap()
        const findingBar = page.locator('.phone-finding-bar')
        await expect(findingBar).toBeVisible()
        await settled(page)

        // The words move on: the section the finding was read in is written over, shorter than
        // where the finding stood. Its words are selected as a finger's handles select them.
        await writing(page).locator('.pc-find-current').click()
        await page.waitForTimeout(200)
        await page.evaluate(() => {
          const paras = document.querySelector('.pc-find-current')!.closest('.pc-section')!.querySelectorAll('.pc-para')
          const last = paras[paras.length - 1]!
          const range = document.createRange()
          range.setStart(paras[0]!, 0)
          range.setEnd(last, last.childNodes.length)
          const selection = window.getSelection()!
          selection.removeAllRanges()
          selection.addRange(range)
        })
        await page.waitForTimeout(200)
        await page.keyboard.insertText(words.short)
        await expect(writing(page)).toContainText(words.short)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await settled(page)
        await expect(findingBar).toBeVisible()
        await findingBar.getByRole('button', { name: 'Ignore this finding' }).tap()
        await expectSaidHere(page, findingBar.locator('[role="alert"]'), 'Those words have changed since the checks ran. Run them again to see where things stand.', 'the finding bar')
        await shot(page, `finding-bar-${language}`)
      })

      test('the Library: a search that cannot read the documents says so in place of its results', async ({ page }) => {
        await words.open(page)
        // A phone saves as the writing changes; the search reads what is saved.
        await expect.poll(() => page.evaluate(async (query) => {
          const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const opening = indexedDB.open('katib-studio')
            opening.onsuccess = () => resolve(opening.result)
            opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
          })
          const all = await new Promise<unknown[]>((resolve, reject) => {
            const read = db.transaction('documents').objectStore('documents').getAll()
            read.onsuccess = () => resolve(read.result as unknown[])
            read.onerror = () => reject(read.error ?? new Error('the documents were not read'))
          })
          db.close()
          return JSON.stringify(all).includes(query)
        }, words.query)).toBe(true)
        await openLibrary(page)
        const search = page.getByRole('searchbox', { name: 'Search all your writing' })
        await expect(search).toBeVisible()
        await search.tap()
        await refuseDatabase(page, 'reads')
        await search.fill(words.query)
        const line = page.locator('.phone-failed[role="alert"]')
        await expectSaidHere(page, line, 'Sorry, your documents could not be searched.', 'a search that could not read')
        const searchBox = (await search.boundingBox())!
        expect((await line.boundingBox())!.y).toBeGreaterThan(searchBox.y)
        await settled(page)
        await shot(page, `search-${language}`)
      })

      test("Names and terms and Keywords: a rename that could not be saved says so on the word's own page", async ({ page }) => {
        await writeTwoDocumentProject(page, words.two)
        await openProjectByTouch(page, words.two.project)
        await toProjectScreen(page)

        await openInstrument(page, 'Names and terms')
        await page.getByRole('button', { name: 'Add a word' }).tap()
        await page.locator('.phone-field__input:focus').fill(words.two.name)
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(words.two.name)
        // The first spelling is kept as the field loses focus (`PhoneTerms.tsx`).
        await page.locator('.phone-field').filter({ hasText: 'What it is' }).first().locator('.phone-field__input').tap()
        const field = page.locator('.phone-field').filter({ hasText: 'Word or name' }).first().locator('.phone-field__input')
        await field.fill(words.renamed.name)
        await refuseDatabase(page, 'writes')
        await page.getByRole('button', { name: 'Rename in every document' }).tap()
        const failed = page.locator('.phone-failed[role="alert"]')
        await expectSaidHere(page, failed, 'One document could not be saved with the new word.', 'a word whose rename could not be saved')
        // Above what did change, at the gutter.
        const status = page.getByRole('status').filter({ hasText: 'Changed in one document.' })
        await expect(status).toBeVisible()
        expect((await failed.boundingBox())!.y).toBeLessThan((await status.boundingBox())!.y)
        expect(await wordsInset(failed)).toBeGreaterThanOrEqual(16)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await settled(page)
        await shot(page, `terms-${language}`)
        await refuseDatabase(page, null)

        await bar(page).getByRole('button', { name: /^Back to / }).tap()
        await toProjectScreen(page)
        await openInstrument(page, 'Keywords')
        await page.locator('.phone-instrument .phone-items--plain > .phone-item').filter({ hasText: words.two.keyword }).locator('.phone-item__main').tap()
        const keyword = page.locator('.phone-field').filter({ hasText: 'Keyword' }).first().locator('.phone-field__input')
        await expect(keyword).toHaveValue(words.two.keyword)
        await keyword.fill(words.renamed.keyword)
        await refuseDatabase(page, 'writes')
        await page.getByRole('button', { name: 'Rename in every document' }).tap()
        const said = page.locator('.phone-failed[role="alert"]')
        await expectSaidHere(page, said, 'One document could not be saved with the new keyword.', 'a keyword whose rename could not be saved')
        expect(await wordsInset(said)).toBeGreaterThanOrEqual(16)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await settled(page)
        await shot(page, `keywords-${language}`)
        await refuseDatabase(page, null)
      })

      test("Send a page: a Create link that fails says so in the sheet's form", async ({ page, context, baseURL }) => {
        const server = new PagesStandIn(new URL(baseURL!).origin)
        await server.attach(context)
        await words.open(page)
        await runPaletteCommand(page, 'Hand off')
        await expect(bar(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
        await bar(page).getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Send a page…' }).tap()
        const sheet = page.getByRole('dialog', { name: 'Send a page' })
        await expect(sheet).toBeVisible()
        await page.route(`${PAGES_SERVER}/api/pages`, (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()))
        await sheet.getByLabel('For').fill(words.reader)
        await sheet.getByRole('button', { name: 'Create link' }).filter({ visible: true }).tap()
        await expectSaidHere(page, sheet.locator('form [role="alert"]'), 'The link could not be created. Try again.', 'Send a page, a link not made')
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await settled(page)
        await shot(page, `send-a-page-${language}`)
      })

      test("Share: Send, General access and Copy link that fail say so under each", async ({ browser, baseURL }, testInfo) => {
        const server = new ShareStandIn(baseURL)
        try {
          const ana = server.person('ana')
          const id = await server.createProject(ana, projectSeed(words.seed))
          const context = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
          server.signIn(context, ana)
          await server.attach(context)
          const page = await context.newPage()
          await page.goto(`/?project=${id}`)
          await page.locator('.phone-project-screen .phone-item.is-current .phone-item__main').tap()
          await expect(writing(page)).toContainText(words.seed.body)
          await expect(documentBar(page)).toBeVisible()
          const more = await openDocumentMore(page)
          await more.getByRole('menuitem', { name: 'Command palette' }).tap()
          await page.getByRole('searchbox', { name: 'Command palette' }).fill('share')
          await page.locator('.phone-window--palette .phone-item__main').filter({ hasText: /^Share/ }).first().tap()
          const sheet = page.getByRole('dialog', { name: `Share “${words.seed.project}”` })
          await expect(sheet).toBeVisible()
          await settled(page)
          const fail = (path: RegExp, method: string) =>
            page.route(
              (url) => url.origin === SERVER && path.test(url.pathname),
              (route) => (route.request().method() === method ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
            )

          // General access: under its section.
          await fail(/\/general-access$/, 'PUT')
          await sheet.getByLabel('General access').selectOption('link')
          const access = sheet.locator('.share-section').filter({ has: page.getByText('General access', { exact: true }) })
          await expectSaidHere(page, access.locator('[role="alert"]'), 'General access could not be changed. Try again.', 'Share, General access not changed')
          await settled(page)
          await shot(page, `share-access-${language}`)
          await page.unrouteAll()

          // Copy link, with the browser refusing the clipboard: under the sheet's buttons.
          await refuseClipboard(page)
          await sheet.getByRole('button', { name: 'Copy link' }).tap()
          await expectSaidHere(page, sheet.locator('.share-footer + [role="alert"]'), 'The link could not be copied.', 'Share, the link not copied')
          await shot(page, `share-copy-${language}`)

          // Send: under the address field.
          await fail(/\/people$/, 'POST')
          await sheet.getByLabel('Add people by email').fill('cy@example.com')
          await sheet.getByRole('button', { name: 'Send', exact: true }).filter({ visible: true }).tap()
          await expectSaidHere(page, sheet.locator('form [role="alert"]'), 'The people could not be added. Try again.', 'Share, people not added')
          await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
          await settled(page)
          await shot(page, `share-send-${language}`)
          await context.close()
        } finally {
          server.close()
        }
      })

      test('Sign in: Google, the address and the code that the service could not take say so under each', async ({ browser, baseURL }, testInfo) => {
        const server = new ShareStandIn(baseURL)
        try {
          const context = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
          await server.attach(context)
          const page = await context.newPage()
          const refuse = (path: RegExp, method: string) =>
            page.route(
              (url) => url.origin === SERVER && path.test(url.pathname),
              (route) => (route.request().method() === method ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
            )
          await page.route(`${SERVER}/api/switch`, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ signIn: 'open', google: true }) }))
          await refuse(/\/api\/auth\/sign-in\/social$/, 'POST')
          await refuse(/\/api\/auth\/email-otp\/send-verification-otp$/, 'POST')
          await openLibrary(page)
          await topBarOf(page).getByRole('button', { name: 'More' }).tap()
          await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Sign in…' }).tap()
          const sheet = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
          await expect(sheet).toBeVisible()
          await settled(page)

          const google = sheet.getByRole('button', { name: 'Continue with Google' })
          await google.tap()
          const googleLine = sheet.locator('.acct-form > [role="alert"]')
          await expectSaidHere(page, googleLine, SERVICE_PROBLEM, 'Sign in, Google not reached')
          const googleBox = (await google.boundingBox())!
          expect((await googleLine.boundingBox())!.y).toBeGreaterThanOrEqual(googleBox.y + googleBox.height - 1)
          await shot(page, `sign-in-google-${language}`)

          await sheet.getByLabel('Email address').fill('ana@example.com')
          await sheet.getByRole('button', { name: 'Continue', exact: true }).tap()
          const addressLine = sheet.locator('form [role="alert"]')
          await expectSaidHere(page, addressLine, SERVICE_PROBLEM, 'Sign in, the address not sent a code')
          await expect(addressLine).toHaveClass(/failed-line-pair/)
          await shot(page, `sign-in-address-${language}`)

          await page.unrouteAll()
          await refuse(/\/api\/auth\/sign-in\/email-otp$/, 'POST')
          await sheet.getByRole('button', { name: 'Continue', exact: true }).tap()
          const code = sheet.getByLabel('Enter the code')
          await expect(code).toBeVisible()
          await code.fill('424242')
          await sheet.getByRole('button', { name: 'Continue', exact: true }).tap()
          await expectSaidHere(page, sheet.locator('form [role="alert"]'), SERVICE_PROBLEM, 'Sign in, the code not checked')
          await settled(page)
          await shot(page, `sign-in-code-${language}`)
          await context.close()
        } finally {
          server.close()
        }
      })

      test('the Account sheet: a name, a notification choice, an export and a deletion the service could not take say so on their page and under their row', async ({ browser, baseURL }, testInfo) => {
        const server = new ShareStandIn(baseURL)
        try {
          const ana = server.person('ana')
          const context = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
          server.signIn(context, ana)
          await server.attach(context)
          const page = await context.newPage()
          const refuse = (path: RegExp, method: string) =>
            page.route(
              (url) => url.origin === SERVER && path.test(url.pathname),
              (route) => (route.request().method() === method ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
            )
          await openLibrary(page)
          await topBarOf(page).getByRole('button', { name: 'Open user menu' }).tap()
          await page.getByRole('menuitem', { name: 'Manage account' }).tap()
          await expect(page.getByRole('dialog', { name: 'Account' })).toBeVisible()
          // Its name is its page's title once a page is pushed, so the sheet is found by its class.
          const sheet = page.locator('.phone-window--account')
          await settled(page)
          const back = () => sheet.getByRole('button', { name: /^Back to Account/ }).tap()

          // The name: on its own page, the words at the form's own edge once, not twice.
          await refuse(/\/api\/auth\/update-user$/, 'POST')
          await sheet.getByRole('button', { name: /^Full name/ }).tap()
          await sheet.getByLabel('Full name').fill(words.reader)
          await sheet.getByRole('button', { name: 'Save', exact: true }).tap()
          const nameLine = sheet.locator('[role="alert"]')
          await expectSaidHere(page, nameLine, SERVICE_PROBLEM, 'Account, the name not saved')
          await expect(nameLine).toHaveClass(/phone-failed/)
          const inset = await wordsInset(nameLine.locator('p').first())
          expect(inset).toBeGreaterThan(8)
          expect(inset).toBeLessThan(40)
          await settled(page)
          await shot(page, `account-name-${language}`)
          await back()

          // The notification choice: on the Notifications page.
          await refuse(/\/api\/account\/notifications$/, 'PUT')
          await sheet.getByRole('button', { name: /^Notifications/ }).tap()
          await sheet.getByText('None', { exact: true }).tap()
          await expectSaidHere(page, sheet.locator('[role="alert"]'), SERVICE_PROBLEM, 'Account, the choice not saved')
          await settled(page)
          await shot(page, `account-notifications-${language}`)
          await back()

          // The export: under its row.
          await refuse(/\/api\/account\/export$/, 'GET')
          const exportRow = sheet.getByRole('button', { name: 'Export account data' })
          await exportRow.tap()
          const exportLine = sheet.locator('[role="alert"]')
          await expectSaidHere(page, exportLine, SERVICE_PROBLEM, 'Account, the export not made')
          await expect(exportLine).toHaveClass(/phone-failed/)
          const rowBox = (await exportRow.boundingBox())!
          expect((await exportLine.boundingBox())!.y).toBeGreaterThanOrEqual(rowBox.y + rowBox.height - 1)
          await settled(page)
          await shot(page, `account-export-${language}`)

          // The deletion: on its own page, under the field.
          await refuse(/\/api\/auth\/delete-user$/, 'POST')
          await sheet.getByRole('button', { name: 'Delete account' }).tap()
          await sheet.getByLabel('Confirmation').fill('Delete account')
          await sheet.getByRole('button', { name: 'Delete account' }).last().tap()
          await expectSaidHere(page, sheet.locator('.phone-window__form [role="alert"]'), SERVICE_PROBLEM, 'Account, the account not deleted')
          await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
          await settled(page)
          await shot(page, `account-delete-${language}`)
          await context.close()
        } finally {
          server.close()
        }
      })

      test('Share and Request access: a list of people and a request the service could not take say so in their place and under the note', async ({ browser, baseURL }, testInfo) => {
        const server = new ShareStandIn(baseURL)
        try {
          const ana = server.person('ana')
          const ben = server.person('ben')
          const id = await server.createProject(ana, projectSeed(words.seed))

          // Ana's Share: the list of people, in its place.
          const owner = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
          server.signIn(owner, ana)
          await server.attach(owner)
          const page = await owner.newPage()
          await page.route(
            (url) => url.origin === SERVER && /\/people$/.test(url.pathname),
            (route) => (route.request().method() === 'GET' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
          )
          await page.goto(`/?project=${id}`)
          await page.locator('.phone-project-screen .phone-item.is-current .phone-item__main').tap()
          await expect(writing(page)).toContainText(words.seed.body)
          await expect(documentBar(page)).toBeVisible()
          const more = await openDocumentMore(page)
          await more.getByRole('menuitem', { name: 'Command palette' }).tap()
          await page.getByRole('searchbox', { name: 'Command palette' }).fill('share')
          await page.locator('.phone-window--palette .phone-item__main').filter({ hasText: /^Share/ }).first().tap()
          const sheet = page.getByRole('dialog', { name: `Share “${words.seed.project}”` })
          await expect(sheet).toBeVisible()
          await settled(page)
          const section = sheet.locator('.share-section').filter({ has: page.getByRole('heading', { name: 'People with access' }) })
          await expectSaidHere(page, section.locator('.failed-line-pair'), SERVICE_PROBLEM, 'Share, the people not listed')
          await settled(page)
          await shot(page, `share-people-${language}`)
          await owner.close()

          // Ben, with no access: the request, under the note.
          const visitor = await browser.newContext({ ...testInfo.project.use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
          server.signIn(visitor, ben)
          await server.attach(visitor)
          const second = await visitor.newPage()
          await second.route(
            (url) => url.origin === SERVER && /\/requests$/.test(url.pathname),
            (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
          )
          await second.goto(`/?project=${id}`)
          const window = second.getByRole('dialog', { name: 'You need access' })
          await expect(window).toBeVisible()
          await settled(second)
          await window.getByRole('button', { name: 'Request access' }).tap()
          await window.getByRole('textbox').fill(words.reader)
          await window.getByRole('button', { name: 'Send request' }).tap()
          const line = window.locator('.failed-line-pair')
          await expectSaidHere(second, line, SERVICE_PROBLEM, 'Request access, the request not sent')
          const note = (await window.getByRole('textbox').boundingBox())!
          expect((await line.boundingBox())!.y).toBeGreaterThanOrEqual(note.y + note.height - 1)
          await second.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
          await settled(second)
          await shot(second, `request-access-${language}`)
          await visitor.close()
        } finally {
          server.close()
        }
      })
    })
  }
}
