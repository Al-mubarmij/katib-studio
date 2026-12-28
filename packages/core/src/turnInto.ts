/**
 * Katib core: ONE PAGE TURNED INTO ANOTHER KIND, IN PLACE (ADR 0262): a note into a post, a thread, a
 * film, and back.
 *
 * WHAT GOES WHERE. A part the new kind has too stays as it is, so a caption is a caption on every
 * platform. All the rest are the writer's words with nothing chosen: they are put together in the page's
 * order, a paragraph to a part, and go where the new kind says such words go (`Format.plainWords`): into
 * the one part, or a paragraph to a part. Nothing is left out: a title somebody wrote is a line of the
 * words, and what is kept on the words (marks, comments, passages) goes with them, since every step is
 * the join and the split a writer's own hand makes (`sectionJoin.ts`, `sectionSplit.ts`).
 *
 * THERE AND BACK gives the same words: a cut at a paragraph and the join of two parts are each other's
 * undoing. What does not come back by turning is where a word stood in a kind with more parts than the
 * other: a film turned into a note is one page of lines. One Undo brings that back, and so does a version.
 *
 * Pure: ids are handed in. Fetched with the press.
 */
import { insertSectionAt, removeSection, updateSection, type Section, type StudioDocument } from './document'
import { isOnlyItsKind, rowRoles, rowSlotOf } from './numberedRows'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { roleWordIn, seedStructure } from './structureInLanguage'
import { tableOf, wholeRow } from './tableRows'
import type { Format } from './types'

export interface TurnStamp {
  mintId: () => string
  /** The language the new kind's parts are named in. */
  language?: string | null
}

const slotIn = (format: Format, role: string | undefined) => format.structureTemplate.find((slot) => slot.role === role)

/** A title somebody wrote, and not the word for the part's kind. */
const ownTitle = ({ role, title }: Section, format: Format): boolean => {
  const slot = slotIn(format, role)
  return title.trim() !== '' && !(slot && isOnlyItsKind(title, slot))
}

const withPart = (doc: StudioDocument, id: string, change: (part: Section) => Section): StudioDocument => ({
  ...doc,
  sections: doc.sections.map((part) => (part.id === id ? change(part) : part)),
})

/** The part as plain words: no kind, and no title. */
const plain = ({ role: _role, ...part }: Section): Section => ({ ...part, title: '' })

/** Where blank lines stand between the paragraphs of a text, from the last. */
const breaks = (body: string): number[] => [...body.matchAll(/\n{2,}/g)].map(({ index }) => index).filter((at) => body.slice(0, at).trim() && body.slice(at).trim()).reverse()

/** The part cut at each paragraph; the ids of what it is now, in order. */
function parted(doc: StudioDocument, id: string, mintId: () => string): { doc: StudioDocument; ids: string[] } {
  const ids: string[] = []
  let next = doc
  for (const at of breaks(doc.sections.find((part) => part.id === id)!.body)) {
    const made = mintId()
    let given = false
    next = splitSectionAt(next, id, at, { mintId: () => (given ? mintId() : ((given = true), made)) })
    const rest = next.sections.find((part) => part.id === made)
    if (!rest) continue
    next = updateSection(next, made, { body: rest.body.replace(/^\n+/, '') })
    ids.unshift(made)
  }
  return { doc: next, ids: [id, ...ids] }
}

export function turnInto(doc: StudioDocument, from: Format, to: Format, { mintId, language = null }: TurnStamp): StudioDocument {
  if (from.id === to.id) return doc
  const stays = ({ role }: Section) => role !== undefined && slotIn(to, role) !== undefined
  const first = doc.sections.findIndex((part) => !stays(part))
  let next: StudioDocument = { ...doc, formatId: to.id }
  let words: string | null = null

  if (first >= 0) {
    // A title of the writer's own is a line of the words, over the words it was the title of.
    for (const part of doc.sections) {
      if (stays(part) || !ownTitle(part, from)) continue
      const line = mintId()
      const at = next.sections.findIndex(({ id }) => id === part.id)
      next = insertSectionAt(withPart(next, part.id, plain), { id: line, title: '', body: part.title.trim() }, at)
    }
    const kept = next.sections.filter(stays)
    const loose = next.sections.filter((part) => !stays(part))
    const before = first
    next = { ...next, sections: [...kept.slice(0, before), ...loose.map(plain), ...kept.slice(before)] }
    words = loose[0]!.id
    for (let left = loose.length - 1; left > 0; left -= 1) next = joinSectionWithNext(next, words, { writtenApart: true })
  }

  const takes = to.plainWords
  if (!takes) {
    if (words !== null) return next
    return { ...next, sections: next.sections.length > 0 ? next.sections : [{ id: mintId(), title: '', body: '' }] }
  }

  const titled = (role: string) => roleWordIn(to, role, language) ?? ''
  const table = tableOf(to)
  if (words !== null) {
    const id = words
    const holder = takes.each ? undefined : next.sections.find((part) => part.id !== id && part.role === takes.role)
    const blank = !next.sections.find((part) => part.id === id)!.body.trim()
    if (holder) {
      // One part takes them all, and it is here: the words join it on the side they stood.
      const at = next.sections.findIndex((part) => part.id === id)
      const above = at < next.sections.indexOf(holder)
      const others = next.sections.filter((part) => part.id !== id && part.id !== holder.id)
      const pair = [next.sections[at]!, holder]
      const place = Math.min(at, next.sections.indexOf(holder))
      next = joinSectionWithNext({ ...next, sections: [...others.slice(0, place), ...(above ? pair : pair.reverse()), ...others.slice(place)] }, above ? id : holder.id, { writtenApart: true })
      next = withPart(next, above ? id : holder.id, (part) => ({ ...part, role: takes.role, title: holder.title }))
    } else if (blank && takes.each && next.sections.some(({ role }) => role === takes.role)) {
      next = removeSection(next, id)
    } else {
      const cut = takes.each ? parted(next, id, mintId) : { doc: next, ids: [id] }
      next = cut.doc
      cut.ids.forEach((one, index) => {
        const role = (index === 0 && takes.first) || takes.role
        // The parts of a thread have no names to begin with, as its page draws none.
        const title = takes.each && !rowSlotOf(to, { role }) ? '' : titled(role)
        next = withPart(next, one, (part) => ({ ...part, role, title }))
        if (table && rowRoles(table).includes(role)) next = wholeRow(next, to, one, { mintId, language })
      })
    }
  }

  // The parts a new one starts with, where it has none of them yet.
  for (const { role, title } of seedStructure(to, language)) {
    if (role === undefined || next.sections.some((part) => part.role === role)) continue
    if (role === takes.first || (takes.first && role !== takes.role && takes.each)) continue
    const made: Section = { id: mintId(), role, title, body: '' }
    next = { ...next, sections: [...next.sections, made] }
    if (table && rowRoles(table).includes(role)) next = wholeRow(next, to, made.id, { mintId, language })
  }
  return next
}

/** The posts of a page whose every paragraph is one, each by its place: the first has the role the first
 *  has. After one is cut, joined or moved. */
export function inOrder(doc: StudioDocument, { plainWords }: Pick<Format, 'plainWords'>): StudioDocument {
  if (!plainWords?.first) return doc
  const { role, first } = plainWords
  let at = -1
  const sections = doc.sections.map((part) => {
    if (part.role !== undefined && part.role !== role && part.role !== first) return part
    at += 1
    const now = at === 0 ? first : role
    return part.role === now ? part : { ...part, role: now }
  })
  return sections.every((part, index) => part === doc.sections[index]) ? doc : { ...doc, sections }
}
