/**
 * A CLIENT'S SPREADSHEET, READ INTO A MATERIAL'S TEXT (ADR 0259 point 4). Core reads the CSV and the workbook
 * (`csvRead.ts`, `xlsxRead.ts`) and says how a row stands in the text (`sourceTable.ts`); this opens the
 * file's bytes for it. Fetched the first time a table comes in or is opened (ADR 0129).
 *
 * WHAT IT TAKES, measured on 2026-12-28 (ADR 0259 point 4): the text goes to every device of the project and
 * is saved with it, so it is kept to a size that costs a phone nothing it would notice.
 */
import { chromeCount } from '@katib/core'
import { csvRows } from '@katib/core/csvRead'
import { tableText, type SheetRows } from '@katib/core/sourceTable'
import { TableTooLong, workbookSheets, type TableLimits } from '@katib/core/xlsxRead'
import { isWorkbook } from './clientFile'
import { bytesAsWords } from './bytesAsWords'
import { PartTooLong, zipIndex, zipText } from './unzip'

export const TABLE_LIMITS: TableLimits & { bytes: number; part: number } = {
  rows: 10_000,
  columns: 100,
  characters: 1_000_000,
  /** The table's text, in UTF-8. */
  bytes: 1_000_000,
  /** One part of a workbook, inflated. */
  part: 40_000_000,
}

export const TABLE_PROBLEMS = {
  password: 'This file has a password.',
  long: `This table is over ${chromeCount(TABLE_LIMITS.rows)} rows, ${TABLE_LIMITS.columns} columns or ${TABLE_LIMITS.bytes / 1_000_000} MB of text.`,
  unreadable: 'This file could not be read.',
}
export interface TableProblem {
  problem: keyof typeof TABLE_PROBLEMS
}
export type TableRead = { text: string } | TableProblem

/** What an encrypted workbook is wrapped in, and what an old `.xls` is: a compound file (MS-CFB). */
const COMPOUND = [0xd0, 0xcf, 0x11, 0xe0]
const ENCRYPTED = [...'EncryptedPackage'].flatMap((letter) => [letter.charCodeAt(0), 0])

const beginsWith = (bytes: Uint8Array, mark: readonly number[], at = 0): boolean => mark.every((byte, index) => bytes[at + index] === byte)
function holds(bytes: Uint8Array, mark: readonly number[]): boolean {
  for (let at = bytes.indexOf(mark[0]!); at >= 0; at = bytes.indexOf(mark[0]!, at + 1)) if (beginsWith(bytes, mark, at)) return true
  return false
}

async function sheetsOf(bytes: Uint8Array, workbook: boolean): Promise<readonly SheetRows[] | null> {
  // By what it is and not by its name: a workbook saved as `.csv` opens too.
  if (beginsWith(bytes, [0x50, 0x4b])) {
    const index = zipIndex(bytes)
    return index && workbookSheets((path) => zipText(bytes, index, path, TABLE_LIMITS.part), TABLE_LIMITS)
  }
  const words = workbook ? null : bytesAsWords(bytes)
  return words === null ? null : [{ name: '', rows: csvRows(words) }]
}

/** The file's tables as rows and cells, for what reads them and keeps none of them (`ads/adsHere.ts`). */
export async function readSheets(file: { name: string; type: string }, bytes: Uint8Array): Promise<{ sheets: readonly SheetRows[] } | TableProblem> {
  if (beginsWith(bytes, COMPOUND)) return { problem: holds(bytes, ENCRYPTED) ? 'password' : 'unreadable' }
  try {
    const sheets = await sheetsOf(bytes, isWorkbook(file))
    if (!sheets) return { problem: 'unreadable' }
    const rows = sheets.reduce((sum, sheet) => sum + sheet.rows.length, 0)
    return rows > TABLE_LIMITS.rows || sheets.some((sheet) => sheet.rows.some(({ length }) => length > TABLE_LIMITS.columns)) ? { problem: 'long' } : { sheets }
  } catch (error) {
    return { problem: error instanceof TableTooLong || error instanceof PartTooLong ? 'long' : 'unreadable' }
  }
}

export async function readTable(file: { name: string; type: string }, bytes: Uint8Array): Promise<TableRead> {
  const read = await readSheets(file, bytes)
  if ('problem' in read) return read
  const text = tableText(read.sheets)
  if (text === '') return { problem: 'unreadable' }
  return new TextEncoder().encode(text).length > TABLE_LIMITS.bytes ? { problem: 'long' } : { text }
}

/** Where a table's text goes in a material whose text it joins: after the words that are there, a line
 *  between, or where it stands already. Nothing that was there is changed. */
export function withTable(body: string, text: string): { body: string; table: number } {
  if (body.trim() === '') return { body: text, table: 0 }
  if (body.endsWith(text)) return { body, table: body.length - text.length }
  const before = body.replace(/\n+$/, '')
  // Only the breaks at its end give way, so every offset into the words stands.
  return { body: `${before}\n\n${text}`, table: before.length + 2 }
}
