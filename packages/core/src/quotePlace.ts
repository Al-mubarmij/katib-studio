/**
 * Katib core: where an exact quote's words stand on the page (ADR 0257 VD-5, VD-6). A file of its own,
 * so that what reads a quote's translation does not bring the check with it (ADR 0129). Pure.
 */
import type { MaterialPassageLink } from './document'

const WORD = /[\p{L}\p{M}\p{N}\u0640]/u
const JOINED_LETTERS = /^(?:[وف]\p{M}*)?(?:[بلك]\p{M}*)?$/u

/**
 * The link's own range and any letter joined to its first or last word: "foxes" is a change of
 * "fox", and a letter typed at a record's edge stays outside the record (ADR 0245 §2). The letters
 * Arabic joins to the front of a word that is not theirs, و ف ب ل ك, are the writer's own and no
 * change. Null where the link is not an exact quote or its words are not on the page.
 */
export function quotePlace(body: string | undefined, link: MaterialPassageLink): { start: number; end: number } | null {
  let { start, end } = link.manuscript
  if (!link.exact || link.manuscript.state !== 'attached' || body?.slice(start, end) !== link.manuscript.quote) return null
  if (WORD.test(body.charAt(end - 1))) while (WORD.test(body.charAt(end))) end += 1
  if (WORD.test(body.charAt(start))) {
    let from = start
    while (from > 0 && WORD.test(body.charAt(from - 1))) from -= 1
    if (!JOINED_LETTERS.test(body.slice(from, start))) start = from
  }
  return { start, end }
}
