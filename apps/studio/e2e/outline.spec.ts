/**
 * The Outline on the desk (ADR 0250, roadmap row 56): the Skim and Coverage lenses as one
 * table, a row per section and a column per fact, in the editor pane's place.
 *
 * Walked the way a writer walks it, in an English and an Arabic project, in all three
 * engines: every way in (View menu, the view rail, the command palette, the shortcut), the
 * four default columns against the page they describe, the column list from a header's
 * right-click and from View ▸ Outline columns, a column moved and sized and both still so
 * after a reload, a sort that leaves the page's order alone, the filter, a click anywhere
 * on a row, and the keyboard.
 *
 * `OUTLINE_SHOTS`, when set, is a folder the Chromium run saves its screenshots to, at 1280
 * and 1600 wide, for the look against the grounding's Scrivener and Final Draft screens.
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'

type Lang = 'en' | 'ar'

const WORDS: Record<Lang, { language: string; source: string; notes: string; first: string; firstLine: string; second: string }> = {
  en: {
    language: 'English',
    source: 'Field notes',
    notes: 'The logbook says the test was delayed by ten hours.',
    first: 'The reactor was already unstable. Nobody in the room said so out loud.',
    firstLine: 'The reactor was already unstable.',
    second: 'Three words here.',
  },
  ar: {
    language: 'Arabic',
    source: 'ملاحظات ميدانية',
    notes: 'يقول السجل إن التجربة تأخرت عشر ساعات.',
    first: 'كان المفاعل غير مستقر من قبل. لم يقل أحد ذلك بصوت عال.',
    firstLine: 'كان المفاعل غير مستقر من قبل.',
    second: 'ثلاث كلمات هنا.',
  },
}

const settle = (page: Page) => page.waitForTimeout(120)

/** Type the way the language is typed: English key by key, Arabic as one input, as an IME commits it. */
async function write(page: Page, text: string, lang: Lang): Promise<void> {
  if (lang === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

const section = (page: Page, index: number): Locator => page.locator('.pc-section').nth(index)
const outline = (page: Page) => page.locator('.ed-outline')
const table = (page: Page) => page.getByRole('table', { name: 'Outline' })
const headers = (page: Page) => table(page).locator('thead th .ed-outline-sort-label').allTextContents()
const rows = (page: Page) => table(page).locator('tbody tr')
const header = (page: Page, name: string) => table(page).locator('thead th').filter({ has: page.locator('.ed-outline-sort-label', { hasText: new RegExp(`^${name}$`) }) })

/** The page's sections as the writer sees them: id, title, body. */
function readSections(page: Page) {
  return page.$$eval('.pc-section', (els) =>
    els.map((el) => ({
      id: el.getAttribute('data-section-id') ?? '',
      title: el.querySelector('.pc-heading-text')?.textContent ?? '',
      body: [...el.querySelectorAll('.pc-para')].map((p) => p.textContent ?? '').join('\n'),
    })),
  )
}

/** Which section holds the caret, by id. */
const caretSection = (page: Page) =>
  page.evaluate(() => {
    const node = window.getSelection()?.anchorNode
    const el = node instanceof Element ? node : node?.parentElement
    return el?.closest('[data-section-id]')?.getAttribute('data-section-id') ?? null
  })

/** A new video project in the language, from the library; lands in its Script. */
async function newProjectIn(page: Page, lang: Lang): Promise<void> {
  await openLibrary(page)
  await page.getByRole('button', { name: 'New project' }).click()
  const window = page.getByRole('dialog', { name: 'New project' })
  await window.getByRole('radio', { name: 'YouTube video', exact: true }).check()
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: WORDS[lang].language })
  await window.getByRole('button', { name: 'Create' }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/** Write a section's body into its empty first paragraph. */
async function writeBody(page: Page, index: number, text: string, lang: Lang): Promise<void> {
  await section(page, index).locator('.pc-para').first().click()
  await settle(page)
  await write(page, text, lang)
  await expect(section(page, index).locator('.pc-para').first()).toHaveText(text)
}

/** The Navigator's "+" ▸ Paste text, the text typed in, Escape, named (`materials.spec.ts`). */
async function addPastedMaterial(page: Page, title: string, text: string, lang: Lang): Promise<void> {
  await page.locator('[data-materials-branch]').hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
  const pane = page.locator('#mr-pane')
  await expect(pane).toBeVisible()
  await expect(pane.getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
  await write(page, text, lang)
  await page.keyboard.press('Escape')
  await expect(pane.locator('.mr-page--editing')).toHaveCount(0)
  await pane.getByRole('heading', { level: 2 }).dblclick()
  await pane.getByRole('textbox', { name: 'Title', exact: true }).fill(title)
  await page.keyboard.press('Enter')
  await expect(pane.getByRole('heading', { level: 2 })).toHaveText(title)
  // The pane beside the writing goes, so the Outline has the width a writer gives it.
  await page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
  await expect(pane).toBeHidden()
}

/** Edit ▸ Link to source ▸ the material, with the caret in the section's body. */
async function linkToSource(page: Page, index: number, title: string): Promise<void> {
  await section(page, index).locator('.pc-para').first().click()
  await settle(page)
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: 'Link to source' }).click()
  await page.getByRole('menu', { name: 'Link to source' }).getByRole('menuitem', { name: title, exact: true }).click()
}

/** A project with two sections written and the first linked to a source. */
async function writtenProject(page: Page, lang: Lang) {
  await newProjectIn(page, lang)
  await writeBody(page, 0, WORDS[lang].first, lang)
  await writeBody(page, 1, WORDS[lang].second, lang)
  await addPastedMaterial(page, WORDS[lang].source, WORDS[lang].notes, lang)
  await linkToSource(page, 0, WORDS[lang].source)
  const sections = await readSections(page)
  expect(sections.length).toBeGreaterThanOrEqual(3)
  return sections
}

async function viewMenu(page: Page, row: string): Promise<void> {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name: row, exact: true }).click()
}

