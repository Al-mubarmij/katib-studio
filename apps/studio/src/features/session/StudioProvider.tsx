/**
 * StudioProvider — the state hub for the walking skeleton (ADR 0005). Every screen
 * plugs into `useStudio()`; the storage backend is injected as a `DocumentRepository`
 * (ADR 0011), so the UI never knows or cares whether it is localStorage or IndexedDB.
 *
 * Model of work (ADR 0003 non-modal, DEV-D-025 explicit save):
 *  - Editing mutates the active document IN MEMORY and marks it `dirty`.
 *  - Reversible moves (reorder) happen immediately, no Accept/Reject ceremony.
 *  - A durable checkpoint happens only on explicit `save()`.
 *  - Between saves, a debounced crash-backup to localStorage means nothing is lost.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  addMaterial as addMaterialPure,
  blankMaterial,
  blankSection,
  createDocument,
  documentRuntimeMinutes,
  documentWordCount,
  duplicateDocument as duplicateDocumentPure,
  insertSectionAt,
  KtbFormatError,
  makeVersion,
  migrateLegacyNotes,
  removeMaterial as removeMaterialPure,
  removeSection as removeSectionPure,
  reorderSections as reorderSectionsPure,
  searchDocuments,
  updateMaterial as updateMaterialPure,
  updateSection,
  type DocStatus,
  type DocumentRepository,
  type DocumentSummary,
  type DocumentVersion,
  type Format,
  type SearchHit,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { formatFor } from '@katib/packs'
import { clearBackup, readBackup, writeBackup } from '@/shared/persistence/crashBackup'
import {
  exportLibraryToKtb,
  importKtbIntoLibrary,
  KATIB_APP_VERSION,
  pickAndReadKtb,
  saveKtb,
  suggestedKtbFileName,
} from '@/shared/persistence/ktbArchive'
import {
  appendVersion,
  clearVersions,
  getVersion,
  listVersions,
  updateVersionLabel,
} from '@/shared/persistence/versionsStore'
import {
  appendCut,
  clearCuts,
  listCuts,
  makeCut,
  removeCut,
  type Cut,
} from '@/shared/persistence/cutsStore'
import { errorNotice, infoNotice, type Notice } from './notice'

export type { Notice } from './notice'

const DEFAULT_WPM = 240

/**
 * How long a deleted document stays reversible. Nothing is destroyed inside this
 * window: the document just disappears from the library, and Undo brings it back
 * untouched. Only when it closes are the document, its versions and its cuts removed.
 */
const DELETE_UNDO_MS = 8000

export type StudioView = 'library' | 'editor'

export interface CrashRestore {
  available: boolean
  backedUpAt: string | null
  onRestore: () => void
  onDismiss: () => void
}

export interface StudioValue {
  // Library
  documents: DocumentSummary[]
  loadingLibrary: boolean
  refreshLibrary: () => Promise<void>
  createDocument: (formatId: string) => Promise<void>
  openDocument: (id: string) => Promise<void>
  /**
   * Delete a document the safe way — the ONE delete the whole app should call.
   * It hides the document straight away and offers Undo for a few seconds; only
   * after that does anything actually get removed.
   */
  requestDeleteDocument: (id: string) => void
  /**
   * Delete right now, with no undo window. The blunt version behind
   * `requestDeleteDocument`; prefer that one everywhere in the UI.
   */
  deleteDocument: (id: string) => Promise<void>
  renameDocument: (id: string, title: string) => Promise<void>
  /** Make a copy ("Duplicate") of a document, then open the fresh copy. */
  duplicateDocument: (id: string) => Promise<void>
  /** Search every document's text ("have I written this before?"). */
  searchLibrary: (query: string) => Promise<SearchHit[]>
  /** Save the whole library to a portable `.ktb` project file (backup / transfer). */
  exportProject: () => Promise<void>
  /** Add the documents from a picked `.ktb` file into the library (always additive). */
  importProject: () => Promise<void>

  // A one-line, non-blocking status message (e.g. an import result, or a failure the
  // writer must see). Null when clear. See `notice.ts` for what each field means.
  notice: Notice | null
  dismissNotice: () => void

  // Navigation (non-modal: this is which screen is shown, not a capability gate)
  view: StudioView
  closeDocument: () => void

  // Active document
  activeDocument: StudioDocument | null
  activeFormat: Format | null

