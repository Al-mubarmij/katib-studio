/**
 * THE WRITER'S JOB WITH A MATERIAL, ON SCREEN (ADR 0246; unit MB-1, ADR 0244).
 *
 * The job, from the journey records: a writer reads one source beside the script, at
 * the script's own reading size and at the full height of the stage, while the writing
 * stays in view; takes words from it into the script; follows the link from the script
 * back to those words in the source; and can take the source out again, with ⌘Z as the
 * way back. `reference/patterns/journeys/reading-a-material-beside-the-writing.md`,
 * `adding-a-material.md`, `linking-a-passage-and-the-way-back.md` and
 * `removing-a-material.md`.
 *
 * Every step is one a writer takes, with real input: the Navigator's "+", typing,
 * a double-click on the title, a mouse drag across the words, a press on the act that
 * appears at them, ⌘-click on the underline. Each check runs at the three sizes ADR 0246
 * names, with English and with Arabic content, and measures what the screen shows:
 *
 *  - the lines of source text in view, and the characters on one line, against
 *    Butterick's comfortable measure of 45 to 90 characters (Practical Typography,
 *    "Line length", practicaltypography.com/line-length.html; the studio's reading
 *    column cites the same range, `packages/ui/src/base.css`);
 *  - the reading size and leading, against the script's own page (the source reads as the
 *    page does) and WCAG 1.4.12's line height of at least 1.5;
 *  - that the pane stands beside the writing at the stage's full height, never a strip,
 *    and that nothing overlaps and nothing leaves the window;
 *  - the direction of the text, its letters left to join (no letter spacing, which breaks
 *    Arabic's joins), and the words on screen;
 *  - the header's buttons at WCAG 2.5.8's 24 by 24 pixels, and the header's height.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'

interface Size {
  name: string
  width: number
  height: number
}

const SIZES: readonly Size[] = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1315x837 with both docks open', width: 1315, height: 837 },
  { name: '1440x900', width: 1440, height: 900 },
]

interface Content {
  lang: 'en' | 'ar'
  dir: 'ltr' | 'rtl'
  title: string
  script: string
  quote: string
  paragraphs: readonly string[]
}

const ENGLISH: Content = {
  lang: 'en',
  dir: 'ltr',
  title: 'Interview with the harbour master',
  script: 'The port kept its own time.',
  quote: 'the tide tables were wrong for a decade',
  paragraphs: [
    'The harbour master kept two clocks on the wall of his office. One showed the time in the capital, and the other showed the time of the water, which he said was the only one the boats had ever obeyed.',
    'He had come to the port as a clerk at nineteen, when the fish market still opened before dawn and the ferry to the island ran twice a day. He remembered the smell of diesel and wet rope more than any face.',
    'Most of his work, he said, was paper. Every arrival was written in a ledger by hand, with the name of the boat, the name of its master, the weight of its catch and the hour it tied up at the quay.',
    'The ledgers were kept in a room behind the office, stacked by year on shelves that reached the ceiling. When the room flooded in the great storm, the oldest books were carried to the church hall to dry.',
    'He was proud of the ledgers and did not trust the new system that replaced them. A screen, he said, could tell you where a boat was, but it could not tell you who had been waiting for it on the quay.',
    'The fishermen called him the clock, because he was always at the harbour wall at the turn of the tide. He said he went there to count the boats, but his wife said he went there to be counted himself.',
    'The worst year he remembered was the one when the ferry sank on the rocks at the mouth of the bay. Nobody was lost, but the island was cut off for three weeks, and bread was carried over in rowing boats.',
    'After that winter the town paid for a survey of the channel, and the surveyors found that the tide tables were wrong for a decade, off by almost twenty minutes at the spring tides, which no one had noticed.',
    'He laughed when he told us this. Every fisherman in the port, he said, had known the tables were wrong, and had simply left twenty minutes early, and nobody had thought to tell the office.',
    'When he retired, the harbour board gave him the second clock, the one that showed the tide. It hangs in his kitchen now, and he still looks at it every morning before he looks out of the window.',
    'He asked us not to make him sound wise. He had only watched the water for a long time, he said, and anyone who did the same would learn what the water knew, which was very little and very old.',
    'At the end of the interview he walked us back to the quay and pointed out the old ledger room, now a café. The shelves are still there, he said, and on a quiet day you can still smell the paper.',
  ],
}

const ARABIC: Content = {
  lang: 'ar',
  dir: 'rtl',
  title: 'مقابلة مع مدير الميناء',
  script: 'كان للميناء وقته الخاص.',
  quote: 'كانت جداول المد خاطئة عشر سنوات',
  paragraphs: [
    'كان مدير الميناء يعلق ساعتين على جدار مكتبه. الأولى تشير إلى وقت العاصمة، والثانية تشير إلى وقت الماء، وكان يقول إنها الوحيدة التي أطاعتها القوارب يوماً.',
    'جاء إلى الميناء كاتباً في التاسعة عشرة، حين كان سوق السمك يفتح قبل الفجر، وكانت العبارة إلى الجزيرة تبحر مرتين في اليوم. وكان يتذكر رائحة الوقود والحبال المبللة أكثر من أي وجه.',
    'قال إن معظم عمله كان على الورق. كل قارب يصل يكتب في سجل باليد، باسمه واسم ربانه ووزن صيده والساعة التي ربط فيها عند الرصيف.',
    'كانت السجلات تحفظ في غرفة خلف المكتب، مرصوصة حسب السنة على رفوف تبلغ السقف. وحين غمرت المياه الغرفة في العاصفة الكبيرة، حملت أقدم الدفاتر إلى قاعة الكنيسة لتجف.',
    'كان فخوراً بالسجلات ولم يثق بالنظام الجديد الذي حل محلها. قال إن الشاشة تخبرك أين القارب، لكنها لا تخبرك من كان ينتظره على الرصيف.',
    'كان الصيادون يسمونه الساعة، لأنه كان دائماً عند سور الميناء حين ينقلب المد. قال إنه يذهب ليعد القوارب، وقالت زوجته إنه يذهب ليعده الناس هو.',
    'أسوأ سنة يتذكرها هي السنة التي غرقت فيها العبارة على الصخور عند مدخل الخليج. لم يفقد أحد، لكن الجزيرة انقطعت ثلاثة أسابيع، وكان الخبز يحمل إليها في قوارب التجديف.',
    'بعد ذلك الشتاء دفعت البلدة ثمن مسح للقناة، ووجد المساحون أنه كانت جداول المد خاطئة عشر سنوات، متأخرة نحو عشرين دقيقة في أيام المد العالي، ولم ينتبه أحد.',
    'ضحك وهو يروي لنا ذلك. قال إن كل صياد في الميناء كان يعرف أن الجداول خاطئة، فكان يخرج قبل موعده بعشرين دقيقة، ولم يخطر لأحد أن يخبر المكتب.',
    'حين تقاعد، أهداه مجلس الميناء الساعة الثانية، التي تشير إلى المد. إنها معلقة في مطبخه الآن، وما زال ينظر إليها كل صباح قبل أن ينظر من النافذة.',
    'طلب منا ألا نجعله يبدو حكيماً. قال إنه راقب الماء زمناً طويلاً فحسب، وإن من يفعل مثله يتعلم ما يعرفه الماء، وهو قليل جداً وقديم جداً.',
    'في آخر المقابلة رافقنا إلى الرصيف وأشار إلى غرفة السجلات القديمة، وقد صارت مقهى. قال إن الرفوف ما زالت هناك، وإنك في يوم هادئ تشم رائحة الورق.',
  ],
}

const LANGUAGES: readonly Content[] = [ENGLISH, ARABIC]

/** Butterick's comfortable line: an average of 45 to 90 characters. */
const LINE_MIN = 45
const LINE_MAX = 90
/** WCAG 1.4.12: a line height of at least 1.5 times the font size. */
const LEADING_MIN = 1.5
/** WCAG 2.5.8: a pointer target of at least 24 by 24 CSS pixels. */
const TARGET_MIN = 24

