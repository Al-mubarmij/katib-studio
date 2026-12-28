/**
 * THE RUN OF SHOW ON A PHONE (ADR 0238 P-3b, drawings 15 and 16): the desk's table as a sheet of
 * rows, as the Outline is there, with the end over them and what goes first under them. A tap
 * opens a part's own screen in the sheet, with its length, how it is said, its place among those
 * that go first and its cue; a held press its menu; Edit gives each row the handle.
 *
 * Precedent: `reference/patterns/a-run-of-show.md` (its phone line), in the form of the Outline on
 * a phone (`OutlineSheet.tsx`) and `reference/patterns/the-navigation-stack.md`.
 */
import { useRef, useState } from 'react'
import { chromeCount, countWords, formatLength, SAID, timeOf } from '@katib/core'
import { Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { RolePage } from '@/pages/phone/propertiesSheet'
import { LockIcon } from '@/shared/icons'
import { FactsDot } from '@/shared/FactsDot'
import { ChoiceRow, FactRow } from '@/shared/phone/controls'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { backTo, CLOSE_LABEL } from '@/shared/phone/phoneWords'
import { useRowReorder } from '@/shared/phone/rowReorder'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import type { SheetHeight } from '@/shared/phone/sheetDrag'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import { roleInLists } from '../InspectorTab'
import type { TypeLensProps, TypePage } from '../typeParts'
import { CutPlaceRow, cutWord, STAYS } from './CutPlaceRow'
import { OrderRow } from '../typeViews/OrderRow'
import { PartRows } from './PartCard'
import { NONE } from './show'
import { SoundCueRow } from './soundCue'
import { runMenu, UNPAID, useRun, type Run, type RunPart } from './useRun'

const HEIGHTS: readonly SheetHeight[] = ['medium', 'large']
const TITLE = 'Run of show'
const ROLE_PAGE: TypePage = { title: 'Role', Page: ({ section, pop }) => section && <RolePage section={section} pop={pop} /> }

export function PhoneRunOfShow({ tempo, onClose, onPick }: TypeLensProps) {
  const run = useRun(tempo)
  const [editing, setEditing] = useState(false)
  const [partId, setPartId] = useState<string | null>(null)
  const [pages, setPages] = useState<readonly TypePage[]>([])
  const part = partId === null ? undefined : run?.partOf(partId)
  if (!run) return null
  const page = part ? pages.at(-1) : undefined
  const pop = () => (page ? setPages((was) => was.slice(0, -1)) : setPartId(null))
  const open = (id: string) => {
    onPick(id)
    setPages([])
    setPartId(id)
  }
  const { episode, format } = run
  const canOrder = run.parts.length > 1
  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={page?.title ?? part?.title ?? TITLE}
        modal={false}
        heights={HEIGHTS}
        openAt="large"
        close={{ label: CLOSE_LABEL }}
        back={part ? { accessibleName: backTo(page ? (pages.at(-2)?.title ?? part.title) : TITLE), onBack: pop } : undefined}
        act={part || !canOrder ? undefined : { label: editing ? 'Done' : 'Edit', writes: true, onAct: () => setEditing(!editing) }}
        className="phone-properties"
      >
        {part && page ? (
          <page.Page key={pages.length} document={episode} format={format} section={part.section} tempo={tempo} push={(next) => setPages([...pages, next])} pop={pop} />
        ) : part ? (
          <Part run={run} part={part} tempo={tempo} push={(next) => setPages([next])} onClose={onClose} onCut={() => setPartId(null)} />
        ) : (
          <Parts run={run} editing={editing && canOrder} onOpen={open} />
        )}
      </Sheet>
      {/* One entry a page, after the sheet's own, so the system's Back leaves a page first. */}
      {part ? <HistoryLayer onBack={() => setPartId(null)} /> : null}
      {part ? pages.map((_, index) => <HistoryLayer key={index} onBack={() => setPages((was) => was.slice(0, index))} />) : null}
    </>
  )
}

interface Held {
  part: RunPart
  list: readonly RunPart[]
  move: Run['move']
  row: HTMLElement
}

