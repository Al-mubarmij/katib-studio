/**
 * WORDS TO CHECK ON A PHONE (VD-17, ADR 0257; ADR 0247). The record is
 * `reference/patterns/words-to-check.md`; the desk's checks are `wordsToCheck.spec.ts`; the projects
 * are `wordsToCheckSeed.ts`'s.
 *
 *  · in Properties ▸ Craft ▸ Method ▸ Constraints a word is put on the list, with why;
 *  · Review writing lists each place, and the page's foot says the reason, with Ignore and no swap;
 *  · Copy rules from another project is a sheet: the project a row, each rule a row to tick;
 *  · one Undo takes the copy back; a viewer's controls are greyed.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { openDocumentMore, tapWords, writing } from './phoneDocument'
import { PHONE_SIZES, currentDocumentRow, expectNoSidewaysScroll, expectTargets, isMacDevice, openProjectByTouch } from './phoneHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { bodyOf, CHECK, LANGUAGES, rulesOf, writeCheckProjects, type CheckLanguage, type CheckOptions } from './wordsToCheckSeed'

const SHOTS = process.env.VD17_SHOTS
const NAME = 'Words to check'

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const properties = (page: Page) => page.locator('.phone-properties')
const reviewing = (page: Page) => page.locator('.phone-review')
const findingBar = (page: Page) => page.locator('.phone-finding-bar')
const line = (scope: Locator, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })
const kind = (page: Page, name: string) => properties(page).locator('.ed-craft-constraint').filter({ has: page.locator('.ed-craft-constraint-name', { hasText: new RegExp(`^${name}$`) }) })
const rules = (page: Page, name: string = NAME) => kind(page, name).locator('fieldset')
const copy = (page: Page) => properties(page).getByRole('button', { name: 'Copy rules from another project…' })
const copySheet = (page: Page) => page.getByRole('dialog', { name: 'Copy rules', exact: true })
const putAway = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
async function openFrom(page: Page, item: string, sheet: Locator): Promise<void> {
  await putAway(page)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: item, exact: true }).tap()
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(400)
}
async function openRack(page: Page): Promise<void> {
  await openFrom(page, 'Properties', properties(page))
  await properties(page).getByRole('tab', { name: 'Craft' }).tap()
  await line(properties(page), 'Method').first().getByRole('button').tap()
  await line(properties(page), 'Constraints').first().getByRole('button').tap()
  await expect(kind(page, NAME)).toBeVisible()
  await page.waitForTimeout(400)
}
async function start(page: Page, language: CheckLanguage, options?: CheckOptions): Promise<void> {
  await writeCheckProjects(page, language, options)
  await openProjectByTouch(page, CHECK[language].project)
  await expect(writing(page)).toContainText(CHECK[language].second)
}

for (const size of PHONE_SIZES)
  for (const language of LANGUAGES) {
    const w = CHECK[language]
    test.describe(`words to check at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size, serviceWorkers: 'block' })

      test('a word put on the list is found, its reason at the page’s foot, with Ignore and no swap', async ({ page }) => {
        await start(page, language, { alone: true })
        await openRack(page)
        await kind(page, NAME).getByRole('checkbox').tap()
        await rules(page).getByRole('textbox', { name: /^Words to check/ }).fill(w.word)
        await rules(page).getByRole('textbox', { name: 'Why' }).fill(w.reason)
        await putAway(page)
        await rules(page).scrollIntoViewIfNeeded()
        await expectNoSidewaysScroll(page, 'the rack')
        await shot(page, `${language}-rack`)
        await expect(copy(page)).toHaveCount(0)
        await properties(page).getByRole('button', { name: 'Hide properties' }).tap()

        await openFrom(page, 'Review writing', reviewing(page))
        await line(reviewing(page), new RegExp(`^${NAME}`)).tap()
        await expect(line(reviewing(page), w.section)).toHaveCount(w.said.length)
        await line(reviewing(page), w.section).first().tap()
        const foot = findingBar(page)
        await expect(foot).toContainText(NAME)
        await expect(foot).toContainText(`“${w.said[0]}”`)
        await expect(foot).toContainText(w.reason)
        await expect(foot.getByRole('button', { name: /^(Replace|Change|Remove)/ })).toHaveCount(0)
        await expectTargets(foot)
        await expectNoSidewaysScroll(page, 'the finding')
        await shot(page, `${language}-finding`)
        await foot.getByRole('button', { name: 'Ignore this finding' }).tap()
        await expect(foot).toContainText(`“${w.said[1]}”`)
      })

      test('another project’s rules are copied from a sheet, with one Undo', async ({ page }) => {
        await start(page, language, { list: true, wording: true })
        await openRack(page)
        await copy(page).scrollIntoViewIfNeeded()
        // The row's own tick is pressed by its whole label.
        expect((await kind(page, NAME).locator('.ed-craft-constraint-label').boundingBox())!.height).toBeGreaterThanOrEqual(44)
        for (const button of [copy(page), ...(await kind(page, NAME).getByRole('button').all())]) expect((await button.boundingBox())!.height, await button.textContent() ?? '').toBeGreaterThanOrEqual(43.5)
        await shot(page, `${language}-rack-foot`)
        await copy(page).tap()
        const sheet = copySheet(page)
        await expect(sheet).toBeVisible()
        await page.waitForTimeout(400)
        await expect(line(sheet, /^Project/)).toContainText(w.other)
        await expect(line(sheet, w.there.avoid[0])).toContainText('Replaces the rule here')
        // What the writer would lose is all on the screen, and so is the sheet's name.
        await expect(line(sheet, w.there.avoid[0])).toContainText(w.here.reason)
        const cut = await sheet.locator('h1, h2, .phone-item__line1, .phone-item__line2').evaluateAll((all) => all.filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 4).map((el) => el.textContent))
        expect(cut).toEqual([])
        await expect(line(sheet, w.reason).first()).toContainText('Already here')
        await expectTargets(sheet)
        await expectNoSidewaysScroll(page, 'the rules to copy')
        await shot(page, `${language}-copy`)
        await line(sheet, /^Project/).getByRole('button').tap()
        const projects = page.getByRole('dialog', { name: 'Project' })
        await expect(projects.locator('.phone-item')).toHaveText([w.other, w.older])
        await shot(page, `${language}-projects`)
        await projects.getByText(w.older, { exact: true }).tap()
        await expect(line(sheet, w.pilot.avoid[0])).toBeVisible()
        await line(sheet, /^Project/).getByRole('button').tap()
        await projects.getByText(w.other, { exact: true }).tap()
        await line(sheet, w.fresh.avoid[0]).locator('.phone-item__main').tap()
        await sheet.getByRole('button', { name: 'Copy', exact: true }).tap()
        await expect(sheet).toHaveCount(0)
        await expect(rules(page)).toHaveCount(2)
        await expect(rules(page, 'Words you say instead')).toHaveCount(1)
        await expect(rules(page, 'Words you say instead').getByRole('textbox', { name: 'Say instead' })).toHaveValue(w.there.instead)
        await rules(page).last().scrollIntoViewIfNeeded()
        await shot(page, `${language}-copied`)
        await properties(page).getByRole('button', { name: 'Hide properties' }).tap()
        await tapWords(page.locator('.ProseMirror .pc-para').first())
        await page.keyboard.press((await isMacDevice(page)) ? 'Meta+z' : 'Control+z')
        await openRack(page)
        await expect(rules(page)).toHaveCount(1)
        await expect(rules(page, 'Words you say instead').getByRole('textbox', { name: 'Say instead' })).toHaveValue(w.here.instead)
      })
    })
  }

test('a viewer reads the list on a phone, its controls greyed', async ({ browser, baseURL }) => {
  const w = CHECK.ar
  const server = new ShareStandIn(baseURL)
  const [owner, viewer] = [server.person('maya'), server.person('omar')]
  const id = await server.createProject(owner, projectSeed({ project: w.project, document: w.project, heading: w.section, body: bodyOf('ar') }, { project: 'project-vd17p', document: 'doc-vd17p' }, {}, undefined, rulesOf('ar', { list: true })))
  await server.share(id, owner, viewer, 'viewer')
  const context = await browser.newContext({ ...test.info().project.use, viewport: { width: 375, height: 812 }, ...STAND_IN_BROWSER })
  server.signIn(context, viewer)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await currentDocumentRow(page).tap()
  await openRack(page)
  await expect(rules(page).getByRole('textbox', { name: 'Why' })).toHaveValue(w.reason)
  await expectGreyed(rules(page).getByRole('textbox'))
  await expectGreyed(kind(page, NAME).getByRole('button'))
  await rules(page).scrollIntoViewIfNeeded()
  await shot(page, 'ar-viewer')
  server.close()
  await context.close()
})
