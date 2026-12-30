/**
 * A TIME, AND THE FIELD IT IS TYPED IN ONCE IT IS PRESSED (ADR 0238 P-4a), as a length is in the run
 * of show (`RunOfShow.tsx`): a chapter's in its row, and the finished length in the line over them.
 *
 * Precedent: `reference/patterns/chapters.md`.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { LengthField, type TypedAs } from '../typeViews/LengthField'
import { NONE } from './show'
import type { Chapters } from './useChapters'

interface TypedProps {
  id: string
  name: string
  /** The words to press, or null where there is no time yet. */
  shown: string | null
  /** An estimate, in the quieter ink. */
  quiet?: boolean
  planned: number | undefined
  placeholder: string
  as: TypedAs
  onKeep: (seconds: number | null) => void
  /** Up or down from it, to the time in the row over it or under it. */
  onArrow?: (from: HTMLElement, by: 1 | -1) => void
  tabIndex?: number
  className?: string
}

/** A time, and the field it is typed in once it is pressed, as a length is in the run of show, or once a
 *  digit is typed on it, as in a cell of a sheet. */
export function Typed({ id, name, shown, quiet, planned, placeholder, as, onKeep, onArrow, tabIndex, className }: TypedProps) {
  const edits = useWrites()
  const button = useRef<HTMLButtonElement>(null)
  /** What it began with: a digit typed on it, or nothing. */
  const [typing, setTyping] = useState<string | null>(null)
  const back = useRef(false)
  useEffect(() => {
    if (typing === null && back.current) button.current?.focus()
    back.current = false
  }, [typing])
  if (typing !== null)
    return (
      <LengthField
        id={id}
        label={name}
        planned={planned}
        placeholder={placeholder}
        place="cell"
        {...as}
        onKeep={onKeep}
        begins={typing || undefined}
        onDone={(byKey) => {
          back.current = byKey
          setTyping(null)
        }}
      />
    )
  const type = edits.act((begins: string) => setTyping(begins))
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const by = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (by !== 0 && onArrow) onArrow(event.currentTarget, by)
    else if (/^\p{Nd}$/u.test(event.key)) type(event.key)
    else return
    event.preventDefault()
  }
  return (
    <button
      ref={button}
      type="button"
      className={cn(quiet ? 'w-meta' : 'w-value', 'ch-typed', className)}
      tabIndex={tabIndex}
      aria-label={shown === name ? undefined : `${name}: ${shown ?? NONE}`}
      {...edits.press(() => setTyping(''))}
      onKeyDown={onKeyDown}
    >
      {shown ?? NONE}
    </button>
  )
}

const LENGTH = 'Finished length'

/** "≈ 47:33 long", or its name while nothing says how long. */
export function FinishedLength({ of }: { of: Chapters }) {
  return (
    <Typed
      id="ch-length"
      name={LENGTH}
      shown={of.length === null ? LENGTH : `${of.length} long`}
      planned={of.typedLength}
      placeholder={of.length ?? ''}
      as={of.lengthAs}
      onKeep={of.setLength}
      className="ch-length"
    />
  )
}
