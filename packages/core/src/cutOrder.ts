/**
 * WHAT GOES FIRST WHEN AN EPISODE RUNS LONG (ADR 0238 P-3b; `patterns/a-run-of-show.md`): the
 * writer's order of the parts that can go, kept on each part (`Section.cutRank`). The Inspector
 * reads it with a podcast, and the run of show (`runOfShow.ts`) once it is opened.
 */
import type { Section, StudioDocument } from './document'
import { plansLengths } from './plannedLength'
import type { Format } from './types'

/** Has this document a run of show? A template's episode is not in it, so it has none. */
export const hasRunOfShow = (format: Format | null | undefined): format is Format =>
  plansLengths(format) && !format.structureTemplate.some((slot) => slot.said === 'never')

/** Is this part paid for, a break or a sponsor's read, and so never one of those that can go? */
export const isFixed = (section: Pick<Section, 'role'>, format: Format | null | undefined): boolean =>
  format?.structureTemplate?.some((slot) => slot.role === section.role && (slot.lengthApart || slot.mustSay)) === true

/** The place typed for a part in the order of what goes first. A damaged one is none. */
const rankOf = ({ cutRank }: Pick<Section, 'cutRank'>): number | undefined => (Number.isFinite(cutRank) ? cutRank : undefined)

/** The parts that can go, the first to go first. Two with one rank stand in the page's order. */
export const cutFirst = (doc: StudioDocument, format: Format | null | undefined): Section[] =>
  doc.sections.filter((section) => rankOf(section) !== undefined && !isFixed(section, format)).sort((a, b) => rankOf(a)! - rankOf(b)!)

/**
 * A part put at a place in what goes first (0 is the first), or taken off with null. The places
 * in use are dealt out again in the new order, so a part in Cuts keeps the one it had.
 */
export function setCutPlace(doc: StudioDocument, sectionId: string, place: number | null, format: Format | null | undefined): StudioDocument {
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section || (place !== null && isFixed(section, format))) return doc
  const order = cutFirst(doc, format)
  const others = order.filter((part) => part !== section)
  const next = place === null ? others : [...others.slice(0, place), section, ...others.slice(place)]
  const held = (next.length < order.length ? others : order).map((part) => rankOf(part)!)
  if (next.length > held.length) held.push((held.at(-1) ?? 0) + 1)
  // Two people can give two parts one place: then they are numbered afresh.
  const tied = held.some((rank, at) => rank === held[at + 1])
  const rankFor = new Map(next.map(({ id }, at) => [id, tied ? at + 1 : held[at]!]))
  let changed = false
  const sections = doc.sections.map((part) => {
    // A rank on a part that became a break or a read stays with it, unread.
    if (part.id !== sectionId && !rankFor.has(part.id)) return part
    const rank = rankFor.get(part.id)
    if (rank === part.cutRank) return part
    changed = true
    const { cutRank: _before, ...rest } = part
    return rank === undefined ? rest : { ...rest, cutRank: rank }
  })
  return changed ? { ...doc, sections } : doc
}
