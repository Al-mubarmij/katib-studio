/**
 * CAROUSELS, at the desk (ADR 0258): seven slides on the page with the open one beside them, written with
 * Return, divided and joined, moved by the number, the strip and the chord with one Undo each, and
 * the two files the designer gets. The phone's checks are `phone-carousel.spec.ts`, the tablet's
 * `tablet-carousel.spec.ts`, and other people's `carouselShared.spec.ts`.
 */
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { CAFE, LANGUAGES, storedPost } from './calendarSeed'
import { CAROUSEL, openCarousel } from './carouselSeed'
import { extractZip } from './helpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const rows = (page: Page) => page.locator('.ProseMirror .sl-row')
const strip = (page: Page) => page.locator('.feed-strip')
const place = (page: Page) => page.locator('.feed-slide__place')
const orderOf = (page: Page) => rows(page).evaluateAll((all) => all.map((row) => row.getAttribute('data-section-id')))
const numbers = (page: Page) => rows(page).locator('.sl-number').allTextContents()
const thumb = (page: Page, at: number) => strip(page).getByRole('button', { name: `Slide ${at}`, exact: true })
const counts = (page: Page, label: string) => page.getByRole('region', { name: 'Counts', exact: true }).locator('.ed-insp-row').filter({ has: page.getByText(label, { exact: true }) }).locator('.ed-insp-val')
const caretRow = (page: Page) => page.evaluate(() => document.getSelection()?.anchorNode?.parentElement?.closest('[data-section-id]')?.getAttribute('data-section-id'))
const settle = (page: Page) => page.waitForTimeout(150)

/** The page's undo, wherever the focus is. */
const undo = async (page: Page) => {
  await settle(page)
  await page.keyboard.press('ControlOrMeta+z')
}
/** The caret at the end of a slide's words, or at the start. */
async function caretIn(page: Page, at: number, where: 'start' | 'end' = 'end') {
  await rows(page).nth(at).locator('p').last().click()
  await rows(page).nth(at).evaluate((row, end) => {
    const lines = row.querySelectorAll('p')
    const range = document.createRange()
    range.selectNodeContents(end ? lines[lines.length - 1]! : lines[0]!)
    range.collapse(!end)
    const selection = document.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
  }, where === 'end')
  await settle(page)
}
/** A slide's buttons stand at the end its number does not, so a press to drag the number never cuts the slide. */
async function buttonsAtTheEnd(page: Page, at: number, arabic: boolean) {
  await rows(page).nth(at).hover()
  const [number, tools] = await Promise.all([rows(page).nth(at).locator('.sl-number').boundingBox(), rows(page).nth(at).locator('.ed-section-tools').boundingBox()])
  expect(arabic ? tools!.x + tools!.width < number!.x : tools!.x > number!.x + number!.width).toBe(true)
}
async function drag(page: Page, from: Locator, to: { x: number; y: number }, letGo = true) {
  const box = (await from.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 8 })
  if (letGo) await page.mouse.up()
}

const shot = async (page: Page, name: string) => {
  const folder = process.env.SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const violations = async (page: Page) => {
  // The colours of a theme just changed are on their way for a moment.
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).include('.feed').include('.ed-insp').include('.ProseMirror').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
}

