import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent as ReactPointerEvent, type Ref } from 'react'
import { cn } from '@katib/ui'
import { CloseIcon } from './icons'
import { hovers } from './pen/hovers'
import { withPathSeparators } from './PathSeparator'
import { Tooltip } from './Tooltip'
import './noticeToast.css'

/**
 * THE STUDIO'S PASSING MESSAGE (ADR 0237 C-4).
 *
 * Precedent: Material Design 3's snackbar, with Atlassian's flag, IBM Carbon's toast, Adobe
 * React Spectrum's toast and Radix's toast as cross-checks, copied from
 * `docs/studio/reference/patterns/notices-that-pass.md` (ADR 0237).
 *
 * One toast at a time, at the bottom of the window, centred (row 1). A newer one replaces
 * the one showing (step 2). Every passing toast is on one clock of ten seconds, which stops
 * while the pointer is over it, while focus is in it and while the window does not have
 * focus, and starts again from the full time once they leave (step 3; Atlassian's code,
 * React Spectrum, Radix). Only a pointer that can rest on it stops the clock: on a phone
 * (`(hover: none)`) no finger is over a toast once it lifts, so nothing left under the last
 * tap holds one there, and it goes after its ten seconds (the phone design's §3.11). A toast stays when its action has no other way (`sticky`), when it
 * reports a failure (`kind: 'error'`), and while it reports a job that has not ended
 * (`progress`) (steps 4 and 6; WCAG 4.1.3's progress case). Pressing the action closes it
 * (step 5). Dismiss is an icon button, and Esc closes the toast while focus is in it (row 6).
 * F8 moves focus to the action of a toast that has one, the key Radix gives (row 7); Help
 * says so. Focus is never moved to a toast on its own, and when focus leaves a toast that
 * closes it goes back where it was (step 5).
 *
 * The live region is in the page from the first render, empty, so what arrives in it is
 * announced (MDN); it is unnamed, as M3 names none, because "Notifications" is already the
 * Account window's word (ADR 0039). It is mounted once, by `StudioProvider`, above every
 * page, so a page change neither restarts the clock nor draws a second toast.
 *
 * Below the toast the region keeps a foot, where a page puts a row of its own that is not a
 * passing message: the library's banner for offline changes, at the foot of the file list
 * (S-12b, `working-offline-on-a-shared-item.md` rows 29 to 31). The page draws it there with
 * a portal into `footRef`'s element, so it stacks under the toast in the one place.
 *
 * `NoticeBanner`, below, is the other form the record gives a message that must not pass
 * (step 6): a failure that puts the work at risk, or a function that stopped, in a banner
 * across the top of the window until its problem is solved. `FailedLine` is the third: a
 * failed act's sentence under its control.
 *
 * ON A PHONE (the phone design's §3.11, `reference/phone-design-2026-09-26/phone-design.md`) the
 * same toast takes the phone's form, in `noticeToast.css` alone: the width less 16px each side,
 * 48 tall (64 with two lines), the sheets' colour with a hairline edge, radius 10, the text at 15
 * in the ink, the action at 15 semibold in the accent. A notice that passes carries no Dismiss
 * (it goes by itself, as a snackbar does); one that stays keeps it. It sits 16px above the
 * bottom safe area, above the create button or a docked toolbar where a screen has one, and 8px
 * above the keyboard while it is up (`visualViewportFrame.ts`); never over a top bar.
 *
 * The shape it accepts is structural (not the provider's `Notice` type) on purpose:
 * `shared/` sits below `features/` in this repo's layering (ADR 0002) and may not import
 * from it, so this file states the fields it reads.
 */

export interface ToastNotice {
  kind: 'info' | 'error'
  text: string
  action?: { label: string; run: () => void }
  /** Stays until acted on or dismissed: its action has no other way (record step 4). */
  sticky?: boolean
  /** A job still running: off the clock until the job ends and its owner clears it. */
  progress?: boolean
}

