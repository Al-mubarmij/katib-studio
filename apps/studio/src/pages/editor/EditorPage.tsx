import { useCallback, useEffect, useRef, useState } from 'react'
import { DOC_STATUSES, formatTickerReadout } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { EditorToolbar } from './EditorToolbar'
import { Binder } from './Binder'
import { Manuscript } from './Manuscript'
import './editor.css'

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
    setStatus,
    renameActive,
    wordCount,
    runtimeMinutes,
    crashRestore,
    lastSavedAt,
  } = useStudio()

  // The manuscript scroll container + a live map of section-id → element, shared
  // by the binder (scroll-into-view) and the scroll-spy (highlight what's on screen).
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionEls = useRef(new Map<string, HTMLElement>())
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)

  const registerSection = useCallback((id: string, el: HTMLElement | null) => {
    if (el) sectionEls.current.set(id, el)
    else sectionEls.current.delete(id)
  }, [])

  const scrollToSection = useCallback((id: string) => {
    setActiveSectionId(id)
    sectionEls.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
      <EditorToolbar
        title={activeDocument.title}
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

      <div className="ed-body">
        <Binder
          sections={activeDocument.sections}
          activeId={activeSectionId}
          onNavigate={scrollToSection}
          onReorder={reorderSections}
        />
        <Manuscript
          scrollRef={scrollRef}
          title={activeDocument.title}
          formatLabel={activeFormat?.label ?? 'Document'}
          readout={readout}
          sections={activeDocument.sections}
          onEditTitle={(id, title) => editSection(id, { title })}
          onEditBody={(id, body) => editSection(id, { body })}
          registerSection={registerSection}
        />
      </div>
    </div>
  )
}
