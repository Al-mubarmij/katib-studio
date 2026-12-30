/**
 * A NAME'S PLACES, FOR THE DESK'S PAGE AND THE PHONE'S RECORD (ADR 0257 VD-2): the reading, once
 * for both (ADR 0046). One place's line is `../spellingForms.tsx`'s, which Findings draws too.
 *
 * The places are core's (`termPlaces`), found in the job's documents as they were read and in the
 * open document as it stands, so an edit to it shows here without reading the job again.
 */
import { useEffect, useMemo, useState } from 'react'
import {
  ARABIC_SCRIPT,
  changeFormInDocuments,
  deliverablesOf,
  formsInDocuments,
  namesBeside,
  spellingsByScript,
  termPlaces,
  type ArabicStemLexicon,
  type JobForm,
  type LexiconEntry,
  type StudioDocument,
  type TermPlace,
  type TermPlaceGroup,
  type TermRenameInput,
} from '@katib/core'
import type { ChangeEveryDocument } from '@/features/session/StudioProvider'
import { loadArabicStemLexicon } from '@/shared/arabicStems'
import { isFinal } from '@/shared/outWords'
import type { TypeActs } from '../typeParts'

/** The name whose page shows, and the place last gone to from it (`placeKey`). */
export interface OpenTerm {
  id: string
  place?: string
  /** The word as the documents spelled it as the writer left for that place, so a word changed
   *  here and not yet renamed is still one that can be, back on the page. */
  was?: string
  /** The name this one was just split out of: its page shows again if the split is undone. */
  from?: string
}

/** What a name's page needs of the job: its documents, and the two ways out of the page. */
export interface TermJob {
  read: () => Promise<TermRenameInput[]>
  /** The open document as it stands. */
  openDocument: StudioDocument
  onGoTo: (place: TermPlace) => void
  /** What the page lends its parts, to go to any place; absent, what a rename leaves is not listed. */
  acts?: TypeActs
  /** Go to the Pronunciation list of this document. */
  onOpenPronunciation: (documentId: string) => void
}

/** A word unchanged this long is written. */
const WORD_WRITTEN_MS = 300

export interface TermPlacesReading {
  /** The places by section; null until the job has been read. */
  groups: TermPlaceGroup[] | null
  places: number
  documents: number
  /** The document whose Pronunciation list has this name, if one has. */
  pronunciationIn: string | undefined
  /** The forms the job writes the name in, its own word's first, when there is more than one and
   *  no rename of it is waiting (ADR 0257 VD-4). */
  forms: JobForm[] | null
  /** What changes one of those forms to the name's word, and no other. */
  changeOf: (form: string) => ChangeEveryDocument
}

/**
 * Every place the job writes this name. `was` is the word as the documents still spell it
 * (`TermsView.tsx`), so a word changed here and not yet renamed there keeps the places the rename
 * would change. `renamed` is the last rename's outcome: the job is read again after each.
 */
export function useTermPlaces(job: TermJob | undefined, entries: readonly LexiconEntry[], entry: LexiconEntry, was: string, renamed: unknown): TermPlacesReading {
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
  // An Arabic name's forms wait for the word list, which says what is a letter joined to a name
  // and what is another word; where it does not come they are counted without it.
  const arabic = ARABIC_SCRIPT.test(word)
  const [stems, setStems] = useState<ArabicStemLexicon | 'none' | null>(null)
  useEffect(() => {
    if (arabic) void loadArabicStemLexicon().then(setStems, () => setStems('none'))
  }, [arabic])
  const known = useMemo(
    () => (arabic && stems === null ? null : { stems: stems === 'none' || stems === null ? undefined : stems, otherNames: namesBeside(entries, entry.id) }),
    [arabic, stems, entries, entry.id],
  )
  const spellings = useMemo(() => spellingsByScript({ word, aliases })[0] ?? [], [word, aliases])
  const forms = useMemo(() => {
    if (!documents || !known || was !== word.trim()) return null
    const found = formsInDocuments(documents, spellings, known)
    return found.filter((form) => form.places > 0).length > 1 ? found : null
  }, [documents, known, spellings, was, word])

  const groups = useMemo(
    () => documents && termPlaces(documents, [was, word, ...(aliases ?? []), ...(forms ?? []).map((form) => form.text)]),
    [documents, was, word, aliases, forms],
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
    forms,
    changeOf: (form) => (rows) => changeFormInDocuments(rows.filter(({ document }) => !isFinal(document)), spellings, form, word.trim(), known ?? {}),
  }
}

/** Brings the place last gone to back into view, as its page shows again; never as it is pressed. */
export function usePlaceReturnedTo(open: OpenTerm | null | undefined): (key: string) => ((element: HTMLElement | null) => void) | undefined {
  const [returnedTo] = useState(open?.place)
  return (key) => (key === returnedTo ? bringIntoView : undefined)
}

function bringIntoView(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: 'center' })
}
