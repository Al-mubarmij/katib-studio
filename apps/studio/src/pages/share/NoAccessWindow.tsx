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
 * Precedent: Google Docs' own "You need access" page with its "Request access" button and
 * its "Switch account" link beside the signed-in address, and Notion's "No access" state
 * that notifies the page's editors (`reference/shared-projects-grounding-2026-09-23.md`
 * part A §3 and §9), as the owner passed it on 2026-09-23 (ADR 0236 §1 points 2 and 10, the
 * checkpoint's screen 6). Its form is the account windows' (`account.css`, ADR 0236's row
 * T1): one full-width primary button, an error in the error ink above it, and the account
 * windows' own quiet text link under it (`acct-links`, `SignInWindow.tsx`'s idiom) for the
 * second way out.
 */
import { useEffect, useRef, useState } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import { focusableWithin } from '@/shared/focusableWithin'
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

  // Focus follows the step, the account windows' rule (ADR 0236, row T1). Request access
  // greys while it runs, and once the request is sent it leaves the page with nothing in its
  // place: the keyboard goes to the window's one control left, its Close, rather than falling
  // to <body> out of an open dialog. A refusal puts it back on Request access, to try again.
  const formRef = useRef<HTMLDivElement | null>(null)
  const requestRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    if (state === 'sent') {
      const dialog = formRef.current?.closest<HTMLElement>('[role="dialog"]')
      if (dialog) focusableWithin(dialog)[0]?.focus()
    } else if (state === 'ready' && error) {
      requestRef.current?.focus()
    }
  }, [state, error])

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

  // The second way out Google Docs' own page gives beside "Request access": leave this
  // account, and land on Sign in. Closing first (rather than leaving it open behind Sign
  // in) matches every other in-window close (`StudioWindow`'s own give-back). Signed out,
  // `useProjectLink` re-checks the held link the instant a new person signs in
  // (`checkedFor`, keyed on the person's id rather than a flag) — this window reopens on
  // its own if the next person has no access either.
  const switchAccount = () => {
    if (state === 'sending') return
    onClose()
    void account.signOut()
    account.openSignIn()
  }

  return (
    <StudioWindow open={open} title="You need access" onClose={onClose} variant="no-access">
      <div className="acct-form" ref={formRef}>
        {state === 'sent' ? (
          <p className="w-note w-note--loud" role="status">
            Request sent. You will get an email if it is approved.
          </p>
        ) : (
          <>
            <p className="w-note w-note--loud">Ask for access, or sign in with an account that has it.</p>
            {person && <p className="w-meta">You are signed in as {person.email}.</p>}
            {error && (
              <p className="w-note w-note--loud is-error" role="alert">
                {error}
              </p>
            )}
            <button
              ref={requestRef}
              type="button"
              className="ed-control ed-control--primary acct-wide"
              disabled={state === 'sending'}
              onClick={() => void request()}
            >
              {state === 'sending' ? 'Sending…' : 'Request access'}
            </button>
          </>
        )}
        <p className="acct-links">
          <button type="button" className="ed-link" disabled={state === 'sending'} onClick={switchAccount}>
            Switch account
          </button>
        </p>
      </div>
    </StudioWindow>
  )
}
