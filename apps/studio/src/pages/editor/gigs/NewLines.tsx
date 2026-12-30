/**
 * WHAT CAME OUT NEW UNDER A JOKE (ADR 0262 SU-3, drawings 08 and 09), a line at a time, as it was typed after
 * the night. The pencil opens the place to write it, and until then no keyboard comes up. A press on a line
 * says where it goes: onto the joke, in with a line's takes, or a joke of its own. One that has gone says so,
 * and that leads there.
 *
 * Precedent: `reference/patterns/a-gig-and-what-came-of-it.md`.
 */
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { Section } from '@katib/core'
import type { NewLine } from '@katib/core/nights'
import { autoDir, cn, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useAutoGrow } from '@/shared/autoGrow'
import { PencilIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { useType } from '../typeParts'
import { addLine, lineAsJoke, lineAsTake, linesToTakeOf, WENT } from './lineActs'
import type { OpenGig } from './useGig'

export const WRITE = 'Write what was new'

/** The button that opens the writing under a joke. */
export function WriteButton({ label, onPress, className }: { label: string; onPress: () => void; className?: string }) {
  const edits = useWrites()
  return (
    <Tooltip label={WRITE}>
      <button type="button" className={cn('gg-write', className)} aria-label={label} {...edits.press(onPress)}>
        <PencilIcon size={18} />
      </button>
    </Tooltip>
  )
}

interface NewLinesProps {
  gig: OpenGig
  /** The row of the night they are under, or the night's own words; null where it has none yet. */
  row: Section | null
  joke: Section | null
  lines: readonly NewLine[]
  /** What the field is called. */
  label: string
  placeholder?: string
  writing: boolean
  onWriting: (writing: boolean) => void
}

export function NewLines({ gig, row, joke, lines, label, placeholder, writing, onWriting }: NewLinesProps) {
  const [menu, setMenu] = useState<{ button: HTMLElement; items: MenuBarItem[]; name: string } | null>(null)
  const studio = useStudio()
  const now = useRef(studio)
  useEffect(() => {
    now.current = studio
  })
  const acts = useType()?.acts
  const edits = useWrites()
  if (writing) return <Writing key={row?.id} label={label} placeholder={placeholder} body={row?.body ?? ''} onWrite={(body) => gig.write(row?.id ?? null, body)} onDone={() => onWriting(false)} />
  if (lines.length === 0 || !row) return null

  const press = (line: NewLine) => (event: MouseEvent<HTMLElement>) => {
    const button = event.currentTarget
    const { page } = gig
    const of = page && { studio: () => now.current, night: gig.gig, row, line, page, joke }
    const item = (id: string, words: string, run: () => void): MenuBarItem => edits.row({ kind: 'action', id, label: words, run })
    const places = joke ? linesToTakeOf(joke) : []
    const asTake = () => {
      if (!of || !joke) return
      if (places.length === 1) return void lineAsTake({ ...of, joke }, places[0]!)
      setMenu({ button, name: 'File as a take', items: places.map((place) => item(`${place.start}`, place.words, () => void lineAsTake({ ...of, joke }, place))) })
    }
    setMenu({
      button,
      name: line.words,
      items: [
        ...(of && joke && line.went === null
          ? [item('add', 'Add to the joke', () => void addLine({ ...of, joke })), ...(places.length > 0 ? [item('take', 'File as a take', asTake)] : [])]
          : []),
        ...(of && line.went === null ? [item('new', 'New joke', () => void lineAsJoke(of)), { kind: 'separator', id: 'edit-break' } as const] : []),
        item('edit', 'Edit', () => onWriting(true)),
      ],
    })
  }
  const box = menu?.button.getBoundingClientRect()
  return (
    <>
      <ul className="gg-lines" aria-label={label}>
        {lines.map((line) => {
          const { went } = line
          const there = went && gig.jokes.some(({ id }) => id === went.part)
          return (
            <li key={`${line.start}`} className="gg-line" {...autoDir(line.words)}>
              <button type="button" className="gg-line__words" aria-haspopup="menu" onClick={press(line)}>
                {line.words}
              </button>
              {went ? (
                there ? (
                  <button type="button" className="w-meta gg-went" onClick={() => gig.open(went.part)}>
                    {WENT[went.to]}
                  </button>
                ) : (
                  <span className="w-meta gg-went">{WENT[went.to]}</span>
                )
              ) : null}
            </li>
          )
        })}
      </ul>
      {menu && box && acts ? <ContextMenu key={menu.name} label={menu.name} items={menu.items} x={box.left} y={box.bottom} anchor={menu.button} onClose={() => setMenu((was) => (was === menu ? null : was))} /> : null}
    </>
  )
}

/** The lines as they are typed: Return is the next one, and it opens on an empty one. */
function Writing({ label, placeholder, body, onWrite, onDone }: { label: string; placeholder?: string; body: string; onWrite: (body: string) => void; onDone: () => void }) {
  const edits = useWrites()
  const field = useRef<HTMLTextAreaElement>(null)
  const [typed, setTyped] = useState(() => (body.trim() ? `${body.trimEnd()}\n` : ''))
  // An Undo, or somebody else's line, is in the field too.
  const said = useRef(body)
  useEffect(() => {
    if (body !== said.current) setTyped(body)
    said.current = body
  }, [body])
  useAutoGrow(field, [typed])
  useEffect(() => {
    const at = field.current
    if (!at) return
    at.focus()
    at.setSelectionRange(at.value.length, at.value.length)
  }, [])
  return (
    <textarea
      ref={field}
      className="gg-writing"
      rows={1}
      aria-label={label}
      placeholder={placeholder}
      value={typed}
      {...fieldDir(typed, placeholder)}
      {...edits.type(({ target }) => {
        said.current = target.value
        setTyped(target.value)
        onWrite(target.value)
      })}
      onBlur={onDone}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.stopPropagation()
        event.currentTarget.blur()
      }}
    />
  )
}
