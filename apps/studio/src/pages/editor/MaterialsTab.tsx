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
  // A research card is a mini-form, so each field carries a persistent, quiet
  // label tied to its input (NN/g + Apple HIG: a label must not just restate the
  // field and then vanish, which a "Title" placeholder does). The fields stay flat
  // — the card is the only border. Ids are namespaced by the material's stable id.
  const titleId = `mat-${material.id}-title`
  const sourceId = `mat-${material.id}-source`
  const bodyId = `mat-${material.id}-body`

  return (
    <li className="ed-material">
      <div className="ed-material-head">
        <div className="ed-field ed-field--title">
          <label className="ed-field-label" htmlFor={titleId}>
            Title
          </label>
          <input
            id={titleId}
            className="ed-material-title"
            value={material.title}
            dir="auto"
            placeholder="e.g. a report or interview"
            onChange={(e) => onEdit(material.id, { title: e.target.value })}
          />
        </div>
        <button
          type="button"
          className="ed-material-remove"
          aria-label={`Remove ${label}`}
          onClick={() => onRemove(material.id)}
        >
          <RemoveIcon />
        </button>
      </div>
      <div className="ed-field">
        <label className="ed-field-label" htmlFor={sourceId}>
          Source
        </label>
        <input
          id={sourceId}
          className="ed-material-source"
          value={material.source}
          dir="auto"
          placeholder="Link or citation"
          onChange={(e) => onEdit(material.id, { source: e.target.value })}
        />
      </div>
      <div className="ed-field">
        <label className="ed-field-label" htmlFor={bodyId}>
          Notes
        </label>
        <textarea
          ref={bodyRef}
          id={bodyId}
          className="ed-material-body"
          value={material.body}
          dir="auto"
          rows={1}
          placeholder="Quote, excerpt, or note…"
          onChange={(e) => onEdit(material.id, { body: e.target.value })}
        />
      </div>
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
