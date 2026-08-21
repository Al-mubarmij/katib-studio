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
