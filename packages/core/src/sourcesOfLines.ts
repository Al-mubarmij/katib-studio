/**
 * Katib core: what each line rests on (ADR 0257 VD-15). The acts on the writer's own mark, "needs a
 * source" (`sourceNeeds.ts` keeps it on its words), and what is read off the marks and the links
 * that are there: the open marks for Findings, and what some words rest on. It says what is linked,
 * and never whether that is enough (ADR 0004). The hand-off's table is `sourcesTable.ts`.
 *
 * Loaded when it is used, never at the start (ADR 0129). Pure.
 */
import { materialName } from './materialName'
import { isolateAuto } from './bidiIsolate'
import type { CheckFinding } from './checks'
import { nameInQuotes } from './deliveredWords'
import type { MaterialItem, MaterialPassageLink, Section, StudioDocument } from './document'
import { placeSourceNeeds, sourceNeedsOf, type SourceNeed } from './sourceNeeds'
import { captureDurableTextRange } from './textRange'

/** A kind of source, as pack data (`materialKinds.ts`): its name in a list and in a table, and as it
 *  reads inside a sentence, for one and for more. */
export interface MaterialKind {
  id: string
  label: string
  /** The name in another language, by its code. */
  labels: Readonly<Record<string, string>>
  one: string
  many: string
}

/** The words marked as needing a source, or the same document where there is nothing to mark. */
export function markSourceNeed(doc: StudioDocument, sectionId: string, start: number, end: number, stamp: { id: string; on: string }): StudioDocument {
  const section = doc.sections.find(({ id }) => id === sectionId)
  const at = section && captureDurableTextRange(section.body, start, end, stamp.id)
  if (!at || needAt(doc, sectionId, start, end)) return doc
  return { ...doc, sections: doc.sections.map((each) => (each === section ? { ...each, [`need:${stamp.id}`]: { ...at, on: stamp.on } } : each)) }
}

/** The mark already on some of these words. */
export const needAt = (doc: StudioDocument, sectionId: string, start: number, end: number): SourceNeed | undefined =>
  sourceNeedsOf(doc.sections.find(({ id }) => id === sectionId) ?? ({} as never)).find((need) => need.start < end && need.end > start)

const changeNeed = (doc: StudioDocument, id: string, change: (need: SourceNeed) => SourceNeed | null): StudioDocument => ({
  ...doc,
  sections: doc.sections.map((section) => (section[`need:${id}`] ? placeSourceNeeds(section, (need) => (need.id === id ? change(need) : need)) : section)),
})

export const removeSourceNeed = (doc: StudioDocument, id: string): StudioDocument => changeNeed(doc, id, () => null)

export const setSourceNeedReason = (doc: StudioDocument, id: string, reason: string): StudioDocument =>
  changeNeed(doc, id, ({ reason: _was, ...need }) => ({ ...need, ...(reason.trim() && { reason: reason.trim() }) }))

/** What the mark says for itself: its reason, where there is one, and its day. */
export function needSays(need: SourceNeed): string {
  const day = new Date(`${need.on}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return need.reason ? `${isolateAuto(need.reason)} (${day})` : day
}

/** The open marks, a finding each, in reading order. */
export const findSourceNeeds = (doc: StudioDocument): CheckFinding[] =>
  doc.sections.flatMap((section) =>
    sourceNeedsOf(section).map((need): CheckFinding => ({
      check: 'source-need',
      label: 'Needs a source',
      message: needSays(need),
      sectionId: section.id,
      sectionTitle: section.title,
      snippet: need.quote,
      at: { start: need.start, end: need.end },
    })),
  )

/** How many of a section's words need a source, in words; null where none do. */
export function needsInWords(section: Section): string | null {
  const { length } = sourceNeedsOf(section)
  return length === 0 ? null : length === 1 ? '1 needs a source' : `${length} need a source`
}

/** The links whose words are on the page and whose source is in the project, with that source. */
export const linkedLines = (doc: StudioDocument, sectionId: string): { link: MaterialPassageLink; material: MaterialItem }[] =>
  (doc.passageLinks ?? []).flatMap((link) => {
    const material = doc.materials?.find(({ id }) => id === link.material.materialId)
    return material && link.manuscript.sectionId === sectionId && link.manuscript.state === 'attached' ? { link, material } : []
  })

/** What some words rest on, in words: "an interview and a report". A source with no kind is named
 *  by its title. Null where nothing is linked there. */
export function restsOn(doc: StudioDocument, sectionId: string, start: number, end: number, kinds: readonly MaterialKind[]): string | null {
  const materials = new Set(linkedLines(doc, sectionId).flatMap(({ link: { manuscript }, material }) => (manuscript.start < end && manuscript.end > start ? material : [])))
  const said = new Map<string, number>()
  for (const material of materials) {
    const key = kinds.some(({ id }) => id === material.kind) ? material.kind! : nameInQuotes(materialName(material))
    said.set(key, (said.get(key) ?? 0) + 1)
  }
  if (said.size === 0) return null
  return new Intl.ListFormat('en-GB').format(
    [...said].map(([key, count]) => {
      const kind = kinds.find(({ id }) => id === key)
      return !kind ? key : count === 1 ? kind.one : `${count} ${kind.many}`
    }),
  )
}
