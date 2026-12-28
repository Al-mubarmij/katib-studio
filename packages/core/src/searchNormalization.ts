/**
 * Search-only Unicode normalization with a lossless route back to the writer's text.
 *
 * This is deliberately narrower than linguistic normalization. It folds only the
 * equivalences needed by concordance and Find: Arabic Alef variants, Arabic-script
 * diacritics, tatweel (kashida) elongation, the three decimal digit styles, bidi
 * formatting controls, and optional Latin case. It does NOT use NFKC, transliterate, or fold meaning-bearing letters.
 *
 * All raw offsets are UTF-16 offsets, matching String.slice, textarea selections and
 * ProseMirror text positions. Intl.Segmenter is required so a match/replacement can
 * never cut through a grapheme cluster. The Studio's supported Node/browser runtime
 * provides it; an older runtime fails explicitly instead of silently using unsafe
 * code-point offsets. No normalization dependency is required.
 */

export interface SearchNormalizationOptions {
  /** Preserve Latin upper/lower case when true. Arabic folding is unaffected. */
  caseSensitive?: boolean
}

export interface RawSearchSpan {
  /** Inclusive UTF-16 offset into the original string. */
  start: number
  /** Exclusive UTF-16 offset into the original string. */
  end: number
}

export interface MappedSearchText {
  /** The search-only normalized string. */
  text: string
  /** Raw grapheme start for each UTF-16 code unit in `text`. */
  rawStarts: number[]
  /** Raw grapheme end for each UTF-16 code unit in `text`. */
  rawEnds: number[]
  /** Safe UTF-16 code-point boundaries in normalized text, including 0 and text.length. */
  boundaries: ReadonlySet<number>
}

const ALEF_VARIANTS: Readonly<Record<string, string>> = {
  '\u0622': '\u0627', // ALEF WITH MADDA ABOVE
  '\u0623': '\u0627', // ALEF WITH HAMZA ABOVE
  '\u0625': '\u0627', // ALEF WITH HAMZA BELOW
  '\u0671': '\u0627', // ALEF WASLA
}

const ARABIC_MARK = /\p{M}/u
/**
 * Exported for the same reason `BIDI_CONTROL` below is: `arabicText.ts` needs the exact
 * same "is this character Arabic script" test this module folds by, and two copies of a
 * script detector is how they drift apart. Covers Persian, Urdu and every other language
 * written in the Arabic script, not Arabic-the-language.
 */
export const ARABIC_SCRIPT = /\p{Script_Extensions=Arabic}/u
/**
 * Exported so the bidi-hygiene Findings check (COMIC-010) can test a single character
 * against the exact same Unicode `Bidi_Control` property this module already uses to
 * strip these characters for search — one detector, not two (UAX #9;
 * `docs/studio/research/rtl-and-localization.md`).
 */
export const BIDI_CONTROL = /\p{Bidi_Control}/u
/**
 * ARABIC TATWEEL (U+0640), folded away for matching. It is the one Arabic character that
 * is pure appearance: Microsoft's own definition is that elongation "doesn't affect the
 * sound or the meaning of the word, just the appearance", and Microsoft's Find/Replace
 * for Arabic ships kashida-insensitive matching for exactly that reason. So `الكـتـاب`
 * and `الكتاب` are the same word to Find, the concordance and Help's search, the same way
 * `إِنْسَان` and `انسان` already are.
 *
 * Declared here rather than imported from `arabicText.ts` because that module imports
 * `ARABIC_SCRIPT` from this one; the character is also exported there, under the name a
 * writer-facing finding uses. Deliberately NOT folded: alef maqsura vs yaa (ى/ي) and taa
 * marbuta vs haa (ة/ه). Machine normalizers fold both, but they are meaning-bearing
 * letters and this module's contract is that it "does NOT … fold meaning-bearing letters"
 * — and no writer-facing product checked ships Find that folds them either
 * (`research/arabic-writing-software.md`).
 */
const TATWEEL = '\u0640'

