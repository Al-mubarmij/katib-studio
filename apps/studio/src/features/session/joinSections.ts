/**
 * Two sections joined, or two rows of a table, with their takes (ADR 0166, ADR 0242 §4, ADR 0258).
 * Fetched the first time a writer joins (ADR 0129's method); `StudioProvider` holds the one undo step
 * it makes.
 */
import { joinSectionWithNext, refileJoinedTakes, type DocTakes, type StudioDocument } from '@katib/core'
import { joinHere } from './joinHere'

interface Held {
  doc: StudioDocument
  takes: DocTakes
}

/** Two rows of a table joined, given how one part is joined with the one after it. */
export type JoinArranged = (doc: StudioDocument, join: (doc: StudioDocument, id: string) => StudioDocument) => StudioDocument

/** The section joined with the one after it, and where the two met; null with none after it.
 *  `pairs` are the splits made in this session: each new half, and the part it was cut from. */
export function joined({ doc, takes }: Held, sectionId: string, pairs: ReadonlyMap<string, string>, arrange?: JoinArranged): (Held & { met: number | null }) | null {
  let filed = takes
  // Where the second section's words begin: the place the two met.
  let met: number | null = null
  const join = (was: StudioDocument, id: string) => {
    const index = was.sections.findIndex((section) => section.id === id)
    const second = index < 0 ? undefined : was.sections[index + 1]
    if (!second) return was
    const next = joinSectionWithNext(was, id, { writtenApart: pairs.get(second.id) !== id })
    const section = next.sections[index]!
    filed = refileJoinedTakes(filed, section, second.id)
    if (id === sectionId) met = section.body.length - second.body.length
    return next
  }
  const next = arrange ? arrange(doc, join) : join(doc, sectionId)
  return next === doc ? null : { doc: next, takes: filed, met: met ?? next.sections.find(({ id }) => id === sectionId)?.body.length ?? null }
}

joinHere.joined = joined
