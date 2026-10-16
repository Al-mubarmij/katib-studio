/**
 * WORKING WITH SECTIONS, AND SPLITTING AND JOINING THEM, ON SCREEN (ADR 0246, ADR 0242).
 *
 * The job, from `reference/patterns/journeys/working-with-sections.md` and
 * `splitting-and-joining.md`: a writer shapes a piece's sections while writing. They add
 * one, name it, divide one at the caret and join two back, move one by dragging its row,
 * by its chord and by the tree's Move pair, remove one and restore it from Cuts, and ⌘Z
 * takes each act back. Every step is taken the way a writer takes it (a click at a place,
 * a real chord, a drag), in English and in Arabic, at the three sizes ADR 0246 names, and
 * each check measures the screen:
 *
 *  · every heading reads in its own direction, its tools after it, nothing over its words;
 *  · nothing leaves the window, and nothing stands under a dock;
 *  · the caret lands where the records say after a split (the new part's heading) and a
 *    join (where the two met), and the page does not move;
 *  · a moved or restored section is in view and pulses;
 *  · the tree's row reads in its title's direction;
 *  · the heading is drawn the way the record's sources draw one: no dash or rule, a size
 *    and spacing taken from Word's and Google Docs' heading styles, no "Write…" filler,
 *    and an "Add section" row that is a row, not a dashed box (`patterns/a-section-heading-
 *    on-the-page.md`; the numbers in `canvas.css`).
 */
import { test, expect, type Page, type Locator } from '@playwright/test'
import { newProject } from './helpers'

const SIZES = [
  { name: '1280×720', width: 1280, height: 720 },
  { name: '1315×837 with both docks open', width: 1315, height: 837 },
  { name: '1440×900', width: 1440, height: 900 },
] as const

type Lang = 'en' | 'ar'

/** The words a writer types, in each language. */
const WORDS: Record<Lang, { title: string; body: string; cut: string; second: string; long: string }> = {
  en: {
    title: 'The cold open',
    body: 'The first ten lines end here. And the rest begins now.',
    cut: 'And the rest',
    second: 'Written apart.',
    long: 'A section title long enough that the tree has to cut it short somewhere',
  },
  ar: {
    title: 'البداية الباردة',
    body: 'تنتهي الأسطر العشرة الأولى هنا. ويبدأ الباقي الآن.',
    cut: 'ويبدأ الباقي',
    second: 'كتب وحده.',
    long: 'عنوان قسم طويل بما يكفي لأن تقطعه الشجرة في مكان ما من السطر',
  },
}

/* ---- the writer's hands --------------------------------------------------------- */

/** A fresh project at a size, with the pulse recorded as the page asks for it. */
async function open(page: Page, size: (typeof SIZES)[number]): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __pulsed: string[] }
    w.__pulsed = []
    const animate = Reflect.get(Element.prototype, 'animate')
    Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
      const id = this.getAttribute('data-section-id')
      if (id) w.__pulsed.push(id)
      return animate.apply(this, args)
    }
  })
  await page.setViewportSize({ width: size.width, height: size.height })
  await newProject(page)
  // Both docks stand open at every size (the navigator and the properties); the middle
  // size is the one ADR 0246 names for it, and the check holds them open at all three.
  for (const dock of ['.ed-dock--left', '.ed-dock--right']) {
    const width = await page.locator(dock).evaluate((el) => el.getBoundingClientRect().width)
    expect(width, `${dock} is open`).toBeGreaterThan(150)
  }
}

const section = (page: Page, index: number): Locator => page.locator('.pc-section').nth(index)

/**
 * A person's next key never follows their click within a few milliseconds; a driver's
 * does, and then acts on the caret before the page has read where the click put it (the
 * known race in `memory`: arrows then Enter under ~10 ms act at a stale caret). Wait the
 * way a hand does.
 */
const settle = (page: Page) => page.waitForTimeout(120)

/** Scroll the page so a section stands in the middle of the view, as a writer working
 *  in it has it. */
async function centre(page: Page, index: number): Promise<void> {
  await section(page, index).evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await settle(page)
}

/** The page's sections, as the writer reads them. */
function readSections(page: Page) {
  return page.$$eval('.pc-section', (els) =>
    els.map((el) => ({
      id: el.getAttribute('data-section-id') ?? '',
      title: el.querySelector('.pc-heading-text')?.textContent ?? '',
      body: [...el.querySelectorAll('.pc-para')].map((p) => p.textContent ?? '').join('\n'),
    })),
  )
}

