/** Words of a table's page: in one cell, and cut where an anchor can hold them. */
import type { PageSelection } from './MaterialReader'
import { graphemeSafe } from './drawnWords'
import { selectionIn } from './pageText'

/** Safe to anchor, read against its own line alone: a line break always parts two letters, and a table's text
 *  can be a million characters. */
export function safeInLine(body: string, words: PageSelection | null): PageSelection | null {
  if (!words) return null
  const from = body.lastIndexOf('\n', words.start - 1) + 1
  const next = body.indexOf('\n', words.end)
  const safe = graphemeSafe(body.slice(from, next < 0 ? body.length : next), { start: words.start - from, end: words.end - from })
  return safe && words
}

/** The words selected in `root`: null for a caret in it, undefined where the selection is somewhere else. */
export function wordsIn(root: Node | null, body: string): PageSelection | null | undefined {
  const found = root ? selectionIn(root) : undefined
  return found && safeInLine(body, found)
}
