/**
 * THE PROJECT'S MATERIALS IN A `.ktb` (ADR 0259 point 2). A page's links are written as they are read: each
 * found in its material as it is now, or standing detached where that is gone. A material is written once, by
 * the project where it has it.
 *
 * FORMAT 2 IS A FILE WITH A LINK ACROSS PAGES. The reader of format 1 takes a link to a material of another
 * page for damage, so such a file says 2, and that reader answers that it is newer. Every other file still
 * says 1 and opens everywhere it did.
 */
import type { MaterialItem, StudioDocument } from './document'
import type { KtbBundle } from './ktbFormat'
import { materialsNamed, materialsOfProject, readAgainst } from './projectMaterials'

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
  return { ...bundle, ktbFormatVersion: across ? 2 : 1, documents, versions, ...(bundle.cuts && { cuts }) }
}