  // Editing (in memory; dirty until saved)
  editSection: (sectionId: string, patch: { title?: string; body?: string; threads?: string[] }) => void
  /** Set a section's threads (the named lanes it belongs to) — tagging from the manuscript. */
  setSectionThreads: (sectionId: string, threads: string[]) => void
  reorderSections: (fromId: string, toId: string) => void
  /** Add a blank section after `afterId` (or at the end). */
  addSection: (afterId?: string) => void
  /** Remove a section by id. */
  removeSection: (id: string) => void
  /** Re-insert a removed section at an index (for undo). */
  restoreSection: (section: Section, atIndex: number) => void
  setStatus: (status: DocStatus) => void
  renameActive: (title: string) => void
  /** Add a blank research material (a linked sibling of the draft, not the manuscript). */
  addMaterial: () => void
  /** Patch a material's title/source/body. */
  editMaterial: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  /** Remove a material by id. */
  removeMaterial: (id: string) => void

  // Save
  dirty: boolean
  saving: boolean
  save: () => Promise<void>
  lastSavedAt: string | null

  // Version history (a snapshot recorded on each explicit save)
  /** Restorable snapshots for a document, newest first. */
  versions: (docId: string) => DocumentVersion[]
  /** Load a past version's snapshot as the working doc (dirty until saved). */
  restoreVersion: (versionId: string) => void
  /** Snapshot the current state as a NAMED milestone ("Lock draft") — no save needed. */
  lockDraft: (label: string) => void
  /** Rename a stored version's label (naming a milestone). */
  renameVersion: (versionId: string, label: string) => void

  // Cuts tray (removed sections, kept so nothing is lost — the PERSISTENT layer
  // beyond the 6-second undo toast; the two coexist). Browse/search/restore from
  // the Properties panel.
  /** Removed sections for a document, newest first. */
  cuts: (docId: string) => Cut[]
  /** Re-insert a cut section at the end of the active doc, then drop it from the tray. */
  restoreCut: (cutId: string) => void

  // Crash recovery
  crashRestore: CrashRestore

  // Derived readouts (honest proxies — ADR 0004)
  wordCount: number
  runtimeMinutes: number
}

const StudioContext = createContext<StudioValue | null>(null)

const nowIso = () => new Date().toISOString()

