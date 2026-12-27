/**
 * THE ARABIC TYPING QUALIFICATION's harness (VD-1, ADR 0257; grounding §11).
 *
 * The reference is the engine's own text field. The W3C's Arabic gap analysis publishes no
 * editing test list (`research/arabic-display-and-proofing-profiles.md` §6), so the page is
 * held to what a plain `<textarea>` does in the same engine with the same keys: each case runs
 * twice, once in a textarea on a page of its own (the positive control, HANDOFF 8) and once in
 * an empty paragraph of the studio's page, and the two records must be equal.
 *
 * A record is the field's text, where the selection's two ends stand in it (logical offsets,
 * counted in UTF-16 units as `selectionStart` counts them), the selected string and the line's
 * direction, taken after every step. A paragraph is drawn `dir="auto"` (`canvasSchema.ts`) with
 * the `lang` of its words (`passageLanguage.ts`), so the textarea is `dir="auto"` with the
 * paragraph's `lang`, under a root of the page's own direction.
 * A line with no letters is the one place the page has a rule of its own: it runs with the
 * writing, right to left in an Arabic document (ADR 0242), and `dir="auto"` says left to right.
 * The control's record says the page's rule there (`asThePageRuns`).
 *
 * WALKS. A key pressed until the caret stops: in the textarea the caret stops at the line's
 * edge, while on the page it goes on into the next paragraph, which is the page being a page.
 * So the textarea walks first, until two presses in a row change nothing, and the page then
 * presses the key exactly as many times as the textarea's caret moved.
 *
 * WHERE THE PAGE GOES ON. A textarea is one paragraph with nothing after it, so it cannot say
 * what a key does at the end of a paragraph that has another below. For the cases that get
 * there the control is a plain editable page (`openPlainPage`): the studio's paragraphs and
 * headings by their words alone, in bare `contenteditable` markup, with none of its code. A
 * walk there also stops when the caret leaves the paragraph, and each walk starts from a caret
 * put inside it (`walkFrom`).
 */
import { expect, type Page } from '@playwright/test'
import { ARABIC_101, pressArabic } from './arabicKeys'

export interface FieldState {
  text: string
  /** Where the selection starts and ends, in the field's text; null when it is not in it. */
  anchor: number | null
  focus: number | null
  selected: string
  direction: string
}

export interface Snap {
  step: string
  state: FieldState
}

/** One text field a case runs in: the textarea, or a paragraph of a page. */
export interface Field {
  readonly kind: 'a plain textarea' | 'a plain page' | 'the page'
  readonly page: Page
  /** The field's state; `lines` reads that many paragraphs of the page, joined by a newline. */
  read(lines?: number): Promise<FieldState>
  /** Selects from `anchor` to `focus` (a caret when they are equal). */
  select(anchor: number, focus?: number): Promise<void>
  /** A point on the character at `index`, in the window: its middle, or `across` of the way
   *  over it from the side it is read from. */
  pointAt(index: number, across?: number): Promise<{ x: number; y: number }>
}

/** The wait after a key, a click or a paste: a key sent at machine speed acts at a stale
 *  caret (Chromium, under ~10 ms), so every step waits as a writer's fingers do. */
export const SETTLE = 70

/** How the words go in. */
export type Way =
  /** A desk keyboard set to Arabic, a key at a time (`arabicKeys.ts`); characters no key
   *  holds (ZWNJ, the Arabic-Indic digits) go in as the input method commits them. */
  | 'keys'
  /** A phone's keyboard: each word committed whole, then the space. */
  | 'words'
  /** An input method's composition (Chromium's CDP): each word grows letter by letter while
   *  underlined as a composition, then is committed, as Gboard and the desk IMEs do. */
  | 'composition'

const pressable = (char: string) => ARABIC_101[char] !== undefined || /^[\x20-\x7e]$/.test(char)

export async function typeInto(page: Page, text: string, way: Way): Promise<void> {
  if (way === 'keys') {
    for (const char of text) {
      if (pressable(char)) await pressArabic(page, char, 50)
      else {
        await page.keyboard.insertText(char)
        await page.waitForTimeout(50)
      }
    }
  } else if (way === 'words') {
    for (const piece of text.split(/( )/)) {
      if (!piece) continue
      await page.keyboard.insertText(piece)
      await page.waitForTimeout(SETTLE)
    }
  } else {
    const cdp = await page.context().newCDPSession(page)
    for (const piece of text.split(/( )/)) {
      if (!piece) continue
      if (piece !== ' ') {
        const letters = [...piece]
        for (let i = 1; i <= letters.length; i++) {
          const composing = letters.slice(0, i).join('')
          await cdp.send('Input.imeSetComposition', {
            text: composing,
            selectionStart: composing.length,
            selectionEnd: composing.length,
          })
          await page.waitForTimeout(40)
        }
      }
      await cdp.send('Input.insertText', { text: piece })
      await page.waitForTimeout(SETTLE)
    }
    await cdp.detach()
  }
  await page.waitForTimeout(150)
}

