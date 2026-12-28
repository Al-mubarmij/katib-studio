/** The Notebook's notes for a list of them, the last written in first, with the one on the page as it
 *  reads now (ADR 0262). The list is the same one until a row of it changes, so typing redraws none. */
import { useMemo } from 'react'
import { isHomeProject, NOTE_FORMAT_ID } from '@katib/core'
import { formatFor } from '@katib/packs'
import { notesOf } from '@/features/session/notes'
import { useStudio } from '@/features/session/StudioProvider'

export interface NoteRow {
  id: string
  title: string
  updatedAt: string
  /** What it is, where it is not a note. */
  kind: string | null
}

export function useNotes(): { notes: readonly NoteRow[]; openId: string | null } {
  const { documents, projects, activeDocument, activeProject } = useStudio()
  const open = activeDocument && activeProject && isHomeProject(activeProject) ? activeDocument : null
  const openId = open?.id ?? null
  const title = open?.title ?? ''
  const kept = useMemo(
    () =>
      notesOf(documents, projects).map(({ id, title, updatedAt, formatId }): NoteRow => {
        const format = formatFor(formatId)
        return { id, title, updatedAt, kind: formatId === NOTE_FORMAT_ID ? null : format.label }
      }),
    [documents, projects],
  )
  const notes = useMemo(() => {
    if (openId === null) return kept
    const at = kept.findIndex(({ id }) => id === openId)
    // A note not typed in is in no store, and stands first while it is open.
    if (at < 0) return [{ id: openId, title, updatedAt: new Date().toISOString(), kind: null }, ...kept]
    return kept[at]!.title === title ? kept : kept.with(at, { ...kept[at]!, title })
  }, [kept, openId, title])
  return { notes, openId }
}

/** What a note with nothing in it is called, as Apple Notes calls one. */
export const NEW_NOTE = 'New note'
