/**
 * SIGN IN (S-4; rebuilt from its pattern records by ADR 0237 C-2) — a dialog over the work, as
 * tldraw signs a person in without taking them away from it, on the studio's `StudioWindow`
 * (its title bar holds the heading and the "Close" control). One flow for a known address and
 * a new one, as tldraw's: there is no separate sign-up, so the record's "Don’t have an
 * account? / Sign up" line is left out.
 *
 *   · The email step: "Continue with Google" then "or" when the server offers Google (Google
 *     above the email path), the "Email address" field, "Continue", and the two errors under
 *     the field (empty; not an address). The form is `noValidate`, so the browser's own
 *     bubble never speaks before the record's words do.
 *   · The code step, `EmailCodeStep.tsx`, the account window's too: "Check your email", the
 *     address with "Edit email address" beside it, "Enter the code", "Continue", "Didn’t
 *     receive a code?" and "Resend" with its 30-second countdown, and the errors of rows 17
 *     to 21.
 *   · The first-time step, only after a first sign-in by code that made the account (Better
 *     Auth's email-code sign-up asks for no name; a fresh account's `user.name` is `''`):
 *     "Fill in missing fields", its line, "Full name", "Continue", and the error when it is
 *     empty. Google sign-in never reaches it: it carries a name, and the page goes to Google
 *     and back for it (`continueWithGoogle`).
 *
 * The person is signed in the moment the code is right; the window closes itself once nothing
 * more is needed, and the person is where they were. Enter submits each step. Focus moves into
 * each step's field as the step appears, and back to the field after an answer that keeps the
 * step, so the keyboard never falls to <body> out of an open dialog (ADR 0236, row T1). The
 * first step is the window's own to focus (`StudioWindow`).
 *
 * A failure that is the service's, not the person's (the network, a code that cannot be sent,
 * Google refusing, a name that cannot be saved) shows `a-problem-with-the-service.md`'s two
 * elements where the failed action is, linked to its control by `aria-describedby`: the
 * Google button, the email field (any refusal but a bad address), and the name field. The
 * person's own mistakes keep their own words (an empty field, a bad address).
 *
 * Every endpoint call is a dynamic `import('@/features/account/accountClient')`, the
 * on-demand idiom of ADR 0188: opening this window is the first moment any of that code is
 * needed.
 *
 * Precedent: the sign-in of tldraw, GOV.UK, Auth0 and Clerk, and GOV.UK's own words for a
 * service-side failure, copied from
 * `docs/studio/reference/patterns/sign-in-with-an-emailed-code.md`,
 * `docs/studio/reference/patterns/sign-in-with-google.md`,
 * `docs/studio/reference/patterns/sign-in-when-an-app-works-signed-out.md`,
 * `docs/studio/reference/patterns/first-time-name.md` and
 * `docs/studio/reference/patterns/a-problem-with-the-service.md` (ADR 0237).
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { autoDir } from '@katib/ui'
import { StudioWindow } from '@/shared/StudioWindow'
import { GoogleGIcon } from '@/shared/icons'
import { useAccountContext } from '@/features/account/react/AccountContext'
import type { ActionOutcome } from '@/features/account/accountClient'
import { EmailCodeStep } from './EmailCodeStep'
import { submitOnEnter } from './submitOnEnter'

export interface SignInWindowProps {
  open: boolean
  onClose: () => void
}

type Step = { kind: 'email' } | { kind: 'code'; email: string } | { kind: 'name' }

/** Which of the record's two errors shows under the email field; 'service' is
 *  `a-problem-with-the-service.md`, any refusal that is not the address's own format. */
type EmailError = 'empty' | 'format' | 'service'

/** Something with text either side of an `@`, and no space: an address to send a code to. */
function looksLikeAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+$/.test(value.trim())
}

