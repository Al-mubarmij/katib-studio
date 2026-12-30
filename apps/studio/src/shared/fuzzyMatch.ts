/**
 * THE ONE "does this typed text match this row" answer (ADR 0145 moved it here).
 *
 * It began inside `app/CommandPalette.tsx`, where the ⌘K palette is the only thing that
 * ever filtered a list of commands. The "@" menu (ADR 0145) filters the same rows as the
 * writer types, and it lives under `pages/` — which may not import from `app/` (the
 * layering law, ADR 0002). So the function moved down to the layer both can reach,
 * rather than being written a second time and drifting: two surfaces that rank the same
 * rows differently would be two different searches wearing one name.
 *
 * Nothing about the ranking changed in the move; `CommandPalette.test.tsx`'s own cases
 * still pin it.
 */

import { foldedText } from '@katib/core'

/**
 * A simple, dependency-free "fuzzy-ish" match: an exact prefix beats a word-boundary
 * prefix beats a plain substring beats a scattered subsequence. Lower is a better
 * match; `null` means the query doesn't match at all, so the row drops out.
 */
export function fuzzyMatchScore(query: string, target: string): number | null {
  const q = foldedText(query.trim())
  if (!q) return 0
  const text = foldedText(target)

  if (text.startsWith(q)) return 0
  // A word's start by its letters: a pattern's `\b` knows the Latin ones only.
  for (let at = text.indexOf(q); at > 0; at = text.indexOf(q, at + 1)) if (!/[\p{L}\p{N}_]/u.test(text[at - 1]!)) return 1

  const idx = text.indexOf(q)
  if (idx !== -1) return 2 + idx / 1000

  // Subsequence fallback: every character of the query appears in order, however
  // scattered — score by how spread out the match is (tighter reads as closer).
  let ti = 0
  let qi = 0
  let first = -1
  while (ti < text.length && qi < q.length) {
    if (text[ti] === q[qi]) {
      if (first === -1) first = ti
      qi += 1
    }
    ti += 1
  }
  if (qi < q.length) return null
  return 100 + (ti - first)
}
