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
 * on-demand idiom of ADR 0188: opening this window is the first moment any of that code is
 * needed.
 *
 * Precedent: Notion's and Figma's own sign-in, a small centred panel — the title, "Continue
 * with Google" and a thin "or" divider, then the email above one full-width primary
 * "Continue"; then "Check your email" with the one code field and a full-width "Sign in",
 * the two ways out as quiet text links under it — as the main session's brief for ADR 0236's
 * row T1 named it (2026-09-24), after the owner found the first build's window "highly
 * invented". The flow itself is the owner's ruling of 2026-09-23 (ADR 0236 §1 point 1 and
 * §5, the checkpoint's screen 1), grounded in
 * `reference/shared-projects-grounding-2026-09-23.md` part B (Better Auth's own email-code
 * and Google flows). The name step itself is the main session's own review instruction,
 * above, not a grounded claim.
 */
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import { useAccountContext } from '@/features/account/react/AccountContext'

export interface SignInWindowProps {
  open: boolean
  onClose: () => void
}

type Step = { kind: 'email' } | { kind: 'code'; email: string } | { kind: 'name' }

/** The code the server's email carries: six digits (`otpLength: 6`, `apps/share/src/auth.ts`). */
const CODE_LENGTH = 6

/** Something with text either side of an `@` — enough to send a code to. The browser's own
 *  `type="email"` check still runs on submit; this only decides when Continue wakes up. */
function looksLikeAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+$/.test(value.trim())
}

/** Only digits, at most six of them — so a code pasted with a space or a dash in it still
 *  fills the field, and Sign in wakes up at exactly six. */
function codeDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, CODE_LENGTH)
}

