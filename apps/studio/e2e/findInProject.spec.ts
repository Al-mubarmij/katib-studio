/**
 * FIND IN PROJECT, at the desk (ADR 0258 point 13; job 42, the night the price changes): 89 found in every
 * place the campaign writes it, those that can still change apart from the one that is out; six posts put on
 * hold before a word is rewritten; 109 put in with its noun; what has to be made again, by whom; and one
 * Undo that takes all of it back. Other people's checks are `findShared.spec.ts`, the phone's
 * `phone-find-in-project.spec.ts`, the tablet's `tablet-find-in-project.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { statusOf, type StudioDocument } from '@katib/core'
import { LANGUAGES, storedPost } from './calendarSeed'
import { PRICE, videoRecords } from './priceNight'
import { findInProject, openPriceNight } from './priceNightSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const group = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const rows = (page: Page, name: string) => group(page, name).locator('.fp-row')
const find = (page: Page) => page.getByRole('textbox', { name: 'Find', exact: true })
const to = (page: Page) => page.getByRole('textbox', { name: 'Replace with' })
const count = (page: Page) => page.locator('.fp-count')
const button = (page: Page, name: string | RegExp) => page.locator('.fp-view').getByRole('button', { name, exact: typeof name === 'string' })
const notice = (page: Page) => page.locator('.notice-toast, [role="status"], [role="alert"]').filter({ hasText: /./ })
const undo = (page: Page) => page.keyboard.press('ControlOrMeta+z')
const words = async (page: Page, id: string) => ((await storedPost(page, id)).sections as { id: string; body: string }[]).map(({ body }) => body).join('\n')
const stageOf = async (page: Page, id: string) => (await storedPost(page, id)).episodeStage
const versionsOf = (page: Page, id: string) =>
  page.evaluate((wanted) => ((JSON.parse(localStorage.getItem('katib.versions.v1') ?? '{}') as Record<string, { snapshot: { sections: { body: string }[] } }[]>)[wanted] ?? []).map(({ snapshot }) => snapshot.sections.map(({ body }) => body).join('\n')), id)
const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: join(folder, `${name}.png`) })
}
const violations = async (page: Page) => {
  await page.waitForTimeout(350)
  const read = await new AxeBuilder({ page }).include('.fp-view').include('.ed-insp').withTags(TAGS).analyze()
  return read.violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html} ${nodes[0]?.failureSummary}`)
}
const theme = async (page: Page, name: 'paper' | 'ink') => {
  await page.emulateMedia({ colorScheme: name === 'paper' ? 'light' : 'dark' })
  await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), name)
}
async function open(page: Page, language: (typeof LANGUAGES)[number], seed?: Parameters<typeof openPriceNight>[2]) {
  await openPriceNight(page, language, seed)
  await page.locator('.project-card').filter({ hasText: PRICE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

const HELD = ['tomorrow', 'why', 'film', 'week', 'boxes', 'cup']

for (const language of LANGUAGES) {
  const w = PRICE[language]
  test(`${language}: the night the price changes`, async ({ page }) => {
    test.setTimeout(120_000)
    await open(page, language)
    await findInProject(page)
    await page.keyboard.type('89', { delay: 40 })
    await expect(count(page)).toHaveText('19 places in 10 pages')

    // Waiting, by day; the one that is out, with no box; and the pages with no stage under their names.
    await expect(rows(page, 'Waiting').locator('.fp-row__name')).toHaveText([...Array<string>(3).fill(w.titles.tomorrow), w.titles.why, ...Array<string>(3).fill(w.titles.film), w.titles.week, w.titles.boxes, w.titles.cup])
    await expect(rows(page, 'Waiting').locator('.fp-row__where')).toHaveText([
      'Caption', 'Caption', 'Comment, Reem', 'Point 4', 'Seen in the film, shot 2Filmed by \u2068Tareq\u2069', 'On screen in the film, shot 2Filmed by \u2068Tareq\u2069', 'Said in the film, shot 2Filmed by \u2068Tareq\u2069', 'In the picture, slide 6Picture by \u2068Dana\u2069', 'Caption', 'Linked to it in Materials',
    ])
    await expect(rows(page, 'Waiting').getByRole('checkbox')).toHaveCount(9)
    await expect(rows(page, 'Published')).toHaveCount(1)
    await expect(group(page, 'Published').getByRole('checkbox')).toHaveCount(0)
    await expect(rows(page, 'Materials')).toHaveCount(1)
    for (const name of ['Brief', w.message, w.email, w.ad]) await expect(rows(page, name).first(), name).toBeVisible()
    // 1890 is not the price, and starts without a tick.
    const inYear = rows(page, w.message).filter({ hasText: '1890' }).getByRole('checkbox')
    await expect(inYear).not.toBeChecked()

    // Read beside the page's facts, and gone to from there.
    await rows(page, 'Waiting').nth(3).locator('.fp-row__go').click()
    const facts = page.locator('.ed-insp')
    await expect(facts).toContainText('X · Thread')
    await expect(facts).toContainText('Queued')
    await expect(facts.getByRole('region', { name: 'Point 4' })).toContainText(w.thread)
    await shot(page, `${language}-found-ink`)
    expect(await violations(page)).toEqual([])
    await theme(page, 'paper')
    await shot(page, `${language}-found-paper`)
    expect(await violations(page)).toEqual([])
    await theme(page, 'ink')

    // HOLD FIRST: six posts wait, whatever they were, and Undo gives each its own stage back.
    await button(page, 'Put 6 on hold').click()
    await expect(notice(page).filter({ hasText: '6 posts put on hold.' }).first()).toBeVisible()
    for (const id of HELD) await expect.poll(() => stageOf(page, id), id).toBe('hold')
    expect(await stageOf(page, 'old')).toBe('published')
    await expect(rows(page, 'Waiting').first()).toContainText('On hold')
    await expect(button(page, 'Put on hold')).toBeDisabled()
    await page.locator('body').click({ position: { x: 700, y: 60 } })
    await undo(page)
    await expect.poll(() => stageOf(page, 'why')).toBe('queued')
    await expect.poll(() => stageOf(page, 'film')).toBe('approved')
    await expect.poll(() => stageOf(page, 'boxes')).toBeUndefined()
    await page.keyboard.press('ControlOrMeta+Shift+z')
    for (const id of HELD) await expect.poll(() => stageOf(page, id), id).toBe('hold')

    // THEN THE NEW WORDS: each way the number is written with what it becomes, and the lines as they will be.
    await to(page).fill(w.to)
    const spelled = page.locator('.fp-writings li').filter({ hasText: language === 'ar' ? 'تسعة وثمانون' : 'Eighty-nine' })
    await expect(spelled.getByRole('textbox')).toHaveValue(language === 'ar' ? 'مئة وتسعة ريالات' : 'One hundred and nine')
    await expect(page.locator('.fp-writings li').filter({ hasText: '89 ريالًا' }).getByRole('textbox')).toHaveValue('109 ريالات')
    await expect(rows(page, 'Waiting').first().locator('ins')).toHaveText(language === 'ar' ? '109 ريالات' : '109')
    // A line that rests on the price has no number to change: its page is only held.
    await expect(rows(page, 'Waiting').filter({ hasText: w.titles.cup }).locator('ins')).toHaveCount(0)
    await shot(page, `${language}-to-ink`)
    expect(await violations(page)).toEqual([])

    await button(page, /^Replace \d+$/).click()
    const told = notice(page).filter({ hasText: '14 places replaced in 8 pages.' }).first()
    await expect(told).toBeVisible()
    await shot(page, `${language}-replaced-ink`)
    // Made again: three of the film, one slide.
    await expect(rows(page, 'To make again')).toHaveCount(4)
    await expect(rows(page, 'To make again').nth(1)).toContainText(w.nowScreen)
    await expect(rows(page, 'To make again').last()).toContainText('Dana')
    await expect.poll(() => words(page, 'tomorrow')).toContain(w.now)
    const other = PRICE[language === 'ar' ? 'en' : 'ar']
    expect(await words(page, 'tomorrow')).toContain(other.now)
    await expect.poll(() => words(page, 'email')).toContain(w.nowSpelled)
    await expect.poll(() => words(page, 'film')).not.toContain('89')
    // Published, the comment, the material and the year stay as they are.
    expect(await words(page, 'old')).toContain('89')
    expect(JSON.stringify((await storedPost(page, 'tomorrow')).comments)).toContain(w.ask)
    expect(JSON.stringify((await storedPost(page, 'cup')).materials)).toContain('89')
    // The comment that stood on 89 stands on 109.
    expect(((await storedPost(page, 'tomorrow')).comments as { anchor: object }[])[0]!.anchor).toMatchObject({ quote: '109', state: 'attached' })
    // Each page kept as it was before and as it is now.
    const kept = await versionsOf(page, 'week')
    expect(kept.filter((text) => text.includes(w.slide))).toHaveLength(1)
    expect(kept.filter((text) => text.includes('109'))).toHaveLength(1)
    await expect(count(page)).toHaveText('5 places in 4 pages')

    // ONE UNDO, from the notice, and Redo by its key.
    await told.getByRole('button', { name: 'Undo' }).click()
    await expect(count(page)).toHaveText('19 places in 10 pages')
    for (const id of ['tomorrow', 'why', 'film', 'week', 'email', 'ad']) await expect.poll(() => words(page, id), id).not.toContain('109')
    await expect(rows(page, 'To make again')).toHaveCount(0)
    await expect(rows(page, 'Waiting').getByRole('checkbox', { checked: true })).toHaveCount(9)
    // Their stage was another step.
    expect(await stageOf(page, 'film')).toBe('hold')
    await page.locator('body').click({ position: { x: 700, y: 60 } })
    await page.keyboard.press('ControlOrMeta+Shift+z')
    await expect(count(page)).toHaveText('5 places in 4 pages')
    await expect.poll(() => words(page, 'why')).toContain('109')
    await expect(rows(page, 'To make again')).toHaveCount(4)

    // Into tomorrow's post from what somebody wrote beside its price, which no change touches (C9-8); and back to
    // the list as it was.
    await rows(page, 'Not changed').filter({ hasText: w.ask }).locator('.fp-row__go').dblclick()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expect(page.locator('.ProseMirror').first()).toContainText(w.now)
    await findInProject(page)
    await expect(find(page)).toHaveValue('89')
    await expect(count(page)).toHaveText('5 places in 4 pages')
  })
}

test('the keyboard alone: from place to place, ticked and opened, and one group or one place let be', async ({ page }) => {
  const w = PRICE.en
  await open(page, 'en')
  await findInProject(page)
  await page.keyboard.type('89')
  await expect(count(page)).toHaveText('19 places in 10 pages')
  const first = rows(page, 'Waiting').first()
  // One stop: the box, then the line.
  await first.getByRole('checkbox').focus()
  await page.keyboard.press('ArrowDown')
  await expect(rows(page, 'Waiting').nth(1).getByRole('checkbox')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(rows(page, 'Waiting').nth(1).getByRole('checkbox')).not.toBeChecked()
  // The comment has no box: its line takes the focus, and the next line after it.
  await page.keyboard.press('ArrowDown')
  await expect(rows(page, 'Waiting').nth(2).locator('.fp-row__go')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(rows(page, 'Waiting').nth(3).locator('.fp-row__go')).toBeFocused()
  await expect(page.locator('.ed-insp')).toContainText(w.thread)
  // All of a group, and all but one of it.
  const all = page.getByRole('checkbox', { name: 'All of Waiting' })
  expect(await all.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true)
  await all.focus()
  await page.keyboard.press('Space')
  await expect(rows(page, 'Waiting').getByRole('checkbox', { checked: true })).toHaveCount(9)
  await page.keyboard.press('Space')
  await expect(rows(page, 'Waiting').getByRole('checkbox', { checked: true })).toHaveCount(0)
  await expect(button(page, 'Put on hold')).toBeDisabled()
  // Only what is ticked is replaced.
  await rows(page, 'Waiting').nth(3).getByRole('checkbox').check()
  for (const name of ['Brief', w.message, w.email, w.ad]) {
    const whole = page.getByRole('checkbox', { name: `All of ${name}` })
    await whole.check()
    await whole.uncheck()
  }
  await to(page).fill('109')
  await button(page, /^Replace \d+$/).click()
  await expect(notice(page).filter({ hasText: '1 place replaced in 1 page.' }).first()).toBeVisible()
  await expect.poll(() => words(page, 'why')).toContain('109')
  expect(await words(page, 'tomorrow')).not.toContain('109')
  // Return on a line opens its page.
  await rows(page, 'Waiting').first().locator('.fp-row__go').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.ProseMirror').first()).toContainText(w.caption)
})

test('one part of the project alone, words that are nowhere, and Arabic by its letters', async ({ page }) => {
  await open(page, 'ar')
  await findInProject(page)
  await page.keyboard.type('89')
  await expect(count(page)).toHaveText('19 places in 10 pages')
  const look = page.getByRole('combobox', { name: 'Look in' })
  await look.selectOption('Calendar')
  await expect(count(page)).toHaveText('11 places in 7 posts')
  await expect(rows(page, 'Brief')).toHaveCount(0)
  await look.selectOption('Brief')
  await expect(count(page)).toHaveText('1 place')
  await look.selectOption('Whole project')
  await find(page).fill('no such words')
  await expect(count(page)).toHaveText('0 places')
  await find(page).fill('أشخاص')
  await expect(count(page)).toHaveText('0 places')
  // With no hamza and no marks, as Find reads it.
  await find(page).fill('الاربعاء')
  await expect(rows(page, 'Waiting').first()).toContainText('الأربعاء')
  // The digits of the project are read in any script.
  await find(page).fill('٨٩')
  await expect(count(page)).toHaveText('19 places in 10 pages')
})

test('a page set to Final is not changed with the rest; ticked, it is Revised once its words are replaced, and Final again when they are back', async ({ page }) => {
  await open(page, 'en', { final: 'email' })
  await findInProject(page)
  await page.keyboard.type('89')
  await expect(rows(page, PRICE.en.email).first()).toBeVisible()
  const status = async () => statusOf((await storedPost(page, 'email')) as unknown as StudioDocument)
  expect(await status()).toBe('final')
  await to(page).fill('109')
  const passed = rows(page, 'Not changed').filter({ hasText: PRICE.en.email }).filter({ hasText: 'Final' })
  await expect(passed.first()).toBeVisible()
  for (const box of await passed.getByRole('checkbox').all()) await expect(box).not.toBeChecked()
  await button(page, /^Replace \d+$/).click()
  await expect(count(page)).not.toHaveText('19 places in 10 pages')
  expect(await status()).toBe('final')
  await passed.first().getByRole('checkbox').check()
  await button(page, 'Replace 1').click()
  await expect.poll(status).toBe('revised')
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  await expect.poll(status).toBe('final')
})

test('a video: its script, its title and the words on its screen, and nothing to hold', async ({ page }) => {
  await openPriceNight(page, 'en', {}, videoRecords())
  await page.locator('.project-card').filter({ hasText: PRICE.en.project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await findInProject(page)
  await page.keyboard.type('89')
  await expect(count(page)).toHaveText('5 places in 1 page')
  await expect(page.locator('.fp-view h2')).toHaveText(['What 89 riyals buys'])
  await expect(button(page, /hold/)).toHaveCount(0)
  await shot(page, 'video')
  await to(page).fill('109')
  await button(page, /^Replace \d+$/).click()
  await expect(count(page)).toHaveText('0 places')
  await undo(page)
  await expect(count(page)).toHaveText('5 places in 1 page')
  // Each opens where it is written.
  await rows(page, 'What 89 riyals buys').filter({ hasText: 'Description' }).locator('.fp-row__go').dblclick()
  await expect(page.getByRole('heading', { level: 1, name: 'Packaging' })).toBeVisible()
  await findInProject(page)
  await rows(page, 'What 89 riyals buys').filter({ hasText: 'On-screen text' }).locator('.fp-row__go').dblclick()
  await expect(page.getByRole('heading', { name: /On-screen text/ }).first()).toBeVisible()
})

test('two hundred pages, a long one among them, are looked through while the writer types', async ({ page, browserName }) => {
  test.setTimeout(120_000)
  await open(page, 'ar', { more: 190 })
  await findInProject(page)
  await page.evaluate(() => {
    const seen = { worst: 0, last: performance.now() }
    Object.assign(window, { gaps: seen })
    const tick = () => {
      const now = performance.now()
      seen.worst = Math.max(seen.worst, now - seen.last)
      seen.last = now
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await page.keyboard.type('89 ريال', { delay: 90 })
  await expect(count(page)).toContainText(/places in/)
  const worst = await page.evaluate(() => (window as unknown as { gaps: { worst: number } }).gaps.worst)
  console.log(`MEASURE ${browserName}: the longest time the page was held while typing, ${Math.round(worst)} ms; ${await count(page).textContent()}`)
  expect(worst).toBeLessThan(500)
})
