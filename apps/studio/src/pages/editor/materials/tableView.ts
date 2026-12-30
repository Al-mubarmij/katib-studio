/**
 * A TABLE AS ITS READER HAS IT BEFORE THEM (ADR 0259 point 4): which sheet, which values of a column they
 * kept, and what it is sorted by. It is the reader's own: held in this tab while the studio is open, so the
 * pane, the page and a phone's list show the same rows, and written nowhere. Google Sheets' temporary filter
 * view is the same: it "only applies to your view" (`reference/patterns/a-table-read-and-filtered.md`).
 *
 * Fetched with the first table (ADR 0129).
 */
import { apart } from '@/shared/words'
import { useMemo, useSyncExternalStore } from 'react'
import { chromeCount, type MaterialItem } from '@katib/core'
import { cellText, columnValues, rowOf, rowsShown, tablesIn, WHOLE_TABLE, type TableView } from '@katib/core/sourceTable'

interface Reading {
  sheet: number
  views: Readonly<Record<number, TableView>>
}

const UNREAD: Reading = { sheet: 0, views: {} }
/** By the kept file, so a new version of it is read from the start. */
const readings = new Map<string, Reading>()
const listeners = new Set<() => void>()
const subscribe = (hear: () => void) => {
  listeners.add(hear)
  return () => void listeners.delete(hear)
}

export function useTable({ body, file }: MaterialItem) {
  const { key, table: from = 0 } = file!
  const reading = useSyncExternalStore(subscribe, () => readings.get(key) ?? UNREAD)
  const sheets = useMemo(() => tablesIn(body, from), [body, from])
  const sheet = Math.min(reading.sheet, sheets.length - 1)
  const table = sheets[sheet]!
  const view = reading.views[sheet] ?? WHOLE_TABLE
  const rows = useMemo(() => rowsShown(body, table, view), [body, table, view])

  const see = (next: Partial<Reading>) => {
    readings.set(key, { ...reading, ...next })
    for (const hear of listeners) hear()
  }
  const seeView = (next: Partial<TableView>, at = sheet) => see({ sheet: at, views: { ...reading.views, [at]: { ...(reading.views[at] ?? WHOLE_TABLE), ...next } } })

  /** A column's heading, or, where it has none, its letter, as every spreadsheet names one. */
  const nameOf = (column: number): string => cellText(body, table.heading, column) || `Column ${letterOf(column)}`
  return {
    sheets,
    sheet,
    table,
    view,
    rows,
    nameOf,
    /** "31 of 214 rows". */
    count: `${rows.length === table.rows.length ? '' : `${chromeCount(rows.length)} of `}${chromeCount(table.rows.length)} ${table.rows.length === 1 ? 'row' : 'rows'}`,
    openSheet: (at: number) => see({ sheet: at }),
    /** The values a column holds, of the rows the other columns let through. */
    valuesOf(column: number) {
      const { [column]: mine = [], ...others } = view.kept
      const values = columnValues(body, rowsShown(body, table, { kept: others, sorted: null }), column)
      // One that was kept and has no row left is listed all the same: it is still ticked.
      return [...values, ...mine.filter((text) => !values.some((value) => value.text === text)).map((text) => ({ text, rows: 0 }))]
    },
    /** The values kept of a column: all of them where none is. */
    keep(column: number, values: readonly string[]) {
      const { [column]: _was, ...others } = view.kept
      seeView({ kept: values.length > 0 ? { ...others, [column]: values } : others })
    },
    sort: (sorted: TableView['sorted']) => seeView({ sorted }),
    /** The row that holds this place in the text, brought into view: its sheet opened, and what is kept of a
     *  column let go where it hides the row. The heading is row 0. */
    find(at: number): number | null {
      const found = rowOf(sheets, at)
      if (!found) return null
      const { kept } = reading.views[found.sheet] ?? WHOLE_TABLE
      const row = sheets[found.sheet]!.rows[found.row - 1]
      const lets = Object.entries(kept).filter(([column, values]) => !row || values.includes(cellText(body, row, Number(column))))
      if (found.sheet !== sheet || lets.length < Object.keys(kept).length) seeView({ kept: Object.fromEntries(lets) }, found.sheet)
      return found.row
    },
  }
}

export type OpenTable = ReturnType<typeof useTable>

/** A, B … Z, AA. */
const letterOf = (column: number): string => (column >= 26 ? letterOf(Math.floor(column / 26) - 1) : '') + String.fromCharCode(65 + (column % 26))

/** How a column's kept values are said on its button: "1, 2", and how many past three. */
export function keptWords(values: readonly string[]): string {
  const said = values.map((text) => text || EMPTY)
  return said.length > 3 ? `${apart(said.slice(0, 2))} +${said.length - 2}` : apart(said)
}

/** What an empty cell is called in a list of values (Google Sheets' and Excel's own word). */
export const EMPTY = '(Blanks)'
