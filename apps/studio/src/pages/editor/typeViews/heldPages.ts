/**
 * A PROJECT'S PAGES OF ONE KIND, READ WHOLE (ADR 0238, ADR 0258): a podcast's episodes, a Campaign's
 * posts, for the view that shows them all, the Inspector beside it and a phone's rows.
 *
 * The open page is read as it is, unsaved words and all; the others are read from where they are
 * kept, and again only when one was saved since or somebody else in the project changed it. A change to one that is not open shows at once and
 * is saved behind it, one after another, so a number typed fast loses no digit; one that could not
 * be saved goes back to what is kept, and says so.
 *
 * What is held is held for as long as the studio is open, by the page's own id.
 */
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { pageOrder, projectIdOf, type DocumentSummary, type StudioDocument } from '@katib/core'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

/** The pages that are not open, by id, each as it was when `at` was its last save. */
const kept = new Map<string, { at: string; doc: StudioDocument | null }>()
/** What is being read, and how many changes are on their way to each. */
const reading = new Map<string, { at: string }>()
const saving = new Map<string, number>()

let turn = 0
const listeners = new Set<() => void>()
/** Draw what reads these pages again. */
export const changed = () => {
  turn += 1
  for (const tell of listeners) tell()
}
const listen = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

/** Which drawing of them this is: whatever reads them is drawn again with each. */
export const useChanged = () => useSyncExternalStore(listen, () => turn)

/** The pages `wanted` answers yes to, by their Format or their row, as the tree has them (`pageOrder`). `wanted` is a function
 *  that stays the same from one drawing to the next. */
export function useHeldPages(wanted: (formatId: string, row: DocumentSummary) => boolean) {
  const { documents, activeDocument, activeProject, readDocument, changeDocument, showNotice } = useStudio()
  const now = useChanged()
  const projectId = activeProject?.id ?? null
  const openId = activeDocument?.id

  const rows = useMemo(() => {
    const order = pageOrder(activeProject)
    const place = (id: string) => order.indexOf(id) >>> 0
    return documents.filter((doc) => projectIdOf(doc) === projectId && wanted(doc.formatId, doc)).sort((a, b) => place(a.id) - place(b.id))
  }, [documents, activeProject, projectId, wanted])

  const stale = rows.filter((row) => row.id !== openId && !saving.has(row.id) && kept.get(row.id)?.at !== row.updatedAt)
  const staleKey = stale.map((row) => `${row.id} ${row.updatedAt}`).join()
  useEffect(() => {
    const fresh = stale.filter((row) => reading.get(row.id)?.at !== row.updatedAt)
    if (fresh.length === 0) return
    void Promise.all(
      fresh.map(async (row) => {
        const mine = { at: row.updatedAt }
        reading.set(row.id, mine)
        const doc = await readDocument(row.id).catch(() => undefined)
        // One that would not load keeps its row, with what the list of documents knows of it.
        // One somebody else changed as it was read is read again.
        const whole = reading.get(row.id) === mine
        if (!saving.has(row.id)) kept.set(row.id, { at: whole ? row.updatedAt : '', doc: doc ?? null })
        if (whole) reading.delete(row.id)
      }),
    ).then(changed)
    // The rows, as they were last saved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staleKey, now])

  // A change of somebody else's to a page that is not open here. When it was last saved is told to
  // the others once a minute at the most, and does not say it.
  const { live } = useStudioStorage()
  useEffect(
    () =>
      live.subscribe((change) => {
        if (change.kind !== 'document') return
        reading.delete(change.documentId)
        const held = kept.get(change.documentId)
        if (!held) return
        kept.set(change.documentId, { ...held, at: '' })
        changed()
      }),
    [live],
  )

  // Typing on a page of another kind changes none of these.
  const open = rows.some(({ id }) => id === openId) ? activeDocument : null
  const pages = useMemo(
    () => rows.map((row): StudioDocument => (row.id === open?.id ? open : (kept.get(row.id)?.doc ?? ({ ...row, sections: [] } as unknown as StudioDocument)))),
    // `now` says a page that is not open was read or changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, open, now],
  )

  /** Change one page, open or not. `key` joins one field's typing into one step of Undo. */
  const change = (id: string, edit: (doc: StudioDocument) => StudioDocument, key?: string) => {
    if (id === openId) return void changeDocument(id, edit, key && `${key}:${id}`)
    const held = kept.get(id)
    const next = held?.doc && edit(held.doc)
    if (!held || !next || next === held.doc) return
    kept.set(id, { ...held, doc: next })
    saving.set(id, (saving.get(id) ?? 0) + 1)
    changed()
    void changeDocument(id, edit).then((done) => {
      const left = (saving.get(id) ?? 1) - 1
      if (left > 0) saving.set(id, left)
      else saving.delete(id)
      if (!done) {
        kept.delete(id)
        showNotice(errorNotice('Sorry, that could not be changed.'))
      }
      changed()
    })
  }

  return {
    projectId,
    openId,
    pages,
    /** Every page has been read. */
    ready: rows.every((row) => row.id === openId || kept.has(row.id)),
    change,
  }
}
