/**
 * A project to the server: the body of `POST /api/projects` built from the project on this
 * machine, and sent. The one way a project reaches the account, for Share, for a project made
 * signed in, and for the move at sign-in (ACCT-2; ADR 0248 point 5): the shared projects' door
 * calls it (`sharedProjectsEngine.ts`'s `moveToAccount`), and the one mover queues it
 * (`moveToAccount.ts`). It moved here from `pages/share/` in ACCT-2, and the canvas's own
 * `docToProse` arrives as `toManuscript`: a feature does not import a page (ADR 0002).
 *
 * The project goes whole (ADR 0248 point 4, ACCT-1's seed): every document's manuscript, with no
 * scene markers (a marker is display, drawn from the pack when a page is shown), and everything
 * else in S-3's collections by `@katib/core/sharedProject`'s `buildProjectSeed`, where the rule
 * for each record lives; each document's saved versions (`versionsBrought`: the named ones, then
 * the unnamed ones of the last 30 days, up to the cap); and the project's documents in this
 * browser's Trash, as the project's deleted documents. The server answers with the project's id
 * there; the door keeps it on the local project until the local project becomes this device's
 * copy of the shared one (`live.adopt`, S-12): one project, never a second copy.
 *
 * A comment or reply written signed out carries no author; here, once, each is given the
 * sharer's name (`fillCommentAuthors`), so that in the shared project everyone knows who wrote
 * it, as Google Docs shows on every comment.
 */
import { fillCommentAuthors, groupDocumentsByProject, projectIdOf, type CommentAuthor, type DocTakes, type Project, type StudioDocument } from '@katib/core'
import { buildProjectSeed, versionsBrought, type ProjectSeedBody } from '@katib/core/sharedProject'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import type { Cut } from '@/shared/persistence/cutsStore'
import { createSharedProject, type CreateAnswer } from './sharingClient'

/** What of the writer's own stores a project's seed is read from. */
export type SeedStorage = Pick<StudioStorage, 'documents' | 'takes' | 'cuts' | 'savedLines' | 'versions' | 'trash'>

export interface SeedOptions {
  /** A document's manuscript, as the canvas builds it (`docToProse`), as JSON. */
  toManuscript: (document: StudioDocument) => unknown
  /** Whose name a comment written signed out takes. */
  sharer?: CommentAuthor
  /** Now, for which unnamed versions are recent enough to bring. */
  now?: number
}

/** The ids of the project's documents on this machine, in the project's order. */
export async function projectDocumentIdsHere(project: Project, storage: Pick<StudioStorage, 'documents'>): Promise<string[]> {
  const mine = (await storage.documents.list()).filter((summary) => projectIdOf(summary) === project.id)
  return groupDocumentsByProject(mine, [project])[0]?.documents.map((summary) => summary.id) ?? []
}

/** Everything of the project this machine holds, as the server takes it. */
export async function buildSeedFor(project: Project, documentIds: readonly string[], storage: SeedStorage, options: SeedOptions): Promise<ProjectSeedBody> {
  const { sharer } = options
  const authored = (document: StudioDocument) => (sharer ? fillCommentAuthors(document, sharer) : document)
  const documents: StudioDocument[] = []
  for (const id of documentIds) {
    const document = await storage.documents.get(id)
    if (document) documents.push(authored(document))
  }
  const trashed = storage.trash.listTrash().filter((record) => record.state === 'trashed' && record.document.projectId === project.id && !documentIds.includes(record.document.id))
  const now = options.now ?? Date.now()
  const takes: Record<string, DocTakes> = {}
  const cuts: Record<string, readonly Cut[]> = {}
  const versions: Record<string, ReturnType<typeof versionsBrought>> = {}
  for (const document of documents) {
    takes[document.id] = storage.takes.readTakes(document.id)
    cuts[document.id] = storage.cuts.listCuts(document.id)
    versions[document.id] = versionsBrought(storage.versions.listVersions(document.id), now)
  }
  for (const record of trashed) {
    takes[record.document.id] = record.takes
    cuts[record.document.id] = record.cuts
    versions[record.document.id] = versionsBrought(record.versions, now)
  }
  return buildProjectSeed(
    {
      project,
      documents,
      deletedDocuments: trashed.map((record) => ({ document: authored(record.document), deletedAt: record.deletedAt })),
      versions,
      takes,
      cuts,
      savedLines: storage.savedLines.readSavedLines(),
    },
    options.toManuscript,
  )
}

/** Builds the project and sends it; the answer is its id on the server, or why it is not there. */
export async function moveProjectToServer(project: Project, documentIds: readonly string[], storage: SeedStorage, options: SeedOptions): Promise<CreateAnswer> {
  return createSharedProject(await buildSeedFor(project, documentIds, storage, options))
}