/** How long a passing toast stays, once nothing holds it (record step 3). */
export const NOTICE_WINDOW_MS = 10_000

/** The key that moves focus to a toast's action (record row 7; Radix's F8). */
export const TOAST_ACTION_KEY = 'F8'

export interface NoticeToastProps {
  notice: ToastNotice | null
  onDismiss: () => void
  /** The region's foot, for a page's own row under the toast (see the head of this file). */
  footRef?: Ref<HTMLDivElement>
}

/** Does the toast go by itself? A failure, a sticky action and a running job do not. */
function passes(notice: ToastNotice): boolean {
  return notice.kind === 'info' && notice.sticky !== true && notice.progress !== true
}

export function NoticeToast({ notice, onDismiss, footRef }: NoticeToastProps) {
  const toastRef = useRef<HTMLDivElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  // Where focus was before it came into the toast, to hand it back when the toast closes.
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const focusInsideRef = useRef(false)

  const [pointerOver, setPointerOver] = useState(false)
  const [focusInside, setFocusInside] = useState(false)
  // Tracked from the region's first render, so a toast that arrives while the person is in
  // another window or tab starts its clock only once they are back (Radix).
  const [windowFocused, setWindowFocused] = useState(true)
  useEffect(() => {
    const blur = () => setWindowFocused(false)
    const focus = () => setWindowFocused(true)
    window.addEventListener('blur', blur)
    window.addEventListener('focus', focus)
    return () => {
      window.removeEventListener('blur', blur)
      window.removeEventListener('focus', focus)
    }
  }, [])

  const restoreFocus = useCallback(() => {
    const back = returnFocusRef.current
    returnFocusRef.current = null
    focusInsideRef.current = false
    if (back && back.isConnected) back.focus()
  }, [])

  // A toast replaced or cleared while focus was in it hands focus back (M3), and a toast
  // that is gone holds nothing: the pointer and focus it had are forgotten with it.
  useEffect(() => {
    if (!notice) {
      setPointerOver(false)
      setFocusInside(false)
    }
    if (focusInsideRef.current && !toastRef.current?.contains(document.activeElement)) restoreFocus()
  }, [notice, restoreFocus])

  const held = pointerOver || focusInside || !windowFocused
  // A Pencil held over the glass rests on it too, on an iPad whose first pointer is a finger
  // (ADR 0252 point 4).
  const restsOn = (event: ReactPointerEvent) =>
    event.pointerType === 'pen'
      ? hovers(event)
      : event.pointerType !== 'touch' && (typeof window.matchMedia !== 'function' || window.matchMedia('(hover: hover)').matches)
  const onClock = notice !== null && passes(notice)
  useEffect(() => {
    if (!onClock || held) return
    const timer = window.setTimeout(onDismiss, NOTICE_WINDOW_MS)
    return () => window.clearTimeout(timer)
  }, [notice, onClock, held, onDismiss])

  const close = useCallback(() => {
    const inside = toastRef.current?.contains(document.activeElement) ?? false
    onDismiss()
    if (inside) restoreFocus()
  }, [onDismiss, restoreFocus])

  // F8 and Esc, heard at the window before anything else is (capture), so the page's own
  // keys never act on a press the toast has taken.
  useEffect(() => {
    if (!notice) return
    const onKeyDown = (event: KeyboardEvent) => {
      const toast = toastRef.current
      if (!toast) return
      if (event.key === 'Escape' && toast.contains(document.activeElement)) {
        event.preventDefault()
        event.stopPropagation()
        close()
      } else if (event.key === TOAST_ACTION_KEY && actionRef.current) {
        event.preventDefault()
        event.stopPropagation()
        if (!toast.contains(document.activeElement)) {
          returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
        }
        actionRef.current.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [notice, close])

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const from = event.relatedTarget
    if (!focusInsideRef.current && from instanceof HTMLElement && !event.currentTarget.contains(from)) {
      returnFocusRef.current ??= from
    }
    focusInsideRef.current = true
    setFocusInside(true)
  }
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const to = event.relatedTarget
    if (to instanceof Node && event.currentTarget.contains(to)) return
    focusInsideRef.current = false
    returnFocusRef.current = null
    setFocusInside(false)
  }

  const act = () => {
    const run = notice?.action?.run
    close()
    run?.()
  }

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {notice && (
        <div
          ref={toastRef}
          className={passes(notice) ? 'toast toast--passes' : 'toast'}
          onPointerEnter={(event) => setPointerOver(restsOn(event))}
          onPointerLeave={() => setPointerOver(false)}
          onFocus={onFocus}
          onBlur={onBlur}
        >
          {/* Notices are studio-authored chrome, and a few name a menu path ("Use File >
              …") — wrapped at render so the live region announces "and then" instead of
              running the words together (ADR 0147). Visible text is exactly `notice.text`. */}
          <span className="w-cut toast__text">{withPathSeparators(notice.text)}</span>
          {notice.action && (
            <button ref={actionRef} type="button" className="toast__action" onClick={act}>
              {notice.action.label}
            </button>
          )}
          <Tooltip label="Dismiss">
            <button type="button" className="toast__dismiss" aria-label="Dismiss" onClick={close}>
              <CloseIcon size={16} />
            </button>
          </Tooltip>
        </div>
      )}
      <div ref={footRef} className="toast-region__foot" />
    </div>
  )
}

