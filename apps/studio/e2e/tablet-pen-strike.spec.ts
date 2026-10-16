/**
 * A PENCIL'S SCRATCH-OUT ON A TABLET (ADR 0252; the owner on a real iPad, 2026-10-16: a
 * strike through a section's words "selects apart from the body the header of the section as
 * well and maybe the body of the section above").
 *
 * HOW SCRIBBLE GETS ITS WORDS. For a gesture stroke, UIKit asks WebKit for the text under the
 * stroke's rectangle, and WebKit builds that range from the rectangle's two corners: the
 * editable position closest to its top-left corner and the one closest to its bottom-right
 * (`WebPageIOS.mm`, `requestDocumentEditingContext`, `closestEditablePositionInElementForAbsolutePoint`
 * at `minXMinYCorner` and `maxXMaxYCorner`). A stroke runs a little above and below the words
 * it crosses, so a corner falls in the space between two lines, and the box that holds that
 * space decides which block the corner lands in. The heading's 6pt below sat inside the
 * heading's own row, so the space over a section's first line answered for the heading.
 *
 * WHAT THIS DRIVES. The same question, asked of the engine: `caretRangeFromPoint` down every
 * gap between two blocks of writing, and at the two corners of strokes over words. A point in
 * a gap belongs to the nearer line (each block keeps its half of the space it shares), and a
 * stroke that stays nearer its own line keeps its range inside the block it crosses. Inside
 * one paragraph WebKit gives the space between two lines to the lower one; that is the engine
 * on every page and stays within the paragraph. Playwright's WebKit has no UIKit, so
 * Scribble's own choice of words inside that range is seen only on a real iPad (ADR 0252,
 * the owner's walk).
 */
import { test, expect, type Locator, type Page } from '@playwright/test'
import { TABLET_SIZES, isPhone, newProjectByTouch, openStudio, type ContentLanguage } from './phoneHelpers'

/** The iPad's two sizes, and Slide Over's 320 column, where the studio is its phone app. */
const SIZES = [...TABLET_SIZES, { width: 320, height: 1133 }] as const

const WORDS = {
  en: {
    heading: 'The morning market',
    first: 'Morning',
    long: 'Morning light falls on the courtyard of the great mosque while the city wakes slowly around it and the traders open their doors to the first customers of the day, calling out the prices of saffron, cloth and copper as the bells of the water sellers ring along the narrow streets below the old walls.',
    middle: 'saffron',
    next: 'Evening',
    second: 'Evening comes quietly over the river and the last boats turn for home.',
    after: 'Night falls.',
  },
  ar: {
    heading: 'سوق الصباح',
    first: 'يسقط',
    long: 'يسقط ضوء الصباح على صحن المسجد الكبير والمدينة تستيقظ ببطء من حوله والتجار يفتحون أبوابهم لأول زبائن النهار وينادون بأسعار الزعفران والقماش والنحاس بينما تدق أجراس السقائين في الأزقة الضيقة تحت الأسوار القديمة وتعلو أصوات الباعة في الأسواق.',
    middle: 'الزعفران',
    next: 'ويأتي',
    second: 'ويأتي المساء هادئا فوق النهر وتعود آخر القوارب إلى بيوتها.',
    after: 'ويحل الليل.',
  },
} as const

/** A new video project in `language`, by touch, from the library's own window. */
async function newProjectIn(page: Page, language: ContentLanguage): Promise<void> {
  if (isPhone(page)) {
    await newProjectByTouch(page, 'YouTube video', language === 'ar' ? 'Arabic' : 'English')
    return
  }
  await page.getByRole('button', { name: 'New project' }).tap()
  const window = page.getByRole('dialog', { name: 'New project' })
  await window.locator('label.np-choice').filter({ hasText: /^YouTube video$/ }).tap()
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: language === 'ar' ? 'Arabic' : 'English' })
  await window.getByRole('button', { name: 'Create' }).tap()
  await expect(page.locator('.pc-editor').first()).toBeVisible({ timeout: 20_000 })
}

/** Selects all of `block`'s own words, so what is typed next writes over them. */
async function selectWords(block: Locator): Promise<void> {
  await block.tap()
  await block.evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const selection = document.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
  })
}

/**
 * The second section written as a writer writes it: a title, a paragraph long enough to wrap,
 * then a second one; and the third section's first line, so the second has a section below.
 */
