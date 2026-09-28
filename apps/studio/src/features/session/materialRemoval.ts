/**
 * REMOVING A MATERIAL ALWAYS WORKS (ADR 0244 §6), fetched with the first removal: the
 * provider it would otherwise sit in is the entry chunk (ADR 0129's budget). The provider
 * hands it what it needs (`MaterialRemovalSeam`).
 *
 * It used to be offered and then refused, after the choice, while the writing linked to
 * the material or its passages carried keywords, and removing a linked one took one click
 * per link first (`patterns/journeys/removing-a-material.md`). No source refuses a delete
 * because the text cites the item. So the removal acts, and what pointed at the material
 * lets go of it the way core's `removeMaterial` says: the writing's passage links detach,
 * its section links and marked passages go.
 *
 * A Cut in the tray can hold the same links, and it is held in its own store, so it is
 * rewritten through the same seam an edit of the material's body uses: both stores move
 * as one snapshot, and ⌘Z brings the material, its links and the Cuts' links back
 * together.
 */
import { detachSourceOf, removeMaterial as removeMaterialPure, type StudioDocument } from '@katib/core'
import type { Cut } from '@/shared/persistence/cutsStore'
import { errorNotice, type Notice } from './notice'

export interface MaterialRemovalSeam {
  /** The document open now, read at the moment it is needed. */
  current: () => StudioDocument | null
  /** The Cuts in the tray for a document. */
  cuts: (documentId: string) => readonly Cut[]
  /** Commit `next` as one undo step. */
  apply: (next: StudioDocument) => void
  /**
   * Commit `next` with every Cut rewritten, both stores as one undo step; `false`, with
   * nothing committed, when the Cuts could not be written.
   */
  commitWithCuts: (cur: StudioDocument, next: StudioDocument, rewrite: (cut: Cut) => Cut) => boolean
  say: (notice: Notice) => void
}

/**
 * Whether the material went: a phone's removal says so with Undo only when it did, since an
 * Undo after a refusal would take back the writer's last change instead (ADR 0247 P2G).
 */
export function removeMaterial(seam: MaterialRemovalSeam, id: string): boolean {
  const cur = seam.current()
  if (!cur) return false
  const next = removeMaterialPure(cur, id)
  if (next === cur) return false
  const heldByACut = seam.cuts(cur.id).some(
    (cut) =>
      (cut.links ?? []).some((link) => link.materialId === id) ||
      (cut.passageLinks ?? []).some((link) => link.material.materialId === id),
  )
  if (!heldByACut) {
    seam.apply(next)
    return true
  }
  const committed = seam.commitWithCuts(cur, { ...next, updatedAt: new Date().toISOString() }, (cut) => ({
    ...cut,
    ...(cut.links ? { links: cut.links.filter((link) => link.materialId !== id) } : {}),
    ...(cut.passageLinks ? { passageLinks: cut.passageLinks.map((link) => detachSourceOf(link, id)) } : {}),
  }))
  if (!committed) seam.say(errorNotice('This Material was not removed because its Cut links could not be preserved.'))
  return committed
}
