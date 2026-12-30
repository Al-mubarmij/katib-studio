/**
 * Katib core — THE SILENT CAPTURE ON PASTE: which source pasted words are from (`lineage.ts` holds the
 * link it makes). A module of its own because only the project's materials ask, a chunk fetched when
 * a source is there, so the first download does not carry it (ADR 0129).
 */
import { type MaterialItem } from './document'
import { similarity } from './matcher'

/**
 * How much pasted text has to be before it is worth recognising. Below this, a match
 * does not support an association — every document contains "the same" five characters
 * — and a wrong link is worse than no link. About four or five words.
 */
export const PASTE_MIN_CHARS = 24

/**
 * How close a paste has to be to a material's text to count as a cautious match, when it
 * is not word-for-word. Deliberately the same 0.6 the re-anchoring matcher uses
 * (`SIMILARITY_THRESHOLD`, matcher.ts): one number, one meaning across the studio —
 * "this is the same passage, lightly edited". Above it, a typo fix or a trimmed comma
 * still matches; below it, two different passages about the same subject do not.
 */
export const PASTE_SIMILARITY_THRESHOLD = 0.6

/** How a paste text match was recognised. `contained` is exact text containment, not origin; `similar` is heuristic. */
export type PasteMatchKind = 'contained' | 'similar'

export interface PasteMatch {
  materialId: string
  how: PasteMatchKind
  /** Sørensen–Dice similarity of the paste to the whole material body, in [0,1]. */
  score: number
}

/** Lowercase, whitespace collapsed, trimmed — the form both sides are compared in. */
function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * PASTE-BASED MATERIAL ATTRIBUTION — a cautious Material↔Section association.
 *
 * Browsers do not tell a page where a paste came from (there is no reliable clipboard
 * origin), so this cannot establish where clipboard text came from. Instead it compares
 * pasted text with this document's Materials and, when there is a match, proposes only
 * the section-level Material↔Section association.
 *
 *  (a) CONTAINED — the material's text holds the pasted words. Exact text containment,
 *      not proof of origin. It catches the common case where a writer copies a sentence
 *      or two out of a long
 *      source, so the paste is a FRAGMENT of the material, which is why a plain
 *      similarity score alone would miss it (a sentence scores low against 500 words).
 *  (b) SIMILAR   — otherwise, Dice similarity to the whole material at or above
 *      `PASTE_SIMILARITY_THRESHOLD`. This catches the other real case: pasting a whole
 *      short material and tidying it as it lands.
 *
 * Contained always beats similar; within a kind the higher score wins, and a tie keeps
 * the earlier material (so the answer is deterministic). Among several materials that
 * all contain the paste, the highest score is the SHORTEST one — the most specific
 * matching Material rather than the fattest.
 *
 * NO MATCH IS A REAL ANSWER: text the writer typed, or pasted from outside the studio,
 * matches nothing and links nothing. A false association would make the record less useful.
 */
export function matchPastedText(
  materials: readonly MaterialItem[],
  pasted: string,
  opts: { minChars?: number; threshold?: number } = {},
): PasteMatch | null {
  const minChars = opts.minChars ?? PASTE_MIN_CHARS
  const threshold = opts.threshold ?? PASTE_SIMILARITY_THRESHOLD
  const needle = normalizeForMatch(pasted)
  if (needle.length < minChars) return null

  let best: PasteMatch | null = null
  for (const material of materials) {
    const hay = normalizeForMatch(material.body)
    if (hay.length === 0) continue
    const how: PasteMatchKind = hay.includes(needle) ? 'contained' : 'similar'
    const score = similarity(hay, needle)
    if (how === 'similar' && score < threshold) continue
    if (best === null) {
      best = { materialId: material.id, how, score }
      continue
    }
    if (best.how === 'contained' && how === 'similar') continue
    if (best.how === 'similar' && how === 'contained') {
      best = { materialId: material.id, how, score }
      continue
    }
    if (score > best.score) best = { materialId: material.id, how, score }
  }
  return best
}
