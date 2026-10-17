/**
 * The keys of an Arabic keyboard, pressed one at a time (D-B12).
 *
 * `page.keyboard.type` cannot press an Arabic key. Playwright knows one layout, the US
 * one; a character outside it is not pressed, it is inserted (`Keyboard.type` in
 * `playwright-core/src/server/input.ts`): Chromium gets `Input.insertText`, WebKit
 * `Page.insertText`, and Firefox `Page.insertText`, which its Juggler runs as
 * `textInputProcessor().commitCompositionWith(text)`, the commit of an input method's
 * composition. A desk keyboard set to Arabic sends none of that. It sends what a Latin key
 * sends: a keydown whose `key` is the Arabic letter and whose `code` is the physical key,
 * then a keypress, then the browser's own insertion.
 *
 * `pressArabic` sends exactly that, through the one place Playwright keeps it: each
 * engine's raw keyboard, the object `page.keyboard.press` itself calls, handed a key
 * description that is not in the US table. The reach into Playwright's server side is the
 * cost; it is asserted on entry, so a Playwright that moves it fails here by name.
 *
 * The table is Microsoft's Arabic (101) layout, `KBDA1.DLL`
 * (https://kbdlayout.info/kbda1): the physical key and whether Shift is held, for each
 * character the samples use (`arabicTyping.spec.ts`, `typingQualification.ts`).
 */
import type { Page } from '@playwright/test'

/** [physical key, its Windows virtual key, Shift held]. */
type LayoutKey = readonly [code: string, keyCode: number, shift: boolean]

const letter = (latin: string, shift = false): LayoutKey => [`Key${latin}`, latin.charCodeAt(0), shift]

export const ARABIC_101: Readonly<Record<string, LayoutKey>> = {
  ض: letter('Q'),
  ص: letter('W'),
  ث: letter('E'),
  ق: letter('R'),
  ف: letter('T'),
  غ: letter('Y'),
  ع: letter('U'),
  ه: letter('I'),
  خ: letter('O'),
  ح: letter('P'),
  ج: ['BracketLeft', 219, false],
  د: ['BracketRight', 221, false],
  ش: letter('A'),
  س: letter('S'),
  ي: letter('D'),
  ب: letter('F'),
  ل: letter('G'),
  ا: letter('H'),
  ت: letter('J'),
  ن: letter('K'),
  م: letter('L'),
  ك: ['Semicolon', 186, false],
  ط: ['Quote', 222, false],
  ئ: letter('Z'),
  ء: letter('X'),
  ؤ: letter('C'),
  ر: letter('V'),
  ى: letter('N'),
  ة: letter('M'),
  و: ['Comma', 188, false],
  ز: ['Period', 190, false],
  ظ: ['Slash', 191, false],
  ذ: ['Backquote', 192, false],
  // Shift held: the marks and the hamza forms.
  'َ': letter('Q', true), // fatha
  'ً': letter('W', true), // fathatan
  'ُ': letter('E', true), // damma
  'ٌ': letter('R', true), // dammatan
  إ: letter('Y', true),
  'ِ': letter('A', true), // kasra
  'ٍ': letter('S', true), // kasratan
  أ: letter('H', true),
  'ْ': letter('X', true), // sukun
  آ: letter('N', true),
  'ّ': ['Backquote', 192, true], // shadda
  '،': letter('K', true),
  // The semicolon and the tatweel (VD-1's lines), from the same table.
  '؛': letter('P', true),
  ـ: letter('J', true),
  '؟': ['Slash', 191, true],
  '.': ['Period', 190, true],
}

interface RawKeyboard {
  keydown(progress: unknown, modifiers: Set<string>, keyName: string, description: unknown, autoRepeat: boolean): Promise<void>
  keyup(progress: unknown, modifiers: Set<string>, keyName: string, description: unknown): Promise<void>
}

function rawKeyboard(page: Page): RawKeyboard {
  const client = page as unknown as { _connection?: { toImpl?: (o: unknown) => { keyboard?: { _raw?: RawKeyboard } } } }
  const raw = client._connection?.toImpl?.(page)?.keyboard?._raw
  if (!raw || typeof raw.keydown !== 'function' || typeof raw.keyup !== 'function') {
    throw new Error("arabicKeys: Playwright's raw keyboard is not where @playwright/test 1.62 keeps it")
  }
  return raw
}

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms))
const NOW = { race: <T>(work: Promise<T>) => work }

/**
 * Type `text` the way a writer at a desk does, a key at a time with `gap` ms between keys:
 * the Arabic letters and marks from the Arabic layout, everything else (the space, Latin
 * letters, digits) from the US one, as after a switch of layout.
 */
export async function pressArabic(page: Page, text: string, gap = 50): Promise<void> {
  const raw = rawKeyboard(page)
  for (const char of text) {
    const key = ARABIC_101[char]
    if (!key) {
      await page.keyboard.press(char)
    } else {
      const [code, keyCode, shift] = key
      const modifiers = new Set<string>(shift ? ['Shift'] : [])
      const description = { key: char, code, keyCode, keyCodeWithoutLocation: keyCode, text: char, location: 0 }
      if (shift) await page.keyboard.down('Shift')
      await raw.keydown(NOW, modifiers, char, description, false)
      await raw.keyup(NOW, modifiers, char, description)
      if (shift) await page.keyboard.up('Shift')
    }
    await sleep(gap)
  }
}
