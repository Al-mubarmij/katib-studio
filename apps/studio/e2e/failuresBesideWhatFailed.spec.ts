/**
 * A FAILED ACT SAYS WHY BESIDE THE CONTROL IT WAS MADE WITH, ON THE DESK (ADR 0237 C-4; ADR 0246,
 * the checks first). The notices audit of 2026-09-25 (`reference/notices-audit-2026-09-25.md`)
 * moved these failures out of the notice and onto the place the act was made, as the record's
 * step 6 has it (`reference/patterns/notices-that-pass.md`: GOV.UK's error message; Carbon, a
 * message about the task in hand belongs where the person is working). Each is made to fail
 * here and read where it now shows, never in a notice:
 *
 *  · the Cuts tray's Restore, under the Cut's row;
 *  · Version history's Restore this version, in the bar of the version on the page;
 *  · a finding's Ignore after the words moved on, in the finding's row;
 *  · the Library's search, in place of its results' count;
 *  · Names and terms' and Keywords' Rename in every document, under the row it was run from;
 *  · Send a page's Create link, under the form; a sent link's Delete and Copy link, under its row;
 *  · Share's calls: Send under the address field, a person's role and a waiting address's under
 *    their rows, a request's Approve under the request, General access under its section, Copy
 *    link under the dialog's buttons, the first share that moves the project to the account
 *    under the control pressed, and Accept ownership's answer under the offer;
 *  · the failures on the service's side, said with `FailedLine`'s pair of lines where the act was
 *    made: Sign in's Google, address and code, the Account window's name, new address,
 *    notification choice, export and deletion, Share's list of people, and a request for access;
 *  · Name current version's naming that the server refused, under the field.
 *
 * Runs in the desk's three engines at 1280×720, with a project in English and one in Arabic (the
 * chrome stays English, ADR 0183 D11). The failures are the browser's own storage refusing
 * (`failingStorage.ts`) and the server's own code answering with an error (`pagesStandIn.ts`,
 * `shareStandIn.ts`). The phone's checks are `phone-failures-beside-what-failed.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { refuseClipboard, refuseCutWrites, refuseDatabase, writeTwoDocumentProject } from './failingStorage'
import { PagesStandIn, SERVER as PAGES_SERVER } from './pagesStandIn'
import { projectSeed, SERVER, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary } from './library'

const DESK = { width: 1280, height: 720 }

const WORDS = {
  en: {
    body: 'The river rose at night.',
    filler: 'It was just the start of the flood.',
    short: 'It rose.',
    heading: 'The flood',
    named: 'Before the cut',
    query: 'river',
    two: {
      project: 'Two documents',
      titles: ['Episode one', 'Episode two'],
      headings: ['The city', 'The road'],
      bodies: ['Cordoba at dawn.', 'The road out of Cordoba.'],
      name: 'Cordoba',
      keyword: 'Rivers',
    },
    renamed: { name: 'Córdoba', keyword: 'Water' },
    reader: 'Sam',
    seed: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    names: { ana: 'Ana Silva', ben: 'Ben Okafor', vic: 'Vic Moreau' },
    locale: 'en-GB',
  },
  ar: {
    body: 'ارتفع النهر في الليل.',
    filler: 'دفعنا المبالغ المالية كلها في يوم واحد.',
    short: 'نعم.',
    heading: 'الفيضان',
    named: 'قبل الحذف',
    query: 'النهر',
    two: {
      project: 'وثيقتان',
      titles: ['الحلقة الأولى', 'الحلقة الثانية'],
      headings: ['المدينة', 'الطريق'],
      bodies: ['قرطبة عند الفجر.', 'الطريق إلى خارج قرطبة.'],
      name: 'قرطبة',
      keyword: 'الأنهار',
    },
    renamed: { name: 'قُرطُبة', keyword: 'الماء' },
    reader: 'مها',
    seed: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    names: { ana: 'آنا سيلفا', ben: 'بن أوكافور', vic: 'فيك مورو' },
    locale: 'ar-SA',
  },
} as const
type Language = keyof typeof WORDS

const SHOTS = `${process.env.C4_SHOTS ?? 'e2e-shots'}/C-4`

async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const SERVICE_PROBLEM = ['Sorry, there is a problem with the service', 'Try again later.']

/** The failure is said where it was made, and no notice says it too. `words` is one sentence, or
 *  the service problem's two lines. */
