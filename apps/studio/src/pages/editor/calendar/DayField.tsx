/**
 * A DAY, CHOSEN IN THE DEVICE'S OWN DATE PICKER (ADR 0258): the Day of a post in the Inspector, and
 * Move to… of its menu, which opens the picker over the post.
 *
 * A year typed a digit at a time passes through years nobody means, so a day is taken only once its
 * year is one the calendar can show.
 *
 * A browser writes the field in the device's own language. So until the keyboard is in it, a day and
 * an hour are read in the project's words and numerals.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md` ("Move to…, which opens the phone's own date
 * picker").
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { isDay, type Day, type DayWords } from '@katib/core/posts'
import { Words } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import './dayField.css'

const meant = (value: string) => isDay(value) && value >= '1970'

function Worded({ words, children }: { words: string | null; children: ReactNode }) {
  return (
    <span className="cal-worded">
      <Words className="w-value cal-worded__words" aria-hidden="true">
        {words ?? 'None'}
      </Words>
      {children}
    </span>
  )
}

export function HourField({ id, value, words, onChange }: { id: string; value: string | null; words: DayWords; onChange: (hour: string | null) => void }) {
  const edits = useWrites()
  return (
    <Worded words={value && words.hour(value)}>
      <input id={id} type="time" className="w-value ed-insp-number cal-field" value={value ?? ''} {...edits.type((event) => onChange(event.target.value || null))} />
    </Worded>
  )
}

export function DayField({ id, value, words, onChange }: { id: string; value: Day | null; words: DayWords; onChange: (day: Day | null) => void }) {
  const edits = useWrites()
  // What is in the field while it is being typed, which is not yet a day.
  const [typed, setTyped] = useState(value ?? '')
  useEffect(() => setTyped(value ?? ''), [value])
  return (
    <Worded words={value && words.day(value)}>
      <input
        id={id}
        type="date"
        className="w-value ed-insp-number cal-field"
        value={typed}
        onBlur={() => setTyped(value ?? '')}
        {...edits.type((event) => {
          const next = event.target.value
          setTyped(next)
          if (next === '' || meant(next)) onChange(next || null)
        })}
      />
    </Worded>
  )
}

/** A phone's row for either, the device's picker at its end. */
export function PickerRow({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <li className="phone-item phone-item--1">
      <div className="phone-item__main cal-picker-row">
        <label className="phone-item__line1" htmlFor={htmlFor}>
          {label}
        </label>
        {children}
      </div>
    </li>
  )
}

/** The picker of Move to…, opened at a point. Each day picked is the post's at once; it is done when
 *  the picker is left. With no day yet it opens empty, at today, so today can be picked. */
export function DayPrompt({ at, value, label, onPick, onDone }: { at: { x: number; y: number }; value: Day | null; label: string; onPick: (day: Day) => void; onDone: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState<string>(value ?? '')
  // Before the press that asked for it is over, or the browser will not open its picker.
  useLayoutEffect(() => {
    const field = input.current
    if (!field) return
    field.focus({ preventScroll: true })
    try {
      field.showPicker()
    } catch {
      // A browser that has no picker to open leaves the field to be typed in.
    }
  }, [])
  return (
    <input
      ref={input}
      type="date"
      className="cal-prompt"
      aria-label={label}
      value={typed}
      style={{ insetInlineStart: at.x, insetBlockStart: at.y }}
      onChange={(event) => {
        setTyped(event.target.value)
        if (meant(event.target.value)) onPick(event.target.value)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === 'Escape') onDone()
      }}
      onBlur={onDone}
    />
  )
}
