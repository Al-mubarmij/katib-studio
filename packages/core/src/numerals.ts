/**
 * Katib core — the numeral DISPLAY map (LEX-015).
 *
 * A translation can carry a numeral-display profile: which family of digits its DERIVED
 * output shows — Western `0123456789`, Arabic-Indic `٠١٢٣٤٥٦٧٨٩`, or the Extended
 * (Eastern) Arabic-Indic `۰۱۲۳۴۵۶۷۸۹` used in Persian/Urdu typography. This is a DISPLAY
 * choice, exactly as `Intl.NumberFormat`'s `numberingSystem` option is: the stored string
 * is never touched, only what a reader sees is mapped.
 *
 * WHERE THE FAMILIES AND THEIR CODEPOINTS COME FROM. Unicode CLDR's numbering systems
 * (UTS #35 LDML Part 3, https://unicode.org/reports/tr35/tr35-numbers.html) name each
 * family by a stable id — `latn`, `arab`, `arabext` — and each is a CONTIGUOUS block of
 * ten codepoints, so a digit maps to another family by a constant offset from its base:
 *   · `latn`    U+0030–U+0039
 *   · `arab`    U+0660–U+0669  (Arabic-Indic)
 *   · `arabext` U+06F0–U+06F9  (Extended Arabic-Indic)
 *
 * WHY A DIGIT MAP AND NOT `Intl.NumberFormat`. The text here is prose and caption lines —
 * digits embedded among words, not a bare number to format with grouping and a decimal
 * separator. `Intl.NumberFormat(...).format` would reformat a whole number; a `replace`
 * over the ASCII digits leaves every non-digit character, including any separator the
 * writer typed, exactly as it was.
 *
 * WHAT THIS REFUSES. It is display only, and it never runs over `Section.body` or a stored
 * translation string — the studio holds the writer's words as they typed them (ADR 0008);
 * a family choice changes how a DERIVED surface (a caption cue line, a preview) renders
 * them, and nothing on disk.
 */

/** A CLDR numbering-system id this studio can display. Three, per the grounding spec. */
export type NumeralSystem = 'latn' | 'arab' | 'arabext'

/** The base codepoint of each family's `0` — the offset a `latn` digit is shifted by. */
const NUMERAL_BASE: Record<NumeralSystem, number> = {
  latn: 0x30,
  arab: 0x660,
  arabext: 0x6f0,
}

/** Is this a numeral system this studio knows how to display? */
export function isNumeralSystem(value: unknown): value is NumeralSystem {
  return value === 'latn' || value === 'arab' || value === 'arabext'
}

/**
 * Render `text`'s Western (ASCII) digits in the chosen family, leaving every other
 * character — letters, punctuation, whitespace, and digits already in another script —
 * untouched. `latn` is the identity map, so the common case allocates nothing new.
 *
 * The map is the CLDR contiguous-range fact above: a digit `d` (0–9) becomes the family's
 * base codepoint plus `d`.
 */
export function toNumerals(text: string, system: NumeralSystem): string {
  const base = NUMERAL_BASE[system]
  if (base === undefined || base === NUMERAL_BASE.latn) return text
  return text.replace(/[0-9]/g, (digit) => String.fromCodePoint(base + digit.charCodeAt(0) - 0x30))
}

/**
 * Which of the three families' digits actually appear in `text`, in the fixed order
 * `latn · arab · arabext`. A read-only fact over the writer's own characters — nothing
 * here maps, rewrites, or judges.
 *
 * It exists because MIXING families inside one piece of Arabic writing is a real,
 * mechanically visible slip that a published Arabic house style rules on directly
 * (Unbabel's Arabic guidelines: do not mix Hindu-Arabic with Eastern Arabic digits in
 * one document), and because the studio already owns the codepoint ranges — so the
 * answer belongs beside them rather than in a second table somewhere else.
 */
export function numeralFamiliesIn(text: string): NumeralSystem[] {
  const found: NumeralSystem[] = []
  for (const system of ['latn', 'arab', 'arabext'] as const) {
    const base = NUMERAL_BASE[system]
    for (const character of text) {
      const point = character.codePointAt(0)
      if (point === undefined) continue
      if (point >= base && point <= base + 9) {
        found.push(system)
        break
      }
    }
  }
  return found
}

/**
 * Every Arabic-Indic and Extended Arabic-Indic digit in `text` rewritten as its Western
 * equivalent, plus the two Arabic separators (`٫` U+066B decimal, `٬` U+066C thousands)
 * and the Arabic percent sign (`٪` U+066A) rewritten as `.`, `,` and `%`.
 *
 * This is the OPPOSITE direction from `toNumerals` and a different KIND of operation, so
 * it has its own name rather than being folded into that one: `toNumerals` RENDERS a
 * number for a reader and is deliberately the identity map for `latn`, while this FOLDS
 * a figure to one comparable spelling so a caller can reason about it — the same posture
 * `searchNormalization` takes for matching. Nothing here is shown to a writer, and the
 * writer's own characters are never replaced in storage.
 */
export function foldDigitsToWestern(text: string): string {
  let out = ''
  for (const character of text) {
    const point = character.codePointAt(0)
    if (point === undefined) continue
    if (point >= 0x660 && point <= 0x669) out += String(point - 0x660)
    else if (point >= 0x6f0 && point <= 0x6f9) out += String(point - 0x6f0)
    else if (point === 0x66b) out += '.'
    else if (point === 0x66c) out += ','
    else if (point === 0x66a) out += '%'
    else out += character
  }
  return out
}

/**
 * A COUNT THE STUDIO'S OWN CHROME PRINTS — words, characters, times, a limit — in Western
 * digits with en-US grouping, whatever the browser's locale (ADR 0243 §4). There were two
 * rules, `'en-US'` in the Inspector and the status bar and the browser's locale in the
 * prompter and version history, so one Arabic machine read "١٬٢٠٠ words" in one place
 * and "1,200 words" in the next, inside English chrome. This is the one rule, and the
 * one place it is written. The writer's own outputs are not chrome: they follow the
 * hand-off's Numerals choice (`toNumerals`), as before.
 */
export function chromeCount(count: number): string {
  return count.toLocaleString('en-US')
}
