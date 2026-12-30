/**
 * THE VALUES OF ONE COLUMN, TO KEEP SOME OF THEM (ADR 0259 point 4): each value once, ticked to keep its rows,
 * with how many it has; none ticked is all of them, and Clear takes every tick away. A long list has a field
 * to find a value in. What is ticked shows at once in the table behind.
 *
 * Precedent: `reference/patterns/a-table-read-and-filtered.md`: Numbers' Quick Filter (a checkbox a value),
 * Google Sheets' "Filter by values" (its search box), and GOV.UK's filter (none ticked, and Clear).
 */
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bidi, fieldDir } from '@katib/ui'
import { answerKey } from '@/shared/answeredKeys'
import { floatingMenuStyle, useFloating, type Placement } from '@/shared/floatingMenu'
import { useDrawn } from '../typeViews/useDrawn'
import { EMPTY } from './tableView'

const BELOW_START: Placement = { side: 'below', align: 'start', gap: 4, fit: true }
/** A list longer than this has a field to find a value in. */
export const SEARCHED = 10

/** The values that hold what was typed, in the column's order. */
export const valuesWith = (values: readonly { text: string; rows: number }[], typed: string) => {
  const words = typed.trim().toLocaleLowerCase()
  return words ? values.filter(({ text }) => (text || EMPTY).toLocaleLowerCase().includes(words)) : values
}
/** The ticks with this one turned. */
export const turned = (kept: readonly string[], text: string): string[] => (kept.includes(text) ? kept.filter((one) => one !== text) : [...kept, text])

export function ColumnValues({
  name,
  anchor,
  values,
  kept,
  onKeep,
  onClose,
}: {
  name: string
  anchor: HTMLElement
  values: readonly { text: string; rows: number }[]
  kept: readonly string[]
  onKeep: (values: string[]) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const placed = useFloating(anchor, ref, BELOW_START)
  const [typed, setTyped] = useState('')
  const shown = valuesWith(values, typed)
  const [drawn, more] = useDrawn(typed)
  const isPlaced = placed !== null
  useEffect(() => {
    if (isPlaced) ref.current!.querySelector<HTMLElement>('input')?.focus()
  }, [isPlaced])
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || (!ref.current?.contains(event.target) && !anchor.contains(event.target))) onClose()
    }
    document.addEventListener('pointerdown', onDown, true)
    window.addEventListener('resize', onClose)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('resize', onClose)
    }
  }, [anchor, onClose])

  return createPortal(
    // The dialog's own keys: Escape closes it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={ref}
      className="ed-menu-drop ed-menu-drop--float mr-values"
      role="dialog"
      // Safari gives a pressed tick or button no focus; it comes here instead, where Escape is heard.
      tabIndex={-1}
      aria-label={name}
      style={floatingMenuStyle(placed)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          answerKey(event.nativeEvent)
          event.stopPropagation()
          anchor.focus()
          onClose()
        }
      }}
      onBlur={(event) => {
        // Tab past its last control closes it, as it does a menu.
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== anchor) onClose()
      }}
    >
      {values.length > SEARCHED ? <input type="search" className="ed-input ed-input--well mr-values__find" aria-label="Find" placeholder="Find" autoComplete="off" {...fieldDir(typed)} value={typed} onChange={(event) => setTyped(event.target.value)} /> : null}
      <ul className="mr-values__list">
        {shown.slice(0, drawn).map(({ text, rows }, at) => (
          <li key={text}>
            <label className="mr-values__value">
              <input type="checkbox" checked={kept.includes(text)} aria-describedby={`${id}-${at}`} onChange={() => onKeep(turned(kept, text))} />
              <Bidi className="mr-values__text">{text || EMPTY}</Bidi>
              <span id={`${id}-${at}`} className="w-meta">
                {rows}
              </span>
            </label>
          </li>
        ))}
        {shown.length > drawn ? <li ref={more} aria-hidden="true" /> : null}
      </ul>
      <button
        type="button"
        className="ed-control mr-values__clear"
        disabled={kept.length === 0}
        onClick={() => {
          onKeep([])
          // It dims, and the keyboard goes back to the values.
          ref.current!.querySelector<HTMLElement>('input')?.focus()
        }}
      >
        Clear
      </button>
    </div>,
    document.body,
  )
}
