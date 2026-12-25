/**
 * EPISODES (ADR 0238): the show as one table, season by season, in the order it goes out. The
 * podcast opens here. The writer orders the season by dragging its rows, and the numbers follow;
 * says how far along each episode is, in its row; and goes into one by its title or by Return.
 *
 * THE KEYBOARD is a grid's: one stop, the arrow keys, Home and End move the row, Return opens it
 * and Tab goes on to the row's stage. Alt and an arrow moves the episode itself, as the row's own
 * menu does (WCAG 2.5.7). A click anywhere but the title selects the row, and the Inspector shows
 * its facts.
 *
 * THE ORDER is the project's order of documents. A row moves only inside its own season and only
 * while the table is in that order: a season is changed in the Inspector, and a sort by a column
 * is a way of looking.
 *
 * Precedent: `reference/patterns/episodes-in-a-table.md` (Baserow's episode table, HubSpot's list
 * of a show's episodes), in the form of `reference/patterns/an-outline-with-columns.md`; the drag
 * is `reference/patterns/reordering-sections-by-drag.md`'s. New episode is
 * `reference/patterns/an-episode-template.md`'s.
 */
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { EPISODE_STAGES } from '@katib/packs/podcast'
import { Bidi, autoDir, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ChevronDownIcon, ChevronUpIcon, PlusIcon } from '@/shared/icons'
import { ReorderIcon } from '@/shared/phone/icons'
import { useRowReorder } from '@/shared/phone/rowReorder'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { ContextMenu } from '../ContextMenu'
import { useType } from '../typeParts'
import { StageSelect } from './EpisodeFacts'
import { episodeMenu } from './episodeMenu'
import { FormatsButton } from './FormatsButton'
import { countsOf, factsOf, inView, NONE, numberWord, useShow, type Episode, type Show } from './show'
import { newEpisode } from './startEpisode'
import './podcast.css'

const PhoneEpisodes = lazy(() => import('./PhoneEpisodes').then((m) => ({ default: m.PhoneEpisodes })))

/** The next three to go out, on a phone's project screen; the last three once every one has. */
export function NextEpisodes({ draw }: { draw: (documentId: string, facts: readonly string[]) => ReactNode }) {
  const { ready, episodes } = useShow()
  if (!ready) return null
  const next = episodes.filter((episode) => !episode.stage.keepsNumber)
  return (next.length > 0 ? next.slice(0, 3) : episodes.slice(-3)).map((episode) => draw(episode.id, factsOf(episode)))
}

const NEW = 'New episode'
const COLUMNS = [
  { id: 'number', label: 'No.' },
  { id: 'title', label: 'Title' },
  { id: 'stage', label: 'Stage' },
  { id: 'length', label: 'Length' },
  { id: 'reason', label: 'Why this one is here' },
] as const
type Column = (typeof COLUMNS)[number]['id']
interface RowMenu {
  episode: Episode
  /** The rows it moves among. */
  rows: readonly Episode[]
  row: HTMLElement
  x: number
  y: number
}
interface Sort {
  column: Column
  down: boolean
}

