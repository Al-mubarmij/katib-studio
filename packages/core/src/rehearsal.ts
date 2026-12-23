/**
 * REHEARSE TIMINGS (ADR 0257 VD-8): the clock of one read aloud, section by section, in
 * PowerPoint's form (`reference/patterns/timing-a-rehearsal.md`). Pure: every step is handed the
 * time of day, so it is right after the tab was in the background or the screen locked, and
 * nothing here ticks.
 *
 * One rule for arriving at a section, by Next, Previous, its heading or Repeat: its time starts
 * from nothing and runs. Only Next (`endSection`) gives a section a time.
 *
 * THE SEAM FOR RECORDING THE READ (VD-9): `at` is the section being read, `take` changes each
 * time a section is started or started again, and `since` is null while the clock stands still.
 * A recorder that starts a part when `take` changes, holds it while `since` is null and keeps
 * the parts of `ended` records exactly what is timed here.
 */
import { countWords } from './runtime'
import { sectionReadOf, type SectionRead } from './sectionRead'
import type { CommentAuthor, StudioDocument } from './document'

/** One section ended with Next: its time, and the words it had. */
export interface EndedSection {
  seconds: number
  words: number
  mark: number
}

export interface Rehearsal {
  /** The section being read. */
  at: string
  /** How many times a section has been started: a new part each time. */
  take: number
  /** Milliseconds of this section before the clock last started. */
  held: number
  /** When the clock last started, or null while it is paused. */
  since: number | null
  /** The sections ended so far. */
  ended: Readonly<Record<string, EndedSection>>
}

/** The rehearsal at its first section, the clock running. */
export function beginRehearsal(sectionId: string, now: number): Rehearsal {
  return { at: sectionId, take: 1, held: 0, since: now, ended: {} }
}

/** Go to a section: its time starts from nothing. A time it was given before stands until Next. */
export function goToRehearsed(rehearsal: Rehearsal, sectionId: string, now: number): Rehearsal {
  return { ...rehearsal, at: sectionId, take: rehearsal.take + 1, held: 0, since: now }
}

/** This section's time so far, in milliseconds. A clock set back meanwhile takes nothing off. */
export function elapsedMs({ held, since }: Rehearsal, now: number): number {
  return held + (since === null ? 0 : Math.max(0, now - since))
}

export function pauseRehearsal(rehearsal: Rehearsal, now: number): Rehearsal {
  return { ...rehearsal, held: elapsedMs(rehearsal, now), since: null }
}

export function resumeRehearsal(rehearsal: Rehearsal, now: number): Rehearsal {
  return rehearsal.since === null ? { ...rehearsal, since: now } : rehearsal
}

/** Repeat: this section again from nothing, and the time it was given goes. */
export function repeatSection(rehearsal: Rehearsal, now: number): Rehearsal {
  const { [rehearsal.at]: _dropped, ...ended } = rehearsal.ended
  return { ...goToRehearsed(rehearsal, rehearsal.at, now), ended }
}

/** What Next writes down. A section passed in under a second was not read, and gets no time. */
export function endSection(rehearsal: Rehearsal, body: string, now: number): Rehearsal {
  const seconds = Math.round(elapsedMs(rehearsal, now) / 1000)
  const { [rehearsal.at]: _before, ...ended } = rehearsal.ended
  return {
    ...pauseRehearsal(rehearsal, now),
    ended: seconds < 1 ? ended : { ...ended, [rehearsal.at]: { seconds, words: countWords(body), mark: wordsMark(body) } },
  }
}

/** The whole so far: the sections ended, and this one as it runs in place of any earlier time. */
export function totalSeconds(rehearsal: Rehearsal, now: number): number {
  let total = Math.floor(elapsedMs(rehearsal, now) / 1000)
  for (const [id, { seconds }] of Object.entries(rehearsal.ended)) if (id !== rehearsal.at) total += seconds
  return total
}

/**
 * A mark of a section's words, the same for the same words however they are spaced or broken
 * into paragraphs. Each word is marked and the marks are added, so two sections joined have the
 * sum of theirs (`joinedRead`). FNV-1a, 32 bits.
 */
export function wordsMark(body: string): number {
  let sum = 0
  for (const word of body.split(/\s+/)) {
    if (!word) continue
    let hash = 0x811c9dc5
    for (let i = 0; i < word.length; i += 1) hash = Math.imul(hash ^ word.charCodeAt(i), 0x01000193)
    sum = (sum + hash) >>> 0
  }
  return sum
}

/** The document with this read kept in place of the last one, whole: a section it did not end
 *  has none. With no `ended`, every time is cleared. The same document where nothing changes. */
export function withRead(
  doc: StudioDocument,
  ended: Rehearsal['ended'],
  on: string,
  by?: CommentAuthor,
): StudioDocument {
  let changed = false
  const sections = doc.sections.map((section) => {
    const { read, ...rest } = section
    const time = Object.hasOwn(ended, section.id) ? ended[section.id] : undefined
    if (!time) {
      if (read === undefined) return section
      changed = true
      return rest
    }
    changed = true
    return { ...rest, read: { ...time, on, ...(by ? { by } : {}) } }
  })
  return changed ? { ...doc, sections } : doc
}

/** A document's kept read, added up. */
export interface ReadTotal {
  seconds: number
  /** Its words over its seconds, a whole number of words a minute. */
  wpm: number
  /** The sections with a time, of the sections with anything written. */
  sections: number
  of: number
  on: string
  by?: CommentAuthor
}

export function readTotal(doc: StudioDocument): ReadTotal | null {
  let seconds = 0
  let words = 0
  let sections = 0
  let of = 0
  let last: SectionRead | undefined
  for (const section of doc.sections) {
    const read = sectionReadOf(section)
    if (read || countWords(section.body) > 0) of += 1
    if (!read) continue
    seconds += read.seconds
    words += read.words
    sections += 1
    if (!last || read.on > last.on) last = read
  }
  if (!last) return null
  return { seconds, wpm: Math.round((words * 60) / seconds), sections, of, on: last.on, ...(last.by ? { by: last.by } : {}) }
}

/** Whether the section's words are no longer the ones that were read. */
export function readChanged(section: { body: string }, read: SectionRead): boolean {
  return wordsMark(section.body) !== read.mark
}

/** The day of a time, on this device's own calendar, `YYYY-MM-DD`. */
export function dayOf(now: number): string {
  const date = new Date(now)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}
