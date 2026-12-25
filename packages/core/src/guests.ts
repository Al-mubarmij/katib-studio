/**
 * Katib core: WHO IS ON AN EPISODE (ADR 0238 P-2b; `reference/patterns/a-guests-sheet.md`).
 *
 * A guest is a document of the show, with a page about them, and an episode names its guests by
 * those documents' ids. Nothing else is stored: the episodes a guest has been on are read from the
 * episodes, and a guest whose page is in the Trash is in none of them until it is restored.
 *
 * A line of a guest's To talk about becomes a topic of the episode here too: a part of its own
 * with the line as its title.
 *
 * Pure. Fetched with a podcast, never at the start.
 */
import { insertSectionAt, type Section, type StudioDocument } from './document'
import type { Format } from './types'

/** The ids of an episode's guests, in the order they were chosen; a damaged list is none. */
export const guestIdsOf = ({ guestIds }: Pick<StudioDocument, 'guestIds'>): string[] =>
  Array.isArray(guestIds) ? [...new Set(guestIds.filter((id) => typeof id === 'string' && id !== ''))] : []

/** Add a guest to an episode, or take them off. The last one off takes the field with it. */
export function setGuest(doc: StudioDocument, guestId: string, on: boolean): StudioDocument {
  const held = guestIdsOf(doc)
  if (held.includes(guestId) === on) return doc
  const next = on ? [...held, guestId] : held.filter((id) => id !== guestId)
  const { guestIds: _was, ...rest } = doc
  return next.length > 0 ? { ...rest, guestIds: next } : rest
}

/** The job of the parts the guest is told of, in a Format that has them. */
export const topicRole = (format: Format | null | undefined): string | undefined => format?.structureTemplate.find((slot) => slot.toGuest)?.role

/** The part of a template that every guest is told. */
export const FOR_GUEST = 'for-guest'

/** The part of a guest's page whose lines are topics to put in. */
export const TALK_ABOUT = 'talk-about'

/** A line as a title has it: on one line. */
export const asTopic = (line: string): string => line.replace(/\s+/g, ' ').trim().normalize('NFC')

/** Where a new topic goes when it is dropped: beside a part. */
export interface TopicPlace {
  sectionId: string
  before: boolean
}

/**
 * Put a line in as a topic. Dropped, it goes beside the part it is dropped at. Pressed in, it goes
 * after the topic the caret is in, or after the last there is; and as an empty paragraph takes a
 * question, a topic still empty there takes the line as its title. Null where the Format has no
 * topics.
 */
export function addTopic(doc: StudioDocument, format: Format | null | undefined, line: string, id: string, place: TopicPlace | null, caretIn?: string | null): { doc: StudioDocument; sectionId: string } | null {
  const role = topicRole(format)
  const title = asTopic(line)
  if (role === undefined || title === '') return null
  const { sections } = doc
  if (place) {
    const at = sections.findIndex((section) => section.id === place.sectionId)
    return at === -1 ? null : { doc: insertSectionAt(doc, { id, title, body: '', role }, at + (place.before ? 0 : 1)), sectionId: id }
  }
  const isEmpty = (section: Section | undefined) => section?.role === role && !section.title.trim() && !section.body.trim()
  const here = sections.findIndex((section) => section.id === caretIn && section.role === role)
  const waiting = here === -1 ? sections.find(isEmpty) : [sections[here], sections[here + 1]].find(isEmpty)
  if (waiting) return { doc: { ...doc, sections: sections.map((section) => (section === waiting ? { ...section, title } : section)) }, sectionId: waiting.id }
  const after = here !== -1 ? here : sections.findLastIndex((section) => section.role === role)
  const outro = sections.findIndex((section) => section.role === 'outro')
  return { doc: insertSectionAt(doc, { id, title, body: '', role }, after !== -1 ? after + 1 : outro !== -1 ? outro : sections.length), sectionId: id }
}
