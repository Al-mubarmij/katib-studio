/**
 * Katib core — THE SCRIPT AS SOMETHING TO SAY (Read Aloud, ADR 0257 VD-7).
 *
 * The words come from `autocueBlocks`, the structure the Teleprompter draws and `toAutocue`
 * writes, so what is heard is what the prompter shows: no delivery mark, breath mark, screen
 * note, material or comment has a way in, and there is no second filter to keep in step. The
 * cue header in brackets is the prompter's furniture, not a line, so a section's title is said
 * only where the caller asks for it (a Format that is read and not performed, whose headings
 * are words on the page).
 *
 * What this file adds is the cut a voice needs. A STRETCH is what is handed to the engine in
 * one go: at most a sentence, never across a paragraph, short enough that no engine cuts it,
 * and in one language, so it can be given that language's voice. Every character of a stretch
 * knows which character of the writer's own text it came from, which is how the word being
 * said is found on the page.
 *
 * ONE LANGUAGE TO A STRETCH, from the script of the words themselves (`passageLanguage.ts`'s
 * rule). Arabic inside an English line is always its own stretch: an English voice cannot say
 * it. A Latin name or two inside an Arabic line stays with the Arabic voice, which can, and
 * which a change of voice for one word would interrupt; a Latin phrase is its own stretch.
 *
 * PURE: no DOM, no clock, no engine.
 */
