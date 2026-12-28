/**
 * REPLACEMENTS IN A STRING. Apart from the acts that make them (`arabicOperations.ts` and the rest),
 * which are fetched when one is asked for, while the studio's start applies them (ADR 0129).
 */

/** One replacement, as a half-open UTF-16 range and the text that takes its place. */
export interface TextEdit {
  start: number
  end: number
  replacement: string
}

/**
 * Apply edits to a string. The list must be non-overlapping and in reading order, which
 * is what every producer here returns; they are applied from the END so an earlier
 * edit's offsets are never disturbed by a later one's length change.
 */
export function applyTextEdits(text: string, edits: readonly TextEdit[]): string {
  let out = text
  for (let i = edits.length - 1; i >= 0; i -= 1) {
    const edit = edits[i]
    if (!edit) continue
    out = out.slice(0, edit.start) + edit.replacement + out.slice(edit.end)
  }
  return out
}
