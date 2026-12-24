/**
 * WHAT EACH LINE RESTS ON, ON A PHONE (VD-15, ADR 0257; ADR 0247). The record is
 * `reference/patterns/a-claim-that-needs-its-source.md`; the desk's checks are
 * `sourceNeeds.spec.ts`; the project is `sourceNeedsSeed.ts`.
 *
 *  · the "+" over the keyboard marks the selected words; Add a reason opens the mark's page in
 *    Properties, each act a full target, nothing scrolling sideways; Remove takes it off, and one
 *    Undo brings it back;
 *  · a source linked from the mark's page takes it off;
 *  · a material's kind is on its Sources sheet, and Properties says what the selected words rest on;
 *  · Review writing lists the mark, with no Ignore; the Outline's row says how many;
 *  · a viewer reads the mark's page, its acts greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { withKeyboard } from './onScreenKeyboard'
import { openDocumentMore, tapWords, writing } from './phoneDocument'
import { PHONE_SIZES, currentDocumentRow, expectNoSidewaysScroll, expectRows, expectTargets, isMacDevice, openProjectByTouch, selectWordsIn } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { CLAIMS, claimsDocument, markAfterWords, pageText, paragraphs, today, writeClaimsProject, type ClaimsLanguage, type ClaimsOptions } from './sourceNeedsSeed'

const SHOTS = process.env.VD15_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const mark = (page: Page) => page.locator('.ProseMirror .ed-needs-source')
const marked = (page: Page) => page.locator('.ProseMirror .pc-needs-source')
const properties = (page: Page) => page.locator('.phone-properties')
const review = (page: Page) => page.locator('.phone-review')
const findingBar = (page: Page) => page.locator('.phone-finding-bar')
const line = (scope: Locator, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })
const putAway = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())

async function start(page: Page, language: ClaimsLanguage, options?: ClaimsOptions): Promise<void> {
  await withKeyboard(page)
  await writeClaimsProject(page, language, options)
  await openProjectByTouch(page, CLAIMS[language].project)
  await expect(writing(page)).toContainText(CLAIMS[language].claim)
}
/** Words marked from the "+" over the keyboard. */
async function markWords(page: Page, words: string): Promise<void> {
  await page.locator('.ProseMirror').first().focus()
  const insert = page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' })
  await expect(insert).toBeVisible()
  await selectWordsIn(page, '.ProseMirror', words)
  await insert.tap()
  await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Needs a source' }).tap()
  await expect(mark(page)).toHaveCount(1)
}
async function openFrom(page: Page, item: string, sheet: Locator): Promise<void> {
  await putAway(page)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: item, exact: true }).tap()
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(400)
}
async function undo(page: Page): Promise<void> {
  await tapWords(page.locator('.ProseMirror .pc-para').first())
  await page.keyboard.press((await isMacDevice(page)) ? 'Meta+z' : 'Control+z')
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = CLAIMS[language]

    test.describe(`what each line rests on at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      // The update notice stands in the one place a notice has, over the act's own "Add a reason".
      test.use({ viewport: size, serviceWorkers: 'block' })

      test('the "+" marks the words; its page has the reason and the acts; Remove, and one Undo', async ({ page }) => {
        await start(page, language)
        await markWords(page, words.claim)
        await expect(marked(page)).toHaveText(words.claim)
        expect(await pageText(page)).toEqual(paragraphs(language))
        // The keyboard is put away first: here it falls between a press's own mousedown and mouseup,
        // and takes the notice down with it, where a device sends the two as one.
        await putAway(page)
        await page.waitForTimeout(500)
        await page.getByRole('button', { name: 'Add a reason' }).tap()
        const sheet = properties(page)
        const reason = sheet.getByRole('textbox', { name: 'Reason' })
        await expect(reason).toBeFocused()
        await reason.fill(words.reason)
        await shot(page, `${language}-reason`)
        await page.keyboard.press('Enter')
        await expect(sheet).toContainText(today())
        await expect(sheet).toContainText(words.claim)
        await expectTargets(sheet)
        await expectNoSidewaysScroll(page, 'the page of a mark')
        await shot(page, `${language}-page`)
        await sheet.getByRole('button', { name: 'Back to Inspector' }).tap()
        await expect(line(sheet, 'Needs a source')).toContainText(words.reason)
        await line(sheet, 'Needs a source').scrollIntoViewIfNeeded()
        await shot(page, `${language}-sources`)
        await sheet.getByRole('button', { name: 'Hide properties' }).tap()
        await expect(sheet).toHaveCount(0)
        await putAway(page)
        const place = await markAfterWords(page, language)
        expect(place.gap).toBeGreaterThanOrEqual(0)
        expect(place.gap).toBeLessThan(12)
        await expectNoSidewaysScroll(page, 'the marked words')
        await shot(page, `${language}-mark`)

        await mark(page).tap()
        await expect(sheet.getByRole('textbox', { name: 'Reason' })).toHaveValue(words.reason)
        await line(sheet, /^Remove$/).getByRole('button').tap()
        await expect(mark(page)).toHaveCount(0)
        await sheet.getByRole('button', { name: 'Hide properties' }).tap()
        await undo(page)
        await expect(mark(page)).toHaveCount(1)
      })

      test('a source linked from its page takes it off', async ({ page }) => {
        await start(page, language, { links: false })
        await markWords(page, words.claim)
        await putAway(page)
        await mark(page).tap()
        await line(properties(page), 'Link source passage').getByRole('button').tap()
        const link = page.getByRole('button', { name: 'Link selection' })
        await expect(link).toBeVisible()
        await selectWordsIn(page, '.mr-page', words.linked)
        await link.tap()
        await expect(mark(page)).toHaveCount(0)
      })

      test('a kind on the material’s Sources sheet, and what the selected words rest on', async ({ page }) => {
        await start(page, language, { kinds: false })
        await page.getByRole('button', { name: /^Back to/ }).first().tap()
        await page.locator('.phone-project-screen .phone-item').filter({ hasText: 'Materials' }).locator('.phone-item__main').tap()
        await page.locator('.phone-item__main').filter({ hasText: words.materials.report }).tap()
        await page.getByRole('button', { name: 'Sources and passages' }).tap()
        const sheet = page.getByRole('dialog', { name: 'Sources and passages' })
        await expect(line(sheet, 'Kind')).toContainText('No kind')
        await expectTargets(sheet)
        await shot(page, `${language}-material`)
        await line(sheet, 'Kind').getByRole('button').tap()
        const kinds = page.getByRole('dialog', { name: 'Kind' })
        await expectRows(kinds.locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'the kinds')
        await shot(page, `${language}-kinds`)
        await kinds.getByText('Report', { exact: true }).tap()
        await expect(line(sheet, 'Kind')).toContainText('Report')
        await page.getByRole('button', { name: 'Close' }).first().tap()
        await page.getByRole('button', { name: 'Back to Materials' }).tap()
        await page.getByRole('button', { name: /^Back to “/ }).tap()
        await currentDocumentRow(page).tap()
        await page.locator('.ProseMirror').first().focus()
        await selectWordsIn(page, '.ProseMirror', words.linked)
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        const rests = line(properties(page), /^Rests on/)
        await expect(rests).toContainText('Rests on a report and')
        await expect(rests).toContainText(words.materials.interview)
        await rests.scrollIntoViewIfNeeded()
        await expectNoSidewaysScroll(page, 'what the words rest on')
        await shot(page, `${language}-rests-on`)
      })

      test('Review writing lists the mark, with no Ignore, and the Outline says how many', async ({ page }) => {
        await start(page, language)
        await markWords(page, words.claim)
        await openFrom(page, 'Review writing', review(page))
        await line(review(page), /^Needs a source/).tap()
        await line(review(page), words.section).first().tap()
        await expect(findingBar(page)).toContainText(today())
        await expect(findingBar(page)).toContainText(words.claim)
        await expect(findingBar(page).getByRole('button', { name: /Ignore/ })).toHaveCount(0)
        await expectTargets(findingBar(page))
        await expectNoSidewaysScroll(page, 'a mark at the page’s foot')
        await shot(page, `${language}-finding`)
        await findingBar(page).getByRole('button', { name: 'Close' }).tap()
        await page.getByRole('button', { name: 'Outline' }).tap()
        await expect(page.getByRole('dialog', { name: 'Outline' })).toContainText('1 needs a source')
        await shot(page, `${language}-outline`)
      })

      test('a viewer reads the mark’s page, its acts greyed', async ({ browser, baseURL }) => {
        const server = new ShareStandIn(baseURL)
        const owner = server.person('maya')
        const viewer = server.person('omar')
        const parts = claimsDocument(language, 's1')
        const { body } = parts.sections[0]!
        const at = body.indexOf(words.claim)
        const need = { id: 'n1', start: at, end: at + words.claim.length, quote: words.claim, prefix: body.slice(Math.max(0, at - 32), at), suffix: body.slice(at + words.claim.length, at + words.claim.length + 32), state: 'attached', on: '2026-12-20', reason: words.reason }
        const sections = [{ ...parts.sections[0]!, 'need:n1': need }]
        const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body }, { project: 'project-vd15p', document: 'doc-vd15p' }, { ...parts, sections } as never))
        await server.share(id, owner, viewer, 'viewer')
        const context = await browser.newContext({ ...test.info().project.use, viewport: size, ...STAND_IN_BROWSER })
        server.signIn(context, viewer)
        await server.attach(context)
        const watching = await context.newPage()
        await watching.goto(`/?project=${id}`)
        await currentDocumentRow(watching).tap()
        await expect(marked(watching)).toHaveText(words.claim)
        await mark(watching).tap()
        const sheet = properties(watching)
        await expect(sheet.getByRole('textbox')).toHaveValue(words.reason)
        await expect(line(sheet, 'Go to passage')).toBeVisible()
        for (const act of ['Remove', 'Link source passage']) await expectGreyed(line(sheet, act).getByRole('button'))
        await expectGreyed(sheet.getByRole('textbox'))
        await shot(watching, `${language}-viewer`)
        server.close()
        await context.close()
      })
    })
  }
}
