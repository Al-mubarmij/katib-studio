/**
 * THE CODE STEP (ADR 0237 C-2) — the one place the studio asks for a code sent by email: the
 * sign-in window's second step (`SignInWindow.tsx`), and the change of address in the account
 * window (`AccountWindow.tsx`), which One Login sends to this same code step. Mounted only when
 * its caller is at that step.
 *
 * "Check your email"; the address the code went to, with "Edit email address" beside it, which
 * goes back to the step before; the field "Enter the code" (a number keyboard, the device's
 * one-time-code autofill, only the digits kept, at most six, as tldraw keeps them);
 * "Continue"; then "Didn’t receive a code?" and "Resend", which reads "Resend ([seconds])" for
 * 30 seconds after each new code while it cannot be pressed (tldraw). The errors under the
 * field are the server's answers in the record's words: empty, not six digits, wrong (the field
 * is emptied, as tldraw empties it), out of date (a new code is sent at once, as the record's
 * words say, and the countdown starts), too many wrong tries. A check or a Resend the service
 * itself could not answer — its failure, not the person's — shows `a-problem-with-the-service.md`'s
 * two elements instead, in the same slot, `aria-describedby` still naming it.
 *
 * The field takes the caret when the step appears, and again after every answer that keeps the
 * step, so the keyboard never falls to <body> out of the open dialog (ADR 0236, row T1). Enter
 * in the field submits the step.
 *
 * Precedent: the code step of tldraw, GOV.UK, Auth0 and Clerk, and GOV.UK's own words for a
 * service-side failure, copied from
 * `docs/studio/reference/patterns/sign-in-with-an-emailed-code.md` rows 9 to 21 and
 * `docs/studio/reference/patterns/a-problem-with-the-service.md` (ADR 0237).
 */
import { useEffect, useId, useRef, useState, type FormEvent, type MutableRefObject } from 'react'
import type { ActionOutcome } from '@/features/account/accountClient'
import { submitOnEnter } from './submitOnEnter'

/** The code the server's email carries: six digits (`otpLength: 6`, `apps/share/src/auth.ts`). */
const CODE_LENGTH = 6

/** How long "Resend" waits after a new code is sent (tldraw). */
const RESEND_WAIT_SECONDS = 30

/** 'service' is `a-problem-with-the-service.md`: a check or a resend the service itself
 *  could not answer, never the person's own mistake. */
type CodeError = 'empty' | 'digits' | 'wrong' | 'expired' | 'too-many' | 'service'

/** Only the digits, at most six — so a code pasted with a space or a dash in it still fills the field. */
function codeDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, CODE_LENGTH)
}

export interface EmailCodeStepProps {
  /** The address the code went to. */
  email: string
  /** Checks the six digits. On a right code the caller moves on (signs in, or changes the
   *  address) before answering. */
  check: (code: string) => Promise<ActionOutcome>
  /** Sends a new code to the same address. */
  resend: () => Promise<ActionOutcome>
  /** "Edit email address": back to the step that took the address. */
  onEdit: () => void
  /** The code field, for a caller whose window opens at this step (S-18) and puts the caret in
   *  it after the window's own first focus; the step keeps its own otherwise. */
  fieldRef?: MutableRefObject<HTMLInputElement | null>
}

export function EmailCodeStep({ email, check, resend, onEdit, fieldRef: callerFieldRef }: EmailCodeStepProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<CodeError | null>(null)
  const [busy, setBusy] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const fieldId = useId()
  const errorId = useId()
  const ownFieldRef = useRef<HTMLInputElement | null>(null)
  const fieldRef = callerFieldRef ?? ownFieldRef

  // The step appears after a press whose control leaves the page: the field takes the caret.
  // (`fieldRef` is one ref for the step's life, the caller's or its own.)
  useEffect(() => {
    fieldRef.current?.focus()
  }, [fieldRef])

  // "Resend ([seconds])": one second at a time, down to "Resend".
  useEffect(() => {
    if (resendIn <= 0) return
    const tick = setTimeout(() => setResendIn((left) => left - 1), 1000)
    return () => clearTimeout(tick)
  }, [resendIn])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    if (code === '' || code.length !== CODE_LENGTH) {
      setError(code === '' ? 'empty' : 'digits')
      fieldRef.current?.focus()
      return
    }
    setBusy(true)
    setError(null)
    const outcome = await check(code)
    if (outcome.ok) {
      setBusy(false)
      return
    }
    if (outcome.refusal === 'wrong-code') {
      setError('wrong')
      setCode('')
    } else if (outcome.refusal === 'expired-code') {
      const sent = await resend()
      // The record's row 20 says a new code was sent — true only when it was; the service
      // failing to resend it too is the bigger failure, and takes over the slot.
      if (sent.ok) {
        setError('expired')
        setResendIn(RESEND_WAIT_SECONDS)
      } else {
        setError('service')
      }
    } else if (outcome.refusal === 'too-many-tries') {
      setError('too-many')
    } else {
      setError('service')
    }
    setBusy(false)
    fieldRef.current?.focus()
  }

  const sendAgain = async () => {
    if (busy || resendIn > 0) return
    setBusy(true)
    const outcome = await resend()
    setBusy(false)
    if (outcome.ok) {
      setError(null)
      setResendIn(RESEND_WAIT_SECONDS)
    } else {
      setError('service')
    }
    // The link cannot be pressed while it counts down; the keyboard goes where the code goes.
    fieldRef.current?.focus()
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <div className="acct-group">
        <h3 className="w-view-title acct-heading">Check your email</h3>
        <p className="w-note">
          We’ve sent an email with your code to {email}{' '}
          <button type="button" className="ed-link" onClick={onEdit}>
            Edit email address
          </button>
        </p>
      </div>
      <div className="acct-group">
        <label className="w-label" htmlFor={fieldId}>
          Enter the code
        </label>
        <input
          ref={fieldRef}
          id={fieldId}
          className="ed-input ed-input--well acct-field acct-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => setCode(codeDigits(event.target.value))}
          onKeyDown={submitOnEnter}
        />
        {error === 'service' ? (
          <div id={errorId} className="acct-group" role="alert">
            <p className="w-note w-note--loud is-error">Sorry, there is a problem with the service</p>
            <p className="w-note is-error">Try again later.</p>
          </div>
        ) : (
          error && (
            <p id={errorId} className="w-note w-note--loud is-error" role="alert">
              {error === 'empty'
                ? 'Enter the code'
                : error === 'digits'
                  ? 'Enter the code using only 6 digits'
                  : error === 'wrong'
                    ? 'Enter a correct security code'
                    : error === 'expired'
                      ? 'The security code has expired. New code sent.'
                      : 'You entered the wrong security code too many times'}
            </p>
          )
        )}
      </div>
      <button type="submit" className="ed-control ed-control--primary acct-wide">
        Continue
      </button>
      <p className="w-note acct-resend">
        Didn’t receive a code?{' '}
        <button type="button" className="ed-link" disabled={resendIn > 0} onClick={() => void sendAgain()}>
          {resendIn > 0 ? `Resend (${resendIn})` : 'Resend'}
        </button>
      </p>
    </form>
  )
}
