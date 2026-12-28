/**
 * A COPY OF WHAT WAS FOUND, FOR ANOTHER PROJECT (ADR 0261): its question, its sentence, its piles and
 * every example with its answer, each under an id of its own. The margin's notes and the sources of the
 * first stay with it.
 */
import type { StudioDocument } from '@katib/core'

export function copyOf({ title, sections, piles, counted }: StudioDocument, made: StudioDocument): StudioDocument {
  const ids = new Map<string, string>()
  const fresh = <T extends string | undefined>(id: T) => (id === undefined ? id : (ids.get(id) ?? ids.set(id, crypto.randomUUID()).get(id))) as T
  return {
    ...made,
    title,
    sections: sections.map((section) => ({ ...section, id: fresh(section.id) })),
    ...(piles && { piles: piles.map((pile) => ({ ...pile, id: fresh(pile.id), ...(pile.follows && { follows: fresh(pile.follows) }) })) }),
    ...(counted && { counted: counted.map((one) => ({ ...one, id: fresh(one.id), pile: fresh(one.pile), ...(one.sameAs && { sameAs: fresh(one.sameAs) }), ...(one.apart && { apart: one.apart.map(fresh) }) })) }),
  }
}
