import { PARAGRAPH_BREAK } from '../canvas/schema'
import { joinBody, splitBody, type BodyChunk } from '../canvas/sync'

/**
 * A section's translation as the rows the desk and the phone draw, one for each paragraph (ADR 0053).
 *
 * It is stored as one text cut on blank lines, and two blank lines together are one cut, so a row left
 * empty between two others had no place in it: the words after it moved up beside another paragraph,
 * at the first letter typed. Such a row is stored as one space. So was a line begun at a row's end, or
 * above its first word: its break ran into the blank line beside it and was gone, and Enter did nothing.
 * The space stands between the two. What reads the text cuts it at the same lines and trims it, so no
 * caption, file or count sees the space.
 */
const HOLDS = ' '

export const translationRows = (stored: string): BodyChunk[] =>
  splitBody(stored).map((row) => ({ ...row, text: row.text.replace(/^ (?=\n|$)/, '').replace(/\n $/, '\n') }))

/** What stands against the blank line over a row and the one under it: no break of its own. */
const underOne = (text: string) => text.replace(/^\n+/, HOLDS + '\n')
const overOne = (text: string) => text.replace(/\n+$/, '\n' + HOLDS)

/** The stored text once row `at` says `text`: every other row in its place, its own blank run kept. */
export function withTranslationRow(rows: readonly BodyChunk[], at: number, text: string): string {
  const next = [...rows]
  while (next.length <= at) next.push({ text: '', sep: PARAGRAPH_BREAK })
  next[at] = { ...next[at]!, text }
  if (!next.some((row) => row.text.trim())) return ''
  const last = next.length - 1
  return joinBody(
    next.map((row, index) => {
      if (row.text === '') return index === 0 || index === last ? row : { ...row, text: HOLDS }
      const under = index > 0 ? underOne(row.text) : row.text
      return { ...row, text: index < last ? overOne(under) : under }
    }),
  )
}
