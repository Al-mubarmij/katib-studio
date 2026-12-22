/**
 * A NAME'S PLACES, FOR THE DESK'S PAGE AND THE PHONE'S RECORD (ADR 0257 VD-2): the reading, the
 * words of the other spellings, and one place's line, once for both (ADR 0046).
 *
 * The places are core's (`termPlaces`), found in the job's documents as they were read and in the
 * open document as it stands, so an edit to it shows here without reading the job again.
 */
import { useEffect, useMemo, useState } from 'react'
import {
  deliverablesOf,
  firstStrongDirection,
  termPlaceLine,
  termPlaces,
  type LexiconEntry,
  type StudioDocument,
  type TermPlace,
  type TermPlaceGroup,
  type TermRenameInput,
} from '@katib/core'
import type { KeywordFieldWords } from '../KeywordField'

/** The name whose page shows, and the place last gone to from it (`placeKey`). */
export interface OpenTerm {
  id: string
  place?: string
  /** The word as the documents spelled it as the writer left for that place, so a word changed
   *  here and not yet renamed is still one that can be, back on the page. */
  was?: string
}


/** What a name's page needs of the job: its documents, and the two ways out of the page. */
export interface TermJob {
  read: () => Promise<TermRenameInput[]>
  /** The open document as it stands. */
  openDocument: StudioDocument
  onGoTo: (place: TermPlace) => void
  /** Go to the Pronunciation list of this document. */
  onOpenPronunciation: (documentId: string) => void
}

/** A word unchanged this long is written. */
const WORD_WRITTEN_MS = 300

/** One place's own key, the same until the words before it change. */
export const placeKey = (place: TermPlace): string =>
  `${place.documentId}/${place.sectionId}/${place.field}/${place.start}`

/** The words of `KeywordField` where it holds a name's other spellings. */
export const spellingWords = (name: string): KeywordFieldWords => ({
  chip: '+ spelling',
  hint: 'Spelling…',
  add: `Add a spelling of ${name}`,
  remove: (spelling) => `Remove the spelling ${spelling}`,
})

export interface TermPlacesReading {
  /** The places by section; null until the job has been read. */
  groups: TermPlaceGroup[] | null
  places: number
  documents: number
  /** The document whose Pronunciation list has this name, if one has. */
  pronunciationIn: string | undefined
}

/**
 * Every place the job writes this name. `was` is the word as the documents still spell it
 * (`TermsView.tsx`), so a word changed here and not yet renamed there keeps the places the rename
 * would change. `renamed` is the last rename's outcome: the job is read again after each.
 */
export function useTermPlaces(job: TermJob | undefined, entry: LexiconEntry, was: string, renamed: unknown): TermPlacesReading {
  const read = job?.read
  const open = job?.openDocument
  const [held, setHeld] = useState<readonly TermRenameInput[] | null>(null)
  useEffect(() => {
    let live = true
    // A job that will not load shows no places, and does not say there are none.
    void read?.().then(
      (documents) => {
        if (live) setHeld(documents)
      },
      () => undefined,
    )
    return () => {
      live = false
    }
  }, [read, renamed])

  // Its places are looked for once the word is written, not letter by letter.
  const [word, setWord] = useState(entry.word)
  useEffect(() => {
    const written = setTimeout(() => setWord(entry.word), WORD_WRITTEN_MS)
    return () => clearTimeout(written)
  }, [entry.word])
  const { aliases } = entry
  const documents = useMemo(
    () => held?.map((row) => (row.document.id === open?.id ? { document: open, title: open.title } : row)) ?? null,
    [held, open],
  )
  const groups = useMemo(
    () => documents && termPlaces(documents, [was, word, ...(aliases ?? [])]),
    [documents, was, word, aliases],
  )
  const pronunciationIn = useMemo(() => {
    const own = [word, ...(aliases ?? [])].map((spelling) => spelling.trim().toLowerCase())
    const has = ({ document }: TermRenameInput) =>
      (deliverablesOf(document).terms ?? []).some((term) => term.term.trim() !== '' && own.includes(term.term.trim().toLowerCase()))
    return (documents?.find((row) => row.document.id === open?.id && has(row)) ?? documents?.find(has))?.document.id
  }, [documents, open, word, aliases])

  return {
    groups,
    places: groups?.reduce((total, group) => total + group.places.length, 0) ?? 0,
    documents: new Set(groups?.map((group) => group.documentId)).size,
    pronunciationIn,
  }
}

/**
 * The words of one place, the name in them marked. The row they are in takes their direction
 * from them (`dir="auto"`), so a line cut at its start begins with its paragraph's own mark: an
 * Arabic paragraph cut to open on a Latin name still reads right to left.
 */
export function PlaceLine({ place, whole }: { place: TermPlace; whole: boolean }) {
  const line = termPlaceLine(place, whole)
  return (
    <>
      {line.before.startsWith('…') ? (firstStrongDirection(place.paragraph) === 'rtl' ? '\u200F' : '\u200E') : null}
      {line.before}
      <strong>{line.words}</strong>
      {line.after}
    </>
  )
}

/** Brings the place last gone to back into view, as its page shows again; never as it is pressed. */
export function usePlaceReturnedTo(open: OpenTerm | null | undefined): (key: string) => ((element: HTMLElement | null) => void) | undefined {
  const [returnedTo] = useState(open?.place)
  return (key) => (key === returnedTo ? bringIntoView : undefined)
}

function bringIntoView(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: 'center' })
}
