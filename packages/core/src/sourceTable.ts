/**
 * Katib core: A TABLE A CLIENT SENT, AS A MATERIAL'S TEXT (ADR 0259 point 4). What a spreadsheet holds is
 * kept in the material's `body`, a line to a row and a tab between two cells, so a cell's words are found,
 * linked, marked and quoted exactly as any other words of a material are; and the table is read back from
 * that text alone, on any device, with or without the file.
 *
 * HOW A CELL STANDS IN A LINE. A line break or a tab inside a cell becomes one space, with the spaces round
 * it, because a line is a row and a tab is where a cell ends. A quotation mark is a character like any
 * other. An empty cell is nothing between two tabs, and the empty cells at a row's end are not written. A
 * row with nothing in it is left out. Digits, letters and marks stay as they were written. The file itself
 * is kept beside the material, unchanged.
 *
 * SEVERAL SHEETS stand one after another with an empty line between, and then each begins with a line that
 * is its name.
 *
 * WHERE THE HEADINGS ARE is read from the rows: the first of the first twenty that fills at least six in
 * ten of the cells the fullest row fills. Lines above it are the table's title, and are not rows.
 *
 * Fetched with a table, never at the start (ADR 0129). Pure.
 */
import { foldDigitsToWestern } from './numerals'

/** One sheet as a reader gives it: its name, and its rows of cells as they are shown. */
export interface SheetRows {
  name: string
  rows: readonly (readonly string[])[]
}

/** Two offsets into the material's body, and nothing between them where the cell is empty. */
export interface CellPlace {
  start: number
  end: number
}

/** A row: its number among the sheet's own, from 1, its line in the text, and its cells, as many as it has. */
export interface TableRow extends CellPlace {
  number: number
  cells: readonly CellPlace[]
}

export interface SheetTable {
  /** Its name, where the file has more than one. */
  name?: string
  /** What stands above the headings. */
  above: readonly CellPlace[]
  heading: TableRow
  rows: readonly TableRow[]
  columns: number
}

const oneLine = (cell: string): string => cell.replace(/[\t\n\v\f\r\u2028\u2029\u0085]+/g, ' ').trim()

/** A row as its line. */
export const rowLine = (cells: readonly string[]): string => cells.map(oneLine).join('\t').replace(/\t+$/, '')

/** The sheets as the text a material keeps. Empty where there is nothing in any of them. */
export function tableText(sheets: readonly SheetRows[]): string {
  const full = sheets.map(({ name, rows }) => ({ name: oneLine(name), lines: rows.map(rowLine).filter(Boolean) })).filter(({ lines }) => lines.length > 0)
  const named = full.length > 1
  return full.map(({ name, lines }, at) => (named ? [name || String(at + 1), ...lines] : lines).join('\n')).join('\n\n')
}

const HEADING_WITHIN = 20
const HEADING_FILLS = 0.6

const filled = (row: TableRow): number => row.cells.filter(({ start, end }) => end > start).length

function rowAt(body: string, start: number, end: number): TableRow {
  const cells: CellPlace[] = []
  let at = start
  while (at <= end) {
    const tab = body.indexOf('\t', at)
    const stop = tab < 0 || tab > end ? end : tab
    cells.push({ start: at, end: stop })
    at = stop + 1
  }
  return { number: 0, start, end, cells }
}

function sheetOf(lines: readonly TableRow[], name: string | undefined): SheetTable {
  const fullest = lines.reduce((most, row) => Math.max(most, filled(row)), 0)
  const found = lines.slice(0, HEADING_WITHIN).findIndex((row) => filled(row) >= fullest * HEADING_FILLS)
  const head = Math.max(found, 0)
  return {
    ...(name !== undefined && { name }),
    above: lines.slice(0, head).map(({ start, end }) => ({ start, end })),
    heading: lines[head]!,
    rows: lines.slice(head + 1).map((row, index) => ({ ...row, number: index + 1 })),
    columns: lines.reduce((most, { cells }) => Math.max(most, cells.length), 0),
  }
}