/** English key by key, Arabic as one input, as an IME commits it (typing Arabic key by
 *  key is `arabicTyping.spec.ts`'s subject). */
async function write(page: Page, text: string, lang: Lang): Promise<void> {
  if (lang === 'ar') await page.keyboard.insertText(text)
  else await page.keyboard.type(text)
}

/** Click just past the end of a section's title, where the caret takes the title's end. */
async function clickTitleEnd(page: Page, index: number): Promise<void> {
  await centre(page, index)
  const point = await section(page, index).evaluate((el) => {
    const span = el.querySelector('.pc-heading-text')!
    const box = span.getBoundingClientRect()
    const range = document.createRange()
    range.selectNodeContents(span)
    const words = range.getBoundingClientRect()
    const rtl = getComputedStyle(span).direction === 'rtl'
    const x = words.width === 0 ? box.left + 4 : rtl ? Math.max(box.left + 1, words.left - 6) : Math.min(box.right - 1, words.right + 6)
    return { x, y: box.top + box.height / 2 }
  })
  await page.mouse.click(point.x, point.y)
  await settle(page)
}

/** Rename a section by typing in its heading: to the end, erase, write. */
async function rename(page: Page, index: number, title: string, lang: Lang): Promise<void> {
  const before = (await section(page, index).locator('.pc-heading-text').textContent()) ?? ''
  await clickTitleEnd(page, index)
  for (let i = 0; i < [...before].length; i += 1) await page.keyboard.press('Backspace')
  await write(page, title, lang)
  await expect(section(page, index).locator('.pc-heading-text')).toHaveText(title)
}

/** Write a section's body into its empty first paragraph. */
async function writeBody(page: Page, index: number, text: string, lang: Lang): Promise<void> {
  await section(page, index).locator('.pc-para').first().click()
  await settle(page)
  await write(page, text, lang)
  await expect(section(page, index).locator('.pc-para').first()).toHaveText(text)
}

/** Click just before `text` in a section's body, the way a writer puts the caret there. */
async function clickBefore(page: Page, index: number, text: string): Promise<void> {
  await centre(page, index)
  const point = await section(page, index).evaluate((el, wanted) => {
    for (const p of el.querySelectorAll('.pc-para')) {
      const node = p.firstChild
      const at = node?.textContent?.indexOf(wanted) ?? -1
      if (!node || at < 0) continue
      const range = document.createRange()
      range.setStart(node, at)
      range.setEnd(node, at + 1)
      const glyph = range.getClientRects()[0] ?? range.getBoundingClientRect()
      const rtl = getComputedStyle(p).direction === 'rtl'
      return { x: rtl ? glyph.right - 1 : glyph.left + 1, y: glyph.top + glyph.height / 2 }
    }
    throw new Error(`no paragraph holding "${wanted}"`)
  }, text)
  await page.mouse.click(point.x, point.y)
  await settle(page)
}

/** Where the caret is, read off the selection the page shows. */
function caret(page: Page) {
  return page.evaluate(() => {
    const selection = document.getSelection()
    const node = selection?.anchorNode ?? null
    const el = node instanceof Element ? node : (node?.parentElement ?? null)
    const owner = el?.closest('.pc-section') ?? null
    return {
      sectionId: owner?.getAttribute('data-section-id') ?? null,
      inHeading: !!el?.closest('.pc-heading-text'),
      paragraph: el?.closest('.pc-para')?.textContent ?? null,
      offset: selection?.anchorOffset ?? -1,
      collapsed: selection?.isCollapsed ?? false,
    }
  })
}

const scrollTop = (page: Page) => page.locator('.ed-ms-scroll').evaluate((el) => el.scrollTop)
const pulsed = (page: Page) => page.evaluate(() => (window as unknown as { __pulsed: string[] }).__pulsed.slice())
const clearPulses = (page: Page) => page.evaluate(() => void ((window as unknown as { __pulsed: string[] }).__pulsed = []))
const order = async (page: Page) => (await readSections(page)).map((s) => s.id)

