/**
 * FIND IN PROJECT, ON A PHONE (ADR 0258 point 13): a screen with its search over the list, a tap to tick, the
 * two acts at the foot, and the new words in a sheet. The desk's checks are `findInProject.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { LANGUAGES, storedPost } from './calendarSeed'
import { bar, boxOf, docked, expectInsideWindow, expectNoSidewaysScroll, expectRows, expectTargets, openProjectByTouch, PHONE_SIZES, runMore, toProjectScreen } from './phoneHelpers'
import { PRICE } from './priceNight'
import { openPriceNight } from './priceNightSeed'

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const violations = async (page: Page) => {
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
}
/** Seen and checked on ink and on paper. */
const inBoth = async (page: Page, name: string) => {
  for (const [colorScheme, theme, called] of [['light', 'paper', '-paper'], ['dark', 'ink', '']] as const) {
    await page.emulateMedia({ colorScheme })
    await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), theme)
    await shot(page, `${name}${called}`)
    expect(await violations(page), `${name}${called}`).toEqual([])
  }
}
const count = (page: Page) => page.locator('.phone-instrument .tv-phone__counts')
const waiting = (page: Page) => page.getByRole('region', { name: 'Waiting', exact: true }).locator('.phone-item')
const words = async (page: Page, id: string) => ((await storedPost(page, id)).sections as { body: string }[]).map(({ body }) => body).join('\n')

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = PRICE[language]
      test(`${language}: the night the price changes`, async ({ page }) => {
        test.setTimeout(90_000)
        await openPriceNight(page, language)
        await openProjectByTouch(page, w.project)
        await toProjectScreen(page)
        await page.locator('.phone-bar').first().getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
        await expect(bar(page).getByRole('heading', { level: 1, name: 'Find in project' })).toBeVisible()
        const field = page.getByRole('searchbox', { name: 'Find' }).or(page.getByRole('textbox', { name: 'Find' })).first()
        await field.tap()
        await field.fill('89')
        await expect(count(page)).toHaveText('19 places in 10 pages')
        await field.press('Enter')
        await expect(waiting(page)).toHaveCount(10)
        await expect(waiting(page).nth(5)).toContainText('On screen in the film, shot 2')
        await expect(page.getByRole('region', { name: 'Published', exact: true }).getByRole('checkbox')).toHaveCount(0)
        // What stands in a film, and who makes it again, is all there to read.
        for (const words of ['On screen in the film, shot 2', 'Filmed by', 'Tareq']) await expect(waiting(page).nth(5)).toContainText(words)
        expect(await page.locator('.fp-phone-row .phone-item__line3').evaluateAll((all) => all.filter((line) => line.scrollWidth > line.clientWidth + 1).length)).toBe(0)
        await expectNoSidewaysScroll(page, 'the places')
        await expectInsideWindow(page)
        for (const at of [0, 5]) await expectTargets(waiting(page).nth(at))
        await expectTargets(docked(page))
        await expectRows(waiting(page))
        await inBoth(page, `find-${language}-${size.width}-list`)

        // A tap ticks; the arrow at the end goes to the words, and Back comes to the list.
        await waiting(page).nth(0).locator('.phone-item__main').tap()
        await expect(docked(page).getByRole('button', { name: 'Put 6 on hold' })).toBeVisible()
        await waiting(page).nth(0).locator('.phone-item__main').tap()
        await waiting(page).nth(3).getByRole('button', { name: /^Open/ }).tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        await expect(page.locator('.ProseMirror [data-section-id="w4"]')).toBeInViewport()
        await page.locator('.phone-bar:visible').first().getByRole('button', { name: 'Back to Find in project' }).tap()
        await expect(count(page)).toHaveText('19 places in 10 pages')

        await docked(page).getByRole('button', { name: 'Put 6 on hold' }).tap()
        await expect(waiting(page).first()).toContainText('On hold')
        await expect.poll(async () => (await storedPost(page, 'why')).episodeStage).toBe('hold')

        await docked(page).getByRole('button', { name: 'Replace…' }).tap()
        const sheet = page.getByRole('dialog', { name: 'Replace' })
        await sheet.getByRole('textbox', { name: 'Replace with' }).fill('109')
        await expect(sheet.getByRole('textbox', { name: /89 ريالًا/ })).toHaveValue('109 ريالات')
        // Nothing said before stands over the words, and each writing is whole.
        await expect(page.locator('.toast')).toHaveCount(0)
        const box = await boxOf(sheet)
        for (const at of [0, 1]) {
          const was = await boxOf(sheet.locator('.fp-writing__was').nth(at))
          expect(was.x).toBeGreaterThanOrEqual(box.x + 8)
        }
        await expectTargets(sheet)
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'the new words')
        // One way out of it, by its name, and its act's word once.
        const head = sheet.locator('.phone-sheet__head')
        await expect(head.getByRole('button')).toHaveText(['Cancel', 'Replace'])
        await expect(head.getByRole('heading')).toHaveCount(0)
        await inBoth(page, `find-${language}-${size.width}-replace`)
        await page.setViewportSize({ width: 320, height: 568 })
        await expect(head.getByRole('button', { name: 'Cancel' })).toBeInViewport()
        await expectTargets(sheet)
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'the new words at 320')
        // Each writing on one line, and the last field clear of the screen's edge.
        expect((await boxOf(sheet.locator('.fp-writing__was').nth(1))).height).toBeLessThan(40)
        const last = await boxOf(sheet.locator('.fp-field').last())
        expect(last.y + last.height).toBeLessThanOrEqual(568 - 12)
        await inBoth(page, `find-${language}-320-replace`)
        await page.setViewportSize(size)
        // Cancel drops what was typed, from the list too.
        await head.getByRole('button', { name: 'Cancel' }).tap()
        await expect(sheet).toBeHidden()
        await expect(waiting(page).first()).not.toContainText('109')
        await docked(page).getByRole('button', { name: 'Replace…' }).tap()
        await expect(sheet.getByRole('textbox', { name: 'Replace with' })).toHaveValue('')
        await sheet.getByRole('textbox', { name: 'Replace with' }).fill('109')
        await sheet.getByRole('button', { name: 'Replace', exact: true }).tap()
        await expect(sheet).toBeHidden()
        await expect(count(page)).toHaveText('5 places in 4 pages')
        await expect(page.getByRole('region', { name: 'To make again' }).locator('.phone-item')).toHaveCount(5)
        await expect.poll(() => words(page, 'tomorrow')).toContain(w.now)
        expect(await words(page, 'old')).toContain('89')
        await inBoth(page, `find-${language}-${size.width}-again`)
        await page.getByRole('button', { name: 'Undo', exact: true }).filter({ visible: true }).first().tap()
        await expect(count(page)).toHaveText('19 places in 10 pages')
        await expect.poll(() => words(page, 'tomorrow')).not.toContain('109')

        // Help says it, and Back leaves for the project.
        await runMore(page, 'Help')
        await expect(page.getByText('To make again').first()).toBeVisible()
      })
    }
  })
