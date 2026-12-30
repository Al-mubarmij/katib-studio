/**
 * Katib core: words changed where they stand, across the whole writing or in one place of it: an
 * Arabic operation run (ADR 0174), Replace all, a name written in another of its forms
 * (`writtenForms.ts`), a quote given its source's words back (`exactQuotes.ts`).
 *
 * One small edit at a time through `updateSection`, last to first, so formatting, comments and
 * links hold. What sweeps the writing leaves its exact quotes as they are (`editsLeavingQuotes`,
 * ADR 0257 VD-5).
 *
 * Fetched when one of them is asked for, never at the start (ADR 0129). Pure.
 */
import type { ArabicOperationId } from './arabicOperationIds'
import { arabicOperationEdits, arabicOperationEditsInArabicProse } from './arabicOperations'
import { applyTextEdits, type TextEdit } from './textEdits'
import { updateSection, type RangeAnchor, type StudioDocument } from './document'
import { stripArabicDiacritics } from './arabicText'
import type { FindReplaceOptions } from './findReplace'
import { findSearchSpans } from './searchNormalization'
import { marksOf, type TextMark } from './textMarks'

/* ---- An exact quote's words ------------------------------------------------------------- */

/** Where a section's exact quotes stand in its body: what the checks, the Arabic operations, Replace
 *  all, a job-wide rename and the prompter's Hide diacritics leave as they are (ADR 0257 VD-5). */
export const exactQuotesIn = (doc: Pick<StudioDocument, 'passageLinks'>, sectionId: string): RangeAnchor[] =>
  (doc.passageLinks ?? []).flatMap(({ exact, manuscript }) =>
    exact && manuscript.sectionId === sectionId && manuscript.state === 'attached' ? [manuscript] : [],
  )

/** Does any of this stretch stand in one of them? */
export const isQuoted = (quotes: readonly { start: number; end: number }[], start: number, end: number): boolean =>
  quotes.some((quote) => start < quote.end && quote.start < end)

/**
 * A stretch of a line with its diacritics hidden, but for an exact quote's: those are its source's
 * words, letter for letter (ADR 0257 VD-5). `offsets` is where each character stands in the
 * section's body (`AutocueLine.offsets`), and `quotes` the quotes there.
 */
export function withoutDiacritics(text: string, offsets: readonly number[], quotes: readonly RangeAnchor[]): string {
  const quoted = (index: number) => isQuoted(quotes, offsets[index] ?? -1, (offsets[index] ?? -1) + 1)
  let out = ''
  for (let from = 0, to = 0; from < text.length; from = to) {
    while (to < text.length && quoted(to) === quoted(from)) to += 1
    const piece = text.slice(from, to)
    out += quoted(from) ? piece : stripArabicDiacritics(piece)
  }
  return out
}

/* ---- Over the writing -------------------------------------------------------------------- */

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
    const edits = editsLeavingQuotes(
      doc,
      section.id,
      scope.kind === 'selection'
        ? arabicOperationEdits(op, body.slice(scope.start, scope.end)).map((edit) => ({
            ...edit,
            start: edit.start + scope.start,
            end: edit.end + scope.start,
          }))
        : arabicOperationEditsInArabicProse(op, body),
      scope.kind === 'selection' ? scope : undefined,
    )
    count += edits.length
    next = applyBodyEdits(next, section.id, edits)
  }
  return { doc: next, count }
}

/** The section's body with these edits, in reading order, made one at a time from the last back. */
export function applyBodyEdits(doc: StudioDocument, sectionId: string, edits: readonly TextEdit[]): StudioDocument {
  let next = doc
  let body = doc.sections.find((section) => section.id === sectionId)?.body ?? ''
  for (const edit of [...edits].reverse()) {
    body = applyTextEdits(body, [edit])
    next = updateSection(next, sectionId, { body })
  }
  return next
}

/**
 * The edits that leave the section's exact quotes as they are (ADR 0257 VD-5). `chosen` is the
 * selection an act was asked over: one inside a quote is the writer choosing that quote's words,
 * and there the act works.
 */
export function editsLeavingQuotes(
  doc: StudioDocument,
  sectionId: string,
  edits: readonly TextEdit[],
  chosen?: { start: number; end: number },
): readonly TextEdit[] {
  const quotes = exactQuotesIn(doc, sectionId).filter((quote) => !chosen || chosen.start < quote.start || chosen.end > quote.end)
  return edits.filter((edit) => !isQuoted(quotes, edit.start, edit.end))
}

/**
 * How many places `op` would change — the number a menu row needs to know whether it is
 * live.
 */
export const arabicOperationCount = (doc: StudioDocument, op: ArabicOperationId, scope?: ArabicOperationScope): number =>
  applyArabicOperation(doc, op, scope).count

/**
 * A name as it is written after what stands before it. Arabic joins و ف ب ك ل and ال to a name, and a name that
 * brings an article of its own meets them: ل and «التحميصة» are «للتحميصة», ل and «الليل» are «لليل», and after an
 * article that is there already the name's own is not said again.
 */
