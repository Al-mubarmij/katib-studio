/**
 * A SPREADSHEET ON ITS OWN PAGE, at the desk and in the pane beside the writing (ADR 0259 point 4): the rows a
 * client sent, read from the material's text (`@katib/core/sourceTable`), so a cell's words are selected,
 * linked, marked, quoted and found as any material's are, by their place in that text.
 *
 * Above it a line that stays: a pop-up for each column with the values it holds, and how many rows of how
 * many are shown. A heading sorts by its column: up, then down, then the file's own order. Both are the
 * reader's own (`tableView.ts`).
 *
 * A GRID (WAI-ARIA APG): one stop for Tab, the arrows from cell to cell, and Enter takes the cell's words in
 * hand, as a selection made with the mouse does. Its rows are drawn as they come near, `CHUNK` at a time, and
 * a screen reader is told how many there are.
 *
 * Precedent: `reference/patterns/a-table-read-and-filtered.md` (Numbers' Quick Filter, Google Sheets' filter
 * views, the APG's sortable table and data grid), on the page `reference/patterns/a-materials-own-page.md`
 * lays out. Fetched with the first table (ADR 0129).
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent } from 'react'
import { firstStrongDirection } from '@katib/core'
import { cellText, type SheetTable, type TableRow } from '@katib/core/sourceTable'
import { autoDir, Bidi, cn } from '@katib/ui'
import { ChevronDownIcon, ChevronUpIcon } from '@/shared/icons'
import { ColumnValues } from './ColumnValues'
import { safeInLine, wordsIn } from './cellWords'
import { cellDir, linkedInPage, useLinkPress, wordsOf, type CellsProps } from './drawnWords'
import type { MaterialPageProps, PageSelection } from './MaterialReader'
import { selectInPage } from './pageText'
import { keptWords, useTable } from './tableView'
import './tablePage.css'

const CHUNK = 50
/** How far from the window rows are drawn. */
const NEAR_PX = 1200
/** A row's height until one has been drawn and measured. */
const ROW_PX = 41

/** A column's width in characters: what most of its cells need, within the room a page has. */
function widthsOf(body: string, table: SheetTable): number[] {
  const some = table.rows.slice(0, 300)
  return Array.from({ length: table.columns }, (_, column) => {
    const lengths = some.map((row) => cellText(body, row, column).length).sort((a, b) => a - b)
    const most = lengths[Math.floor(lengths.length * 0.9)] ?? 0
    // A short column holds its longest cell on one line, and a name is not broken.
    return Math.max(6, Math.min(48, Math.max(most, Math.min(24, lengths.at(-1) ?? 0), Math.min(16, cellText(body, table.heading, column).length + 2)) + 3))
  })
}

/** The one stop for Tab: a row by its number, the headings' being 0. */
interface Stop {
  row: number
  column: number
}

const Row = memo(function Row({ row, at, columns, stop, ...cells }: CellsProps & { row: TableRow; at: number; columns: number; stop: number | null }) {
  return (
    <tr className="mr-table__row" aria-rowindex={at + 2} data-row={row.number}>
      {Array.from({ length: columns }, (_, column) => {
        const cell = row.cells[column]
        const text = cellText(cells.body, row, column)
        return (
          <td key={column} tabIndex={column === stop ? 0 : -1} data-at={text ? cell!.start : undefined} {...cellDir(text)}>
            {text ? wordsOf(cells, cell!.start, cell!.end) : null}
          </td>
        )
      })}
    </tr>
  )
})

