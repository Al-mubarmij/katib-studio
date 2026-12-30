/**
 * NAME CURRENT VERSION (S-14) — a `StudioWindow` variant, opened by File ▸ Version history ▸
 * Name current version: the document as it is now gets a name without the list being opened.
 *
 * The record's elements, in its order: the menu row's words as the window's title (row 4), a
 * box that takes the name, and Save once the name is typed (row 5), with Cancel beside it as
 * the studio's window that ends in an act has (its Differences row). In an own project the name
 * goes on a version kept on this device (the draft as it is now); in a shared one the server
 * keeps the page as it is now as a version under that name.
 *
 * Precedent: Google Docs' File ▸ Version history ▸ Name current version, its box and Save,
 * copied from `docs/studio/reference/patterns/version-history-in-a-document.md` (ADR 0237).
 */
import { useId, useState, type FormEvent } from 'react'
import { fieldDir } from '@katib/ui'
import { FailedLine } from '@/shared/NoticeToast'
import { StudioWindow } from '@/shared/StudioWindow'
import { useVersionActs } from './versionHistoryActs'

const TITLE = 'Name current version'

export interface NameCurrentVersionWindowProps {
  open: boolean
  onClose: () => void
}

export function NameCurrentVersionWindow({ open, onClose }: NameCurrentVersionWindowProps) {
  const { nameCurrent, limit } = useVersionActs()
  const [name, setName] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const noteId = useId()
  const note = problem ?? limit
  const typed = name.trim()
  const canSave = typed !== '' && limit === null && !saving

  const close = () => {
    setName('')
    setProblem(null)
    onClose()
  }
  const save = async (event?: FormEvent) => {
    event?.preventDefault()
    if (!canSave) return
    setSaving(true)
    const failed = await nameCurrent(typed)
    setSaving(false)
    if (failed === null) close()
    else setProblem(failed)
  }

  return (
    <StudioWindow
      open={open}
      title={TITLE}
      onClose={close}
      variant="name-version"
      headerEnd={null}
      phone={{ cancel: close, act: { label: 'Save', onAct: () => void save(), disabled: !canSave }, close: null, holdOnSwipe: typed !== '' }}
    >
      <form className="acct-form" onSubmit={(event) => void save(event)}>
        <input
          type="text"
          className="ed-control acct-field"
          aria-label={TITLE}
          value={name}
          maxLength={200}
          aria-describedby={note !== null ? noteId : undefined}
          {...fieldDir(name)}
          onChange={(event) => {
            setName(event.target.value)
            setProblem(null)
          }}
        />
        {problem === null && limit !== null && (
          <p id={noteId} className="w-note">
            {limit}
          </p>
        )}
        <FailedLine why={problem} id={noteId} className="is-error" />
        <div className="sw-acts">
          <button type="button" className="ed-control sw-cancel" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="ed-control ed-control--primary sw-confirm" aria-disabled={!canSave || undefined}>
            Save
          </button>
        </div>
      </form>
    </StudioWindow>
  )
}
