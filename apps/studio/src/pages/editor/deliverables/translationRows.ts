import { PARAGRAPH_BREAK } from '../canvas/schema'
import { joinBody, splitBody, type BodyChunk } from '../canvas/sync'

/**
 * A section's translation as the rows the desk and the phone draw, one for each paragraph (ADR 0053).
 *
 * It is stored as one text cut on blank lines, and two blank lines together are one cut, so a row left
 * empty between two others had no place in it: the words after it moved up beside another paragraph,
 * at the first letter typed. Such a row is stored as one space. What reads the text cuts it at the same
 * lines and trims it, so no caption, file or count sees the space.
 */
const EMPTY_ROW = ' '

export const translationRows = (stored: string): BodyChunk[] =>
  splitBody(stored).map((row) => (row.text === EMPTY_ROW ? { ...row, text: '' } : row))

/** The stored text once row `at` says `text`: every other row in its place, its own blank run kept. */
export function withTranslationRow(rows: readonly BodyChunk[], at: number, text: string): string {
  const next = [...rows]
  while (next.length <= at) next.push({ text: '', sep: PARAGRAPH_BREAK })
  next[at] = { ...next[at]!, text }
  if (!next.some((row) => row.text.trim())) return ''
  return joinBody(next.map((row, index) => (row.text || index === 0 || index === next.length - 1 ? row : { ...row, text: EMPTY_ROW })))
}