interface Box {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

/** A writer's new material: the Navigator's "+" ▸ Paste text, the text typed in, Escape, named. */
async function addPastedMaterial(page: Page, content: Content): Promise<void> {
  const branch = page.locator('[data-materials-branch]')
  await branch.hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
  const pane = page.locator('#mr-pane')
  await expect(pane).toBeVisible()
  const editing = pane.getByRole('textbox', { name: /the source’s text/ })
  await expect(editing).toBeFocused()
  for (const [index, paragraph] of content.paragraphs.entries()) {
    if (index > 0) await page.keyboard.press('Enter')
    await page.keyboard.insertText(paragraph)
  }
  await page.keyboard.press('Escape')
  await expect(pane.locator('.mr-page--editing')).toHaveCount(0)
  await pane.getByRole('heading', { level: 2 }).dblclick()
  await pane.getByRole('textbox', { name: 'Title', exact: true }).fill(content.title)
  await page.keyboard.press('Enter')
  await expect(pane.getByRole('heading', { level: 2 })).toHaveText(content.title)
}

/** The writer's line in the script, with the caret left at its end. */
async function writeInTheScript(page: Page, content: Content): Promise<void> {
  const canvas = page.locator('.ProseMirror').first()
  await canvas.click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.keyboard.insertText(content.script)
}

/** What the screen shows of the pane, the writing and the docks. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const box = (el: Element | null): Box | null => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      if (r.width === 0 && r.height === 0) return null
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }
    }
    const pane = document.querySelector('#mr-pane')
    const scroller = pane?.querySelector('.mr-pane__body') ?? null
    const text = pane?.querySelector('.mr-page:not(.mr-page--editing)') ?? null
    // The page's own paragraph for words in the source's language: a paragraph of the
    // script's own class, with the source's `lang`, set beside the editor (never inside
    // it, which would be an edit) and read. The page gives Arabic more leading than Latin
    // (ADR 0243 §3), so the source is held to the rule for its own language.
    const editor = document.querySelector('.ProseMirror')
    const para = document.createElement('p')
    para.className = editor?.querySelector('p')?.className ?? ''
    const lang = text?.getAttribute('lang')
    if (lang) para.setAttribute('lang', lang)
    para.textContent = text?.textContent?.slice(0, 40) ?? ''
    editor?.parentElement?.append(para)
    const textStyle = text ? getComputedStyle(text) : null
    const paraComputed = editor ? getComputedStyle(para) : null
    const paraStyle = paraComputed
      ? { fontSize: paraComputed.fontSize, lineHeight: paraComputed.lineHeight, fontFamily: paraComputed.fontFamily }
      : null
    para.remove()
    const lineHeight = textStyle ? parseFloat(textStyle.lineHeight) : 0
    let linesInView = 0
    if (text && scroller) {
      const t = text.getBoundingClientRect()
      const s = scroller.getBoundingClientRect()
      const visible = Math.max(0, Math.min(t.bottom, s.bottom) - Math.max(t.top, s.top))
      linesInView = Math.floor(visible / lineHeight)
    }
    // The characters a line, as Butterick counts them: the average over the full lines of
    // the source's text (a paragraph's last line is short by nature and does not count),
    // read off the rendered glyphs (each character's rectangle), not computed from a width.
    let charsOnALine = 0
    const node = text?.firstChild
    if (node && node.nodeType === Node.TEXT_NODE) {
      const all = node.textContent ?? ''
      const range = document.createRange()
      const lines: { count: number; last: boolean }[] = []
      let top: number | null = null
      let count = 0
      for (let i = 0; i < Math.min(all.length, 3000); i++) {
        if (all[i] === '\n') {
          if (count > 0) lines.push({ count, last: true })
          count = 0
          top = null
          continue
        }
        range.setStart(node, i)
        range.setEnd(node, i + 1)
        const rect = range.getClientRects()[0]
        if (!rect) continue
        if (top !== null && Math.abs(rect.top - top) > lineHeight / 2) {
          lines.push({ count, last: false })
          count = 0
        }
        top = rect.top
        count += 1
      }
      const full = lines.filter((line) => !line.last)
      if (full.length > 0) charsOnALine = Math.round(full.reduce((sum, line) => sum + line.count, 0) / full.length)
    }
    const stage = document.querySelector('.ed-stage')
    return {
      window: { width: window.innerWidth, height: window.innerHeight },
      stage: box(stage),
      writing: box(document.querySelector('.ed-stage > .ed-manuscript')),
      pane: box(pane),
      scroller: box(scroller),
      text: box(text),
      navigator: box(document.querySelector('.ed-dock--left')),
      properties: box(document.querySelector('.ed-dock--right')),
      popup: box(document.querySelector('.mr-selection-acts')),
      head: box(pane?.querySelector('.mr-pane__head') ?? null),
      headButtons: [...(pane?.querySelectorAll('.mr-pane__head button') ?? [])].map((button) => {
        const r = button.getBoundingClientRect()
        return { name: button.getAttribute('aria-label') ?? button.textContent ?? '', width: r.width, height: r.height }
      }),
      letterSpacing: textStyle?.letterSpacing ?? '',
      linesInView,
      charsOnALine,
      fontSize: textStyle ? parseFloat(textStyle.fontSize) : 0,
      lineHeight,
      fontFamily: textStyle?.fontFamily ?? '',
      direction: textStyle?.direction ?? '',
      scriptFontSize: paraStyle ? parseFloat(paraStyle.fontSize) : 0,
      scriptLineHeight: paraStyle ? parseFloat(paraStyle.lineHeight) : 0,
      scriptFontFamily: paraStyle?.fontFamily ?? '',
    }
  })
}

type Measured = Awaited<ReturnType<typeof measure>>

const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5

/** The source is read beside the writing, at the page's reading size, and nothing is crushed or crossed. */
function expectReadable(m: Measured, content: Content): void {
  expect(m.pane, 'the pane is on screen').not.toBeNull()
  expect(m.writing, 'the writing is on screen').not.toBeNull()
  expect(m.stage).not.toBeNull()
  const pane = m.pane!
  const writing = m.writing!
  const stage = m.stage!
  // Beside the writing, at the stage's full height: never a strip under it.
  expect(Math.abs(pane.top - stage.top), 'the pane starts at the top of the stage').toBeLessThanOrEqual(1)
  expect(Math.abs(pane.height - stage.height), 'the pane takes the stage\'s full height').toBeLessThanOrEqual(1)
  expect(pane.left, 'the pane stands beside the writing, not under it').toBeGreaterThanOrEqual(writing.right - 1)
  // The writing keeps its own floor beside it (34rem, `editor.css`).
  expect(writing.width, 'the writing keeps its floor').toBeGreaterThanOrEqual(34 * 16 - 1)
  // The source reads as the page does.
  expect(m.fontSize, 'the reading size is the page\'s').toBe(m.scriptFontSize)
  expect(m.fontFamily, 'the reading face is the page\'s').toBe(m.scriptFontFamily)
  expect(m.lineHeight / m.fontSize, 'the leading is the page\'s').toBeCloseTo(m.scriptLineHeight / m.scriptFontSize, 2)
  expect(m.lineHeight / m.fontSize, 'WCAG 1.4.12').toBeGreaterThanOrEqual(LEADING_MIN)
  expect(m.charsOnALine, 'Butterick: at least 45 characters a line').toBeGreaterThanOrEqual(LINE_MIN)
  expect(m.charsOnALine, 'Butterick: at most 90 characters a line').toBeLessThanOrEqual(LINE_MAX)
  expect(m.direction, 'the text keeps its own direction').toBe(content.dir)
  expect(m.letterSpacing, 'no letter spacing: Arabic\'s letters stay joined').toBe('normal')
  // The header is the docks' header, its buttons at WCAG 2.5.8's target.
  for (const button of m.headButtons) {
    expect(button.width, `${button.name} is at least 24px wide`).toBeGreaterThanOrEqual(TARGET_MIN - 0.5)
    expect(button.height, `${button.name} is at least 24px tall`).toBeGreaterThanOrEqual(TARGET_MIN - 0.5)
  }
  // Nothing overlaps; nothing leaves the window.
  const regions = [writing, pane, m.navigator, m.properties].filter((b): b is Box => b !== null)
  for (const [i, a] of regions.entries()) {
    expect(a.left, 'inside the window').toBeGreaterThanOrEqual(-0.5)
    expect(a.right, 'inside the window').toBeLessThanOrEqual(m.window.width + 0.5)
    for (const b of regions.slice(i + 1)) expect(overlaps(a, b), 'no two regions overlap').toBe(false)
  }
}

/** Select the words with the mouse, as a writer does: press on the first character and drag to the last. */
async function dragAcross(page: Page, container: string, words: string): Promise<void> {
  const ends = await page.evaluate(
    ({ container, words }) => {
      const root = document.querySelector(container)!
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let offset = 0
      const text = root.textContent ?? ''
      const start = text.indexOf(words)
      const end = start + words.length
      let first: DOMRect | null = null
      let last: DOMRect | null = null
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const length = node.textContent!.length
        const range = document.createRange()
        if (!first && start < offset + length) {
          range.setStart(node, start - offset)
          range.setEnd(node, start - offset + 1)
          first = range.getClientRects()[0] ?? null
        }
        if (!last && end - 1 < offset + length) {
          range.setStart(node, end - 1 - offset)
          range.setEnd(node, end - offset)
          const rects = range.getClientRects()
          last = rects[rects.length - 1] ?? null
        }
        offset += length
      }
      const rtl = getComputedStyle(root).direction === 'rtl'
      if (!first || !last) return null
      return {
        from: { x: rtl ? first.right - 0.5 : first.left + 0.5, y: first.top + first.height / 2 },
        to: { x: rtl ? last.left + 0.5 : last.right - 0.5, y: last.top + last.height / 2 },
      }
    },
    { container, words },
  )
  expect(ends, `the words "${words}" are on screen`).not.toBeNull()
  await page.mouse.move(ends!.from.x, ends!.from.y)
  await page.mouse.down()
  await page.mouse.move(ends!.to.x, ends!.to.y, { steps: 12 })
  await page.mouse.up()
}

