/**
 * Katib core — writing a CSV a spreadsheet will actually open correctly.
 *
 * Small, and load-bearing out of proportion to its size: a shot list is handed to an
 * editor as a spreadsheet, half the writing here is Arabic, and a CSV file carries no
 * statement of its own encoding. Three separate things have to be right, and each one
 * of them is a real, documented failure mode rather than a precaution:
 *
 *  1. **RFC 4180 quoting.** A field holding a comma, a double quote or a line break
 *     must be wrapped in double quotes, and an embedded double quote is written twice.
 *     Records end with CRLF. Getting this wrong does not corrupt one cell — it shifts
 *     every column after it.
 *  2. **Formula injection.** A spreadsheet reads a cell that STARTS with `=`, `+`,
 *     `-`, `@`, a tab or a carriage return as a formula, not as text. A writer's note
 *     that begins "-- check this" is then executed rather than read. OWASP's
 *     CSV-Injection page names exactly those characters — and, since January 2026,
 *     their full-width forms `＝ ＋ － ＠` too — and says the technique that
 *     survives Excel saving and re-opening the file is to prefix such a cell with a
 *     TAB character inside the quoted field. That is what this does. It is a real
 *     trade-off and OWASP states it plainly: "The tab character remains part of the
 *     underlying data and may affect downstream processing if the CSV is later
 *     imported programmatically." The quoting-and-apostrophe alternative is the one
 *     that does NOT survive an Excel round-trip, and USENIX WOOT 2025's survey found
 *     the apostrophe mangled differently by each of eight spreadsheet applications.
 *  3. **A UTF-8 byte-order mark.** Excel has no way to know a CSV is UTF-8, and on
 *     Windows it falls back to the system code page — which turns every Arabic
 *     character into symbols. Leading the file with U+FEFF is the documented fix, and
 *     it is why these files open with Arabic intact instead of as mojibake.
 *
 * Nothing here knows what a shot list is. It takes rows of strings and returns text.
 */

/**
 * The UTF-8 byte-order mark, as the one character that encodes to `EF BB BF`.
 *
 * Written at the very front of the file. Every serious CSV reader either honours it
 * or skips it; Excel *needs* it to read the file as UTF-8 at all.
 */
export const CSV_BOM = '﻿'

/** RFC 4180's record separator. Not `\n` — the spec says CRLF, and Excel agrees. */
const CRLF = '\r\n'

/**
 * The leading characters a spreadsheet treats as the start of a formula (OWASP,
 * "CSV Injection"). Tab and the two line-break characters are in the list because a
 * cell that begins with one of them is trimmed by the spreadsheet before it decides.
 *
 * The four FULL-WIDTH forms are the same four operators as they are typed on a CJK
 * keyboard, and OWASP added them to the list in January 2026 — a spreadsheet folds
 * them to their ASCII twin, so a cell beginning `＝` is a formula exactly as a cell
 * beginning `=` is. They cost one line here and they close a real hole.
 */
const FORMULA_LEADERS = new Set([
  '=', '+', '-', '@', '\t', '\r', '\n',
  '＝', '＋', '－', '＠',
])

/**
 * Does this field need the injection guard? Only its FIRST character decides — a
 * minus sign in the middle of a sentence is just a hyphen.
 */
export function isFormulaLike(value: string): boolean {
  const first = value.charAt(0)
  return first !== '' && FORMULA_LEADERS.has(first)
}

/**
 * One CSV field, quoted per RFC 4180 and guarded against formula injection.
 *
 * ALWAYS quoted rather than quoted-when-necessary. The spec permits both, and every
 * reader accepts the quoted form, so quoting unconditionally removes a whole class of
 * "it worked until a title had a comma in it" bug — and it makes the file visibly
 * correct to a human opening it in a text editor, which is what the acceptance test
 * for this phase actually looks at.
 */
export function csvField(value: string): string {
  const guarded = isFormulaLike(value) ? `\t${value}` : value
  return `"${guarded.replace(/"/g, '""')}"`
}

/** One CSV record — the fields joined by commas. No terminator; `toCsv` adds it. */
export function csvRow(fields: readonly string[]): string {
  return fields.map(csvField).join(',')
}

/**
 * A complete CSV file: the BOM, then every row, CRLF-terminated including the last.
 *
 * A trailing CRLF is optional in RFC 4180 and is written on purpose — a file that
 * ends mid-record is the shape that trips naive line-splitting readers.
 *
 * Empty rows produce an empty CSV rather than a lone BOM, so "there is nothing to
 * export yet" is a file with nothing in it rather than a file that looks broken.
 */
export function toCsv(rows: readonly (readonly string[])[]): string {
  if (rows.length === 0) return ''
  return CSV_BOM + rows.map(csvRow).join(CRLF) + CRLF
}

/**
 * The media type to hand a download. The charset is stated even though the BOM also
 * says it, because a browser that saves the file straight to disk never reads the BOM
 * but does record the type.
 */
export const CSV_MIME = 'text/csv;charset=utf-8'
