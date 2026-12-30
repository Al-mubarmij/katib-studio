/**
 * THE RUN OF SHOW (ADR 0238 P-3b): the episode's parts in the page's order, each with when it
 * starts, how it is said, how long it is and when it must start for the show to end on time; the
 * end against the target over them; and what goes first when it is too long. It is the page in
 * another shape: a row dragged is the part moved, a length typed is the part's, and Cut is the
 * studio's own, into Cuts.
 *
 * The keyboard, the drag and the rows are the season's (`rowGrid.ts`); Tab goes on to a row's
 * length, or to its Cut. A press on a row selects it, and the Inspector shows it; its title and
 * Return go to its words.
 *
 * Precedent: `reference/patterns/a-run-of-show.md` (Runsheet, Rundown Creator, Rundown Studio), in
 * the form of `reference/patterns/an-outline-with-columns.md`.
 */
import { Suspense, lazy, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { directionOfText, formatLength, lengthIsApart, SAID, setPlannedSeconds, soundCueOf, timeOf } from '@katib/core'
import { autoDir, Bidi, cn, passageLang, sideOf, Words, whole } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { LockIcon, VolumeIcon } from '@/shared/icons'
import { FactsDot } from '@/shared/FactsDot'
import { ReorderIcon } from '@/shared/phone/icons'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { TypeLensProps } from '../typeParts'
import { STAYS } from './CutPlaceRow'
import { LengthField } from '../typeViews/LengthField'
import { useRowGrid } from '../typeViews/rowGrid'
import { NONE } from './show'
import { runMenu, UNPAID, useRun, type Run, type RunPart } from './useRun'
import './podcast.css'
import './runOfShow.css'

const Phone = lazy(() => import('./PhoneRunOfShow').then((m) => ({ default: m.PhoneRunOfShow })))

export function RunOfShow(props: TypeLensProps) {
  const run = useRun(props.tempo)
  if (!run) return null
  return props.phone ? (
    <Suspense fallback={null}>
      <Phone {...props} />
    </Suspense>
  ) : (
    <Desk {...props} run={run} />
  )
}

interface Menu {
  part: RunPart
  list: readonly RunPart[]
  move: Run['move']
  row: HTMLElement
  x: number
  y: number
}

function Desk({ run, section, onPick }: TypeLensProps & { run: Run }) {
  const edits = useWrites()
  const view = useRef<HTMLDivElement>(null)
  const [said, setSaid] = useState('')
  const [menu, setMenu] = useState<Menu | null>(null)
  const { parts, goes, facts, timed } = run
  const side = sideOf(parts.map(({ title }) => title))
  const scroller = () => view.current?.closest('.ed-ms-scroll') ?? null

  // The page it stands for is hidden, so the keyboard comes here, to the part it was in.
  useEffect(() => {
    const row = view.current?.querySelector<HTMLElement>('tr[tabindex="0"]')
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: 'nearest' })
  }, [])

  /** Cut, and the keyboard to the next of them. */
  const cut = (part: RunPart) => {
    const at = goes.findIndex(({ id }) => id === part.id)
    const next = goes[at + 1] ?? goes[at - 1]
    run.cut(part.id)
    requestAnimationFrame(() => {
      const row = next && at !== -1 ? view.current?.querySelector<HTMLElement>(`.rs-first [data-reorder-row="${CSS.escape(next.id)}"]`) : null
      ;(row ?? view.current?.querySelector<HTMLElement>('tr[tabindex="0"]'))?.focus({ preventScroll: true })
    })
  }
  const shared = { run, section, onPick, scroller, say: setSaid, onMenu: setMenu }

  return (
    <div className={cn('rs-view', run.hours && 'has-hours')} ref={view}>
      <p className="w-meta rs-facts">
        <span className="rs-end">{facts.end}</span>
        {facts.rest.map(({ words, over }) => (
          <span key={words}>
            <FactsDot />
            <span className={cn(over && 'rs-over')}>{words}</span>
          </span>
        ))}
      </p>
      <table className="ep-table rs-parts" role="grid" aria-label="Run of show" aria-readonly="true">
        <colgroup>
          <col className="rs-col--start" />
          <col />
          <col className="rs-col--said" />
          <col className="rs-col--length" />
          {timed ? <col className="rs-col--must" /> : null}
        </colgroup>
        <thead>
          <tr>
            {['Starts', 'Part', 'Said', 'Length', ...(timed ? ['Must start by'] : [])].map((label) => (
              <th key={label} scope="col" dir={label === 'Part' ? side : undefined} className={cn('w-label ep-colhead rs-head', label === 'Said' && 'rs-cell--said')}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <Rows {...shared} list={parts} move={run.move}>
          {(part, stop, open) => (
            <>
              <th scope="row" className="ep-cell rs-cell--part" dir={side}>
                <Name part={part} open={open} />
                <Cue text={soundCueOf(part.section).trim()} dir={directionOfText(part.title) ?? 'ltr'} />
              </th>
              <td className="w-meta ep-cell rs-cell--said">{SAID[part.length.said]}</td>
              <td className="ep-cell rs-cell--time">
                <Length run={run} part={part} tabIndex={stop} />
              </td>
              {timed ? <td className="w-meta ep-cell rs-cell--time">{part.mustStartBy === null ? NONE : formatLength(part.mustStartBy)}</td> : null}
            </>
          )}
        </Rows>
      </table>
      <h2 className="w-card-title rs-heading">Cut first</h2>
      {goes.length === 0 ? (
        <p className="w-empty rs-none">No parts yet.</p>
      ) : (
        <table className="ep-table rs-first" role="grid" aria-label="Cut first" aria-readonly="true">
          <colgroup>
            <col className="rs-col--start" />
            <col />
            <col className="rs-col--length" />
            <col className="rs-col--ends" />
            <col className="rs-col--cut" />
          </colgroup>
          <Rows {...shared} list={goes} move={run.moveGoing} numbered>
            {(part, stop, open) => (
              <>
                <th scope="row" className="ep-cell rs-cell--part" dir={side}>
                  <Name part={part} open={open} />
                </th>
                <td className="w-meta ep-cell rs-cell--time rs-cell--length">{timeOf(part.length) ?? NONE}</td>
                <td className="w-meta ep-cell rs-cell--time rs-cell--ends">
                  Then ends at <span className="rs-end">{formatLength(part.thenEnds)}</span>
                </td>
                <td className="ep-cell rs-cell--cut">
                  <button type="button" className="ed-control" aria-label={`Cut “${part.title}”`} tabIndex={stop} {...edits.press(() => cut(part))}>
                    Cut
                  </button>
                </td>
              </>
            )}
          </Rows>
        </table>
      )}
      <p className="w-visually-hidden" aria-live="polite">
        {said}
      </p>
      {menu ? (
        <ContextMenu
          label={menu.part.title}
          items={runMenu(run, menu.part, menu.list, menu.move, edits, cut)}
          x={menu.x}
          y={menu.y}
          opensAtPointer
          onClose={() => {
            menu.row.focus()
            setMenu(null)
          }}
        />
      ) : null}
    </div>
  )
}

interface RowsProps<P extends RunPart> {
  run: Run
  list: readonly P[]
  move: Run['move']
  section: string | null
  onPick: (id: string) => void
  scroller: () => Element | null
  say: (words: string) => void
  onMenu: (menu: Menu) => void
  /** Its place in the list stands where its start does. */
  numbered?: true
  /** The row's cells after the first. */
  children: (part: P, stop: 0 | -1, open: () => void) => ReactNode
}

function Rows<P extends RunPart>({ run, list, move, section, onPick, scroller, say, onMenu, numbered, children }: RowsProps<P>) {
  const edits = useWrites()
  const movable = edits.limit === null && list.length > 1
  const grid = useRowGrid({ rows: list, movable, onMove: move, scroller, say, onPick, onOpen: run.open })
  const current = list.find(({ id }) => id === section) ?? list[0]
  const openMenu = (part: P) => (event: MouseEvent<HTMLTableRowElement>) => {
    event.preventDefault()
    onPick(part.id)
    const box = event.currentTarget.getBoundingClientRect()
    const fromKeys = event.clientX === 0 && event.clientY === 0
    onMenu({ part, list, move, row: event.currentTarget, x: fromKeys ? box.left : event.clientX, y: fromKeys ? box.bottom : event.clientY })
  }
  return (
    <tbody ref={grid.body} className={cn(grid.dragging && 'is-dragging')}>
      {list.map((part, index) => (
        <tr key={part.id} {...grid.row(part, index, part === current, part.id === section)} onContextMenu={openMenu(part)}>
          <td className="w-meta ep-cell rs-cell--time">
            {movable ? (
              <span className="ep-handle" aria-hidden="true" {...grid.handle(part.id)}>
                <ReorderIcon size={18} />
              </span>
            ) : null}
            {numbered ? index + 1 : formatLength(part.start)}
          </td>
          {children(part, part === current ? 0 : -1, () => {
            // A drag that began on the title is not a press on it.
            if (!grid.wasDragged()) run.open(part.id)
          })}
        </tr>
      ))}
    </tbody>
  )
}

/** A part's name, with its job where that is paid for, its marks, and the lock. */
function Name({ part, open }: { part: RunPart; open: () => void }) {
  const { job, title, tease, fixed } = part
  return (
    <span className="rs-name" {...autoDir(title)}>
      {job ? (
        <Words className="ed-section-marker" lang={passageLang(job) ?? 'en'}>{job}</Words>
      ) : null}
      <button type="button" tabIndex={-1} className="w-row-title ep-open" onClick={open}>
        {whole(title)}
      </button>
      {tease.setup ? <span className="ed-section-marker rs-mark" lang="en">Setup</span> : null}
      {tease.payoff ? <span className="ed-section-marker rs-mark" lang="en">Payoff</span> : null}
      {tease.unpaid ? <span className="w-meta rs-over">{UNPAID[tease.unpaid]}</span> : null}
      {fixed ? (
        <Tooltip label={STAYS}>
          <span className="rs-lock" role="img" aria-label={STAYS}>
            <LockIcon size={14} />
          </span>
        </Tooltip>
      ) : null}
    </span>
  )
}

/** What is heard as it starts, under its title and on the side that starts. */
function Cue({ text, dir }: { text: string; dir: 'ltr' | 'rtl' }) {
  return text ? (
    <span className="w-meta rs-cue" dir={dir}>
      <VolumeIcon size={14} />
      <Bidi>{text}</Bidi>
    </span>
  ) : null
}

/** A part's length, and the field it is typed in once it is pressed. */
function Length({ run, part, tabIndex }: { run: Run; part: RunPart; tabIndex: number }) {
  const { changeDocument } = useStudio()
  const edits = useWrites()
  const button = useRef<HTMLButtonElement>(null)
  const [typing, setTyping] = useState(false)
  const back = useRef(false)
  const { id, length, section, title } = part
  useEffect(() => {
    if (!typing && back.current) button.current?.focus()
    back.current = false
  }, [typing])
  const shown = timeOf(length) ?? NONE
  const name = `${lengthIsApart(section, run.format) ? 'Ads' : 'Length'} of “${title}”`
  if (typing)
    return (
      <LengthField
        id={`rs-length-${id}`}
        label={name}
        planned={length.planned}
        placeholder={formatLength(length.open ? 0 : length.seconds)}
        place="cell"
        onKeep={(seconds) => void changeDocument(run.episode.id, (doc) => setPlannedSeconds(doc, id, seconds))}
        onDone={(byKey) => {
          back.current = byKey
          setTyping(false)
        }}
      />
    )
  return (
    <button ref={button} type="button" className="w-value rs-length" tabIndex={tabIndex} aria-label={`${name}: ${shown}`} {...edits.press(() => setTyping(true))}>
      {shown}
    </button>
  )
}
