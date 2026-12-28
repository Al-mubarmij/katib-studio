/**
 * THE SEARCH OVER ALL THE WRITER'S WORK, for each screen that has its field: the Library, and the
 * Notebook's list on a phone and at the desk (ADR 0262). Every document on this device, and of the
 * projects on the account the copies this device holds.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { searchDocuments, type SearchHit } from '@katib/core'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

/** Wait for a pause in typing before hitting the search index. */
const SEARCH_DEBOUNCE_MS = 250
/** Below this, there isn't enough of a query to search on — show the normal library. */
const SEARCH_MIN_CHARS = 2

const NONE: readonly SearchHit[] = []

export interface WritingSearch {
  /** The field's words, and the words searched for. */
  input: string
  setInput: (input: string) => void
  query: string
  active: boolean
  hits: readonly SearchHit[]
  /** Why the search found nothing, said in the results' status line (ADR 0237 C-4), or null. */
  failure: string | null
  searching: boolean
  /** The project on the account a document found in a copy belongs to. */
  sharedIdOf: (documentId: string) => string | undefined
}

export function useWritingSearch(): WritingSearch {
  const { searchLibrary } = useStudio()
  const storage = useStudioStorage()
  const { status } = useAccountContext()
  const personId = status.kind === 'signed-in' ? status.person.id : null
  const [input, setInput] = useState('')
  const [results, setResults] = useState<SearchHit[] | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  // Tags each search dispatch so a slow, stale response can never clobber a
  // faster, newer one that already landed.
  const latestSearchId = useRef(0)
  const query = input.trim()
  const active = query.length >= SEARCH_MIN_CHARS

  // The shared projects' documents, as this device's copies hold them (S-12): a hit in one of them
  // opens through the server, at that document (S-6b). Read with each search, for the person
  // signed in; `searchedShared` maps each such document to its project on the server.
  const searchPerson = useRef(personId)
  searchPerson.current = personId
  const searchedShared = useRef(new Map<string, string>())
  // The results are a live query too (`storeChanges.ts`): while they show, a document written
  // here or in another tab, or a copy of a project on the account, searches again, quietly.
  const [writingChanged, setWritingChanged] = useState(0)
  useEffect(() => {
    if (!active) return
    return storage.changes.watch((change) => {
      if (change.store === 'documents' || change.store === 'sharedCopies') setWritingChanged((count) => count + 1)
    })
  }, [active, storage])
  const searchedFor = useRef('')
  useEffect(() => {
    if (query.length < SEARCH_MIN_CHARS) {
      searchedFor.current = ''
      setSearching(false)
      setResults(null)
      setFailure(null)
      return
    }

    // A new query says it is searching; the same one searched again keeps its results meanwhile.
    if (searchedFor.current !== query) setSearching(true)
    searchedFor.current = query
    const timerId = window.setTimeout(() => {
      const searchId = ++latestSearchId.current
      const person = searchPerson.current
      void Promise.all([
        searchLibrary(query),
        person === null ? Promise.resolve([]) : storage.live.copiedDocuments(person).catch(() => []),
      ]).then(([{ hits, failure: why }, copied]) => {
        if (searchId !== latestSearchId.current) return // a newer query already superseded this one
        setFailure(why)
        const found = new Set(hits.map((hit) => hit.docId))
        const shared = copied.filter(({ document }) => !found.has(document.id))
        searchedShared.current = new Map(shared.map(({ sharedId, document }) => [document.id, sharedId]))
        setResults([...hits, ...searchDocuments(shared.map(({ document }) => document), query)])
        setSearching(false)
      })
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timerId)
  }, [query, searchLibrary, storage, writingChanged])

  const sharedIdOf = useCallback((documentId: string) => searchedShared.current.get(documentId), [])
  return { input, setInput, query, active, hits: results ?? NONE, failure, searching, sharedIdOf }
}