/** Is the section's heading inside the page's visible area? */
function headingInView(page: Page, id: string) {
  return page.evaluate((wanted) => {
    const scroller = document.querySelector('.ed-ms-scroll')!.getBoundingClientRect()
    const line = document.querySelector(`.pc-section[data-section-id="${wanted}"] .pc-heading-line`)
    if (!line) return false
    const r = line.getBoundingClientRect()
    return r.top >= scroller.top - 1 && r.bottom <= scroller.bottom + 1
  }, id)
}

/** The tree's row for a section. */
const treeRow = (page: Page, id: string) => page.locator(`[data-tree-section-id="${id}"]`)

/* ---- what the screen shows, measured -------------------------------------------- */

interface Measured {
  problems: string[]
}

/**
 * Every section on the page, and its tree row, measured against the job's rules. Returns
 * each broken rule as a sentence, so a failure says what the writer would see.
 */
function measure(page: Page): Promise<Measured> {
  return page.evaluate(() => {
    const problems: string[] = []
    const scroller = document.querySelector('.ed-ms-scroll')!.getBoundingClientRect()
    const windowWidth = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth > windowWidth + 1) problems.push(`the window scrolls sideways (${document.documentElement.scrollWidth} > ${windowWidth})`)
    const inside = (name: string, r: DOMRect) => {
      if (r.width === 0 && r.height === 0) return
      if (r.left < scroller.left - 0.5 || r.right > scroller.right + 0.5) problems.push(`${name} leaves the page (${Math.round(r.left)}–${Math.round(r.right)} outside ${Math.round(scroller.left)}–${Math.round(scroller.right)})`)
      if (r.left < -0.5 || r.right > windowWidth + 0.5) problems.push(`${name} leaves the window`)
    }
    const overlaps = (a: DOMRect, b: DOMRect) => a.width > 0 && b.width > 0 && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5
    const strong = (text: string) => {
      const m = /\p{L}/u.exec(text)
      if (!m) return null
      return /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(m[0]) ? 'rtl' : 'ltr'
    }
    for (const el of document.querySelectorAll('.pc-section')) {
      const title = el.querySelector('.pc-heading-text')?.textContent ?? ''
      const name = `the section "${title || '(untitled)'}"`
      const line = el.querySelector('.pc-heading-line')!
      const h2 = el.querySelector('.pc-heading')!
      const text = el.querySelector('.pc-heading-text')!
      const tools = el.querySelector('.ed-section-tools')
      const wanted = strong(title)
      const dir = getComputedStyle(h2).direction
      if (wanted && dir !== wanted) problems.push(`${name}'s heading reads ${dir}, its title ${wanted}`)
      if (wanted && getComputedStyle(line).direction !== wanted) problems.push(`${name}'s heading line reads ${getComputedStyle(line).direction}`)
      // Nothing before the heading: no dash, no rule, no drawn mark (the record's sources).
      for (const part of [line, h2, text, h2.querySelector('.pc-marker')]) {
        if (!part) continue
        for (const pseudo of ['::before', '::after'] as const) {
          const content = getComputedStyle(part, pseudo).content
          if (content !== 'none' && content !== 'normal') problems.push(`${name} draws ${pseudo} ${content} on ${part.className}`)
        }
      }
      const range = document.createRange()
      range.selectNodeContents(text)
      const words = [...range.getClientRects()].filter((r) => r.width > 0)
      inside(`${name}'s heading`, line.getBoundingClientRect())
      for (const r of words) inside(`${name}'s title`, r)
      if (tools) {
        const t = tools.getBoundingClientRect()
        inside(`${name}'s tools`, t)
        for (const r of words) if (overlaps(t, r)) problems.push(`${name}'s tools stand over its title`)
        const first = words[0]
        if (first) {
          const rtl = dir === 'rtl'
          const after = rtl ? t.right <= Math.min(...words.map((r) => r.left)) + 0.5 : t.left >= Math.max(...words.map((r) => r.right)) - 0.5
          if (!after) problems.push(`${name}'s tools are not after its title`)
          // Level with the title's first line.
          const lineMid = first.top + first.height / 2
          const toolsMid = t.top + t.height / 2
          if (Math.abs(lineMid - toolsMid) > 4) problems.push(`${name}'s tools sit ${Math.round(toolsMid - lineMid)}px off the title's line`)
        }
      }
      for (const p of el.querySelectorAll('.pc-para')) {
        const r = document.createRange()
        r.selectNodeContents(p)
        for (const box of r.getClientRects()) if (box.width > 0) inside(`${name}'s words`, box)
        const holder = getComputedStyle(p, '::before').content
        if (holder !== 'none' && holder !== 'normal') problems.push(`${name} shows ${holder} in an empty paragraph`)
      }
    }
    // The tree: each section's row reads in its title's direction, inside the tree.
    const tree = document.querySelector('[role="tree"]')?.getBoundingClientRect()
    for (const row of document.querySelectorAll('[data-tree-section-id]')) {
      const label = row.querySelector('.pt-label')
      if (!label || !tree) continue
      const words = label.textContent ?? ''
      const wanted = strong(words)
      const dir = getComputedStyle(label).direction
      if (wanted && dir !== wanted) problems.push(`the tree row "${words}" reads ${dir}`)
      const r = label.getBoundingClientRect()
      if (r.left < tree.left - 0.5 || r.right > tree.right + 0.5) problems.push(`the tree row "${words}" leaves the tree`)
      // Its title's beginning is at the row's reading start: the right edge for Arabic.
      const range = document.createRange()
      const node = label.querySelector('bdi')?.firstChild ?? label.firstChild
      if (node?.textContent) {
        range.setStart(node, 0)
        range.setEnd(node, 1)
        const g = range.getBoundingClientRect()
        const gap = wanted === 'rtl' ? r.right - g.right : g.left - r.left
        if (wanted && gap > 3) problems.push(`the tree row "${words}" does not begin at its reading start (${Math.round(gap)}px in)`)
      }
    }
    return { problems }
  })
}

