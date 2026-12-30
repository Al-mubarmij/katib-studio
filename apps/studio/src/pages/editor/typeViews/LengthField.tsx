/** A length typed for a part (ADR 0238 P-1b), or a shot's seconds (ADR 0258): a row of the Inspector, a
 *  row of a phone's Properties, or a cell.
 *
 *  Precedent: `reference/patterns/a-planned-length.md`. */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { formatLength, readLength } from '@katib/core'
import { FailedLine } from '@/shared/NoticeToast'
import { useWrites } from '@/shared/projectLimit'

export interface LengthFieldProps {
  id: string
  label: string
  planned: number | undefined
  placeholder: string
  /** A row of the card, a row of a phone's Properties, or a cell of the run of show, which has the
   *  field only while a length is typed in it. */
  place: 'card' | 'phone' | 'cell'
  onKeep: (seconds: number | null) => void
  /** How what is typed is read and shown, where it is not a length like 8:30. */
  read?: (typed: string) => number | null
  show?: (seconds: number) => string
  why?: string
  /** Why one that can be read is still not kept, or null. */
  refuse?: (seconds: number) => string | null
  /** A cell's: what was typed on it before it was a field. */
  begins?: string
  /** A cell's: the length is kept or put back, by a key or by leaving it. */
  onDone?: (byKey: boolean) => void
}

/** What makes it a time, say, in the place of a length. */
export type TypedAs = Pick<LengthFieldProps, 'read' | 'show' | 'why' | 'refuse'>

/** The length typed. Return or leaving the field keeps it, Escape puts it back (Rundown Studio). */
export function LengthField({ id, label, planned, placeholder, place, onKeep, begins, onDone, read = readLength, show = formatLength, why = 'Type a length like 8 or 8:30.', refuse }: LengthFieldProps) {
  const edits = useWrites()
  const phone = place === 'phone'
  const cell = place === 'cell'
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (cell) field.current?.focus()
  }, [cell])
  const shown = planned === undefined ? '' : show(planned)
  const [typed, setTyped] = useState<string | null>(begins ?? null)
  const [refused, setRefused] = useState<string | null>(null)
  const keep = (byKey: boolean) => {
    if (typed === null) return onDone?.(byKey)
    const seconds = typed.trim() === '' ? null : read(typed)
    const wrong = typed.trim() === '' || typed.trim() === shown ? null : seconds === null ? why : (refuse?.(seconds) ?? null)
    if (wrong !== null) return setRefused(wrong)
    setTyped(null)
    setRefused(null)
    if (typed.trim() !== shown) onKeep(seconds)
    onDone?.(byKey)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault()
      keep(true)
      if (phone) event.currentTarget.blur()
    } else if (event.key === 'Escape' && (cell || typed !== null)) {
      // The field's own Escape, before a lens or a sheet takes it.
      event.preventDefault()
      event.stopPropagation()
      setTyped(null)
      setRefused(null)
      onDone?.(true)
    }
  }
  const input = (
    <input
      ref={field}
      id={id}
      aria-label={cell ? label : undefined}
      className={phone ? 'phone-properties__number-field' : 'w-value ed-insp-number'}
      type="text"
      autoComplete="off"
      enterKeyHint="done"
      dir="ltr"
      placeholder={placeholder}
      value={typed ?? shown}
      aria-invalid={refused !== null || undefined}
      aria-describedby={refused ? `${id}-refused` : undefined}
      onFocus={({ target }) => (begins === undefined ? target.select() : target.setSelectionRange(begins.length, begins.length))}
      onBlur={() => keep(false)}
      onKeyDown={onKeyDown}
      {...edits.type((event) => {
        setTyped(event.target.value)
        setRefused(null)
      })}
    />
  )
  const said = <FailedLine id={`${id}-refused`} className="ed-insp-note" why={refused} />
  if (cell)
    return (
      <>
        {input}
        {said}
      </>
    )
  if (phone)
    return (
      <li className="phone-item phone-item--1">
        <label className="phone-item__main phone-properties__number" htmlFor={id}>
          <span className="phone-item__line1">{label}</span>
          {input}
        </label>
        {said}
      </li>
    )
  return (
    <>
      <div className="ed-insp-row">
        <label className="w-label ed-insp-key" htmlFor={id}>{label}</label>
        <span className="w-value ed-insp-val">{input}</span>
      </div>
      {said}
    </>
  )
}
