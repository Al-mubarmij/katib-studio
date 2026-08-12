import { type RefObject } from 'react'

/**
 * The studio top bar. Left-to-right: a back control, the document title edited
 * inline, and a Save button that mirrors save state (the explicit-save model,
 * ADR 0011). Passive readouts (length + last-saved) live in the bottom status
 * bar, and document Status lives in the Inspector — this bar holds actions only.
 */
interface EditorToolbarProps {
  title: string
  /** Lets File ▸ Rename… move the cursor into the title field. */
  titleInputRef?: RefObject<HTMLInputElement | null>
  onRename: (title: string) => void
  dirty: boolean
  saving: boolean
  onSave: () => void
  onBack: () => void
}

export function EditorToolbar({
  title,
  titleInputRef,
  onRename,
  dirty,
  saving,
  onSave,
  onBack,
}: EditorToolbarProps) {
  const saveLabel = saving ? 'Saving…' : dirty ? 'Save' : 'Saved'

  return (
    <header className="ed-topbar">
      <button type="button" className="ed-back" onClick={onBack}>
        ← Documents
      </button>
      <span className="ed-sep" aria-hidden="true" />

      <input
        ref={titleInputRef}
        className="ed-title-input"
        aria-label="Document title"
        value={title}
        dir="auto"
        placeholder="Untitled"
        onChange={(e) => onRename(e.target.value)}
      />

      <button type="button" className="ed-save" disabled={saving || !dirty} onClick={onSave}>
        {saveLabel}
      </button>
    </header>
  )
}
