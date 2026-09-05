/**
 * Katib core — THE ARABIC OPERATIONS A WRITER RUNS ON PURPOSE.
 *
 * `arabicText.ts` is the READING half: six detectors that report what is in the text and
 * change nothing. This is the DOING half — the same facts, turned into edits a writer
 * applies to a selection or to the whole document, and takes back with ⌘Z.
 *
 * ── WHY THIS FILE EXISTS AT ALL ─────────────────────────────────────────────────
 *
 * ADR 0163 shipped the detectors with a stated refusal: *"Nothing here is ever corrected
 * — the four tools this list comes from normalise FOR MACHINES and destroy the
 * distinction on purpose"*. That refusal is right about SILENT correction and says
 * nothing about a writer pressing a button. The corpus's own wording is the giveaway
 * (`research/arabic-editorial-style-and-language-technology.md`): those normalizers
 * *"normalize for machines, for search, MT and tokenization"*, and a writing tool
 * *"should flag inconsistency rather than silently rewrite it"*. Flagging and offering
 * are not the same act. The products a writer actually uses ship both: the finding AND
 * the operation.
 *
 * ── WHAT MAY BE AN OPERATION HERE, AND WHAT MAY NOT ─────────────────────────────
 *
 * One rule, and every row below passes it: **an operation has exactly one correct
 * result, decidable from the characters, without a dictionary and without knowing what
 * the sentence means.** That is what makes it safe to apply to a thousand places at
 * once. Three things fail the rule and are deliberately NOT here:
 *
 *  · **Diacritization** (adding tashkīl) — needs a model, and the work stays local
 *    (ADR 0163). Sahehly ships it in six graded modes, which is itself the evidence
 *    that there is no single correct answer to add.
 *  · **Tafqit** (١٥٠٠ → "ألف وخمسمائة") — the written form agrees with the counted noun
 *    in gender and case, which the characters alone do not carry.
 *  · **Hamza seating** (أ / إ / ا) and the ة/ه, ى/ي spellings — word-level, lexical, and
 *    measured at a 1-in-100 false-positive rate on ordinary prose (ADR 0173). They stay
 *    observations with a suggested form, never a sweep.
 *
 * ── SCOPE: THE SELECTION IS THE WRITER'S WORD ───────────────────────────────────
 *
 * Two of the six operations — the punctuation swap and the two digit conversions — are
 * only right inside Arabic prose: an English sentence's comma is a comma. So a
 * DOCUMENT-wide run gates them per paragraph on the same Arabic-dominance share the
 * check itself uses, and never touches a Latin paragraph. A SELECTION does not gate:
 * the writer selected those words and asked, which is how every text operation in Word
 * and InDesign treats a selection.
 *
 * PURE: no clock, no DOM, no I/O. Offsets are UTF-16 indices, matching String.slice and
 * every other offset in the studio.
 */
import {
  findLatinPunctuation,
  findPresentationForms,
  findTatweelRuns,
  isArabicDiacritic,
} from './arabicText'
import { PREDOMINANTLY_ARABIC_SHARE, updateSection, type StudioDocument } from './document'
import { arabicScriptShare } from './searchNormalization'

/* ------------------------------------------------------------------------- *
 * The operations
 * ------------------------------------------------------------------------- */

/**
 * The six. Ids never move (the same rule the command registry states): a rename is a
 * label change in the app layer, never a change here.
 */
export type ArabicOperationId =
  | 'remove-diacritics'
  | 'remove-tatweel'
  | 'unshape-letters'
  | 'arabic-punctuation'
  | 'digits-arabic-indic'
  | 'digits-western'

export const ARABIC_OPERATION_IDS: readonly ArabicOperationId[] = [
  'remove-diacritics',
  'remove-tatweel',
  'unshape-letters',
  'arabic-punctuation',
  'digits-arabic-indic',
  'digits-western',
]

/** Whether this operation is only correct inside Arabic prose (see the header). */
function gatedToArabicProse(op: ArabicOperationId): boolean {
  return op === 'arabic-punctuation' || op === 'digits-arabic-indic' || op === 'digits-western'
}

/* ------------------------------------------------------------------------- *
 * Edits
 * ------------------------------------------------------------------------- */

/** One replacement, as a half-open UTF-16 range and the text that takes its place. */
export interface TextEdit {
  start: number
  end: number
  replacement: string
}

/**
 * Apply edits to a string. The list must be non-overlapping and in reading order, which
 * is what every producer here returns; they are applied from the END so an earlier
 * edit's offsets are never disturbed by a later one's length change.
 */
export function applyTextEdits(text: string, edits: readonly TextEdit[]): string {
  let out = text
  for (let i = edits.length - 1; i >= 0; i -= 1) {
    const edit = edits[i]
    if (!edit) continue
    out = out.slice(0, edit.start) + edit.replacement + out.slice(edit.end)
  }
  return out
}