async function writeTheSection(page: Page, language: ContentLanguage): Promise<void> {
  const words = WORDS[language]
  const sections = page.locator('.pc-editor .pc-section')
  await selectWords(sections.nth(1).locator('.pc-heading-text'))
  await page.keyboard.insertText(words.heading)
  await selectWords(sections.nth(1).locator('.pc-para').first())
  await page.keyboard.insertText(words.long)
  // A writer's keys come apart in time; at machine speed the engine reads a stale caret.
  await page.waitForTimeout(100)
  await page.keyboard.press('Enter')
  const next = sections.nth(1).locator('.pc-para').nth(1)
  await expect(next).toBeVisible()
  await next.tap()
  await page.keyboard.insertText(words.second)
  await selectWords(sections.nth(2).locator('.pc-para').first())
  await page.keyboard.insertText(words.after)
  await expect(sections.nth(1).locator('.pc-heading-text')).toHaveText(words.heading)
  await expect(sections.nth(1).locator('.pc-para')).toHaveText([words.long, words.second])
  await expect(sections.nth(2).locator('.pc-para').first()).toHaveText(words.after)
}

/**
 * Down each gap between two blocks of writing (a heading and its first line, two paragraphs,
 * a section's last line and the next heading), the share of the space between their glyphs
 * that the engine gives to the block above.
 */
function gapShares(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('.pc-editor')!
    const sections = [...root.querySelectorAll('.pc-section')]
    const glyphs = (el: Element) => {
      const lines: DOMRect[] = []
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        const range = document.createRange()
        range.selectNodeContents(text)
        lines.push(...[...range.getClientRects()].filter((r) => r.height > 0))
      }
      if (!lines.length) throw new Error(`no words in ${el.className}`)
      return {
        top: Math.min(...lines.map((r) => r.top)),
        bottom: Math.max(...lines.map((r) => r.bottom)),
        left: Math.max(...lines.map((r) => r.left)),
        right: Math.min(...lines.map((r) => r.right)),
      }
    }
    const blockAt = (x: number, y: number) => {
      const r = document.caretRangeFromPoint(x, y)
      const node = r?.startContainer
      return (node instanceof Element ? node : node?.parentElement)?.closest('.pc-para, .pc-heading') ?? null
    }
    const s1 = sections[1]!
    const s2 = sections[2]!
    const paras = s1.querySelectorAll('.pc-para')
    const pairs: [string, Element, Element][] = [
      ['a heading and its first line', s1.querySelector('.pc-heading')!, paras[0]!],
      ['two paragraphs', paras[0]!, paras[1]!],
      ["a section's last line and the next heading", paras[1]!, s2.querySelector('.pc-heading')!],
    ]
    return pairs.map(([name, above, below]) => {
      const a = glyphs(above)
      const b = glyphs(below)
      const x = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2
      let split = b.top
      for (let y = a.bottom; y <= b.top; y += 0.5) {
        const owner = blockAt(x, y)
        if (owner !== above) {
          split = y
          // Everything below the split must be the lower block's.
          for (let z = y; z <= b.top; z += 0.5) if (blockAt(x, z) !== below) return { name, share: -1, at: z }
          break
        }
      }
      return { name, share: (split - a.bottom) / (b.top - a.bottom), at: split }
    })
  })
}

/**
 * The range the engine gives a stroke over `word` in the second section, from its rectangle's
 * corners. The stroke spans the word's glyphs across the line and reaches up and down `reach`
 * of the way to the nearest line of writing above and below.
 */