/** The heading as the record's sources draw it (`canvas.css`, the heading's numbers). */
function headingStyle(page: Page) {
  return page.evaluate(() => {
    const reading = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--w-reading-size')) || 18
    const sections = [...document.querySelectorAll('.pc-section')]
    const [first, second] = sections
    const text = second!.querySelector('.pc-heading-text')!
    const h2 = second!.querySelector('.pc-heading')!
    const para = second!.querySelector('.pc-para')!
    const cs = getComputedStyle(text)
    const add = document.querySelector('.ed-add-section')
    const addStyle = add ? getComputedStyle(add) : null
    return {
      reading,
      size: parseFloat(cs.fontSize),
      weight: cs.fontWeight,
      // The space above a heading: from the end of the writing in the section before it (the
      // section's own box keeps the upper half of that space, ADR 0252 PEN-3).
      before: second!.getBoundingClientRect().top - first!.querySelector('.pc-para:last-child')!.getBoundingClientRect().bottom,
      // The space below it: from the heading's box to the first paragraph's.
      after: para.getBoundingClientRect().top - h2.getBoundingClientRect().bottom,
      addBorder: addStyle ? addStyle.borderTopStyle === 'none' || parseFloat(addStyle.borderTopWidth) === 0 : null,
      addFill: addStyle?.backgroundColor ?? null,
    }
  })
}

/* ---- the checks ----------------------------------------------------------------- */