export function StudioProvider({
  repository,
  children,
}: {
  repository: DocumentRepository
  children: ReactNode
}) {
  const [documents, setDocuments] = useState<DocumentSummary[]>([])
  const [loadingLibrary, setLoadingLibrary] = useState(true)
  const [activeDocument, setActiveDocument] = useState<StudioDocument | null>(null)
  const [view, setView] = useState<StudioView>('library')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [backup, setBackup] = useState<{ backedUpAt: string } | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  // Documents inside their undo window: still on disk, but hidden from the library
  // as if already gone. Undo just takes an id back out of this set.
  const [pendingDeleteIds, setPendingDeleteIds] = useState<ReadonlySet<string>>(new Set())

  // A ref to the latest active doc, so save()/delete() can read it without being
  // re-created on every keystroke (which would re-bind every editor handler).
  const activeDocRef = useRef<StudioDocument | null>(null)
  useEffect(() => {
    activeDocRef.current = activeDocument
  }, [activeDocument])

  // The same trick for the library list, so the delete flow can read a document's
  // title without being re-created every time the list changes.
  const documentsRef = useRef<DocumentSummary[]>([])
  useEffect(() => {
    documentsRef.current = documents
  }, [documents])

  // One countdown per pending delete, keyed by document id — so deleting three
  // documents in a row gives each its own undo window instead of one shared timer.
  const deleteTimers = useRef<Map<string, number>>(new Map())
  // Late-bound handles to `deleteDocument`/`save`, so a timer that fires minutes later
  // (and a Retry button) always run the CURRENT version, and so `save` can be offered
  // as its own retry action without referring to itself before it exists.
  const deleteDocumentRef = useRef<(id: string) => Promise<void>>(() => Promise.resolve())
  const saveRef = useRef<() => Promise<void>>(() => Promise.resolve())
  // The last "could not be saved" notice, kept so a later successful save can take it
  // back down — and only it, never a newer message that has since replaced it.
  const saveErrorRef = useRef<Notice | null>(null)

  // Mirror `dirty` into a ref so close/unload handlers can read it without being
  // re-created, and a monotonic edit counter so save() can tell whether the user
  // typed DURING an in-flight save (and therefore must not be marked clean).
  const dirtyRef = useRef(false)
  useEffect(() => {
    dirtyRef.current = dirty
  }, [dirty])
  const editSeqRef = useRef(0)

  // The version this document is currently sitting on — the parent for the NEXT saved
  // snapshot. It starts null (a fresh save is a root), advances to each new save, and
  // is reset to a past version when one is restored — so saving after a restore
  // BRANCHES from that node instead of continuing the old line (the version graph).
  const currentVersionIdRef = useRef<string | null>(null)
  // A plain counter bumped when the versions store changes WITHOUT a document-state
  // change (Lock draft, rename). Feeding it into the context value forces the Versions
  // tab to re-read the store; ordinary saves already re-render via document state.
  const [versionsRev, setVersionsRev] = useState(0)
  const bumpVersions = useCallback(() => setVersionsRev((n) => n + 1), [])

  // The same idea for the Cuts tray: bumped when the cuts store changes, so the Cuts
  // tab re-reads it. (Removals/restores also change document state, but bumping keeps
  // the tab correct even for a store-only change.)
  const [cutsRev, setCutsRev] = useState(0)
  const bumpCuts = useCallback(() => setCutsRev((n) => n + 1), [])

  // Warn before a tab close while there are unsaved edits, and flush a crash-backup
  // so even a hard close is recoverable ("nothing is lost" — Charter).
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return
      const doc = activeDocRef.current
      if (doc) writeBackup(doc, doc.updatedAt)
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  // Every async action below follows the same two rules, because a storage call CAN
  // fail (a full disk, a blocked or evicted database) and the writer must never be
  // left with a spinner that never stops or a button that silently does nothing:
  //  1. the loading flag is settled in `finally`, so it always comes back down;
  //  2. the failure becomes a visible notice, never an unhandled rejection.
  // None of them reject, so callers can safely `void` them.
  const refreshLibrary = useCallback(async () => {
    setLoadingLibrary(true)
    try {
      const list = await repository.list()
      setDocuments(list)
    } catch {
      setNotice(errorNotice('Sorry, your documents could not be loaded.'))
    } finally {
      setLoadingLibrary(false)
    }
  }, [repository])

  useEffect(() => {
    void refreshLibrary()
  }, [refreshLibrary])

  // Debounced crash-backup: whenever the active doc changes while dirty, back it up.
  // Cleanup cancels a pending write when dirty flips false (e.g. after save).
  useEffect(() => {
    if (!activeDocument || !dirty) return
    const doc = activeDocument
    const timer = setTimeout(() => writeBackup(doc, doc.updatedAt), 400)
    return () => clearTimeout(timer)
  }, [activeDocument, dirty])

  const createDocumentAction = useCallback(
    async (formatId: string) => {
      try {
        const doc = createDocument(formatFor(formatId), { now: nowIso() })
        await repository.save(doc)
        currentVersionIdRef.current = null // a fresh document: its first save is a root
        setActiveDocument(doc)
        setLastSavedAt(doc.updatedAt)
        setDirty(false)
        setBackup(null)
        setView('editor')
      } catch {
        // Nothing was opened, so say so rather than leaving a dead "New" tile.
        setNotice(errorNotice('Sorry, a new document could not be created.'))
        return
      }
      await refreshLibrary()
    },
    [repository, refreshLibrary],
  )

  const openDocument = useCallback(
    async (id: string) => {
      let loaded: StudioDocument | undefined
      try {
        loaded = await repository.get(id)
      } catch {
        setNotice(errorNotice('Sorry, that document could not be opened.'))
        return
      }
      if (!loaded) {
        // A click that does nothing is worse than bad news: say what happened, and
        // re-read the library so the card for the missing document goes away.
        setNotice(errorNotice("Couldn't open — it may have been deleted"))
        await refreshLibrary()
        return
      }
      // Fold any legacy freeform notes into the Materials model on open (lossless,
      // idempotent). This is a normalization, not an edit: it does NOT mark dirty and
      // leaves updatedAt untouched, so it only persists once the writer really edits.
      const doc = migrateLegacyNotes(loaded)
      // Never lose work: if a crash-backup is newer than the saved doc, offer restore.
      const found = readBackup(id)
      // Continue this document's own line: the next save chains from its newest version.
      currentVersionIdRef.current = listVersions(id)[0]?.id ?? null
      setActiveDocument(doc)
      setLastSavedAt(doc.updatedAt)
      setDirty(false)
      setBackup(found && found.backedUpAt > doc.updatedAt ? { backedUpAt: found.backedUpAt } : null)
      setView('editor')
    },
    [repository, refreshLibrary],
  )

  // Leave the editor and drop every piece of per-document state. Shared by an ordinary
  // close and by a delete, so a document can never be removed out from under an open
  // editor and leave it half-wired to something that no longer exists.
  const closeActive = useCallback(() => {
    currentVersionIdRef.current = null
    setActiveDocument(null)
    setView('library')
    setDirty(false)
    setBackup(null)
  }, [])

  const closeDocument = useCallback(() => {
    // Flush any unsaved edits to the crash-backup before leaving, so they can be
    // restored on reopen — the explicit-save model must still never lose work (S2).
    const doc = activeDocRef.current
    if (doc && dirtyRef.current) writeBackup(doc, doc.updatedAt)
    closeActive()
    void refreshLibrary()
  }, [closeActive, refreshLibrary])

  // The real removal — the document AND everything filed under it. Every delete route
  // ends here, so there is exactly one guarded path to destroying work.
  const deleteDocument = useCallback(
    async (id: string) => {
      try {
        await repository.delete(id)
        clearBackup(id)
        clearVersions(id)
        clearCuts(id)
        if (activeDocRef.current?.id === id) closeActive()
      } catch {
        setNotice(errorNotice('Sorry, that document could not be deleted.'))
      }
      await refreshLibrary()
    },
    [repository, refreshLibrary, closeActive],
  )
  useEffect(() => {
    deleteDocumentRef.current = deleteDocument
  }, [deleteDocument])

  // Bring a document back into the library list (undo, or after the real delete ran).
  const unhideDocument = useCallback((id: string) => {
    setPendingDeleteIds((cur) => {
      if (!cur.has(id)) return cur
      const next = new Set(cur)
      next.delete(id)
      return next
    })
  }, [])

  /**
   * The one reversible delete for the whole studio (Library card, File ▸ Delete, any
   * future caller). Nothing is destroyed for a few seconds: the document leaves the
   * library at once and an Undo sits in the notice slot. Undo puts it straight back;
   * silence lets the timer run and only then is anything actually removed.
   */
  const requestDeleteDocument = useCallback(
    (id: string) => {
      if (deleteTimers.current.has(id)) return // already counting down
      const active = activeDocRef.current
      const title =
        documentsRef.current.find((d) => d.id === id)?.title ??
        (active?.id === id ? active.title : 'Untitled')

      // A document on its way out cannot stay open in the editor.
      if (active?.id === id) closeActive()
      setPendingDeleteIds((cur) => new Set(cur).add(id))

      const undo = () => {
        const timerId = deleteTimers.current.get(id)
        if (timerId !== undefined) {
          window.clearTimeout(timerId)
          deleteTimers.current.delete(id)
        }
        unhideDocument(id)
        setNotice((cur) => (cur === pending ? null : cur))
      }

      // Sticky, because an offer to undo must not fade out from under the writer —
      // it is a task, not a passing status line.
      const pending: Notice = {
        kind: 'info',
        text: `Deleted "${title}"`,
        sticky: true,
        action: { label: 'Undo', run: undo },
      }
      setNotice(pending)

      const timerId = window.setTimeout(() => {
        deleteTimers.current.delete(id)
        // The window has closed: take the Undo away (unless a newer notice already
        // replaced it), then really remove the document, its versions and its cuts.
        setNotice((cur) => (cur === pending ? null : cur))
        void deleteDocumentRef.current(id).finally(() => unhideDocument(id))
      }, DELETE_UNDO_MS)
      deleteTimers.current.set(id, timerId)
    },
    [closeActive, unhideDocument],
  )

  // If the studio goes away while an undo window is still open, honour the intent now
  // rather than leaving a timer that will never fire (the old Library-local behaviour).
  useEffect(() => {
    const timers = deleteTimers.current
    return () => {
      for (const [id, timerId] of timers) {
        window.clearTimeout(timerId)
        void deleteDocumentRef.current(id)
      }
      timers.clear()
    }
  }, [])

  const renameDocument = useCallback(
    async (id: string, title: string) => {
      try {
        const active = activeDocRef.current
        if (active?.id === id) {
          const stamped = { ...active, title, updatedAt: nowIso() }
          setActiveDocument(stamped)
          await repository.save(stamped)
          setDirty(false)
          setLastSavedAt(stamped.updatedAt)
        } else {
          const doc = await repository.get(id)
          if (!doc) {
            setNotice(errorNotice("Couldn't rename — it may have been deleted"))
            await refreshLibrary()
            return
          }
          await repository.save({ ...doc, title, updatedAt: nowIso() })
        }
      } catch {
        setNotice(errorNotice('Sorry, that document could not be renamed.'))
      }
      await refreshLibrary()
    },
    [repository, refreshLibrary],
  )

  const duplicateDocument = useCallback(
    async (id: string) => {
      try {
        // Copy the last-saved document (like the file on disk — not the in-memory
        // dirty buffer). If it is gone, there is nothing to copy.
        const src = await repository.get(id)
        if (!src) {
          setNotice(errorNotice("Couldn't duplicate — it may have been deleted"))
          await refreshLibrary()
          return
        }
        const copy = duplicateDocumentPure(src, {
          now: nowIso(),
          id: crypto.randomUUID(),
          sectionId: () => crypto.randomUUID(),
        })
        await repository.save(copy)
        currentVersionIdRef.current = null // the copy is a fresh line of its own
        // Land the writer in the fresh copy, clean + saved (same end-state as New).
        setActiveDocument(copy)
        setLastSavedAt(copy.updatedAt)
        setDirty(false)
        setBackup(null)
        setView('editor')
      } catch {
        setNotice(errorNotice('Sorry, that document could not be duplicated.'))
        return
      }
      await refreshLibrary()
    },
    [repository, refreshLibrary],
  )

  // Search never rejects: it answers with an empty result and a visible notice instead.
  // That matters because the caller settles its own "searching…" flag on the resolve
  // path — a rejection here would leave the library spinning forever.
  const searchLibrary = useCallback(
    async (query: string): Promise<SearchHit[]> => {
      try {
        const summaries = await repository.list()
        const loaded = await Promise.all(summaries.map((s) => repository.get(s.id)))
        const docs = loaded.filter((d): d is StudioDocument => d !== undefined)
        return searchDocuments(docs, query)
      } catch {
        setNotice(errorNotice('Sorry, your documents could not be searched.'))
        return []
      }
    },
    [repository],
  )

  const dismissNotice = useCallback(() => setNotice(null), [])

  // Export: assemble the whole library into a `.ktb` bundle and let the browser save
  // it (native Save dialog where available, plain download otherwise). Serializes from
  // the live store — the file is a backup, never the editing surface (ADR 0012).
  const exportProject = useCallback(async () => {
    try {
      const bundle = await exportLibraryToKtb(repository, {
        now: nowIso(),
        appVersion: KATIB_APP_VERSION,
      })
      // A cancelled Save dialog is already a quiet no-op inside saveKtb, so anything
      // that reaches this catch is a real failure worth telling the writer about.
      await saveKtb(bundle, suggestedKtbFileName(bundle.project.title))
    } catch {
      setNotice(errorNotice('Sorry, your project could not be exported.'))
    }
  }, [repository])

  // Import: pick a `.ktb` file and ADD its documents to the library. Always additive —
  // the service mints fresh ids, so it can never overwrite or delete existing work. A
  // bad file surfaces as a calm one-line notice, never a thrown error into the UI.
  const importProject = useCallback(async () => {
    try {
      const text = await pickAndReadKtb()
      if (text === null) return // the user cancelled the picker
      const { imported } = await importKtbIntoLibrary(text, repository)
      await refreshLibrary()
      setNotice(
        infoNotice(
          imported > 0
            ? `Imported ${imported} document${imported === 1 ? '' : 's'}.`
            : 'That file had no documents to import.',
        ),
      )
    } catch (err) {
      setNotice(
        errorNotice(
          err instanceof KtbFormatError ? err.message : 'Sorry, that file could not be imported.',
        ),
      )
    }
  }, [repository, refreshLibrary])

  const editSection = useCallback(
    (sectionId: string, patch: { title?: string; body?: string; threads?: string[] }) => {
      editSeqRef.current += 1
      setActiveDocument((cur) => {
        if (!cur) return cur
        const next = updateSection(cur, sectionId, patch)
        if (next === cur) return cur
        return { ...next, updatedAt: nowIso() }
      })
      setDirty(true)
    },
    [],
  )

  // Tagging from the manuscript: replace a section's set of named threads. Marks dirty
  // and stamps updatedAt like every other section edit (reuses the pure updateSection).
  const setSectionThreads = useCallback((sectionId: string, threads: string[]) => {
    editSeqRef.current += 1
    setActiveDocument((cur) => {
      if (!cur) return cur
      const next = updateSection(cur, sectionId, { threads })
      if (next === cur) return cur
      return { ...next, updatedAt: nowIso() }
    })
    setDirty(true)
  }, [])

  const reorderSections = useCallback((fromId: string, toId: string) => {
    editSeqRef.current += 1
    setActiveDocument((cur) => {
      if (!cur) return cur
      const next = reorderSectionsPure(cur, fromId, toId)
      if (next === cur) return cur
      return { ...next, updatedAt: nowIso() }
    })
    setDirty(true)
  }, [])

  const addSection = useCallback((afterId?: string) => {
    editSeqRef.current += 1
    setActiveDocument((cur) => {
      if (!cur) return cur
      const at = afterId ? cur.sections.findIndex((s) => s.id === afterId) + 1 : cur.sections.length
      return { ...insertSectionAt(cur, blankSection(), at), updatedAt: nowIso() }
    })
    setDirty(true)
  }, [])

  const removeSection = useCallback(
    (id: string) => {
      editSeqRef.current += 1
      // Capture the whole section BEFORE it leaves the document and keep it in the Cuts
      // tray — a removed section is never truly deleted (Charter "nothing is lost"). Read
      // it from the ref (not inside the updater), so this side effect runs exactly once.
      const doc = activeDocRef.current
      const removed = doc?.sections.find((s) => s.id === id)
      if (doc && removed) {
        appendCut(makeCut(doc.id, removed, nowIso()))
        bumpCuts()
      }
      setActiveDocument((cur) => {
        if (!cur) return cur
        const next = removeSectionPure(cur, id)
        if (next === cur) return cur
        return { ...next, updatedAt: nowIso() }
      })
      setDirty(true)
    },
    [bumpCuts],
  )

  const restoreSection = useCallback(
    (section: Section, atIndex: number) => {
      editSeqRef.current += 1
      setActiveDocument((cur) =>
        cur ? { ...insertSectionAt(cur, section, atIndex), updatedAt: nowIso() } : cur,
      )
      // This is the 6-second undo bringing the section straight back, so drop the Cut we
      // just recorded for it — otherwise the tray would still offer to restore a section
      // that is already back in place (the toast and the tray must not duplicate it).
      const docId = activeDocRef.current?.id
      if (docId) {
        let dropped = false
        for (const c of listCuts(docId)) {
          if (c.section.id === section.id) {
            removeCut(c.id)
            dropped = true
          }
        }
        if (dropped) bumpCuts()
      }
      setDirty(true)
    },
    [bumpCuts],
  )

  const setStatus = useCallback((status: DocStatus) => {
    editSeqRef.current += 1
    setActiveDocument((cur) => (cur ? { ...cur, status, updatedAt: nowIso() } : cur))
    setDirty(true)
  }, [])

  const renameActive = useCallback((title: string) => {
    editSeqRef.current += 1
    setActiveDocument((cur) => (cur ? { ...cur, title, updatedAt: nowIso() } : cur))
    setDirty(true)
  }, [])

  const addMaterial = useCallback(() => {
    editSeqRef.current += 1
    setActiveDocument((cur) =>
      cur ? { ...addMaterialPure(cur, blankMaterial()), updatedAt: nowIso() } : cur,
    )
    setDirty(true)
  }, [])

  const editMaterial = useCallback(
    (id: string, patch: { title?: string; source?: string; body?: string }) => {
      editSeqRef.current += 1
      setActiveDocument((cur) => {
        if (!cur) return cur
        const next = updateMaterialPure(cur, id, patch)
        if (next === cur) return cur
        return { ...next, updatedAt: nowIso() }
      })
      setDirty(true)
    },
    [],
  )

  const removeMaterial = useCallback((id: string) => {
    editSeqRef.current += 1
    setActiveDocument((cur) => {
      if (!cur) return cur
      const next = removeMaterialPure(cur, id)
      if (next === cur) return cur
      return { ...next, updatedAt: nowIso() }
    })
    setDirty(true)
  }, [])

  const save = useCallback(async () => {
    const doc = activeDocRef.current
    if (!doc) return
    const seqAtStart = editSeqRef.current
    setSaving(true)
    try {
      const stamped = { ...doc, updatedAt: nowIso() }
      await repository.save(stamped)
      // Record a restorable version — but skip it if nothing changed since the last
      // one (so a stray ⌘S on a clean doc doesn't spam the history). The new snapshot
      // chains from the version we're currently on, then becomes the current one — so
      // a save after a restore branches from the restored node (the version graph).
      const latest = listVersions(stamped.id)[0]
      if (!latest || JSON.stringify(latest.snapshot) !== JSON.stringify(stamped)) {
        const version = makeVersion(
          stamped,
          stamped.updatedAt,
          undefined,
          currentVersionIdRef.current ?? undefined,
        )
        appendVersion(version)
        currentVersionIdRef.current = version.id
      }
      setLastSavedAt(stamped.updatedAt)
      // Reconcile (B1): if the user typed DURING the await, the in-memory doc moved on.
      // Keep those newer edits instead of clobbering them with the snapshot, and leave
      // the doc dirty + backed up so the next save captures them (Charter "nothing is lost").
      setActiveDocument((cur) => (cur === doc ? stamped : cur))
      if (editSeqRef.current === seqAtStart) {
        setDirty(false)
        clearBackup(stamped.id)
        setBackup(null)
      }
      // The save worked, so a "could not be saved" message from an earlier attempt is
      // now a lie — clear it (and only it: a newer notice must stay put).
      setNotice((cur) => (cur === saveErrorRef.current ? null : cur))
      saveErrorRef.current = null
    } catch {
      // A failed save is the one failure that must never be quiet or self-clearing:
      // the work stays dirty (and crash-backed-up), the message stays on screen, and
      // it carries the one useful next move. `saving` comes down in `finally`, so the
      // Save button can never be left dead for the rest of the session.
      const failed: Notice = {
        kind: 'error',
        text: 'Sorry, your changes could not be saved. Your work is still here.',
        sticky: true,
        action: { label: 'Retry', run: () => void saveRef.current() },
      }
      saveErrorRef.current = failed
      setNotice(failed)
    } finally {
      setSaving(false)
    }
    await refreshLibrary()
  }, [repository, refreshLibrary])
  useEffect(() => {
    saveRef.current = save
  }, [save])

  const onRestore = useCallback(() => {
    const id = activeDocRef.current?.id
    if (!id) return
    const found = readBackup(id)
    if (!found) {
      setBackup(null)
      return
    }
    setActiveDocument(found.doc)
    setDirty(true) // restored unsaved changes still need an explicit save
    setBackup(null)
  }, [])

  const onDismiss = useCallback(() => {
    const id = activeDocRef.current?.id
    if (id) clearBackup(id)
    setBackup(null)
  }, [])

  // `versionsRev` is a deliberate memo key, not used inside the reader: Lock draft and
  // rename write to the store WITHOUT changing document state, so they bump it to rebind
  // this reader (and thus the context value) and re-render the Versions tab. Ordinary
  // saves already re-render through document state.
  const versions = useCallback(
    (docId: string): DocumentVersion[] => listVersions(docId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- versionsRev is a memo-bust key
    [versionsRev],
  )

  const restoreVersion = useCallback((versionId: string) => {
    const v = getVersion(versionId)
    if (!v) return
    editSeqRef.current += 1
    setActiveDocument(v.snapshot)
    // Sit on the restored node so the next save BRANCHES from it, not from the newest
    // save — this is "branch from any past node".
    currentVersionIdRef.current = versionId
    setDirty(true) // restoring a past version is an edit; explicit save commits it
  }, [])

  // Lock draft — snapshot the current state as a NAMED milestone in the graph, without
  // changing dirty/save state. It chains from the current node and becomes current, so
  // the next save continues from the milestone.
  const lockDraft = useCallback(
    (label: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      const version = makeVersion(doc, nowIso(), label, currentVersionIdRef.current ?? undefined)
      appendVersion(version)
      currentVersionIdRef.current = version.id
      bumpVersions()
    },
    [bumpVersions],
  )

  // Rename a stored version's label (naming a milestone). A store-only change, so it
  // bumps the versions revision to re-render the tab.
  const renameVersion = useCallback(
    (versionId: string, label: string) => {
      updateVersionLabel(versionId, label)
      bumpVersions()
    },
    [bumpVersions],
  )

  // The Cuts tray reader. Like `versions`, it re-reads the store whenever `cutsRev`
  // changes (a record/restore/clear), so the Cuts tab always shows the current tray.
  const cuts = useCallback(
    (docId: string): Cut[] => listCuts(docId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cutsRev is a memo-bust key
    [cutsRev],
  )

  // Restore a cut: re-insert its section at the END of the active manuscript, then take
  // it out of the tray. Like every other move it lands in memory and stays dirty until
  // an explicit save (ADR 0003 / DEV-D-025).
  const restoreCut = useCallback(
    (cutId: string) => {
      const doc = activeDocRef.current
      if (!doc) return
      const cut = listCuts(doc.id).find((c) => c.id === cutId)
      if (!cut) return
      editSeqRef.current += 1
      setActiveDocument((cur) =>
        cur
          ? { ...insertSectionAt(cur, cut.section, cur.sections.length), updatedAt: nowIso() }
          : cur,
      )
      removeCut(cutId)
      bumpCuts()
      setDirty(true)
    },
    [bumpCuts],
  )

  // What the library actually shows: everything except the documents inside an undo
  // window. They are hidden, not gone — Undo simply stops filtering them out.
  const visibleDocuments = useMemo(
    () =>
      pendingDeleteIds.size === 0
        ? documents
        : documents.filter((d) => !pendingDeleteIds.has(d.id)),
    [documents, pendingDeleteIds],
  )

  const activeFormat = useMemo(
    () => (activeDocument ? formatFor(activeDocument.formatId) : null),
    [activeDocument],
  )
  const tempo = activeFormat?.tempoWpm ?? DEFAULT_WPM
  const wordCount = useMemo(
    () => (activeDocument ? documentWordCount(activeDocument) : 0),
    [activeDocument],
  )
  const runtimeMinutes = useMemo(
    () => (activeDocument ? documentRuntimeMinutes(activeDocument, tempo) : 0),
    [activeDocument, tempo],
  )

  const value = useMemo<StudioValue>(
    () => ({
      documents: visibleDocuments,
      loadingLibrary,
      refreshLibrary,
      createDocument: createDocumentAction,
      openDocument,
      requestDeleteDocument,
      deleteDocument,
      renameDocument,
      duplicateDocument,
      searchLibrary,
      exportProject,
      importProject,
      notice,
      dismissNotice,
      view,
      closeDocument,
      activeDocument,
      activeFormat,
      editSection,
      setSectionThreads,
      reorderSections,
      addSection,
      removeSection,
      restoreSection,
      setStatus,
      renameActive,
      addMaterial,
      editMaterial,
      removeMaterial,
      dirty,
      saving,
      save,
      lastSavedAt,
      versions,
      restoreVersion,
      lockDraft,
      renameVersion,
      cuts,
      restoreCut,
      crashRestore: {
        available: backup !== null,
        backedUpAt: backup?.backedUpAt ?? null,
        onRestore,
        onDismiss,
      },
      wordCount,
      runtimeMinutes,
    }),
    [
      visibleDocuments,
      loadingLibrary,
      refreshLibrary,
      createDocumentAction,
      openDocument,
      requestDeleteDocument,
      deleteDocument,
      renameDocument,
      duplicateDocument,
      searchLibrary,
      exportProject,
      importProject,
      notice,
      dismissNotice,
      view,
      closeDocument,
      activeDocument,
      activeFormat,
      editSection,
      setSectionThreads,
      reorderSections,
      addSection,
      removeSection,
      restoreSection,
      setStatus,
      renameActive,
      addMaterial,
      editMaterial,
      removeMaterial,
      dirty,
      saving,
      save,
      lastSavedAt,
      versions,
      restoreVersion,
      lockDraft,
      renameVersion,
      cuts,
      restoreCut,
      backup,
      onRestore,
      onDismiss,
      wordCount,
      runtimeMinutes,
    ],
  )

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export function useStudio(): StudioValue {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used within a StudioProvider')
  return ctx
}
