/**
 * POINTS ONE AT A TIME, AND SEVERAL NOTES IN THE TELEPROMPTER (ADR 0262 NB-5), by jobs 13 and 14 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1), at the desk.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, expectPoint, LANGUAGES, MIXED, pageOf, seedTalk, shot, TALK, type NoteLanguage } from './notebookSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })
const violations = async (page: Page, root: string) =>
  (await new AxeBuilder({ page }).include(root).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
async function opened(page: Page, language: NoteLanguage) {
  await openLibrary(page)
  await seedTalk(page, language)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toContainText(TALK[language].name)
}
const points = async (page: Page) => {
  await page.getByRole('menubar').getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Points', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Points' })).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = TALK[language]
  test(`${language}: five points, one at a time, by the keys and by a press, and back to the line`, async ({ page }) => {
    await opened(page, language)
    const errors = errorsOf(page)
    await points(page)
    await expectPoint(page, w.name, w.points[0], '')
    for (const [at, key] of ([' ', 'ArrowDown', 'PageDown'] as const).entries()) {
      await page.keyboard.press(key)
      await expectPoint(page, w.points[at]!, w.points[at + 1]!, `${at + 1} of 5`)
    }
    await expect(page.locator('.line-by-line__now')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
    await expect(page.locator('.line-by-line__clock')).toHaveText(/^\d+:0[1-9]$/)
    await shot(page, `${language}-points`, ['ink'])
    expect(await violations(page, '.line-by-line')).toEqual([])
    await page.keyboard.press('ArrowLeft')
    await page.locator('.line-by-line__stage').click()
    await page.getByRole('button', { name: 'Next', exact: true }).click()
    await page.keyboard.press(' ')
    await expectPoint(page, w.points[4], null, '5 of 5')
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled()
    await page.keyboard.press('PageUp')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Points' })).toHaveCount(0)
    // On the page at that line, and the points at it when they are opened again.
    await expect(pageOf(page)).toBeFocused()
    await page.keyboard.type('!')
    await expect(pageOf(page).locator('p').nth(4)).toHaveText(`${w.points[3]}!`)
    await points(page)
    await expectPoint(page, `${w.points[3]}!`, w.points[4], '4 of 5')
    await page.keyboard.press('End')
    await page.getByRole('button', { name: 'Close' }).click()
    await points(page)
    await expectPoint(page, w.name, w.points[0], '')
    expect(errors).toEqual([])
  })

  test(`${language}: four filmed in one morning are read one after another, each with its name before it`, async ({ page }) => {
    await opened(page, language)
    const errors = errorsOf(page)
    const names = [w.name, ...w.others.map(([title]) => title)]
    const rows = side(page).locator('.nb-row__open')
    for (const name of names.slice(1)) await rows.filter({ hasText: name }).click({ modifiers: ['ControlOrMeta'] })
    await side(page).getByRole('button', { name: 'Teleprompter' }).click()
    const lens = page.locator('.tp-lens')
    await expect(lens.locator('.tp-cue')).toHaveText(names.map((name) => `[${name}]`))
    // A point is a line of its own, with a full stop or without one.
    await expect(lens.locator('.tp-block').first().locator('.tp-line')).toHaveText([w.name, ...w.points])
    await expect(lens.locator('.tp-line').filter({ hasText: w.others[0][1] })).toHaveCount(1)
    await expect(lens).toContainText('1 of 4')
    const read = (await lens.locator('.tp-scroll').boundingBox())!
    expect(read.width).toBeGreaterThan(1100)
    expect(read.height).toBeGreaterThan(600)
    await shot(page, `${language}-several-read`)
    expect(await violations(page, '.tp-lens')).toEqual([])
    await lens.getByRole('button', { name: 'Next note' }).click()
    await expect(lens).toContainText('2 of 4')
    await page.keyboard.press(']')
    await expect(lens).toContainText('3 of 4')
    await expect(lens.getByRole('button', { name: 'Rehearse timings' })).toHaveCount(0)
    await lens.getByRole('button', { name: 'Play' }).click()
    await expect(lens.getByRole('button', { name: 'Pause' })).toBeVisible()
    await page.mouse.move(700, 500)
    await lens.getByRole('button', { name: 'Pause' }).click()
    // A name opens its note, and Close goes back to the page.
    await lens.getByRole('button', { name: `[${names[1]}]` }).click()
    await expect(lens).toHaveCount(0)
    await expect(pageOf(page)).toContainText(w.others[0][1])
    await rows.filter({ hasText: names[2] }).click({ modifiers: ['ControlOrMeta'] })
    await side(page).getByRole('button', { name: 'Teleprompter' }).click()
    await expect(lens.locator('.tp-cue')).toHaveText([names[1]!, names[2]!].map((name) => `[${name}]`))
    await lens.getByRole('button', { name: 'Close' }).click()
    await expect(pageOf(page)).toContainText(w.others[0][1])
    expect(errors).toEqual([])
  })
}

test('a note that mixes the two languages, and a line longer than the screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await opened(page, 'en')
  await side(page).locator('.nb-row__open').filter({ hasText: MIXED[0] }).click()
  await expect(pageOf(page)).toContainText(MIXED[4]!)
  await points(page)
  await page.keyboard.press(' ')
  const at = async () => (await page.locator('.line-by-line__now').evaluate((line) => getComputedStyle(line).direction))
  expect(await at()).toBe('rtl')
  await page.keyboard.press(' ')
  expect(await at()).toBe('ltr')
  await page.setViewportSize({ width: 900, height: 420 })
  await page.keyboard.press(' ')
  const stage = page.locator('.line-by-line__stage')
  expect(await stage.evaluate((on) => on.scrollHeight > on.clientHeight)).toBe(true)
  await expect(stage).toHaveAttribute('tabindex', '0')
  await shot(page, 'points-long-line', ['ink'])
  expect(await violations(page, '.line-by-line')).toEqual([])
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await page.keyboard.press(' ')
  await expectPoint(page, MIXED[4]!, null, '4 of 4')
})