/* ------------------------------------------------------------------------- *
 * 1. Remove diacritics (tashkīl)
 * ------------------------------------------------------------------------- */

/**
 * Every Arabic nonspacing mark, one edit per RUN — a letter carrying shadda + fatha is
 * two codepoints and one deletion.
 *
 * The detector is `arabicText.ts`'s `isArabicDiacritic`, the intersection of Unicode's
 * `Mn` general category with Arabic script, so this covers the Quranic annotation marks
 * as well as ordinary tashkīl. The standards pass flagged exactly that as a decision to
 * take on purpose rather than by accident: *"Stripping Quranic annotation from a Quranic
 * quotation is destructive in a way that stripping ordinary tashkeel is not"*
 * (`research/arabic-script-standards-and-typography.md`). It is covered because the
 * writer asked, on the text they chose, with undo one keystroke away — and because a
 * strip that silently left some marks behind would be the worse surprise.
 */
function removeDiacriticsEdits(text: string): TextEdit[] {
  const edits: TextEdit[] = []
  let run: TextEdit | null = null
  for (let i = 0; i < text.length; i += 1) {
    if (isArabicDiacritic(text.charAt(i))) {
      if (run && run.end === i) run.end = i + 1
      else {
        run = { start: i, end: i + 1, replacement: '' }
        edits.push(run)
      }
    } else {
      run = null
    }
  }
  return edits
}

/* ------------------------------------------------------------------------- *
 * 2. Remove tatweel
 * ------------------------------------------------------------------------- */

/**
 * Every run of U+0640, EXCEPT a tatweel carrying a diacritic.
 *
 * The exception is the qualification the standards pass recorded beside the finding
 * itself: `U+0640` *"has a legitimate use as a carrier for displaying an isolated
 * diacritic (writing "ـَ" to show a fatha in teaching material)"*. A carrier is a
 * tatweel with a mark sitting on it, which is decidable from the characters, so the
 * operation leaves it alone rather than silently eating the writer's example.
 *
 * ALReq §7.3's other qualification — deliberate elongation for emphasis — is NOT
 * detectable, and is not treated as one: the writer ran the command over text they
 * chose. That is the difference between this and an automatic strip.
 */
function removeTatweelEdits(text: string): TextEdit[] {
  const edits: TextEdit[] = []
  for (const span of findTatweelRuns(text)) {
    // A carrier: the character right after the run is a mark that sits on it.
    const next = text.charAt(span.end)
    if (next && isArabicDiacritic(next)) {
      // Keep ONE tatweel to carry the mark; anything before it is decoration.
      if (span.end - span.start > 1) {
        edits.push({ start: span.start, end: span.end - 1, replacement: '' })
      }
      continue
    }
    edits.push({ start: span.start, end: span.end, replacement: '' })
  }
  return edits
}

/* ------------------------------------------------------------------------- *
 * 3. Unshape — presentation forms back to letters
 * ------------------------------------------------------------------------- */

/**
 * Shaped Presentation Forms-B characters back to the letters they stand for.
 *
 * The replacement is NOT a table written here. Every character in the block carries its
 * own **Unicode compatibility decomposition** — `ﻻ` (U+FEFB) decomposes to `لا`, `ﺍ`
 * (U+FE8D) to `ا` — so `String.normalize('NFKC')` over the matched run IS the mapping,
 * taken from the standard rather than transcribed by hand. That also settles the
 * ligatures, which a per-letter table gets wrong: one codepoint becomes two letters.
 *
 * ONE correction on top of the decomposition. The isolated tashkīl forms at the head of
 * the block (U+FE70, U+FE72 …) decompose to SPACE + mark, because the standard writes
 * them as a mark on a space carrier. Dropped into running prose that space is a word
 * break the writer never typed, so it is removed when the run does not already follow
 * whitespace.
 */
function unshapeEdits(text: string): TextEdit[] {
  const edits: TextEdit[] = []
  for (const span of findPresentationForms(text)) {
    let replacement = text.slice(span.start, span.end).normalize('NFKC')
    if (replacement.startsWith(' ')) {
      const before = span.start > 0 ? text.charAt(span.start - 1) : ''
      if (before !== '' && !/\s/.test(before)) replacement = replacement.slice(1)
    }
    if (replacement !== text.slice(span.start, span.end)) {
      edits.push({ start: span.start, end: span.end, replacement })
    }
  }
  return edits
}

/* ------------------------------------------------------------------------- *
 * 4. Arabic punctuation
 * ------------------------------------------------------------------------- */

const DIGIT = /[0-9٠-٩۰-۹]/