/**
 * One run of a case, in one field. The case is written once and runs in both fields, so the
 * two runs press the same keys in the same order.
 */
export class Driver {
  readonly snaps: Snap[] = []
  constructor(
    readonly field: Field,
    /** The textarea's walk lengths, which the page's walks replay. */
    private readonly walks: number[],
    /** How many paragraphs of the page a record reads (a paste can make more than one). */
    public lines = 1,
    /** Whether the control is a plain page (`walkFrom`). */
    readonly besideAPage = false,
  ) {}

  get page(): Page {
    return this.field.page
  }

  get isControl(): boolean {
    return this.field.kind !== 'the page'
  }

  async snap(step: string): Promise<FieldState> {
    const state = await this.field.read(this.lines)
    this.snaps.push({ step, state })
    return state
  }

  async type(text: string, way: Way): Promise<void> {
    await typeInto(this.page, text, way)
    await this.snap(`typed "${text}" (${way})`)
  }

  async press(key: string, times = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.page.keyboard.press(key)
      await this.page.waitForTimeout(SETTLE)
      await this.snap(key)
    }
  }

  /** Where the right arrow and the left arrow start from, to cross the whole line. */
  ends(line: string): [right: number, left: number] {
    return /^[A-Za-z]/.test(line) ? [0, line.length] : [line.length, 0]
  }

  /** A walk that goes on from where the last one stood, except beside a plain page: there the
   *  last one left the paragraph, so the caret is put at `start` first. */
  async walkFrom(start: number, key: string): Promise<void> {
    if (this.besideAPage) await this.select(start)
    await this.walk(key)
  }

  /** `key` until the caret stops (the head comment's WALKS). */
  async walk(key: string): Promise<void> {
    if (this.isControl) {
      const before = this.snaps.length
      let last = await this.field.read(this.lines)
      let still = 0
      let moved = 0
      for (let i = 0; i < 200 && still < 2; i++) {
        await this.page.keyboard.press(key)
        await this.page.waitForTimeout(SETTLE)
        const now = await this.field.read(this.lines)
        if (JSON.stringify(now) === JSON.stringify(last)) still++
        else {
          still = 0
          moved = i + 1
        }
        this.snaps.push({ step: `${key} ×${i + 1}`, state: now })
        // Out of the paragraph (a plain page): what the key does next is the next one's.
        if (last.focus !== null && now.focus === null) break
        last = now
      }
      // The presses after the last move are the textarea standing at its edge.
      this.snaps.length = before + moved
      this.walks.push(moved)
    } else {
      const times = this.walks.shift()
      if (times === undefined) throw new Error('the page walks more often than the textarea did')
      for (let i = 0; i < times; i++) {
        await this.page.keyboard.press(key)
        await this.page.waitForTimeout(SETTLE)
        await this.snap(`${key} ×${i + 1}`)
      }
    }
  }

  async select(anchor: number, focus = anchor): Promise<void> {
    await this.field.select(anchor, focus)
    await this.page.waitForTimeout(SETTLE)
    await this.snap(anchor === focus ? `caret at ${anchor}` : `selected ${anchor} to ${focus}`)
  }

  async click(index: number, clickCount: 1 | 2 | 3): Promise<void> {
    const at = await this.field.pointAt(index)
    await this.page.mouse.click(at.x, at.y, { clickCount })
    await this.page.waitForTimeout(SETTLE * 2)
    await this.snap(`${['', 'click', 'double-click', 'triple-click'][clickCount]} on character ${index}`)
  }

  async tap(index: number): Promise<void> {
    // A quarter of the way over the letter, so the caret goes before it whatever the font: at
    // the middle, either side is a fair answer.
    const at = await this.field.pointAt(index, 0.25)
    await this.page.touchscreen.tap(at.x, at.y)
    // Long enough that the next tap is a tap of its own, not the second of a double tap.
    await this.page.waitForTimeout(500)
    await this.snap(`tap on character ${index}`)
  }
}

export type Case = (run: Driver) => Promise<void>

