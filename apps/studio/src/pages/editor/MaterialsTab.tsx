/**
 * The Materials tab — research/reference kept as a first-class LINKED sibling of the
 * draft (roadmap Phase 1), NOT a generic notes bin. It is a vertical list of material
 * items: a source, a quote, an excerpt, a link — each addressable by a stable id so a
 * later phase can link a manuscript line to the exact material it came from (Phase 3).
 *
 * Deliberately NOT the manuscript: materials never count toward the word count, the
 * runtime readout, the export, or the back-catalogue search — those read only section
 * title/body. No scores, no colour verdicts (ADR 0004). `dir="auto"` so EN and AR both
 * read correctly. Each item is a grouping CARD (a card border is fine — the flat-field
 * rule forbids borders on the *fields*, which stay transparent, not on the card).
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { type MaterialItem } from '@katib/core'

interface MaterialsTabProps {
  /** The active document's materials (missing on older docs → treated as []). */
  materials: MaterialItem[]
  onAdd: () => void
  onEdit: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemove: (id: string) => void
}

function RemoveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
    </svg>
  )
}

interface MaterialCardProps {
  material: MaterialItem
  onEdit: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemove: (id: string) => void
}

function MaterialCard({ material, onEdit, onRemove }: MaterialCardProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Grow the body textarea to fit its content — no inner scrollbar (mirrors the
  // manuscript's .ed-section-body auto-grow).
  const fitBody = useCallback(() => {
    const el = bodyRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [])

  useLayoutEffect(() => {
    fitBody()
  }, [material.body, fitBody])

  // Refit on width/viewport/late-font changes (same reasoning as the manuscript body).
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    fitBody()

    let lastWidth = el.clientWidth
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? lastWidth
      if (width !== lastWidth) {
        lastWidth = width
        fitBody()
      }
    })
    observer.observe(el)

    window.addEventListener('resize', fitBody)

    let cancelled = false
    void document.fonts.ready.then(() => {
      if (!cancelled) fitBody()
    })

    return () => {
      cancelled = true
      observer.disconnect()
      window.removeEventListener('resize', fitBody)
    }
  }, [fitBody])

  const label = material.title || 'Untitled material'

  return (
    <li className="ed-material">
      <div className="ed-material-head">
        <input
          className="ed-material-title"
          aria-label="Material title"
          value={material.title}
          dir="auto"
          placeholder="Title"
          onChange={(e) => onEdit(material.id, { title: e.target.value })}
        />
        <button
          type="button"
          className="ed-material-remove"
          aria-label={`Remove ${label}`}
          onClick={() => onRemove(material.id)}
        >
          <RemoveIcon />
        </button>
      </div>
      <input
        className="ed-material-source"
        aria-label="Source or link"
        value={material.source}
        dir="auto"
        placeholder="Source or link"
        onChange={(e) => onEdit(material.id, { source: e.target.value })}
      />
      <textarea
        ref={bodyRef}
        className="ed-material-body"
        aria-label={`${material.title || 'Material'} notes`}
        value={material.body}
        dir="auto"
        rows={1}
        placeholder="Quote, excerpt, or note…"
        onChange={(e) => onEdit(material.id, { body: e.target.value })}
      />
    </li>
  )
}

export function MaterialsTab({ materials, onAdd, onEdit, onRemove }: MaterialsTabProps) {
  return (
    <div className="ed-materials">
      {materials.length === 0 ? (
        <p className="ed-materials-empty">
          No materials yet. Keep research, sources, and quotes here, alongside this draft.
        </p>
      ) : (
        <ul className="ed-materials-list">
          {materials.map((m) => (
            <MaterialCard key={m.id} material={m} onEdit={onEdit} onRemove={onRemove} />
          ))}
        </ul>
      )}
      <button type="button" className="ed-materials-add" onClick={onAdd}>
        Add material
      </button>
    </div>
  )
}