const text = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
const BY: Record<Column, (a: Episode, b: Episode) => number> = {
  number: (a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || 0,
  title: (a, b) => text(a.title, b.title),
  stage: (a, b) => EPISODE_STAGES.indexOf(a.stage) - EPISODE_STAGES.indexOf(b.stage),
  length: (a, b) => a.seconds - b.seconds,
  reason: (a, b) => text(a.reason, b.reason),
}

export function EpisodesView({ phone }: { phone: { back: TopBarBack } }) {
  return useCompactShell() ? (
    <Suspense fallback={null}>
      <PhoneEpisodes back={phone.back} />
    </Suspense>
  ) : (
    <DeskEpisodes />
  )
}

function DeskEpisodes() {
  const studio = useStudio()
  const acts = useType()?.acts
  const show = useShow()
  const { episodes, seasons, season, stage, see, ready } = show
  const edits = useWrites()
  const [sort, setSort] = useState<Sort | null>(null)
  const [menu, setMenu] = useState<RowMenu | null>(null)
  const [said, setSaid] = useState('')
  const view = useRef<HTMLDivElement>(null)
  const shown = inView(show)
  const current = shown.find((episode) => episode === show.selected) ?? shown[0]
  const inSeason = episodes.filter((episode) => season === 'all' || episode.season === season)

  // The project opened on this table, with nothing else holding the keyboard.
  useEffect(() => {
    if (ready && document.activeElement === document.body) view.current?.querySelector<HTMLElement>('tr[tabindex="0"]')?.focus({ preventScroll: true })
  }, [ready])

  const press = (column: Column) => setSort(sort?.column !== column ? { column, down: false } : sort.down ? null : { column, down: true })
  const counts = countsOf(inSeason)

  return (
    <>
    <div className="ep-view" ref={view}>
      <header className="ep-head">
        <h1 className="w-page-title ep-title">Episodes</h1>
        {seasons.length > 1 ? (
          <select className="ed-control" aria-label="Season" value={season} onChange={(event) => see({ season: event.target.value === 'all' ? 'all' : Number(event.target.value) })}>
            {seasons.map((one) => (
              <option key={one} value={one}>{`Season ${one}`}</option>
            ))}
            <option value="all">All seasons</option>
          </select>
        ) : null}
        {episodes.length > 0 ? (
          <select className="ed-control" aria-label="Stage" value={stage ?? ''} onChange={(event) => see({ stage: event.target.value || null })}>
            <option value="">All stages</option>
            {EPISODE_STAGES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        ) : null}
        <FormatsButton name={NEW} className="ed-control--accent" onChoose={(formatId) => acts && void newEpisode(studio, acts.goToSection, formatId)}>
          <PlusIcon size={14} />
          {NEW}
        </FormatsButton>
      </header>
      {ready && episodes.length > 0 ? (
        <p className="w-meta ep-counts">
          <span className="ep-counts__all">{counts[0]}</span>
          {counts.slice(1).map((count) => ` · ${count}`)}
        </p>
      ) : null}
      <table className="ep-table" role="grid" aria-label="Episodes" aria-readonly="true">
        <colgroup>
          {COLUMNS.map(({ id }) => (
            <col key={id} className={`ep-col--${id}`} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {COLUMNS.map(({ id, label }) => {
              const sorted = sort?.column === id ? sort : null
              return (
                <th key={id} scope="col" aria-sort={sorted ? (sorted.down ? 'descending' : 'ascending') : undefined} className={cn('w-label ep-colhead', `ep-cell--${id}`)}>
                  <button type="button" className="ep-sort" onClick={() => press(id)}>
                    <span className="ep-sort__label">{label}</span>
                    {sorted ? sorted.down ? <ChevronDownIcon size={14} /> : <ChevronUpIcon size={14} /> : null}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        {ready && shown.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={COLUMNS.length} className="w-empty ep-none">
                {episodes.length === 0 ? 'No episodes yet.' : 'No episodes at this stage.'}
              </td>
            </tr>
          </tbody>
        ) : null}
        {ready
          ? (season === 'all' ? seasons : [season]).map((one) => (
              <Season
                key={one}
                show={show}
                name={season === 'all' && seasons.length > 1 ? `Season ${one}` : null}
                rows={shown.filter((episode) => episode.season === one)}
                sort={sort}
                current={current}
                scroller={() => view.current}
                onMenu={setMenu}
                say={setSaid}
              />
            ))
          : null}
      </table>
    </div>
    <p className="w-visually-hidden" aria-live="polite">
      {said}
    </p>
    {menu ? (
      <ContextMenu
        label={menu.episode.title}
        items={episodeMenu(show, menu.episode, menu.rows, edits)}
        x={menu.x}
        y={menu.y}
        opensAtPointer
        onClose={() => {
          menu.row.focus()
          setMenu(null)
        }}
      />
    ) : null}
    </>
  )
}

interface SeasonProps {
  show: Show
  name: string | null
  rows: Episode[]
  sort: Sort | null
  current: Episode | undefined
  scroller: () => Element | null
  onMenu: (menu: RowMenu) => void
  /** Where a row landed, for a screen reader. */
  say: (words: string) => void
}

/** One season's rows, which are dragged among themselves. */
function Season({ show, name, rows: given, sort, current, scroller, onMenu, say }: SeasonProps) {
  const edits = useWrites()
  const body = useRef<HTMLTableSectionElement>(null)
  const start = useRef<{ x: number; y: number; id: string } | null>(null)
  // A drag that moved a row is not also a click on it.
  const dragged = useRef(false)
  // The row to give the keyboard back to, once it has been drawn in its new place.
  const follow = useRef<string | null>(null)
  const rows = sort ? [...given].sort((a, b) => (sort.down ? -1 : 1) * BY[sort.column](a, b)) : given
  const reorder = useRowReorder({ rows, listRef: body, onMove: show.move, scroller })
  const { said } = reorder
  useEffect(() => {
    if (said) say(said)
  }, [said, say])
  const movable = sort === null && edits.limit === null && rows.length > 1

  const rowOf = (id: string) => body.current?.querySelector<HTMLElement>(`[data-reorder-row="${id}"]`)
  useLayoutEffect(() => {
    if (follow.current === null) return
    const row = rowOf(follow.current)
    if (row && row !== document.activeElement) row.focus()
    follow.current = null
  })

  const pick = (episode: Episode) => show.see({ selected: episode.id })
  const onKey = (episode: Episode) => (event: KeyboardEvent<HTMLTableRowElement>) => {
    // The row's own keys; its title and its stage have theirs.
    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.shiftKey) return
    if (event.key === 'Enter' && !event.altKey) {
      event.preventDefault()
      show.open(episode.id)
      return
    }
    const by = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (event.altKey) {
      const to = rows[rows.indexOf(episode) + by]
      if (by === 0) return
      event.preventDefault()
      if (!to || !movable) return
      follow.current = episode.id
      show.move(episode.id, to.id)
      say(`“${episode.title}”, ${rows.indexOf(to) + 1} of ${rows.length}`)
      return
    }
    const all = [...(event.currentTarget.closest('table')?.querySelectorAll<HTMLElement>('[data-reorder-row]') ?? [])]
    const target = by !== 0 ? all[all.indexOf(event.currentTarget) + by] : event.key === 'Home' ? all[0] : event.key === 'End' ? all.at(-1) : undefined
    if (!target) return
    event.preventDefault()
    show.see({ selected: target.dataset.reorderRow! })
    target.focus()
  }

  /** A row is picked up by the mouse once it moves; a finger has the handle, whose drag is its own
   *  and passes through here without a second drop. */
  const pointer = (episode: Episode) => {
    const handle = reorder.handle(episode.id)
    return {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        dragged.current = false
        if (movable && event.pointerType === 'mouse' && event.button === 0 && !(event.target as Element).closest('select, .ep-handle')) start.current = { x: event.clientX, y: event.clientY, id: episode.id }
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (dragged.current) handle.onPointerMove(event)
        else if (start.current?.id === episode.id && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 4) {
          start.current = null
          dragged.current = true
          handle.onPointerDown(event)
        }
      },
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        start.current = null
        if (dragged.current) handle.onPointerUp(event)
      },
      onPointerCancel: () => {
        start.current = null
        handle.onPointerCancel()
      },
      onPointerLeave: () => {
        if (!reorder.drag) start.current = null
      },
    }
  }

  const openMenu = (episode: Episode) => (event: MouseEvent<HTMLTableRowElement>) => {
    event.preventDefault()
    pick(episode)
    const box = event.currentTarget.getBoundingClientRect()
    const fromKeys = event.clientX === 0 && event.clientY === 0
    onMenu({ episode, rows: sort ? [episode] : rows, row: event.currentTarget, x: fromKeys ? box.left : event.clientX, y: fromKeys ? box.bottom : event.clientY })
  }

  return (
    <tbody ref={body} className={cn(reorder.drag && 'is-dragging')} aria-label={name ?? undefined}>
      {name && given.length > 0 ? (
        <tr className="ep-season">
          <th scope="rowgroup" colSpan={COLUMNS.length} className="w-label">
            {name}
          </th>
        </tr>
      ) : null}
      {rows.map((episode, index) => {
        const isCurrent = episode === current
        const stop = isCurrent ? 0 : -1
        return (
          <tr
            key={episode.id}
            data-reorder-row={episode.id}
            tabIndex={stop}
            aria-selected={episode === show.selected}
            className={cn(
              'ep-row',
              episode === show.selected && 'is-selected',
              reorder.drag?.id === episode.id && 'is-lifted',
              reorder.landsBefore(index) && 'lands-before',
              reorder.landsLast && index === rows.length - 1 && reorder.drag?.id !== episode.id && 'lands-after',
            )}
            onKeyDown={onKey(episode)}
            onClick={() => {
              if (!dragged.current) pick(episode)
            }}
            onContextMenu={openMenu(episode)}
            {...pointer(episode)}
          >
            <td className="w-meta ep-cell ep-cell--number">
              {movable ? (
                <span className="ep-handle" aria-hidden="true" {...reorder.handle(episode.id)}>
                  <ReorderIcon size={18} />
                </span>
              ) : null}
              <span className="w-visually-hidden">{episode.number === null ? numberWord(episode) : `Episode ${episode.number}`}</span>
              <span aria-hidden="true">{episode.number ?? NONE}</span>
            </td>
            <th scope="row" className="ep-cell ep-cell--title">
              <span className="ep-title-line" {...autoDir(episode.title)}>
                <button
                  type="button"
                  tabIndex={-1}
                  className="w-row-title ep-open"
                  onClick={(event) => {
                    event.stopPropagation()
                    if (!dragged.current) show.open(episode.id)
                  }}
                >
                  {episode.title}
                </button>
              </span>
            </th>
            <td className="ep-cell ep-cell--stage" onClick={() => pick(episode)}>
              <StageSelect show={show} episode={episode} label={`Stage of “${episode.title}”`} tabIndex={stop} />
            </td>
            <td className="w-value ep-cell ep-cell--length">
              {episode.length}
              {episode.over ? <span className="w-meta ep-over">{episode.over}</span> : null}
            </td>
            <td className="w-meta ep-cell ep-cell--reason">
              <Bidi>{episode.reason}</Bidi>
            </td>
          </tr>
        )
      })}
    </tbody>
  )
}
