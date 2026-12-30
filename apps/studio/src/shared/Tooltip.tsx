import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from 'react'
import { createPortal } from 'react-dom'
import { autoDir, quotesApart } from '@katib/ui'
import { floatingMenuStyle, TOOLTIP, useFloating } from './floatingMenu'
import { overflowsItsBox } from './overflowCollapse'
import { hovers } from './pen/hovers'
import './tooltip.css'

/**
 * THE STUDIO'S ONE TOOLTIP (ADR 0142, owner register row 44 / G23 finding #1).
 *
 * Precedent: the tooltip's own published contract rather than a composed form — the
 * WAI-ARIA APG Tooltip pattern for the accessibility half (`role="tooltip"`,
 * `aria-describedby` from the trigger, shown on focus as well as hover, dismissed by
 * Escape, never focusable and never holding a control), recorded in
 * `docs/studio/research/keyboard-and-popover-contracts.md`; and Nielsen Norman Group's
 * own timing numbers for the behaviour half, recorded in
 * `docs/studio/research/interaction-craft-and-polish.md` §F1. Its visible form is the
 * studio's own already-shipped overlay surface (the popover shadow, the hairline, the
 * overlay ground) rather than a new look invented for it.
 *
 * ── WHY IT EXISTS ──────────────────────────────────────────────────────────────
 *
 * The 2026-08-27 craft audit's single largest finding: 52 native `title=` attributes
 * on real DOM elements across the app and no tooltip component anywhere, in a studio
 * that had already built its own command palette, its own context menu and its own
 * menu drops. A native `title` cannot express ANY of the conventions below — its
 * delay, its position, its typography and its very existence are the browser's and the
 * OS's to decide, they differ on every platform, and the one place it reliably shows
 * nothing at all is a keyboard: `title` appears on HOVER, never on FOCUS, so every
 * icon-only control whose extra hint lived in a `title` said that hint to pointer users
 * only. This component says it to both.
 *
 * ── THE TIMING, AND WHERE THE NUMBERS COME FROM ────────────────────────────────
 *
 * NN/g's "Timing Guidelines for Exposing Hidden Content" gives the two that matter:
 * a 0.3–0.5s pause before a hover-triggered tooltip appears, so a cursor merely
 * crossing a control on its way somewhere else never summons one, and a similar small
 * delay before it hides, so an unintentional exit does not snatch it away.
 * `OPEN_DELAY` takes the middle of that band; `CLOSE_DELAY` is the small forgiving one.
 *
 * The third number is not NN/g's and is marked as what it is: `SKIP_WINDOW` is the
 * "already warm" grace period every real tooltip implementation ships — once one
 * tooltip has been shown, moving along a ROW of neighbouring controls shows the next
 * one at once instead of making the reader wait out the full delay at every step, which
 * is what makes a toolbar feel answerable rather than sticky. Radix UI's Tooltip.Provider
 * calls it `skipDelayDuration` and defaults it to 300ms; that is the value taken here.
 * It is module-level ON PURPOSE — the warmth is a property of the app's tooltips as a
 * set, not of any one of them, which is exactly why moving BETWEEN two tooltips is the
 * case it serves.
 *
 * A keyboard focus waits for nothing. The delay exists to filter out accidental
 * pointer travel; there is no such thing as accidentally Tab-ing onto a control.
 *
 * ── THE ACCESSIBILITY CONTRACT, INCLUDING THE PART THAT IS A DELIBERATE OMISSION ─
 *
 * The bubble carries `role="tooltip"`, is never focusable, and never holds a control —
 * a tooltip that needs a button in it is the wrong pattern and should be a popover.
 *
 * `aria-describedby` is wired only while the bubble is actually in the DOM, so the
 * trigger never points at an id that is not there. And it is wired only when the
 * tooltip says something the trigger's own accessible name does NOT already say: the
 * studio's icon-only controls already carry an `aria-label`, and most of them wanted
 * that same word as their tooltip, so describing them with an identical string would
 * make a screen reader read the control's name twice. The APG's own split is the rule
 * followed here — `aria-describedby` when the tooltip DESCRIBES, nothing extra when it
 * merely repeats the name the control already has.
 *
 * ── WCAG 2.2 SC 1.4.13, CONTENT ON HOVER OR FOCUS (2026-09-25 fix) ─────────────
 *
 * Sources: the Understanding page
 * (https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) and the
 * WAI-ARIA APG Tooltip pattern (https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/),
 * both fetched for this fix. The Understanding page states the three conditions
 * verbatim; this component's own three pieces are named beside each one:
 *
 *   Dismissible — "a mechanism is available to dismiss the additional content without
 *   moving pointer hover or keyboard focus." `onKeyDown` below (Escape) already did
 *   this: it hides the bubble wherever the keyboard happens to be, without requiring
 *   the pointer or focus to move.
 *
 *   Hoverable — "the pointer can be moved over the additional content without the
 *   additional content disappearing." The APG states the same thing operationally: a
 *   hover-triggered tooltip "remains open as long as the cursor is over the trigger or
 *   the tooltip." `tooltip.css`'s `pointer-events: none` made this impossible — the
 *   bubble could never register that the pointer had arrived — so moving from the
 *   trigger onto the bubble always read as "the pointer left," which closed it
 *   (tooltip.css, then :32; the audit's finding). Now `pointer-events: auto`
 *   (tooltip.css) plus `onBubblePointerEnter`/`onBubblePointerLeave` below give the
 *   bubble the SAME open/close handling the trigger already had: entering it cancels
 *   whatever close timer the trigger's own `onPointerLeave` just armed, and leaving it
 *   arms a new one — the trigger-to-bubble gap is bridged by `CLOSE_DELAY`, the same
 *   grace period that already existed for "an unintentional exit does not snatch it
 *   away" (above), now doing double duty for the hop across the gap between the two
 *   elements.
 *
 *   Persistent — "the additional content remains visible until the hover or focus
 *   trigger is removed, the user dismisses it, or its information is no longer valid."
 *   Already true end to end: `onBlur` drops it when focus leaves the trigger,
 *   `onPointerLeave` (now on both elements) drops it once the pointer has left both,
 *   and Escape dismisses it outright.
 *
 * ── TOUCH, STATED HONESTLY RATHER THAN FAKED ───────────────────────────────────
 *
 * Nothing shows on a touch pointer, and there is no `title` fallback behind it, because
 * a `title` shows nothing on touch either — that is one of the audit's own findings
 * about the attribute this component replaces. A tooltip is hover-and-focus furniture.
 * The consequence is stated rather than papered over: anything a touch user MUST have
 * belongs in the control's visible label or its accessible name, never here. The
 * `titleAttribute.test.ts` census is what keeps that promise honest for the controls
 * whose name lives in a tooltip.
 */

