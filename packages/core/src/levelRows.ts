/**
 * WHICH PART OF ONE PAGE STANDS LEVEL WITH WHICH OF THE OTHER (ADR 0259 point 12).
 *
 *  1. One written from the other with +, or said to be the same by the writer, is that one (`also:<id>`, as the
 *     two tellings of a joke are held, `inTwoLanguages.ts`).
 *  2. The rest by their role, the first of a role with the first, the second with the second. A part of no role
 *     goes with the others of none.
 *  3. Where the two pages have them in another order, as many as can stand level do; each of the others has its
 *     own row, and says where the other one is.
 *
 * Pure, and the same whichever of the two is open: `left` and `right` are the pages' places. The page that is
 * handed over has the same rows (`outPages.ts`).
 */
import type { Section } from './document'

export interface LevelRow {
  left?: string
  right?: string
  /** The one that is on the other page, but further up or down. */
  elsewhere?: string
}
type Part = Pick<Section, 'id' | 'role'>

const says = (part: Part, id: string) => (part as Record<string, unknown>)[`also:${id}`] === true

/** Each part of the first page that is one of the second, by its id. */
export const sameParts = (left: readonly Part[], right: readonly Part[]): Map<string, string> => matched(left, right).same

/** The parts of the first page that are one of the second by their order alone, where the two have a different
 *  number of their kind: the third question of five may be any of the other page's three. None once the writer
 *  has said which is which. */
export const guessedParts = (left: readonly Part[], right: readonly Part[]): string[] => matched(left, right).guessed

function matched(left: readonly Part[], right: readonly Part[]): { same: Map<string, string>; guessed: string[] } {
  const same = new Map<string, string>()
  const taken = new Set<string>()
  const pair = (one: Part, other: Part) => {
    same.set(one.id, other.id)
    taken.add(other.id)
  }
  for (const one of left) {
    const other = right.find((part) => !taken.has(part.id) && (says(one, part.id) || says(part, one.id)))
    if (other) pair(one, other)
  }
  const free = new Map<string, Part[]>()
  for (const part of right) if (!taken.has(part.id)) free.set(part.role ?? '', [...(free.get(part.role ?? '') ?? []), part])
  const waiting = left.filter(({ id }) => !same.has(id))
  const uneven = new Set([...free].flatMap(([role, parts]) => (waiting.filter((one) => (one.role ?? '') === role).length === parts.length ? [] : [role])))
  const guessed: string[] = []
  for (const one of waiting) {
    const other = free.get(one.role ?? '')?.shift()
    if (!other) continue
    pair(one, other)
    if (uneven.has(one.role ?? '')) guessed.push(one.id)
  }
  return { same, guessed }
}

/** The longest run that goes only down, of places in the other page. */
export function longestDown(places: readonly number[]): Set<number> {
  const best: number[] = []
  const from: number[] = []
  places.forEach((place, at) => {
    best[at] = 1
    from[at] = -1
    for (let before = 0; before < at; before += 1)
      if (places[before]! < place && best[before]! + 1 > best[at]) {
        best[at] = best[before]! + 1
        from[at] = before
      }
  })
  const kept = new Set<number>()
  for (let at = best.indexOf(Math.max(0, ...best)); at >= 0; at = from[at]!) kept.add(places[at]!)
  return kept
}

export function levelRows(left: readonly Part[], right: readonly Part[]): LevelRow[] {
  const same = sameParts(left, right)
  const back = new Map([...same].map(([one, other]) => [other, one]))
  const place = new Map(right.map(({ id }, at) => [id, at]))
  const level = longestDown(left.flatMap(({ id }) => (same.has(id) ? [place.get(same.get(id)!)!] : [])))
  const rows: LevelRow[] = []
  let next = 0
  const theOthers = (to: number) => {
    for (; next < to; next += 1) {
      const { id } = right[next]!
      const elsewhere = back.get(id)
      rows.push({ right: id, ...(elsewhere !== undefined && { elsewhere }) })
    }
  }
  for (const { id } of left) {
    const other = same.get(id)
    const at = other === undefined ? -1 : place.get(other)!
    if (level.has(at)) {
      theOthers(at)
      rows.push({ left: id, right: other })
      next += 1
    } else rows.push({ left: id, ...(other !== undefined && { elsewhere: other }) })
  }
  theOthers(right.length)
  return rows
}
