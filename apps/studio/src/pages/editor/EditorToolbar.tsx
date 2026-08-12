import { type RefObject } from 'react'
import { type DocStatus } from '@katib/core'
import { cn } from '@katib/ui'

/**
 * The studio top bar. Left-to-right: a back control, the document title edited
 * inline, a plain-text status control (no colour-coded dot — ADR 0004), the
 * length "clock" (an honest proxy), and a Save button that mirrors save state.
 */
interface EditorToolbarProps {
  title: string
  /** Lets File ▸ Rename… move the cursor into the title field. */
  titleInputRef?: RefObject<HTMLInputElement | null>
  onRename: (title: string) => void
  status: DocStatus
  statuses: readonly DocStatus[]
  onSetStatus: (status: DocStatus) => void
  readout: string
  dirty: boolean
  saving: boolean
  onSave: () => void
  onBack: () => void
  lastSavedAt: string | null
}

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

const formatSavedAt = (iso: string): string => {
  const time = new Date(iso)
  if (Number.isNaN(time.getTime())) return ''
  return time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  )
}

export function EditorToolbar({
  title,
  titleInputRef,
  onRename,
  status,
  statuses,
  onSetStatus,
  readout,
  dirty,
  saving,
  onSave,
  onBack,
  lastSavedAt,
}: EditorToolbarProps) {
  const saveLabel = saving ? 'Saving…' : dirty ? 'Save' : 'Saved'
  const savedAt = !dirty && !saving && lastSavedAt ? formatSavedAt(lastSavedAt) : ''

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

      <div className="ed-status" role="group" aria-label="Status">
        {statuses.map((s) => (
          <button
            key={s}
            type="button"
            className={cn('ed-status-btn', s === status && 'is-active')}
            aria-pressed={s === status}
            onClick={() => onSetStatus(s)}
          >
            {capitalize(s)}
          </button>
        ))}
      </div>

      <span className="ed-clock" title="Length">
        <ClockIcon />
        {readout}
      </span>

      {savedAt ? (
        <span className="ed-saved-at" title={`Last saved at ${savedAt}`}>
          Saved {savedAt}
        </span>
      ) : null}

      <button type="button" className="ed-save" disabled={saving || !dirty} onClick={onSave}>
        {saveLabel}
      </button>
    </header>
  )
}
