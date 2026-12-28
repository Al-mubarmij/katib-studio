/**
 * WHAT IS LOOKED FOR IN ALL THE WRITING (ADR 0262 point 6): every line this device holds, the writer's
 * own and of the projects on the account, read once when the search opens and looked through in full with
 * each letter typed. The page that is open is left out: its own words are on it.
 *
 * THE WORDS stay typed for as long as the studio is open, so the search opens where it was left.
 *
 * A page written elsewhere meanwhile is read again by itself; a copy of a project on the account, with
 * the next letter typed.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { HOME_TYPE_ID, isHomeProject, NOTE_FORMAT_ID, projectIdOf, projectTypeIdOf, wholeOf, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { asksFor, findLines, linesOf, type OldLine } from '@katib/core/oldLines'
import { fetchTypeData, findFormat } from '@katib/packs'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { NOTE } from '../notes/noteWords'
import { dayAlone, outOn } from '../notes/noteDays'

interface Held {
  doc: StudioDocument
  lines: readonly OldLine[]
  /** The project on the account it is in a copy of. */
  sharedId?: string
}
interface Copy {
  name: string
  home: boolean
}
interface Writing {
  pages: ReadonlyMap<string, Held>
  copies: ReadonlyMap<string, Copy>
}

const outAt = (doc: StudioDocument): string | null => {
  if (doc.publishedAt) return doc.publishedAt
  const { stages } = findFormat(doc.formatId) ?? {}
  // Its own day, at the hour a day begins here.
  return stages && stageOf(doc, stages)?.out ? (doc.day ? `${doc.day}T00:00` : doc.updatedAt) : null
}
const written = ({ publishedAt, updatedAt }: StudioDocument) => publishedAt ?? updatedAt
const newestFirst = (pages: Iterable<Held>): Held[] => [...pages].sort((a, b) => written(b.doc).localeCompare(written(a.doc)))
const read = (doc: StudioDocument, sharedId?: string): Held => ({ doc, lines: linesOf(doc), ...(sharedId !== undefined && { sharedId }) })

let typed = ''

export interface FoundLine {
  line: OldLine
  /** Where it is from, and whether it is out and when. */
  facts: readonly string[]
  /** The project on the account to open it through. */
  sharedId?: string
}

export function useAllLines() {
  const storage = useStudioStorage()
  const { activeDocument, projects } = useStudio()
  const { status } = useAccountContext()
  const person = status.kind === 'signed-in' ? status.person.id : null
  const openId = activeDocument?.id
  const [words, setWords] = useState(typed)
  const [writing, setWriting] = useState<Writing | null>(null)
  const [failed, setFailed] = useState(false)
  const stale = useRef(true)
  const openRef = useRef(openId)

  const readAll = useCallback(async () => {
    stale.current = false
    try {
      const [own, copied, copies] = await Promise.all([
        wholeOf(storage.documents),
        person === null ? [] : storage.live.copiedDocuments(person).catch(() => []),
        person === null ? [] : storage.sharedCopies.list(person).catch(() => []),
      ])
      const pages = new Map([...copied.map(({ sharedId, document }) => [document.id, read(document, sharedId)] as const), ...own.map((doc) => [doc.id, read(doc)] as const)])
      // The names of the kinds are with the data of their types.
      await Promise.resolve(fetchTypeData([...new Set([...pages.values()].map(({ doc }) => doc.formatId))].filter((id) => !findFormat(id)))).catch(() => {})
      setWriting({ pages, copies: new Map(copies.flatMap(({ sharedId, listing }) => (listing ? [[sharedId, { name: listing.name, home: listing.type === HOME_TYPE_ID }] as const] : []))) })
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }, [storage, person])
  useEffect(() => void readAll(), [readAll])
  useEffect(
    () =>
      storage.changes.watch((change) => {
        if (change.store === 'sharedCopies') stale.current = true
        if (change.store !== 'documents' || change.id === openRef.current) return
        const { id } = change
        if (id === undefined) return void readAll()
        void storage.documents.get(id).then((doc) =>
          setWriting((now) => {
            if (!now) return now
            const pages = new Map(now.pages)
            if (doc) pages.set(id, read(doc))
            else pages.delete(id)
            return { ...now, pages }
          }),
        ).catch(() => {})
      }),
    [storage, readAll],
  )
  // The page left behind is read again: it may hold more than when the search opened.
  useEffect(() => {
    const was = openRef.current
    openRef.current = openId
    if (was !== undefined && was !== openId)
      void storage.documents.get(was).then((doc) => doc && setWriting((now) => now && { ...now, pages: new Map(now.pages).set(was, read(doc)) })).catch(() => {})
  }, [openId, storage])

  const type = (next: string) => {
    typed = next
    setWords(next)
    if (stale.current) void readAll()
  }

  const ordered = useMemo(() => (writing ? newestFirst(writing.pages.values()) : []), [writing])
  const found = useMemo((): FoundLine[] => {
    if (!writing || !asksFor(words)) return []
    const known = new Map(projects.map((project) => [project.id, project]))
    const now = new Date()
    const lines = findLines(ordered.flatMap(({ doc, lines }) => (doc.id === openId ? [] : lines)), words)
    // The same line in two versions of one thing is one line, and the one that is out says so.
    const each = new Map<string, OldLine>()
    for (const line of lines) {
      const had = each.get(line.folded)
      if (!had || (!outAt(writing.pages.get(had.docId)!.doc) && outAt(writing.pages.get(line.docId)!.doc))) each.set(line.folded, line)
    }
    return [...each.values()].map((line) => {
      const { doc, sharedId } = writing.pages.get(line.docId)!
      const project = known.get(projectIdOf(doc)) ?? projects.find((one) => sharedId !== undefined && one.sharedId === sharedId)
      const copy = sharedId === undefined ? undefined : writing.copies.get(sharedId)
      const inHome = project ? isHomeProject(project) || projectTypeIdOf(project) === HOME_TYPE_ID : (copy?.home ?? sharedId === undefined)
      const out = outAt(doc)
      const from = inHome ? [doc.formatId === NOTE_FORMAT_ID ? NOTE : (findFormat(doc.formatId)?.label ?? doc.title)] : [...new Set([project?.title ?? copy?.name ?? '', doc.title])].filter(Boolean)
      return { line, facts: [...from, ...(out ? [`published ${outOn(out, now)}`] : inHome ? [dayAlone(doc.updatedAt, now)] : [])], ...(sharedId !== undefined && !project && { sharedId }) }
    })
  }, [writing, ordered, words, openId, projects])
  return { words, type, asks: asksFor(words), ready: writing !== null, failed, found }
}
