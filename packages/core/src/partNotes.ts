/**
 * WHAT A PART CARRIES BESIDE ITS WORDS (ADR 0238 P-3a; ADR 0258): what a sponsor asked to have
 * said in a read, one to a line, what is heard as the part starts, and what a slide's words mean,
 * for a designer who does not read them. Each is the writer's text, absent until there is some;
 * which of the lines are in the read is worked out each time from its words (`mustSayLines`,
 * `checks.ts`).
 */
import type { Section, StudioDocument } from './document'
import { handoffNoteOf } from './handoffNotes'
import type { Format } from './types'

type PartNote = 'mustSay' | 'soundCue' | 'meaning'

/** The text of one, or none; a damaged one is none, so a file with it still opens. */
const textOf = (value: unknown): string => (typeof value === 'string' ? value : '')

export const mustSayOf = (section: Pick<Section, 'mustSay'>): string => textOf(section.mustSay)

/** What is heard as a part starts, on one line, as it was typed. */
export const soundCueOf = (section: Pick<Section, 'soundCue'>): string => textOf(section.soundCue)

/** What a slide's words mean, as it was typed. */
export const meaningOf = (section: Pick<Section, 'meaning'>): string => textOf(section.meaning)

/** The cue as a line of a file, in the brackets a script puts round what nobody says. */
export const soundCueLine = (section: Pick<Section, 'soundCue'>): string => {
  const cue = soundCueOf(section).trim()
  return cue && `[${cue}]`
}

/** Is this part one that must say something: a sponsor's read, in a Format that has them? */
export const takesMustSay = (section: Pick<Section, 'role'>, format: Format | null | undefined): boolean =>
  format?.structureTemplate?.some((slot) => slot.role === section.role && slot.mustSay) === true

/** Keep what was typed, or take the field off when nothing is left. */
export function setPartNote(doc: StudioDocument, sectionId: string, note: PartNote, text: string): StudioDocument {
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section || textOf(section[note]) === text) return doc
  const { [note]: _before, ...rest } = section
  const next: Section = text.trim() === '' ? rest : { ...rest, [note]: text }
  return { ...doc, sections: doc.sections.map((held) => (held === section ? next : held)) }
}

/** Two parts joined: every line asked for in either, the Notes and the meaning of both, the first cue and the first picture there is, its place among what
 *  goes first where both had one, and off the guest's sheet where either is. */
export function joinNotes(first: Section, second: Section, merged: Section): void {
  const both = (of: (section: Section) => string) => [of(first), of(second)].filter((text) => text.trim() !== '').join('\n')
  const lines = both(mustSayOf)
  if (lines) merged.mustSay = lines
  const handoffNote = both(handoffNoteOf)
  if (handoffNote) merged.handoffNote = handoffNote
  const meaning = both(meaningOf)
  if (meaning) merged.meaning = meaning
  const cue = soundCueOf(first) || soundCueOf(second)
  if (cue) merged.soundCue = cue
  const picture = first.picture ?? second.picture
  if (picture !== undefined) merged.picture = picture
  if (second.cutRank === undefined) delete merged.cutRank
  // One room for two strings is neither's.
  if (second.room !== undefined && second.room !== first.room) delete merged.room
  if (second.offSheet) merged.offSheet = true
}