export function SignInWindow({ open, onClose }: SignInWindowProps) {
  const account = useAccountContext()
  const { showNotice } = useStudio()

  const [step, setStep] = useState<Step>({ kind: 'email' })
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Google's own failure is about its button, not the email field under it, so it has a
  // line of its own there.
  const [googleError, setGoogleError] = useState<string | null>(null)
  const emailFieldId = useId()
  const codeFieldId = useId()
  const nameFieldId = useId()
  const errorId = useId()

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
    setGoogleError(null)
  }, [open])

  // Focus follows the step. Each step has one field, and it takes the caret as its step
  // appears: the code field after Continue, the name field after the code, the email field
  // after "Use a different email". Otherwise the pressed button leaves the page (or greys
  // while the request runs) and the keyboard falls to <body>, out of an open dialog, which
  // the WAI-ARIA dialog pattern the window follows never allows (found in the browser,
  // 2026-09-24; ADR 0236, row T1). The first step is the window's own to focus
  // (`StudioWindow`), so an open leaves it alone. The idiom of Version history's "Name this
  // draft": a ref, and an effect that focuses it once it is on the page.
  const fieldRef = useRef<HTMLInputElement | null>(null)
  const googleRef = useRef<HTMLButtonElement | null>(null)
  const shownStep = useRef<Step['kind'] | null>(null)
  useEffect(() => {
    if (!open) {
      shownStep.current = null
      return
    }
    if (shownStep.current !== null && shownStep.current !== step.kind) fieldRef.current?.focus()
    shownStep.current = step.kind
  }, [open, step.kind])
  /** Back to the step's field when the step stays: a refusal is about what was typed there,
   *  and a new code goes there. Called once the request is over; a field never greys, so it
   *  can take the caret before the buttons wake up. */
  const refocusField = () => fieldRef.current?.focus()
  // Google's refusal is about its own button, which greyed while it ran: back there once it
  // has woken up again.
  useEffect(() => {
    if (googleError) googleRef.current?.focus()
  }, [googleError])

  const codeReady = code.length === CODE_LENGTH

  const continueWithGoogle = async () => {
    if (busy) return
    setBusy(true)
    setError(null)
    setGoogleError(null)
    const { signInWithGoogle } = await import('@/features/account/accountClient')
    const outcome = await signInWithGoogle(window.location.href)
    if (outcome.ok) {
      window.location.href = outcome.url
      return
    }
    setBusy(false)
    setGoogleError(outcome.message)
  }

  const sendCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (busy || !looksLikeAddress(trimmed)) return
    setBusy(true)
    setError(null)
    setGoogleError(null)
    const { sendSignInCode } = await import('@/features/account/accountClient')
    const outcome = await sendSignInCode(trimmed)
    setBusy(false)
    if (outcome.ok) {
      setStep({ kind: 'code', email: trimmed })
      setCode('')
    } else {
      setError(outcome.message)
      refocusField()
    }
  }

  const signIn = async (event: FormEvent<HTMLFormElement>, stepEmail: string) => {
    event.preventDefault()
    if (busy || code.length !== CODE_LENGTH) return
    setBusy(true)
    setError(null)
    const { signInWithCode } = await import('@/features/account/accountClient')
    const outcome = await signInWithCode(stepEmail, code)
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
      refocusField()
    }
  }

  // Enter in the code field presses Sign in, and only once the six digits are there —
  // the browser's own implicit submission, stated here so it holds whatever else the form
  // grows, and so a keyboard walk and a test can both prove it. `preventDefault` first, so
  // the browser's own submission never runs as well.
  const onCodeKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (codeReady && !busy) event.currentTarget.form?.requestSubmit()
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
      refocusField()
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
    refocusField()
  }

  // Under the field it is about; the field names it as its description, so a screen
  // reader hears the reason on the field as well as the moment it arrives.
  const errorLine = error && (
    <p id={errorId} className="w-note w-note--loud is-error" role="alert">
      {error}
    </p>
  )

  return (
    <StudioWindow open={open} title="Sign in to Katib Studio" onClose={onClose} variant="sign-in">
      {step.kind === 'email' && (
        <div className="acct-form">
          {account.google && (
            <>
              <button
                ref={googleRef}
                type="button"
                className="ed-control acct-wide"
                disabled={busy}
                onClick={() => void continueWithGoogle()}
              >
                Continue with Google
              </button>
              {googleError && (
                <p className="w-note w-note--loud is-error" role="alert">
                  {googleError}
                </p>
              )}
              <p className="w-meta acct-divider" aria-hidden="true">
                or
              </p>
            </>
          )}
          <form onSubmit={(event) => void sendCode(event)}>
            <div className="acct-group">
              <label className="w-label" htmlFor={emailFieldId}>
                Email
              </label>
              <input
                ref={fieldRef}
                id={emailFieldId}
                className="ed-input ed-input--well acct-field"
                type="email"
                autoComplete="email"
                value={email}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => setEmail(event.target.value)}
              />
              {errorLine}
            </div>
            <button
              type="submit"
              className="ed-control ed-control--primary acct-wide"
              disabled={busy || !looksLikeAddress(email)}
            >
              {busy ? 'Sending…' : 'Continue'}
            </button>
          </form>
        </div>
      )}
      {step.kind === 'code' && (
        <form className="acct-form" onSubmit={(event) => void signIn(event, step.email)}>
          <div className="acct-group">
            <h3 className="w-view-title acct-heading">Check your email</h3>
            <p className="w-note">We sent a 6-digit code to {step.email}.</p>
          </div>
          <div className="acct-group">
            <label className="w-label" htmlFor={codeFieldId}>
              Code
            </label>
            <input
              ref={fieldRef}
              id={codeFieldId}
              className="ed-input ed-input--well acct-field acct-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => setCode(codeDigits(event.target.value))}
              onKeyDown={onCodeKeyDown}
            />
            {errorLine}
          </div>
          <button type="submit" className="ed-control ed-control--primary acct-wide" disabled={busy || !codeReady}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="acct-links">
            <button type="button" className="ed-link" disabled={busy} onClick={() => void resend(step.email)}>
              Send a new code
            </button>
            <button
              type="button"
              className="ed-link"
              disabled={busy}
              onClick={() => {
                setStep({ kind: 'email' })
                setCode('')
                setError(null)
              }}
            >
              Use a different email
            </button>
          </p>
        </form>
      )}
      {step.kind === 'name' && (
        <form className="acct-form" onSubmit={(event) => void saveName(event)}>
          <div className="acct-group">
            <label className="w-label" htmlFor={nameFieldId}>
              Your name
            </label>
            <input
              ref={fieldRef}
              id={nameFieldId}
              className="ed-input ed-input--well acct-field"
              type="text"
              dir="auto"
              autoComplete="name"
              value={newName}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => setNewName(event.target.value)}
            />
            {errorLine}
          </div>
          <button type="submit" className="ed-control ed-control--primary acct-wide" disabled={busy || newName.trim() === ''}>
            {busy ? 'Saving…' : 'Continue'}
          </button>
        </form>
      )}
    </StudioWindow>
  )
}