/** Any Unicode letter — the denominator for a script share, so punctuation, digits,
 *  marks and whitespace (which carry no script information for this purpose) neither
 *  inflate nor dilute the count. */
const ANY_LETTER = /\p{L}/u

/** The two counts `arabicScriptShare` is a ratio of — exposed so a caller that owns
 *  several pieces of text (a manuscript's sections) can sum the COUNTS across pieces and
 *  divide once, rather than joining the pieces into one string first (ADR 0131). Summing
 *  counts and dividing once is the identical fraction a single scan of the concatenation
 *  would produce — it is `(a₁+a₂+…)/(l₁+l₂+…)`, not an average of per-piece ratios,
 *  which would be a different (and wrong) number whenever the pieces differ in length. */
export interface ArabicLetterCounts {
  letters: number
  arabicLetters: number
}

/**
 * Bounded, content-keyed cache for `arabicLetterCounts` (ADR 0131), the same shape and
 * for the same reason as `graphemeBoundaries`' cache in `textRange.ts`: a document-wide
 * Arabic-share check re-scans every section's full text on every keystroke elsewhere in
 * the document, even though only one section's text changed. Keyed by the exact string
 * VALUE (`===` is already value equality for strings in JavaScript), so it hits
 * regardless of which layer rebuilt an unchanged section's text. The result is a plain
 * `{letters, arabicLetters}` value object, never mutated once cached, so sharing one
 * instance across callers is safe. Bounded for the same reason: an actively-edited
 * section's text changes every keystroke and must not grow this without limit.
 *
 * The bound counts BYTES, not entries (ADR 0153): the value is two small numbers, so
 * the KEY string dominates every entry — same reasoning and same eviction shape as
 * `countWords`' cache in `runtime.ts`.
 */
const ARABIC_LETTER_COUNTS_BUDGET_BYTES = 512 * 1024
const arabicLetterCountsCache = new Map<string, ArabicLetterCounts>()
let arabicLetterCountsCacheBytes = 0

/** Key string (UTF-16, deliberately generous) + Map-entry/value-object overhead. */
const arabicLetterCountsEntryBytes = (key: string) => key.length * 2 + 32

function computeArabicLetterCounts(text: string): ArabicLetterCounts {
  let letters = 0
  let arabicLetters = 0
  for (const character of text) {
    if (!ANY_LETTER.test(character)) continue
    letters += 1
    if (ARABIC_SCRIPT.test(character)) arabicLetters += 1
  }
  return { letters, arabicLetters }
}

/** `{letters, arabicLetters}` over `text` — see `arabicScriptShare` for what each counts. */
export function arabicLetterCounts(text: string): ArabicLetterCounts {
  const cached = arabicLetterCountsCache.get(text)
  if (cached) {
    arabicLetterCountsCache.delete(text)
    arabicLetterCountsCache.set(text, cached)
    return cached
  }
  const counts = computeArabicLetterCounts(text)
  const bytes = arabicLetterCountsEntryBytes(text)
  while (
    arabicLetterCountsCache.size > 0 &&
    arabicLetterCountsCacheBytes + bytes > ARABIC_LETTER_COUNTS_BUDGET_BYTES
  ) {
    const oldestKey = arabicLetterCountsCache.keys().next().value
    if (oldestKey === undefined) break
    arabicLetterCountsCache.delete(oldestKey)
    arabicLetterCountsCacheBytes -= arabicLetterCountsEntryBytes(oldestKey)
  }
  arabicLetterCountsCache.set(text, counts)
  arabicLetterCountsCacheBytes += bytes
  return counts
}

