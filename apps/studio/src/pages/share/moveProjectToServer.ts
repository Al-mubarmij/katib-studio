/**
 * A project to the server.
 *
 * Moving a project to the server the first time it is shared (S-5; ADR 0236 §1 point 2): the
 * body of `POST /api/projects` built from the project on this machine, read through the
 * storage door (T1-8), each document's manuscript made with the canvas's own `docToProse`
 * (the canvas schema, `@katib/core/canvasSchema`) and everything else put in S-3's collections
 * by `@katib/core/sharedProject`'s `buildProjectSeed`, which is where the rule for each record
 * lives. The server answers with the project's id there; the caller keeps it on the local
 * project for a moment (`linkProjectToServer`), until the local project becomes this device's
 * copy of the shared one (`live.adopt`, S-12): one project, never a frozen second copy.
 *
 * The document is built with no scene markers: a marker is display, drawn from the pack when a
 * page is shown, and never part of the stored text.
 *
 * A comment or reply written signed out carries no author; here, once, each is given the
 * sharer's name (`fillCommentAuthors`), so that in the shared project everyone knows who wrote
 * it, as Google Docs shows on every comment.
 *
 * S-8's way back (the owner's Delete copying the project home and deleting the server's) went
 * with S-12: a shared project the owner deletes goes to their Trash still shared, and Delete
 * forever ends it for everyone (`useSharedProjectActions.ts`).
 *
 * Loaded on demand, the first time a writer shares a project (`ShareWindow.tsx`).
 */
import { fillCommentAuthors, type CommentAuthor, type Project, type StudioDocument } from '@katib/core'
import { buildProjectSeed, type ProjectSeedBody } from '@katib/core/sharedProject'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import { createSharedProject, type Outcome } from '@/features/sharing/sharingClient'
import { docToProse } from '@/pages/editor/canvas/sync'

/** Everything of the project this machine holds, as the server takes it. */
export async function buildSeedFor(
  project: Project,
  documentIds: readonly string[],
  storage: Pick<StudioStorage, 'documents' | 'takes' | 'cuts' | 'savedLines'>,
  sharer?: CommentAuthor,
): Promise<ProjectSeedBody> {
  const documents: StudioDocument[] = []
  for (const id of documentIds) {
    const document = await storage.documents.get(id)
    if (document) documents.push(sharer ? fillCommentAuthors(document, sharer) : document)
  }
  return buildProjectSeed(
    {
      project,
      documents,
      takes: Object.fromEntries(documents.map((document) => [document.id, storage.takes.readTakes(document.id)])),
      cuts: Object.fromEntries(documents.map((document) => [document.id, storage.cuts.listCuts(document.id)])),
      savedLines: storage.savedLines.readSavedLines(),
    },
    (document) => docToProse(document).toJSON(),
  )
}

/** Builds the project and sends it; the answer is its id on the server. */
export async function moveProjectToServer(
  project: Project,
  documentIds: readonly string[],
  storage: Pick<StudioStorage, 'documents' | 'takes' | 'cuts' | 'savedLines'>,
  sharer?: CommentAuthor,
): Promise<Outcome<string>> {
  return createSharedProject(await buildSeedFor(project, documentIds, storage, sharer))
}
