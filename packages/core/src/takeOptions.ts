/**
 * Katib core — A SECTION'S TAKES AS A LIST, and what a join does with them (`takes.ts`). Read by the
 * Craft drawer, Hand off and Join, each fetched when it is asked for (ADR 0129).
 */
import type { Section } from './document'
import { anchorForSection, sectionAnchorText, type DocTakes, type Take, type TakeAnchor } from './takes'

/** A take that says something about itself, and is therefore the writer's to hand over. */
export function isLabelledTake(take: Take): boolean {
  return take.name.length > 0 || take.note.length > 0
}

/** One section's options: the line that is in it now, and everything else written for it. */
export interface SectionOptions {
  anchorId: string
  sectionId: string | null
  /** The slot's own name — the section's title, or the anchor's first pinned line. */
  slot: string
  /** The take presently embedded in the section, when one has ever been stepped from. */
  current: Take | null
  /**
   * Every other version filed here, kept and cut together, in creation order — the road
   * not taken. Cut ones are included on purpose: pain 6 is that the KILLED lines vanish.
   */
  alsoConsidered: Take[]
}

/**
 * OPTIONS PER SECTION, in document order (ADR 0194) — what the deck prints and what the
 * slot-scoped memory draws from. A section with nothing filed against it is absent
 * rather than present and empty, so a caller can ask `length === 0` and mean it.
 */
export function sectionOptions(takes: DocTakes, sections: Section[]): SectionOptions[] {
  const order = new Map(sections.map((s, i) => [s.id, i]))
  const last = Number.MAX_SAFE_INTEGER
  const rank = (a: TakeAnchor): number =>
    a.sectionId === null ? last : (order.get(a.sectionId) ?? last)
  const anchors = [...takes.anchors].sort((a, b) => rank(a) - rank(b))
  const out: SectionOptions[] = []
  for (const anchor of anchors) {
    const own = takes.takes.filter((t) => t.anchorId === anchor.id)
    if (own.length === 0) continue
    const section = anchor.sectionId ? order.has(anchor.sectionId) : false
    const title = section
      ? (sections.find((s) => s.id === anchor.sectionId)?.title ?? '')
      : (anchor.text.split('\n')[0] ?? '')
    out.push({
      anchorId: anchor.id,
      sectionId: anchor.sectionId,
      slot: title.trim(),
      current: own.find((t) => t.id === anchor.currentId) ?? null,
      alsoConsidered: own.filter((t) => t.id !== anchor.currentId),
    })
  }
  return out
}

/**
 * FILE A JOINED SECTION'S TAKES UNDER IT (ADR 0242 §4). A join carries the second
 * section into the first, and the second's id is gone; without this its takes stay filed
 * under that id, found by nothing (`anchorForSection` looks by id). They move under the
 * joined section instead, the way its Held Beats do, kept and cut alike, so every version
 * the writer filed for either part is listed on the one section that now holds both.
 *
 *  - **The joined section already has an anchor:** the second's takes move under it and
 *    the second's anchor goes. The joined anchor's live slot (`currentId`) stands.
 *  - **It has none:** the second's anchor now points at the joined section. Its
 *    `currentId` is cleared, since no slot holds the joined body; the next step files
 *    the joined body as a slot of its own first, so nothing typed is lost.
 *
 * Either way the needle is re-pinned to the joined text. The SAME object comes back when
 * nothing was filed under the second section, so a join of a split lands no takes change.
 */
export function refileJoinedTakes(takes: DocTakes, joined: Section, secondId: string): DocTakes {
  const second = anchorForSection(takes, secondId)
  if (!second) return takes
  const text = sectionAnchorText(joined)
  const first = anchorForSection(takes, joined.id)
  if (!first) {
    return {
      anchors: takes.anchors.map((a) =>
        a.id === second.id ? { ...a, sectionId: joined.id, text, currentId: null } : a,
      ),
      takes: takes.takes,
    }
  }
  return {
    anchors: takes.anchors
      .filter((a) => a.id !== second.id)
      .map((a) => (a.id === first.id ? { ...a, text } : a)),
    takes: takes.takes.map((t) => (t.anchorId === second.id ? { ...t, anchorId: first.id } : t)),
  }
}
