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
 *
 * WALKS. A key pressed until the caret stops: in the textarea the caret stops at the line's
 * edge, while on the page it goes on into the next paragraph, which is the page being a page.
 * So the textarea walks first, until two presses in a row change nothing, and the page then
 * presses the key exactly as many times as the textarea's caret moved.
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

/** One text field a case runs in: the textarea, or a paragraph of the page. */
export interface Field {
  readonly kind: 'a plain textarea' | 'the page'
  readonly page: Page
  /** The field's state; `lines` reads that many paragraphs of the page, joined by a newline. */
  read(lines?: number): Promise<FieldState>
  /** Selects from `anchor` to `focus` (a caret when they are equal). */
  select(anchor: number, focus?: number): Promise<void>
  /** The middle of the character at `index`, in the window. */
  pointAt(index: number): Promise<{ x: number; y: number }>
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
  ) {}

  get page(): Page {
    return this.field.page
  }

  get isControl(): boolean {
    return this.field.kind === 'a plain textarea'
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
    const at = await this.field.pointAt(index)
    await this.page.touchscreen.tap(at.x, at.y)
    await this.page.waitForTimeout(SETTLE * 3)
    await this.snap(`tap on character ${index}`)
  }
}

export type Case = (run: Driver) => Promise<void>

/** Runs `body` in the textarea, then on the page, and holds the page to the textarea. */
export async function qualify(control: Field, page: Field, body: Case): Promise<Snap[]> {
  const walks: number[] = []
  const reference = new Driver(control, walks)
  await body(reference)
  // The control held something, so equality below is not two empty records agreeing.
  expect(reference.snaps.some((snap) => snap.state.text.length > 0), 'the textarea took the typing').toBe(true)
  const studio = new Driver(page, walks)
  await body(studio)
  expect(studio.snaps, 'the page does what a plain textarea does, step by step').toEqual(reference.snaps)
  expect(walks, 'the page replayed every walk the textarea made').toEqual([])
  console.log(`QUALIFIED ${reference.snaps.length} steps`)
  return reference.snaps
}

// ── The control: a plain textarea on a page of its own ───────────────────────────────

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
  if (phone) await textarea.tap()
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
    pointAt: (index) =>
      textarea.evaluate((el: HTMLTextAreaElement, at) => {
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
        twin.remove()
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      }, index),
  }
}

// ── The page: one empty paragraph of the studio's page ─────────────────────────────

const PARAGRAPHS = '.ProseMirror .pc-para'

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
            selected: selection.toString().replace(/\n\n/g, '\n'),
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
    pointAt: (at) =>
      page.evaluate(
        ({ selector, index, at }) => {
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
              return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
            }
            left -= length
          }
          throw new Error(`no character ${at} in the paragraph`)
        },
        { selector: PARAGRAPHS, index, at },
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
 * with no inside letter is passed over.
 */
export function wordMiddles(text: string): number[] {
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
    if (inside.length) middles.push(match.index + inside[Math.floor(inside.length / 2)]!)
  }
  return middles
}