/** The middle of NN/g's 0.3–0.5s band, in milliseconds. */
const OPEN_DELAY = 400
/** NN/g's "similar small delay" before hiding, so a clipped exit does not snatch it. */
const CLOSE_DELAY = 150
/** Radix UI's `skipDelayDuration` default: how long the app's tooltips stay warm. */
const SKIP_WINDOW = 300

/**
 * When the app's tooltips stop being warm. Shared across every instance deliberately —
 * the behaviour it buys is about moving from one tooltip's trigger to the NEXT one's.
 */
let warmUntil = 0

/** For tests: forget that a tooltip was recently shown. */
export function resetTooltipWarmth(): void {
  warmUntil = 0
}

/** The trigger props this component reads or chains onto. */
interface TriggerProps {
  'data-limited'?: string
  'aria-label'?: string
  'aria-describedby'?: string
  onPointerEnter?: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerLeave?: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void
  onFocus?: (event: FocusEvent<HTMLElement>) => void
  onBlur?: (event: FocusEvent<HTMLElement>) => void
}

export interface TooltipProps {
  /**
   * What the tooltip says. An empty or missing label renders the trigger untouched —
   * no handlers, no `aria-describedby`, nothing to show — because a great many call
   * sites are conditional (`greyed ? whyDisabled : undefined`) and a tooltip with
   * nothing to say should cost nothing at all.
   */
  label?: string
  /**
   * Show only while the trigger's own text is cut short, its content wider than its box:
   * the whole of a truncated title on hover, and nothing over one already shown whole.
   * It is the expansion tooltip a list shows for a cell it had to cut (a tree row's title,
   * ADR 0242 §6).
   */
  whenCut?: boolean
  /** The one element the tooltip describes. Cloned, never wrapped: a wrapper element
   *  would land in the middle of somebody's flex row and move the furniture. */
  children: ReactElement<TriggerProps>
}