/** Fifty rows, drawn while they are near the window, and their room held while they are not. */
const Rows = memo(function Rows({ rows, first, stop, held, ...rest }: CellsProps & { rows: readonly TableRow[]; first: number; columns: number; stop: Stop | null; held: boolean }) {
  const ref = useRef<HTMLTableSectionElement>(null)
  const height = useRef(rows.length * ROW_PX)
  const [near, setNear] = useState(first < CHUNK)
  const drawn = near || held || stop !== null
  const was = useRef(drawn)
  useEffect(() => {
    const scroller = ref.current!.closest('.mr-view, .mr-pane__body')
    const seen = new IntersectionObserver((entries) => setNear(entries.at(-1)!.isIntersecting), { root: scroller, rootMargin: `${NEAR_PX}px 0px` })
    seen.observe(ref.current!)
    return () => seen.disconnect()
  }, [])
  useLayoutEffect(() => {
    const rowsHere = ref.current!
    const now = rowsHere.getBoundingClientRect()
    // Rows above the window that turn out taller or shorter than their room leave what is read where it is.
    if (drawn && !was.current) {
      const scroller = rowsHere.closest('.mr-view, .mr-pane__body')
      if (scroller && now.top < scroller.getBoundingClientRect().top) scroller.scrollTop += now.height - height.current
    }
    was.current = drawn
    if (drawn && now.height > 0) height.current = now.height
  })
  return (
    <tbody ref={ref}>
      {drawn ? (
        rows.map((row, index) => <Row key={row.number} {...rest} row={row} at={first + index} stop={stop?.row === row.number ? stop.column : null} />)
      ) : (
        <tr aria-hidden="true">
          <td colSpan={rest.columns} style={{ blockSize: height.current, padding: 0 }} />
        </tr>
      )}
    </tbody>
  )
})

