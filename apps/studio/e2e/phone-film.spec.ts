/**
 * FILMS AND STORIES, ON A PHONE (ADR 0258; drawing 06): a shot is a block, its time, what is seen, the words
 * on the screen and the words said, one under another; written and moved by touch, with the frame as
 * Preview and the seconds in Properties. The desk's half is `film.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { LANGUAGES } from './calendarSeed'
import { FILM, openFilmByTouch } from './filmSeed'
import { openDocumentMore } from './phoneDocument'
import { boxOf, dragDown, expectInsideWindow, expectNoSidewaysScroll, MIN_TARGET, PHONE_SIZES } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const times = (page: Page) => page.locator('.ProseMirror .tr-time')
const starts = (page: Page) => times(page).locator('.tr-start__at').allTextContents()
const cell = (page: Page, id: string) => page.locator(`.ProseMirror [data-section-id="${id}"]`)
const orderOf = (page: Page) => page.locator('.ProseMirror [data-section-id]').evaluateAll((all) => all.map((one) => one.getAttribute('data-section-id')))
const row = (at: number) => [`a${at}`, `b${at}`, `c${at}`]
const start = [...[1, 2, 3, 4, 5].flatMap(row), 'cap']
const moved = [...[1, 3, 2, 4, 5].flatMap(row), 'cap']
const undo = (page: Page) => page.getByRole('button', { name: 'Undo', exact: true }).filter({ visible: true }).first()
const violations = async (page: Page, where: string) => {
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).include(where).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
}
const more = async (page: Page, name: string) => {
  const menu = await openDocumentMore(page)
  const own = menu.getByRole('menuitemcheckbox', { name, exact: true }).or(menu.getByRole('menuitem', { name, exact: true }))
  if ((await own.count()) === 0) await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
  await page.getByRole('menuitemcheckbox', { name, exact: true }).or(page.getByRole('menuitem', { name, exact: true })).first().tap()
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = FILM[language]
      const arabic = language === 'ar'

      test(`${language}: a shot is a block, with every word of it, and its seconds in Properties`, async ({ page }) => {
        await openFilmByTouch(page, language)
        await expectNoSidewaysScroll(page, 'a reel')
        // One under another: when, what is seen, the words on the screen, the words said.
        const [time, seen, screen, said] = [await boxOf(times(page).nth(2)), await boxOf(cell(page, 'a3')), await boxOf(cell(page, 'b3')), await boxOf(cell(page, 'c3'))]
        for (const [above, below] of [[time, seen], [seen, screen], [screen, said]] as const) expect(below.y).toBeGreaterThanOrEqual(above.y + above.height - 1)
        expect(await starts(page)).toEqual(['0:00', '0:03', '0:08', '0:14', '0:18'])
        // The time is on the side the film is read from.
        const first = await boxOf(times(page).nth(2).locator('.tr-start__at'))
        expect(first.x > size.width / 2).toBe(arabic)
        await shot(page, `film-${language}-${size.width}-page`)
        expect(await violations(page, '.ProseMirror')).toEqual([])

        await cell(page, 'c3').locator('p').tap()
        await page.waitForTimeout(400)
        await shot(page, `film-${language}-${size.width}-writing`)
        await more(page, 'Preview')
        const full = page.getByRole('dialog').filter({ has: page.locator('.feed') })
        await expect(full.locator('.feed-film__words')).toHaveText(w.shots[2][2])
        await expect(full.locator('.feed-steps')).toContainText('0:08, 3 of 5')
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'the frame')
        await shot(page, `film-${language}-${size.width}-frame`)
        const next = full.getByRole('button', { name: 'Next shot' })
        const target = await boxOf(next)
        expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(MIN_TARGET)
        await next.tap()
        await expect(full.locator('.feed-film__words')).toHaveText(w.shots[3][2])
        expect(await violations(page, '.feed')).toEqual([])
        await full.getByRole('button', { name: 'Done' }).tap()

        // A press on a shot's time opens its seconds, and what they push starts later.
        await times(page).nth(1).locator('.tr-start').tap()
        const facts = page.getByRole('dialog').filter({ has: page.getByLabel('Seconds') })
        const seconds = facts.getByLabel('Seconds')
        await expect(seconds).toHaveValue('5')
        await expect(seconds).toBeFocused()
        expect((await boxOf(facts.locator('label').filter({ hasText: 'Seconds' }))).height).toBeGreaterThanOrEqual(MIN_TARGET)
        await expect(facts).toContainText('Said aloud')
        await shot(page, `film-${language}-${size.width}-properties`)
        await seconds.fill('7')
        await seconds.press('Enter')
        await facts.getByRole('button', { name: 'Said by' }).tap()
        await page.locator('label').filter({ has: page.getByRole('radio', { name: w.speaker, exact: true }) }).tap()
        await expect(facts.getByRole('button', { name: 'Said by' })).toContainText(w.speaker)
        await facts.getByRole('button', { name: 'Hide properties' }).tap()
        await expect.poll(() => starts(page)).toEqual(['0:00', '0:03', '0:10', '0:16', '0:20'])
      })

      test(`${language}: the stories, and one more written by touch`, async ({ page }) => {
        await openFilmByTouch(page, language, { stories: true })
        await expectNoSidewaysScroll(page, 'the stories')
        await shot(page, `stories-${language}-${size.width}-page`)
        await cell(page, 'sd3').locator('p').tap()
        await cell(page, 'sd3').locator('p').evaluate((line) => getSelection()!.collapse(line, line.childNodes.length))
        await page.waitForTimeout(150)
        await page.keyboard.press('Enter')
        await expect(times(page)).toHaveCount(4)
        await page.waitForTimeout(200)
        await page.keyboard.type('Hi', { delay: 40 })
        await expect(page.locator('.ProseMirror .tr-cell--1').nth(3)).toContainText('Hi')
        expect(await starts(page)).toEqual(['1', '2', '3', '4'])
        await expect(async () => {
          await undo(page).tap()
          await expect(times(page)).toHaveCount(3, { timeout: 300 })
        }).toPass()
      })

      test(`${language}: a shot moved from the Outline and by holding its time, whole`, async ({ page }) => {
        await openFilmByTouch(page, language)
        await page.locator('.phone-bar').getByRole('button', { name: 'Outline' }).first().tap()
        const sheet = page.getByRole('dialog').filter({ has: page.locator('.phone-outline__title') })
        await expect(sheet.locator('.phone-outline__title')).toHaveCount(6)
        await expect(sheet.locator('.phone-outline__title').nth(2)).toHaveText(`${w.one} 3`)
        await sheet.getByRole('button', { name: 'Edit' }).tap()
        const handles = sheet.getByRole('button', { name: /^Reorder “/ })
        const [from, to] = [await boxOf(sheet.locator('.phone-outline__title').nth(2)), await boxOf(sheet.locator('.phone-outline__title').nth(1))]
        await shot(page, `film-${language}-${size.width}-outline`)
        await dragDown(page, handles.nth(2), to.y - 6 - (from.y + from.height / 2))
        await expect.poll(() => orderOf(page)).toEqual(moved)
        await expect(sheet.locator('.phone-outline__title').nth(1)).toHaveText(`${w.one} 2`)
        await sheet.getByRole('button', { name: 'Done' }).tap()
        expect(await starts(page)).toEqual(['0:00', '0:03', '0:09', '0:14', '0:18'])

        // Held by its time, it lifts and goes where the finger takes it: back where it was.
        const held = times(page).nth(1).locator('.tr-start')
        await held.scrollIntoViewIfNeeded()
        const at = await boxOf(held)
        const after = await boxOf(cell(page, 'c2'))
        const point = (y: number, kind: string) =>
          held.dispatchEvent(kind, { pointerType: 'touch', pointerId: 9, isPrimary: true, clientX: at.x + 10, clientY: y, button: kind === 'pointermove' ? -1 : 0, buttons: kind === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true })
        await point(at.y + 10, 'pointerdown')
        await page.waitForTimeout(650)
        const end = Math.min(after.y + after.height - 6, size.height - 60)
        for (const part of [0.3, 0.7, 1]) {
          await point(at.y + 10 + (end - at.y - 10) * part, 'pointermove')
          await page.waitForTimeout(30)
        }
        await expect(page.locator('.row-landing')).toHaveCount(1)
        await point(end, 'pointerup')
        await expect.poll(() => orderOf(page)).toEqual(start)
      })
    }
  })

for (const language of LANGUAGES)
  test(`${language}: on its side, and in the light`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await openFilmByTouch(page, language)
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'paper'))
    await shot(page, `film-${language}-375-paper`)
    expect(await violations(page, '.ProseMirror')).toEqual([])
    await page.setViewportSize({ width: 812, height: 375 })
    await page.waitForTimeout(300)
    await expectNoSidewaysScroll(page, 'a reel on its side')
    await cell(page, 'c3').scrollIntoViewIfNeeded()
    await shot(page, `film-${language}-812-paper`)
    expect(await violations(page, '.ProseMirror')).toEqual([])
    // Every word stands inside the screen, whichever shape the shots take.
    for (const id of row(3)) {
      const box = await boxOf(cell(page, id))
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(812)
    }
  })
