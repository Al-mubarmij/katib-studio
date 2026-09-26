/**
 * TAKING A MATERIAL OUT OF A DOCUMENT (ADR 0244 §6), in a module of its own so the studio
 * fetches it with the act that removes one, not with the studio's start (ADR 0129: the
 * document module is in the entry chunk).
 */
import type { MaterialPassageLink, StudioDocument } from './document'

/**
 * Remove a material by id, and let go of what pointed at it. Returns the SAME doc
 * reference (no-op) if not found.
 *
 * REMOVING ALWAYS WORKS (ADR 0244 §6; `patterns/journeys/removing-a-material.md`). No
 * source refuses a delete because the text cites the item, and the studio's own used to,
 * after the choice. So one removal, one undo step, does three things:
 *
 *  - the writing's EXACT passage links to it stay, their source end DETACHED — the
 *    Attached, Detached and Reattach states ADR 0020 already gives a link whose words
 *    moved, so the writing still says a passage rested on a source that is gone;
 *  - its coarse Section links go (`links`): they say only that a section rests on it,
 *    and there is nothing left to rest on;
 *  - its marked passages go (`markedPassages`): they are marks on its own words.
 *
 * ⌘Z brings the material back with all three, because the whole document is the undo
 * step (ADR 0024).
 */
export function removeMaterial(doc: StudioDocument, id: string): StudioDocument {
  const materials = doc.materials ?? []
  if (!materials.some((m) => m.id === id)) return doc
  const next: StudioDocument = { ...doc, materials: materials.filter((m) => m.id !== id) }
  if (doc.links) {
    const links = doc.links.filter((link) => link.materialId !== id)
    if (links.length > 0) next.links = links
    else delete next.links
  }
  if (doc.markedPassages) {
    const marked = doc.markedPassages.filter((passage) => passage.material.materialId !== id)
    if (marked.length > 0) next.markedPassages = marked
    else delete next.markedPassages
  }
  if (doc.passageLinks) next.passageLinks = doc.passageLinks.map((link) => detachSourceOf(link, id))
  return next
}

/** A passage link whose source is this material, with its source end detached. */
export function detachSourceOf(link: MaterialPassageLink, materialId: string): MaterialPassageLink {
  if (link.material.materialId !== materialId || link.material.state === 'detached') return link
  return { ...link, material: { ...link.material, state: 'detached' } }
}
