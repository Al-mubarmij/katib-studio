/**
 * FILMS AND STORIES, at the desk (ADR 0258; job 22): the reel and the stories as a table on the page, written
 * and moved by the keyboard alone, the seconds that push the later shots, the frame beside it stepped
 * through, the prompter with the words to say and nothing else, and the page the person who films gets.
 * The phone's checks are `phone-film.spec.ts`, the tablet's `tablet-film.spec.ts`, and other people's
 * `filmShared.spec.ts`.
 */
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { LANGUAGES, storedPost } from './calendarSeed'
import { FILM, openFilm } from './filmSeed'
import { extractZip } from './helpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const times = (page: Page) => page.locator('.ProseMirror .tr-time')
const starts = (page: Page) => times(page).locator('.tr-start__at').allTextContents()
const lengths = (page: Page) => times(page).locator('.tr-start__for').allTextContents()
const cell = (page: Page, id: string) => page.locator(`.ProseMirror [data-section-id="${id}"]`)
const cells = (page: Page, column: number) => page.locator(`.ProseMirror .tr-cell--${column}`)
const wordsIn = (page: Page, column: number) => cells(page, column).evaluateAll((all) => all.map((one) => [...one.querySelectorAll('p')].map((line) => line.textContent.trim()).join('\n\n')))
const orderOf = (page: Page) => page.locator('.ProseMirror [data-section-id]').evaluateAll((all) => all.map((one) => one.getAttribute('data-section-id')))
const caretCell = (page: Page) => page.evaluate(() => document.getSelection()?.anchorNode?.parentElement?.closest('[data-section-id]')?.getAttribute('data-section-id'))
const selected = (page: Page) => page.evaluate(() => document.getSelection()!.toString())
const fact = (page: Page, label: string) => page.locator('.ed-insp .ed-insp-row').filter({ has: page.getByText(label, { exact: true }) }).locator('.ed-insp-val')
const settle = (page: Page) => page.waitForTimeout(150)
const press = async (page: Page, ...keys: string[]) => {
  for (const key of keys) {
    await page.keyboard.press(key)
    await settle(page)
  }
}
const type = (page: Page, words: string) => page.keyboard.type(words, { delay: 15 })
/** The caret in a cell, at the end of its words or at the start. */
async function caretIn(page: Page, id: string, where: 'start' | 'end' = 'end') {
  await cell(page, id).locator('p').last().click()
  await cell(page, id).evaluate((part, end) => {
    const lines = part.querySelectorAll('p')
    const range = document.createRange()
    range.selectNodeContents(end ? lines[lines.length - 1]! : lines[0]!)
    range.collapse(!end)
    const selection = document.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
  }, where === 'end')
  await settle(page)
}
const undo = async (page: Page) => {
  await settle(page)
  await page.keyboard.press('ControlOrMeta+z')
  await settle(page)
}
const save = (page: Page) => page.keyboard.press('ControlOrMeta+s')
type Stored = { role: string; body: string; plannedSeconds?: number; speaker?: string }[]
const stored = async (page: Page, id: string) => (await storedPost(page, id)).sections as Stored

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const violations = async (page: Page, where: string[] = ['.feed', '.ed-insp', '.ProseMirror']) => {
  // The colours of a theme just changed are on their way for a moment.
  await page.waitForTimeout(350)
  const read = where.reduce((all, one) => all.include(one), new AxeBuilder({ page })).withTags(TAGS)
  return (await read.analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html} ${nodes[0]?.failureSummary}`)
}
const paper = async (page: Page) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'paper'))
}

for (const language of LANGUAGES) {
  const w = FILM[language]
  const arabic = language === 'ar'
  const START = ['0:00', '0:03', '0:08', '0:14', '0:18']

  test(`${language}: a film written before the table opens as its rows, with every word of it`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', ({ message }) => !message.includes('due to access control checks') && errors.push(message))
    await openFilm(page, language)
    expect(await starts(page)).toEqual(START)
    expect(await lengths(page)).toEqual(w.shots.map(([seconds]) => `${seconds} s`))
    for (const column of [1, 2, 3]) expect(await wordsIn(page, column)).toEqual(w.shots.map((one) => one[column]))
    await expect(page.locator('.tr-col')).toHaveText([...w.heads])
    await expect(cell(page, 'cap').locator('h2')).toBeVisible()

    // The columns run from the side the film is read from, and each cell's words from their own.
    const boxes = await Promise.all([times(page).first(), cells(page, 1).first(), cells(page, 2).first(), cells(page, 3).first()].map((one) => one.boundingBox()))
    const across = boxes.map((box) => box!.x)
    expect(across).toEqual([...across].sort((a, b) => (arabic ? b - a : a - b)))
    expect(new Set(boxes.map((box) => Math.round(box!.y))).size).toBe(1)
    // The row's buttons stand past its end, and never on a cell.
    const [last, tools] = await Promise.all([cells(page, 3).first().boundingBox(), cells(page, 3).first().locator('.ed-section-tools').boundingBox()])
    expect(arabic ? tools!.x + tools!.width <= last!.x + 1 : tools!.x >= last!.x + last!.width - 1).toBe(true)
    const side = (id: string) => cell(page, id).locator('p').first().evaluate((line) => getComputedStyle(line).direction)
    expect([await side('a5'), await side('b5')]).toEqual(arabic ? ['rtl', 'ltr'] : ['ltr', 'rtl'])

    // A table, to a screen reader: its rows, and each cell by its column and when it is.
    const table = page.getByRole('table', { name: 'Shots' })
    await expect(table).toHaveCount(1)
    await expect(page.getByRole('columnheader')).toHaveText([...w.heads])
    await expect(page.getByRole('cell', { name: 'Said, 0:08' })).toHaveAttribute('data-section-id', 'c3')
    const owned = await page.locator('[aria-owns]').evaluateAll((all) => all.flatMap((one) => one.getAttribute('aria-owns')!.split(' ')).filter((id) => document.querySelectorAll(`#${CSS.escape(id)}`).length !== 1))
    expect(owned).toEqual([])

    // The shot the caret is in: its seconds, how long its words take, and who says them.
    await caretIn(page, 'b3')
    await expect(page.locator('.ed-insp h3').first()).toHaveText('Shot 3')
    await expect(page.locator('.ed-insp').getByLabel('Seconds')).toHaveValue('6')
    await expect(fact(page, 'Said aloud').first()).toHaveText(/^≈ \d s$/)
    await expect(page.locator('.ed-insp').getByRole('combobox', { name: 'Said by' })).toHaveValue(w.speaker)
    await expect(page.locator('.ed-statusbar')).toContainText('5 shots · 0:22')

    // The frame beside it has the words on screen alone, and the way to the shot before and after.
    const film = page.locator('.feed-film')
    await expect(film.locator('.feed-film__words')).toHaveText(w.shots[2][2])
    await expect(film).not.toContainText(w.shots[2][1])
    await expect(page.locator('.feed-steps')).toContainText('0:08, 3 of 5')
    await page.mouse.move(5, 5)
    await shot(page, `film-${language}-ink`)
    expect(await violations(page)).toEqual([])
    await paper(page)
    await shot(page, `film-${language}-paper`)
    expect(await violations(page)).toEqual([])
    expect(errors).toEqual([])
  })

  test(`${language}: a reel written by the keyboard alone, its seconds pushing the shots after them`, async ({ page }) => {
    await openFilm(page, language, { empty: true })
    await caretIn(page, 'a1')
    // Tab across and, after the last cell, to the next shot; Return to the next shot from any cell.
    for (const [at, [, seen, screen, said]] of w.shots.entries()) {
      await type(page, seen)
      await press(page, 'Tab')
      await type(page, screen)
      if (said || at % 2 === 0) {
        await press(page, 'Tab')
        if (said) await type(page, said)
        if (at < 4) await press(page, at % 2 === 0 ? 'Tab' : 'Enter')
      } else await press(page, 'Enter')
    }
    await expect(times(page)).toHaveCount(5)
    for (const column of [1, 2, 3]) expect(await wordsIn(page, column)).toEqual(w.shots.map((one) => one[column]))
    // No seconds are typed: what is said gives its own, about, and nothing after a silent shot can say.
    expect((await starts(page))[0]).toBe('0:00')
    expect((await starts(page))[1]).toBe('—')

    // The seconds, from the shot's own field.
    const field = page.locator('.ed-insp').getByLabel('Seconds')
    const secondsOf = async (at: number) => {
      await times(page).nth(at).locator('.tr-start').click()
      await expect(page.locator('.ed-insp h3').first()).toHaveText(`Shot ${at + 1}`)
      await expect(field).toBeFocused()
      await settle(page)
    }
    for (const [at, [seconds]] of w.shots.entries()) {
      await secondsOf(at)
      await page.keyboard.type(at === 1 ? '0:05' : String(seconds))
      await press(page, 'Enter')
    }
    expect(await starts(page)).toEqual(START)
    await expect(page.locator('.ed-statusbar')).toContainText('5 shots · 0:22')
    await expect(fact(page, 'Length').first()).toHaveText('0:22')
    // One in the middle grows, and the later ones start later.
    await secondsOf(1)
    await page.keyboard.type('8')
    await press(page, 'Enter')
    expect(await starts(page)).toEqual(['0:00', '0:03', '0:11', '0:17', '0:21'])
    // What is not a length is not kept.
    await secondsOf(1)
    await page.keyboard.type('soon')
    await press(page, 'Enter')
    await expect(page.locator('.ed-insp')).toContainText('Type seconds like 6, or a time like 0:06.')
    expect(await starts(page)).toEqual(['0:00', '0:03', '0:11', '0:17', '0:21'])
    await save(page)
    await expect.poll(async () => (await stored(page, 'film')).filter(({ role }) => role === 'said').map(({ plannedSeconds }) => plannedSeconds)).toEqual([3, 8, 6, 4, 4])
  })

  test(`${language}: the stories written by the keyboard alone`, async ({ page }) => {
    await openFilm(page, language, { stories: true })
    // Every row taken out but the first, whose words are typed over.
    await expect(page.locator('.tr-col')).toHaveText([w.story, ...w.heads.slice(1), w.tap])
    for (const column of [1, 2, 3, 4]) expect(await wordsIn(page, column)).toEqual(w.stories.map((one) => one[column - 1]))
    expect(await starts(page)).toEqual(['1', '2', '3'])
    expect((await lengths(page)).join('')).toBe('')
    await expect(page.locator('.ed-insp').getByLabel('Seconds')).toHaveCount(0)
    await caretIn(page, 'sa1')
    await expect(page.locator('.ed-insp h3').first()).toHaveText('Story 1')
    await expect(page.locator('.feed-film__tap')).toHaveText(w.stories[0][3])
    // From its last cell, a fourth.
    await caretIn(page, 'sd3')
    await press(page, 'Tab')
    await expect(times(page)).toHaveCount(4)
    for (const [column, words] of w.stories[1].entries()) {
      if (words) await type(page, words)
      if (column < 3) await press(page, 'Tab')
    }
    expect(await Promise.all([1, 2, 3, 4].map(async (column) => (await wordsIn(page, column))[3]))).toEqual([...w.stories[1]])
    await page.mouse.move(5, 5)
    await shot(page, `stories-${language}-ink`)
    expect(await violations(page)).toEqual([])
    await expect(page.locator('.ed-statusbar')).toContainText('4 stories')
  })

  test(`${language}: Tab, Return, the arrows and Backspace at the first cell, a middle one and the last`, async ({ page }) => {
    await openFilm(page, language)
    // Across, on all the words of the next cell; back; and from the last cell to the next shot.
    await caretIn(page, 'a2')
    await press(page, 'Tab')
    expect([await caretCell(page), await selected(page)]).toEqual(['b2', w.shots[1][2]])
    await press(page, 'Tab', 'Tab')
    expect(await caretCell(page)).toBe('a3')
    await press(page, 'Shift+Tab')
    expect(await caretCell(page)).toBe('c2')
    await press(page, 'Shift+Tab', 'Shift+Tab')
    expect(await caretCell(page)).toBe('a2')
    // An empty cell is a cell like the others, and takes words.
    await caretIn(page, 'b1')
    await press(page, 'Tab')
    expect(await caretCell(page)).toBe('c1')
    await type(page, '!')
    expect((await wordsIn(page, 3))[0]).toBe('!')
    await press(page, 'Backspace')
    await expect(times(page)).toHaveCount(5)

    // Shift and Return break the line; four of them, and the row is as tall as its tallest cell.
    await caretIn(page, 'b2')
    for (const line of ['1', '2', '3']) {
      await page.keyboard.press('Shift+Enter')
      await type(page, line)
    }
    await expect(times(page)).toHaveCount(5)
    const [tall, beside, under] = await Promise.all(['b2', 'c2', 'b3'].map(async (id) => (await cell(page, id).boundingBox())!))
    expect(Math.abs(tall!.height - beside!.height)).toBeLessThan(2)
    expect(under!.y).toBeGreaterThanOrEqual(tall!.y + tall!.height - 1)
    // The arrows go by lines in a cell, and up and down its column.
    await press(page, 'ArrowUp')
    expect(await caretCell(page)).toBe('b2')
    await press(page, 'ArrowDown', 'ArrowDown')
    expect(await caretCell(page)).toBe('b3')
    await press(page, 'ArrowUp')
    expect(await caretCell(page)).toBe('b2')

    // Return at the first cell, in the middle of its words, starts the next shot and divides nothing.
    await caretIn(page, 'a1', 'start')
    await press(page, 'Enter')
    await expect(times(page)).toHaveCount(6)
    expect((await wordsIn(page, 1)).slice(0, 3)).toEqual([w.shots[0][1], '', w.shots[1][1]])
    await type(page, 'x')
    expect((await wordsIn(page, 1))[1]).toBe('x')
    // In one with nothing in it Return does nothing, and Backspace takes the row away.
    await press(page, 'Backspace', 'Enter')
    await expect(times(page)).toHaveCount(6)
    await press(page, 'Backspace')
    await expect(times(page)).toHaveCount(5)
    expect(await caretCell(page)).toBe('c1')
    // At the start of a cell with words, Backspace joins nothing.
    await caretIn(page, 'b3', 'start')
    await press(page, 'Backspace')
    expect(await orderOf(page)).toHaveLength(16)
    expect((await wordsIn(page, 2))[2]).toBe(w.shots[2][2])
    // At the last cell of the last shot, Return adds one more, after it and before the caption.
    await caretIn(page, 'c5')
    await press(page, 'Enter')
    await expect(times(page)).toHaveCount(6)
    const order = await orderOf(page)
    expect([order.indexOf('c5'), order.indexOf('cap')]).toEqual([14, 18])
  })

  test(`${language}: a shot moved by its time and by the chord, taken out, and added, whole each time and back with one Undo`, async ({ page }) => {
    await openFilm(page, language)
    const start = await orderOf(page)
    const row = (at: number) => [`a${at}`, `b${at}`, `c${at}`]
    const moved = [...row(1), ...row(3), ...row(2), ...row(4), ...row(5), 'cap']
    await caretIn(page, 'a1')
    const target = (await times(page).nth(1).boundingBox())!
    const held = (await times(page).nth(2).locator('.tr-start').boundingBox())!
    await page.mouse.move(held.x + held.width / 2, held.y + held.height / 2)
    await page.mouse.down()
    await page.mouse.move(target.x + target.width / 2, target.y + 4, { steps: 8 })
    await expect(page.locator('.row-landing')).toBeVisible()
    await shot(page, `film-${language}-drag`)
    await page.mouse.up()
    await expect.poll(() => orderOf(page)).toEqual(moved)
    expect(await starts(page)).toEqual(['0:00', '0:03', '0:09', '0:14', '0:18'])
    await undo(page)
    expect(await orderOf(page)).toEqual(start)

    // By the chord from any of its cells, the caret staying in its words.
    await caretIn(page, 'c3')
    await page.keyboard.press('Control+Meta+ArrowUp')
    await expect.poll(() => orderOf(page)).toEqual(moved)
    expect(await caretCell(page)).toBe('c3')
    await undo(page)
    expect(await orderOf(page)).toEqual(start)

    // Taken out by its ×: the three go, one entry in Cuts, and Undo brings the three back.
    await caretIn(page, 'b3')
    await cell(page, 'c3').hover()
    await page.locator('.ProseMirror .tr-cell.is-row').getByRole('button', { name: /^Remove/ }).first().click()
    await expect.poll(() => orderOf(page)).toEqual(start.filter((id) => !row(3).includes(id!)))
    await undo(page)
    await expect.poll(() => orderOf(page)).toEqual(start)

    // One more after it by the +, the caret in its first cell.
    await caretIn(page, 'b3')
    await cell(page, 'c3').hover()
    await page.locator('.ProseMirror .tr-cell.is-row').getByRole('button', { name: /^Add/ }).first().click()
    await expect(times(page)).toHaveCount(6)
    await settle(page)
    await type(page, 'x')
    expect((await wordsIn(page, 1))[3]).toBe('x')
  })

  test(`${language}: several cells copied, cut, pasted and typed over, their rows standing`, async ({ page }) => {
    await openFilm(page, language)
    const start = await orderOf(page)
    /** From the start of one cell to the end of another. */
    const across = async (from: string, to: string) => {
      await caretIn(page, from, 'start')
      await page.evaluate(([, last]) => {
        const lines = document.querySelectorAll(`[data-section-id="${last}"] p`)
        const selection = document.getSelection()!
        selection.extend(lines[lines.length - 1]!, lines[lines.length - 1]!.childNodes.length)
      }, [from, to])
      await settle(page)
    }
    // Typed over: the words go and the cells stay.
    await across('a2', 'b3')
    await type(page, 'z')
    expect(await orderOf(page)).toEqual(start)
    expect((await wordsIn(page, 1)).slice(0, 4)).toEqual([w.shots[0][1], 'z', '', w.shots[3][1]])
    expect((await wordsIn(page, 3))[2]).toBe(w.shots[2][3])
    await undo(page)
    await undo(page)
    for (const column of [1, 2, 3]) expect(await wordsIn(page, column)).toEqual(w.shots.map((one) => one[column]))
    // Backspace is the same.
    await across('a2', 'c2')
    await press(page, 'Backspace')
    expect(await orderOf(page)).toEqual(start)
    expect((await wordsIn(page, 3))[1]).toBe('')
    await undo(page)

    // Two shots cut whole go whole, and pasted after another come with their seconds and who says them.
    await across('a2', 'c3')
    await press(page, 'ControlOrMeta+x')
    await expect(times(page)).toHaveCount(3)
    await caretIn(page, 'b4')
    await press(page, 'ControlOrMeta+v')
    await expect(times(page)).toHaveCount(5)
    const turned = [0, 3, 1, 2, 4]
    for (const column of [1, 2, 3]) expect(await wordsIn(page, column)).toEqual(turned.map((at) => w.shots[at]![column]))
    expect(await lengths(page)).toEqual(turned.map((at) => `${w.shots[at]![0]} s`))
    await save(page)
    await expect.poll(async () => (await stored(page, 'film')).filter(({ speaker }) => speaker).map(({ body, speaker }) => [body, speaker])).toEqual([[w.shots[2][3], w.speaker]])
  })

  test(`${language}: the frame stepped through, by the pointer and by the keyboard`, async ({ page }) => {
    await openFilm(page, language)
    await caretIn(page, 'a1')
    const next = page.getByRole('button', { name: 'Next shot' })
    const back = page.getByRole('button', { name: 'Previous shot' })
    await expect(back).toHaveAttribute('aria-disabled', 'true')
    for (const at of [1, 2, 3, 4]) {
      await next.click()
      await expect(page.locator('.feed-steps')).toContainText(`${START[at]}, ${at + 1} of 5`)
      await expect(page.locator('.feed-film__words')).toHaveText(w.shots[at]![2])
      await expect(page.locator('.ed-insp h3').first()).toHaveText(`Shot ${at + 1}`)
    }
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await back.focus()
    await press(page, 'Enter')
    await expect(back).toBeFocused()
    await expect(page.locator('.feed-steps')).toContainText('4 of 5')
    // The caption is at its foot, cut as the feed cuts it.
    await expect(page.locator('.feed-film .feed-words')).toContainText(w.caption.split('\n')[0]!.slice(0, 20))
  })

  test(`${language}: the prompter has the words to say and nothing else`, async ({ page }) => {
    await openFilm(page, language)
    await caretIn(page, 'c2')
    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('Teleprompter')
    await page.getByRole('option', { name: 'Teleprompter', exact: true }).click()
    const prompter = page.locator('.tp-stage')
    await expect(prompter).toBeVisible()
    await expect(prompter).toContainText(w.shots[1][3])
    const bare = (words: string) => words.replace(/\s+/g, '')
    const read = bare((await prompter.textContent())!)
    for (const [, seen, , said] of w.shots) {
      if (said) expect(read).toContain(bare(said))
      expect(read).not.toContain(bare(seen))
    }
    expect(read).not.toContain(bare(w.caption.slice(0, 20)))
    await shot(page, `film-${language}-prompter`)
  })

  test(`${language}: the Outline has a line to each shot`, async ({ page }) => {
    await openFilm(page, language)
    await page.keyboard.press('ControlOrMeta+Shift+k')
    const lines = page.locator('.ed-outline-row')
    await expect(lines).toHaveCount(6)
    await expect(lines.nth(2)).toContainText(`${w.one} 3`)
    await expect(lines.nth(2)).toContainText(w.shots[2][1])
    await shot(page, `film-${language}-outline`)
  })

  test(`${language}: the page to film from, on a phone and in Word`, async ({ page }) => {
    await openFilm(page, language)
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    const item = page.getByRole('checkbox', { name: /Films to shoot/ })
    await expect(item).toBeChecked()
    await item.scrollIntoViewIfNeeded()
    await shot(page, `film-${language}-hand-off`)
    const saved = page.waitForEvent('download')
    await page.getByRole('button', { name: /^Hand off|^Make the folder|^Download/ }).last().click()
    const out = test.info().outputPath('folder')
    const zip = test.info().outputPath('folder.zip')
    await (await saved).saveAs(zip)
    extractZip(zip, out)
    const files = readdirSync(out, { recursive: true }).map((file) => String(file).normalize('NFC')).filter((file) => /films|الأفلام/.test(file))
    expect(files).toHaveLength(2)
    const [html, docx] = [files.find((file) => file.endsWith('.html'))!, files.find((file) => file.endsWith('.docx'))!]

    const read = await page.context().newPage()
    await read.goto(`file://${join(out, html)}`)
    // The stories go out the day before the reel.
    await expect(read.locator('h2')).toHaveText([w.storiesTitle, w.title])
    const reel = read.locator('.film').nth(1)
    expect(await reel.locator('tbody tr').evaluateAll((all) => all.map((row) => row.querySelector('th bdi')!.textContent))).toEqual(START)
    await expect(reel.locator('tbody tr').nth(2)).toContainText(w.speaker)
    await expect(reel.locator('tbody tr').nth(2)).toContainText(w.shots[2][3])
    await expect(read.locator('body')).not.toContainText(w.caption.slice(0, 20))
    const size = (of: string) => reel.locator(of).first().evaluate((one) => parseFloat(getComputedStyle(one).fontSize))
    expect(await size('td.largest')).toBeGreaterThan(await size('td.words'))
    const clean = async () => (await new AxeBuilder({ page: read }).withTags(TAGS).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
    await read.setViewportSize({ width: 1240, height: 860 })
    await shot(read, `film-${language}-page`)
    expect(await clean()).toEqual([])
    // On a phone a shot is a block, the words to say at arm's length, and nothing goes sideways.
    await read.setViewportSize({ width: 390, height: 844 })
    expect(await size('td.largest')).toBeGreaterThanOrEqual(32)
    expect(await read.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await reel.scrollIntoViewIfNeeded()
    await reel.evaluate((one) => one.scrollIntoView())
    await shot(read, `film-${language}-page-on-a-phone`)
    expect(await clean()).toEqual([])
    await read.close()

    extractZip(join(out, docx), test.info().outputPath('word'))
    const word = readFileSync(test.info().outputPath('word/word/document.xml'), 'utf8')
    for (const words of [w.shots[2][1], w.shots[2][2], w.shots[2][3], w.stories[0][3], w.speaker]) expect(word).toContain(words)
    expect(word.match(/<w:sectPr/g)).toHaveLength(2)
    expect(/<w:bidiVisual\/>/.test(word)).toBe(arabic)
  })
}

test('an Insert, a division and a join are of a whole shot', async ({ page }) => {
  await openFilm(page, 'en')
  await caretIn(page, 'b2')
  await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Part of the post' }).hover()
  await page.getByRole('menuitem', { name: 'Shot', exact: true }).click()
  await expect(times(page)).toHaveCount(6)
  await settle(page)
  await type(page, 'new')
  expect((await wordsIn(page, 1))[2]).toBe('new')
  await undo(page)
  await undo(page)
  await expect(times(page)).toHaveCount(5)

  // Divided in its said words: the first keeps what is seen, and the second says the rest.
  await caretIn(page, 'c3', 'start')
  for (let step = 0; step < 9; step += 1) await page.keyboard.press('ArrowRight')
  await settle(page)
  await press(page, 'Alt+Meta+KeyK')
  await expect(times(page)).toHaveCount(6)
  expect((await wordsIn(page, 3)).slice(2, 4)).toEqual(['Order now', 'and we roast it for you tomorrow.'])
  expect((await wordsIn(page, 1)).slice(2, 4)).toEqual([FILM.en.shots[2][1], ''])
  await caretIn(page, 'c3')
  await press(page, 'Alt+Shift+Meta+KeyK')
  await expect(times(page)).toHaveCount(5)
  expect((await wordsIn(page, 3))[2]!.replace(/\s+/g, ' ')).toBe(FILM.en.shots[2][3])
})

test('a shot taken out is one Cut, whole when it is restored, and is found and named by its number', async ({ page }) => {
  const w = FILM.en
  await openFilm(page, 'en')
  const start = await orderOf(page)
  await caretIn(page, 'b3')
  await expect(page.locator('.ed-insp').getByRole('button', { name: /keyword/i }).first()).toHaveAccessibleName(/Shot 3, On screen/)
  await cell(page, 'c3').hover()
  await page.locator('.ProseMirror .tr-cell.is-row').getByRole('button', { name: /^Remove/ }).first().click()
  await expect(times(page)).toHaveCount(4)
  // The post's own line in the project holds its shots, each once, and its Cuts.
  await page.getByRole('button', { name: 'Navigator', exact: true }).click()
  await page.getByRole('treeitem', { name: /^Calendar/ }).first().focus()
  await page.keyboard.press('ArrowRight')
  const line = (words: RegExp) => page.getByRole('treeitem').filter({ hasText: words })
  await expect(line(/^Shot \d/)).toHaveCount(4)
  await line(/^Cuts/).click()
  const cut = page.locator('.ed-cuts-item')
  await expect(cut).toHaveCount(1)
  await expect(cut).toContainText('Shot 3')
  await expect(cut).toContainText(w.shots[2][1].slice(0, 20))
  await cut.getByRole('button', { name: 'Restore', exact: true }).click()
  await expect.poll(() => orderOf(page)).toEqual(start)
  expect(await lengths(page)).toEqual(w.shots.map(([seconds]) => `${seconds} s`))
  await expect(line(/^Shot \d/)).toHaveCount(5)

  // Find goes through every column, in the order they are read.
  await page.keyboard.press('ControlOrMeta+f')
  await page.getByRole('textbox', { name: /^Find/ }).first().fill('tomorrow')
  await expect(page.locator('.ProseMirror [class*="find"]')).toHaveCount(2)
})

test('who says a shot is offered from the film, and a name written another way is renamed on every one', async ({ page }) => {
  await openFilm(page, 'en')
  const who = page.locator('.ed-insp').getByRole('combobox', { name: 'Said by' })
  await caretIn(page, 'a2')
  await expect(who).toHaveValue('')
  await who.click()
  await page.getByRole('option', { name: 'Hala' }).click()
  await expect(who).toHaveValue('Hala')
  await save(page)
  await expect.poll(async () => (await stored(page, 'film')).filter(({ speaker }) => speaker).map(({ role, speaker }) => [role, speaker])).toEqual([['said', 'Hala'], ['said', 'Hala']])
})