/** The sheets in `body` from `from` on, where its file's table begins. */
export function tablesIn(body: string, from = 0): SheetTable[] {
  const blocks: TableRow[][] = [[]]
  let at = from
  while (at < body.length) {
    const found = body.indexOf('\n', at)
    const end = found < 0 ? body.length : found
    if (end > at) blocks[blocks.length - 1]!.push(rowAt(body, at, end))
    else if (blocks[blocks.length - 1]!.length > 0) blocks.push([])
    at = end + 1
  }
  const full = blocks.filter((block) => block.length > 0)
  if (full.length < 2) return full.map((block) => sheetOf(block, undefined))
  return full.flatMap(([title, ...rows]) => (rows.length > 0 ? [sheetOf(rows, body.slice(title!.start, title!.end))] : []))
}

/** What a row shows in a column, or nothing. */
export const cellText = (body: string, row: TableRow, column: number): string => {
  const cell = row.cells[column]
  return cell ? body.slice(cell.start, cell.end) : ''
}

/** The sheet and the row that hold this place in the text. A heading's row is 0. */
export function rowOf(sheets: readonly SheetTable[], at: number): { sheet: number; row: number } | null {
  for (const [sheet, { heading, rows, above }] of sheets.entries()) {
    if (above.some(({ start, end }) => at >= start && at <= end) || (at >= heading.start && at <= heading.end)) return { sheet, row: 0 }
    const row = rows.find(({ start, end }) => at >= start && at <= end)
    if (row) return { sheet, row: row.number }
  }
  return null
}

/* ---- what a column holds, narrowed and put in order -------------------------------------- */

const MONTHS: readonly (readonly string[])[] = [
  ['january', 'jan', 'يناير', 'كانون الثاني'],
  ['february', 'feb', 'فبراير', 'شباط'],
  ['march', 'mar', 'مارس', 'آذار'],
  ['april', 'apr', 'أبريل', 'ابريل', 'إبريل', 'نيسان'],
  ['may', 'مايو', 'أيار', 'ايار'],
  ['june', 'jun', 'يونيو', 'حزيران'],
  ['july', 'jul', 'يوليو', 'تموز'],
  ['august', 'aug', 'أغسطس', 'اغسطس', 'آب'],
  ['september', 'sep', 'sept', 'سبتمبر', 'أيلول', 'ايلول'],
  ['october', 'oct', 'أكتوبر', 'اكتوبر', 'تشرين الأول'],
  ['november', 'nov', 'نوفمبر', 'تشرين الثاني'],
  ['december', 'dec', 'ديسمبر', 'كانون الأول'],
]
const MONTH = new Map(MONTHS.flatMap((names, month) => names.map((name) => [name, month + 1] as const)))

const plainDigits = (text: string): string => foldDigitsToWestern(text).replace(/[\u200E\u200F\u061C]/g, '').trim()

/** A number as people write one: `1,204.50`, `١٬٢٠٤٫٥`, `45%`, `-3`, `JOD 12`. */
function numberIn(text: string): number | null {
  const bare = plainDigits(text).replace(/٬/g, ',').replace(/٫/g, '.').replace(/^[^\d.,()-]{0,4}\s?|\s?[^\d.,()]{0,4}$/gu, '')
  const inside = /^\((.+)\)$/.exec(bare)
  const figure = (inside?.[1] ?? bare).replace(/,(?=\d{3}(?:\D|$))/g, '')
  return /^-?(?:\d+\.?\d*|\.\d+)$/.test(figure) ? Number(figure) * (inside ? -1 : 1) : null
}

