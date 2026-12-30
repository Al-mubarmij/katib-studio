/**
 * A SPREADSHEET ON A PHONE (ADR 0259 point 4): a list of its rows, each named by the column with the most to
 * read, and each opening whole, a label over each value, with the row before and the row after a press away.
 * Its words are selected with a held finger, linked, marked and inserted as any material's are.
 *
 * "Filter and sort" lists the columns; a column's own page puts the rows in its order and ticks the values to
 * keep, the desk's own (`tableView.ts`).
 *
 * Precedent: `reference/patterns/a-table-read-and-filtered.md`, in the form
 * `reference/patterns/a-table-or-grid-on-a-phone.md` gives a table on a phone (Numbers' form: a record at a
 * time, with previous and next). Fetched with a phone's first table (ADR 0129).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { directionOfText } from '@katib/core'
import { cellText, type TableRow } from '@katib/core/sourceTable'
import { autoDir, Bidi, fieldDir } from '@katib/ui'
import { ChevronDownIcon, ChevronUpIcon } from '@/shared/icons'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { CLOSE_LABEL, backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import { useDrawn } from '../typeViews/useDrawn'
import { wordsIn, safeInLine } from './cellWords'
import { SEARCHED, turned, valuesWith } from './ColumnValues'
import { cellDir, linkedInPage, useLinkPress, wordsOf } from './drawnWords'
import type { MaterialPageProps } from './MaterialReader'
import { selectInPage } from './pageText'
import { EMPTY, keptWords, useTable, type OpenTable } from './tableView'
import './phoneTable.css'

const FILTER = 'Filter and sort'

/** The column a row is known by: the one with the most to read. */
function namingColumn(body: string, rows: readonly TableRow[], columns: number): number {
  const lengths = Array.from({ length: columns }, (_, column) => rows.slice(0, 100).reduce((sum, row) => sum + cellText(body, row, column).length, 0))
  return lengths.indexOf(Math.max(...lengths))
}

