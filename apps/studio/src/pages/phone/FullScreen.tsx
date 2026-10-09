/**
 * A SCREEN OVER THE PAGE ON A PHONE (ADR 0247 P2E and P2F): the whole window, the page behind
 * inert, the system's Back and Escape leaving it, and a finger on it moving nothing behind. The
 * Teleprompter, Preview and Side by side (`fullScreens.tsx`) and Version history
 * (`historyAndCuts.tsx`) are drawn in it.
 *
 * Precedent: Apple's HIG, "Going full screen" (`reference/patterns/the-prompter-on-a-phone-and-a-tablet.md`),
 * and the navigation stack's pushed screen (`reference/patterns/the-navigation-stack.md`).
 */
import { useLayoutEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { useFocusTrap } from '@/shared/useFocusTrap'
import './fullScreen.css'

/**
 * The whole screen over the page (HIG Going full screen): the page behind is inert, the system
 * Back and Escape leave, and a finger on it moves nothing behind.
 */
export function FullScreen({
  label,
  onLeave,
  onEscape,
  theme,
  className,
  children,
}: {
  label: string
  onLeave: () => void
  /** Escape's act, where it is not leaving: a record pushed inside goes back to its list. */
  onEscape?: () => void
  /** The prompter's reading theme, which its bars take (§6.17). */
  theme?: string
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const trap = useFocusTrap(ref)
  useHistoryLayer(true, onLeave)
  const escape = useRef(onEscape ?? onLeave)
  escape.current = onEscape ?? onLeave
  useLayoutEffect(() => {
    const layer = ref.current
    if (!layer) return
    const behind = [...document.body.children].filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== layer && !element.inert,
    )
    for (const element of behind) element.inert = true
    layer.focus({ preventScroll: true })
    // Only the topmost layer answers: a sheet over this one makes it inert while it is up.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || layer.inert) return
      event.preventDefault()
      escape.current()
    }
    // The page's own drag (its bar sliding away) never hears a finger on this screen.
    const keep = (event: TouchEvent) => event.stopPropagation()
    document.addEventListener('keydown', onKey)
    layer.addEventListener('touchstart', keep, { passive: true })
    layer.addEventListener('touchmove', keep, { passive: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      layer.removeEventListener('touchstart', keep)
      layer.removeEventListener('touchmove', keep)
      for (const element of behind) element.inert = false
    }
  }, [])
  return createPortal(
    // The screen's own keys: the Tab wrap a modal dialog must have (Escape is heard above).
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={ref}
      className={cn('phone-full-screen', className)}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      data-tp-theme={theme}
      onKeyDown={(event: ReactKeyboardEvent<HTMLDivElement>) => trap(event)}
    >
      {children}
    </div>,
    document.body,
  )
}