for (const size of SIZES) {
  test.describe(`sections at ${size.name}`, () => {
    test('each heading reads in its own direction with its tools after it, nothing over it or out of the window, drawn as the sources draw a heading', async ({ page }) => {
      await open(page, size)
      await rename(page, 1, WORDS.ar.title, 'ar')
      await writeBody(page, 1, WORDS.ar.body, 'ar')
      await rename(page, 2, WORDS.en.long, 'en')
      await writeBody(page, 2, WORDS.en.body, 'en')
      await rename(page, 3, WORDS.ar.long, 'ar')
      // Show each heading's tools the way a writer does, by pointing at it, and measure.
      for (let i = 0; i < 4; i += 1) {
        await section(page, i).locator('.pc-heading-line').hover()
        expect((await measure(page)).problems).toEqual([])
      }
      const style = await headingStyle(page)
      // Word's Heading 1 and Google Docs' Heading 2 are 16pt over an 11pt body.
      expect(style.size).toBeCloseTo((style.reading * 16) / 11, 0)
      expect(style.weight).toBe('400')
      // Google Docs' Heading 1: 24pt before and 6pt after, over the same 11pt body.
      expect(style.before).toBeCloseTo((style.reading * 24) / 11, 0)
      expect(style.after).toBeCloseTo((style.reading * 6) / 11, 0)
      // "Add section" is a row, not a dashed box.
      expect(style.addBorder).toBe(true)
      expect(style.addFill).toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
    })

    for (const lang of ['en', 'ar'] as const) {
      const w = WORDS[lang]

      test(`${lang}: adds, names and splits a section; the caret lands in the new part's heading and the page stays; ⌘Z takes each back`, async ({ page }) => {
        await open(page, size)
        // Add at the end, from the row under the last section.
        const before = await readSections(page)
        await page.getByRole('button', { name: 'Add section', exact: true }).click()
        await expect(page.locator('.pc-section')).toHaveCount(before.length + 1)
        const added = (await readSections(page))[before.length]!
        expect(await caret(page)).toMatchObject({ sectionId: added.id, inHeading: true })
        expect(await headingInView(page, added.id)).toBe(true)
        await write(page, w.title, lang)
        await expect(section(page, before.length).locator('.pc-heading-text')).toHaveText(w.title)
        await expect(treeRow(page, added.id).locator('.pt-label')).toHaveText(w.title)
        expect((await measure(page)).problems).toEqual([])
        await page.keyboard.press('Meta+KeyZ')
        await expect(page.locator('.pc-section')).toHaveCount(before.length + 1)
        await page.keyboard.press('Meta+KeyZ')
        await expect(page.locator('.pc-section')).toHaveCount(before.length)

        // Split a written section at the caret.
        await writeBody(page, 1, w.body, lang)
        const written = await readSections(page)
        await clickBefore(page, 1, w.cut)
        const at = w.body.indexOf(w.cut)
        expect(await caret(page)).toMatchObject({ paragraph: w.body, offset: at, collapsed: true })
        const top = await scrollTop(page)
        await page.keyboard.press('Alt+Meta+KeyK')
        await expect(page.locator('.pc-section')).toHaveCount(written.length + 1)
        const split = await readSections(page)
        expect(split[1]!.body).toBe(w.body.slice(0, at))
        expect(split[2]!.body).toBe(w.body.slice(at))
        expect(await caret(page)).toMatchObject({ sectionId: split[2]!.id, inHeading: true, offset: 0 })
        expect(await scrollTop(page)).toBe(top)
        // The new part's heading follows its words' direction before it has a title.
        const newDir = await section(page, 2).locator('.pc-heading').evaluate((el) => getComputedStyle(el).direction)
        expect(newDir).toBe(lang === 'ar' ? 'rtl' : 'ltr')
        expect((await measure(page)).problems).toEqual([])
        await write(page, w.title, lang)
        await expect(section(page, 2).locator('.pc-heading-text')).toHaveText(w.title)
        // ⌘Z: the name, then the split.
        await page.keyboard.press('Meta+KeyZ')
        await page.keyboard.press('Meta+KeyZ')
        await expect(page.locator('.pc-section')).toHaveCount(written.length)
        expect((await readSections(page))[1]!.body).toBe(w.body)
      })

      test(`${lang}: joins two sections; the caret lands where they met and the page stays; ⌘Z takes it back`, async ({ page }) => {
        await open(page, size)
        await writeBody(page, 1, w.body, lang)
        await writeBody(page, 2, w.second, lang)
        const before = await readSections(page)
        await clickBefore(page, 1, w.cut)
        const top = await scrollTop(page)
        await page.keyboard.press('Alt+Shift+Meta+KeyK')
        await expect(page.locator('.pc-section')).toHaveCount(before.length - 1)
        const joined = await readSections(page)
        expect(joined[1]!.id).toBe(before[1]!.id)
        expect(joined[1]!.title).toBe(before[1]!.title)
        // Two bodies written apart meet with a blank line between them: two paragraphs.
        expect(joined[1]!.body).toBe(`${w.body}\n${w.second}`)
        expect(await caret(page)).toMatchObject({ sectionId: before[1]!.id, inHeading: false, paragraph: w.second, offset: 0 })
        expect(await scrollTop(page)).toBe(top)
        expect((await measure(page)).problems).toEqual([])
        await page.keyboard.press('Meta+KeyZ')
        await expect(page.locator('.pc-section')).toHaveCount(before.length)
        expect(await readSections(page)).toEqual(before)
      })
    }

    test('moves a section by dragging its row, by its chord and by the tree’s Move pair; each lands in view and pulses; ⌘Z takes each back', async ({ page }) => {
      await open(page, size)
      await rename(page, 3, WORDS.ar.title, 'ar')
      await writeBody(page, 3, WORDS.ar.body, 'ar')
      const start = await order(page)

      // Drag the last row onto the second: it takes the second's place.
      await clearPulses(page)
      await treeRow(page, start[3]!).dragTo(treeRow(page, start[1]!))
      await expect.poll(() => order(page)).toEqual([start[0], start[3], start[1], start[2]])
      await expect.poll(() => pulsed(page)).toEqual([start[3]])
      expect(await headingInView(page, start[3]!)).toBe(true)
      expect((await measure(page)).problems).toEqual([])
      await page.keyboard.press('Meta+KeyZ')
      await expect.poll(() => order(page)).toEqual(start)

      // The chord, from the page: the caret's section moves, the caret stays in its words.
      await section(page, 1).locator('.pc-para').first().click()
      await settle(page)
      await clearPulses(page)
      await page.keyboard.press('Control+Meta+ArrowDown')
      await expect.poll(() => order(page)).toEqual([start[0], start[2], start[1], start[3]])
      expect(await caret(page)).toMatchObject({ sectionId: start[1] })
      await expect.poll(() => pulsed(page)).toEqual([start[1]])
      expect(await headingInView(page, start[1]!)).toBe(true)
      await page.keyboard.press('Meta+KeyZ')
      await expect.poll(() => order(page)).toEqual(start)

      // The chord, from the tree: the row keeps the keyboard.
      await treeRow(page, start[3]!).focus()
      await settle(page)
      await clearPulses(page)
      await page.keyboard.press('Control+Meta+ArrowUp')
      await expect.poll(() => order(page)).toEqual([start[0], start[1], start[3], start[2]])
      await expect(treeRow(page, start[3]!)).toBeFocused()
      await expect.poll(() => pulsed(page)).toEqual([start[3]])
      expect(await headingInView(page, start[3]!)).toBe(true)
      await page.keyboard.press('Meta+KeyZ')
      await expect.poll(() => order(page)).toEqual(start)

      // The tree's Move pair, pressed with the mouse; it takes its room from the title.
      const row = treeRow(page, start[1]!)
      await row.hover()
      const pair = await row.evaluate((el) => {
        const label = el.querySelector('.pt-label')!.getBoundingClientRect()
        const move = el.querySelector('.pt-move')!.getBoundingClientRect()
        return { labelEnd: label.right, moveStart: move.left }
      })
      expect(pair.labelEnd).toBeLessThanOrEqual(pair.moveStart + 0.5)
      const title = (await readSections(page))[1]!.title
      await clearPulses(page)
      await row.getByRole('button', { name: `Move ${title} down` }).click()
      await expect.poll(() => order(page)).toEqual([start[0], start[2], start[1], start[3]])
      await expect.poll(() => pulsed(page)).toEqual([start[1]])
      expect(await headingInView(page, start[1]!)).toBe(true)
      expect((await measure(page)).problems).toEqual([])
      await page.keyboard.press('Meta+KeyZ')
      await expect.poll(() => order(page)).toEqual(start)
    })

    test('removes a section and restores it from Cuts; it comes back in its place, in view, and pulses; ⌘Z takes each back', async ({ page }) => {
      await open(page, size)
      await rename(page, 2, WORDS.ar.title, 'ar')
      await writeBody(page, 2, WORDS.ar.body, 'ar')
      const start = await readSections(page)
      const removed = start[2]!

      await section(page, 2).locator('.pc-heading-line').hover()
      await page.getByRole('button', { name: `Remove ${removed.title}` }).click()
      await expect(page.locator('.pc-section')).toHaveCount(start.length - 1)
      await page.keyboard.press('Meta+KeyZ')
      await expect.poll(() => readSections(page)).toEqual(start)

      await section(page, 2).locator('.pc-heading-line').hover()
      await page.getByRole('button', { name: `Remove ${removed.title}` }).click()
      await expect(page.locator('.pc-section')).toHaveCount(start.length - 1)
      await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Cuts$/ }) }).click()
      await clearPulses(page)
      await page.getByRole('button', { name: /^Restore/ }).first().click()
      await expect.poll(() => readSections(page)).toEqual(start)
      await expect.poll(() => pulsed(page)).toEqual([removed.id])
      expect(await headingInView(page, removed.id)).toBe(true)
      expect((await measure(page)).problems).toEqual([])
      await page.keyboard.press('Meta+KeyZ')
      await expect(page.locator('.pc-section')).toHaveCount(start.length - 1)
    })
  })
}
