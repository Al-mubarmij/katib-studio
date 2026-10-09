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
 *   · No name step (S-18; `first-time-name.md` step 1): a first sign-in that makes the account
 *     asks no name at the door, as Google's visitor is never asked one; the account shows its
 *     address until the person names it in Manage account (`account-menu.md` row 4).
 *
 * An invitation whose own Open could not sign in (`useProjectLink.ts`) opens this window at the
 * code step for the invited address, the code already sent, never the address field
 * (`sign-in-with-an-emailed-code.md` step 7); when that code could not be sent, at the email
 * step with the address in it and the service's two lines. Share pressed signed out opens it so
 * that "Continue with Google" returns to this page carrying the document Share was pressed in
 * (`?share=`, `useAccountState.ts`), and Share opens again once the person is back (tldraw
 * keeps the page it signs in from; `sign-in-with-google.md` step 3).
 *
 * The person is signed in the moment the code is right; the window closes itself, and the
 * person is where they were. Enter submits each step. Focus moves into
 * each step's field as the step appears, and back to the field after an answer that keeps the
 * step, so the keyboard never falls to <body> out of an open dialog (ADR 0236, row T1). The
 * email step is the window's own to focus (`StudioWindow`); a window that opens at the code step
 * puts the caret in the code field after it.
 *
 * A failure that is the service's, not the person's (the network, a code that cannot be sent,
 * Google refusing) shows `a-problem-with-the-service.md`'s two elements where the failed action
 * is, linked to its control by `aria-describedby`: the Google button and the email field (any
 * refusal but a bad address). The person's own mistakes keep their own words (an empty field, a
 * bad address).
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
import { StudioWindow } from '@/shared/StudioWindow'
import { GoogleGIcon } from '@/shared/icons'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { shareReturnAddress, type SignInReason } from '@/features/account/react/useAccountState'
import type { ActionOutcome } from '@/features/account/accountClient'
import { useCompactShell } from '@/shared/useCompactShell'
import { PhoneField } from '@/shared/phone/controls'
import { EmailCodeStep } from './EmailCodeStep'
import { submitOnEnter } from './submitOnEnter'

export interface SignInWindowProps {
  open: boolean
  onClose: () => void
}

type Step = { kind: 'email' } | { kind: 'code'; email: string }

/** Which of the record's two errors shows under the email field; 'service' is
 *  `a-problem-with-the-service.md`, any refusal that is not the address's own format. */
type EmailError = 'empty' | 'format' | 'service'

/** Something with text either side of an `@`, and no space: an address to send a code to. */
function looksLikeAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+$/.test(value.trim())
}

export function SignInWindow({ open, onClose }: SignInWindowProps) {
  const account = useAccountContext()
  const isCompact = useCompactShell()

  const [step, setStep] = useState<Step>({ kind: 'email' })
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [emailError, setEmailError] = useState<EmailError | null>(null)
  // `a-problem-with-the-service.md`, at the Google button — the email field's own service
  // failure lives in `emailError` (its 'service' case) since it shares that field's one error
  // slot.
  const [googleFailed, setGoogleFailed] = useState(false)
  const emailFieldId = useId()
  const errorId = useId()
  const googleErrorId = useId()

  // Every reopen starts at the same first step — a stale typed code from a session the writer
  // already gave up on must never greet them again.
  useEffect(() => {
    if (open) return
    setStep({ kind: 'email' })
    setEmail('')
    setBusy(false)
    setEmailError(null)
    setGoogleFailed(false)
  }, [open])

  // An invitation's address (S-18): the window opens at the code step for it, the code already
  // sent, or at the email step with the address in it when the code could not be sent. Set while
  // rendering, React's way of adjusting state to a new prop, so the window never shows the
  // email step first.
  const reason = open ? account.signInReason : null
  const [shownReason, setShownReason] = useState<SignInReason | null>(null)
  if (reason !== shownReason) {
    setShownReason(reason)
    if (reason?.kind === 'invited') {
      // The address stands in its field behind the code step, as it does after Continue, so
      // "Edit email address" goes back to it.
      setEmail(reason.email)
      if (reason.codeSent) {
        setStep({ kind: 'code', email: reason.email })
      } else {
        setStep({ kind: 'email' })
        setEmailError('service')
      }
    }
  }

  // Focus follows the step. Each step has one field, and it takes the caret as its step
  // appears: the code field after Continue (`EmailCodeStep` focuses its own), the email field
  // after "Edit email address". Otherwise the pressed button leaves the page and the keyboard
  // falls to <body>, out of an open dialog, which the WAI-ARIA dialog pattern the window
  // follows never allows (found in the browser, 2026-09-24; ADR 0236, row T1). The email step
  // is the window's own to focus (`StudioWindow`), so an open there leaves it alone; an open at
  // the code step (S-18) puts the caret in the code field after the window's own first focus,
  // which lands on "Edit email address", that step's first control. This effect runs after
  // `StudioWindow`'s, its child's. The idiom of Version history's "Name this draft": a ref, and
  // an effect that focuses it once it is on the page.
  const fieldRef = useRef<HTMLInputElement | null>(null)
  const shownStep = useRef<Step['kind'] | null>(null)
  useEffect(() => {
    if (!open) {
      shownStep.current = null
      return
    }
    if (shownStep.current === null ? step.kind === 'code' : shownStep.current !== step.kind) fieldRef.current?.focus()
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
    const returnTo = reason?.kind === 'share' ? shareReturnAddress(window.location.href, reason.documentId) : window.location.href
    const outcome = await signInWithGoogle(returnTo)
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

  /** The code step's check: a right code signs the person in, new account or not, and they are
   *  where they were, the window closed; nothing more is asked (S-18). */
  const checkCode = async (stepEmail: string, code: string): Promise<ActionOutcome> => {
    const { signInWithCode } = await import('@/features/account/accountClient')
    const outcome = await signInWithCode(stepEmail, code)
    if (!outcome.ok) return outcome
    account.refresh()
    onClose()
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

  return (
    // On a phone its bar is "Cancel" and the title (the phone design's Part 8, mock 77): a form
    // not yet sent, whose steps' Continue is a full-width button in the body.
    <StudioWindow open={open} title="Sign in to Katib Studio" onClose={onClose} variant="sign-in" phone={{ cancel: onClose, close: null }}>
      {step.kind === 'email' && (
        <div className="acct-form">
          {/* What an account is for (the record's row 8, tldraw's line; ADR 0248 point 2). */}
          <p className="w-note">Create a free account to save your projects and share them.</p>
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
              {isCompact ? (
                <PhoneField
                  inputRef={fieldRef}
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={setEmail}
                  countId={emailError ? errorId : undefined}
                  onReturn={() => fieldRef.current?.form?.requestSubmit()}
                />
              ) : (
                <>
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
                </>
              )}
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
            fieldRef={fieldRef}
          />
        </div>
      )}
    </StudioWindow>
  )
}