function Parts({ run, editing, onOpen }: { run: Run; editing: boolean; onOpen: (id: string) => void }) {
  const edits = useWrites()
  const [held, setHeld] = useState<Held | null>(null)
  const { parts, goes, facts } = run
  const all = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLDivElement>(null)
  const reorder = useRowReorder({ rows: parts, listRef: all, onMove: run.move })
  const reorderFirst = useRowReorder({ rows: goes, listRef: first, onMove: run.moveGoing })
  return (
    <>
      <div className="rs-phone__facts">
        <p className="w-subject rs-end">{facts.end}</p>
        {facts.rest.length > 0 ? (
          <p className="w-meta">
            {facts.rest.map(({ words, over }, index) => (
              <span key={words}>
                {index > 0 ? <FactsDot /> : null}
                <span className={cn(over && 'rs-over')}>{words}</span>
              </span>
            ))}
          </p>
        ) : null}
      </div>
      <div ref={all} className={cn('rs-phone__parts', run.hours && 'has-hours', reorder.drag && 'is-dragging')}>
        <PlainList label={TITLE}>
          {parts.map((part, index) => (
            <OrderRow
              key={part.id}
              id={part.id}
              name={part.title}
              index={index}
              count={parts.length}
              reorder={reorder}
              editing={editing}
              onHold={(row) => setHeld({ part, list: parts, move: run.move, row })}
              onPress={() => onOpen(part.id)}
              glyph={formatLength(part.start)}
              title={part.title}
              detail={<PartFacts part={part} />}
              value={
                <span className="rs-phone__length">
                  {part.fixed ? (
                    <span role="img" aria-label={STAYS}>
                      <LockIcon size={16} />
                    </span>
                  ) : null}
                  {timeOf(part.length) ?? NONE}
                </span>
              }
            />
          ))}
        </PlainList>
      </div>
      <div ref={first} className={cn(reorderFirst.drag && 'is-dragging')}>
        <ListGroup heading="Cut first">
          {goes.length === 0 ? <ListRow title="No parts yet." className="phone-item--none" /> : null}
          {goes.map((part, index) => (
            <OrderRow
              key={part.id}
              id={part.id}
              name={part.title}
              index={index}
              count={goes.length}
              reorder={reorderFirst}
              editing={editing && goes.length > 1}
              onHold={(row) => setHeld({ part, list: goes, move: run.moveGoing, row })}
              onPress={() => onOpen(part.id)}
              title={part.title}
              detail={`Then ends at ${formatLength(part.thenEnds)}`}
              chevron
            />
          ))}
        </ListGroup>
      </div>
      <p className="w-visually-hidden" aria-live="polite">
        {reorderFirst.said || reorder.said}
      </p>
      {held ? <ContextMenu label={held.part.title} items={runMenu(run, held.part, held.list, held.move, edits, ({ id }) => run.cut(id))} x={0} y={0} lift={held.row} onClose={() => setHeld(null)} /> : null}
    </>
  )
}

/** "Break · Word for word", "From notes · Cut 2nd", and a tease nobody pays off. */
function PartFacts({ part: { start, job, length, cut, tease } }: { part: RunPart }) {
  const facts = [job, SAID[length.said], cut === null ? null : cutWord(cut), tease.setup ? 'Setup' : null, tease.payoff ? 'Payoff' : null].filter((fact) => fact !== null)
  return (
    <>
      <span className="w-visually-hidden">Starts {formatLength(start)} </span>
      {facts.map((fact, index) => (
        <span key={fact}>
          {index > 0 ? <FactsDot /> : null}
          <Bidi>{fact}</Bidi>
        </span>
      ))}
      {tease.unpaid ? (
        <>
          <FactsDot />
          <span className="rs-over">{UNPAID[tease.unpaid]}</span>
        </>
      ) : null}
    </>
  )
}

/** A part's own screen (drawing 16). */
function Part({ run, part, tempo, push, onClose, onCut }: { run: Run; part: RunPart; tempo: number; push: (page: TypePage) => void; onClose: () => void; onCut: () => void }) {
  const { projectLanguage } = useStudio()
  const { episode, format } = run
  const { section } = part
  const rows = { document: episode, format, section, tempo, push }
  return (
    <>
      <ListGroup>
        <FactRow label="Starts" value={formatLength(part.start)} />
        <PartRows {...rows} only="length" />
        <FactRow label="Words" value={chromeCount(countWords(section.body))} />
      </ListGroup>
      <ListGroup>
        <ChoiceRow label="Role" answer={section.role ? roleInLists(section.role, format, projectLanguage.language) : 'No role'} onPress={() => push(ROLE_PAGE)} />
        <PartRows {...rows} only="said" />
        <CutPlaceRow {...rows} />
        <SoundCueRow {...rows} />
      </ListGroup>
      <ListGroup>
        {part.fixed ? null : (
          <ListRow
            title="Cut"
            tone="act"
            writes
            value={`Then ends at ${formatLength(part.endsWithout)}`}
            onPress={() => {
              run.cut(part.id)
              onCut()
            }}
          />
        )}
        <ListRow
          title="Open on the page"
          tone="act"
          onPress={() => {
            onClose()
            run.open(part.id)
          }}
        />
      </ListGroup>
    </>
  )
}
