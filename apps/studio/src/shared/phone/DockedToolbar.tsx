/**
 * THE DOCKED TOOLBAR ON A PHONE (the phone design's §1.5 and §3.8): a record's Previous and
 * Next ("Previous shot" · "Next shot"), or a selection's acts on a source ("Keyword" · "Insert
 * into the writing"). 56px at the screen's foot above the bottom safe area, on the page's
 * colour with a hairline on top; two text buttons (17, the accent) at its two ends, 16px in;
 * a button that cannot run (the first or last record) dimmed, and a tap on it says its reason
 * when it has one, as the desk's tooltip and a phone menu's second line do
 * (`shared/dimmedReason.ts`). It stands down while the
 * keyboard is up and comes back when it goes (`visualViewportFrame.ts`), and the screen keeps
 * 56px of room at its foot, so the bar never covers the last field.
 *
 * Inside a sheet (a thread's Previous and Next in the Comments sheet, §6.11, mock 21) it stands
 * at the sheet's foot, on the sheet's colour, under the body's scroll (`Sheet`'s `foot`), and
 * needs no room of its own.
 *
 * Not a `role="toolbar"`: that pattern's one implementation is the writing's formatting bar
 * (`patterns.test.ts`); these are two buttons, each its own tab stop, as Numbers' form has.
 *
 * Precedent: `reference/patterns/a-table-or-grid-on-a-phone.md` (Numbers' form on iPhone,
 * "Previous record" and "Next record"; Material 3 Toolbars), laid out by the phone design's
 * §3.8 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useId, type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { useVisualViewportFrame } from './visualViewportFrame'
import './phone.css'

export interface DockedAct {
  label: string
  onPress: () => void
  disabled?: boolean
  /** Why it is dimmed: said when it is tapped, and its description to a screen reader. */
  reason?: string | null
}

export interface DockedToolbarProps {
  /** The act at the leading end: "Previous shot", "Keyword". */
  start?: DockedAct
  /** The act at the trailing end: "Next shot", "Insert into the writing". */
  end?: DockedAct
  /** The bar's name for a screen reader, where two buttons alone would not say it. */
  label?: string
  /** At a sheet's foot (`Sheet`'s `foot`) rather than the screen's. */
  inSheet?: boolean
  className?: string
  children?: ReactNode
}

function Act({ act, side }: { act: DockedAct; side: 'start' | 'end' }) {
  const reasonId = useId()
  const reason = act.disabled && act.reason ? act.reason : null
  return (
    <>
      <button
        type="button"
        className={cn('phone-docked__act', `phone-docked__act--${side}`)}
        aria-disabled={act.disabled || undefined}
        aria-describedby={reason ? reasonId : undefined}
        onClick={() => {
          if (act.disabled) sayDimmedReason(reason)
          else act.onPress()
        }}
      >
        {act.label}
      </button>
      {reason ? (
        <span id={reasonId} className="w-visually-hidden">
          {reason}
        </span>
      ) : null}
    </>
  )
}

export function DockedToolbar({ start, end, label, inSheet = false, className, children }: DockedToolbarProps) {
  // The bar stands down while the keyboard is up, so it follows the visual viewport.
  useVisualViewportFrame(true)
  return (
    <>
      {/* The room at the screen's foot, so the bar never covers the last row or field. */}
      {inSheet ? null : <div className="phone-docked-room" aria-hidden="true" />}
      <div className={cn('phone-docked', inSheet && 'phone-docked--in-sheet', className)} role={label ? 'group' : undefined} aria-label={label}>
        {start ? <Act act={start} side="start" /> : <span />}
        {children}
        {end ? <Act act={end} side="end" /> : <span />}
      </div>
    </>
  )
}