/** The control's record, with a line of no letters running as an Arabic document's does. */
const asThePageRuns = ({ step, state }: Snap): Snap =>
  /\p{L}/u.test(state.text.split('\n')[0]!) ? { step, state } : { step, state: { ...state, direction: 'rtl' } }

/** Runs `body` in the control, then on the page, and holds the page to the control. */
export async function qualify(control: Field, page: Field, body: Case): Promise<Snap[]> {
  const walks: number[] = []
  const besideAPage = control.kind === 'a plain page'
  const reference = new Driver(control, walks, 1, besideAPage)
  await body(reference)
  // The control held something, so equality below is not two empty records agreeing.
  expect(reference.snaps.some((snap) => snap.state.text.length > 0), `${control.kind} took the typing`).toBe(true)
  const studio = new Driver(page, walks, 1, besideAPage)
  await body(studio)
  expect(studio.snaps, `the page does what ${control.kind} does, step by step`).toEqual(reference.snaps.map(asThePageRuns))
  expect(walks, `the page replayed every walk ${control.kind} made`).toEqual([])
  console.log(`QUALIFIED ${reference.snaps.length} steps`)
  return reference.snaps
}

// ── The control: a plain textarea on a page of its own ───────────────────────────────

/** The page's font for its writing, its faces carried whole, and its size. An iPhone puts the
 *  caret at a word's nearer end, which it reckons from the letters' widths, so a tap lands
 *  as it does on the page only in the page's own font. */
async function pageFont(studio: Page): Promise<string> {
  return studio.evaluate(async () => {
    const { fontFamily, fontSize } = getComputedStyle(document.querySelector('.ProseMirror .pc-para')!)
    const faces: string[] = []
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSFontFaceRule)) continue
        if (!fontFamily.includes(rule.style.getPropertyValue('font-family').replace(/["']/g, ''))) continue
        const address = /url\("?([^")]+)/.exec(rule.cssText)?.[1]
        if (!address) continue
        const bytes = new Uint8Array(await (await fetch(new URL(address, sheet.href ?? location.href))).arrayBuffer())
        let binary = ''
        for (const byte of bytes) binary += String.fromCharCode(byte)
        faces.push(rule.cssText.replace(address, `data:font/woff2;base64,${btoa(binary)}`))
      }
    }
    return `${faces.join('\n')}\ntextarea{font-family:${fontFamily} !important;font-size:${fontSize} !important}`
  })
}

/** A textarea alone on a blank page, set as the page's paragraph is. */
export async function openControl(
  studio: Page,
  { root, dir, phone = false }: { root: string; dir: string; phone?: boolean },
): Promise<Field> {
  const page = await studio.context().newPage()
  const viewport = phone ? '<meta name="viewport" content="width=device-width, initial-scale=1">' : ''
  await page.setContent(
    `<!doctype html><html lang="${root}" dir="${dir}"><head><meta charset="utf-8">${viewport}` +
      '<style>body{margin:24px}textarea{box-sizing:border-box;width:100%;height:140px;font:20px/1.6 sans-serif;padding:8px}</style>' +
      '</head><body><textarea dir="auto" lang="ar" spellcheck="false"></textarea></body></html>',
  )
  const textarea = page.locator('textarea')
  if (phone) {
    await page.addStyleTag({ content: await pageFont(studio) })
    await textarea.tap()
  }
  else await textarea.click()
  await expect(textarea).toBeFocused()
  return {
    kind: 'a plain textarea',
    page,
    read: () =>
      textarea.evaluate((el: HTMLTextAreaElement) => {
        const backward = el.selectionDirection === 'backward'
        return {
          text: el.value,
          anchor: backward ? el.selectionEnd : el.selectionStart,
          focus: backward ? el.selectionStart : el.selectionEnd,
          selected: el.value.slice(el.selectionStart, el.selectionEnd),
          direction: getComputedStyle(el).direction,
        }
      }),
    select: (anchor, focus = anchor) =>
      textarea.evaluate(
        (el: HTMLTextAreaElement, [a, f]) => {
          el.focus()
          el.setSelectionRange(Math.min(a, f), Math.max(a, f), f < a ? 'backward' : 'forward')
        },
        [anchor, focus] as const,
      ),
    // A textarea draws its text where no Range reaches, so a twin of it, the same box, font
    // and direction, holds the same text over it, and the character is measured there.
    pointAt: (index, across = 0.5) =>
      textarea.evaluate((el: HTMLTextAreaElement, { at, across }) => {
        const style = getComputedStyle(el)
        const twin = document.createElement('div')
        for (const name of [
          'boxSizing', 'width', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing',
          'wordSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth',
          'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'textAlign', 'textIndent',
        ] as const) {
          twin.style[name] = style[name]
        }
        twin.style.borderStyle = 'solid'
        twin.style.position = 'absolute'
        twin.style.visibility = 'hidden'
        twin.style.whiteSpace = 'pre-wrap'
        twin.style.overflowWrap = 'break-word'
        const box = el.getBoundingClientRect()
        twin.style.left = `${box.left + scrollX}px`
        twin.style.top = `${box.top + scrollY}px`
        twin.dir = 'auto'
        twin.lang = el.lang
        twin.textContent = el.value
        document.body.append(twin)
        const range = document.createRange()
        range.setStart(twin.firstChild!, at)
        range.setEnd(twin.firstChild!, at + 1)
        const rect = range.getClientRects()[0]!
        const latin = /[A-Za-z0-9]/.test(el.value[at]!)
        twin.remove()
        return { x: rect.left + rect.width * (latin ? across : 1 - across), y: rect.top + rect.height / 2 }
      }, { at: index, across }),
  }
}