const railOutline = (page: Page) => page.locator('.ed-statusbar').getByRole('button', { name: 'Outline', exact: true })

async function expectOpen(page: Page): Promise<void> {
  await expect(outline(page)).toBeVisible()
  await expect(page.locator('.ProseMirror').first()).toBeHidden()
}
async function expectClosed(page: Page): Promise<void> {
  await expect(outline(page)).toHaveCount(0)
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/** How many words a section's body holds. */
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

/** How far a cell's words begin from the edge their language begins at, once they are cut to `width`. */
const startsFromEdge = (cell: Locator, lang: Lang, width?: string) =>
  cell.evaluate(
    (el, { rtl, width }) => {
      const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode()!
      const holder = text.parentElement!
      if (width) holder.style.inlineSize = width
      const first = document.createRange()
      first.setStart(text, 0)
      first.setEnd(text, 1)
      const letter = first.getBoundingClientRect()
      const box = (width ? holder : el).getBoundingClientRect()
      holder.style.inlineSize = ''
      return rtl ? box.right - letter.right : letter.left - box.left
    },
    { rtl: lang === 'ar', width },
  )

async function shot(page: Page, name: string): Promise<void> {
  const folder = process.env.OUTLINE_SHOTS
  if (!folder || test.info().project.name !== 'chromium') return
  mkdirSync(folder, { recursive: true })
  for (const width of [1280, 1600]) {
    await page.setViewportSize({ width, height: 860 })
    await settle(page)
    await page.screenshot({ path: join(folder, `${name}-${width}.png`) })
  }
  await page.setViewportSize({ width: 1280, height: 720 })
}

for (const lang of ['en', 'ar'] as const) {
  test.describe(`the Outline, ${lang === 'en' ? 'an English' : 'an Arabic'} project`, () => {
    test.setTimeout(240_000)

    test(`${lang}: opens every way in, states the page's facts, filters, sorts without moving the page, and takes the writer to a row`, async ({ page }) => {
      const sections = await writtenProject(page, lang)
      const w = WORDS[lang]

      // Every way in, each a toggle: the View menu, the view rail, the palette, the shortcut.
      await viewMenu(page, 'Outline')
      await expectOpen(page)
      await viewMenu(page, 'Outline')
      await expectClosed(page)
      await railOutline(page).click()
      await expectOpen(page)
      await expect(railOutline(page)).toHaveAttribute('aria-pressed', 'true')
      await railOutline(page).click()
      await expectClosed(page)
      await page.keyboard.press('ControlOrMeta+k')
      await expect(page.locator('.cmdk-input')).toBeVisible()
      await page.keyboard.type('Outline')
      await page.locator('.cmdk-row').filter({ has: page.locator('.cmdk-row-label', { hasText: /^Outline$/ }) }).click()
      await expectOpen(page)
      await railOutline(page).click()
      await expectClosed(page)
      await section(page, 1).locator('.pc-para').first().click()
      await settle(page)
      await page.keyboard.press('ControlOrMeta+Shift+k')
      await expectOpen(page)

      // The four columns, and each row against the section it stands for, in page order.
      expect(await headers(page)).toEqual(['Title', 'Opening line', 'Words', 'Source'])
      await expect(rows(page)).toHaveCount(sections.length)
      for (const [index, part] of sections.entries()) {
        const cells = rows(page).nth(index).locator('th, td')
        await expect(cells.nth(0)).toContainText(part.title.trim() || 'Untitled section')
        await expect(cells.nth(2)).toHaveText(String(words(part.body)))
        await expect(cells.nth(3)).toHaveText(index === 0 ? w.source : 'No source linked')
      }
      await expect(rows(page).nth(0).locator('td').nth(0)).toHaveText(w.firstLine)
      await expect(rows(page).nth(2).locator('td').nth(0)).toHaveText('empty')

      // The head line: the format's length figure first, then how many rest on a source.
      const head = page.locator('.ed-outline-head')
      await expect(head).toHaveText(new RegExp(` · 1 of ${sections.length} sections linked to a source$`))
      // The same two figures the status bar gives, the video's own unit, its runtime, first.
      const figure = (await page.locator('.ed-outline-length').textContent()) ?? ''
      expect(figure).toMatch(/min run · \d+ words$/)
      const bar = (await page.locator('.ed-statusbar').textContent()) ?? ''
      for (const part of figure.split(' · ')) expect(bar).toContain(part)

      await shot(page, `outline-${lang}`)

      // A title and an opening line begin where their language does, and one too long for its
      // column loses its end and not its first word.
      const own = rows(page).nth(0)
      for (const cell of [own.locator('th'), own.locator('td').nth(0)]) {
        expect(await startsFromEdge(cell, lang)).toBeGreaterThanOrEqual(0)
        expect(await startsFromEdge(cell, lang)).toBeLessThan(16)
      }
      const cut = await startsFromEdge(own.locator('td').nth(0), lang, '6rem')
      expect(cut).toBeGreaterThanOrEqual(-1)
      expect(cut).toBeLessThan(4)

      // The filter: three choices, the whole list the default, no count or colour on it.
      const filter = page.getByRole('combobox', { name: 'Filter' })
      await expect(filter).toHaveValue('all')
      await filter.selectOption({ label: 'Linked to a source' })
      await expect(rows(page)).toHaveCount(1)
      await expect(rows(page).nth(0).locator('th')).toContainText(sections[0]!.title.trim() || 'Untitled section')
      await filter.selectOption({ label: 'No source linked' })
      await expect(rows(page)).toHaveCount(sections.length - 1)
      await filter.selectOption({ label: 'All sections' })
      await expect(rows(page)).toHaveCount(sections.length)

      // Sort by Words: ascending, descending, off. The page's own order never moves.
      const byWords = header(page, 'Words')
      await byWords.getByRole('button').click()
      await expect(byWords).toHaveAttribute('aria-sort', 'ascending')
      const up = await rows(page).locator('td:nth-of-type(2)').allTextContents()
      expect(up.map(Number)).toEqual([...up.map(Number)].sort((a, b) => a - b))
      await byWords.getByRole('button').click()
      await expect(byWords).toHaveAttribute('aria-sort', 'descending')
      const down = await rows(page).locator('td:nth-of-type(2)').allTextContents()
      expect(down.map(Number)).toEqual([...down.map(Number)].sort((a, b) => b - a))
      await railOutline(page).click()
      await expectClosed(page)
      expect((await readSections(page)).map((part) => part.id)).toEqual(sections.map((part) => part.id))
      await railOutline(page).click()
      await expectOpen(page)
      await expect(header(page, 'Words')).toHaveAttribute('aria-sort', 'descending')
      await header(page, 'Words').getByRole('button').click()
      await expect(header(page, 'Words')).not.toHaveAttribute('aria-sort', /.+/)

      // A click anywhere on a row, here on its opening line, closes the Outline at that section:
      // the row's button reaches over the whole row, so the pointer lands on it.
      const line = (await rows(page).nth(1).locator('td').nth(0).boundingBox())!
      await page.mouse.click(line.x + line.width / 2, line.y + line.height / 2)
      await expectClosed(page)
      await expect.poll(() => caretSection(page)).toBe(sections[1]!.id)
      // The caret was in that section before, so the line above can pass within 2 ms of the click,
      // while the shortcut still takes the Outline for open and puts it away.
      await settle(page)

      // The keyboard: the Outline opens on its first row; the arrows walk the rows; Enter goes.
      await page.keyboard.press('ControlOrMeta+Shift+k')
      await expectOpen(page)
      await expect(rows(page).nth(0).locator('.ed-outline-open')).toBeFocused()
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('ArrowDown')
      await expect(rows(page).nth(2).locator('.ed-outline-open')).toBeFocused()
      await page.keyboard.press('ArrowUp')
      await expect(rows(page).nth(1).locator('.ed-outline-open')).toBeFocused()
      await settle(page)
      await page.keyboard.press('Enter')
      await expectClosed(page)
      await expect.poll(() => caretSection(page)).toBe(sections[1]!.id)
    })

    test(`${lang}: chooses, moves and sizes its columns, and keeps them after a reload`, async ({ page }) => {
      await writtenProject(page, lang)
      await railOutline(page).click()
      await expectOpen(page)

      // The header's right-click: the column list, Title ticked and greyed.
      await header(page, 'Words').getByRole('button').click({ button: 'right' })
      const list = page.getByRole('menu', { name: 'Outline columns' })
      await expect(list).toBeVisible()
      const title = list.getByRole('menuitemcheckbox', { name: 'Title', exact: true })
      await expect(title).toHaveAttribute('aria-checked', 'true')
      await expect(title).toHaveAttribute('aria-disabled', 'true')
      await list.getByRole('menuitemcheckbox', { name: 'Runtime', exact: true }).click()
      await expect.poll(() => headers(page)).toEqual(['Title', 'Opening line', 'Words', 'Runtime', 'Source'])
      // Runtime is the Inspector's figure: a written section runs a moment, an empty one none.
      await expect(rows(page).nth(0).locator('td').nth(2)).toHaveText(/^≈ /)

      // View ▸ Outline columns: the same rows. Runtime off again from here.
      await page.getByRole('menuitem', { name: 'View', exact: true }).click()
      await page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: 'Outline columns' }).click()
      await page.getByRole('menu', { name: 'Outline columns' }).getByRole('menuitemcheckbox', { name: 'Runtime', exact: true }).click()
      await expect.poll(() => headers(page)).toEqual(['Title', 'Opening line', 'Words', 'Source'])
      await expect(page.getByRole('menu')).toHaveCount(0)

      // Drag Source's header to stand before Opening line.
      const from = (await header(page, 'Source').boundingBox())!
      const to = (await header(page, 'Opening line').boundingBox())!
      // The chrome keeps the studio's direction in an Arabic project too (ADR 0243); only the
      // writer's words turn. So the table's own direction decides which way a drag goes.
      const rtl = await table(page).evaluate((el) => getComputedStyle(el).direction === 'rtl')
      const startX = from.x + from.width / 2
      const endX = rtl ? to.x + to.width - 8 : to.x + 8
      await page.mouse.move(startX, from.y + from.height / 2)
      await page.mouse.down()
      for (let step = 1; step <= 12; step++) await page.mouse.move(startX + ((endX - startX) * step) / 12, from.y + from.height / 2)
      await page.mouse.up()
      await expect.poll(() => headers(page)).toEqual(['Title', 'Source', 'Opening line', 'Words'])
      // The drag did not also sort.
      await expect(table(page).locator('th[aria-sort]')).toHaveCount(0)

      // From the right-click too, without a drag: Move column right puts it back.
      await header(page, 'Source').getByRole('button').click({ button: 'right' })
      await page.getByRole('menu', { name: 'Outline columns' }).getByRole('menuitem', { name: 'Move column right' }).click()
      await expect.poll(() => headers(page)).toEqual(['Title', 'Opening line', 'Source', 'Words'])

      // The Opening line takes the rest of the row and has no divider; drag Title's 80 pixels wider.
      await expect(table(page).getByRole('separator', { name: 'Resize Opening line' })).toHaveCount(0)
      const before = (await header(page, 'Title').boundingBox())!.width
      const divider = table(page).getByRole('separator', { name: 'Resize Title' })
      const grip = (await divider.boundingBox())!
      const gx = grip.x + grip.width / 2
      const gy = grip.y + grip.height / 2
      await page.mouse.move(gx, gy)
      await page.mouse.down()
      for (let step = 1; step <= 8; step++) await page.mouse.move(gx + (rtl ? -10 : 10) * step, gy)
      await page.mouse.up()
      await expect.poll(async () => Math.round((await header(page, 'Title').boundingBox())!.width - before)).toBeGreaterThanOrEqual(70)
      const widened = (await header(page, 'Title').boundingBox())!.width

      // A reload, and a new project: the layout is the studio's, kept.
      page.on('dialog', (dialog) => void dialog.accept())
      await reloadInLibrary(page)
      await newProjectIn(page, lang)
      await railOutline(page).click()
      await expectOpen(page)
      expect(await headers(page)).toEqual(['Title', 'Opening line', 'Source', 'Words'])
      expect(Math.abs((await header(page, 'Title').boundingBox())!.width - widened)).toBeLessThanOrEqual(2)
    })
  })
}