function strokeOver(page: Page, at: { where: 'body' | 'heading'; word: string; reach: number }) {
  return page.evaluate(({ where, word, reach }) => {
    const root = document.querySelector<HTMLElement>('.pc-editor')!
    const section = root.querySelectorAll('.pc-section')[1]!
    const scope = where === 'heading' ? section.querySelector('.pc-heading-text')! : section
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
    let node: Text | null = null
    let index = -1
    for (let next = walker.nextNode(); next; next = walker.nextNode()) {
      const found = next.textContent!.indexOf(word)
      if (found >= 0) {
        node = next as Text
        index = found
        break
      }
    }
    if (!node) throw new Error(`no "${word}" on the page`)
    const wordRange = document.createRange()
    wordRange.setStart(node, index)
    wordRange.setEnd(node, index + word.length)
    const glyphs = [...wordRange.getClientRects()]
    const box = {
      left: Math.min(...glyphs.map((r) => r.left)),
      right: Math.max(...glyphs.map((r) => r.right)),
      top: Math.min(...glyphs.map((r) => r.top)),
      bottom: Math.max(...glyphs.map((r) => r.bottom)),
    }
    // Every line of writing on the page, as the boxes of its glyphs.
    const lines: { top: number; bottom: number }[] = []
    const all = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let text = all.nextNode(); text; text = all.nextNode()) {
      if (!text.parentElement?.closest('.pc-para, .pc-heading')) continue
      const r = document.createRange()
      r.selectNodeContents(text)
      for (const rect of r.getClientRects()) if (rect.height > 0) lines.push({ top: rect.top, bottom: rect.bottom })
    }
    const above = Math.max(...lines.filter((l) => l.bottom <= box.top + 1).map((l) => l.bottom), box.top - 40)
    const below = Math.min(...lines.filter((l) => l.top >= box.bottom - 1).map((l) => l.top), box.bottom + 40)
    const stroke = {
      left: box.left + 1,
      right: box.right - 1,
      top: box.top - (box.top - above) * reach,
      bottom: box.bottom + (below - box.bottom) * reach,
    }
    // WebKit keeps a corner only when it lands on an editable position
    // (`closestEditablePositionInElementForAbsolutePoint`); a corner on the furniture (the
    // tool row, the phone's small line over a title) gives the stroke no range at all.
    const corner = (x: number, y: number) => {
      const r = document.caretRangeFromPoint(x, y)
      if (!r) throw new Error(`nothing at ${x},${y}`)
      const at = r.startContainer instanceof Element ? r.startContainer : r.startContainer.parentElement!
      return at.closest('[contenteditable="false"]') ? null : r
    }
    const one = corner(stroke.left, stroke.top)
    const two = corner(stroke.right, stroke.bottom)
    if (!one || !two) return { text: '', noRange: true, sameBlock: true, startIn: 'none', endIn: 'none' }
    const covered = document.createRange()
    const [start, end] = one.compareBoundaryPoints(Range.START_TO_START, two) <= 0 ? [one, two] : [two, one]
    covered.setStart(start.startContainer, start.startOffset)
    covered.setEnd(end.startContainer, end.startOffset)
    // The heading's block is its whole `h2`: a point past its words is still its end.
    const block = (n: Node) => (n instanceof Element ? n : n.parentElement)!.closest('.pc-para, .pc-heading')
    const own = block(node)
    return {
      text: covered.toString(),
      noRange: false,
      sameBlock: block(covered.startContainer) === own && block(covered.endContainer) === own,
      startIn: block(covered.startContainer)?.textContent?.slice(0, 20) ?? 'none',
      endIn: block(covered.endContainer)?.textContent?.slice(0, 20) ?? 'none',
    }
  }, at)
}

for (const size of SIZES) {
  for (const language of ['en', 'ar'] as const) {
    test.describe(`a scratch-out at ${size.width}×${size.height}, ${language}`, () => {
      test.use({ viewport: size })

      test('the space between two blocks belongs to the nearer line, and a stroke stays in the block it crosses', async ({ page }) => {
        await openStudio(page)
        await newProjectIn(page, language)
        await writeTheSection(page, language)

        // Each gap splits near its middle: no block answers for the space over its neighbour.
        for (const gap of await gapShares(page)) {
          const message = `${gap.name}: ${JSON.stringify(gap)}`
          expect(gap.share, message).toBeGreaterThan(0.4)
          expect(gap.share, message).toBeLessThan(0.6)
        }

        const w = WORDS[language]
        // Up and down short of halfway to the line above and below: the line a stroke is
        // nearer to is the line it is for.
        for (const reach of [0.2, 0.38]) {
          const cases = [
            { name: 'the first words, under the heading', where: 'body' as const, word: w.first },
            { name: 'a word in the middle of the paragraph', where: 'body' as const, word: w.middle },
            { name: "the first words of the section's second paragraph", where: 'body' as const, word: w.next },
            { name: "the last word of the section's last line", where: 'body' as const, word: w.second.split(' ').at(-1)! },
            { name: "the last word of the first paragraph's last line", where: 'body' as const, word: w.long.split(' ').at(-1)! },
            { name: "the heading's first word", where: 'heading' as const, word: w.heading.split(' ')[0]! },
            { name: "the heading's last word", where: 'heading' as const, word: w.heading.split(' ').at(-1)! },
          ]
          for (const one of cases) {
            const got = await strokeOver(page, { where: one.where, word: one.word, reach })
            const message = `${one.name} (reach ${reach}): ${JSON.stringify(got)}`
            expect(got.sameBlock, message).toBe(true)
          }
        }
      })
    })
  }
}