/** As much of a pointer's event as the tooltip reads: React's, or the page's own. */
type PointerLike = Parameters<typeof hovers>[0]

/** Run the trigger's own handler first, then ours. */
function chain<E>(
  theirs: ((event: E) => void) | undefined,
  ours: (event: E) => void,
): (event: E) => void {
  return (event: E) => {
    theirs?.(event)
    ours(event)
  }
}

/**
 * Did this focus come from the keyboard? `:focus-visible` is the browser's own answer
 * to that question (the studio already relies on it for every focus ring), so a mouse
 * click on a button does not leave a tooltip hanging over it afterwards. jsdom has no
 * focus-visible heuristics and its matcher throws on the selector, so a thrown match
 * counts as "yes" — the unit tests then exercise the show-on-focus path, which is the
 * behaviour under test.
 */
function isKeyboardFocus(el: Element): boolean {
  try {
    return el.matches(':focus-visible')
  } catch {
    return true
  }
}

/**
 * The tooltip's own workings, for a trigger the caller names: `Tooltip` below, on its one child,
 * and `limitReasons.tsx`, on whichever control a role keeps the reader from. `bubble` is drawn by
 * the caller wherever it stands.
 */
export function useTooltip(text: string, whenCut = false) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const bubbleRef = useRef<HTMLDivElement | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Whether the bubble is up, readable synchronously from an event handler — `open`
  // itself is a render value and lags a handler that fires twice in one frame.
  const openRef = useRef(false)
  // Escape does not merely hide: it keeps the tooltip down while the pointer sits
  // where it is, or the reader would dismiss it and watch it come straight back.
  const suppressed = useRef(false)
  const placed = useFloating(open ? anchor : null, bubbleRef, TOOLTIP)

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  const show = useCallback(() => {
    openRef.current = true
    setOpen(true)
  }, [])

  const hide = useCallback(() => {
    clearTimer()
    // The warmth is recorded on the way DOWN, so the next control along the row shows
    // at once — and only when something was actually showing to be warm about.
    if (openRef.current) warmUntil = Date.now() + SKIP_WINDOW
    openRef.current = false
    setOpen(false)
  }, [clearTimer])

  useEffect(() => clearTimer, [clearTimer])

  // Escape closes it, wherever the keyboard happens to be — the APG's tooltip rule is
  // that Escape works even when focus is elsewhere and the tooltip is merely hovered.
  // Deliberately does NOT stop propagation: a menu that is also open should still close.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      suppressed.current = true
      hide()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, hide])

  // A measured position goes stale the moment the page moves under it. Rather than
  // chase the anchor, the bubble goes away — which is what the pointer leaving would
  // have done a moment later anyway, and leaves no chance of a hint sitting somewhere
  // it no longer points at.
  useEffect(() => {
    if (!open) return
    const away = () => hide()
    window.addEventListener('scroll', away, { capture: true, passive: true })
    window.addEventListener('resize', away)
    return () => {
      window.removeEventListener('scroll', away, { capture: true })
      window.removeEventListener('resize', away)
    }
  }, [open, hide])

  const enter = useCallback(
    (el: HTMLElement, event: PointerLike) => {
      // A finger, and a pen on the glass, have no hover to hang this on, and a long-press
      // tooltip is a different pattern with a different dismissal story. Nothing shows. A
      // Pencil held over the glass hovers as a mouse does (ADR 0252 point 4).
      if (!hovers(event)) return
      if (suppressed.current) return
      // A long name of the other language is cut inside a line that is not (`.w-run`).
      if (whenCut && ![el, ...el.querySelectorAll<HTMLElement>('.w-run')].some(overflowsItsBox)) return
      clearTimer()
      setAnchor(el)
      if (Date.now() < warmUntil) show()
      else timer.current = setTimeout(show, OPEN_DELAY)
    },
    [clearTimer, show, whenCut],
  )

  const leave = useCallback(
    (event: PointerLike) => {
      if (!hovers(event)) return
      suppressed.current = false
      clearTimer()
      if (openRef.current) timer.current = setTimeout(hide, CLOSE_DELAY)
    },
    [clearTimer, hide],
  )

  // Pressing the control answers the question the tooltip was there to answer, so the
  // hint gets out of the way of whatever the press just did.
  const press = useCallback(() => {
    suppressed.current = true
    hide()
  }, [hide])

  const focus = useCallback(
    (el: HTMLElement, target: Element) => {
      // Asked of what took the focus: a check box inside the label the tooltip is on has the
      // ring, and the label never does.
      if (!isKeyboardFocus(target)) return
      // A long name of the other language is cut inside a line that is not (`.w-run`).
      if (whenCut && ![el, ...el.querySelectorAll<HTMLElement>('.w-run')].some(overflowsItsBox)) return
      clearTimer()
      setAnchor(el)
      show()
    },
    [clearTimer, show, whenCut],
  )

  /** Shown at once, on `el`: the press of a control that does nothing but say why. */
  const say = useCallback(
    (el: HTMLElement) => {
      clearTimer()
      setAnchor(el)
      show()
    },
    [clearTimer, show],
  )

  const blur = useCallback(() => {
    suppressed.current = false
    hide()
  }, [hide])

  // HOVERABLE (WCAG 1.4.13, the docblock above): the bubble's own half of the same
  // enter/leave pair the trigger already has. Entering it cancels the trigger's close
  // timer (armed by `onPointerLeave` above the instant the cursor left the trigger, and
  // still running for the `CLOSE_DELAY` beat that bridges the gap to here), so the hop
  // from trigger to bubble never lets the timer land first. Leaving it arms the SAME
  // close timer the trigger uses, so drifting off either one behaves identically.
  const onBubblePointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!hovers(event)) return
      clearTimer()
    },
    [clearTimer],
  )

  const onBubblePointerLeave = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!hovers(event)) return
      if (openRef.current) timer.current = setTimeout(hide, CLOSE_DELAY)
    },
    [hide],
  )

  const bubble =
    open && anchor
      ? createPortal(
          <div
            ref={bubbleRef}
            id={id}
            role="tooltip"
            className="w-tooltip"
            onPointerEnter={onBubblePointerEnter}
            onPointerLeave={onBubblePointerLeave}
            // The label can be the writer's own words (a section title, a marked
            // sentence), so the bubble reads its own direction the way every other
            // content-bearing surface in this studio does.
            {...autoDir(text)}
            style={floatingMenuStyle(placed)}
          >
            {quotesApart(text)}
          </div>,
          document.body,
        )
      : null
  return { id, open, bubble, enter, leave, press, focus, blur, say }
}