/**
 * THE LINE BESIDE WHAT FAILED (record step 6; ADR 0237 C-4): why an act did not go through,
 * under the control it was made with, in the loud note, announced as it appears. Its caller
 * clears it when the control is used again. Desk and phone both draw it here; a window adds
 * `is-error`, a phone screen `phone-failed`. `id` is for the control's `aria-describedby`.
 *
 * `hint` is the second element of `a-problem-with-the-service.md` ("Try again later."), for a
 * failure on the service's side: the two lines share one announcement and one class, which
 * sits on the pair, not on each line.
 */
export function FailedLine({ why, hint, id, className }: { why: string | false | null | undefined; hint?: string; id?: string; className?: string }) {
  if (!why) return null
  if (hint === undefined) {
    return (
      <p id={id} className={cn('w-note w-note--loud', className)} role="alert">
        {withPathSeparators(why)}
      </p>
    )
  }
  return (
    <div id={id} className={cn('failed-line-pair', className)} role="alert">
      <p className="w-note w-note--loud">{withPathSeparators(why)}</p>
      <p className="w-note">{withPathSeparators(hint)}</p>
    </div>
  )
}

/** The two lines of `a-problem-with-the-service.md`, said where the failed act was made. */
export function ServiceProblem({ id, className }: { id?: string; className?: string }) {
  return <FailedLine why="Sorry, there is a problem with the service" hint="Try again later." id={id} className={className} />
}

export interface NoticeBannerProps {
  banner: ToastNotice | null
  /** Out of reach while a dialog is open, like the rest of the shell behind it. */
  inert?: boolean
}

/**
 * THE BANNER (record step 6). One row under the menu bar, above the page (GOV.UK: one
 * banner, above the page's content), for a failure that puts the work at risk or a function
 * that stopped (Atlassian: loss of data or of a function belongs in a banner). It has no
 * clock and no Dismiss: it stays until its problem is solved, and its owner takes it down
 * then. Its action, when it has one, is the next step ("Try again"), and pressing it leaves
 * the banner up until that step has worked. It is an alert, because what it says is a risk
 * to the work (WCAG 2.2.4). A toast is drawn in its own region, so it never covers or
 * replaces a banner.
 */
export function NoticeBanner({ banner, inert }: NoticeBannerProps) {
  if (!banner) return null
  return (
    <div className="notice-banner" role="alert" inert={inert}>
      <span className="notice-banner__text">{withPathSeparators(banner.text)}</span>
      {banner.action && (
        <button type="button" className="notice-banner__action" onClick={banner.action.run}>
          {banner.action.label}
        </button>
      )}
    </div>
  )
}
