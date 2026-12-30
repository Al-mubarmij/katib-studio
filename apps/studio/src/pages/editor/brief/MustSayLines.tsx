/**
 * MUST SAY, A ROW TO A LINE, at the desk (ADR 0259 point 6): each line with the pieces that owe it at its end.
 * Return begins the next, Backspace at a line's start joins it to the one before, and several pasted are
 * several lines, as in any list. The line the caret is in is the one the Inspector shows (`OwedBy.tsx`).
 *
 * Precedent: `reference/patterns/a-line-and-the-pieces-that-owe-it.md`.
 */
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { Brief } from '@katib/core'
import type { BriefProfile } from '@katib/packs'
import { fieldDir } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { MenuButton } from '../typeViews/MenuButton'
import { chooseLine } from './chosenLine'
import { useMustSay } from './mustSay'
import './mustSay.css'

export function MustSayLines({ profile, brief, id, placeholder }: { profile: BriefProfile; brief: Brief; id: string; placeholder?: string }) {
  const { lines, kinds, namesOf, owes, tick, write } = useMustSay(profile, brief)
  const edits = useWrites()
  const list = useRef<HTMLUListElement>(null)
  /** Where the caret goes once the lines are drawn again. */
  const land = useRef<{ row: number; at: number } | null>(null)
  const rows = lines.at(-1)?.trim() === '' ? lines : [...lines, '']
  const fields = () => list.current?.querySelectorAll('textarea') ?? []

  useLayoutEffect(() => {
    if (!globalThis.CSS?.supports?.('field-sizing', 'content'))
      for (const field of fields()) {
        field.style.blockSize = 'auto'
        field.style.blockSize = `${field.scrollHeight}px`
      }
    const { row, at } = land.current ?? {}
    land.current = null
    if (row === undefined) return
    const field = fields()[row]
    field?.focus()
    field?.setSelectionRange(at!, at!)
  })

  useEffect(() => () => chooseLine(null), [])

  const put = (row: number, text: string, caret: number) => {
    const typed = text.split(/\r?\n/u)
    // Return at the end of the last line: the empty row under it is there already, and nothing is written.
    if (row === rows.length - 2 && text === `${rows[row]}\n`) return move(row + 1, 0)
    if (typed.length > 1) {
      const over = text.slice(caret).split(/\r?\n/u)
      land.current = { row: row + typed.length - over.length, at: typed[typed.length - over.length]!.length - over[0]!.length }
    }
    write((now) => [...now.slice(0, row), ...Array.from({ length: Math.max(0, row - now.length) }, () => ''), ...typed, ...now.slice(row + 1)])
    chooseLine(typed.at(-1)!)
  }
  const move = (row: number, at: number) => {
    const field = fields()[row]
    field?.focus()
    field?.setSelectionRange(at, at)
  }

  return (
    <ul className="br-lines" aria-labelledby={`${id}-label`} ref={list}>
      {rows.map((line, row) => (
        // By its place: a line is what is written in its place, and has nothing else to be known by.
        <li key={row} className="br-line">
          <textarea
            id={row === 0 ? id : undefined}
            className="ed-input br-line__words"
            rows={1}
            aria-label={row === 0 ? undefined : `Line ${row + 1}`}
            placeholder={rows.length === 1 ? placeholder?.split('\n')[0] : undefined}
            {...fieldDir(line, rows.length === 1 ? placeholder?.split('\n')[0] : undefined)}
            value={line}
            {...edits.type((event) => put(row, event.target.value, event.target.selectionStart))}
            aria-describedby={edits.described(row === 0 ? `${id}-help` : undefined)}
            onFocus={() => chooseLine(line)}
            onKeyDown={(event) => {
              const { selectionStart: at, selectionEnd: end } = event.currentTarget
              if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
              if (event.key === 'ArrowUp' && at === 0 && end === 0 && row > 0) return (event.preventDefault(), move(row - 1, rows[row - 1]!.length))
              if (event.key === 'ArrowDown' && at === line.length && row < rows.length - 1) return (event.preventDefault(), move(row + 1, 0))
              if (edits.limit !== null) return
              // An empty line after an empty line is no line.
              if (event.key === 'Enter' && line.trim() === '') return event.preventDefault()
              if (event.key !== 'Backspace' || at !== 0 || end !== 0 || row === 0) return
              event.preventDefault()
              land.current = { row: row - 1, at: rows[row - 1]!.length }
              write((now) => (row < now.length ? [...now.slice(0, row - 1), now[row - 1]! + now[row]!, ...now.slice(row + 1)] : now))
              // Nothing is written where the last row held nothing, so nothing is drawn again.
              if (row >= lines.length) move(row - 1, rows[row - 1]!.length)
            }}
          />
          {line.trim() === '' ? null : (
            <MenuButton
              name={`Asked of: ${line.trim()}`}
              className="br-line__owed"
              items={() => kinds.map(({ id: kind, label }) => ({ kind: 'action', id: kind, label, checked: owes(line, kind), run: () => (chooseLine(line), tick(line, kind, !owes(line, kind))) }))}
            >
              {namesOf(line)}
            </MenuButton>
          )}
        </li>
      ))}
    </ul>
  )
}