// ── The page: one empty paragraph of the studio's page ─────────────────────────────

const PARAGRAPHS = '.ProseMirror .pc-para'

/**
 * The other control: the studio's page as a plain one. Every paragraph and heading in its
 * order, by its words, language and place in the tree alone; no widget, no style, no script.
 * The classes are only the names `pageField` finds a paragraph by.
 */
export async function openPlainPage(
  studio: Page,
  { root, dir, index }: { root: string; dir: string; index: number },
): Promise<Field> {
  const blocks = await studio.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.ProseMirror .pc-para, .ProseMirror :is(h1, h2, h3, h4, h5, h6)')].map(
      (block) => ({
        paragraph: block.classList.contains('pc-para'),
        lang: block.lang,
        text: block.textContent ?? '',
      }),
    ),
  )
  const page = await studio.context().newPage()
  await page.setContent(
    `<!doctype html><html lang="${root}" dir="${dir}"><head><meta charset="utf-8">` +
      '<style>body{margin:24px}.ProseMirror{font:20px/1.6 sans-serif;white-space:pre-wrap}</style>' +
      '</head><body><div class="ProseMirror" contenteditable="true" spellcheck="false"></div></body></html>',
  )
  await page.evaluate((all) => {
    const editor = document.querySelector('.ProseMirror')!
    for (const block of all) {
      const element = document.createElement(block.paragraph ? 'p' : 'h2')
      element.dir = 'auto'
      if (block.lang) element.lang = block.lang
      if (block.paragraph) element.className = 'pc-para'
      if (block.text) element.textContent = block.text
      else element.append(document.createElement('br'))
      editor.append(element)
    }
  }, blocks)
  const field: Field = { ...pageField(page, index), kind: 'a plain page' }
  await page.bringToFront()
  await field.select(0)
  return field
}

/** The paragraph the caret is in, by its place among the page's paragraphs. */
export async function paragraphAtCaret(page: Page): Promise<number> {
  return page.evaluate((selector) => {
    const anchor = getSelection()?.anchorNode
    const here = anchor instanceof Element ? anchor : anchor?.parentElement
    const paragraph = here?.closest('.pc-para')
    return paragraph ? [...document.querySelectorAll(selector)].indexOf(paragraph) : -1
  }, PARAGRAPHS)
}

