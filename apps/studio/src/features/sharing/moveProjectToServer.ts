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
 * browser's Trash, as the project's deleted documents. The files its materials keep follow it to
 * its own place on the server, sent by this device before its copy here is let go
 * (`fileKeysHere`, `projectFiles.ts`). The server answers with the project's id
 * there; the door keeps it on the local project until the local project becomes this device's
 * copy of the shared one (`live.adopt`, S-12): one project, never a second copy.
 *
 * A comment or reply written signed out carries no author; here, once, each is given the
 * sharer's name (`fillCommentAuthors`), so that in the shared project everyone knows who wrote
 * it, as Google Docs shows on every comment.
 */
import {
  fillCommentAuthors,
  groupDocumentsByProject,
  materialFilesOf,
  projectIdOf,
  type CommentAuthor,
  type DocTakes,
  type DocumentVersion,
  type Project,
  type StudioDocument,
} from '@katib/core'
import { buildProjectSeed, versionsBrought, type ProjectSeedBody } from '@katib/core/sharedProject'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import type { Cut } from '@/shared/persistence/cutsStore'
import type { TrashRecord } from '@/shared/persistence/trashStore'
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

/** What of the project this machine holds and sends: its documents, those of them in this
 *  browser's Trash, and the saved versions each brings (`versionsBrought`). */
interface HeldHere {
  documents: StudioDocument[]
  trashed: TrashRecord[]
  versions: Record<string, DocumentVersion[]>
}

async function heldHere(project: Project, documentIds: readonly string[], storage: SeedStorage, now: number): Promise<HeldHere> {
  const documents: StudioDocument[] = []
  for (const id of documentIds) {
    const document = await storage.documents.get(id)
    if (document) documents.push(document)
  }
  const trashed = storage.trash.listTrash().filter((record) => record.state === 'trashed' && record.document.projectId === project.id && !documentIds.includes(record.document.id))
  const versions: Record<string, DocumentVersion[]> = {}
  for (const document of documents) versions[document.id] = versionsBrought(storage.versions.listVersions(document.id), now)
  for (const record of trashed) versions[record.document.id] = versionsBrought(record.versions, now)
  return { documents, trashed, versions }
}

/** Every file the project's materials keep, in what it sends: its documents, its documents in
 *  this browser's Trash, and the versions each brings. */
function filesNamed(held: HeldHere) {
  const snapshots = Object.values(held.versions).flatMap((versions) => versions.map((version) => version.snapshot))
  return materialFilesOf([...held.documents, ...held.trashed.map((record) => record.document), ...snapshots])
}

/**
 * The keys of every file the project sends names (`filesNamed`), which a device that holds them
 * sends to the project's own place on the server once it is there (`projectFiles.ts`).
 */
export async function fileKeysHere(project: Project, documentIds: readonly string[], storage: SeedStorage, now = Date.now()): Promise<string[]> {
  return filesNamed(await heldHere(project, documentIds, storage, now)).map((file) => file.key)
}

/** Everything of the project this machine holds, as the server takes it. */
export async function buildSeedFor(project: Project, documentIds: readonly string[], storage: SeedStorage, options: SeedOptions): Promise<ProjectSeedBody> {
  const { sharer } = options
  const authored = (document: StudioDocument) => (sharer ? fillCommentAuthors(document, sharer) : document)
  const { documents, trashed, versions } = await heldHere(project, documentIds, storage, options.now ?? Date.now())
  const takes: Record<string, DocTakes> = {}
  const cuts: Record<string, readonly Cut[]> = {}
  for (const document of documents) {
    takes[document.id] = storage.takes.readTakes(document.id)
    cuts[document.id] = storage.cuts.listCuts(document.id)
  }
  for (const record of trashed) {
    takes[record.document.id] = record.takes
    cuts[record.document.id] = record.cuts
  }
  return buildProjectSeed(
    {
      project,
      documents: documents.map(authored),
      deletedDocuments: trashed.map((record) => ({ document: authored(record.document), deletedAt: record.deletedAt })),
      versions,
      takes,
      cuts,
      savedLines: storage.savedLines.readSavedLines(),
    },
    options.toManuscript,
  )
}

/**
 * Builds the project and sends it; the answer is its id on the server, or why it is not there.
 * The files its materials keep that this device holds go next, to the project's own place, so
 * the project stays whole in this browser, rather than arriving without them, when they cannot
 * (ADR 0248 point 4): one over the studio's own 25 MB never could (`materialFileRoutes.ts`), and
 * the project is refused before anything is sent, in the limit's own sentence; and the server
 * keeps room for what they come to (`fileBytes`) beside the project, or refuses it as it refuses
 * a project over the owner's 1 GB.
 */
export async function moveProjectToServer(
  project: Project,
  documentIds: readonly string[],
  storage: SeedStorage & Pick<StudioStorage, 'materialFiles'>,
  options: SeedOptions,
): Promise<CreateAnswer> {
  const held = await heldHere(project, documentIds, storage, options.now ?? Date.now())
  let fileBytes = 0
  for (const file of filesNamed(held)) {
    if (!(await storage.materialFiles.has(file.key))) continue
    if (file.size > LIMITS_ON_USE.fileBytes) return { ok: false, reason: 'too-large', message: `This file is over the ${LIMITS_ON_USE.fileMegabytes} MB limit.` }
    fileBytes += file.size
  }
  const seed = await buildSeedFor(project, documentIds, storage, options)
  return createSharedProject(fileBytes > 0 ? { ...seed, fileBytes } : seed)
}
