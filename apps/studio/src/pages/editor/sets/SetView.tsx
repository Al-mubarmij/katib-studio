/**
 * A SET (ADR 0262 SU-2, drawing 07), in place of the writing: its name, and its jokes in the order they are
 * told, each with when it starts and how long it takes. A row is dragged to its place, or moved with Alt and
 * an arrow, and a joke is dragged in from the list beside it (`SetSidebar.tsx`). The last line says when the
 * set ends, and what is left of its minutes.
 *
 * Precedent: `reference/patterns/a-set-against-its-minutes.md`.
 */
import { useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { autoDir, cn, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ReorderIcon } from '@/shared/phone/icons'
import { factsLine } from '@/shared/FactsDot'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { useRowGrid } from '../typeViews/rowGrid'
import { CallWords } from './CallWords'
import { isRight } from '../jokes/jokeName'
import { PhoneSet } from './PhoneSet'
import { rowMenu } from './rowMenu'
import { shown, isJokeDrag, jokeOf, useSet, type OpenSet, type SetRow } from './useSet'
import '../typeViews/typeViews.css'
import './set.css'

export interface SetPhone {
  back: TopBarBack
  more?: () => MenuBarItem[]
  titleField?: ReactNode
}

export const NO_JOKES = 'No jokes yet.'

export function SetView({ phone }: { phone: SetPhone }) {
  const set = useSet()
  const compact = useCompactShell()
  if (!set) return null
  return compact ? <PhoneSet set={set} phone={phone} /> : <DeskSet key={set.set.id} set={set} />
}

function DeskSet({ set }: { set: OpenSet }) {
  const { changeDocument } = useStudio()
  const edits = useWrites()
  const view = useRef<HTMLDivElement>(null)
  const [said, setSaid] = useState('')
  const [menu, setMenu] = useState<{ row: SetRow; element: HTMLElement; x: number; y: number } | null>(null)
  /** The row a joke from the list would land before; the length of them for the end. */
  const [lands, setLands] = useState<number | null>(null)
  const { rows, ready } = set
  const movable = edits.limit === null && rows.length > 1
  const ofRow = (id: string) => rows.find((row) => row.id === id)?.of
  const pick = (id: string) => set.pick(ofRow(id) ?? null)
  const open = (id: string) => {
    const row = rows.find((one) => one.id === id)
    if (row && !row.gone) set.open(row.of)
  }
  const grid = useRowGrid({ rows, movable, onMove: set.move, scroller: () => view.current, say: setSaid, onPick: pick, onOpen: open })
  const current = set.selected ?? rows[0]

  const openMenu = (row: SetRow) => (event: MouseEvent<HTMLElement>) => {
    event.preventDefault()
    set.pick(row.of)
    const box = event.currentTarget.getBoundingClientRect()
    const fromKeys = event.clientX === 0 && event.clientY === 0
    setMenu({ row, element: event.currentTarget, x: fromKeys ? box.left : event.clientX, y: fromKeys ? box.bottom : event.clientY })
  }
  const onKeys = (row: SetRow) => (event: KeyboardEvent) => {
    if ((event.key !== 'Delete' && event.key !== 'Backspace') || event.target !== event.currentTarget || edits.limit !== null) return
    event.preventDefault()
    set.remove(row.of)
  }

  const over = (event: DragEvent) => {
    if (!isJokeDrag(event) || edits.limit !== null) return
    event.preventDefault()
    event.stopPropagation()
    event.dataTransfer.dropEffect = 'copy'
    const places = [...(grid.body.current?.querySelectorAll('[data-reorder-row]') ?? [])]
    const at = places.findIndex((element) => {
      const { top, height } = element.getBoundingClientRect()
      return event.clientY < top + height / 2
    })
    setLands(at < 0 ? places.length : at)
  }
  const drop = (event: DragEvent) => {
    if (!isJokeDrag(event) || lands === null) return
    event.preventDefault()
    event.stopPropagation()
    const of = jokeOf(event)
    setLands(null)
    if (set.jokes.some(({ id }) => id === of)) set.add(of, rows[lands]?.id)
  }

  return (
    <>
      {/* The whole of the page takes a joke from the list, by its row's Add button too. */}
      <div ref={view} className="tv-view st-view" role="region" aria-label={set.name} onDragOver={over} onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setLands(null)} onDrop={drop}>
        <header className="tv-head">
          <input
            className="w-page-title tv-title st-name"
            aria-label="Name of the set"
            placeholder="Untitled set"
            value={set.set.title}
            {...fieldDir(set.set.title)}
            {...edits.type((event) => void changeDocument(set.set.id, (doc) => ({ ...doc, title: event.target.value }), 'title'))}
          />
        </header>
        <table className="ep-table st-table" role="grid" aria-label="Jokes in the set" aria-readonly="true">
          <colgroup>
            <col className="st-col--start" />
            <col className="st-col--length" />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="w-label st-head">
                Starts
              </th>
              <th scope="col" className="w-label st-head">
                Length
              </th>
              <th scope="col" className="st-head">
                <span className="w-visually-hidden">Joke</span>
              </th>
            </tr>
          </thead>
          <tbody ref={grid.body} className={cn(grid.dragging && 'is-dragging')}>
            {ready && rows.length === 0 ? (
              <tr className={cn(lands !== null && 'lands-before')}>
                <td colSpan={3} className="w-empty ep-none">
                  {NO_JOKES}
                </td>
              </tr>
            ) : null}
            {ready
              ? rows.map((row, index) => {
                  const own = grid.row(row, index, row.id === current?.id, row === set.selected)
                  return (
                    <tr
                      key={row.id}
                      {...own}
                      className={cn(own.className, lands === index && 'lands-before', lands === rows.length && index === rows.length - 1 && 'lands-after')}
                      onKeyDown={(event) => {
                        onKeys(row)(event)
                        own.onKeyDown(event)
                      }}
                      onContextMenu={openMenu(row)}
                    >
                      <td className="w-meta ep-cell st-time">{row.start}</td>
                      <td className="w-value ep-cell st-time">{shown(row.length)}</td>
                      <th scope="row" className="ep-cell st-joke">
                        <div className="st-line">
                          <div className="st-words">
                            <span className="ep-title-line" {...autoDir(row.title)}>
                              {row.gone ? (
                                <span className="w-row-title st-gone">{row.title}</span>
                              ) : (
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  className="w-row-title ep-open"
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    if (!grid.wasDragged()) set.open(row.of)
                                  }}
                                >
                                  {row.title}
                                </button>
                              )}
                            </span>
                            {row.line ? (
                              <span className={cn('w-meta st-first', isRight(row.title) && 'is-right')} {...autoDir(row.line)}>
                                {row.line}
                              </span>
                            ) : null}
                            {row.facts.length > 0 ? <span className={cn('w-meta st-first', isRight(row.title) && 'is-right')}>{factsLine(row.facts.join(' · '))}</span> : null}
                            {row.calls.map((call) => (
                              <span key={call.to} className={cn('w-meta st-call', call.told !== 'before' && 'is-out', isRight(row.title) && 'is-right')}>
                                <CallWords call={call} />
                              </span>
                            ))}
                          </div>
                          {movable ? (
                            <span className="ep-handle st-handle" aria-hidden="true" {...grid.handle(row.id)}>
                              <ReorderIcon size={18} />
                            </span>
                          ) : null}
                        </div>
                      </th>
                    </tr>
                  )
                })
              : null}
          </tbody>
          {ready && rows.length > 0 ? (
            <tfoot>
              <tr>
                <td className="w-value ep-cell st-time st-ends">{set.ends}</td>
                <td colSpan={2} className="w-meta ep-cell st-ends">
                  Ends{set.left ? <span className={cn('st-left', set.left.over && 'is-out')}>{`${set.left.time} ${set.left.over ? 'over' : 'left'}`}</span> : null}
                </td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      <p className="w-visually-hidden" aria-live="polite">
        {said}
      </p>
      {menu ? (
        <ContextMenu
          label={menu.row.title}
          items={rowMenu(set, menu.row, edits)}
          x={menu.x}
          y={menu.y}
          opensAtPointer
          onClose={() => {
            menu.element.focus()
            setMenu(null)
          }}
        />
      ) : null}
    </>
  )
}
