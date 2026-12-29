/**
 * Katib core: ONE PART TOLD IN TWO LANGUAGES (ADR 0262, SU-4): two parts of a page, a joke in Arabic and the
 * same joke in English, each with everything of its own. All that is held is that they are the same one, on
 * either of them by the other's id (`also:<id>`), and it is read from both sides. A tie to a part that is not
 * there says nothing, and is there again when the part is.
 */
import type { Section, StudioDocument } from './document'
import { isAlsoKey } from './pins'

const has = (part: Section, id: string) => part[`also:${id}`] === true

/** Each part of a page that is another in another language, by its id, and those that are, in the page's
 *  order. Two people who each tied one keep both. */
export function alsoIn(parts: readonly Section[]): ReadonlyMap<string, Section[]> {
  const byId = new Map(parts.map((part) => [part.id, part]))
  const tied = new Map<string, Set<Section>>()
  const add = (part: Section, other: Section) => void tied.set(part.id, (tied.get(part.id) ?? new Set()).add(other))
  for (const part of parts)
    for (const key of Object.keys(part)) {
      const other = isAlsoKey(key) && has(part, key.slice(5)) ? byId.get(key.slice(5)) : undefined
      if (!other || other === part) continue
      add(part, other)
      add(other, part)
    }
  return new Map([...tied].map(([id, others]) => [id, parts.filter((part) => others.has(part))]))
}

/** Two parts of the page become one in two languages, or are no longer. */
export function setAlso(doc: StudioDocument, id: string, other: string, also: boolean): StudioDocument {
  const part = doc.sections.find((one) => one.id === id)
  const to = doc.sections.find((one) => one.id === other)
  if (!part || !to || part === to || (has(part, other) || has(to, id)) === also) return doc
  const untied = (section: Section, key: string): Section => {
    const { [`also:${key}` as const]: _was, ...rest } = section
    return rest as Section
  }
  return {
    ...doc,
    sections: doc.sections.map((one) => (one === part ? (also ? { ...one, [`also:${other}`]: true } : untied(one, other)) : one === to && !also ? untied(one, id) : one)),
  }
}

/** A part copied by itself is one more, and not the same one in another language. */
export const withoutAlso = <T extends object>(part: T): T => Object.fromEntries(Object.entries(part).filter(([key]) => !isAlsoKey(key))) as T
