/** The Notebook's notes for a list of them, the last written in first, and what went out from it, the last
 *  out first, with the one on the page as it reads now (ADR 0262). Each list is the same one until a row
 *  of it changes, so typing redraws none. */
import { useEffect, useMemo, useState } from 'react'
import { isHomeProject, NOTE_FORMAT_ID, type DocumentSummary } from '@katib/core'
import { fetchTypeData, findFormat } from '@katib/packs'
import { notesOf } from '@/features/session/notes'
import { useStudio } from '@/features/session/StudioProvider'

export interface NoteRow {
  id: string
  title: string
  updatedAt: string
  /** What it is, where it is not a note. */
  kind: string | null
  publishedAt?: string
  /** The day and the hour the writer gave it. */
  day?: string
  hour?: string
}

/** The kinds' names are with the data of the platforms, which a Notebook of notes alone never fetches. */
function useKinds(documents: readonly DocumentSummary[]): number {
  const [arrived, setArrived] = useState(0)
  const missing = [...new Set(documents.map(({ formatId }) => formatId))].filter((id) => !findFormat(id)).join()
  useEffect(() => {
    if (missing) void fetchTypeData(missing.split(','))?.then(() => setArrived((now) => now + 1), () => {})
  }, [missing])
  return arrived
}

export function useNotes(): { notes: readonly NoteRow[]; published: readonly NoteRow[]; openId: string | null } {
  const { documents, projects, activeDocument, activeProject } = useStudio()
  const open = activeDocument && activeProject && isHomeProject(activeProject) ? activeDocument : null
  const openId = open?.id ?? null
  const title = open?.title ?? ''
  const formatId = open?.formatId ?? NOTE_FORMAT_ID
  const { publishedAt, day, hour } = open ?? {}
  const kinds = useKinds(documents)
  const lists = useMemo(() => {
    const now = documents.map((one) => (one.id === openId && (one.formatId !== formatId || one.publishedAt !== publishedAt || one.day !== day || one.hour !== hour) ? { ...one, formatId, publishedAt, day, hour } : one))
    const rows = (out: boolean) =>
      notesOf(now, projects, out).map(({ id, title, updatedAt, formatId, publishedAt, day, hour }): NoteRow => ({ id, title, updatedAt, kind: formatId === NOTE_FORMAT_ID ? null : (findFormat(formatId)?.label ?? null), ...(publishedAt && { publishedAt }), ...(day && { day }), ...(hour && { hour }) }))
    return { notes: rows(false), published: rows(true) }
    // `kinds`: a name that was not here is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documents, projects, openId, formatId, publishedAt, day, hour, kinds])
  const [notes, published] = useMemo(() => {
    const asItReads = (rows: readonly NoteRow[]) => {
      const at = rows.findIndex(({ id }) => id === openId)
      return at < 0 || rows[at]!.title === title ? rows : rows.with(at, { ...rows[at]!, title })
    }
    const isKept = [lists.notes, lists.published].some((rows) => rows.some(({ id }) => id === openId))
    // A note not typed in is in no store, and stands first while it is open.
    if (openId !== null && !isKept) return [[{ id: openId, title, updatedAt: new Date().toISOString(), kind: null }, ...lists.notes], lists.published]
    return [asItReads(lists.notes), asItReads(lists.published)]
  }, [lists, openId, title])
  return { notes, published, openId }
}