for (const language of LANGUAGES) {
  const w = CAROUSEL[language]
  const arabic = language === 'ar'

  test(`${language}: the slides on the page, the open one beside them, and what the designer is told`, async ({ page }) => {
    await openCarousel(page, language)
    // Written with C10-2 as plain sections, and every word of them is here.
    expect(await numbers(page)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
    expect(await rows(page).evaluateAll((all) => all.map((row) => [...row.querySelectorAll('p')].map((line) => (line as HTMLElement).innerText.replace(/\n$/, '')).join('\n\n')))).toEqual([...w.slides])
    await expect(rows(page).locator('.sl-count')).toHaveText(w.words.map((count) => `${count} words`))
    await expect(rows(page).first()).toHaveAttribute('data-rows', w.many)
    await expect(rows(page).locator('h2').first()).toBeHidden()
    // The caption is one part after them, with no number, and its own heading.
    await expect(page.locator('.ProseMirror [data-section-id="cap"] h2')).toBeVisible()
    await expect(page.locator('.ed-statusbar')).toContainText('7 slides · ')

    // Every number on the side the slides are read from, a slide that opens with a digit among them.
    const page_ = (await rows(page).first().boundingBox())!
    for (const at of [0, 3, 4]) {
      const [number, line] = [(await rows(page).nth(at).locator('.sl-number').boundingBox())!, (await rows(page).nth(at).locator('p').boundingBox())!]
      if (arabic) expect(Math.abs(number.x + number.width - page_.x - page_.width)).toBeLessThan(2)
      else expect(Math.abs(number.x - page_.x)).toBeLessThan(2)
      expect(arabic ? line.x + line.width <= number.x + 1 : line.x >= number.x + number.width - 1).toBe(true)
    }
    await buttonsAtTheEnd(page, 1, arabic)

    // The caret in a slide opens it.
    await caretIn(page, 4)
    await expect(place(page)).toHaveText('5/7')
    await expect(thumb(page, 5)).toHaveAttribute('aria-current', 'true')
    const plate = page.locator('.feed-slide__words')
    await expect(plate.locator('strong')).toHaveText(w.big)
    const size = (of: Locator) => of.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))
    expect(await size(plate.locator('strong'))).toBeGreaterThan(1.5 * (await size(plate.locator('span').first())))
    // Three lines, as they were broken.
    expect(await plate.locator('p').evaluate((line) => line.textContent.split('\n'))).toEqual(w.slides[4].split('\n'))
    // The dots and the strip run from the side they are read from, the open one marked.
    const [first, last] = [(await thumb(page, 1).boundingBox())!, (await thumb(page, 7).boundingBox())!]
    expect(first.x > last.x).toBe(arabic)
    const dots = await page.locator('.feed-dot').evaluateAll((all) => all.map((dot) => [dot.getBoundingClientRect().x, dot.classList.contains('is-open')] as const))
    expect(dots).toHaveLength(7)
    expect(dots.findIndex(([, open]) => open)).toBe(4)
    expect(dots[0]![0] > dots[6]![0]).toBe(arabic)
    // All seven stand in the strip at once.
    expect(await strip(page).evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)

    await expect(page.locator('.ed-insp h3').first()).toHaveText('Slide 5')
    await expect(page.locator('.ed-insp-section-name').first()).toHaveText(w.slides[4].split('\n')[0]!)
    const told = page.getByRole('region', { name: 'For the designer' })
    await expect(told.getByLabel('Meaning')).toHaveValue(w.meaning)
    await expect(told.getByLabel('Notes')).toHaveValue(w.note)
    await expect(page.getByRole('region', { name: 'Notes', exact: true })).toHaveCount(0)
    await expect(counts(page, 'Slides')).toHaveText('7 of 20')
    await page.mouse.move(5, 5)
    await shot(page, `carousel-${language}-ink`)
    expect(await violations(page)).toEqual([])
    await page.emulateMedia({ colorScheme: 'light' })
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'paper'))
    await shot(page, `carousel-${language}-paper`)
    expect(await violations(page)).toEqual([])

    // The caption has neither a number nor a meaning, and the slide last looked at stays open.
    await page.locator('.ProseMirror [data-section-id="cap"] p').first().click()
    await expect(told).toHaveCount(0)
    await expect(place(page)).toHaveText('5/7')

    // What is typed about a slide is the slide's, and is kept.
    await rows(page).nth(1).locator('p').click()
    await told.getByLabel('Meaning').fill('It goes stale from day one.')
    await rows(page).nth(2).locator('p').click()
    await expect(told.getByLabel('Meaning')).toHaveValue('')
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => ((await storedPost(page, 'carousel')).sections as { meaning?: string }[])[1]!.meaning).toBe('It goes stale from day one.')
  })

  test(`${language}: moved by its number, in the strip and by the chord, the numbers follow, and one Undo takes each back`, async ({ page }) => {
    await openCarousel(page, language)
    const start = ['s1', 's2', 's3', 's4', 's5', 's6', 's7']
    const moved = ['s1', 's2', 's4', 's3', 's5', 's6', 's7']
    expect(await orderOf(page)).toEqual(start)
    const back = async () => {
      await undo(page)
      await expect.poll(() => orderOf(page)).toEqual(start)
    }
    await caretIn(page, 0)

    // On the page, by the number: 4 above 3, and the line stands where it will go.
    const third = (await rows(page).nth(2).boundingBox())!
    await drag(page, rows(page).nth(3).locator('.sl-number'), { x: third.x + third.width / 2, y: third.y + 4 }, false)
    await expect(page.locator('.row-landing')).toBeVisible()
    expect(Math.abs((await page.locator('.row-landing').boundingBox())!.y - third.y)).toBeLessThan(4)
    await shot(page, `carousel-${language}-drag`)
    await page.mouse.up()
    await expect(page.locator('.row-landing')).toHaveCount(0)
    await expect.poll(() => orderOf(page)).toEqual(moved)
    expect(await numbers(page)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
    // The feed shows the one that moved, and a click back among the caret's own words shows theirs.
    await expect(place(page)).toHaveText('3/7')
    await rows(page).nth(0).locator('p').click({ position: { x: 4, y: 12 } })
    await expect(place(page)).toHaveText('1/7')
    await back()

    // Escape leaves it where it was, and so does a press that goes nowhere, which opens the slide.
    await drag(page, rows(page).nth(5).locator('.sl-number'), { x: third.x, y: third.y + 4 }, false)
    await page.keyboard.press('Escape')
    await expect(page.locator('.row-lifted')).toHaveCount(0)
    await page.mouse.up()
    expect(await orderOf(page)).toEqual(start)
    await rows(page).nth(5).locator('.sl-number').click()
    await expect(place(page)).toHaveText('6/7')
    await expect.poll(() => caretRow(page)).toBe('s6')

    // In the strip, one along, and to the end past the last.
    const slot = (await thumb(page, 3).boundingBox())!
    await drag(page, thumb(page, 4), { x: slot.x + (arabic ? slot.width - 6 : 6), y: slot.y + 20 })
    await expect.poll(() => orderOf(page)).toEqual(moved)
    await back()
    const end = (await thumb(page, 7).boundingBox())!
    await drag(page, thumb(page, 1), { x: end.x + (arabic ? 3 : end.width - 3), y: end.y + 20 })
    await expect.poll(() => orderOf(page)).toEqual(['s2', 's3', 's4', 's5', 's6', 's7', 's1'])
    await back()

    // By the chord, the caret staying in its words.
    await caretIn(page, 3)
    await page.keyboard.press('Control+Meta+ArrowUp')
    await expect.poll(() => orderOf(page)).toEqual(moved)
    expect(await caretRow(page)).toBe('s4')
    await expect(place(page)).toHaveText('3/7')
    await back()
  })

  test(`${language}: written with Return, one added in the middle, divided and joined`, async ({ page }) => {
    await openCarousel(page, language)
    const [added, next] = arabic ? ['كيس واحد لكل شهر.', 'وأنت نايم.'] : ['One bag a month.', 'While you sleep.']
    // Return starts a line of the slide; on that empty line it starts the next slide.
    await caretIn(page, 1)
    await page.keyboard.press('Enter')
    await expect(rows(page)).toHaveCount(7)
    await settle(page)
    await page.keyboard.press('Enter')
    await expect(rows(page)).toHaveCount(8)
    await settle(page)
    await page.keyboard.type(added, { delay: 30 })
    await expect(rows(page).nth(2).locator('p')).toHaveText(added)
    await expect(rows(page).nth(1).locator('p')).toHaveCount(1)
    await expect(place(page)).toHaveText('3/8')
    expect(await numbers(page)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8'])
    await expect(counts(page, 'Slides')).toHaveText('8 of 20')

    // Return in a slide with nothing in it does nothing; Backspace there takes the slide away.
    await page.keyboard.press('Enter')
    await settle(page)
    await page.keyboard.press('Enter')
    await expect(rows(page)).toHaveCount(9)
    await settle(page)
    await page.keyboard.press('Enter')
    await settle(page)
    await expect(rows(page)).toHaveCount(9)
    await page.keyboard.press('Backspace')
    await expect(rows(page)).toHaveCount(8)
    await settle(page)
    await page.keyboard.type('!', { delay: 30 })
    await expect(rows(page).nth(2).locator('p')).toHaveText(`${added}!`)
    // At the start of a slide with words, Backspace joins nothing.
    await caretIn(page, 3, 'start')
    await page.keyboard.press('Backspace')
    await settle(page)
    await expect(rows(page)).toHaveCount(8)

    // Shift and Return break the line inside the slide.
    await caretIn(page, 2)
    await page.keyboard.press('Shift+Enter')
    await page.keyboard.type(next, { delay: 30 })
    await expect(rows(page)).toHaveCount(8)
    await expect(rows(page).nth(2).locator('p')).toHaveCount(1)

    // A slide divided in its middle keeps what was said of it on the first, and joined keeps both.
    const five = rows(page).nth(5)
    await caretIn(page, 5, 'start')
    for (let step = 0; step < 4; step += 1) await page.keyboard.press(arabic ? 'ArrowLeft' : 'ArrowRight')
    await settle(page)
    await page.keyboard.press('Alt+Meta+KeyK')
    await expect(rows(page)).toHaveCount(9)
    const told = page.getByRole('region', { name: 'For the designer' })
    await expect(told.getByLabel('Meaning')).toHaveValue('')
    await told.getByLabel('Meaning').fill('The rest of it.')
    await five.locator('p').click()
    await expect(told.getByLabel('Meaning')).toHaveValue(w.meaning)
    await page.keyboard.press('Alt+Shift+Meta+KeyK')
    await expect(rows(page)).toHaveCount(8)
    await expect(told.getByLabel('Meaning')).toHaveValue(`${w.meaning}\nThe rest of it.`)
    expect(((await five.locator('p').allInnerTexts()).join('\n')).replace(/\s+/g, ' ').trim()).toBe(w.slides[4].replace(/\s+/g, ' '))
    await expect(five.locator('strong')).toHaveText(w.big)

    // The + beside a slide adds another after it, with the caret in it.
    await rows(page).nth(0).hover()
    await rows(page).nth(0).getByRole('button', { name: /^Add/ }).click()
    await expect(rows(page)).toHaveCount(9)
    await settle(page)
    await page.keyboard.type(next, { delay: 30 })
    await expect(rows(page).nth(1).locator('p')).toHaveText(next)
  })

  test(`${language}: the strip by the keyboard alone`, async ({ page }) => {
    await openCarousel(page, language)
    await caretIn(page, 1)
    await thumb(page, 2).focus()
    const [on, off] = arabic ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
    await page.keyboard.press(on)
    await expect(thumb(page, 3)).toBeFocused()
    await expect(place(page)).toHaveText('3/7')
    await expect(page.locator('.ed-insp h3').first()).toHaveText('Slide 3')
    await page.keyboard.press(off)
    await page.keyboard.press(off)
    await page.keyboard.press(off)
    await expect(thumb(page, 1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(place(page)).toHaveText('7/7')
    // The slide the strip is on moves by the chord, and Return puts the caret in it on the page.
    await page.keyboard.press('Control+Meta+ArrowUp')
    await expect.poll(() => orderOf(page)).toEqual(['s1', 's2', 's3', 's4', 's5', 's7', 's6'])
    await expect(place(page)).toHaveText('6/7')
    await thumb(page, 6).focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => caretRow(page)).toBe('s7')
    await expect(page.locator('.ProseMirror')).toBeFocused()
  })

  for (const translated of [true, false])
    test(`${language}: the designer's two files from Hand off, ${translated ? 'with' : 'with no'} translation`, async ({ page }) => {
      await openCarousel(page, language, { translated })
      await page.getByRole('button', { name: 'Hand off', exact: true }).click()
      const item = page.getByRole('checkbox', { name: /Words on the pictures/ })
      await expect(item).toBeChecked()
      await item.scrollIntoViewIfNeeded()
      await shot(page, `carousel-${language}-hand-off`)
      const saved = page.waitForEvent('download')
      await page.getByRole('button', { name: /^Hand off|^Make the folder|^Download/ }).last().click()
      const out = test.info().outputPath('folder')
      const zip = test.info().outputPath('folder.zip')
      await (await saved).saveAs(zip)
      extractZip(zip, out)
      const files = readdirSync(out, { recursive: true }).map(String).filter((file) => /\/designer\/.+\.(html|docx)$/.test(file))
      expect(files).toHaveLength(2)
      const [html, docx] = [files.find((file) => file.endsWith('.html'))!, files.find((file) => file.endsWith('.docx'))!]
      // Each is called what its page is, in one folder of plain names (ADR 0259 point 9).
      expect(html.replace(/\.html$/, '')).toBe(docx.replace(/\.docx$/, ''))

      const read = await page.context().newPage()
      await read.goto(`file://${join(out, html)}`)
      const words = await read.locator('tbody tr').evaluateAll((all) => all.map((row) => (row.children[1] as HTMLElement).innerText.trim()))
      expect(words).toEqual([...w.slides])
      await expect(read.locator('tbody tr').nth(4).locator('strong').first()).toHaveText(w.big)
      await expect(read.locator('body')).toContainText(w.meaning)
      await expect(read.locator('body')).not.toContainText(CAFE[language].caption === 'Caption' ? 'yours waits for the next one' : 'ننتظره للأسبوع')
      await expect(read.locator('thead')).toContainText(arabic ? 'الشريحة بالعربية' : 'English slide')
      expect(await read.locator('thead').innerText()).toContain(arabic ? 'المعنى' : 'Meaning')
      await expect(read.locator('thead th')).toHaveCount(translated ? 4 : 3)
      await read.setViewportSize({ width: 1240, height: 860 })
      await shot(read, `carousel-${language}-sheet${translated ? '' : '-alone'}`)
      expect((await new AxeBuilder({ page: read }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
      await read.close()

      extractZip(join(out, docx), test.info().outputPath('word'))
      const word = readFileSync(test.info().outputPath('word/word/document.xml'), 'utf8')
      const at = w.slides.map((slide) => word.indexOf(slide.split('\n')[0]!.slice(0, 12)))
      expect(at).toEqual([...at].sort((a, b) => a - b))
      expect(at.every((one) => one > 0)).toBe(true)
      expect(word).toMatch(/<w:b\/>[\s\S]{0,400}89/)
      expect(word).toContain('<w:br/>')
      expect(/<w:bidi\/>/.test(word)).toBe(arabic || translated)
      expect(/<w:bidiVisual\/>/.test(word)).toBe(arabic)
    })
}
