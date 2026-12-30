/**
 * CHAPTERS ON A PHONE (P-4a, ADR 0238, drawing 10): the parts as rows with their ticks and their
 * times, a part's own screen, the editor's list in the phone's window, and Copy in More. The desk's
 * half is `chapters.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { AUDACITY, chapterDocuments, chaptersOf, FROM_THE_CUT, LONG, longDocuments, paste, watchCopy } from './chaptersSeed'
import { sideOf } from './gigSeed'
import { bar, expectBar, expectInsideWindow, expectNoSidewaysScroll, expectRows, expectTargets, openDeliverable, PHONE_SIZES, runMore, toProjectScreen } from './phoneHelpers'
import { LANGUAGES, SHOW, showProject, writeShow, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { RUN } from './runOfShowSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const SHOTS = process.env.PODCAST_SHOTS
/** In a theme, once its colours have finished changing. */
async function inTheme(page: Page, theme: 'paper' | 'ink'): Promise<void> {
  await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), theme)
  await page.waitForFunction(() => !document.getAnimations().some((each) => each instanceof CSSTransition && each.playState === 'running'))
}
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const list = (page: Page) => page.locator('.ch-phone__rows .phone-item').filter({ hasNotText: 'New chapter…' })
const rowOf = (page: Page, title: string) => list(page).filter({ hasText: title })
const line = (page: Page, name: string) => page.locator('.phone-instrument .phone-item').filter({ has: page.getByText(name, { exact: true }) })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const times = (page: Page) => list(page).evaluateAll((all) => all.map((each) => each.querySelector('.phone-item__value')?.textContent ?? ''))
const headings = (page: Page) => page.locator('.ProseMirror .pc-section h2 .pc-heading-text')
const clean = async (page: Page, where: string) => {
  const { violations } = await new AxeBuilder({ page }).include(where).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
}
const openChapters = async (page: Page, language: ShowLanguage) => {
  await expect(page.locator('.phone-project-screen')).toContainText('All episodes', { timeout: 30_000 })
  await page.locator('.phone-project-screen').getByText('All episodes', { exact: true }).tap()
  await page.locator('.phone-instrument .phone-item').filter({ hasText: RUN[language].episode }).tap()
  await expect(headings(page).first()).toBeVisible()
  await toProjectScreen(page)
  await openDeliverable(page, 'Chapters')
}
const open = async (page: Page, language: ShowLanguage, documents = chapterDocuments(language)) => {
  page.setDefaultTimeout(10_000)
  await writeShow(page, language, () => documents)
  await page.getByText(SHOW[language].show, { exact: true }).first().tap()
  await openChapters(page, language)
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = RUN[language]
      const [, oven, costs, , read, night] = w.parts

      test(`${language}: the rows, and a time typed on a part's own screen`, async ({ page }) => {
        await open(page, language)
        await expectBar(page, 'Chapters', size)
        await expect(list(page)).toHaveCount(9)
        expect((await times(page)).slice(0, 5)).toEqual(['≈ 00:00', '≈ 00:45', '≈ 09:45', '', ''])
        await expect(page.locator('.ch-phone__head')).toContainText(/≈ 47:\d\d long/)
        await expect(page.locator('.ch-phone__head')).toContainText('7 chapters')
        await expectRows(list(page))
        await expectTargets(page.locator('.ch-phone__head'))
        await shot(page, `${language}-${size.width}-before-the-times`)
        await clean(page, '.phone-instrument')

        await rowOf(page, oven).getByRole('button').tap()
        await expect(bar(page).getByRole('heading', { level: 1 })).toHaveText(oven)
        const field = page.getByRole('textbox', { name: 'Time' })
        await field.tap()
        await field.fill('0:0')
        await field.press('Enter')
        await expect(page.getByText('Type a time like 8:30 or 1:05:00.')).toBeVisible()
        await field.fill('1:12')
        await field.press('Enter')
        await expect(field).toHaveValue('01:12')
        await expectNoSidewaysScroll(page, 'a part')
        await expectRows(page.locator('.phone-instrument .phone-item'))
        await shot(page, `${language}-${size.width}-a-chapter`)
        await clean(page, '.phone-instrument')
        // Something was put in front.
        await line(page, 'Shift this and later…').getByRole('button').tap()
        await page.getByRole('textbox', { name: 'Shift by' }).fill('0:35')
        await expectInsideWindow(page)
        await shot(page, `${language}-${size.width}-shift`)
        await button(page, 'Later').tap()
        await expect(field).toHaveValue('01:47')
        // The system's Back leaves the screen for the list.
        await page.goBack()
        await expect(list(page)).toHaveCount(9)
        expect((await times(page))[1]).toBe('01:47')

        // A sponsor's read is a chapter if the writer says so.
        await rowOf(page, read).getByRole('button').tap()
        await page.getByRole('switch', { name: 'Chapter' }).tap()
        await expect(page.getByRole('textbox', { name: 'Time' })).toBeVisible()
        await line(page, 'Open on the page').getByRole('button').tap()
        await expect(headings(page).filter({ hasText: read })).toBeInViewport()
      })

      test(`${language}: the editor's list, then Copy`, async ({ page }) => {
        await open(page, language)
        const copied = await watchCopy(page)
        await button(page, 'Times from the cut…').tap()
        const sheet = page.getByRole('dialog', { name: 'Times from the cut' })
        await expect(sheet.getByRole('textbox', { name: 'Paste a list' })).toBeVisible()
        await shot(page, `${language}-${size.width}-paste-a-list`)
        await paste(page, 'Paste a list', AUDACITY)
        await expect(sheet).toContainText('8 markers')
        await expectNoSidewaysScroll(page, 'the list')
        await expectTargets(sheet)
        await shot(page, `${language}-${size.width}-the-list-read-in`)
        await clean(page, '[role="dialog"]')
        const marker = sheet.locator('.phone-item').filter({ hasText: 'Marker 04' })
        await expect(marker).toContainText('Not used')
        await marker.getByRole('button').tap()
        await page.locator('.phone-option').filter({ has: page.getByRole('radio', { name: night }) }).tap()
        await expect(marker).toContainText(night)
        await expect(sheet.locator('.phone-item').filter({ hasText: /^night shift/ })).toContainText('Not used')
        await sheet.locator('.phone-item').filter({ hasText: /^night shift/ }).getByRole('button').tap()
        await page.locator('.phone-option').filter({ has: page.getByRole('radio', { name: night }) }).tap()
        await sheet.getByRole('textbox', { name: 'Finished length' }).fill('46:12')
        await button(page, 'Use these times').tap()
        await expect(sheet).toHaveCount(0)
        expect(await times(page)).toEqual(FROM_THE_CUT)
        await expect(page.locator('.ch-phone__head')).toContainText('46:12 long')
        await expect(button(page, 'Keep these times')).toHaveCount(0)
        await expect(page.locator('.phone-instrument')).toContainText('Apple asks for 6 an hour at most.')
        await shot(page, `${language}-${size.width}-with-the-times`)
        await clean(page, '.phone-instrument')
        await runMore(page, 'Copy')
        expect((await copied()).split('\n')).toEqual(chaptersOf(language).map((title, at) => `${FROM_THE_CUT.filter(Boolean)[at]} ${title}`))
      })

      test(`${language}: a chapter heard inside a part is added`, async ({ page }) => {
        await open(page, language)
        const flour = language === 'ar' ? 'الدقيق يتضاعف سعره' : 'Flour doubles'
        await line(page, 'New chapter…').getByRole('button').tap()
        const window = page.getByRole('dialog', { name: 'New chapter' })
        await window.getByRole('textbox', { name: 'Title' }).fill(flour)
        await window.getByRole('textbox', { name: 'Time' }).fill('12:20')
        await expectInsideWindow(page)
        await expectTargets(window)
        await shot(page, `${language}-${size.width}-new-chapter`)
        await clean(page, '[role="dialog"]')
        await button(page, 'Add').tap()
        await expect(window).toHaveCount(0)
        await expect(list(page)).toHaveCount(10)
        await expect(rowOf(page, flour)).toContainText('12:20')
        for (const title of [flour, w.parts[0], w.parts[3]]) expect(await sideOf(rowOf(page, title).locator('.phone-item__line1')), title).toBe(language === 'ar' ? 'right' : 'left')
        await shot(page, `${language}-${size.width}-a-chapter-added`)
        await inTheme(page, 'paper')
        await shot(page, `${language}-${size.width}-a-chapter-added-paper`)
        await clean(page, '.phone-instrument')
      })

      test(`${language}: a viewer reads it, and each act is greyed`, async ({ browser, baseURL }) => {
        const server = new ShareStandIn(baseURL)
        const [ana, basma] = [server.person('ana'), server.person('basma')]
        const id = await server.createProject(ana, buildProjectSeed({ project: showProject(language), documents: chapterDocuments(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
        await server.share(id, ana, basma, 'viewer')
        const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: size, hasTouch: true, isMobile: true, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
        server.signIn(context, basma)
        await server.attach(context)
        const page = await context.newPage()
        page.setDefaultTimeout(10_000)
        await page.goto(`/?project=${id}`)
        await openChapters(page, language)
        for (const name of ['Times from the cut…', 'Keep these times']) await expect(button(page, name)).toHaveAttribute('aria-disabled', 'true')
        await expect(line(page, 'New chapter…').getByRole('button')).toHaveAttribute('aria-disabled', 'true')
        await rowOf(page, costs).getByRole('button').tap()
        await expect(page.getByRole('textbox', { name: 'Time' })).toHaveAttribute('aria-disabled', 'true')
        await expect(page.getByRole('switch', { name: 'Chapter' })).toHaveAttribute('aria-disabled', 'true')
        await shot(page, `${language}-${size.width}-a-viewer`)
        await context.close()
      })
    }

    test('two hours of Arabic', async ({ page }) => {
      await open(page, 'ar', longDocuments())
      await expect(list(page)).toHaveCount(12)
      await expectNoSidewaysScroll(page, 'the list')
      await expect(rowOf(page, LONG[2]!)).toContainText('≈ 00:')
      await shot(page, `ar-${size.width}-two-hours`)
    })
  })
