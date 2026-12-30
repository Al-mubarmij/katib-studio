/**
 * A BOX FOR A NUMBER, the only one there is (ADR 0243 point 10). A phone's Arabic number pad types ٢٥, and the
 * browser's own number field answers nothing to it, so this is a text field with the number pad: ٠-٩ and
 * ۰-۹ become 0-9 as they are typed, and what is not a number is not taken. The up and down keys go by
 * `step` within `min` and `max`, as they do in the browser's own, and a screen reader is told so.
 *
 * Precedent: GOV.UK Design System, "Asking for whole numbers" (`type="text"`, `inputmode="numeric"`),
 * and the ARIA Authoring Practices' spin button for the keys.
 */
import { useState, type ComponentPropsWithRef, type KeyboardEvent } from 'react'
import { foldDigitsToWestern } from '@katib/core'
import { useWrites, writesUnder } from './projectLimit'

/** What is typed for a number, in the figures the record holds: 0-9 and one point. */
export function figures(typed: string, decimal = false): string {
  const [whole = '', ...rest] = foldDigitsToWestern(typed).replace(/,/g, decimal ? '.' : '').replace(/[^\d.]/g, '').split('.')
  return rest.length > 0 ? `${whole}.${rest.join('')}` : whole
}

export interface NumberFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'value' | 'onChange' | 'min' | 'max' | 'step' | 'role'> {
  value: number | string | null | undefined
  /** The number, or null for an empty box, and the figures as they stand. */
  onChange: (value: number | null, typed: string) => void
  min?: number
  max?: number
  step?: number
  /** The writer's own setting, which no project's limit holds. */
  own?: boolean
}

export function NumberField({ value, onChange, min, max, step = 1, own = false, onBlur, onKeyDown, ...rest }: NumberFieldProps) {
  const writes = useWrites()
  const edits = own ? writesUnder(null) : writes
  const decimal = step % 1 !== 0
  // As it stands while it is typed: "1." on its way to 1.5, and a number the record does not take.
  const [typed, setTyped] = useState<string | null>(null)
  const shown = typed ?? String(value ?? '')
  const put = (next: string) => {
    setTyped(next)
    onChange(next === '' || next === '.' ? null : Number(next), next)
  }
  const go = (event: KeyboardEvent<HTMLInputElement>, by: 1 | -1) => {
    event.preventDefault()
    const from = min ?? 0
    // On to the next step, from wherever between two the number is.
    const steps = (Number(shown || from) - from) / step
    const next = shown === '' ? from : from + (by === 1 ? Math.floor(steps + 1e-6) + 1 : Math.ceil(steps - 1e-6) - 1) * step
    put(String(Number(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next)).toFixed(4))))
  }
  return (
    <input
      autoComplete="off"
      {...rest}
      type="text"
      role="spinbutton"
      inputMode={decimal ? 'decimal' : 'numeric'}
      aria-valuenow={shown === '' ? undefined : Number(shown)}
      aria-valuemin={min}
      aria-valuemax={max}
      value={shown}
      {...edits.type((event) => put(figures(event.target.value, decimal)))}
      aria-describedby={edits.described(rest['aria-describedby'])}
      onBlur={(event) => {
        setTyped(null)
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const by = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0
        if (by !== 0 && !event.defaultPrevented && edits.limit === null) go(event, by)
      }}
    />
  )
}
