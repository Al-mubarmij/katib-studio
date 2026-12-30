/**
 * THE ALERT ON A PHONE (the phone design's §3.11 and Part 9; HIG Alerts): a failure that
 * loses work, or an act that cannot be undone, asked at the moment with its way out. Centred,
 * 270px wide, on the overlay colour with a 14px radius; the title at 17 semibold and the
 * message at 13, both centred; the buttons 44px tall, parted by hairlines, side by side when
 * two short ones fit and stacked otherwise; a destructive one in red; the screen behind dimmed
 * and out of reach until it is answered.
 *
 * The keyboard lands on the button that loses nothing (the one marked `cancel`, else the first
 * that is not destructive), Tab stays inside, and Escape answers with that same button (the
 * APG's alert dialog). The browser's Back answers the same way, through the one history entry
 * the alert holds while it is up (`historyStack.ts`).
 *
 * It says only what its caller hands it: the words are the desk's ("Permanently delete
 * project", "This change did not save"), never this part's.
 *
 * Precedent: `reference/patterns/an-alert-on-a-phone.md` (Apple HIG Alerts; Material 3
 * Dialogs), laid out by the phone design's §3.11 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { cn, quotesApart } from '@katib/ui'
import { useFocusTrap } from '@/shared/useFocusTrap'
import { useHistoryLayer } from './historyStack'
import './phone.css'

export interface AlertButton {
  label: string
  onPress: () => void
  /** Drawn in red: it deletes or discards (HIG Alerts, "destructive style"). */
  destructive?: boolean
  /** The way out that loses nothing: the keyboard's first stop, and what Escape and Back do. */
  cancel?: boolean
}

export interface AlertProps {
  open: boolean
  title: string
  message?: string
  /** One, two, or a stack of buttons, in the order they are read. */
  buttons: readonly AlertButton[]
  /** Escape and Back, where neither is one of the buttons' answers: back to what was asked about. */
  onBack?: () => void
}

export function Alert(props: AlertProps) {
  if (!props.open) return null
  return <OpenAlert {...props} />
}

function OpenAlert({ title, message, buttons, onBack }: AlertProps) {
  const alertRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const messageId = useId()
  const trapTab = useFocusTrap(alertRef)
  const safeIndex = Math.max(
    0,
    buttons.findIndex((button) => button.cancel === true) >= 0
      ? buttons.findIndex((button) => button.cancel === true)
      : buttons.findIndex((button) => button.destructive !== true),
  )
  const safe = buttons[safeIndex]
  const answerSafely = () => (onBack ? onBack() : safe?.onPress())
  useHistoryLayer(true, answerSafely)

  // Side by side when there are two and both labels fit their half; stacked otherwise.
  const [stacked, setStacked] = useState(buttons.length !== 2)
  useLayoutEffect(() => {
    if (buttons.length !== 2) return
    const row = buttonsRef.current
    if (!row) return
    const overflows = [...row.querySelectorAll<HTMLElement>('.phone-alert__label')].some(
      (label) => label.scrollWidth > label.clientWidth + 0.5,
    )
    if (overflows) setStacked(true)
  }, [buttons.length])

  // The keyboard lands on the way out that loses nothing, and everything behind is inert.
  const previous = useRef<Element | null>(null)
  useEffect(() => {
    previous.current = document.activeElement
    alertRef.current?.querySelectorAll<HTMLButtonElement>('.phone-alert__button')[safeIndex]?.focus()
    return () => {
      const back = previous.current
      requestAnimationFrame(() => {
        if (back instanceof HTMLElement && back.isConnected && (document.activeElement === document.body || document.activeElement === null)) {
          back.focus({ preventScroll: true })
        }
      })
    }
  }, [safeIndex])
  useLayoutEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    const behind = [...document.body.children].filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== layer && !element.inert,
    )
    for (const element of behind) element.inert = true
    return () => {
      for (const element of behind) element.inert = false
    }
  }, [])

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      answerSafely()
      return
    }
    trapTab(event)
  }

  return createPortal(
    <div ref={layerRef} className="phone-alert-layer">
      <div className="phone-alert-layer__scrim" aria-hidden="true" />
      {/* The alert's own keys: Escape, and the Tab wrap a modal dialog must have. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={alertRef}
        className="phone-alert"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? messageId : undefined}
        onKeyDown={onKeyDown}
      >
        <div className="phone-alert__text">
          <h2 id={titleId} className="phone-alert__title">
            {quotesApart(title)}
          </h2>
          {message ? (
            <p id={messageId} className="phone-alert__message">
              {quotesApart(message)}
            </p>
          ) : null}
        </div>
        <div ref={buttonsRef} className={cn('phone-alert__buttons', stacked && 'phone-alert__buttons--stacked')}>
          {buttons.map((button) => (
            <button
              key={button.label}
              type="button"
              className={cn(
                'phone-alert__button',
                button.destructive && 'phone-alert__button--destructive',
                button.cancel && 'phone-alert__button--cancel',
              )}
              onClick={button.onPress}
            >
              <span className="phone-alert__label">{quotesApart(button.label)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
