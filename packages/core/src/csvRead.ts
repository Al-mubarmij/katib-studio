/**
 * Katib core: A CSV FILE READ (ADR 0259 point 4). The separator is the one that breaks the most lines into
 * the same number of cells: a comma, a semicolon (Excel's where the comma is the decimal mark) or a tab;
 * Excel's own first line `sep=;` names it outright. A quoted cell holds separators, line breaks, and a
 * quotation mark written twice (RFC 4180). Pure; fetched with a table.
 */

export const CSV_SEPARATORS = [',', ';', '\t'] as const

/** The rows and their cells. A row with nothing in it is left out. `most`: stop after so many rows. */
export function csvCells(raw: string, separator: string, most = Infinity): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let from = 0
  let held = ''
  let quoted = false
  const endCell = (at: number) => {
    row.push(held + raw.slice(from, at))
    held = ''
  }
  const endRow = (at: number) => {
    endCell(at)
    if (row.some((cell) => cell.trim() !== '')) rows.push(row)
    row = []
  }
  for (let at = 0; at < raw.length && rows.length < most; at += 1) {
    const char = raw[at]!
    if (quoted) {
      if (char !== '"') continue
      held += raw.slice(from, at)
      if (raw[at + 1] === '"') {
        held += '"'
        at += 1
      } else quoted = false
      from = at + 1
    } else if (char === '"' && held === '' && raw.slice(from, at).trim() === '') {
      quoted = true
      from = at + 1
    } else if (char === separator) {
      endCell(at)
      from = at + 1
    } else if (char === '\n') {
      endRow(at)
      from = at + 1
    }
  }
  if (rows.length < most && (from < raw.length || held !== '' || row.length > 0)) endRow(raw.length)
  return rows
}

/** How many of the first rows this separator breaks alike, and into how many cells. */
function breaksInto(raw: string, separator: string): { alike: number; cells: number } {
  const rows = csvCells(raw, separator, 50)
  const times = new Map<number, number>()
  for (const { length } of rows) if (length > 1) times.set(length, (times.get(length) ?? 0) + 1)
  let best = { alike: 0, cells: 1 }
  for (const [cells, alike] of times) if (alike > best.alike || (alike === best.alike && cells > best.cells)) best = { alike, cells }
  return best
}

export function csvRows(text: string): string[][] {
  const raw = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const named = /^sep=(.)\n/i.exec(raw)
  if (named) return csvCells(raw.slice(named[0].length), named[1]!)
  let separator: string = ','
  let best = { alike: 0, cells: 1 }
  for (const each of CSV_SEPARATORS) {
    if (!raw.includes(each)) continue
    const found = breaksInto(raw, each)
    if (found.alike > best.alike || (found.alike === best.alike && found.cells > best.cells)) [separator, best] = [each, found]
  }
  return csvCells(raw, separator)
}
