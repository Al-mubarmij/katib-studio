/**
 * A SECTION'S KEPT READ (ADR 0257 VD-8): how long it took read aloud in the writer's own voice,
 * the words it had then, and the day. Written by a rehearsal the writer chose to keep
 * (`rehearsal.ts`) and by nothing else, so it is a measurement, beside the two estimates of
 * ADR 0015 and never in their place.
 *
 * It is the section's own field, so it goes where the section goes: into the project file, a
 * version, a shared project and a copy, out with a cut, and back with an undo or a restore. A
 * section with none carries no key, and an older app drops the key and opens the file.
 */
import type { CommentAuthor, Section } from './document'

export interface SectionRead {
  /** Whole seconds, at least one. */
  seconds: number
  /** The section's words when it was read, by `countWords`. */
  words: number
  /** The day it was read, `YYYY-MM-DD`, on the reader's own calendar. */
  on: string
  /** Which words they were (`wordsMark`, `rehearsal.ts`), to tell when they have changed. */
  mark: number
  /** Whose read it is, where someone was signed in; without one, the writer's of this file. */
  by?: CommentAuthor
}

/** The read a section holds, or none where there is none or it is damaged: a file with a
 *  broken time still opens. */
export function sectionReadOf(section: { read?: unknown }): SectionRead | undefined {
  const read = section.read as Partial<SectionRead> | null | undefined
  return read &&
    [read.seconds, read.words, read.mark].every(Number.isInteger) &&
    typeof read.on === 'string' &&
    (!read.by || typeof read.by.name === 'string')
    ? (read as SectionRead)
    : undefined
}

/** Two sections joined: their times and their words added, so the read stays true of the whole.
 *  Where only one was read, the first's stands and its words read as changed. */
export function joinedRead({ read: a }: Section, { read: b }: Section): SectionRead | undefined {
  return a && b
    ? { ...a, seconds: a.seconds + b.seconds, words: a.words + b.words, mark: (a.mark + b.mark) >>> 0 }
    : a
}
