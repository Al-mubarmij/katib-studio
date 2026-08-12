/**
 * The Notes tab — a per-document freeform research/notes area (the familiar
 * Scrivener "Document Notes" side-pane). It is where the writer keeps research,
 * links, and reminders ATTACHED to the draft, separate from the manuscript.
 *
 * Deliberately NOT the manuscript: notes never count toward the word count, the
 * runtime readout, the export, or the back-catalogue search — those read only
 * section title/body. This tab is just a plain text area; no scores, no colour
 * verdicts (ADR 0004). `dir="auto"` so EN and AR both read correctly.
 */
interface NotesTabProps {
  /** The active document's notes (missing on older docs → treat as ''). */
  notes: string
  onChange: (notes: string) => void
}

export function NotesTab({ notes, onChange }: NotesTabProps) {
  return (
    <div className="ed-notes">
      <textarea
        className="ed-notes-field"
        aria-label="Document notes"
        value={notes}
        dir="auto"
        placeholder="Research, links, and notes for this document…"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
