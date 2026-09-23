/**
 * YOU NEED ACCESS (S-5) — a `StudioWindow` variant, opened when someone signed in opens a
 * shared project's link (`?project=`, `features/sharing/react/useProjectLink.ts`) and the
 * server says they have no role on it and the link gives none. It says which account they are
 * signed in with and offers "Request access"; the owner and every editor then get an email and
 * see the request in their Share dialog. Once sent, the window says so and nothing more.
 *
 * Every call to the server is a dynamic `import('@/features/sharing/sharingClient')`, the
 * account windows' idiom (ADR 0188).
 *
 * Precedent: Google Docs' own "You need access" page with its "Request access" button, and
 * Notion's "No access" state that notifies the page's editors
 * (`reference/shared-projects-grounding-2026-09-23.md` part A §3 and §9), as the owner passed
 * it on 2026-09-23 (ADR 0236 §1 points 2 and 10, the checkpoint's screen 6).
 */
import { useEffect, useState } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import { useAccountContext } from '@/features/account/react/AccountContext'

export interface NoAccessWindowProps {
  open: boolean
  onClose: () => void
  /** The project the link named. */
  projectId: string | null
}

export function NoAccessWindow({ open, onClose, projectId }: NoAccessWindowProps) {
  const account = useAccountContext()
  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const [state, setState] = useState<'ready' | 'sending' | 'sent'>('ready')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) return
    setState('ready')
    setError(null)
  }, [open])

  const request = async () => {
    if (!projectId || state !== 'ready') return
    setState('sending')
    setError(null)
    const { requestAccess } = await import('@/features/sharing/sharingClient')
    const outcome = await requestAccess(projectId)
    if (outcome.ok) {
      setState('sent')
    } else {
      setState('ready')
      setError(outcome.message)
    }
  }

  return (
    <StudioWindow open={open} title="You need access" onClose={onClose} variant="no-access">
      <div className="share-form">
        {state === 'sent' ? (
          <p className="w-note w-note--loud" role="status">
            Request sent. You will get an email if it is approved.
          </p>
        ) : (
          <>
            <p className="w-note w-note--loud">Ask for access, or sign in with an account that has it.</p>
            {person && <p className="w-meta">You are signed in as {person.email}.</p>}
            {error && (
              <p className="w-note w-note--loud" role="alert">
                {error}
              </p>
            )}
            <button type="button" className="ed-control" disabled={state === 'sending'} onClick={() => void request()}>
              {state === 'sending' ? 'Sending…' : 'Request access'}
            </button>
          </>
        )}
      </div>
    </StudioWindow>
  )
}
