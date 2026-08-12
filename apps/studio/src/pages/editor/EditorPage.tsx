import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DOC_STATUSES,
  exportDocument,
  formatTickerReadout,
  runChecks,
  type CheckFinding,
  type ExportFormat,
  type Section,
} from '@katib/core'
import { cn } from '@katib/ui'
import { downloadFile } from '@/shared/download'
import { useStudio } from '@/features/session/StudioProvider'
import { MenuBar } from './MenuBar'
import { EditorToolbar } from './EditorToolbar'
import { Binder } from './Binder'
import { Manuscript } from './Manuscript'
import { ChecksPanel } from './ChecksPanel'
import { VersionHistoryPanel } from './VersionHistoryPanel'
import './editor.css'

/** How long a removed section stays reversible before the removal simply stands. */
const UNDO_WINDOW_MS = 6000

/** A section that was just removed and is still recoverable via the undo toast. */
interface PendingRemoval {
  key: string
  section: Section
  atIndex: number
}

/**
 * The editor — the non-modal, one-continuous-page writing surface (ADR 0003), the
 * heart of the studio. A top toolbar, a left binder (a derived section list with
 * drag-to-reorder), and the manuscript as a centered reading column. Everything is
 * visible together; nothing gates a capability.
 */
export function EditorPage() {
  const {
    activeDocument,
    activeFormat,
    closeDocument,
    save,
    dirty,
    saving,
    editSection,
    reorderSections,
    addSection,
    removeSection,
    restoreSection,
    setStatus,
    renameActive,
    wordCount,
    runtimeMinutes,
    crashRestore,
    lastSavedAt,
    versions,
    restoreVersion,
  } = useStudio()

  // The manuscript scroll container + a live map of section-id → element, shared
  // by the binder (scroll-into-view) and the scroll-spy (highlight what's on screen).
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionEls = useRef(new Map<string, HTMLElement>())
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)

  // View ▸ Show binder toggles the left binder; the manuscript always stays visible.
  const [showBinder, setShowBinder] = useState(true)

  // File ▸ Version history opens the restore-a-past-save panel.
  const [showVersions, setShowVersions] = useState(false)

  // File ▸ Rename… drops the cursor into the title field that lives in the toolbar.
  const titleInputRef = useRef<HTMLInputElement>(null)
  const focusTitle = useCallback(() => {
    const el = titleInputRef.current
    if (el) {
      el.focus()
      el.select()
    }
  }, [])

  const registerSection = useCallback((id: string, el: HTMLElement | null) => {
    if (el) sectionEls.current.set(id, el)
    else sectionEls.current.delete(id)
  }, [])

  const scrollToSection = useCallback((id: string) => {
    setActiveSectionId(id)
    sectionEls.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Engine actions: deterministic checks (a results panel) + export to a file.
  const [checks, setChecks] = useState<CheckFinding[] | null>(null)
  const runChecksNow = useCallback(() => {
    if (activeDocument) setChecks(runChecks(activeDocument))
  }, [activeDocument])
  // View ▸ Show review reflects whether the panel is open, and toggles it: opening
  // runs the checks; closing simply dismisses it.
  const toggleReview = useCallback(() => {
    setChecks((cur) => {
      if (cur !== null) return null
      return activeDocument ? runChecks(activeDocument) : null
    })
  }, [activeDocument])
  const doExport = useCallback(
    (format: ExportFormat) => {
      if (activeDocument) downloadFile(exportDocument(activeDocument, format))
    },
    [activeDocument],
  )

  // Reversible remove (nothing-lost, mirrors the library's undo-toast). Removing a
  // section takes effect at once, but we capture the whole Section object and its
  // index and keep a toast open for a few seconds; Undo re-inserts it exactly where
  // it was. If the toast expires, the removal simply stands.
  const [removals, setRemovals] = useState<PendingRemoval[]>([])
  const removalTimers = useRef(new Map<string, number>())
  // A live mirror of `removals`, so Undo reads the current list without a side
  // effect inside a state updater (which React StrictMode would double-run).
  const removalsRef = useRef<PendingRemoval[]>([])
  useEffect(() => {
    removalsRef.current = removals
  }, [removals])

  const handleRemoveSection = useCallback(
    (section: Section, atIndex: number) => {
      removeSection(section.id)
      const key = crypto.randomUUID()
      setRemovals((cur) => [...cur, { key, section, atIndex }])
      const timerId = window.setTimeout(() => {
        removalTimers.current.delete(key)
        setRemovals((cur) => cur.filter((r) => r.key !== key))
      }, UNDO_WINDOW_MS)
      removalTimers.current.set(key, timerId)
    },
    [removeSection],
  )

  const handleUndoRemoval = useCallback(
    (key: string) => {
      const timerId = removalTimers.current.get(key)
      if (timerId !== undefined) {
        window.clearTimeout(timerId)
        removalTimers.current.delete(key)
      }
      const target = removalsRef.current.find((r) => r.key === key)
      if (!target) return
      restoreSection(target.section, target.atIndex)
      setRemovals((cur) => cur.filter((r) => r.key !== key))
    },
    [restoreSection],
  )

  // The removal already stands the moment it happens, so on unmount we only need to
  // drop the pending toasts and their timers — no orphaned setState, nothing to undo.
  useEffect(() => {
    const timers = removalTimers.current
    return () => {
      for (const timerId of timers.values()) window.clearTimeout(timerId)
      timers.clear()
    }
  }, [])

  // ⌘S / Ctrl+S saves. A real listener, cleaned up on unmount.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save])

  // Scroll-spy: mark the section nearest the top of the manuscript as active, so
  // the binder tracks where you are. Rebuilds when the section list changes.
  const sectionKey = activeDocument?.sections.map((s) => s.id).join('|') ?? ''
  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length === 0) return
        const topmost = visible.reduce((a, b) =>
          a.boundingClientRect.top <= b.boundingClientRect.top ? a : b,
        )
        const id = topmost.target.getAttribute('data-section-id')
        if (id) setActiveSectionId(id)
      },
      { root, rootMargin: '0px 0px -68% 0px', threshold: 0 },
    )
    for (const el of sectionEls.current.values()) observer.observe(el)
    return () => observer.disconnect()
  }, [sectionKey])

  if (!activeDocument) return null

  const unit = activeFormat?.lengthUnit ?? 'read-min'
  const readout = formatTickerReadout(wordCount, runtimeMinutes, unit)
  const backedUpAt = crashRestore.backedUpAt

  return (
    <div className="ed-root">
      <MenuBar
        activeSectionId={activeSectionId}
        showBinder={showBinder}
        onToggleBinder={() => setShowBinder((v) => !v)}
        showReview={checks !== null}
        onToggleReview={toggleReview}
        onReview={runChecksNow}
        onExport={doExport}
        onRename={focusTitle}
        onVersionHistory={() => setShowVersions(true)}
      />

      <EditorToolbar
        title={activeDocument.title}
        titleInputRef={titleInputRef}
        onRename={renameActive}
        status={activeDocument.status}
        statuses={DOC_STATUSES}
        onSetStatus={setStatus}
        readout={readout}
        dirty={dirty}
        saving={saving}
        onSave={() => void save()}
        onBack={closeDocument}
        lastSavedAt={lastSavedAt}
      />

      {crashRestore.available && (
        <div className="ed-banner" role="status">
          <span>
            Unsaved changes from a previous session were found
            {backedUpAt ? ` (backed up ${new Date(backedUpAt).toLocaleString()})` : ''}.
          </span>
          <span className="ed-banner-spacer" />
          <button type="button" className="ed-banner-btn" onClick={crashRestore.onRestore}>
            Restore
          </button>
          <button type="button" className="ed-banner-btn ghost" onClick={crashRestore.onDismiss}>
            Dismiss
          </button>
        </div>
      )}

      <div className={cn('ed-body', !showBinder && 'no-binder')}>
        {showBinder && (
          <Binder
            sections={activeDocument.sections}
            activeId={activeSectionId}
            onNavigate={scrollToSection}
            onReorder={reorderSections}
          />
        )}
        <Manuscript
          scrollRef={scrollRef}
          title={activeDocument.title}
          formatLabel={activeFormat?.label ?? 'Document'}
          readout={readout}
          sections={activeDocument.sections}
          onEditTitle={(id, title) => editSection(id, { title })}
          onEditBody={(id, body) => editSection(id, { body })}
          onAddAfter={(id) => addSection(id)}
          onAddAtEnd={() => addSection()}
          onRemove={handleRemoveSection}
          registerSection={registerSection}
        />
      </div>

      {removals.length > 0 && (
        <div className="ed-toast-stack" role="status" aria-live="polite">
          {removals.map((removal) => (
            <div key={removal.key} className="ed-toast">
              <span className="ed-toast-text">Section removed</span>
              <button
                type="button"
                className="ed-toast-undo"
                onClick={() => handleUndoRemoval(removal.key)}
              >
                Undo
              </button>
            </div>
          ))}
        </div>
      )}

      {checks !== null && (
        <ChecksPanel findings={checks} onClose={() => setChecks(null)} onJump={scrollToSection} />
      )}

      {showVersions && (
        <VersionHistoryPanel
          versions={versions(activeDocument.id)}
          onRestore={(id) => {
            restoreVersion(id)
            setShowVersions(false)
          }}
          onClose={() => setShowVersions(false)}
        />
      )}
    </div>
  )
}