export function Tooltip({ label, whenCut = false, children }: TooltipProps) {
  const text = label?.trim() ?? ''
  const { id, open, bubble, enter, leave, press, focus, blur } = useTooltip(text, whenCut)
  if (text === '' || !isValidElement<TriggerProps>(children)) return children

  const triggerProps = children.props
  // A control the reader's role keeps them from says that instead (`limitReasons.tsx`).
  if (triggerProps['data-limited'] !== undefined) return children
  // Repeating the control's own accessible name would make a screen reader say it
  // twice; describing it with something new is the whole point of the attribute.
  const repeatsTheName = triggerProps['aria-label']?.trim() === text
  const describedBy =
    open && !repeatsTheName
      ? [triggerProps['aria-describedby'], id].filter(Boolean).join(' ')
      : triggerProps['aria-describedby']

  return (
    <>
      {cloneElement(children, {
        'aria-describedby': describedBy,
        onPointerEnter: chain(triggerProps.onPointerEnter, (event) => enter(event.currentTarget, event)),
        onPointerLeave: chain(triggerProps.onPointerLeave, leave),
        onPointerDown: chain(triggerProps.onPointerDown, press),
        onFocus: chain(triggerProps.onFocus, (event) => focus(event.currentTarget, event.target)),
        onBlur: chain(triggerProps.onBlur, blur),
      })}
      {bubble}
    </>
  )
}