/**
 * Latin `,` `;` `?` to `،` `؛` `؟`, using `arabicText.ts`'s own three-row swap table, so
 * the operation and the finding can never disagree about which characters are in play.
 *
 * ONE exclusion the finding does not make: a comma with a digit on both sides is a group
 * separator inside a number (`1,500`), not a comma. ALReq records that Arabic-Indic
 * numerals carry their own separator characters, which is the same fact from the other
 * side (`research/arabic-script-standards-and-typography.md`). Converting it would
 * corrupt the number, so the digit case belongs to the digit operations below.
 */
function arabicPunctuationEdits(text: string): TextEdit[] {
  const edits: TextEdit[] = []
  for (const hit of findLatinPunctuation(text)) {
    if (hit.latin === ',') {
      const before = text.charAt(hit.start - 1)
      const after = text.charAt(hit.end)
      if (DIGIT.test(before) && DIGIT.test(after)) continue
    }
    edits.push({ start: hit.start, end: hit.end, replacement: hit.arabic })
  }
  return edits
}

/* ------------------------------------------------------------------------- *
 * 5 & 6. Digit family
 * ------------------------------------------------------------------------- */

/**
 * The three CLDR families, as `numerals.ts` already names them — the same contiguous
 * ten-codepoint blocks (`latn` U+0030, `arab` U+0660, `arabext` U+06F0). `numerals.ts`
 * maps them for DISPLAY and says so in its own header; this converts what is STORED,
 * which is a different act and why it is a command a writer runs rather than a setting.
 *
 * Precedent for converting rather than displaying: InDesign Middle Eastern ships exactly
 * this as an operation — the Find/Change dialog's Transliteration tab *"converts digits
 * between the Arabic, Hindi and Farsi systems as a find-and-replace operation"*, which
 * the corpus records as *"bulk numeral-family conversion, distinct from display"*
 * (`research/arabic-writing-software.md`).
 */
const DIGIT_BASES = { latn: 0x30, arab: 0x660, arabext: 0x6f0 } as const

/** `U+066B ARABIC DECIMAL SEPARATOR` and `U+066C ARABIC THOUSANDS SEPARATOR`. */
const ARABIC_DECIMAL_SEPARATOR = '٫'
const ARABIC_THOUSANDS_SEPARATOR = '٬'

/** Every digit RUN, with the separators that sit between its digits. */
const DIGIT_RUN = /[0-9٠-٩۰-۹](?:[.,٫٬]?[0-9٠-٩۰-۹])*/g

const LATIN_LETTER = /[A-Za-z]/

/**
 * Convert every digit run to one family, separators included.
 *
 * A run touching a Latin letter is left alone — `H2O`, `MP4`, a file name — because the
 * digit there is part of a Latin token, not a number in the Arabic sentence. That is the
 * one case where the paragraph gate is not enough, and it is decidable from the
 * characters either side.
 *
 * The separators come with the digits for the reason the standards pass gives as an open
 * hazard: *"A digit-family map that swaps only the ten digits and leaves an ASCII `,` or
 * `.` in place is incomplete"* (`research/arabic-script-standards-and-typography.md`).
 */
function digitEdits(text: string, to: 'arab' | 'latn'): TextEdit[] {
  const edits: TextEdit[] = []
  for (const match of text.matchAll(DIGIT_RUN)) {
    const start = match.index
    const end = start + match[0].length
    if (LATIN_LETTER.test(text.charAt(start - 1)) || LATIN_LETTER.test(text.charAt(end))) continue
    let replacement = ''
    for (const character of match[0]) {
      replacement += convertDigitCharacter(character, to)
    }
    if (replacement !== match[0]) edits.push({ start, end, replacement })
  }
  return edits
}

function convertDigitCharacter(character: string, to: 'arab' | 'latn'): string {
  const code = character.codePointAt(0) ?? 0
  for (const base of [DIGIT_BASES.latn, DIGIT_BASES.arab, DIGIT_BASES.arabext]) {
    if (code >= base && code <= base + 9) {
      return String.fromCodePoint(DIGIT_BASES[to] + (code - base))
    }
  }
  if (to === 'arab') {
    if (character === '.') return ARABIC_DECIMAL_SEPARATOR
    if (character === ',') return ARABIC_THOUSANDS_SEPARATOR
    return character
  }
  if (character === ARABIC_DECIMAL_SEPARATOR) return '.'
  if (character === ARABIC_THOUSANDS_SEPARATOR) return ','
  return character
}

/* ------------------------------------------------------------------------- *
 * The one entry point over a string
 * ------------------------------------------------------------------------- */

/**
 * What `op` would change in `text`, as non-overlapping edits in reading order. An empty
 * list means the text is already the way the operation wants it — which is what lets a
 * menu row grey itself honestly instead of running a no-op.
 */
