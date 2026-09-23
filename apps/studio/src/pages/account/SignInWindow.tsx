/**
 * SIGN IN (S-4) — a `StudioWindow` variant, the idiom Preferences, Help and Write
 * together already share. An email field ("Continue with Google" above it when the
 * server offers Google), then a six-digit code field, then — only the first time,
 * only for a code sign-in — one more step asking the person's name, because Better
 * Auth's own email-code sign-up asks for no name at all (checked live: a fresh
 * account's `user.name` is `''`), and a blank name is what a corner or an invitation
 * would otherwise show. Added on the main session's own review of this unit
 * (2026-09-23), which named Notion and Figma as both asking for a name right after a
 * first email sign-in — not a claim in the grounding this window otherwise cites, a
 * live instruction on its own terms (ADR 0222 §2). Google sign-in never reaches this
 * step: it carries a real name already, and the whole page redirects away and back for
 * it (`continueWithGoogle` below), landing on a fresh mount with a non-empty name.
 *
 * The person is signed in the instant the code is accepted; the window closes itself
 * once nothing more is needed — there is no "you're in" screen to click past.
 *
 * Every endpoint call is a dynamic `import('@/features/account/accountClient')`, the
 * same on-demand idiom `CoWritingWindow.tsx`'s own hook uses for its engine: opening
 * this window is the first moment any of that code is needed.
 *
 * Precedent: the owner's own ruling (2026-09-23) that sign-in follows Google Docs' own
 * account control and sign-in, and Notion's/Figma's own account settings — ADR 0236 §1
 * point 1 and §5, the checkpoint's screen 1; grounded in
 * `reference/shared-projects-grounding-2026-09-23.md` part B (sign-in on Cloudflare —
 * Better Auth's own email-code and Google flows) and part A (the three products' own
 * share/account surfaces). The name step itself is the main session's own review
 * instruction, above, not a grounded claim.
 */
import { useEffect, useId, useState, type FormEvent } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import { useAccountContext } from '@/features/account/react/AccountContext'

export interface SignInWindowProps {
  open: boolean
  onClose: () => void
}

type Step = { kind: 'email' } | { kind: 'code'; email: string } | { kind: 'name' }

export function SignInWindow({ open, onClose }: SignInWindowProps) {
  const account = useAccountContext()
  const { showNotice } = useStudio()

  const [step, setStep] = useState<Step>({ kind: 'email' })
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const emailFieldId = useId()
  const codeFieldId = useId()
  const nameFieldId = useId()

  // Every reopen starts at the same first step — a stale typed code, or a half-typed
  // name, from a session the writer already gave up on must never greet them again.
  useEffect(() => {
    if (open) return
    setStep({ kind: 'email' })
    setEmail('')
    setCode('')
    setNewName('')
    setBusy(false)
    setError(null)
  }, [open])

  const continueWithGoogle = async () => {
    if (busy) return
    setBusy(true)
    setError(null)
    const { signInWithGoogle } = await import('@/features/account/accountClient')
    const outcome = await signInWithGoogle(window.location.href)
    if (outcome.ok) {
      window.location.href = outcome.url
      return
    }
    setBusy(false)
    setError(outcome.message)
  }

  const sendCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (busy || trimmed === '') return
    setBusy(true)
    setError(null)
    const { sendSignInCode } = await import('@/features/account/accountClient')
    const outcome = await sendSignInCode(trimmed)
    setBusy(false)
    if (outcome.ok) {
      setStep({ kind: 'code', email: trimmed })
      setCode('')
    } else {
      setError(outcome.message)
    }
  }

  const signIn = async (event: FormEvent<HTMLFormElement>, stepEmail: string) => {
    event.preventDefault()
    const trimmed = code.trim()
    if (busy || trimmed === '') return
    setBusy(true)
    setError(null)
    const { signInWithCode } = await import('@/features/account/accountClient')
    const outcome = await signInWithCode(stepEmail, trimmed)
    setBusy(false)
    if (outcome.ok) {
      account.refresh()
      // Better Auth's own email-code sign-up asks for no name — a fresh account's
      // name is empty, and the corner and any future invitation need a real one.
      if (outcome.person.name.trim() === '') {
        setStep({ kind: 'name' })
      } else {
        onClose()
      }
    } else {
      setError(outcome.message)
    }
  }

  const saveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = newName.trim()
    if (busy || trimmed === '') return
    setBusy(true)
    setError(null)
    const { updateName } = await import('@/features/account/accountClient')
    const outcome = await updateName(trimmed)
    setBusy(false)
    if (outcome.ok) {
      account.refresh()
      onClose()
    } else {
      setError(outcome.message)
    }
  }

  const resend = async (stepEmail: string) => {
    if (busy) return
    setBusy(true)
    setError(null)
    const { sendSignInCode } = await import('@/features/account/accountClient')
    const outcome = await sendSignInCode(stepEmail)
    setBusy(false)
    if (outcome.ok) showNotice(infoNotice('The code was sent again.'))
    else setError(outcome.message)
  }

  return (
    <StudioWindow open={open} title="Sign in" onClose={onClose} variant="sign-in">
      {step.kind === 'email' && (
        <div className="acct-form">
          {account.google && (
            <>
              <button type="button" className="ed-control" disabled={busy} onClick={() => void continueWithGoogle()}>
                Continue with Google
              </button>
              <p className="w-meta acct-divider" aria-hidden="true">
                or
              </p>
            </>
          )}
          <form onSubmit={(event) => void sendCode(event)}>
            <label className="w-label" htmlFor={emailFieldId}>
              Email
            </label>
            <input
              id={emailFieldId}
              className="ed-input ed-input--well"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            {error && (
              <p className="w-note w-note--loud" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="ed-control" disabled={busy || email.trim() === ''}>
              {busy ? 'Sending…' : 'Continue'}
            </button>
          </form>
        </div>
      )}
      {step.kind === 'code' && (
        <form className="acct-form" onSubmit={(event) => void signIn(event, step.email)}>
          <p className="w-note">We sent a code to {step.email}.</p>
          <label className="w-label" htmlFor={codeFieldId}>
            Code
          </label>
          <input
            id={codeFieldId}
            className="ed-input ed-input--well"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
          {error && (
            <p className="w-note w-note--loud" role="alert">
              {error}
            </p>
          )}
          <div className="acct-form-row">
            <button type="submit" className="ed-control" disabled={busy || code.trim() === ''}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <button type="button" className="ed-control" disabled={busy} onClick={() => void resend(step.email)}>
              Send it again
            </button>
          </div>
          <button
            type="button"
            className="ed-control"
            disabled={busy}
            onClick={() => {
              setStep({ kind: 'email' })
              setCode('')
              setError(null)
            }}
          >
            Use a different email
          </button>
        </form>
      )}
      {step.kind === 'name' && (
        <form className="acct-form" onSubmit={(event) => void saveName(event)}>
          <label className="w-label" htmlFor={nameFieldId}>
            Your name
          </label>
          <input
            id={nameFieldId}
            className="ed-input ed-input--well"
            type="text"
            dir="auto"
            autoComplete="name"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
          {error && (
            <p className="w-note w-note--loud" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="ed-control" disabled={busy || newName.trim() === ''}>
            {busy ? 'Saving…' : 'Continue'}
          </button>
        </form>
      )}
    </StudioWindow>
  )
}
