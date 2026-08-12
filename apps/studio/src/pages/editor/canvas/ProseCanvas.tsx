/**
 * The manuscript, drawn by the new editor engine (ADR 0014, stage 1 — behind
 * View ▸ "New editor (preview)", off by default).
 *
 * Same page, same reading column, same type: the writer should not be able to tell by
 * looking. What changed is underneath — the whole piece is now ONE editable document
 * instead of a stack of separate text boxes, which is what makes cross-section
 * selection, inline find highlights and true bidi possible later (ADR 0014).
 *
 * It plugs into the studio through the SAME actions the textarea canvas uses, so save,
 * dirty, the crash backup, version history, the binder and the Inspector all keep
 * working with nothing changed on their side.
 */
import { useCallback, type ReactNode, type RefObject } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLabel } from '../InspectorTab'
import { useProseCanvas } from './useProseCanvas'
import { type CanvasDoc } from './sync'
import './canvas.css'

interface ProseCanvasProps {
  /** The scrolling element, shared with the binder's jump-to and the scroll-spy. */
  scrollRef: RefObject<HTMLDivElement | null>
  /** Hand each section's element to the page (same contract the textarea canvas uses). */
  registerSection: (id: string, el: HTMLElement | null) => void
  /** The caret moved into a section — what the section commands and the Inspector act on. */
  onSelectSection?: (id: string) => void
  /** Optional bar pinned to the top of the page (the find-bar slot). */
  findBar?: ReactNode
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 6v12M6 12h12" strokeLinecap="round" />
    </svg>
  )
}

export function ProseCanvas({
  scrollRef,
  registerSection,
  onSelectSection,
  findBar,
}: ProseCanvasProps) {
  const { activeDocument, activeFormat, addSection, editSection, renameActive } = useStudio()

  // Nothing to mount an editor over until there is at least one section. The page then
  // shows the same calm empty state the standard canvas does.
  const source = activeDocument && activeDocument.sections.length > 0 ? activeDocument : null

  // The scene marker (HOOK, COLD OPEN) beside a heading. It earns its place only when
  // the writer's own title says something different — otherwise the line would read
  // "— HOOK Hook", twice over, down the whole page.
  const marker = useCallback(
    (section: { role?: string; title: string }) => {
      if (!section.role) return ''
      const label = roleLabel(section.role, activeFormat)
      return label.trim().toLowerCase() === section.title.trim().toLowerCase() ? '' : label
    },
    [activeFormat],
  )

  // What the writer typed, on its way back into the studio. Only what actually changed
  // is sent, and it goes through the ordinary actions — so a run of typing coalesces
  // into one undo step and the crash backup arms itself exactly as it does today.
  const onChange = useCallback(
    (next: CanvasDoc) => {
      const doc = activeDocument
      if (!doc) return
      if (next.title !== doc.title) renameActive(next.title)
      const before = new Map(doc.sections.map((s) => [s.id, s]))
      for (const section of next.sections) {
        const old = before.get(section.id)
        // A section the document doesn't know about can only come from a structural
        // edit, which stage 1 doesn't allow. Leave it alone rather than inventing one.
        if (!old) continue
        const patch: { title?: string; body?: string } = {}
        if (old.title !== section.title) patch.title = section.title
        if (old.body !== section.body) patch.body = section.body
        if (patch.title !== undefined || patch.body !== undefined) editSection(section.id, patch)
      }
    },
    [activeDocument, editSection, renameActive],
  )

  const mountRef = useProseCanvas({
    doc: source,
    marker,
    onChange,
    onSelectSection,
    registerSection,
  })

  return (
    <main className="ed-manuscript">
      {findBar}
      <div className="ed-ms-scroll" ref={scrollRef}>
        <div className="ed-column pc-column">
          {source ? (
            <div className="pc-mount" ref={mountRef} />
          ) : (
            <p className="ed-empty">This page has no sections yet. Add one to start writing.</p>
          )}

          <button type="button" className="ed-add-section" onClick={() => addSection()}>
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
