/**
 * THE LAST DAY OF NEW WORDS (ADR 0259 point 8), beside the words themselves: a day in the project's own
 * words, and an hour where it matters. On the desk it is one button until it is wanted, and a line once it
 * is; on a phone it is two rows of the sheet the words are typed in.
 *
 * Precedent: `reference/patterns/words-with-a-last-day.md` (Google Business Profile's special hours).
 */
import { useEffect, useId, useRef, useState } from 'react'
import { dayOfEnds, endsOf, hourOfEnds } from '@katib/core/lastDay'
import type { DayWords } from '@katib/core/posts'
import { CloseIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { DayField, HourField, PickerRow } from '../calendar/DayField'
import './until.css'

interface UntilProps {
  value: string | null
  words: DayWords
  onChange: (ends: string | null) => void
  /** A day and never an hour: somebody's last day on a project (C9-12). */
  dayOnly?: boolean
}

/** The day and the hour, by their ids. An hour waits for its day. */
export function useUntilFields(id: string, { value, words, onChange, dayOnly }: UntilProps) {
  const [day, hour] = [value && dayOfEnds(value), value && hourOfEnds(value)]
  return {
    day: <DayField id={`${id}-day`} value={day} words={words} onChange={(next) => onChange(next && endsOf(next, hour))} />,
    hour: day && !dayOnly ? <HourField id={`${id}-hour`} value={hour} words={words} onChange={(next) => onChange(endsOf(day, next))} /> : null,
  }
}

export function UntilControl(props: UntilProps) {
  const { value, onChange } = props
  const id = useId()
  const edits = useWrites()
  const fields = useUntilFields(id, props)
  const [open, setOpen] = useState(false)
  const line = useRef<HTMLSpanElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const shown = open || value !== null
  const was = useRef(shown)
  useEffect(() => {
    if (was.current === shown) return
    was.current = shown
    if (shown) line.current?.querySelector('input')?.focus()
    else button.current?.focus()
  }, [shown])
  if (!shown)
    return (
      <button ref={button} type="button" className="ed-control" {...edits.press(() => setOpen(true))}>
        Until…
      </button>
    )
  return (
    <span ref={line} className="ut-line" role="group" aria-label="Until">
      <label className="w-label" htmlFor={`${id}-day`}>
        Until
      </label>
      <span className="ut-field">{fields.day}</span>
      {fields.hour ? (
        <>
          <label className="w-label" htmlFor={`${id}-hour`}>
            Hour
          </label>
          <span className="ut-field ut-field--hour">{fields.hour}</span>
        </>
      ) : null}
      <button
        type="button"
        className="ed-dock-collapse"
        aria-label="No last day"
        {...edits.press(() => {
          setOpen(false)
          onChange(null)
        })}
      >
        <CloseIcon size={14} />
      </button>
    </span>
  )
}

/** The same as two rows of a phone's sheet. */
export function UntilRows(props: UntilProps) {
  const id = useId()
  const { day, hour } = useUntilFields(id, props)
  return (
    <>
      <PickerRow label="Until" htmlFor={`${id}-day`}>
        {day}
      </PickerRow>
      {hour ? (
        <PickerRow label="Hour" htmlFor={`${id}-hour`}>
          {hour}
        </PickerRow>
      ) : null}
    </>
  )
}
