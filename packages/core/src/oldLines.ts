/**
 * Katib core: A LINE WRITTEN BEFORE, FOUND BESIDE THE PAGE AND PUT ON IT (ADR 0262 point 6).
 *
 * A LINE is a paragraph as its writer broke it, wherever it stands: a note's, a post's, a joke's, the
 * words of a row of a film. It is found by every word typed, in any order, with Arabic folded as Find
 * folds it (`searchNormalization.ts`), and a line with the words together stands before the others.
 *
 * PUT HERE brings its words and how they are set (bold, a highlight), as a paragraph of its own, and
 * nothing else: no comment, no source and no record of the page it was on, since the page it goes to may
 * be one that other people read. The page it came from is never touched.
 *
 * Pure. Fetched with the search.
 */
import { updateSection, type StudioDocument } from './document'
import { paragraphRangeAt } from './paragraphDirection'
import { findSearchSpans, foldedText, type RawSearchSpan } from './searchNormalization'
import { marksOf, sliceTextMarks, type TextMark } from './textMarks'

export interface OldLine {
  docId: string
  sectionId: string
  /** Its place among its page's lines, which with the page tells it from every other. */
  at: number
  text: string
  marks: readonly TextMark[]
  folded: string
}

/** A page's lines, in its order. An empty one is none. */
export function linesOf(doc: Pick<StudioDocument, 'id' | 'sections'>): OldLine[] {
  const lines: OldLine[] = []
  for (const section of doc.sections) {
    const marks = marksOf(section)
    let from = 0
    for (const raw of section.body.split('\n')) {
      const text = raw.trim()
      const start = from + raw.length - raw.trimStart().length
      from += raw.length + 1
      if (text) lines.push({ docId: doc.id, sectionId: section.id, at: lines.length, text, marks: marks.length > 0 ? sliceTextMarks(marks, start, start + text.length) : [], folded: foldedText(text) })
    }
  }
  return lines
}

/** The fewest letters that are looked for, as everywhere all the writing is searched. */
const LEAST = 2
const wordsOf = (query: string) => foldedText(query).split(/\s+/).filter(Boolean)
export const asksFor = (query: string): boolean => wordsOf(query).join('').length >= LEAST

/** The lines with every word typed, those with the words together first; else in the order given. */
export function findLines(lines: Iterable<OldLine>, query: string): OldLine[] {
  if (!asksFor(query)) return []
  const words = wordsOf(query)
  const phrase = words.join(' ')
  const together: OldLine[] = []
  const apart: OldLine[] = []
  for (const line of lines) if (words.every((word) => line.folded.includes(word))) (line.folded.includes(phrase) ? together : apart).push(line)
  return [...together, ...apart]
}

/** What was typed, where it stands in a line: together where it is, else each word. */
export function litIn(text: string, query: string): RawSearchSpan[] {
  const words = wordsOf(query)
  const whole = findSearchSpans(text, words.join(' '))
  if (whole.length > 0) return whole
  const lit: RawSearchSpan[] = []
  for (const span of words.flatMap((word) => findSearchSpans(text, word)).sort((a, b) => a.start - b.start)) {
    const last = lit.at(-1)
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end)
    else lit.push({ ...span })
  }
  return lit
}

export interface PutLine {
  doc: StudioDocument
  sectionId: string
  start: number
  end: number
}

/**
 * The line as a paragraph of its own at the caret: in the caret's paragraph where nothing is written
 * there, before it where the caret stands at its first letter, else after it. With no caret in the
 * writing it goes under what is there. Null on a page with no parts.
 */
export function putLine(doc: StudioDocument, line: Pick<OldLine, 'text' | 'marks'>, caret: { sectionId: string; position: number | null } | null): PutLine | null {
  const section = doc.sections.find(({ id }) => id === caret?.sectionId) ?? doc.sections.at(-1)
  if (!section) return null
  const { body } = section
  const at = caret?.sectionId === section.id ? (caret.position ?? 0) : body.length
  // The caret on a line with nothing on it, between two others too.
  const alone = /(^|\n\n)$/.test(body.slice(0, at)) && /^(\n\n|$)/.test(body.slice(at))
  const here = alone ? { start: at, end: at } : (paragraphRangeAt(body, at) ?? { start: 0, end: body.length })
  const empty = body.slice(here.start, here.end).trim() === ''
  const before = !empty && at <= here.start && caret?.sectionId === section.id && caret.position !== null
  // What goes in, and where: the writing on both sides of it stays as it is.
  const [cut, until, put, lead] = empty ? [here.start, here.end, line.text, 0] : before ? [here.start, here.start, `${line.text}\n\n`, 0] : [here.end, here.end, `\n\n${line.text}`, 2]
  const by = put.length - (until - cut)
  const start = cut + lead
  const marks = [
    ...marksOf(section).flatMap((mark) =>
      mark.end <= cut ? [mark] : mark.start >= until ? [{ ...mark, start: mark.start + by, end: mark.end + by }] : [{ ...mark, end: cut }, { ...mark, start: cut + put.length, end: mark.end + by }],
    ),
    ...line.marks.map((mark) => ({ ...mark, start: mark.start + start, end: mark.end + start })),
  ].filter((mark) => mark.end > mark.start)
  return { doc: updateSection(doc, section.id, { body: body.slice(0, cut) + put + body.slice(until), marks }), sectionId: section.id, start, end: start + line.text.length }
}
