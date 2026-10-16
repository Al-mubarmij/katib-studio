/**
 * YOU NEED ACCESS (S-5; rebuilt from its pattern record by S-12) — a `StudioWindow` variant,
 * opened when someone signed in opens a shared project they have no role on (its link,
 * `?project=`, `features/sharing/react/useProjectLink.ts`), and when their access ends while the
 * project is open here (they were removed, or it was deleted forever): the project closes and
 * this window shows, the page the precedents show for an item that no longer opens.
 *
 * The record's four elements, in its order: the heading "You need access" (the window's
 * title); "Request access", which opens the request; the note to the owner, a field with no
 * words of its own, named by the button that opened it; and "Send request", which sends it.
 * The owner and every editor then get an email with the note and see the request in their
 * Share dialog. Once it is sent the window closes. A failure is the service's
 * (`a-problem-with-the-service.md`): its two lines, where the failed action is.
 *
 * REQUEST EDIT ACCESS (S-16; the record's row 5) — the same window for someone who may only view
 * or comment, opened by "Request edit access" in the editor's corner (`RolePill.tsx`) and in a
 * phone's document More: titled with the words that opened it, it opens straight on the note
 * and "Send request" (Docs: "Click Request edit access. If you want, add a note to the owner of
 * the file."). Once it is sent the window closes and the caller says so.
 *
 * Every call to the server is a dynamic `import('@/features/sharing/sharingClient')`, the
 * account windows' idiom (ADR 0188). Its form is the account windows' (`account.css`): one
 * full-width primary button, an error in the error ink above it.
 *
 * Precedent: Google Docs' "You need access", with Notion's "No access" and Figma's page for a
 * file that no longer opens, copied from
 * `docs/studio/reference/patterns/access-ended.md`; Docs' Request edit access, from
 * `docs/studio/reference/patterns/a-waiting-access-request.md`; and GOV.UK's words for a failure
 * that is the service's, from `docs/studio/reference/patterns/a-problem-with-the-service.md`
 * (ADR 0237).
 */
import { useEffect, useId, useRef, useState } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'

export interface NoAccessWindowProps {
  open: boolean
  onClose: () => void
  /** The project the link named, or whose access ended here. */
  projectId: string | null
  /** `edit`: Request edit access, for someone already in the project (S-16). */
  mode?: 'no-access' | 'edit'
  /** Told once the request is sent, before the window closes. */
  onSent?: () => void
}

export function NoAccessWindow({ open, onClose, projectId, mode = 'no-access', onSent }: NoAccessWindowProps) {
  const editing = mode === 'edit'
  const [asking, setAsking] = useState(editing)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const requestId = useId()
  const errorId = useId()
  const noteRef = useRef<HTMLTextAreaElement | null>(null)
  const sendRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (open) return
    setAsking(editing)
    setNote('')
    setSending(false)
    setFailed(false)
  }, [open, editing])

  // Focus follows the step, the account windows' rule: the note takes the caret as the request
  // opens, and a failure puts it back on Send request, to try again.
  useEffect(() => {
    if (asking) noteRef.current?.focus()
  }, [asking])
  useEffect(() => {
    if (failed) sendRef.current?.focus()
  }, [failed])

  const send = async () => {
    if (!projectId || sending) return
    setSending(true)
    setFailed(false)
    const { requestAccess } = await import('@/features/sharing/sharingClient')
    const outcome = await requestAccess(projectId, note.trim())
    setSending(false)
    if (!outcome.ok) {
      setFailed(true)
      return
    }
    onSent?.()
    onClose()
  }

  return (
    <StudioWindow open={open} title={editing ? 'Request edit access' : 'You need access'} onClose={onClose} variant="no-access">
      <div className="acct-form">
        {!editing && (
          <button
            id={requestId}
            type="button"
            className="ed-control ed-control--primary acct-wide"
            aria-expanded={asking}
            onClick={() => setAsking(true)}
          >
            Request access
          </button>
        )}
        {asking && (
          <>
            <textarea
              ref={noteRef}
              className="ed-input ed-input--well acct-field"
              dir="auto"
              rows={3}
              // Named by the words that opened it: Request access's button, or the window's title.
              aria-labelledby={editing ? undefined : requestId}
              aria-label={editing ? 'Request edit access' : undefined}
              aria-describedby={failed ? errorId : undefined}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            {failed && (
              <div id={errorId} className="acct-group" role="alert">
                <p className="w-note w-note--loud is-error">Sorry, there is a problem with the service</p>
                <p className="w-note is-error">Try again later.</p>
              </div>
            )}
            <button ref={sendRef} type="button" className="ed-control acct-wide" disabled={sending} onClick={() => void send()}>
              Send request
            </button>
          </>
        )}
      </div>
    </StudioWindow>
  )
}
