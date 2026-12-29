/** HOW A STRING STANDS TO ITS ROOM (ADR 0259 point 11), in the language it is written in and in every other it
 *  has words in: the page, the Inspector and a phone's Properties read it here. */
import { isolateAuto, translationsOf, type Section, type StudioDocument } from '@katib/core'
import { overRoom, roomOf, roomSentence } from '@katib/core/room'

export interface InALanguage {
  /** The language's own name, or null for the one the page is written in. */
  language: string | null
  said: string
  over: boolean
}

export function lengthsOf(document: StudioDocument, section: Section): InALanguage[] {
  const room = roomOf(section)
  if (room === null) return []
  const read = (language: string | null, text: string): InALanguage[] => (text.trim() ? [{ language, said: roomSentence(text, room, isolateAuto), over: overRoom(text, room) > 0 }] : [])
  return [...read(null, section.body), ...translationsOf(document).flatMap(({ language, sections }) => read(language, sections[section.id] ?? ''))]
}
