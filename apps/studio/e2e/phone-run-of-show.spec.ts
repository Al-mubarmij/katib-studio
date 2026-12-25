/**
 * THE RUN OF SHOW ON A PHONE (P-3b, ADR 0238; drawings 15 and 16): a sheet of the episode's parts
 * with the end over them and what goes first under them; a part's own screen; Edit and its
 * handles. The desk's half is `runOfShow.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { openDocumentMore, writing } from './phoneDocument'
import { boxOf, dragDown, expectInsideWindow, expectNoSidewaysScroll, expectRows, longPress, PHONE_SIZES } from './phoneHelpers'
import { LANGUAGES, SHOW, showProject, writeShow, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { RUN, runDocuments } from './runOfShowSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const sheet = (page: Page) => page.getByRole('dialog').filter({ has: page.locator('.rs-phone__facts, .phone-item') }).last()
const parts = (page: Page) => page.locator('.rs-phone__parts .phone-item')
const goes = (page: Page) => page.locator('.phone-group').filter({ has: page.getByRole('heading', { name: 'Cut first' }) }).locator('.phone-item')
const names = (rows: Locator) => rows.locator('.phone-item__line1 > bdi, .phone-item__line1:not(:has(bdi))').allTextContents()
const line = (page: Page, text: string) => sheet(page).locator('.phone-item').filter({ hasText: text })
const facts = (page: Page) => page.locator('.rs-phone__facts')
const headings = (page: Page) => writing(page).locator('.pc-section .pc-heading-text')

async function openEpisode(page: Page, language: ShowLanguage): Promise<void> {
  await page.locator('.phone-project-screen .phone-item', { hasText: RUN[language].episode }).first().tap()
  await expect(headings(page).first()).toBeVisible({ timeout: 30_000 })
}
async function openRun(page: Page): Promise<void> {
  await (await openDocumentMore(page)).getByRole('menuitemcheckbox', { name: 'Run of show' }).or(page.getByRole('menuitem', { name: 'Run of show' })).first().tap()
  await expect(parts(page).first()).toBeVisible()
}
for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = RUN[language]
      const [intro, oven, costs, tease, read, night, branch, question, outro] = w.parts
      test(`${language}: the parts, the end over them, and a part's own screen`, async ({ page }) => {
        page.setDefaultTimeout(10_000)
        await writeShow(page, language, () => runDocuments(language))
        await page.getByText(SHOW[language].show, { exact: true }).first().tap()
        await openEpisode(page, language)
        await openRun(page)
        expect(await names(parts(page))).toEqual([...w.parts])
        await expect(facts(page)).toHaveText(/Planned end \d+:\d\d.*Target 45:00.*Over by \d+:\d\d/)
        await expect(parts(page).filter({ hasText: tease })).toContainText('Setup')
        await expect(parts(page).filter({ hasText: tease }).getByRole('img', { name: 'Stays' })).toBeVisible()
        await expect(parts(page).filter({ hasText: branch })).toContainText('Cut 2nd')
        await expect(goes(page)).toHaveCount(2)
        await expectNoSidewaysScroll(page, 'the run of show')
        await expectInsideWindow(page)
        await expectRows(parts(page))
        // The starts stand in one column, and the lengths in another.
        const xs = await parts(page).locator('.phone-item__glyph').evaluateAll((all) => all.map((each) => Math.round(each.getBoundingClientRect().x)))
        expect(new Set(xs).size).toBe(1)
        await shot(page, `${language}-${size.width}-the-run-of-show`)

        // The part that goes first, on its own screen.
        await parts(page).filter({ hasText: question }).getByRole('button').first().tap()
        await expect(line(page, 'Starts')).toBeVisible()
        await expect(line(page, 'If it runs long')).toContainText('Cut 1st')
        await expect(line(page, 'Open on the page')).toBeVisible()
        await shot(page, `${language}-${size.width}-a-part`)
        const field = sheet(page).getByRole('textbox', { name: 'Length' })
        await field.tap()
        await field.fill('3:00')
        await field.press('Enter')
        await expect(line(page, 'Cut').filter({ hasText: 'Then ends at' })).toBeVisible()
        await line(page, 'If it runs long').getByRole('button').tap()
        await page.locator('.phone-option').filter({ has: page.getByRole('radio', { name: 'Cut 2nd' }) }).tap()
        await expect(line(page, 'If it runs long')).toContainText('Cut 2nd')
        // The system's Back leaves the screen, then the sheet.
        await page.goBack()
        await expect(facts(page)).toBeVisible()
        await expect(parts(page).filter({ hasText: question })).toContainText('3:00')
        expect(await names(goes(page))).toEqual([branch, question])

        // Edit, and the finger.
        await page.getByRole('button', { name: 'Edit', exact: true }).tap()
        await expect(parts(page).first().locator('.phone-reorder__handle')).toBeVisible()
        const [from, to] = [await boxOf(parts(page).nth(2)), await boxOf(parts(page).nth(1))]
        await dragDown(page, parts(page).nth(2).locator('.phone-reorder__handle'), to.y + 6 - (from.y + from.height / 2))
        await expect.poll(() => names(parts(page))).toEqual([intro, costs, oven, tease, read, night, branch, question, outro])
        await shot(page, `${language}-${size.width}-edit`)
        await page.getByRole('button', { name: 'Done', exact: true }).tap()

        // A held press has the same moves.
        await longPress(page, parts(page).nth(2))
        await page.getByRole('menuitem', { name: 'Move down' }).tap()
        await expect.poll(() => names(parts(page))).toEqual([intro, costs, tease, oven, read, night, branch, question, outro])
        await longPress(page, parts(page).nth(3))
        await page.getByRole('menuitem', { name: 'Move up' }).tap()
        await expect.poll(() => names(parts(page))).toEqual([intro, costs, oven, tease, read, night, branch, question, outro])

        // Cut, from the part's screen; the tease that waited for it says so.
        await goes(page).first().getByRole('button').tap()
        await line(page, 'Then ends at').getByRole('button').tap()
        await expect(parts(page)).toHaveCount(8)
        await expect(parts(page).filter({ hasText: tease })).toContainText('Payoff cut')
        // To the page.
        await parts(page).filter({ hasText: oven }).getByRole('button').first().tap()
        await line(page, 'Open on the page').getByRole('button').tap()
        await expect(parts(page)).toHaveCount(0)
        await expect(headings(page)).toContainText([intro, costs, oven, tease, read, night, question, outro] as string[])
      })

      test(`${language}: a viewer reads it, and each act is greyed`, async ({ browser, baseURL }) => {
        const server = new ShareStandIn(baseURL)
        const [ana, basma] = [server.person('ana'), server.person('basma')]
        const id = await server.createProject(ana, buildProjectSeed({ project: showProject(language), documents: runDocuments(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
        await server.share(id, ana, basma, 'viewer')
        const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: size, hasTouch: true, isMobile: true, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
        server.signIn(context, basma)
        await server.attach(context)
        const page = await context.newPage()
        page.setDefaultTimeout(10_000)
        await page.goto(`/?project=${id}`)
        await openEpisode(page, language)
        await openRun(page)
        await expect(parts(page)).toHaveCount(9)
        await expect(page.getByRole('button', { name: 'Edit', exact: true })).toHaveAttribute('aria-disabled', 'true')
        await parts(page).filter({ hasText: question }).getByRole('button').first().tap()
        await expect(line(page, 'Starts')).toBeVisible()
        await expect(line(page, 'Then ends at').getByRole('button')).toHaveAttribute('aria-disabled', 'true')
        await expect(line(page, 'If it runs long').getByRole('button')).toHaveAttribute('aria-disabled', 'true')
        await expect(sheet(page).getByRole('textbox', { name: 'Length' })).toHaveAttribute('aria-disabled', 'true')
        await shot(page, `${language}-${size.width}-a-viewer`)
        await context.close()
      })
    }
  })