/** The page's paragraph `index` as a field. */
export function pageField(page: Page, index: number): Field {
  return {
    kind: 'the page',
    page,
    read: (lines = 1) =>
      page.evaluate(
        ({ selector, index, lines }) => {
          const all = [...document.querySelectorAll<HTMLElement>(selector)]
          const run = all.slice(index, index + lines)
          const first = run[0]!
          const selection = getSelection()!
          // Offsets across the run's paragraphs, a newline between two, as a textarea counts.
          const offset = (node: Node | null, at: number): number | null => {
            if (!node) return null
            let before = 0
            for (const paragraph of run) {
              if (paragraph.contains(node)) {
                const range = document.createRange()
                range.setStart(paragraph, 0)
                range.setEnd(node, at)
                return before + range.toString().length
              }
              before += (paragraph.textContent ?? '').length + 1
            }
            return null
          }
          return {
            text: run.map((paragraph) => paragraph.textContent ?? '').join('\n'),
            anchor: offset(selection.anchorNode, selection.anchorOffset),
            focus: offset(selection.focusNode, selection.focusOffset),
            // A selection that leaves the run is read by its end inside it: what the other
            // paragraphs' words are joined with is each page's own.
            selected:
              run.some((p) => p.contains(selection.anchorNode)) && run.some((p) => p.contains(selection.focusNode))
                ? selection.toString().replace(/\n\n/g, '\n')
                : 'past the paragraph',
            direction: getComputedStyle(first).direction,
          }
        },
        { selector: PARAGRAPHS, index, lines },
      ),
    select: (anchor, focus = anchor) =>
      page.evaluate(
        ({ selector, index, anchor, focus }) => {
          const paragraph = document.querySelectorAll<HTMLElement>(selector)[index]!
          const point = (at: number): [Node, number] => {
            const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
            let left = at
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              const length = node.textContent!.length
              if (left <= length) return [node, left]
              left -= length
            }
            return [paragraph, 0]
          }
          ;(paragraph.closest('.ProseMirror') as HTMLElement).focus()
          const [aNode, aAt] = point(anchor)
          const [fNode, fAt] = point(focus)
          getSelection()!.setBaseAndExtent(aNode, aAt, fNode, fAt)
        },
        { selector: PARAGRAPHS, index, anchor, focus },
      ),
    pointAt: (at, across = 0.5) =>
      page.evaluate(
        ({ selector, index, at, across }) => {
          const paragraph = document.querySelectorAll<HTMLElement>(selector)[index]!
          const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
          let left = at
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const length = node.textContent!.length
            if (left < length) {
              const range = document.createRange()
              range.setStart(node, left)
              range.setEnd(node, left + 1)
              const rect = range.getClientRects()[0]!
              const latin = /[A-Za-z0-9]/.test(node.textContent![left]!)
              return { x: rect.left + rect.width * (latin ? across : 1 - across), y: rect.top + rect.height / 2 }
            }
            left -= length
          }
          throw new Error(`no character ${at} in the paragraph`)
        },
        { selector: PARAGRAPHS, index, at, across },
      ),
  }
}

/** What the textarea's page takes from the studio's: the root's `lang` (the chrome's
 *  language) and the direction the page's paragraphs sit in. The textarea itself is
 *  `lang="ar"`, as a paragraph of Arabic words is drawn (`passageLanguage.ts`). */
export async function pageSetting(page: Page): Promise<{ root: string; dir: string }> {
  return page.evaluate(() => ({
    root: document.documentElement.lang,
    dir: getComputedStyle(document.querySelector('.ProseMirror .pc-para')!.parentElement!).direction,
  }))
}

// ── What the cases type ─────────────────────────────────────────────────────────────

/** One line each, short enough to stay on one line in both fields. */
export const LINES = {
  arabic: 'هذه فقرة عربية',
  'Arabic, then English and digits': 'كتبت في Katib Studio يوم 12',
  'English, then Arabic': 'Katib Studio كتبت فيه',
  tashkeel: 'إِنَّ الكِتَابَةَ صَنْعَةٌ',
  'Lam-Alef': 'لا سلام إلا لك',
  tatweel: 'الـكـتـاب جـمـيـل',
  ZWNJ: 'نص‌مركب هنا',
  'Arabic punctuation and digits': 'كم؟ ثلاثة، أربعة؛ ١٢٣ و456.',
} as const
export type LineName = keyof typeof LINES

/**
 * A letter inside each word of `text`, to click on: a letter with a letter or mark of the
 * same word on both sides, so either edge of it a click lands on is inside the word. A click
 * on the middle of a letter at a word's seam with its punctuation lands on the seam itself,
 * and there a textarea and a page are each free to take the word on either side (in Chromium,
 * the textarea takes «؟» and the page «كم» in «كم؟»), so such a letter is not used. A word
 * with no inside letter is passed over. A tap takes the word's first inside letter: iOS puts
 * the caret at the word's nearer end, and from its middle letter neither is nearer.
 */
export function wordMiddles(text: string, which: 'middle' | 'first' = 'middle'): number[] {
  const inWord = (char: string | undefined) => !!char && /[\p{L}\p{M}\u200c]/u.test(char)
  const middles: number[] = []
  for (const match of text.matchAll(/\S+/g)) {
    const word = match[0]
    const inside: number[] = []
    for (let at = 1; at < word.length; at++) {
      if (!/\p{L}/u.test(word[at]!) || word[at] === 'ـ') continue
      let after = at + 1
      while (after < word.length && /\p{M}/u.test(word[after]!)) after++
      if (inWord(word[at - 1]) && inWord(word[after]) && !/\p{M}/u.test(word[after]!)) inside.push(at)
    }
    if (inside.length) middles.push(match.index + inside[which === 'first' ? 0 : Math.floor(inside.length / 2)]!)
  }
  return middles
}