async function expectSaidHere(page: Page, line: Locator, words: string | string[]): Promise<void> {
  const first = typeof words === 'string' ? words : words[0]!
  if (typeof words === 'string') await expect(line).toHaveText(words)
  else await expect(line.locator('p')).toHaveText(words)
  await expect(line).toHaveAttribute('role', 'alert')
  await expect(line).toBeVisible()
  await expect(page.locator('.toast__text', { hasText: first })).toHaveCount(0)
  await expect(page.locator('.notice-banner__text', { hasText: first })).toHaveCount(0)
  // Inside the window, and nothing scrolls sideways.
  const box = (await line.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(DESK.width + 0.5)
  expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
}

async function chooseArabic(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Language' }).click()
  await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: 'Arabic', exact: true }).click()
}

/** A new project in the language, its first section's first paragraph written. */
async function writtenProject(page: Page, language: Language, text: string): Promise<void> {
  await newProject(page)
  if (language === 'ar') await chooseArabic(page)
  await page.locator('.ProseMirror .pc-section').first().locator('.pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(120)
  await page.keyboard.insertText(text)
  await expect(page.locator('.ProseMirror .pc-section').first()).toContainText(text)
}

/** File ▸ Version history ▸ `row`. */
async function versionMenu(page: Page, row: 'See version history' | 'Name current version…'): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menu', { name: 'Version history' }).getByRole('menuitem', { name: row }).click()
}

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  const named = language === 'en' ? 'an English project' : 'an Arabic project'

  test.describe(`a failure said beside what failed, desk, ${named}`, () => {
    test.use({ viewport: DESK, serviceWorkers: 'block' })

    test('the Cuts tray and Version history: a Restore that cannot be done says why under the Restore pressed', async ({ page }) => {
      await writtenProject(page, language, words.body)

      // The second section is given a title.
      const second = page.locator('.ProseMirror .pc-section').nth(1)
      await second.locator('.pc-heading-text').click()
      await page.waitForTimeout(120)
      await page.keyboard.press('End')
      await page.keyboard.insertText(` ${words.heading}`)
      const title = ((await second.locator('.pc-heading-text').textContent()) ?? '').trim()
      expect(title).toContain(words.heading)
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

      // The version the section is in, named.
      await versionMenu(page, 'Name current version…')
      const naming = page.getByRole('dialog', { name: 'Name current version' })
      await naming.getByRole('textbox', { name: 'Name current version' }).fill(words.named)
      await naming.getByRole('button', { name: 'Save', exact: true }).click()
      await expect(naming).toBeHidden()
      // It goes to Cuts.
      await second.locator('.pc-heading-line').hover()
      await page.getByRole('button', { name: `Remove ${title}` }).click()
      await expect(page.locator('.ProseMirror .pc-heading-text', { hasText: title })).toHaveCount(0)

      // Restore in the tray, with the tray unable to be written: the Cut stays, and says why.
      await treeRow(page, 'Cuts').click()
      const cut = page.locator('.ed-cuts-item').filter({ has: page.locator('.ed-cuts-title', { hasText: title }) })
      await expect(cut).toHaveCount(1)
      await refuseCutWrites(page, true)
      await cut.getByRole('button', { name: 'Restore', exact: true }).click()
      const stopped = cut.locator('[role="alert"]')
      await expectSaidHere(page, stopped, 'This Cut remains in the tray because its restore could not be verified.')
      // Under its own Restore.
      const restoreBox = (await cut.getByRole('button', { name: 'Restore', exact: true }).boundingBox())!
      expect((await stopped.boundingBox())!.y).toBeGreaterThanOrEqual(restoreBox.y + restoreBox.height - 1)
      await expect(page.locator('.ProseMirror .pc-heading-text', { hasText: title })).toHaveCount(0)
      await shot(page, `cuts-${language}`)

      // Version history: the version before the cut holds the section, so restoring it has to
      // take the Cut out of the tray, which cannot be written.
      await versionMenu(page, 'See version history')
      const history = page.locator('aside[aria-label="Version history"]')
      await history.locator('.ed-versions-item').filter({ has: page.locator('.vh-pick-name', { hasText: words.named }) }).locator('.vh-pick').click()
      const lens = page.locator('.vh-lens')
      await lens.getByRole('button', { name: 'Restore this version' }).click()
      await lens.getByRole('button', { name: 'Restore', exact: true }).click()
      const lensLine = lens.locator('.vh-lens-note[role="alert"]')
      await expectSaidHere(page, lensLine, 'Restore was stopped because conflicting Cuts could not be safely removed. The current document and Cuts were kept.')
      // In the bar of the version on the page, under its header.
      const header = (await lens.locator('.ed-version-compare-header').boundingBox())!
      expect((await lensLine.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height - 1)
      await expect(history).toBeVisible()
      await shot(page, `version-history-${language}`)

      // Writable again, the same Restore works and the line goes.
      await refuseCutWrites(page, false)
      await lens.getByRole('button', { name: 'Restore this version' }).click()
      await lens.getByRole('button', { name: 'Restore', exact: true }).click()
      await expect(history).toHaveCount(0)
      await expect(page.locator('.ProseMirror .pc-heading-text', { hasText: title })).toHaveCount(1)
    })

    test("Findings: an Ignore after the words moved on says so in the finding's row", async ({ page }) => {
      await writtenProject(page, language, words.filler)
      const findings = page.getByRole('tab', { name: 'Findings' })
      if ((await findings.count()) === 0) await page.getByRole('button', { name: 'Shelf' }).first().click()
      await findings.first().click()
      await page.getByRole('button', { name: /^Run$/ }).first().click()
      const row = page.locator('.ed-findings-list > li').filter({ hasText: language === 'en' ? 'just' : 'المبالغ المالية' }).first()
      await expect(row).toBeVisible()

      // The words move on from the finding: the sentence it was found in is written over,
      // shorter than where the finding stood.
      const para = page.locator('.ProseMirror .pc-section').first().locator('.pc-para').first()
      await para.click({ clickCount: 3 })
      await page.waitForTimeout(120)
      await page.keyboard.insertText(words.short)
      await expect(para).toHaveText(words.short)

      await row.getByRole('button', { name: 'Ignore this finding' }).click()
      await expectSaidHere(page, row.locator('[role="alert"]'), 'Those words have changed since the checks ran. Run them again to see where things stand.')
      await shot(page, `findings-${language}`)
    })

    test('the Library: a search that cannot read the documents says so in place of its results', async ({ page }) => {
      await writtenProject(page, language, words.body)
      await page.keyboard.press('Meta+s')
      await expect(page.locator('.ed-statusbar')).toContainText('Saved')
      await openLibrary(page)
      const field = page.getByRole('searchbox', { name: 'Search all your writing' })
      await expect(field).toBeVisible()
      await refuseDatabase(page, 'reads')
      await field.fill(words.query)
      const line = page.locator('.library-status[role="alert"]')
      await expectSaidHere(page, line, 'Sorry, your documents could not be searched.')
      // Under the search field, where the count would be.
      const fieldBox = (await field.boundingBox())!
      expect((await line.boundingBox())!.y).toBeGreaterThan(fieldBox.y)
      await shot(page, `search-${language}`)

      // Readable again, the same words find the document and the line goes.
      await refuseDatabase(page, null)
      await field.fill('')
      await field.fill(words.query)
      await expect(line).toHaveCount(0)
      await expect(page.locator('.library-status')).not.toHaveText('Sorry, your documents could not be searched.')
    })

    test('Names and terms and Keywords: a rename that could not be saved says so under the row it was run from', async ({ page }) => {
      await writeTwoDocumentProject(page, words.two)
      await page.locator('.project-card', { hasText: words.two.project }).locator('.project-open').click()
      await expect(page.locator('.ProseMirror').first()).toContainText(words.two.bodies[0])

      // Names and terms: the word added, then renamed with the other document unable to be saved.
      await treeRow(page, 'Names and terms').click()
      await page.getByRole('button', { name: 'Add a word' }).click()
      const field = page.getByRole('textbox', { name: 'Word or name' }).last()
      await field.fill(words.two.name)
      await field.blur()
      await field.fill(words.renamed.name)
      await refuseDatabase(page, 'writes')
      await page.getByRole('button', { name: `Rename in every document: ${words.renamed.name}` }).click()
      const failed = page.locator('.tm-result[role="alert"]')
      await expectSaidHere(page, failed, 'One document could not be saved with the new word.')
      // Above what did change: the open document, changed in place.
      const result = page.locator('.tm-result[role="status"]')
      await expect(result).toContainText('Changed in one document.')
      expect((await failed.boundingBox())!.y).toBeLessThan((await result.boundingBox())!.y)
      await shot(page, `terms-${language}`)
      await refuseDatabase(page, null)

      // Keywords: the same, under the keyword's own group.
      await treeRow(page, 'Keywords').click()
      const keyword = page.getByRole('textbox', { name: `Keyword: ${words.two.keyword}` })
      await expect(keyword).toBeVisible()
      await keyword.fill(words.renamed.keyword)
      await refuseDatabase(page, 'writes')
      await page.getByRole('button', { name: `Rename in every document: ${words.renamed.keyword}` }).click()
      const group = page.locator('.kb-group').filter({ has: page.locator('.kb-result') })
      await expectSaidHere(page, group.locator('.kb-result[role="alert"]'), 'One document could not be saved with the new keyword.')
      await shot(page, `keywords-${language}`)
      await refuseDatabase(page, null)
    })

    test('Send a page: Create link, Delete and Copy link that fail say so under the form and under the row', async ({ page, context, baseURL }) => {
      const server = new PagesStandIn(new URL(baseURL!).origin)
      await server.attach(context)
      await writtenProject(page, language, words.body)
      await page.getByRole('button', { name: /Hand off/ }).first().click()
      await page.locator('.pb-run__bar').getByRole('button', { name: 'Send a page…' }).click()
      const window = page.getByRole('dialog', { name: 'Send a page' })
      await expect(window).toBeVisible()

      // Create link, with the server answering an error: under the form, above Create link.
      await page.route(`${PAGES_SERVER}/api/pages`, (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()))
      await window.getByLabel('For').fill(words.reader)
      await window.getByRole('button', { name: 'Create link' }).click()
      const created = window.locator('form [role="alert"]')
      await expectSaidHere(page, created, 'The link could not be created. Try again.')
      const createBox = (await window.getByRole('button', { name: 'Create link' }).boundingBox())!
      expect((await created.boundingBox())!.y + (await created.boundingBox())!.height).toBeLessThanOrEqual(createBox.y + 1)
      await shot(page, `send-a-page-create-${language}`)
      await page.unroute(`${PAGES_SERVER}/api/pages`)
      await window.getByRole('button', { name: 'Create link' }).click()
      await expect(created).toHaveCount(0)
      const sent = window.getByRole('list').getByRole('listitem')
      await expect(sent).toHaveCount(1)

      // Delete, with the server keeping the link: under the link's row.
      await page.route(`${PAGES_SERVER}/api/pages/**`, (route) => (route.request().method() === 'DELETE' ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()))
      await sent.first().getByRole('button', { name: 'Delete', exact: true }).click()
      await sent.first().getByRole('button', { name: 'Delete link' }).click()
      await expectSaidHere(page, sent.first().locator('[role="alert"]'), 'The link could not be deleted. Try again.')
      await expect(sent).toHaveCount(1)
      await shot(page, `send-a-page-delete-${language}`)
      await page.unroute(`${PAGES_SERVER}/api/pages/**`)

      // Copy link, with the browser refusing the clipboard: under the row whose Copy link it was.
      await refuseClipboard(page)
      await sent.first().getByRole('button', { name: 'Copy link' }).click()
      await expectSaidHere(page, sent.first().locator('[role="alert"]'), 'The link could not be copied.')
    })
  })

  test.describe(`a failure said beside what failed in Share, desk, ${named}`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    const person = (key: keyof (typeof WORDS)['en']['names']): StandInPerson => {
      const found = server.person(key)
      server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(words.names[key], found.id)
      return { ...found, name: words.names[key] }
    }

    async function signedInDesk(browser: Browser, who: StandInPerson) {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: words.locale })
      server.signIn(context, who)
      await server.attach(context)
      return { context, page: await context.newPage() }
    }

    const dialogOf = (page: Page) => page.getByRole('dialog', { name: `Share “${words.seed.project}”` })

    test("the owner's calls: each failure under the control it was made with", async ({ browser }) => {
      const ana = person('ana')
      const ben = person('ben')
      const vic = person('vic')
      const id = await server.createProject(ana, projectSeed(words.seed))
      await server.share(id, ana, ben, 'editor')
      await server.share(id, ana, vic, 'commenter')
      await server.requestAccess(id, vic)
      const { context, page } = await signedInDesk(browser, ana)
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.seed.body)
      await page.locator('.share-button', { hasText: 'Share' }).click()
      const dialog = dialogOf(page)
      await expect(dialog).toBeVisible()
      const fail = (path: RegExp, method: string) =>
        page.route(
          (url) => url.origin === SERVER && path.test(url.pathname),
          (route) => (route.request().method() === method ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
        )

      // General access: under its section.
      await fail(/\/general-access$/, 'PUT')
      await dialog.getByLabel('General access').selectOption('link')
      const access = dialog.locator('.share-section').filter({ has: page.getByText('General access', { exact: true }) })
      await expectSaidHere(page, access.locator('[role="alert"]'), 'General access could not be changed. Try again.')
      await shot(page, `share-access-${language}`)
      await page.unrouteAll()

      // A person's role: under that person's row.
      await fail(/\/people\/[^/]+$/, 'PUT')
      await dialog.getByRole('combobox', { name: `Role for ${ben.name}` }).selectOption('commenter')
      const benRow = dialog.locator('li').filter({ has: page.getByRole('combobox', { name: `Role for ${ben.name}` }) })
      await expectSaidHere(page, benRow.locator('[role="alert"]'), 'The role could not be changed. Try again.')
      await expect(access.locator('[role="alert"]')).toHaveCount(0)
      await shot(page, `share-role-${language}`)
      await page.unrouteAll()

      // A request's Approve: under the request.
      await fail(/\/requests\/[^/]+\/approve$/, 'POST')
      await dialog.getByRole('button', { name: 'Review' }).click()
      const requests = dialog.getByRole('region', { name: 'Pending access requests' })
      await requests.getByRole('button', { name: 'Approve' }).click()
      const request = requests.locator('li').filter({ has: page.getByRole('button', { name: 'Approve' }) })
      await expectSaidHere(page, request.locator('[role="alert"]'), 'The request could not be answered. Try again.')
      await shot(page, `share-request-${language}`)
      await page.unrouteAll()

      // Send: under the address field, above Send.
      await fail(/\/people$/, 'POST')
      const address = dialog.getByLabel('Add people by email')
      await address.fill('cy@example.com')
      await dialog.getByRole('button', { name: 'Send', exact: true }).click()
      const sendLine = dialog.locator('form [role="alert"]')
      await expectSaidHere(page, sendLine, 'The people could not be added. Try again.')
      const sendBox = (await dialog.getByRole('button', { name: 'Send', exact: true }).boundingBox())!
      expect((await sendLine.boundingBox())!.y).toBeLessThan(sendBox.y)
      await shot(page, `share-send-${language}`)
      await page.unrouteAll()
      await dialog.getByRole('button', { name: 'Send', exact: true }).click()
      await expect(sendLine).toHaveCount(0)

      // A waiting address's role: under its row.
      const waiting = dialog.getByRole('combobox', { name: 'Role for cy@example.com' })
      await expect(waiting).toBeVisible()
      await fail(/\/pending\/[^/]+$/, 'PUT')
      await waiting.selectOption('viewer')
      const waitingRow = dialog.locator('li').filter({ has: page.getByRole('combobox', { name: 'Role for cy@example.com' }) })
      await expectSaidHere(page, waitingRow.locator('[role="alert"]'), 'The role could not be changed. Try again.')
      await page.unrouteAll()

      // Copy link, with the browser refusing the clipboard: under the dialog's buttons.
      await refuseClipboard(page)
      await dialog.getByRole('button', { name: 'Copy link' }).click()
      const copied = dialog.locator('.share-footer + [role="alert"]')
      await expectSaidHere(page, copied, 'The link could not be copied.')
      await shot(page, `share-copy-${language}`)
      await context.close()
    })

    test('the person a transfer waits for: an answer that cannot be sent says so under the offer', async ({ browser }) => {
      const ana = person('ana')
      const ben = person('ben')
      const id = await server.createProject(ana, projectSeed(words.seed))
      await server.share(id, ana, ben, 'editor')
      await server.offerOwnership(id, ana, ben)
      const { context, page } = await signedInDesk(browser, ben)
      await page.route(
        (url) => url.origin === SERVER && /\/transfer\/accept$/.test(url.pathname),
        (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
      )
      await page.goto(`/?project=${id}`)
      const dialog = dialogOf(page)
      await dialog.getByRole('button', { name: 'Accept ownership?' }).click()
      await dialog.getByRole('button', { name: 'Accept', exact: true }).click()
      const offer = dialog.locator('[role="alert"]')
      await expectSaidHere(page, offer, 'Your answer could not be sent. Try again.')
      const decline = (await dialog.getByRole('button', { name: 'Decline' }).boundingBox())!
      expect((await offer.boundingBox())!.y).toBeGreaterThanOrEqual(decline.y + decline.height - 1)
      await shot(page, `share-offer-${language}`)
      await context.close()
    })

    test("the first share of a writer's own project: a move that fails says so under the control pressed", async ({ browser }) => {
      const ana = person('ana')
      const { context, page } = await signedInDesk(browser, ana)
      await page.route(
        (url) => url.origin === SERVER && url.pathname === '/api/projects',
        (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
      )
      await writtenProject(page, language, words.body)
      await page.locator('.share-button', { hasText: 'Share' }).click()
      const dialog = page.getByRole('dialog', { name: /^Share / })
      await expect(dialog).toBeVisible()
      await dialog.getByRole('button', { name: 'Copy link' }).click()
      await expectSaidHere(page, dialog.locator('.share-footer + [role="alert"]'), 'The project could not be shared. Try again.')
      await shot(page, `share-move-${language}`)
      await context.close()
    })

    test("a list of people the server could not give says so in the list's place, in the service's two lines", async ({ browser }) => {
      const ana = person('ana')
      const id = await server.createProject(ana, projectSeed(words.seed))
      const { context, page } = await signedInDesk(browser, ana)
      await page.route(
        (url) => url.origin === SERVER && /\/people$/.test(url.pathname),
        (route) => (route.request().method() === 'GET' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
      )
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.seed.body)
      await page.locator('.share-button', { hasText: 'Share' }).click()
      const dialog = dialogOf(page)
      await expect(dialog).toBeVisible()
      const section = dialog.locator('.share-section').filter({ has: page.getByRole('heading', { name: 'People with access' }) })
      const line = section.locator('.failed-line-pair')
      await expectSaidHere(page, line, SERVICE_PROBLEM)
      await expect(line).toHaveClass(/is-error/)
      await expect(section.locator('.share-list')).toHaveCount(0)
      await shot(page, `share-people-${language}`)
      await context.close()
    })

    test('Name current version: a name the server refused says so under the field and keeps the window', async ({ browser }) => {
      const ana = person('ana')
      const id = await server.createProject(ana, projectSeed(words.seed))
      const { context, page } = await signedInDesk(browser, ana)
      await page.route(
        (url) => url.origin === SERVER && /\/versions\/current\/name$/.test(url.pathname),
        (route) => (route.request().method() === 'PUT' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
      )
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.ProseMirror').first()).toContainText(words.seed.body)
      await versionMenu(page, 'Name current version…')
      const window = page.getByRole('dialog', { name: 'Name current version' })
      const field = window.getByRole('textbox', { name: 'Name current version' })
      await field.fill(words.named)
      await window.getByRole('button', { name: 'Save', exact: true }).click()
      const line = window.locator('[role="alert"]')
      await expectSaidHere(page, line, 'The version could not be named. Try again.')
      await expect(line).toHaveClass(/w-note--loud/)
      await expect(field).toHaveAttribute('aria-describedby', (await line.getAttribute('id'))!)
      expect((await line.boundingBox())!.y).toBeGreaterThanOrEqual((await field.boundingBox())!.y + (await field.boundingBox())!.height - 1)
      await expect(window).toBeVisible()
      await shot(page, `name-version-${language}`)
      // Typing again takes the line away.
      await field.fill(`${words.named} 2`)
      await expect(line).toHaveCount(0)
      await context.close()
    })

    test('Request access: a request the server could not take says so under the note, in the service\'s two lines', async ({ browser }) => {
      const ana = person('ana')
      const ben = person('ben')
      const id = await server.createProject(ana, projectSeed(words.seed))
      const { context, page } = await signedInDesk(browser, ben)
      await page.route(
        (url) => url.origin === SERVER && /\/requests$/.test(url.pathname),
        (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
      )
      await page.goto(`/?project=${id}`)
      const window = page.getByRole('dialog', { name: 'You need access' })
      await expect(window).toBeVisible()
      await window.getByRole('button', { name: 'Request access' }).click()
      const note = window.getByRole('textbox')
      await note.fill(words.reader)
      await window.getByRole('button', { name: 'Send request' }).click()
      const line = window.locator('.failed-line-pair')
      await expectSaidHere(page, line, SERVICE_PROBLEM)
      await expect(note).toHaveAttribute('aria-describedby', (await line.getAttribute('id'))!)
      const noteBox = (await note.boundingBox())!
      const send = (await window.getByRole('button', { name: 'Send request' }).boundingBox())!
      const lineBox = (await line.boundingBox())!
      expect(lineBox.y).toBeGreaterThanOrEqual(noteBox.y + noteBox.height - 1)
      expect(lineBox.y + lineBox.height).toBeLessThanOrEqual(send.y + 1)
      await shot(page, `request-access-${language}`)
      await context.close()
    })
  })

  test.describe(`a failure on the service's side said beside what failed, desk, ${named}`, () => {
    test.use({ viewport: DESK, serviceWorkers: 'block' })
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    const refuse = (page: Page, path: RegExp, method: string) =>
      page.route(
        (url) => url.origin === SERVER && path.test(url.pathname),
        (route) => (route.request().method() === method ? route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : route.fallback()),
      )

    /** The line the control names as its description: the one place it is said. */
    const describedBy = async (control: Locator): Promise<Locator> => {
      await expect(control).toHaveAttribute('aria-describedby', /.+/)
      const id = await control.getAttribute('aria-describedby')
      return control.page().locator(`[id="${id}"]`)
    }

    test("Sign in: Google, the address and the code that the service could not take say so under each", async ({ browser }) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: words.locale })
      await server.attach(context)
      const page = await context.newPage()
      await page.route(`${SERVER}/api/switch`, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ signIn: 'open', google: true }) }))
      await refuse(page, /\/api\/auth\/sign-in\/social$/, 'POST')
      await refuse(page, /\/api\/auth\/email-otp\/send-verification-otp$/, 'POST')
      await openLibrary(page)
      await page.getByRole('button', { name: 'Sign in', exact: true }).click()
      const window = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
      await expect(window).toBeVisible()

      // Google: under its button.
      const google = window.getByRole('button', { name: 'Continue with Google' })
      await google.click()
      const googleLine = await describedBy(google)
      await expectSaidHere(page, googleLine, SERVICE_PROBLEM)
      await expect(googleLine).toHaveClass(/failed-line-pair/)
      const googleBox = (await google.boundingBox())!
      expect((await googleLine.boundingBox())!.y).toBeGreaterThanOrEqual(googleBox.y + googleBox.height - 1)
      await shot(page, `sign-in-google-${language}`)

      // The address: under its field.
      const email = window.getByLabel('Email address')
      await email.fill('ana@example.com')
      await window.getByRole('button', { name: 'Continue', exact: true }).click()
      const emailLine = await describedBy(email)
      await expectSaidHere(page, emailLine, SERVICE_PROBLEM)
      const emailBox = (await email.boundingBox())!
      expect((await emailLine.boundingBox())!.y).toBeGreaterThanOrEqual(emailBox.y + emailBox.height - 1)
      await shot(page, `sign-in-address-${language}`)

      // The code: under its field.
      await page.unrouteAll()
      await refuse(page, /\/api\/auth\/sign-in\/email-otp$/, 'POST')
      await window.getByRole('button', { name: 'Continue', exact: true }).click()
      const code = window.getByLabel('Enter the code')
      await expect(code).toBeVisible()
      await code.fill('424242')
      await window.getByRole('button', { name: 'Continue', exact: true }).click()
      const codeLine = await describedBy(code)
      await expectSaidHere(page, codeLine, SERVICE_PROBLEM)
      await expect(codeLine).toHaveClass(/is-error/)
      await shot(page, `sign-in-code-${language}`)
      await context.close()
    })

    test('the Account window: a name, a new address, a notification choice, an export and a deletion the service could not take say so under each', async ({ browser }) => {
      const ana = server.person('ana')
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: words.locale })
      server.signIn(context, ana)
      await server.attach(context)
      const page = await context.newPage()
      await openLibrary(page)
      await page.getByRole('button', { name: 'Open user menu' }).click()
      await page.getByRole('menuitem', { name: 'Manage account' }).click()
      const account = page.getByRole('dialog', { name: 'Account' })
      await expect(account).toBeVisible()
      const below = async (line: Locator, control: Locator) => {
        const box = (await control.boundingBox())!
        expect((await line.boundingBox())!.y).toBeGreaterThanOrEqual(box.y + box.height - 1)
      }

      // Profile: Save, under the name field.
      await refuse(page, /\/api\/auth\/update-user$/, 'POST')
      await account.getByRole('button', { name: 'Update profile' }).click()
      const name = account.getByLabel('Full name')
      await name.fill(words.reader)
      await account.getByRole('button', { name: 'Save', exact: true }).click()
      const nameLine = await describedBy(name)
      await expectSaidHere(page, nameLine, SERVICE_PROBLEM)
      await below(nameLine, name)
      await shot(page, `account-name-${language}`)
      await account.getByRole('button', { name: 'Cancel' }).click()

      // A new address: Continue, under the address field.
      await refuse(page, /\/api\/auth\/email-otp\/request-email-change$/, 'POST')
      await account.getByRole('button', { name: 'Change email address' }).click()
      const address = account.getByLabel('Email address')
      await address.fill('new@example.com')
      await account.getByRole('button', { name: 'Continue', exact: true }).click()
      const addressLine = await describedBy(address)
      await expectSaidHere(page, addressLine, SERVICE_PROBLEM)
      await below(addressLine, address)
      await shot(page, `account-address-${language}`)

      // A notification choice: under the choices.
      await refuse(page, /\/api\/account\/notifications$/, 'PUT')
      const choices = account.getByRole('radiogroup', { name: 'Comments' })
      // A click and not `check()`, which asks for the choice to hold: refused, it goes back at once,
      // sometimes before `check()` has looked.
      const none = choices.getByRole('radio', { name: /None/ })
      await none.click()
      const choicesLine = await describedBy(choices)
      await expectSaidHere(page, choicesLine, SERVICE_PROBLEM)
      await expect(none).not.toBeChecked()
      await below(choicesLine, choices)
      await shot(page, `account-notifications-${language}`)

      // The export: under Start export.
      await refuse(page, /\/api\/account\/export$/, 'GET')
      const start = account.getByRole('button', { name: 'Start export' })
      await start.click()
      const exportLine = await describedBy(start)
      await expectSaidHere(page, exportLine, SERVICE_PROBLEM)
      await below(exportLine, start)
      await shot(page, `account-export-${language}`)

      // The deletion: under its confirmation field.
      await refuse(page, /\/api\/auth\/delete-user$/, 'POST')
      await account.getByRole('button', { name: 'Delete account' }).click()
      const confirmation = account.getByLabel('Confirmation')
      await confirmation.fill('Delete account')
      await account.getByRole('button', { name: 'Delete account' }).click()
      const deleteLine = await describedBy(confirmation)
      await expectSaidHere(page, deleteLine, SERVICE_PROBLEM)
      await below(deleteLine, confirmation)
      await shot(page, `account-delete-${language}`)
      await context.close()
    })
  })
}
