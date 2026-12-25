/**
 * A PHRASE PLANTED ON PURPOSE, ON A PHONE (VD-16, ADR 0257; ADR 0247). The record is
 * `reference/patterns/a-phrase-planted-on-purpose.md`; the desk's checks are `motifs.spec.ts`; the
 * project is `motifsSeed.ts`.
 *
 *  · the "+" over the keyboard marks the selected words; Show uses opens the motif's page in
 *    Properties, with every use, its time and how long after the last it comes, each a full target and
 *    nothing scrolling sideways; a use goes to its words;
 *  · a rule is kept, and Review writing lists the use that breaks it; Ignore sets it aside; Echo
 *    leaves the motif; Rhythm has no Motifs lane;
 *  · Remove, and one Undo;
 *  · a viewer reads the page, its acts greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { MOTIF, secondsOf, writeMotifProject, type MotifLanguage } from './motifsSeed'
import { selectedWords } from './namesPageSeed'
import { withKeyboard } from './onScreenKeyboard'
import { openDocumentMore, tapWords, writing } from './phoneDocument'
import { PHONE_SIZES, currentDocumentRow, expectNoSidewaysScroll, expectTargets, isMacDevice, openProjectByTouch, selectWordsIn } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.VD16_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const properties = (page: Page) => page.locator('.phone-properties')
const reviewSheet = (page: Page) => page.locator('.phone-review')
const findingBar = (page: Page) => page.locator('.phone-finding-bar')
const line = (scope: Locator, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })
const uses = (page: Page) => line(properties(page), /^~\d/)
const putAway = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
const NOW = '2026-12-20T09:00:00.000Z'

async function start(page: Page, language: MotifLanguage, extra?: object): Promise<void> {
  await withKeyboard(page)
  await writeMotifProject(page, language, extra)
  await openProjectByTouch(page, MOTIF[language].project)
  await expect(writing(page)).toContainText(MOTIF[language].second)
}
async function openFrom(page: Page, item: string, sheet: Locator): Promise<void> {
  await putAway(page)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: item, exact: true }).tap()
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(400)
}

for (const size of PHONE_SIZES) {
  for (const language of ['en', 'ar'] as const) {
    const words = MOTIF[language]
    const planted = { motifs: [{ id: 'm1', phrase: words.phrase, restSeconds: 20, createdAt: NOW }] }

    test.describe(`a phrase planted on purpose at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      // The update notice stands in the one place a notice has, over the act's own "Show uses".
      test.use({ viewport: size, serviceWorkers: 'block' })

      test('the "+" marks the words; the page lists the uses, keeps a rule and goes to a use; Remove, and one Undo', async ({ page }) => {
        await start(page, language)
        await page.locator('.ProseMirror').first().focus()
        const insert = page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' })
        await expect(insert).toBeVisible()
        await selectWordsIn(page, '.ProseMirror', words.phrase)
        await insert.tap()
        await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Mark as motif' }).tap()
        await expect(page.getByText('Marked as a motif, with 3 uses.')).toBeVisible()
        // The keyboard is put away first: here it falls between a press's own mousedown and mouseup,
        // and takes the notice down with it, where a device sends the two as one.
        await putAway(page)
        await page.waitForTimeout(500)
        await page.getByRole('button', { name: 'Show uses' }).tap()
        const sheet = properties(page)
        await expect(uses(page)).toHaveCount(3)
        await expect(sheet).toContainText('3 uses')
        const said = await uses(page).allTextContents()
        const at = said.map((text) => secondsOf(text))
        const later = /(\d+:\d\d) later/.exec(said[1]!)![1]!
        expect(secondsOf(later)).toBe(at[1]! - at[0]!)
        expect(at[2]).toBeGreaterThan(at[1]! + 25)
        // A rule's target is its whole row, which is the field's label, as the runtime target's is.
        for (const each of [...(await uses(page).all()), line(sheet, /^Remove$/)]) await expectTargets(each)
        for (const each of await sheet.locator('label.phone-item__main').all()) expect((await each.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
        await expectNoSidewaysScroll(page, 'the page of a motif')
        await shot(page, `${language}-page`)
        const least = sheet.getByRole('textbox', { name: 'At least' })
        await least.fill('90')
        await page.keyboard.press('Enter')
        await expect(least).toHaveValue('1:30')

        await sheet.getByRole('button', { name: 'Back to Inspector' }).tap()
        const row = line(sheet, `“${words.phrase}”`)
        await row.scrollIntoViewIfNeeded()
        await expect(row).toContainText('3 uses')
        await shot(page, `${language}-group`)
        await row.getByRole('button').tap()
        await uses(page).nth(1).getByRole('button').tap()
        await expect(sheet).toHaveCount(0)
        await expect.poll(async () => (await selectedWords(page)).words).toBe(words.second)

        await openFrom(page, 'Properties', sheet)
        await line(sheet, `“${words.phrase}”`).getByRole('button').tap()
        await line(sheet, /^Remove$/).getByRole('button').tap()
        await expect(line(sheet, `“${words.phrase}”`)).toHaveCount(0)
        await sheet.getByRole('button', { name: 'Hide properties' }).tap()
        await tapWords(page.locator('.ProseMirror .pc-para').first())
        await page.keyboard.press((await isMacDevice(page)) ? 'Meta+z' : 'Control+z')
        await openFrom(page, 'Properties', sheet)
        await expect(line(sheet, `“${words.phrase}”`)).toContainText('3 uses')
      })

      test('Review writing lists the use that breaks a rule, Ignore sets it aside, and Rhythm has no Motifs', async ({ page }) => {
        await start(page, language, planted)
        await openFrom(page, 'Review writing', reviewSheet(page))
        await line(reviewSheet(page), /^Motifs/).tap()
        await line(reviewSheet(page), words.sections[0]).first().tap()
        await expect(findingBar(page)).toContainText('Your rule is at least 0:20 apart.')
        await expect(findingBar(page)).toContainText(words.second)
        await expectTargets(findingBar(page))
        await expectNoSidewaysScroll(page, 'a finding at the page’s foot')
        await shot(page, `${language}-finding`)
        await findingBar(page).getByRole('button', { name: 'Ignore this finding' }).tap()
        await expect(findingBar(page).filter({ hasText: 'Your rule is' })).toHaveCount(0)
        const close = findingBar(page).getByRole('button', { name: 'Close' })
        if (await close.isVisible()) await close.tap()
        await openFrom(page, 'Review writing', reviewSheet(page))
        // The motifs' page has nothing on it now, so the sheet opens on the list of findings.
        await expect(reviewSheet(page).locator('.phone-item').filter({ hasText: 'Your rule is' })).toHaveCount(0)
        await expect(reviewSheet(page).getByRole('button', { name: 'Back to Findings' })).toHaveCount(0)
        await expect(line(reviewSheet(page), /^Echo/)).toHaveCount(1)
        await expect(line(reviewSheet(page), /^Motifs/)).toHaveCount(0)
        await reviewSheet(page).getByRole('tab', { name: 'Rhythm' }).tap()
        await expect(reviewSheet(page).getByRole('heading', { name: 'Promises' })).toBeAttached()
        await expect(reviewSheet(page).getByRole('heading', { name: 'Motifs' })).toHaveCount(0)
      })

      test('a viewer reads the motif’s page, its acts greyed', async ({ browser, baseURL }) => {
        const server = new ShareStandIn(baseURL)
        const owner = server.person('maya')
        const viewer = server.person('omar')
        const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.sections[0], body: words.bodies.join('\n\n') }, { project: 'project-vd16p', document: 'doc-vd16p' }, planted))
        await server.share(id, owner, viewer, 'viewer')
        const context = await browser.newContext({ ...test.info().project.use, viewport: size, ...STAND_IN_BROWSER })
        server.signIn(context, viewer)
        await server.attach(context)
        const watching = await context.newPage()
        await watching.goto(`/?project=${id}`)
        await currentDocumentRow(watching).tap()
        await expect(writing(watching)).toContainText(words.second)
        await openFrom(watching, 'Properties', properties(watching))
        await line(properties(watching), `“${words.phrase}”`).getByRole('button').tap()
        await expect(uses(watching)).toHaveCount(3)
        await expect(properties(watching).getByRole('textbox', { name: 'At least' })).toHaveValue('0:20')
        await expectGreyed(properties(watching).getByRole('textbox'))
        await expectGreyed(line(properties(watching), /^Remove$/).getByRole('button'))
        await shot(watching, `${language}-viewer`)
        server.close()
        await context.close()
      })
    })
  }
}
