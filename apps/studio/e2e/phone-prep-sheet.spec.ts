/**
 * THE PREP SHEET ON A PHONE (VD-20, ADR 0257; ADR 0247). The record is
 * `reference/patterns/a-prep-sheet.md`; the desk's checks are `prepSheet.spec.ts`; the library is
 * `prepSheetSeed.ts`'s.
 *
 *  · the Brief's More opens it, and Back, the bar's and the browser's, goes one screen up;
 *  · every part in order, and only the marked words of a material;
 *  · names and keywords are ticked on a screen of their own, and the sheet has what was found;
 *  · an entry opens its place, and Back returns to the sheet with the ticks still there;
 *  · Print and Download Word are in More.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { writing } from './phoneDocument'
import { PHONE_SIZES, bar, expectBar, expectNoSidewaysScroll, expectTargets, moreRows, openInstrument, openProjectByTouch, runMore, toProjectScreen } from './phoneHelpers'
import { LANGUAGES, PREP, writePrep, type PrepLanguage } from './prepSheetSeed'

const SHOTS = process.env.VD20_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const row = (page: Page, words: string) => page.locator('.phone-instrument .phone-item').filter({ hasText: words })
const heading = (page: Page, name: string) => bar(page).getByRole('heading', { level: 1, name, exact: true })
/** Back, on whichever screen shows: the sheet's own, a record's, the document's or a material's. */
const goBack = (page: Page, to: string) => page.getByRole('button', { name: `Back to ${to}`, exact: true }).filter({ visible: true }).tap()

async function openSheet(page: Page, language: PrepLanguage): Promise<void> {
  await writePrep(page, language)
  await openProjectByTouch(page, PREP[language].project)
  await expect(writing(page)).toBeVisible()
  await toProjectScreen(page)
  await openInstrument(page, 'Brief')
  await runMore(page, 'Prep sheet')
  await expect(heading(page, 'Prep sheet')).toBeVisible()
}
async function choose(page: Page, ...words: string[]): Promise<void> {
  await row(page, 'Names and keywords').locator('.phone-item__main').tap()
  await expect(heading(page, 'Names and keywords')).toBeVisible()
  for (const word of words) await row(page, word).locator('.phone-item__main').tap()
}

for (const size of PHONE_SIZES)
  for (const language of LANGUAGES) {
    const w = PREP[language]
    test.describe(`the prep sheet at ${size.width}×${size.height}, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
      test.use({ viewport: size, serviceWorkers: 'block' })

      test('every part in order, and the files in More', async ({ page }) => {
        await page.addInitScript(() => {
          window.print = () => {
            ;(window as unknown as { __paper: string }).__paper = document.querySelector('.pr-sheet')!.innerHTML
            window.dispatchEvent(new Event('afterprint'))
          }
        })
        await openSheet(page, language)
        await expectBar(page, 'Prep sheet', size)
        const own = page.locator('.phone-instrument')
        await expect(own.getByRole('heading', { level: 2 }).filter({ hasText: new RegExp(`^(${w.parts.join('|')})$`) })).toHaveText([...w.parts])
        for (const words of [...w.labels, ...Object.values(w.brief), w.material, w.kind, w.source, ...w.marked, w.other, w.name, w.alias, w.note, ...w.keywords]) await expect(own).toContainText(words)
        await expect(own).not.toContainText(w.unmarked)
        await expectNoSidewaysScroll(page, 'the sheet')
        await expectTargets(own)
        await shot(page, `${language}-top`)
        await row(page, w.marked[1]).scrollIntoViewIfNeeded()
        await shot(page, `${language}-materials`)
        expect(await moreRows(page)).toEqual(['Print', 'Download Word', 'Studio help'])
        await runMore(page, 'Print')
        const paper = await page.waitForFunction(() => (window as unknown as { __paper?: string }).__paper)
        expect(await paper.jsonValue()).toContain(w.marked[0])
        const download = page.waitForEvent('download')
        await runMore(page, 'Download Word')
        expect((await download).suggestedFilename()).toMatch(/\.docx$/)
        await goBack(page, 'Brief')
        await expect(heading(page, 'Brief')).toBeVisible()
        await runMore(page, 'Prep sheet')
        await expect(heading(page, 'Prep sheet')).toBeVisible()
        await page.goBack()
        await expect(heading(page, 'Brief')).toBeVisible()
      })

      test('names are ticked on their own screen, and a place found returns to the sheet', async ({ page }) => {
        await openSheet(page, language)
        await choose(page, w.name, w.second)
        await expectNoSidewaysScroll(page, 'the names to tick')
        await expectTargets(page.locator('.phone-instrument'))
        await shot(page, `${language}-look-for`)
        await goBack(page, 'Prep sheet')
        const own = page.locator('.phone-instrument')
        await expect(row(page, 'Names and keywords')).toContainText('2')
        await expect(own).toContainText('9 places in 2 documents')
        await expect(own).toContainText(`“${w.second}” is not in any other project.`)
        await expect(row(page, w.recent.line(1))).toContainText(w.recent.project)
        await expect(row(page, w.old.before + w.old.words)).toHaveCount(0)
        await page.getByRole('button', { name: 'Show 4 more places' }).tap()
        const place = row(page, w.old.before + w.old.words)
        await place.scrollIntoViewIfNeeded()
        await expectNoSidewaysScroll(page, 'what was found')
        await shot(page, `${language}-said`)
        await place.locator('.phone-item__main').tap()
        await expect(writing(page)).toContainText(w.old.words)
        await expect(page.locator('.ProseMirror .pc-find-current').first()).toHaveText(w.old.words)
        await shot(page, `${language}-place`)
        await goBack(page, 'Prep sheet')
        await expect(heading(page, 'Prep sheet')).toBeVisible()
        await expect(row(page, w.old.before + w.old.words)).toBeInViewport()
        // The same with the browser's own Back.
        await row(page, w.old.before + w.old.words).locator('.phone-item__main').tap()
        await expect(writing(page)).toContainText(w.old.words)
        await page.goBack()
        await expect(heading(page, 'Prep sheet')).toBeVisible()
        await expect(own).toContainText('9 places in 2 documents')
      })

      test('a passage, a name and a keyword open their own pages, and Back returns to the sheet', async ({ page }) => {
        await openSheet(page, language)
        await row(page, w.marked[1]).locator('.phone-item__main').tap()
        await expect(page.locator('.phone-material .mr-page')).toContainText(w.unmarked)
        await goBack(page, 'Prep sheet')
        await row(page, w.other).locator('.phone-item__main').tap()
        await expect(page.locator('.phone-material .phone-bar').first().getByRole('heading', { level: 1 })).toHaveText(w.other)
        await page.goBack()
        await expect(heading(page, 'Prep sheet')).toBeVisible()
        await row(page, w.note).locator('.phone-item__main').tap()
        await expect(heading(page, w.name)).toBeVisible()
        await goBack(page, 'Prep sheet')
        await row(page, w.keywords[0]).last().locator('.phone-item__main').tap()
        await expect(heading(page, 'Keywords')).toBeVisible()
        await goBack(page, 'Prep sheet')
        await expect(heading(page, 'Prep sheet')).toBeVisible()
      })
    })
  }
