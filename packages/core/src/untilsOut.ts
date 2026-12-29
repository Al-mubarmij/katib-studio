/**
 * Katib core: THE WORDS WITH A LAST DAY A PAGE GOES OUT WITH (ADR 0259 points 8 and 9), by the part whose note has
 * them. What stands on the page's own title is with its first part that has words. A page that has gone out has
 * nothing left to put back. Pure.
 */
import type { StudioDocument } from './document'
import { goneOut } from './goneOut'
import { untilsOf, type Until } from './lastDay'
import type { Format } from './types'

export function untilsByPart(doc: StudioDocument, format: Pick<Format, 'stages' | 'goesOut'> | null | undefined): ReadonlyMap<string, readonly Until[]> {
  const by = new Map<string, Until[]>()
  if (goneOut(doc, format)) return by
  const first = doc.sections.find(({ body }) => body.trim() !== '') ?? doc.sections[0]
  for (const until of untilsOf(doc)) {
    const part = until.sectionId ?? first?.id
    if (part !== undefined) by.set(part, [...(by.get(part) ?? []), until])
  }
  return by
}
