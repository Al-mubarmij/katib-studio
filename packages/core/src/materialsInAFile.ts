/**
 * THE PROJECT'S MATERIALS IN A `.ktb` (ADR 0259 point 2). A page's links are written as they are read: each
 * found in its material as it is now, or standing detached where that is gone. A material is written once, by
 * the project where it has it.
 *
 * FORMAT 2 IS A FILE WITH A LINK ACROSS PAGES. The reader of format 1 takes a link to a material of another
 * page for damage, so such a file says 2, and that reader answers that it is newer. Every other file still
 * says 1 and opens everywhere it did.
 *
 * FORMAT 3 IS A FILE WITH OTHER ENDINGS, CALLBACKS OR A SET IN IT (ADR 0262). The readers before it leave out
 * what they do not know of a section, which here is somebody's words, so they answer that it is newer too.
 *
 * FORMAT 4 IS A FILE WITH A NIGHT IN IT, for the same reason: the words a take had on the night it was told
 * are kept there alone once it is deleted, and how each part went is nowhere else.
 *
 * FORMAT 5 IS A FILE WITH A FACT IN IT (ADR 0259 point 5). An older reader would leave out what was settled,
 * its proof and everybody's answers.
 */
import type { MaterialItem, Section, StudioDocument } from './document'
import type { KtbBundle } from './ktbFormat'
import { materialsNamed, materialsOfProject, readAgainst } from './projectMaterials'

/** What a reader of format 2 would leave out of a section. */
const isNewer = (section: Section): boolean => section.standsFor !== undefined || Object.keys(section).some((key) => /^(line|take|calls):/.test(key))

/** And a reader of format 3. */
const isOfANight = (section: Section): boolean => section.outcome !== undefined || section.publishedOn !== undefined || Object.keys(section).some((key) => /^(tells|went):/.test(key))

/** And a reader of format 4. */
const restsOnAFact = (section: Section): boolean => Object.keys(section).some((key) => key.startsWith('fact:'))

/** And a reader of format 5. */
const standsUntil = (section: Section): boolean => Object.keys(section).some((key) => key.startsWith('until:'))

export function settledForAFile(bundle: KtbBundle): KtbBundle {
  const all = new Map(materialsOfProject(bundle.documents, bundle.project.sharedMaterials).map((one) => [one.id, one]))
  let across = false
  /** Read against its own materials, and then the project's. */
  const settle = <T extends Partial<StudioDocument>>(held: T, own: readonly MaterialItem[] = []): T => {
    const reach = new Map([...all, ...own.map((one) => [one.id, one] as const)])
    const next = readAgainst(held, reach)
    const ids = new Set(own.map(({ id }) => id))
    const named = materialsNamed({ ...next, sections: next.sections ?? [] } as StudioDocument)
    if ([...named].some((id) => !ids.has(id) && reach.has(id))) across = true
    return next
  }

  const written = new Set(bundle.project.sharedMaterials.map(({ id }) => id))
  const documents = bundle.documents.map((page) => {
    const materials = page.materials?.filter(({ id }) => !written.has(id) && written.add(id))
    return settle(materials && materials.length < page.materials!.length ? { ...page, materials } : page, materials)
  })
  const versions = Object.fromEntries(
    Object.entries(bundle.versions).map(([id, history]) => [id, history.map((version) => ({ ...version, snapshot: settle(version.snapshot, version.snapshot.materials) }))]),
  )
  const cuts = Object.fromEntries(
    Object.entries(bundle.cuts ?? {}).map(([id, list]) => {
      const own = documents.find((page) => page.id === id)?.materials
      return [id, list.map((cut) => settle(cut as typeof cut & Partial<StudioDocument>, own))]
    }),
  )
  const pages = [...documents, ...Object.values(versions).flatMap((history) => history.map(({ snapshot }) => snapshot))]
  const parts = pages.flatMap(({ sections }) => sections)
  const every = [...parts, ...Object.values(cuts).flatMap((list) => list.map(({ section }) => section))]
  const facts = Boolean(bundle.project.facts?.length) || every.some(restsOnAFact)
  return { ...bundle, ktbFormatVersion: every.some(standsUntil) || pages.some(({ usual }) => usual?.length) ? 6 : facts ? 5 : every.some(isOfANight) ? 4 : every.some(isNewer) ? 3 : across ? 2 : 1, documents, versions, ...(bundle.cuts && { cuts }) }
}