import { PREDOMINANTLY_ARABIC_SHARE, type StudioDocument } from './document'
import { autocueBlocks } from './export'
import { paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import type { PassageLanguage } from './passageLanguage'
import { arabicLetterCounts } from './searchNormalization'

/** The field of a section a stretch was cut from; its offsets count in that string. */
export type SpokenField = 'title' | 'body'

export interface SpokenStretch {
  sectionId: string
  field: SpokenField
  language: PassageLanguage
  /** Which Arabic its paragraph is in, where the writer said so of it (ADR 0257 VD-18). */
  variety?: string
  /** What the voice is given. */
  text: string
  /** Where each character of `text` came from in the section's title or body. */
  offsets: readonly number[]
  /** Where the sentence this stretch belongs to starts, in the same string. */
  sentenceStart: number
}

/** A stretch of the writer's own title or body, `[start, end)`. */
export interface WrittenRange {
  start: number
  end: number
}

export interface SpokenOptions {
  /** Say each section's title before its body. */
  titles?: boolean
  /**
   * What to say in place of the words of a stretch (the pronunciation guide's, `readingAids.ts`).
   * It is asked of a whole stretch, because a term can be two words. What is marked on the page
   * stays the written word, because the spoken form's characters map onto it.
   */
  speakAs?: (text: string, language: PassageLanguage) => readonly SpokenAs[]
}

/** A part of a stretch, `[start, end)`, and what is said there. */
export interface SpokenAs extends WrittenRange {
  text: string
  /** For each character of `text`, the character of the part it stands for, from its start. */
  from: readonly number[]
}

/** A longer sentence is cut at a comma or a space: about a quarter of a minute of speech. */
const LONGEST_STRETCH = 240

/** A run of Latin words this long inside an Arabic line takes the English voice. */
const PHRASE_WORDS = 3

interface Piece {
  text: string
  offsets: readonly number[]
}

function cut(piece: Piece, from: number, to: number): Piece {
  let start = from
  let end = to
  while (start < end && /\s/.test(piece.text[start] ?? '')) start += 1
  while (end > start && /\s/.test(piece.text[end - 1] ?? '')) end -= 1
  return { text: piece.text.slice(start, end), offsets: piece.offsets.slice(start, end) }
}

/** The prompter joins two paragraphs with a space when the first ends without a stop. */
function cutAtParagraphs(piece: Piece, body: string): Piece[] {
  const pieces: Piece[] = []
  let from = 0
  for (let i = 1; i < piece.text.length; i += 1) {
    if (piece.text[i - 1] !== ' ') continue
    if (!body.slice(piece.offsets[i - 1], piece.offsets[i]).includes('\n\n')) continue
    pieces.push(cut(piece, from, i))
    from = i
  }
  pieces.push(cut(piece, from, piece.text.length))
  return pieces
}

function cutToLength(piece: Piece): Piece[] {
  const pieces: Piece[] = []
  let rest = piece
  while (rest.text.length > LONGEST_STRETCH) {
    const head = rest.text.slice(0, LONGEST_STRETCH)
    const comma = Math.max(...[...head.matchAll(/[,،;؛:–—]\s/g)].map((found) => found.index + 1), -1)
    const space = head.lastIndexOf(' ')
    const at = comma > LONGEST_STRETCH / 3 ? comma : space > 0 ? space : LONGEST_STRETCH
    pieces.push(cut(rest, 0, at))
    rest = cut(rest, at, rest.text.length)
  }
  pieces.push(rest)
  return pieces
}

function languageOf(text: string): PassageLanguage | null {
  const { letters, arabicLetters } = arabicLetterCounts(text)
  if (letters === 0) return null
  return arabicLetters / letters > PREDOMINANTLY_ARABIC_SHARE ? 'ar' : 'en'
}

/** Cut a line where its language changes, for the languages a voice of the other cannot say. */
function cutAtLanguages(piece: Piece): { piece: Piece; language: PassageLanguage }[] {
  const whole = languageOf(piece.text) ?? 'en'
  const runs: { language: PassageLanguage; words: number; from: number; to: number }[] = []
  for (const found of piece.text.matchAll(/\S+/g)) {
    const from = found.index
    const to = from + found[0].length
    const last = runs.at(-1)
    // A number or a dash belongs to the words it follows.
    const language = languageOf(found[0]) ?? last?.language ?? whole
    if (last?.language === language) {
      last.to = to
      last.words += 1
    } else runs.push({ language, words: 1, from, to })
  }
  const merged: typeof runs = []
  for (const run of runs) {
    const language = whole === 'ar' && run.words < PHRASE_WORDS ? 'ar' : run.language
    const last = merged.at(-1)
    if (last?.language === language) last.to = run.to
    else merged.push({ ...run, language })
  }
  return merged.map((run) => ({ piece: cut(piece, run.from, run.to), language: run.language }))
}

/** A word: letters, their marks and digits, with an apostrophe or a hyphen inside it. */
const WORD = /[\p{L}\p{M}\p{N}_]+(?:['’.\-‑][\p{L}\p{M}\p{N}_]+)*/gu

function respell(piece: Piece, parts: readonly SpokenAs[]): Piece {
  let text = ''
  const offsets: number[] = []
  let at = 0
  const keep = (to: number) => {
    text += piece.text.slice(at, to)
    offsets.push(...piece.offsets.slice(at, to))
  }
  for (const part of parts) {
    keep(part.start)
    text += part.text
    offsets.push(...part.from.map((from) => piece.offsets[part.start + from] ?? 0))
    at = part.end
  }
  keep(piece.text.length)
  return { text, offsets }
}

/** The whole piece as stretches, in reading order. Empty where there is nothing to say. */
export function spokenStretches(doc: StudioDocument, options: SpokenOptions = {}): SpokenStretch[] {
  const lines = new Map(autocueBlocks(doc).map((block) => [block.sectionId, block.lines]))
  const stretches: SpokenStretch[] = []
  for (const section of doc.sections) {
    const add = (field: SpokenField, whole: Piece, source: string) => {
      const sentenceStart = whole.offsets[0] ?? 0
      for (const paragraph of cutAtParagraphs(whole, source)) {
        const variety = field === 'body' ? paragraphSpanAt(paragraphDirectionsOf(section), paragraph.offsets[0] ?? 0)?.lang : undefined
        for (const short of cutToLength(paragraph)) {
          for (const { piece, language } of cutAtLanguages(short)) {
            // A stretch with nothing to say in it (a row of dashes) is not given to a voice.
            if (!/[\p{L}\p{N}]/u.test(piece.text)) continue
            const said = options.speakAs ? respell(piece, options.speakAs(piece.text, language)) : piece
            stretches.push({ sectionId: section.id, field, language, ...(variety && language === 'ar' && { variety }), ...said, sentenceStart })
          }
        }
      }
    }
    if (options.titles) {
      add('title', { text: section.title, offsets: Array.from({ length: section.title.length }, (_, at) => at) }, section.title)
    }
    for (const line of lines.get(section.id) ?? []) add('body', line, section.body)
  }
  return stretches
}

/** Where a stretch stands in the writer's text, end not included. */
export function writtenRangeOf(stretch: SpokenStretch): WrittenRange {
  return { start: stretch.offsets[0] ?? 0, end: (stretch.offsets.at(-1) ?? -1) + 1 }
}

/**
 * The written word an engine means by the boundary it reports, or null where it names none.
 *
 * Engines count loosely. macOS's Arabic voice, for one, reports a word a character early once a
 * diacritic has gone by, and a vocalised word by its last letter alone (measured 2026-12-23).
 * So the report is never taken as the word: the word it overlaps most is, and a report that
 * overlaps none (a full stop, a space) names nothing.
 */
export function spokenWordAt(stretch: SpokenStretch, charIndex: number, charLength = 0): WrittenRange | null {
  const until = charIndex + Math.max(charLength, 1)
  let best: { from: number; to: number; overlap: number } | null = null
  for (const found of stretch.text.matchAll(WORD)) {
    const from = found.index
    const to = from + found[0].length
    const overlap = Math.min(to, until) - Math.max(from, charIndex)
    if (overlap > 0 && (best === null || overlap > best.overlap)) best = { from, to, overlap }
  }
  if (best === null) return null
  const start = stretch.offsets[best.from] ?? 0
  return { start, end: (stretch.offsets[best.to - 1] ?? start) + 1 }
}

/** The stretch from the word that holds `at` (or the first after it) on, or null past its end. */
export function stretchFrom(stretch: SpokenStretch, at: number): SpokenStretch | null {
  for (const found of stretch.text.matchAll(WORD)) {
    const last = stretch.offsets[found.index + found[0].length - 1] ?? 0
    if (last < at) continue
    return { ...stretch, ...cut(stretch, found.index, stretch.text.length) }
  }
  return null
}

/**
 * What an edit did to a range of the writer's text: how far it moved, or null when the edit was
 * inside it (or against its edge, so that the word there is no longer the same word).
 */
export function rangeAfterEdit(before: string, after: string, range: WrittenRange): number | null {
  if (before === after) return 0
  const { from, end, moved } = editBetween(before, after)
  if (range.end < from || (range.end === from && !joined(after, from))) return 0
  if (range.start > end || (range.start === end && !joined(after, end + moved))) return moved
  return null
}

/** Where a point of the writer's text stands after an edit; inside it, at the edit's start. */
export function pointAfterEdit(before: string, after: string, at: number): number {
  if (before === after) return at
  const { from, end, moved } = editBetween(before, after)
  return at <= from ? at : at >= end ? at + moved : from
}

/** The one stretch of `before` that differs, `[from, end)`, and how far what follows it moved. */
function editBetween(before: string, after: string): { from: number; end: number; moved: number } {
  const shortest = Math.min(before.length, after.length)
  let from = 0
  while (from < shortest && before[from] === after[from]) from += 1
  let kept = 0
  while (kept < shortest - from && before[before.length - 1 - kept] === after[after.length - 1 - kept]) kept += 1
  return { from, end: before.length - kept, moved: after.length - before.length }
}

/** Do the characters on both sides of this gap belong to one word? */
function joined(text: string, gap: number): boolean {
  return /\S/.test(text[gap - 1] ?? ' ') && /\S/.test(text[gap] ?? ' ')
}