export function arabicOperationEdits(op: ArabicOperationId, text: string): TextEdit[] {
  switch (op) {
    case 'remove-diacritics':
      return removeDiacriticsEdits(text)
    case 'remove-tatweel':
      return removeTatweelEdits(text)
    case 'unshape-letters':
      return unshapeEdits(text)
    case 'arabic-punctuation':
      return arabicPunctuationEdits(text)
    case 'digits-arabic-indic':
      return digitEdits(text, 'arab')
    case 'digits-western':
      return digitEdits(text, 'latn')
    default:
      return []
  }
}

const PARAGRAPH_SPLIT = /(\n{2,})/

/**
 * The same edits, but only inside the paragraphs of `text` that are Arabic prose — the
 * document-wide shape. The gate is `arabicScriptShare` against
 * `PREDOMINANTLY_ARABIC_SHARE`, character for character the gate `findArabicHygiene`
 * uses, so the operation runs exactly where the finding fired.
 */
export function arabicOperationEditsInArabicProse(
  op: ArabicOperationId,
  text: string,
): TextEdit[] {
  if (!gatedToArabicProse(op)) return arabicOperationEdits(op, text)
  const edits: TextEdit[] = []
  let at = 0
  const parts = text.split(PARAGRAPH_SPLIT)
  for (let i = 0; i < parts.length; i += 2) {
    const para = parts[i] ?? ''
    const paraStart = at
    at += para.length + (parts[i + 1]?.length ?? 0)
    if (!para.trim() || arabicScriptShare(para) <= PREDOMINANTLY_ARABIC_SHARE) continue
    for (const edit of arabicOperationEdits(op, para)) {
      edits.push({ ...edit, start: edit.start + paraStart, end: edit.end + paraStart })
    }
  }
  return edits
}

/* ------------------------------------------------------------------------- *
 * Over a document
 * ------------------------------------------------------------------------- */

/** Where an operation runs: the whole document, or one selected range in one section. */
export type ArabicOperationScope =
  | { kind: 'document' }
  | { kind: 'selection'; sectionId: string; start: number; end: number }

export interface ArabicOperationResult {
  doc: StudioDocument
  /** How many places changed — what the writer is told afterwards. */
  count: number
}

/**
 * Run an operation over a document, or over one selected range.
 *
 * EVERY EDIT GOES THROUGH `updateSection`, one at a time, from the end of the section
 * backwards. That is deliberate and it is the whole reason this is safe: `updateSection`
 * is the one funnel that re-anchors comments, source links, on-screen text, quote cards,
 * shot rows, do-not-translate marks and pronunciation terms, and remaps formatting marks
 * and breath marks (ADR 0139). A bulk rewrite of the body would hand that funnel one
 * enormous "everything between the first and last change" edit and detach half the
 * writer's annotations; one small edit at a time is exactly the shape it was built for.
 * Working backwards means an edit never disturbs the offsets of the ones before it.
 */
export function applyArabicOperation(
  doc: StudioDocument,
  op: ArabicOperationId,
  scope: ArabicOperationScope = { kind: 'document' },
): ArabicOperationResult {
  let next = doc
  let count = 0
  for (const section of doc.sections) {
    if (scope.kind === 'selection' && section.id !== scope.sectionId) continue
    const body = section.body
    const edits =
      scope.kind === 'selection'
        ? arabicOperationEdits(op, body.slice(scope.start, scope.end)).map((edit) => ({
            ...edit,
            start: edit.start + scope.start,
            end: edit.end + scope.start,
          }))
        : arabicOperationEditsInArabicProse(op, body)
    if (edits.length === 0) continue
    count += edits.length
    for (let i = edits.length - 1; i >= 0; i -= 1) {
      const edit = edits[i]
      if (!edit) continue
      const current = next.sections.find((s) => s.id === section.id)
      if (!current) break
      const patched = current.body.slice(0, edit.start) + edit.replacement + current.body.slice(edit.end)
      next = updateSection(next, section.id, { body: patched })
    }
  }
  return { doc: next, count }
}

/**
 * How many places `op` would change — the number a menu row needs to know whether it is
 * live, without building the document it would produce.
 */
export function arabicOperationCount(
  doc: StudioDocument,
  op: ArabicOperationId,
  scope: ArabicOperationScope = { kind: 'document' },
): number {
  if (scope.kind === 'selection') {
    const section = doc.sections.find((s) => s.id === scope.sectionId)
    if (!section) return 0
    return arabicOperationEdits(op, section.body.slice(scope.start, scope.end)).length
  }
  let count = 0
  for (const section of doc.sections) {
    count += arabicOperationEditsInArabicProse(op, section.body).length
  }
  return count
}
