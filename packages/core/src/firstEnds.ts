/** Katib core: the first of the last days a page's words have (`lastDay.ts`), for its row in the library, so
 *  that Catch up knows which pages to read. By itself, since the library is at the studio's start (ADR 0129). */
import type { StudioDocument } from './document'

export function firstEnds({ sections, usual = [] }: StudioDocument): string | undefined {
  const own = sections.flatMap((section) => Object.keys(section).flatMap((key) => (key.startsWith('ends:') ? section[key as `ends:${string}`]! : [])))
  return [...own, ...usual.map(({ ends }) => ends)].sort()[0]
}