/**
 * The share of LETTERS in `text` that are Arabic script (ADR 0042 §2) — a mechanical
 * codepoint fact, the same class of fact as the bidi rendering the app already does and
 * counted with the same `Script_Extensions=Arabic` test `normalizeGrapheme` above uses
 * (which also covers Persian, Urdu and every other language written in the Arabic
 * script, not Arabic-the-language specifically).
 *
 * Only letters are counted, on both sides of the fraction, so a script padded with
 * Latin brand names or Eastern Arabic numerals is judged on what it is WRITTEN in, not
 * diluted by characters that carry no script identity. Iterated by code point (not
 * UTF-16 unit), so no character is ever split.
 *
 * Returns 0 for empty or letterless text — "no evidence of Arabic" is the honest
 * default, never an assumption. This is a plain ratio: nothing here decides what counts
 * as "predominantly" Arabic — that threshold is a caller's decision, named and commented
 * where it is made.
 */
export function arabicScriptShare(text: string): number {
  const { letters, arabicLetters } = arabicLetterCounts(text)
  return letters === 0 ? 0 : arabicLetters / letters
}

let sharedSegmenter: Intl.Segmenter | undefined

function graphemeSegmenter(): Intl.Segmenter {
  if (typeof Intl.Segmenter !== 'function') {
    throw new Error('Search normalization requires Intl.Segmenter for grapheme-safe offsets.')
  }
  sharedSegmenter ??= new Intl.Segmenter('und', { granularity: 'grapheme' })
  return sharedSegmenter
}

function decimalDigit(character: string): string | null {
  const point = character.codePointAt(0)
  if (point === undefined) return null
  if (point >= 0x30 && point <= 0x39) return character
  if (point >= 0x0660 && point <= 0x0669) return String(point - 0x0660)
  if (point >= 0x06f0 && point <= 0x06f9) return String(point - 0x06f0)
  return null
}

function normalizeGrapheme(grapheme: string): string {
  let normalized = ''
  // NFC keeps canonically equivalent input aligned without applying compatibility
  // folds. Mapping remains safe because the whole output maps to this raw grapheme.
  for (const character of grapheme.normalize('NFC')) {
    if (BIDI_CONTROL.test(character)) continue
    if (ARABIC_MARK.test(character) && ARABIC_SCRIPT.test(character)) continue
    if (character === TATWEEL) continue

    const digit = decimalDigit(character)
    if (digit !== null) {
      normalized += digit
      continue
    }

    const alef = ALEF_VARIANTS[character]
    if (alef !== undefined) {
      normalized += alef
      continue
    }

    normalized += character
  }
  return normalized
}

const FOLDED = /[\p{Bidi_Control}\u0640\u0622\u0623\u0625\u0671\u0660-\u0669\u06f0-\u06f9]|(?=\p{Script_Extensions=Arabic})\p{M}/gu

/** The normalized text by itself, with no way back to the original: what says at a tenth of the cost that
 *  a page does not hold a word, before the pages that do are mapped (a thousand notes, ADR 0262). */
export const foldedText = (raw: string): string =>
  raw
    .normalize('NFC')
    .replace(FOLDED, (character) => decimalDigit(character) ?? ALEF_VARIANTS[character] ?? '')
    .toLowerCase()

