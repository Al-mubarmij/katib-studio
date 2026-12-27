/**
 * CAROUSELS, ON A PHONE (ADR 0258): the page is the slides one under another, Preview is the open slide with
 * its strip, a slide is moved from the Outline or by holding it in the strip, and Properties has what the
 * designer is told. The desk's half is `carousel.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CAFE, LANGUAGES } from './calendarSeed'
import { CAROUSEL, writeCarousel } from './carouselSeed'
import { openDocumentMore } from './phoneDocument'
import { boxOf, dragDown, expectInsideWindow, expectNoSidewaysScroll, MIN_TARGET, openProjectByTouch, openProjectRow, PHONE_SIZES, toProjectScreen } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const rows = (page: Page) => page.locator('.ProseMirror .sl-row')
const orderOf = (page: Page) => rows(page).evaluateAll((all) => all.map((row) => row.getAttribute('data-section-id')))
/** Undo, on the bar over the page or on the one over the keyboard. */
const undo = (page: Page) => page.getByRole('button', { name: 'Undo', exact: true }).filter({ visible: true }).first()
/** The caret after the last word of a slide. */
const toTheEnd = async (page: Page, slide: number) => {
  await rows(page).nth(slide).locator('p').tap()
  await rows(page).nth(slide).locator('p').evaluate((line) => getSelection()!.collapse(line, line.childNodes.length))
  await page.waitForTimeout(100)
}
const start = ['s1', 's2', 's3', 's4', 's5', 's6', 's7']
const moved = ['s1', 's2', 's4', 's3', 's5', 's6', 's7']

