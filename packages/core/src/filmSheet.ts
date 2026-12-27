/**
 * Katib core: THE PAGE TO FILM FROM (ADR 0258; job 22): every film and day of stories, one to a page. A row
 * is a shot: when it starts and how long it is, what is seen, the words on screen, and, largest, the words
 * to say with who says them, so that they are read from a phone at arm's length.
 *
 * WHAT IS ON IT IS NAMED HERE: the table's own columns and the notes written for a shot. The caption, the
 * comments and the sources stay off by not being named. It is made from the posts each time and kept
 * nowhere. The page (`sheetPage.ts`) and the Word file hold the same columns.
 *
 * Pure. Fetched with the folder, never at the start (ADR 0129).
 */
import type { StudioDocument } from './document'
import { escapeHtml } from './export'
import { handoffNoteOf } from './handoffNotes'
import { aboutLine, plainBlocks, sheetPage, sheetTable, sheetWords, wordsOf, type SheetColumn, type SheetLanguage, type Way } from './sheetPage'
import { columnsOf, saidBy, tableOf, tableRows } from './tableRows'
import type { Format } from './types'

export interface FilmToShoot {
  title: string
  /** Where it goes, how many shots of what length, when, and who films: one line under the title. */
  about: readonly string[]
  /** What the rows are by: their time, or the story's number. */
  corner: string
  /** A row's start and its length, or its number. */
  rows: readonly { by: string; long?: string }[]
  columns: readonly SheetColumn[]
}

/** The table's columns as they are handed on, one with nothing in it left out. `words` are the heads', in
 *  the sheet's language; `dir` is the side the film's own words are read from. */
export function filmColumns(doc: StudioDocument, format: Format, wpm: number, words: { head: (label: string, labels?: Readonly<Record<string, string>>) => string; notes: string }, dir: Way): SheetColumn[] {
  const table = tableOf(format)
  if (!table) return []
  const rows = tableRows(doc, format, wpm)
  const columns = columnsOf(format, table).map(({ role, label, labels, said }, at): SheetColumn => {
    const isSaid = said !== undefined && said !== 'never'
    return {
      head: words.head(label, labels),
      dir,
      ...(isSaid ? { largest: true } : role !== table.role && { large: true }),
      cells: rows.map(({ cells }) => {
        const cell = cells[at]
        if (!cell?.body.trim()) return []
        const who = saidBy(cell)
        return [...(isSaid && who ? plainBlocks(`${who}:`, dir) : []), ...wordsOf(cell, dir)]
      }),
    }
  })
  const notes = rows.map(({ cells }) => plainBlocks(cells.map((cell) => (cell ? handoffNoteOf(cell) : '')).filter(Boolean).join('\n\n'), dir))
  return [...columns, { head: words.notes, dir, cells: notes }].filter(({ cells }) => cells.some(({ length }) => length > 0))
}

const STYLE = [
  'h1{color:#555;font-size:1rem;font-weight:400}',
  'h2{font-size:1.75rem;line-height:1.3;margin:0}',
  '.film+.film{margin-block-start:4rem}',
  '.film{break-after:page}',
  '.film:last-child{break-after:auto}',
  'tbody th{white-space:nowrap;font-weight:600}',
  'small{color:#555;display:block;font-size:.875rem;font-weight:400}',
  '.largest{font-size:1.75rem;line-height:1.45;min-width:12rem}',
  '@media(max-width:48rem){body{margin-block:1.25rem;padding:0 1rem}.words{font-size:1.375rem}.largest{font-size:2rem}tbody th small{display:inline;margin-inline-start:.75rem}}',
]

export function filmSheetHtml(project: string, films: readonly FilmToShoot[], language: SheetLanguage): string {
  return sheetPage(
    films.length === 1 ? films[0]!.title || project : project,
    language,
    [
      ...(project ? [`<h1>${sheetWords(project, language)}</h1>`] : []),
      ...films.flatMap(({ title, about, corner, rows, columns }) => [
        '<section class="film">',
        `<h2>${sheetWords(title, language)}</h2>`,
        `<p class="about">${escapeHtml(aboutLine(about, language.dir))}</p>`,
        ...sheetTable(corner, rows.map(({ by, long }) => `<bdi>${by}</bdi>${long ? `<small><bdi>${long}</bdi></small>` : ''}`), columns, language),
        '</section>',
      ]),
    ],
    STYLE,
  )
}