export function writtenAfter(before: string, words: string): string {
  if (!words.startsWith('ال')) return words
  const joined = /[\p{L}\p{M}]*$/u.exec(before)![0].replace(/\p{M}/gu, '')
  if (/^[وف]?(?:[بك]?ال|لل)$/u.test(joined)) return words.slice(2)
  return /^[وف]?ل$/u.test(joined) ? words.slice(words.startsWith('الل') ? 2 : 1) : words
}

export interface ReplaceAllOptions extends FindReplaceOptions {
  /** Change the words of exact quotes too, which are otherwise left as they are (ADR 0257 VD-5). */
  quotes?: boolean
}

/**
 * Replace every occurrence of `query` with `replacement` across the whole document
 * (section titles and bodies). PURE — the input `doc` is never mutated; a new
 * document is returned along with the number of replacements made. An empty query
 * is a no-op that returns the original document unchanged with a count of 0.
 */
export function replaceAll(
  doc: StudioDocument,
  query: string,
  replacement: string,
  opts: ReplaceAllOptions = {},
): { doc: StudioDocument; count: number } {
  if (query.length === 0) return { doc, count: 0 }
  const caseSensitive = opts.caseSensitive ?? false
  let next = doc
  let count = 0
  // One place at a time, last to first, through the one funnel (`applyBodyEdits`): the writer's
  // formatting comes with the words (ADR 0035 §5), and a comment, a link or an on-screen text in
  // the section stays where it was. Written as one new body, a word changed on both sides of a
  // quote read as one change through it, and a job-wide rename left every record behind.
  for (const section of doc.sections) {
    const editsIn = (text: string) => findSearchSpans(text, query, { caseSensitive }).map((span) => ({ ...span, replacement: writtenAfter(text.slice(0, span.start), replacement) }))
    const title = editsIn(section.title)
    const all = editsIn(section.body)
    const body = opts.quotes ? all : editsLeavingQuotes(doc, section.id, all)
    count += title.length + body.length
    if (title.length > 0) next = updateSection(next, section.id, { title: applyTextEdits(section.title, title) })
    next = applyBodyEdits(next, section.id, body)
  }
  return { doc: next, count }
}

/* ---- In one place ------------------------------------------------------------------------- */

/** The section's body with each of `edits`, in reading order, made in place. */
export function editInPlace(doc: StudioDocument, sectionId: string, edits: readonly TextEdit[]): StudioDocument {
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section) return doc
  let next = doc
  let { body } = section
  let marks = marksOf(section)
  for (const edit of [...edits].reverse()) {
    marks = marksAfter(marks, edit)
    for (const step of keepingItsRecords(body, edit)) {
      body = applyTextEdits(body, [step])
      next = updateSection(next, sectionId, { body, marks })
    }
  }
  return next
}

/**
 * One replacement as the edits that leave a comment or a link on the name attached. A record lets
 * go when every letter it holds is replaced at once (`growOrRemapDurableTextRangeInterior`), which
 * is right for other words and wrong for the same name spelled otherwise: so the new spelling goes
 * in after the first letter, and then the old one goes. It goes in between two marks of its own, so
 * that where it went is plain when it begins or ends as the old one does (89 to 95).
 */
const EDGE = '\uE000'
function keepingItsRecords(body: string, edit: TextEdit): TextEdit[] {
  const { start, end, replacement } = edit
  const inside = start + (/^.\p{M}*/su.exec(body.slice(start, end))?.[0].length ?? 0)
  const shares = body.charAt(start) === replacement.charAt(0) || body.charAt(end - 1) === replacement.at(-1)
  if (shares || inside >= end || replacement === '') return [edit]
  const after = start + replacement.length
  return [
    { start: inside, end: inside, replacement: EDGE + replacement + EDGE },
    { start, end: inside + 1, replacement: '' },
    { start: after, end: after + 1 + end - inside, replacement: '' },
  ]
}

/** A name in bold is in bold after its change: formatting on its first letter holds all of it. */
function marksAfter(marks: readonly TextMark[], { start, end, replacement }: TextEdit): TextMark[] {
  const grown = start + replacement.length - end
  return marks.map((mark) => {
    if (mark.end <= start) return mark
    if (mark.start >= end) return { ...mark, start: mark.start + grown, end: mark.end + grown }
    return { ...mark, start: mark.start <= start ? mark.start : end + grown, end: Math.max(mark.end, end) + grown }
  })
}

/** A name that starts with an article, with the article's first letter in the other case; null for
 *  any other name. */
export function inASentence(name: string): string | null {
  const words = name.trim()
  const first = words.charAt(0)
  return /^(the|an?)\s+\S/i.test(words) ? (first === first.toLowerCase() ? first.toUpperCase() : first.toLowerCase()) + words.slice(1) : null
}