/**
 * Bring the words to the top of the pane's middle third by setting the scroller's own
 * position, as `selectionContextMenu.spec.ts` brings a paragraph into view.
 *
 * Not with the wheel. In Playwright's WebKit build, words selected in editable text
 * shortly after a scroll from the wheel, from a key such as End, or from a smooth
 * `scrollTo` leave the browser context unable to close: every step passes and the
 * teardown times out. It takes more than a few words (39 characters did it, 10 and 20 did
 * not), and a plain page with no studio code does the same. The same words selected a
 * few seconds later, or after a scroll set as here, close at once; Chromium and Firefox
 * never do it; and the page answers and takes typing throughout (MB-1, 2026-09-26). It
 * is the harness, not the studio. The drag across the words stays the writer's own.
 */
async function scrollToWords(page: Page, words: string): Promise<void> {
  await page.locator('#mr-pane .mr-pane__body').evaluate((scroller, words) => {
    const node = scroller.querySelector('.mr-page')!.firstChild!
    const start = (node.textContent ?? '').indexOf(words)
    const range = document.createRange()
    range.setStart(node, start)
    range.setEnd(node, start + words.length)
    const box = scroller.getBoundingClientRect()
    scroller.scrollTop = scroller.scrollTop + range.getBoundingClientRect().top - (box.top + box.height / 3)
  }, words)
}

