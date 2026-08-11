import { useState } from 'react'
import { type Section } from '@katib/core'
import { Bidi, cn } from '@katib/ui'

/**
 * The binder — a DERIVED navigation view over the one continuous page, never a
 * mode (ADR 0003). Rows drag to reorder with a live drop indicator (direct
 * manipulation, no Accept/Reject ceremony — ADR 0003); clicking a row scrolls its
 * section into view in the manuscript. Drag is mouse-only, so each row also carries
 * a quiet keyboard-operable Move-up / Move-down pair (WCAG 2.1.1).
 */
interface BinderProps {
  sections: Section[]
  activeId: string | null
  onNavigate: (id: string) => void
  onReorder: (fromId: string, toId: string) => void
}

function ChevronUp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronDown() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Binder({ sections, activeId, onNavigate, onReorder }: BinderProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)

  const fromIndex = draggingId ? sections.findIndex((s) => s.id === draggingId) : -1
  const clearDrag = () => {
    setDraggingId(null)
    setOverId(null)
  }

  return (
    <nav className="ed-binder" aria-label="Sections">
      <div className="ed-binder-head">Sections</div>
      <div className="ed-binder-list">
        {sections.map((section, i) => {
          const isOver = overId === section.id && draggingId !== null && draggingId !== section.id
          // reorderSections places the dragged item AFTER the target when moving
          // down the list, BEFORE it when moving up — so the line matches the drop.
          const after = isOver && fromIndex !== -1 && fromIndex < i
          const before = isOver && !after

          const label = section.title || 'Untitled section'
          const prev = sections[i - 1]
          const next = sections[i + 1]

          return (
            <div
              key={section.id}
              className={cn(
                'ed-row',
                activeId === section.id && 'is-active',
                draggingId === section.id && 'is-dragging',
                before && 'drop-before',
                after && 'drop-after',
              )}
              role="button"
              tabIndex={0}
              draggable
              onClick={() => onNavigate(section.id)}
              onKeyDown={(e) => {
                // Only the row itself navigates on Enter/Space — let key presses on
                // the move buttons act on the buttons, not scroll the row into view.
                if (e.target !== e.currentTarget) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onNavigate(section.id)
                }
              }}
              onDragStart={(e) => {
                setDraggingId(section.id)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', section.id)
              }}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (draggingId && draggingId !== section.id) setOverId(section.id)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (draggingId && draggingId !== section.id) onReorder(draggingId, section.id)
                clearDrag()
              }}
              onDragEnd={clearDrag}
            >
              <span className="ed-grip" aria-hidden="true">
                ⠿
              </span>
              <Bidi className="ed-row-title">{label}</Bidi>
              <span className="ed-row-actions">
                <button
                  type="button"
                  className="ed-move"
                  aria-label={`Move ${label} up`}
                  disabled={!prev}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (prev) onReorder(section.id, prev.id)
                  }}
                >
                  <ChevronUp />
                </button>
                <button
                  type="button"
                  className="ed-move"
                  aria-label={`Move ${label} down`}
                  disabled={!next}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (next) onReorder(section.id, next.id)
                  }}
                >
                  <ChevronDown />
                </button>
              </span>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
