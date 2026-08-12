import { type ReactNode, type RefObject } from 'react'
import { type Section } from '@katib/core'
import { SectionBlock } from './SectionBlock'

/**
 * The manuscript — the whole piece as ONE continuous, centered reading column
 * (ADR 0003): a quiet header (format, title, honest length readout) followed by
 * every section's heading + body, in order, editable inline. The scroll container
 * is exposed via `scrollRef` so the binder can scroll a section into view and the
 * scroll-spy can track which section is on screen.
 *
 * A calm "+ Add section" affordance always sits after the last section (and stands
 * in for the whole list when the page is empty), so the writer can grow the piece
 * without leaving the page.
 */
interface ManuscriptProps {
  scrollRef: RefObject<HTMLDivElement | null>
  title: string
  /**
   * Ref to the manuscript title field, so File ▸ Rename… can drop the cursor into
   * it. The title is edited HERE and only here (the toolbar shows it read-only).
   */
  titleInputRef?: RefObject<HTMLInputElement | null>
  /** Rename the document — the title is the editable first line of the manuscript. */
  onRename: (title: string) => void
  formatLabel: string
  /**
   * The honest length readout. Still accepted so the caller (EditorPage) stays
   * unchanged, but it is NO LONGER printed in the header — the same fact lives once
   * in the bottom status bar. Kept here rather than removed to avoid touching the
   * caller (out of scope for this pass).
   */
  readout: string
  sections: Section[]
  onEditTitle: (id: string, title: string) => void
  onEditBody: (id: string, body: string) => void
  onAddAfter: (id: string) => void
  onAddAtEnd: () => void
  onRemove: (section: Section, index: number) => void
  registerSection: (id: string, el: HTMLElement | null) => void
  /** Optional bar pinned to the manuscript top (e.g. Find and replace). */
  findBar?: ReactNode
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 6v12M6 12h12" strokeLinecap="round" />
    </svg>
  )
}

export function Manuscript({
  scrollRef,
  title,
  titleInputRef,
  onRename,
  formatLabel,
  sections,
  onEditTitle,
  onEditBody,
  onAddAfter,
  onAddAtEnd,
  onRemove,
  registerSection,
  findBar,
}: ManuscriptProps) {
  return (
    <main className="ed-manuscript">
      {findBar}
      <div className="ed-ms-scroll" ref={scrollRef}>
        <div className="ed-column">
          <header className="ed-ms-head">
            <div className="ed-ms-kicker">
              <span className="ed-ms-tag">{formatLabel}</span>
            </div>
            {/* The title is the editable first line of the manuscript (the Notion/Bear
                model) — a flat, borderless field in the display serif that reads as the
                page's H1. The toolbar shows the same title READ-ONLY, so it is edited in
                exactly one place. `dir="auto"` gives real bidi for Arabic titles. */}
            <input
              ref={titleInputRef}
              className="ed-ms-title"
              aria-label="Document title"
              value={title}
              dir="auto"
              placeholder="Untitled"
              onChange={(e) => onRename(e.target.value)}
            />
          </header>

          {sections.length === 0 ? (
            <p className="ed-empty">This page has no sections yet. Add one to start writing.</p>
          ) : (
            sections.map((section, i) => (
              <SectionBlock
                key={section.id}
                section={section}
                index={i}
                onEditTitle={onEditTitle}
                onEditBody={onEditBody}
                onAddAfter={onAddAfter}
                onRemove={onRemove}
                register={registerSection}
              />
            ))
          )}

          <button type="button" className="ed-add-section" onClick={onAddAtEnd}>
            <span className="ed-add-section-icon" aria-hidden="true">
              <PlusIcon />
            </span>
            Add section
          </button>
        </div>
      </div>
    </main>
  )
}