export default function PhoneTable({ material, idPrefix, onSelectionChange, reveal, links = [], onOpenLink, row = null, onRow }: MaterialPageProps) {
  const { body } = material
  const from = material.file!.table!
  const table = useTable(material)
  const { rows, count, sheets, sheet } = table
  const { heading, above, columns } = table.table
  const rootRef = useRef<HTMLDivElement>(null)
  const [filtering, setFiltering] = useState(false)
  const drawnLinks = useMemo(() => linkedInPage(links, body.length), [links, body.length])
  const found = reveal && reveal.end <= body.length && reveal.end > reveal.start ? reveal : null
  const cells = { body, links: drawnLinks, found }
  // The columns run the way their headings read, and so do a row's fields.
  const dir = directionOfText(body.slice(heading.start, heading.end)) ?? 'ltr'
  const at = row === null ? -1 : rows.findIndex(({ number }) => number === row)
  const opened = rows[at]
  useLinkPress(rootRef, drawnLinks, onOpenLink, true)

  const by = useMemo(() => namingColumn(body, table.table.rows, columns), [body, table.table.rows, columns])
  const [drawn, more] = useDrawn(`${sheet} ${JSON.stringify(table.view)}`)

  useEffect(() => {
    const onChange = () => {
      const words = wordsIn(rootRef.current, body)
      if (words !== undefined) onSelectionChange(words)
    }
    document.addEventListener('selectionchange', onChange)
    return () => document.removeEventListener('selectionchange', onChange)
  }, [body, onSelectionChange])

  // Words to show: their row opens, with the words selected.
  const showing = useRef(false)
  useEffect(() => {
    if (!found) return
    const number = table.find(found.start)
    showing.current = true
    onRow?.(number || null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal])
  useLayoutEffect(() => {
    const words = showing.current && rootRef.current!.querySelector('.mr-page__found')
    if (!words || !found) return
    showing.current = false
    selectInPage(rootRef.current!, found.start, found.end)
    onSelectionChange(safeInLine(body, found))
    words.scrollIntoView({ block: 'center' })
  })

  // A row opens at its top, and the list comes back where it was.
  const scrollerOf = () => rootRef.current!.closest('.phone-sheet__body') ?? document.scrollingElement ?? document.documentElement
  const left = useRef(0)
  const was = useRef(row)
  useLayoutEffect(() => {
    if (was.current === row) return
    const root = rootRef.current!
    const scroller = scrollerOf()
    if (row === null) {
      scroller.scrollTop = left.current
      root.querySelector<HTMLElement>(`[data-row="${was.current}"] button`)?.focus({ preventScroll: true })
    } else {
      if (!showing.current) scroller.scrollTop = 0
      root.focus({ preventScroll: true })
    }
    was.current = row
  }, [row])
  const open = (number: number) => {
    left.current = scrollerOf().scrollTop
    onRow?.(number)
  }

  if (row !== null && opened) {
    const step = (label: string, by: 1 | -1) => {
      const to = rows[at + by]
      return (
        <button type="button" className="phone-table__step" aria-label={label} aria-disabled={!to || undefined} onClick={() => to && onRow?.(to.number)}>
          {by < 0 ? <ChevronUpIcon size={24} /> : <ChevronDownIcon size={24} />}
        </button>
      )
    }
    return (
      <div ref={rootRef} id={`${idPrefix}-body`} className="phone-table" tabIndex={-1}>
        <HistoryLayer onBack={() => onRow?.(null)} />
        <div className="phone-table__bar">
          <span className="phone-table__count" role="status">
            {at + 1} of {rows.length}
          </span>
          {step('Previous row', -1)}
          {step('Next row', 1)}
        </div>
        <dl className="phone-table__fields" dir={dir}>
          {opened.cells.map(({ start, end }, column) =>
            end > start ? (
              <div key={column}>
                <dt>
                  <Bidi>{table.nameOf(column)}</Bidi>
                </dt>
                <dd data-at={start} {...cellDir(body.slice(start, end))}>
                  {wordsOf(cells, start, end)}
                </dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>
    )
  }

  return (
    <div ref={rootRef} id={`${idPrefix}-body`} className="phone-table" tabIndex={-1}>
      {from > 0 ? (
        <div className="w-prose mr-page phone-table__before" data-at={0} {...autoDir(body.slice(0, from))}>
          {wordsOf(cells, 0, body.slice(0, from).trimEnd().length)}
        </div>
      ) : null}
      {above.map(({ start, end }) => (
        <p key={start} className="phone-table__above" data-at={start} {...autoDir(body.slice(start, end))}>
          {wordsOf(cells, start, end)}
        </p>
      ))}
      <div className="phone-table__bar">
        <button type="button" className="phone-table__filter" aria-haspopup="dialog" aria-expanded={filtering} onClick={() => setFiltering(true)}>
          {FILTER}
        </button>
        <span className="phone-table__count" role="status">
          {count}
        </span>
      </div>
      {sheets.length > 1 ? (
        <select className="ed-control phone-select phone-table__sheet" aria-label="Sheet" value={sheet} onChange={(event) => table.openSheet(Number(event.target.value))}>
          {sheets.map(({ name }, index) => (
            <option key={index} value={index}>
              {name}
            </option>
          ))}
        </select>
      ) : null}
      <PlainList label={material.title || material.file!.name}>
        {rows.slice(0, drawn).map((each) => {
          const facts = heading.cells.flatMap((_, column) => (column === by ? [] : [cellText(body, each, column)])).filter(Boolean)
          const title = cellText(body, each, by)
          return (
            <li key={each.number} className="phone-item phone-table__row" data-row={each.number}>
              <button type="button" className="phone-item__main" onClick={() => open(each.number)}>
                <span className="phone-item__text">
                  <span className="phone-item__line1 phone-table__words" {...autoDir(title || facts[0] || '')}>
                    {title || facts[0]}
                  </span>
                  <span className="phone-item__line2" dir={dir}>
                    {(title ? facts : facts.slice(1)).slice(0, 4).map((fact, index) => (
                      <span key={index}>
                        {index > 0 ? ' · ' : null}
                        <Bidi>{fact}</Bidi>
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
        {rows.length > drawn ? <li ref={more} aria-hidden="true" className="phone-table__more" /> : null}
      </PlainList>
      {filtering ? <FilterSheet table={table} onClose={() => setFiltering(false)} /> : null}
    </div>
  )
}

function FilterSheet({ table, onClose }: { table: OpenTable; onClose: () => void }) {
  const [column, setColumn] = useState<number | null>(null)
  const { view, nameOf } = table
  const said = (at: number) => {
    const kept = view.kept[at]
    const order = view.sorted?.column === at ? (view.sorted.down ? 'Descending' : 'Ascending') : null
    return [kept && keptWords(kept), order].filter(Boolean).join(' · ') || undefined
  }
  return (
    <>
      <Sheet
        open
        modal
        title={column === null ? FILTER : nameOf(column)}
        heights={['large']}
        onClose={onClose}
        close={{ label: CLOSE_LABEL }}
        back={column === null ? undefined : { accessibleName: backTo(FILTER), onBack: () => setColumn(null) }}
        act={column === null ? undefined : { label: 'Clear', disabled: !view.kept[column], onAct: () => table.keep(column, []) }}
        className="phone-full-sheet"
      >
        {column === null ? (
          <ListGroup>
            {Array.from({ length: table.table.columns }, (_, at) => (
              <ListRow key={at} title={nameOf(at)} detail={said(at)} chevron onPress={() => setColumn(at)} />
            ))}
          </ListGroup>
        ) : (
          <ColumnPage key={column} table={table} column={column} />
        )}
      </Sheet>
      {column === null ? null : <HistoryLayer onBack={() => setColumn(null)} />}
    </>
  )
}

function ColumnPage({ table, column }: { table: OpenTable; column: number }) {
  const { view } = table
  const kept = view.kept[column] ?? []
  const values = table.valuesOf(column)
  const [typed, setTyped] = useState('')
  const [drawn, more] = useDrawn(typed)
  const shown = valuesWith(values, typed)
  const sorted = view.sorted?.column === column ? view.sorted : null
  return (
    <>
      <ListGroup>
        <ListRow title="Sort ascending" checked={sorted?.down === false} checkAt="leading" onPress={() => table.sort(sorted?.down === false ? null : { column, down: false })} />
        <ListRow title="Sort descending" checked={sorted?.down === true} checkAt="leading" onPress={() => table.sort(sorted?.down === true ? null : { column, down: true })} />
      </ListGroup>
      {values.length > SEARCHED ? (
        <span className="phone-field__box phone-table__find">
          <input type="search" className="phone-field__input" aria-label="Find" placeholder="Find" autoComplete="off" enterKeyHint="search" {...fieldDir(typed)} value={typed} onChange={(event) => setTyped(event.target.value)} />
        </span>
      ) : null}
      <ListGroup>
        {shown.slice(0, drawn).map(({ text, rows }) => (
          <ListRow key={text} title={text || EMPTY} count={rows} checked={kept.includes(text)} checkAt="leading" onPress={() => table.keep(column, turned(kept, text))} />
        ))}
        {shown.length > drawn ? <li ref={more} aria-hidden="true" className="phone-table__more" /> : null}
      </ListGroup>
    </>
  )
}