type Day = readonly [first: number, second: number, year: number, named: boolean, seconds: number]
/** A day as people write one, in the order its figures stand: `2026-02-07`, `7/2/2026`, `7 February 2026`. */
function dayIn(text: string): Day | null {
  const bare = plainDigits(text).toLowerCase()
  const clock = /(?:^|[\sT,])(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm|ص|م)?z?$/i.exec(bare)
  const late = clock && /pm|م/.test(clock[4] ?? '') && Number(clock[1]) < 12 ? 12 : 0
  const seconds = clock ? ((Number(clock[1]) % 24) + late) * 3600 + Number(clock[2]) * 60 + Number(clock[3] ?? 0) : 0
  const day = (clock ? bare.slice(0, clock.index) : bare).replace(/[,،]/g, ' ').replace(/\s+/g, ' ').trim()
  const year = (figures: string) => (figures.length < 3 ? 2000 + Number(figures) : Number(figures))
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(day)
  if (iso) return [Number(iso[3]), Number(iso[2]), Number(iso[1]), true, seconds]
  const plain = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/.exec(day)
  if (plain) return [Number(plain[1]), Number(plain[2]), year(plain[3]!), false, seconds]
  const named = /^(\d{1,2})[ -]([^\d]+?)[ -](\d{4}|\d{2})$/.exec(day) ?? /^([^\d]+?) (\d{1,2}) (\d{4})$/.exec(day)
  if (!named) return null
  const dayFirst = /^\d/.test(named[1]!)
  const month = MONTH.get((dayFirst ? named[2]! : named[1]!).trim())
  return month ? [Number(dayFirst ? named[1] : named[2]), month, year(named[3]!), true, seconds] : null
}

/** What each cell of a column is put in order by: a figure where all of them are figures or days, or its words. */
function orderOf(texts: readonly string[]): (number | string | null)[] {
  const some = texts.filter((text) => text !== '')
  const figures = some.map(numberIn)
  if (figures.every((figure) => figure !== null)) {
    let at = 0
    return texts.map((text) => (text === '' ? null : figures[at++]!))
  }
  const days = some.map(dayIn)
  if (days.every((day) => day !== null)) {
    // Which figure is the month, where none names it: the one that never passes twelve, and the second where neither does.
    const monthFirst = days.some(([, second, , named]) => !named && second > 12)
    let at = 0
    return texts.map((text) => {
      if (text === '') return null
      const [first, second, year, named, seconds] = days[at++]!
      const [day, month] = monthFirst && !named ? [second, first] : [first, second]
      return Date.UTC(year, month - 1, day) / 1000 + seconds
    })
  }
  return texts.map((text) => (text === '' ? null : text))
}

const WORDS = new Intl.Collator(['ar', 'en'], { numeric: true, sensitivity: 'base' })
const inOrder = (a: number | string, b: number | string): number => (typeof a === 'number' && typeof b === 'number' ? a - b : WORDS.compare(String(a), String(b)))

/** What a column holds, each once with how many rows hold it, in the column's own order; the empty cell last. */
export function columnValues(body: string, rows: readonly TableRow[], column: number): { text: string; rows: number }[] {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const text = cellText(body, row, column)
    counts.set(text, (counts.get(text) ?? 0) + 1)
  }
  const texts = [...counts.keys()]
  const order = orderOf(texts)
  return texts
    .map((text, at) => ({ text, rows: counts.get(text)!, order: order[at]! }))
    .sort((a, b) => (a.order === null ? 1 : b.order === null ? -1 : inOrder(a.order, b.order)))
    .map(({ text, rows: held }) => ({ text, rows: held }))
}

/** How a reader has the table before them: which values of a column they kept, and what it is sorted by. */
export interface TableView {
  /** The values kept, by column. A column not named keeps all of its own. */
  kept: Readonly<Record<number, readonly string[]>>
  sorted: { column: number; down: boolean } | null
}

export const WHOLE_TABLE: TableView = { kept: {}, sorted: null }

/** The rows this view shows, in its order. Rows equal in the sorted column keep the file's own order, and an
 *  empty cell is last either way. */
export function rowsShown(body: string, table: SheetTable, view: TableView): readonly TableRow[] {
  const kept = Object.entries(view.kept).map(([column, values]) => [Number(column), new Set(values)] as const)
  const shown = kept.length === 0 ? table.rows : table.rows.filter((row) => kept.every(([column, values]) => values.has(cellText(body, row, column))))
  if (!view.sorted) return shown
  const { column, down } = view.sorted
  const order = orderOf(shown.map((row) => cellText(body, row, column)))
  return shown
    .map((row, at) => ({ row, order: order[at]! }))
    .sort((a, b) => (a.order === null || b.order === null ? Number(a.order === null) - Number(b.order === null) : inOrder(a.order, b.order) * (down ? -1 : 1)))
    .map(({ row }) => row)
}
