/**
 * Katib core — every place a project's documents write one name, in any of its spellings
 * (ADR 0257 VD-2, FR-U184): what a name's own page lists.
 *
 * A PLACE IS WHAT THE RENAME WOULD CHANGE. `renameTerm.ts` swaps a spelling through
 * `findReplace.ts` with the case kept; this finds through the same `findMatches` with the same
 * option, so the page's count for a word and the rename's count for it are one number. A
 * second matcher here would be two answers to one question (ADR 0046).
 *
 * WHERE TWO SPELLINGS MEET AT ONE SPOT the longer is the place and it counts once: "Al-Khartum"
 * and "Khartum" both match inside the first, and it is one name written there.
 *
 * Pure, and it reaches for nothing: the caller loads the job, the posture `jobKeywordPlaces`
 * takes.
 */
import type { Section, StudioDocument } from './document'
import { exactQuotesIn, inASentence, isQuoted } from './editsInPlace'
import { findMatches, type Match } from './findReplace'
import type { TermRenameInput } from './renameTerm'
import { searchSnippetBounds } from './searchNormalization'

/** One place, with what a list needs to show it and to go to it. */
export interface TermPlace extends Match {
  documentId: string
  documentTitle: string
  sectionTitle: string
  /** The paragraph it stands in, whole; a title is one paragraph. */
  paragraph: string
  /** Where the place starts in `paragraph`. */
  at: number
}

/** As much of a place as it takes to go to it. */
export type WordsPlace = Pick<TermPlace, 'documentId' | 'sectionId' | 'field' | 'start' | 'end'>

/** The places of one section, under its document. */
export interface TermPlaceGroup {
  documentId: string
  documentTitle: string
  sectionId: string
  sectionTitle: string
  places: TermPlace[]
}

/**
 * Every place any of `spellings` stands in these documents, grouped by section, in the order
 * the documents are handed in and then in reading order. A blank spelling finds nothing.
 */
export function termPlaces(documents: readonly TermRenameInput[], spellings: readonly string[]): TermPlaceGroup[] {
  const wanted = [...new Set(spellings.flatMap((spelling) => [spelling.trim(), inASentence(spelling) ?? []].flat()))]
  const groups: TermPlaceGroup[] = []
  for (const { document, title } of documents) {
    // The longest first, so a shorter spelling inside it finds its spot taken.
    const found = wanted
      .flatMap((spelling) => findMatches(document, spelling, { caseSensitive: true }))
      // A quote's words are its source's: the rename leaves them (VD-5), so they are no place of it.
      .filter((match) => match.field === 'title' || !isQuoted(exactQuotesIn(document, match.sectionId), match.start, match.end))
      .sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start)
    const kept: Match[] = []
    for (const match of found) {
      const taken = kept.some(
        (other) => other.sectionId === match.sectionId && other.field === match.field && other.start < match.end && match.start < other.end,
      )
      if (!taken) kept.push(match)
    }
    for (const section of document.sections) {
      const places = kept
        .filter((match) => match.sectionId === section.id)
        .sort((a, b) => (a.field === b.field ? a.start - b.start : a.field === 'title' ? -1 : 1))
        .map((match) => termPlaceIn(document, title, section, match))
      if (places.length > 0) {
        groups.push({ documentId: document.id, documentTitle: title, sectionId: section.id, sectionTitle: section.title, places })
      }
    }
  }
  return groups
}

/** A match in this section, with its paragraph and the names of where it is. */
export function termPlaceIn(document: Pick<StudioDocument, 'id'>, documentTitle: string, section: Section, match: Match): TermPlace {
  const text = section[match.field]
  const start = text.slice(0, match.start).lastIndexOf('\n') + 1
  const end = text.indexOf('\n', match.end)
  return {
    ...match,
    documentId: document.id,
    documentTitle,
    sectionTitle: section.title,
    paragraph: text.slice(start, end === -1 ? undefined : end),
    at: match.start - start,
  }
}

/** How much of the paragraph stands either side of the words when it is not shown whole. */
const LINE_PADDING = 40

/** A place as it is read: what comes before the words, the words, and what comes after. */
export interface TermPlaceLine {
  before: string
  words: string
  after: string
}

/** The place in its whole paragraph, or in one line of it cut at whole words. */
export function termPlaceLine(place: Pick<TermPlace, 'paragraph' | 'at' | 'start' | 'end'>, whole: boolean): TermPlaceLine {
  const { paragraph, at } = place
  const end = at + place.end - place.start
  let before = paragraph.slice(0, at)
  let after = paragraph.slice(end)
  if (!whole) {
    const cut = searchSnippetBounds(paragraph, { start: at, end }, LINE_PADDING)
    // A word the cut went through goes with what was cut; one longer than the line stays.
    if (cut.start > 0) before = `…${paragraph.slice(cut.start, at).replace(/^\S*\s+(?=\S)/u, '')}`
    if (cut.end < paragraph.length) after = `${paragraph.slice(end, cut.end).replace(/(\S)\s+\S*$/u, '$1')}…`
  }
  return { before, words: paragraph.slice(at, end), after }
}
