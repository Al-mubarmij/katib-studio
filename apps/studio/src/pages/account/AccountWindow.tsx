/**
 * ACCOUNT (S-4) — a `StudioWindow` variant, opened from the account menu's "Account…"
 * row. The name (editable), the email (not), "Download your data" and "Delete account",
 * which asks the person to type their email to confirm and shows the server's own reason
 * when it refuses (the person owns a shared project others are in — `apps/share/src/auth.ts`).
 *
 * "Download your data" reuses the studio's one download helper (`shared/download.ts`,
 * `downloadFile`/`handoffMessage`) — the same honest "your browser has it" sentence every
 * other download in the studio gives, never a stronger "Saved" claim a page cannot back up.
 *
 * Every endpoint call is a dynamic `import('@/features/account/accountClient')`, the same
 * on-demand idiom `SignInWindow.tsx` uses beside it.
 *
 * Precedent: the owner's own ruling (2026-09-23) that the account window follows Notion's
 * and Figma's own account settings for the name, data export and deletion — ADR 0236 §1
 * point 1 and §5, the checkpoint's screen 2; grounded in
 * `reference/shared-projects-grounding-2026-09-23.md` part B and part A.
 */
import { useEffect, useId, useState } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { downloadFile, handoffMessage } from '@/shared/download'
import { useAccountContext } from '@/features/account/react/AccountContext'

export interface AccountWindowProps {
  open: boolean
  onClose: () => void
}

export function AccountWindow({ open, onClose }: AccountWindowProps) {
  const account = useAccountContext()
  const { showNotice } = useStudio()
  const person = account.status.kind === 'signed-in' ? account.status.person : null

  const [name, setName] = useState(person?.name ?? '')
  const [savingName, setSavingName] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const nameFieldId = useId()
  const confirmFieldId = useId()

  useEffect(() => {
    if (!open) {
      setDeleteOpen(false)
      setConfirmEmail('')
      setDeleteError(null)
      setDeleting(false)
      return
    }
    setName(person?.name ?? '')
    setNameError(null)
  }, [open, person?.name])

  if (!person) {
    // Reached only if the window somehow stays open across a sign-out — the corner's own
    // "Account…" row exists only while signed in, so this is a guard, not a real screen.
    return (
      <StudioWindow open={open} title="Account" onClose={onClose} variant="account">
        <p className="w-note acct-form">You are signed out.</p>
      </StudioWindow>
    )
  }

  const saveName = async () => {
    const trimmed = name.trim()
    if (savingName || trimmed === '' || trimmed === person.name) return
    setSavingName(true)
    setNameError(null)
    const { updateName } = await import('@/features/account/accountClient')
    const outcome = await updateName(trimmed)
    setSavingName(false)
    if (outcome.ok) {
      account.refresh()
      showNotice(infoNotice('Name saved.'))
    } else {
      setNameError(outcome.message)
    }
  }

  const downloadData = async () => {
    try {
      const { exportAccountData } = await import('@/features/account/accountClient')
      const data = await exportAccountData()
      const handoff = downloadFile({
        filename: 'katib-account-data.json',
        mime: 'application/json',
        content: JSON.stringify(data, null, 2),
      })
      showNotice(infoNotice(handoffMessage(handoff)))
    } catch {
      showNotice(errorNotice('The data could not be downloaded. Try again.'))
    }
  }

  const confirmMatches = confirmEmail.trim().toLowerCase() === person.email.toLowerCase()

  const deleteAccount = async () => {
    if (deleting || !confirmMatches) return
    setDeleting(true)
    setDeleteError(null)
    const { deleteAccount: doDelete } = await import('@/features/account/accountClient')
    const outcome = await doDelete()
    setDeleting(false)
    if (outcome.ok) {
      account.refresh()
      onClose()
    } else {
      setDeleteError(outcome.message)
    }
  }

  return (
    <StudioWindow open={open} title="Account" onClose={onClose} variant="account">
      <div className="acct-form">
        <label className="w-label" htmlFor={nameFieldId}>
          Name
        </label>
        <div className="acct-name-row">
          <input
            id={nameFieldId}
            className="ed-input ed-input--well acct-field"
            type="text"
            dir="auto"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button
            type="button"
            className="ed-control"
            disabled={savingName || name.trim() === '' || name.trim() === person.name}
            onClick={() => void saveName()}
          >
            {savingName ? 'Saving…' : 'Save'}
          </button>
        </div>
        {nameError && (
          <p className="w-note w-note--loud" role="alert">
            {nameError}
          </p>
        )}

        <span className="w-label">Email</span>
        <p className="w-note" dir="auto">
          {person.email}
        </p>

        <button type="button" className="ed-control" onClick={() => void downloadData()}>
          Download your data
        </button>

        {deleteOpen ? (
          <div className="acct-delete-block">
            <label className="w-label" htmlFor={confirmFieldId}>
              Type {person.email} to confirm
            </label>
            <input
              id={confirmFieldId}
              className="ed-input ed-input--well"
              type="email"
              autoComplete="off"
              value={confirmEmail}
              onChange={(event) => setConfirmEmail(event.target.value)}
            />
            {deleteError && (
              <p className="w-note w-note--loud" role="alert">
                {deleteError}
              </p>
            )}
            <div className="acct-form-row">
              <button type="button" className="ed-control" disabled={deleting || !confirmMatches} onClick={() => void deleteAccount()}>
                {deleting ? 'Deleting…' : 'Delete account'}
              </button>
              <button
                type="button"
                className="ed-control"
                disabled={deleting}
                onClick={() => {
                  setDeleteOpen(false)
                  setConfirmEmail('')
                  setDeleteError(null)
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="ed-control" onClick={() => setDeleteOpen(true)}>
            Delete account
          </button>
        )}
      </div>
    </StudioWindow>
  )
}
