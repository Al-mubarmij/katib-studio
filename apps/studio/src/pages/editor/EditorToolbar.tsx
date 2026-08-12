import { Bidi } from '@katib/ui'

/**
 * The studio top bar. Left-to-right: a back control, the document title shown
 * READ-ONLY (the title is edited in one place only — the first line of the
 * manuscript, the Notion/Bear model), and a Save button that mirrors save state
 * (the explicit-save model, ADR 0011). Passive readouts (length + last-saved)
 * live in the bottom status bar, and document Status lives in the Inspector —
 * this bar holds actions only.
 */
interface EditorToolbarProps {
  title: string
  dirty: boolean
  saving: boolean
  onSave: () => void
  onBack: () => void
}

export function EditorToolbar({ title, dirty, saving, onSave, onBack }: EditorToolbarProps) {
  const saveLabel = saving ? 'Saving…' : dirty ? 'Save' : 'Saved'

  return (
    <header className="ed-topbar">
      <button type="button" className="ed-back" onClick={onBack}>
        ← Documents
      </button>
      <span className="ed-sep" aria-hidden="true" />

      {/* Read-only echo of the title — a breadcrumb, not a field. The title is edited
          on the manuscript's first line; this only names the open document. */}
      <span className="ed-title-label" title={title || 'Untitled'}>
        <Bidi>{title || 'Untitled'}</Bidi>
      </span>

      <button type="button" className="ed-save" disabled={saving || !dirty} onClick={onSave}>
        {saveLabel}
      </button>
    </header>
  )
}