for (const content of LANGUAGES) {
  for (const size of SIZES) {
    test.describe(`a material, ${content.lang}, at ${size.name}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: size.width, height: size.height })
        await newProject(page)
        // Both docks are open, as a writer's desk starts (the studio's default layout).
        await expect(page.locator('.ed-dock--left')).toBeVisible()
        await expect(page.locator('.ed-dock--right')).toBeVisible()
        await writeInTheScript(page, content)
      })

      test('is read beside the script, then its words go into the script and the link comes back to them', async ({
        page,
      }) => {
        await addPastedMaterial(page, content)

        // READ: beside the writing, at the full height of the stage, as the page reads.
        const read = await measure(page)
        console.log(
          `MEASURE ${content.lang} ${size.name}: lines in view ${read.linesInView}, characters a line ${read.charsOnALine}, ` +
            `pane ${Math.round(read.pane?.width ?? 0)}x${Math.round(read.pane?.height ?? 0)}, header ${Math.round(read.head?.height ?? 0)}, ` +
            `text ${read.fontSize}px on ${read.lineHeight}px, writing ${Math.round(read.writing?.width ?? 0)}, ` +
            `navigator ${read.navigator ? 'shown' : 'gave way'}, properties ${read.properties ? 'shown' : 'gave way'}`,
        )
        expectReadable(read, content)
        expect(read.linesInView, 'the source gets the stage, not a strip').toBeGreaterThanOrEqual(12)
        await expect(page.locator('#mr-pane .mr-pane__title')).toHaveText(content.title)
        // The writing is still there to write in.
        await expect(page.locator('.ProseMirror').first()).toContainText(content.script)

        // TAKE THE WORDS: the caret at the end of the writer's line, then the words selected
        // in the source; the acts appear at the selection, not in a bar.
        //
        // The caret goes there with a click past the line's last word, the way a writer puts
        // it back. Not with End: on a Mac, End scrolls to the end of the document and leaves
        // the caret where it is (Cocoa's `scrollToEndOfDocument:`, which Playwright sends),
        // and a keyboard scroll just before the words are selected is the WebKit stall
        // described at `scrollToWords`.
        await page.locator('.ProseMirror p').first().click()
        expect(
          await page.evaluate(() => {
            const selection = window.getSelection()
            const line = document.querySelector('.ProseMirror p')
            if (!selection?.isCollapsed || !selection.focusNode || !line?.contains(selection.focusNode)) return null
            const before = document.createRange()
            before.setStart(line, 0)
            before.setEnd(selection.focusNode, selection.focusOffset)
            return before.toString() === line.textContent
          }),
          'the caret is at the end of the writer\'s line',
        ).toBe(true)
        await scrollToWords(page, content.quote)
        await dragAcross(page, '#mr-pane .mr-page', content.quote)
        const acts = page.locator('.mr-selection-acts')
        await expect(acts).toBeVisible()
        // Where the acts stand: inside the window, and over the source they act on.
        const popup = (await acts.boundingBox())!
        const paneBox = (await page.locator('#mr-pane').boundingBox())!
        const viewport = page.viewportSize()!
        expect(popup.x, 'the acts stay in the window').toBeGreaterThanOrEqual(0)
        expect(popup.x + popup.width, 'the acts stay in the window').toBeLessThanOrEqual(viewport.width)
        expect(popup.x, 'the acts stay over the source').toBeGreaterThanOrEqual(paneBox.x - 0.5)
        expect(popup.x + popup.width, 'the acts stay over the source').toBeLessThanOrEqual(paneBox.x + paneBox.width + 0.5)
        await acts.getByRole('button', { name: /into the writing/ }).click()
        const underline = page.locator('.ProseMirror .pc-source-passage')
        await expect(underline).toHaveText(content.quote)
        // The acts go once the words are in the writing.
        await expect(acts).toHaveCount(0)

        // THE WAY BACK: the pane closed, the underline's ⌘-click opens the source beside
        // the writing at the words, lit and in view.
        await page.getByRole('button', { name: 'Close the materials pane' }).click()
        await expect(page.locator('#mr-pane')).toHaveCount(0)
        await underline.click({ modifiers: ['Meta'] })
        const found = page.locator('#mr-pane .mr-page__found')
        await expect(found).toHaveText(content.quote)

        // LET GO: the way back selects the words, so the acts come with them; Escape lets
        // the words go and the acts with them, and the words stay lit.
        await expect(acts).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(acts).toHaveCount(0)
        expect(await page.evaluate(() => window.getSelection()?.isCollapsed), 'the words are let go').toBe(true)
        await expect(found).toHaveText(content.quote)

        const back = await measure(page)
        expectReadable(back, content)
        const lit = (await found.boundingBox())!
        expect(lit.y, 'the words are in view').toBeGreaterThanOrEqual(back.scroller!.top)
        expect(lit.y + lit.height, 'the words are in view').toBeLessThanOrEqual(back.scroller!.bottom)
        await expect(page.locator('.ProseMirror').first()).toContainText(content.script)
      })

      test('is taken out of the project in one act, and ⌘Z brings it back', async ({ page }) => {
        await addPastedMaterial(page, content)
        await page.getByRole('button', { name: `More actions for ${content.title}` }).click()
        await page.getByRole('menuitem', { name: `Remove "${content.title}"` }).click()
        await expect(page.locator('#mr-pane')).toHaveCount(0)
        // With the pane gone the room is back, and a Navigator that gave way comes back by itself.
        await expect(page.locator('.ed-dock--left')).toBeVisible()
        const branch = page.locator('[data-materials-branch]')
        if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
        // No material is left in the branch: the one added was the only one (a second,
        // empty "Untitled material" is what the owner saw on 2026-09-25).
        await expect(page.locator('[data-tree-material-id]')).toHaveCount(0)
        await page.locator('.ProseMirror').first().click()
        await page.keyboard.press('Meta+z')
        // The material is back, and so is the pane it was read in.
        await expect(page.locator('#mr-pane .mr-pane__title')).toHaveText(content.title)
      })
    })
  }
}

test('a web address is one line above the page, ends with Enter and names the material; Escape on a blank one takes it away', async ({ page }) => {
  await newProject(page)
  const materials = page.getByRole('treeitem', { name: /^Materials/ })
  const add = async () => {
    await materials.hover()
    await page.getByRole('button', { name: 'Add material' }).first().click()
    await page.getByRole('menuitem', { name: 'From a web address…' }).click()
  }
  const address = page.getByRole('textbox', { name: 'Web address' })
  await add()
  await expect(address).toBeFocused()
  expect((await address.boundingBox())!.height).toBeLessThan(48)
  await page.keyboard.press('Escape')
  await expect(address).toHaveCount(0)
  await add()
  await page.keyboard.type('https://rawa.example/jo')
  await page.keyboard.press('Enter')
  await expect(address).not.toBeFocused()
  await expect(page.locator('.mr-pane__title')).toHaveText('rawa.example/jo')
})
