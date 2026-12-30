/**
 * A NAME, IN A WINDOW OF ONE FIELD (ADR 0259 point 12): a new folder's, a folder's or a page's that is not open.
 * The name it has is in it and chosen, so typing replaces it.
 *
 * Precedent: `reference/patterns/folders-in-the-project-tree.md` (Google Drive's New folder and Rename).
 */
import { useState, type FormEvent } from 'react'
import { fieldDir } from '@katib/ui'
import { StudioWindow } from '@/shared/StudioWindow'

export function NameWindow({ title, act, name: was, onClose, onName }: { title: string; act: string; name: string; onClose: () => void; onName: (name: string) => void }) {
  const [name, setName] = useState(was)
  const typed = name.trim()
  const done = (event?: FormEvent) => {
    event?.preventDefault()
    if (!typed) return
    onClose()
    if (typed !== was || act === 'Create') onName(typed)
  }
  return (
    <StudioWindow open title={title} onClose={onClose} variant="name-version" headerEnd={null} phone={{ cancel: onClose, act: { label: act, onAct: () => done(), disabled: !typed }, close: null }}>
      <form className="acct-form" onSubmit={done}>
        <input type="text" className="ed-control acct-field" aria-label="Name" value={name} maxLength={200} {...fieldDir(name)} onFocus={(event) => event.target.select()} onChange={(event) => setName(event.target.value)} />
        <div className="sw-acts">
          <button type="button" className="ed-control sw-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ed-control ed-control--primary sw-confirm" aria-disabled={!typed || undefined}>
            {act}
          </button>
        </div>
      </form>
    </StudioWindow>
  )
}
