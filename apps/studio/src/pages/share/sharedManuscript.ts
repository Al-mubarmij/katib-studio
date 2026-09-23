/**
 * A shared project's manuscripts, in the canvas's own terms (S-6a; ADR 0236 §4): the three
 * things the shared projects' door (`features/sharing/sharedProjectsEngine.ts`) needs of the
 * canvas, which it may not import itself (ADR 0002, features sit below pages).
 *
 *  - `toManuscript`: a document's manuscript, built by `docToProse` as S-5's seed built it,
 *    with no scene markers (a marker is display, drawn from the pack when a page is shown).
 *  - `read`: a manuscript's title and sections, read by `snapshotProse`, the exact inverse the
 *    canvas already uses for every keystroke.
 *  - `patch`: a change made outside the canvas (a take swap, a restored version, a section
 *    added or cut), brought into the shared manuscript by the canvas's own patch planner
 *    (`patch.ts`), one transaction. A section that only moved is not in it: it goes to the
 *    server as a move (ADR 0236 §4, "Moves"), and the server's steps bring it back.
 *
 * `createSharedProjectsDoor` wires these into the door; `main.tsx` loads this file on demand.
 *
 * `versionOfHistory` (S-8) reads one of the server's versions of a document back into a
 * version this machine keeps, by the same `read`: the history a shared project brings back
 * when it leaves the server (`moveProjectToServer.ts`, which loads this file on demand too, so
 * the two chunks keep their own shapes).
 */
import { makeVersion, type DocumentVersion } from '@katib/core'
import { canvasSchema } from '@katib/core/canvasSchema'
import { collectionsView, readDocument, type HistoryVersionContent } from '@katib/core/sharedProject'
import type { LiveChange, StudioStorage } from '@/shared/persistence/studioStorage'
import {
  createSharedProjectsDoor,
  type ManuscriptCodec,
  type SharedProjectsDoor,
  type SharedProjectsEngineOptions,
} from '@/features/sharing/sharedProjectsEngine'
import { buildCanvasPatch, planCanvasPatch } from '@/pages/editor/canvas/patch'
import { canvasSnapshotsMatch, docToProse, snapshotProse } from '@/pages/editor/canvas/sync'

export const manuscriptCodec: ManuscriptCodec = {
  toManuscript: (document) => docToProse(document),
  read(doc) {
    const snapshot = snapshotProse(doc)
    return {
      title: snapshot.title,
      sections: snapshot.sections.map(({ id, role, title, body, marks, paragraphDirections }) => ({
        id,
        ...(role ? { role } : {}),
        title,
        body,
        marks,
        paragraphDirections,
      })),
    }
  },
  patch(state, document) {
    const page = snapshotProse(state.doc)
    if (canvasSnapshotsMatch(page, document)) return { tr: null, moves: [] }
    const plan = planCanvasPatch(page, document)
    if (plan.rebuild) return { tr: buildCanvasPatch(state, plan), moves: [] }
    const order = document.sections.map((section) => section.id)
    const moves = plan.ops.flatMap((op) => (op.kind === 'move' ? [{ sectionId: op.id, before: order[order.indexOf(op.id) + 1] ?? null }] : []))
    return { tr: buildCanvasPatch(state, { ...plan, ops: plan.ops.filter((op) => op.kind !== 'move') }), moves }
  },
}

/** The shared projects' door over the writer's own, with the canvas's own codec. */
export function createDoor(
  own: StudioStorage,
  emit: (change: LiveChange) => void,
  options: Omit<SharedProjectsEngineOptions, 'codec'> = {},
): SharedProjectsDoor {
  return createSharedProjectsDoor(own, emit, { ...options, codec: manuscriptCodec })
}

/** One of the server's versions of a document as a version this machine keeps, with its time
 *  and its name; `null` when it cannot be read. */
export function versionOfHistory(documentId: string, content: HistoryVersionContent): DocumentVersion | null {
  try {
    const document = readDocument(collectionsView(content.records), documentId, manuscriptCodec.read(canvasSchema.nodeFromJSON(content.doc)))
    return document ? makeVersion(document, new Date(content.version.at).toISOString(), content.version.name ?? undefined) : null
  } catch {
    return null
  }
}
