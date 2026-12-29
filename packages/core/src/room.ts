/**
 * THE ROOM A STRING HAS (ADR 0259 point 11): how many characters fit where it stands, a button of 18 or the
 * side of a cup, and what is over. It is one number for every language it is in, as a key's limit is in
 * Lokalise, since the button is one button.
 *
 * A place somebody else fills in, `{date}`, is left out of the count and named, because nobody here knows
 * how long it will be.
 *
 * Fetched with a page of strings, never at the start (ADR 0129). Pure.
 */
import { capCount, capSentence } from './caps'
import type { Section, StudioDocument } from './document'
import { filledIn } from './mergeFields'

/** The room it was given, or null. A damaged number is none. */
export const roomOf = ({ room }: Pick<Section, 'room'>): number | null => (typeof room === 'number' && Number.isInteger(room) && room > 0 ? room : null)

export function setRoom(doc: StudioDocument, sectionId: string, room: number | null): StudioDocument {
  const next = room === null ? null : roomOf({ room })
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section || (section.room ?? null) === next) return doc
  const { room: _was, ...rest } = section
  return { ...doc, sections: doc.sections.map((held) => (held === section ? (next === null ? rest : { ...rest, room: next }) : held)) }
}

/** How many characters a string is over its room, or 0. */
export const overRoom = (text: string, room: number): number => capCount(filledIn(text.trim(), () => null).text, { max: room, limitSource: '' }).overBy

/** "3 characters left of 18.", or how many too many, in the words every count is said in; with a field in
 *  it, "3 characters left of 18, and {date}." */
export function roomSentence(text: string, room: number, isolate: (words: string) => string = (words) => words): string {
  const { text: counted, unknown } = filledIn(text.trim(), () => null)
  const said = capSentence(capCount(counted, { max: room, limitSource: '' }))
  return unknown.length > 0 ? `${said.slice(0, -1)}, and ${unknown.map(isolate).join(', ')}.` : said
}