export default function TablePage({ material, idPrefix, onSelectionChange, reveal, focusToken, onDismissWords, onSelecting, links = [], onOpenLink, onDragWords }: MaterialPageProps) {
  const { body } = material
  const from = material.file!.table!
  const table = useTable(material)
  const { sheets, sheet, rows, view, nameOf } = table
  const { heading, above, columns } = table.table
  const rootRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLTableElement>(null)
  const [stop, setStop] = useState<Stop>({ row: 0, column: 0 })
  /** The row whose words are in hand, which stays drawn however far the table is scrolled. */
  const [held, setHeld] = useState<number | null>(null)
  const [open, setOpen] = useState<{ column: number; at: HTMLElement } | null>(null)

  const chunks = useMemo(() => Array.from({ length: Math.ceil(rows.length / CHUNK) }, (_, at) => rows.slice(at * CHUNK, (at + 1) * CHUNK)), [rows])
  const widths = useMemo(() => widthsOf(body, table.table), [body, table.table])
  // The column with the most to read takes the room that is over.
  const widest = widths.indexOf(Math.max(...widths))
  const drawnLinks = useMemo(() => linkedInPage(links, body.length), [links, body.length])
  const found = reveal && reveal.end <= body.length && reveal.end > reveal.start ? reveal : null
  const cells = { body, links: drawnLinks, found }
  useLinkPress(rootRef, drawnLinks, onOpenLink, false)

  const rowOfNode = (node: Node | null) => Number((node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('[data-row]')?.dataset.row ?? NaN)
  useEffect(() => {
    const onChange = () => {
      const words = wordsIn(rootRef.current, body)
      if (words === undefined) return
      const row = rowOfNode(document.getSelection()!.anchorNode)
      setHeld(words && row ? row : null)
      onSelectionChange(words)
    }
    document.addEventListener('selectionchange', onChange)
    return () => document.removeEventListener('selectionchange', onChange)
  }, [body, onSelectionChange])

  const cellOf = (at: Stop) => gridRef.current?.querySelector<HTMLElement>(`[data-row="${at.row}"] > :nth-child(${at.column + 1})`)
  const focusCell = (at: Stop, how?: FocusOptions) => {
    const cell = cellOf(at)
    ;(cell?.querySelector<HTMLElement>('button') ?? cell)?.focus(how)
  }

  // Words to show: their row brought into view, and the words selected, so the acts on words in hand act on them.
  const showing = useRef<PageSelection | null>(null)
  useEffect(() => {
    if (!found) return
    const row = table.find(found.start)
    if (row === null) return selectHere(found)
    const cell = (row === 0 ? heading : sheets.flatMap((one) => one.rows).find(({ start, end }) => found.start >= start && found.start <= end))!.cells.findIndex(({ end }) => found.start <= end)
    setStop({ row, column: Math.max(0, cell) })
    showing.current = found
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal])
  const selectHere = (words: PageSelection) => {
    const root = rootRef.current!
    selectInPage(root, words.start, words.end)
    onSelectionChange(safeInLine(body, words))
    root.querySelector('.mr-page__found')?.scrollIntoView({ block: 'center', inline: 'nearest' })
  }
  useLayoutEffect(() => {
    const words = showing.current
    if (!words || !rootRef.current!.querySelector('.mr-page__found')) return
    showing.current = null
    focusCell(stop, { preventScroll: true })
    selectHere(words)
  })

  /** The arrows and Enter move the keyboard once the cell they go to is drawn. */
  const moving = useRef(false)
  useLayoutEffect(() => {
    if (!moving.current) return
    moving.current = false
    focusCell(stop)
  })
  useEffect(() => {
    if (focusToken > 0) focusCell(stop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusToken])

  // The columns run the way their headings read.
  const dir = firstStrongDirection(body.slice(heading.start, heading.end)) ?? 'ltr'
  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const { key, target } = event
    if (key === 'Escape' && window.getSelection()?.toString()) {
      event.stopPropagation()
      return onDismissWords()
    }
    if (event.shiftKey || event.altKey || event.metaKey || !(target instanceof HTMLElement)) return
    const cell = target.closest<HTMLTableCellElement>('td, th')
    const row = rowOfNode(target)
    if (!cell || Number.isNaN(row)) return
    const at = row === 0 ? -1 : rows.findIndex(({ number }) => number === row)
    const column = cell.cellIndex
    if (key === 'Enter' && row > 0) {
      event.preventDefault()
      if (cell.dataset.at) selectInPage(cell, 0, cell.textContent.length)
      return
    }
    const across = dir === 'rtl' ? -1 : 1
    const to: Record<string, [number, number]> = {
      ArrowDown: [at + 1, column],
      ArrowUp: [at - 1, column],
      ArrowRight: [at, column + across],
      ArrowLeft: [at, column - across],
      Home: [event.ctrlKey ? 0 : at, 0],
      End: [event.ctrlKey ? rows.length - 1 : at, columns - 1],
    }
    const next = to[key]
    if (!next || (event.ctrlKey && !/Home|End/.test(key))) return
    event.preventDefault()
    const [toRow, toColumn] = next
    if (toRow < -1 || toRow >= rows.length || toColumn < 0 || toColumn >= columns) return
    moving.current = true
    setStop({ row: toRow < 0 ? 0 : rows[toRow]!.number, column: toColumn })
  }

  const onDragStart = (event: DragEvent<HTMLElement>) => {
    const words = wordsIn(event.currentTarget, body)
    if (!onDragWords || words === undefined) return
    event.dataTransfer.effectAllowed = 'copy'
    const taken = words && body.slice(words.start, words.end)
    onDragWords(words && taken?.trim() ? { ...words, text: taken } : null)
  }
  const onPointerDown = (event: { button: number }) => {
    if (event.button !== 0) return
    onSelecting(true)
    const release = () => {
      document.removeEventListener('pointerup', release, true)
      document.removeEventListener('pointercancel', release, true)
      // What was dragged past the cell is let go, so what is selected is what is in hand.
      setTimeout(() => {
        const root = rootRef.current
        const words = wordsIn(root, body)
        const selected = document.getSelection()!
        const across = selected.rangeCount > 0 && selected.anchorNode?.parentElement?.closest('[data-at]') !== selected.focusNode?.parentElement?.closest('[data-at]')
        if (root && words && across) selectInPage(root, words.start, words.end)
        onSelecting(false)
      })
    }
    document.addEventListener('pointerup', release, true)
    document.addEventListener('pointercancel', release, true)
  }
  // The place Tab comes to: where the keyboard was, or the first row, where that one is not shown.
  const rest = useMemo(() => (stop.row === 0 || rows.some(({ number }) => number === stop.row) ? stop : { row: 0, column: stop.column }), [rows, stop])
  const onFocus = useCallback((event: { target: EventTarget }) => {
    const cell = (event.target as HTMLElement).closest<HTMLTableCellElement>('td, th')
    const row = rowOfNode(cell)
    if (cell && !Number.isNaN(row)) setStop((now) => (now.row === row && now.column === cell.cellIndex ? now : { row, column: cell.cellIndex }))
  }, [])
  const has = (chunk: readonly TableRow[], row: number | null) => row !== null && chunk.some(({ number }) => number === row)

  return (
    <div ref={rootRef} id={`${idPrefix}-body`} className="mr-table" tabIndex={-1} style={{ '--mr-table-room': `${widths.reduce((sum, width) => sum + width, 0)}ch` } as CSSProperties} onDragStart={onDragStart} onPointerDown={onPointerDown}>
      {from > 0 ? (
        <div className="w-prose mr-page mr-table__before" data-at={0} {...autoDir(body.slice(0, from))}>
          {wordsOf(cells, 0, body.slice(0, from).trimEnd().length)}
        </div>
      ) : null}
      <div className="mr-table__bar" dir={dir}>
        {sheets.length > 1 ? (
          <select className="ed-control" aria-label="Sheet" value={sheet} onChange={(event) => table.openSheet(Number(event.target.value))}>
            {sheets.map(({ name }, at) => (
              <option key={at} value={at}>
                {name}
              </option>
            ))}
          </select>
        ) : null}
        <div className="mr-table__columns" role="group" aria-label="Filter">
          {widths.map((_, column) => {
            const kept = view.kept[column]
            const name = nameOf(column)
            return (
              <button
                key={column}
                type="button"
                className={cn('ed-control mr-table__column', kept && 'is-kept')}
                aria-haspopup="dialog"
                aria-expanded={open?.column === column}
                onClick={(event) => setOpen(open?.column === column ? null : { column, at: event.currentTarget })}
              >
                <Bidi className="mr-table__column-name">{kept ? `${name}: ${keptWords(kept)}` : name}</Bidi>
                <ChevronDownIcon />
              </button>
            )
          })}
        </div>
        <span className="w-meta mr-table__count" role="status" dir="ltr">
          {table.count}
        </span>
      </div>
      {open ? (
        <ColumnValues key={`${sheet}-${open.column}`} name={nameOf(open.column)} anchor={open.at} values={table.valuesOf(open.column)} kept={view.kept[open.column] ?? []} onKeep={(values) => table.keep(open.column, values)} onClose={() => setOpen(null)} />
      ) : null}
      {above.map(({ start, end }) => (
        <p key={start} className="w-note mr-table__above" data-at={start} {...autoDir(body.slice(start, end))}>
          {wordsOf(cells, start, end)}
        </p>
      ))}
      <table
        ref={gridRef}
        className="mr-table__grid"
        role="grid"
        aria-readonly="true"
        aria-label={`${material.title || material.file!.name}${sheets.length > 1 ? `, ${table.table.name}` : ''}`}
        aria-rowcount={rows.length + 1}
        aria-colcount={columns}
        dir={dir}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
      >
        <colgroup>
          {widths.map((width, column) => (
            <col key={column} style={column === widest ? undefined : { inlineSize: `${width}ch` }} />
          ))}
        </colgroup>
        <thead>
          <tr aria-rowindex={1} data-row={0}>
            {widths.map((_, column) => {
              const cell = heading.cells[column]
              const sorted = view.sorted?.column === column ? (view.sorted.down ? 'descending' : 'ascending') : undefined
              return (
                <th key={column} scope="col" aria-sort={sorted}>
                  <button
                    type="button"
                    className="mr-table__sort"
                    tabIndex={rest.row === 0 && rest.column === column ? 0 : -1}
                    onClick={() => table.sort(sorted === 'descending' ? null : { column, down: sorted === 'ascending' })}
                  >
                    <span {...autoDir(nameOf(column))} data-at={cell && cell.end > cell.start ? cell.start : undefined}>
                      {cell && cell.end > cell.start ? wordsOf(cells, cell.start, cell.end) : nameOf(column)}
                    </span>
                    {sorted === 'ascending' ? <ChevronUpIcon /> : sorted ? <ChevronDownIcon /> : null}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        {chunks.map((chunk, at) => {
          const has0 = has(chunk, rest.row)
          return <Rows key={`${sheet}-${chunk[0]!.number}-${at}`} body={body} links={drawnLinks} found={found && chunk.some(({ start, end }) => found.start >= start && found.start <= end) ? found : null} rows={chunk} first={at * CHUNK} columns={columns} stop={has0 ? rest : null} held={has(chunk, held)} />
        })}
      </table>
    </div>
  )
}
