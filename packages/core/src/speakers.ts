/**
 * Katib core: who speaks a shot row's words (ADR 0257 VD-13).
 *
 * A SPEAKER IS ITS NAME. It is written on the rows that have it and kept nowhere else, so there is
 * no list to manage: a name on no row and no quote card is not offered again. Two rows have one
 * speaker when the names are the same letters, after NFC and with single spaces. `Sara` and `sara`
 * are two until the writer renames one.
 *
 * NAMING AND RENAMING ARE TWO ACTS. `setSpeaker` is about one row; `renameSpeaker` is about the
 * name, everywhere it stands.
 *
 * `whoSpeaks` is the one reading of it for anything that speaks or dubs the words (VD-14).
 *
 * Precedent: `docs/studio/reference/patterns/who-speaks-a-line.md`. Pure.
 */
import type { StudioDocument } from './document'
import { deliverablesOf, screenNotesOfKind, shotListRows, type Deliverables, type ShotRow } from './documentDeliverables'
import type { LexiconEntry } from './lexicon'

/** A name as it is kept and compared. */
export const speakerName = (typed: string): string => typed.normalize('NFC').replace(/\s+/g, ' ').trim()

/** Put a name on one row, or take it off with a blank one. The same record when nothing changes. */
export function setSpeaker(deliverables: Deliverables, rowId: string, typed: string): Deliverables {
  const name = speakerName(typed)
  if (!deliverables.shots?.some((row) => row.id === rowId && (row.speaker ?? '') !== name)) return deliverables
  return {
    ...deliverables,
    shots: deliverables.shots.map((row) => {
      if (row.id !== rowId) return row
      const { speaker: _was, ...rest } = row
      return name ? { ...rest, speaker: name } : rest
    }),
  }
}

/** The rows and quote cards a name stands on, the row `but` left out. */
export function speakerStands(deliverables: Deliverables, name: string, but?: string): number {
  const on = (value: string | undefined) => value !== undefined && speakerName(value) === name
  return (
    (deliverables.shots ?? []).filter((row) => row.id !== but && on(row.speaker)).length +
    screenNotesOfKind(deliverables, 'quote-card').filter((note) => on(note.primary)).length
  )
}

/** One name for another, on every row and quote card that has it. Onto a name already used, the two
 *  become one. The same record when nothing changes. */
export function renameSpeaker(deliverables: Deliverables, from: string, typed: string): Deliverables {
  const [was, name] = [speakerName(from), speakerName(typed)]
  if (!was || !name || was === name || speakerStands(deliverables, was) === 0) return deliverables
  const { shots, screenNotes } = deliverables
  return {
    ...deliverables,
    ...(shots ? { shots: shots.map((row) => (row.speaker !== undefined && speakerName(row.speaker) === was ? { ...row, speaker: name } : row)) } : null),
    ...(screenNotes
      ? { screenNotes: screenNotes.map((note) => (note.kind === 'quote-card' && speakerName(note.primary) === was ? { ...note, primary: name } : note)) }
      : null),
  }
}

/** The names a row is offered: the rows' in the order of the script, the quote cards', then the
 *  project's names and terms, which do not say which of them are people. No name twice. */
export function speakerOffers(doc: StudioDocument, terms: readonly LexiconEntry[]): string[] {
  const deliverables = deliverablesOf(doc)
  return [
    ...new Set(
      [
        ...shotListRows(doc, deliverables).map(({ row }) => row.speaker ?? ''),
        ...screenNotesOfKind(deliverables, 'quote-card').map((note) => note.primary),
        ...terms.map((term) => term.word),
      ]
        .map(speakerName)
        .filter(Boolean),
    ),
  ]
}

/** Words one after another with the same speaker, by their places in the section's body. */
export interface SpeakerStretch {
  start: number
  end: number
  /** Null where no row names one. */
  speaker: string | null
}

const SPOKEN = /[\p{L}\p{N}]/u

/**
 * Who speaks these words, from `start` to `end` of a section's body, cut where the speaker changes.
 *
 * A row says who speaks its own passage and nothing around it. So a paragraph no row with a speaker
 * covers has nobody, and so has the part of a paragraph outside its rows: no name is carried on from
 * the row before, and the document has no narrator to fall back to. Whoever reads this says so to
 * the writer or leaves the name out.
 *
 * Where two rows cover the same words the shorter passage is the closer statement, and the later row
 * where they are as long. A row whose words have left the script says nothing. The marks and spaces
 * between two passages go with the words before them, and words are all this returns: a blank
 * paragraph has no stretch. A quote card names who is quoted, not whose voice reads it, so it says
 * nothing here either.
 */
export function whoSpeaks(doc: StudioDocument, sectionId: string, start: number, end: number): SpeakerStretch[] {
  const body = doc.sections.find((section) => section.id === sectionId)?.body ?? ''
  const to = Math.min(end, body.length)
  const rows = (deliverablesOf(doc).shots ?? []).filter(
    ({ anchor, speaker }) => speaker && anchor.sectionId === sectionId && anchor.state === 'attached' && anchor.start < to && anchor.end > start,
  )
  const closest = (at: number): ShotRow | null =>
    rows.reduce<ShotRow | null>((best, row) => {
      if (row.anchor.start > at || row.anchor.end <= at) return best
      return best && best.anchor.end - best.anchor.start < row.anchor.end - row.anchor.start ? best : row
    }, null)
  const cuts = [...new Set([start, to, ...rows.flatMap(({ anchor }) => [anchor.start, anchor.end])])].filter((at) => at >= start && at <= to).sort((a, b) => a - b)
  const out: SpeakerStretch[] = []
  for (const [index, from] of cuts.slice(0, -1).entries()) {
    const until = cuts[index + 1]!
    const last = out[out.length - 1]
    if (!SPOKEN.test(body.slice(from, until))) {
      // Before the first word it goes with the word after it.
      if (last) last.end = until
      continue
    }
    const speaker = closest(from)?.speaker ?? null
    if (last?.speaker === speaker) {
      last.end = until
      continue
    }
    const begins = last ? from + body.slice(from, until).search(/\S/) : start
    if (last) last.end = begins
    out.push({ start: begins, end: until, speaker })
  }
  return out
}