/** Normalize text and retain a UTF-16 mapping back to every source grapheme. */
export function normalizeSearchText(
  raw: string,
  options: SearchNormalizationOptions = {},
): MappedSearchText {
  const caseSensitive = options.caseSensitive ?? false
  const units: Array<{
    character: string
    rawStart: number
    rawEnd: number
    isGraphemeEnd: boolean
  }> = []

  for (const part of graphemeSegmenter().segment(raw)) {
    const rawStart = part.index
    const rawEnd = rawStart + part.segment.length
    const characters = [...normalizeGrapheme(part.segment)]
    for (let index = 0; index < characters.length; index += 1) {
      const character = characters[index]
      if (character === undefined) continue
      units.push({ character, rawStart, rawEnd, isGraphemeEnd: index === characters.length - 1 })
    }
  }

  const prepared = units.map((unit) => unit.character).join('')
  // Lower the complete prepared string, exactly like the original Find implementation.
  // This preserves Unicode-wide and context-sensitive lowercase behaviour (including
  // Greek final sigma), rather than applying a Latin-only or per-character shortcut.
  const text = caseSensitive ? prepared : prepared.toLowerCase()
  const rawStarts: number[] = []
  const rawEnds: number[] = []
  const boundaries = new Set<number>([0])
  let textOffset = 0

  for (const unit of units) {
    // Locale-neutral SpecialCasing changes content contextually but its contextual rule
    // (final sigma) does not change width. Unconditional expansions such as İ are
    // reflected by the isolated lowercase width, letting us partition `text` in order.
    const width = caseSensitive ? unit.character.length : unit.character.toLowerCase().length
    const output = text.slice(textOffset, textOffset + width)
    const outputCharacters = [...output]
    for (let index = 0; index < outputCharacters.length; index += 1) {
      const character = outputCharacters[index]
      if (character === undefined) continue
      for (let unitOffset = 0; unitOffset < character.length; unitOffset += 1) {
        rawStarts.push(unit.rawStart)
        rawEnds.push(unit.rawEnd)
      }
      textOffset += character.length
      // Matching may end inside a lowercase EXPANSION, but never inside a UTF-16
      // surrogate pair. Mapping that partial normalized match expands it back to the
      // complete source grapheme via rawStarts/rawEnds.
      const isExpansionBoundary = index < outputCharacters.length - 1
      if (isExpansionBoundary || unit.isGraphemeEnd) boundaries.add(textOffset)
    }
  }

  return { text, rawStarts, rawEnds, boundaries }
}

/** Map one normalized half-open range to the complete source graphemes it covers. */
export function rawSpanForNormalizedRange(
  mapped: MappedSearchText,
  start: number,
  end: number,
): RawSearchSpan | null {
  if (
    start < 0 ||
    end <= start ||
    end > mapped.text.length ||
    !mapped.boundaries.has(start) ||
    !mapped.boundaries.has(end)
  ) {
    return null
  }
  const rawStart = mapped.rawStarts[start]
  const rawEnd = mapped.rawEnds[end - 1]
  return rawStart === undefined || rawEnd === undefined ? null : { start: rawStart, end: rawEnd }
}

/**
 * Find non-overlapping matches and return only original-text UTF-16 spans. A candidate
 * inside a larger grapheme is rejected rather than turning replacement into data loss.
 */
export function findSearchSpans(
  raw: string,
  query: string,
  options: SearchNormalizationOptions & { limit?: number } = {},
): RawSearchSpan[] {
  const haystack = normalizeSearchText(raw, options)
  const needle = normalizeSearchText(query, options).text
  const limit = options.limit ?? Number.POSITIVE_INFINITY
  if (needle.length === 0 || limit <= 0) return []

  const spans: RawSearchSpan[] = []
  let from = 0
  let lastRawEnd = -1
  let index = haystack.text.indexOf(needle, from)
  while (index !== -1 && spans.length < limit) {
    const end = index + needle.length
    const span = rawSpanForNormalizedRange(haystack, index, end)
    if (span && span.start >= lastRawEnd) {
      spans.push(span)
      lastRawEnd = span.end
    }
    // Always advance in normalized text. When two normalized candidates expand to the
    // same source grapheme, the raw-overlap guard above keeps only the first.
    from = span ? end : index + 1
    index = haystack.text.indexOf(needle, from)
  }
  return spans
}

/** Grapheme-safe raw bounds around a match, used to excerpt original manuscript text. */
export function searchSnippetBounds(
  raw: string,
  span: RawSearchSpan,
  padding: number,
): RawSearchSpan {
  const wantedStart = Math.max(0, span.start - padding)
  const wantedEnd = Math.min(raw.length, span.end + padding)
  let start = span.start
  let end = span.end

  for (const part of graphemeSegmenter().segment(raw)) {
    const partStart = part.index
    const partEnd = partStart + part.segment.length
    if (partStart <= wantedStart && wantedStart < partEnd) start = partStart
    if (partStart < wantedEnd && wantedEnd <= partEnd) {
      end = partEnd
      break
    }
  }
  if (wantedStart === raw.length) start = raw.length
  if (wantedEnd === raw.length) end = raw.length
  return { start, end }
}