export function SignInWindow({ open, onClose }: SignInWindowProps) {
  const account = useAccountContext()

  const [step, setStep] = useState<Step>({ kind: 'email' })
  const [email, setEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)
  const [emailError, setEmailError] = useState<EmailError | null>(null)
  const [nameMissing, setNameMissing] = useState(false)
  // `a-problem-with-the-service.md`, at the Google button and the name field — the email
  // field's own service failure lives in `emailError` (its 'service' case) since it shares
  // that field's one error slot.
  const [nameFailed, setNameFailed] = useState(false)
  const [googleFailed, setGoogleFailed] = useState(false)
  const emailFieldId = useId()
  const nameFieldId = useId()
  const errorId = useId()
  const googleErrorId = useId()

  // Every reopen starts at the same first step — a stale typed code, or a half-typed
  // name, from a session the writer already gave up on must never greet them again.
  useEffect(() => {
    if (open) return
    setStep({ kind: 'email' })
    setEmail('')
    setNewName('')
    setBusy(false)
    setEmailError(null)
    setNameMissing(false)
    setNameFailed(false)
    setGoogleFailed(false)
  }, [open])

  // Focus follows the step. Each step has one field, and it takes the caret as its step
  // appears: the code field after Continue (`EmailCodeStep` focuses its own), the name field
  // after the code, the email field after "Edit email address". Otherwise the pressed button
  // leaves the page and the keyboard falls to <body>, out of an open dialog, which the
  // WAI-ARIA dialog pattern the window follows never allows (found in the browser,
  // 2026-09-24; ADR 0236, row T1). The first step is the window's own to focus
  // (`StudioWindow`), so an open leaves it alone. The idiom of Version history's "Name this
  // draft": a ref, and an effect that focuses it once it is on the page.
  const fieldRef = useRef<HTMLInputElement | null>(null)
  const shownStep = useRef<Step['kind'] | null>(null)
  useEffect(() => {
    if (!open) {
      shownStep.current = null
      return
    }
    if (shownStep.current !== null && shownStep.current !== step.kind) fieldRef.current?.focus()
    shownStep.current = step.kind
  }, [open, step.kind])
  /** Back to the step's field when the step stays: an error is about what was typed there,
   *  and a new code goes there. */
  const refocusField = () => fieldRef.current?.focus()

  const continueWithGoogle = async () => {
    if (busy) return
    setBusy(true)
    setGoogleFailed(false)
    const { signInWithGoogle } = await import('@/features/account/accountClient')
    const outcome = await signInWithGoogle(window.location.href)
    if (outcome.ok) {
      window.location.href = outcome.url
      return
    }
    setBusy(false)
    setGoogleFailed(true)
  }

  const sendCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const trimmed = email.trim()
    if (trimmed === '' || !looksLikeAddress(trimmed)) {
      setEmailError(trimmed === '' ? 'empty' : 'format')
      refocusField()
      return
    }
    setBusy(true)
    setEmailError(null)
    const { sendSignInCode } = await import('@/features/account/accountClient')
    const outcome = await sendSignInCode(trimmed)
    setBusy(false)
    if (outcome.ok) {
      setStep({ kind: 'code', email: trimmed })
      return
    }
    setEmailError(outcome.refusal === 'invalid-email' ? 'format' : 'service')
    refocusField()
  }

  /** The code step's check: a right code signs the person in; a first account goes on to its
   *  name, anyone else is where they were, the window closed. */
  const checkCode = async (stepEmail: string, code: string): Promise<ActionOutcome> => {
    const { signInWithCode } = await import('@/features/account/accountClient')
    const outcome = await signInWithCode(stepEmail, code)
    if (!outcome.ok) return outcome
    account.refresh()
    if (outcome.person.name.trim() === '') setStep({ kind: 'name' })
    else onClose()
    return { ok: true }
  }

  const resendCode = async (stepEmail: string): Promise<ActionOutcome> => {
    const { sendSignInCode } = await import('@/features/account/accountClient')
    return sendSignInCode(stepEmail)
  }

  const editEmail = () => {
    setStep({ kind: 'email' })
    setEmailError(null)
  }

  const saveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const trimmed = newName.trim()
    if (trimmed === '') {
      setNameMissing(true)
      refocusField()
      return
    }
    setBusy(true)
    setNameMissing(false)
    setNameFailed(false)
    const { updateName } = await import('@/features/account/accountClient')
    const outcome = await updateName(trimmed)
    setBusy(false)
    if (outcome.ok) {
      account.refresh()
      onClose()
    } else {
      setNameFailed(true)
      refocusField()
    }
  }

  return (
    <StudioWindow open={open} title="Sign in to Katib Studio" onClose={onClose} variant="sign-in">
      {step.kind === 'email' && (
        <div className="acct-form">
          {account.google && (
            <>
              <button
                type="button"
                className="ed-control acct-wide acct-google-btn"
                aria-describedby={googleFailed ? googleErrorId : undefined}
                onClick={() => void continueWithGoogle()}
              >
                <GoogleGIcon />
                Continue with Google
              </button>
              {googleFailed && (
                <div id={googleErrorId} className="acct-group" role="alert">
                  <p className="w-note w-note--loud is-error">Sorry, there is a problem with the service</p>
                  <p className="w-note is-error">Try again later.</p>
                </div>
              )}
              <p className="w-meta acct-divider" aria-hidden="true">
                or
              </p>
            </>
          )}
          <form noValidate onSubmit={(event) => void sendCode(event)}>
            <div className="acct-group">
              <label className="w-label" htmlFor={emailFieldId}>
                Email address
              </label>
              <input
                ref={fieldRef}
                id={emailFieldId}
                className="ed-input ed-input--well acct-field"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                aria-describedby={emailError ? errorId : undefined}
                onChange={(event) => setEmail(event.target.value)}
                onKeyDown={submitOnEnter}
              />
              {emailError === 'service' ? (
                <div id={errorId} className="acct-group" role="alert">
                  <p className="w-note w-note--loud is-error">Sorry, there is a problem with the service</p>
                  <p className="w-note is-error">Try again later.</p>
                </div>
              ) : (
                emailError && (
                  <p id={errorId} className="w-note w-note--loud is-error" role="alert">
                    {emailError === 'empty'
                      ? 'Enter your email address'
                      : 'Enter an email address in the correct format, like name@example.com'}
                  </p>
                )
              )}
            </div>
            <button type="submit" className="ed-control ed-control--primary acct-wide">
              Continue
            </button>
          </form>
        </div>
      )}
      {step.kind === 'code' && (
        <div className="acct-form">
          <EmailCodeStep
            email={step.email}
            check={(code) => checkCode(step.email, code)}
            resend={() => resendCode(step.email)}
            onEdit={editEmail}
          />
        </div>
      )}
      {step.kind === 'name' && (
        <form noValidate className="acct-form" onSubmit={(event) => void saveName(event)}>
          <div className="acct-group">
            <h3 className="w-view-title acct-heading">Fill in missing fields</h3>
            <p className="w-note">Please fill in the remaining details to continue.</p>
          </div>
          <div className="acct-group">
            <label className="w-label" htmlFor={nameFieldId}>
              Full name
            </label>
            <input
              ref={fieldRef}
              id={nameFieldId}
              className="ed-input ed-input--well acct-field"
              type="text"
              {...autoDir(newName)}
              autoComplete="name"
              value={newName}
              aria-describedby={nameMissing || nameFailed ? errorId : undefined}
              onChange={(event) => setNewName(event.target.value)}
              onKeyDown={submitOnEnter}
            />
            {nameFailed ? (
              <div id={errorId} className="acct-group" role="alert">
                <p className="w-note w-note--loud is-error">Sorry, there is a problem with the service</p>
                <p className="w-note is-error">Try again later.</p>
              </div>
            ) : (
              nameMissing && (
                <p id={errorId} className="w-note w-note--loud is-error" role="alert">
                  Enter your full name
                </p>
              )
            )}
          </div>
          <button type="submit" className="ed-control ed-control--primary acct-wide">
            Continue
          </button>
        </form>
      )}
    </StudioWindow>
  )
}