async function open(page: Page, language: keyof typeof CAROUSEL) {
  await writeCarousel(page, language)
  await openProjectByTouch(page, CAFE[language].project)
  await toProjectScreen(page)
  await openProjectRow(page, 'Calendar')
  await page.locator('.cal-dot-day[data-day="2027-03-08"]').tap()
  await page.locator('.cal-phone [data-post]').filter({ has: page.getByText(CAROUSEL[language].title, { exact: true }) }).first().tap()
  await expect(rows(page)).toHaveCount(7)
  // A finger that opened the page is not back on it at once: the two would be one double tap.
  await page.waitForTimeout(600)
}
const more = async (page: Page, row: string) => {
  const menu = await openDocumentMore(page)
  const own = menu.getByRole('menuitemcheckbox', { name: row, exact: true }).or(menu.getByRole('menuitem', { name: row, exact: true }))
  if ((await own.count()) === 0) await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
  await page.getByRole('menuitemcheckbox', { name: row, exact: true }).or(page.getByRole('menuitem', { name: row, exact: true })).first().tap()
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = CAROUSEL[language]
      const arabic = language === 'ar'

      test(`${language}: the slides, the open one in Preview, and what the designer is told`, async ({ page }) => {
        await open(page, language)
        await expectNoSidewaysScroll(page, 'the slides')
        // Each has its small line over its words, whether or not the caret is in it.
        for (const at of [0, 6]) {
          const line = rows(page).nth(at).locator('.ed-section-line')
          await expect(line).toContainText(new RegExp(`${at + 1}.*word`))
          await expect(line).toHaveCSS('opacity', '1')
          expect((await boxOf(line)).y + (await boxOf(line)).height).toBeLessThanOrEqual((await boxOf(rows(page).nth(at).locator('p').first())).y + 1)
        }
        await expect(rows(page).nth(4)).toContainText(w.big)
        await rows(page).nth(4).locator('p').tap()
        await page.waitForTimeout(200)
        await shot(page, `carousel-${language}-${size.width}-page`)

        await more(page, 'Preview')
        const full = page.getByRole('dialog').filter({ has: page.locator('.feed') })
        await expect(full.locator('.feed-slide__place')).toHaveText('5/7')
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'the feed', '.feed-strip')
        await shot(page, `carousel-${language}-${size.width}-feed`)
        const thumbs = full.locator('.feed-strip button')
        await expect(thumbs).toHaveCount(7)
        const [first, second] = [await boxOf(thumbs.nth(0)), await boxOf(thumbs.nth(1))]
        expect(first.x > second.x).toBe(arabic)
        expect(Math.min(first.width, first.height)).toBeGreaterThanOrEqual(MIN_TARGET)
        await thumbs.nth(5).tap()
        await expect(full.locator('.feed-slide__place')).toHaveText('6/7')

        // Held, a slide in the strip lifts and goes where the finger takes it.
        await thumbs.nth(3).scrollIntoViewIfNeeded()
        const [held, over] = [await boxOf(thumbs.nth(3)), await boxOf(thumbs.nth(2))]
        const point = (x: number, type: string) =>
          thumbs.nth(3).dispatchEvent(type, { pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: x, clientY: held.y + 20, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true })
        await point(held.x + held.width / 2, 'pointerdown')
        await page.waitForTimeout(650)
        const to = arabic ? over.x + over.width - 6 : over.x + 6
        for (const part of [0.3, 0.7, 1]) {
          await point(held.x + held.width / 2 + (to - held.x - held.width / 2) * part, 'pointermove')
          await page.waitForTimeout(30)
        }
        await point(to, 'pointerup')
        await full.getByRole('button', { name: 'Done' }).tap()
        await expect.poll(() => orderOf(page)).toEqual(moved)
        // Undo is on the bar over the keyboard, which comes with the caret.
        await toTheEnd(page, 4)
        await undo(page).tap()
        await expect.poll(() => orderOf(page)).toEqual(start)

        await rows(page).nth(4).locator('p').tap()
        await page.waitForTimeout(200)
        await more(page, 'Properties')
        const facts = page.getByRole('dialog')
        const told = facts.locator('section, div').filter({ has: page.getByRole('heading', { name: 'For the designer' }) }).last()
        await told.scrollIntoViewIfNeeded()
        await expect(told.getByLabel('Meaning')).toHaveValue(w.meaning)
        await expect(told.getByLabel('Notes')).toHaveValue(w.note)
        for (const field of ['Meaning', 'Notes']) expect((await boxOf(told.getByLabel(field))).height).toBeGreaterThanOrEqual(MIN_TARGET)
        await shot(page, `carousel-${language}-${size.width}-properties`)
      })

      test(`${language}: moved from the Outline, and a slide added`, async ({ page }) => {
        await open(page, language)
        await rows(page).nth(1).locator('p').tap()
        await page.waitForTimeout(200)
        await toTheEnd(page, 1)
        for (const press of [1, 2]) {
          await page.keyboard.press('Enter')
          await page.waitForTimeout(80 * press)
        }
        await expect(rows(page)).toHaveCount(8)
        await page.keyboard.type('Hi', { delay: 40 })
        await expect(rows(page).nth(2).locator('p')).toHaveText('Hi')
        await expect(rows(page).nth(2).locator('.ed-section-line')).toContainText(/3.*1 word/)
        await expect(async () => {
          await undo(page).tap()
          await expect(rows(page)).toHaveCount(7, { timeout: 300 })
        }).toPass()
        await expect.poll(() => orderOf(page)).toEqual(start)
        await page.locator('.phone-bar').getByRole('button', { name: 'Done' }).first().tap()
        await page.locator('.phone-bar').getByRole('button', { name: 'Outline' }).first().tap()
        const sheet = page.getByRole('dialog').filter({ has: page.locator('.phone-outline__title') })
        await expect(sheet.locator('.phone-outline__title').nth(2)).toHaveText(`${w.word} 3`)
        // Its number is its title there, and is said once.
        await expect(sheet.getByText('Slide 3', { exact: true })).toHaveCount(language === 'ar' ? 0 : 1)
        await sheet.getByRole('button', { name: 'Edit' }).tap()
        const handles = sheet.getByRole('button', { name: /^Reorder “/ })
        const [from, to] = [await boxOf(sheet.locator('.phone-outline__title').nth(3)), await boxOf(sheet.locator('.phone-outline__title').nth(2))]
        await shot(page, `carousel-${language}-${size.width}-outline`)
        await dragDown(page, handles.nth(3), to.y - 6 - (from.y + from.height / 2))
        await expect.poll(() => orderOf(page)).toEqual(moved)
        await expect(sheet.locator('.phone-outline__title').nth(2)).toHaveText(`${w.word} 3`)
        await sheet.getByRole('button', { name: 'Done' }).tap()
      })
    }
  })
