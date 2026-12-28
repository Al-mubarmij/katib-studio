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
 * The move at sign-in (ACCT-3) adds three things. A project in this browser's Trash goes with its
 * documents from there and its trashed date (`inTrash`), and arrives in the account's Trash. The
 * writing from before projects existed goes under an id of its own (`asProjectId`), since the
 * account has no default project.
 *
 * Every project made on the account carries its create key (`createKey`), minted once on this
 * device for it and sent again with every retry, whichever path makes it: a new project, an
 * import, a duplicate, Share, the move at sign-in. The server makes the project's id from the
 * person and the key, so a project sent again after its answer was lost (the connection dropped,
 * the tab closed) is the one already made, never a second (Stripe's idempotency key).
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
import { cutsOffThePage } from '@/shared/cutsOffThePage'
import type { Cut } from '@/shared/persistence/cutsStore'
import type { TrashRecord } from '@/shared/persistence/trashStore'
import { createSharedProject, type CreateAnswer } from './sharingClient'

/** What of the writer's own stores a project's seed is read from. */
export type SeedStorage = Pick<StudioStorage, 'documents' | 'takes' | 'cuts' | 'savedLines' | 'versions' | 'trash'>

/**
 * A project in this browser's Trash, as it moves (ACCT-3; ADR 0248 point 4): when it went there,
 * and which of its documents were in the Trash already. Its documents are those that went with
 * it, read from their Trash records; it arrives in its owner's Trash with its time.
 */
export interface InTrash {
  deletedAt: string
  keptInTrashIds: readonly string[]
}

export interface SeedOptions {
  /** A document's manuscript, as the canvas builds it (`docToProse`), as JSON. */
  toManuscript: (document: StudioDocument) => unknown
  /** Whose name a comment written signed out takes. */
  sharer?: CommentAuthor
  /** Now, for which unnamed versions are recent enough to bring. */
  now?: number
  /** The project is in this browser's Trash (ACCT-3). */
  inTrash?: InTrash
  /**
   * The id the project takes on the account, for the one project whose own id cannot go there:
   * the default project, home of writing made before projects existed (`isDefaultProject`),
   * which the studio treats as the fallback wherever it meets that id (ACCT-3).
   */
  asProjectId?: string
}

export interface CreateOptions extends SeedOptions {
  /** The project's create key (`ProjectCreateBody.createKey`): the same project sent again is
   *  made once. */
  createKey: string
}

/** The ids of the project's documents on this machine, in the project's order. */
export async function projectDocumentIdsHere(project: Project, storage: Pick<StudioStorage, 'documents'>): Promise<string[]> {
  const mine = (await storage.documents.list()).filter((summary) => projectIdOf(summary) === project.id)
  return groupDocumentsByProject(mine, [project])[0]?.documents.map((summary) => summary.id) ?? []
}

/** What of the project this machine holds and sends: its documents, those of them in this
 *  browser's Trash, the saved versions each brings (`versionsBrought`), and, for a document read
 *  from its Trash record, that record (its takes and cuts are there). */
interface HeldHere {
  documents: StudioDocument[]
  trashed: TrashRecord[]
  versions: Record<string, DocumentVersion[]>
  fromTrash: Map<string, TrashRecord>
}

async function heldHere(project: Project, documentIds: readonly string[], storage: SeedStorage, now: number, inTrash?: InTrash): Promise<HeldHere> {
  const documents: StudioDocument[] = []
  const fromTrash = new Map<string, TrashRecord>()
  const inTheTrash = storage.trash.listTrash().filter((record) => record.state === 'trashed')
  if (inTrash) {
    // A project in the Trash: its documents went there with it, each in its own record.
    const records = new Map(inTheTrash.map((record) => [record.document.id, record]))
    for (const id of documentIds) {
      const record = records.get(id)
      if (!record) continue
      documents.push(record.document)
      fromTrash.set(id, record)
    }
  } else {
    for (const id of documentIds) {
      const document = await storage.documents.get(id)
      if (document) documents.push(document)
    }
  }
  const trashed = inTrash
    ? inTheTrash.filter((record) => inTrash.keptInTrashIds.includes(record.document.id))
    : inTheTrash.filter((record) => projectIdOf(record.document) === project.id && !documentIds.includes(record.document.id))
  const versions: Record<string, DocumentVersion[]> = {}
  for (const document of documents) {
    const record = fromTrash.get(document.id)
    versions[document.id] = versionsBrought(record ? record.versions : storage.versions.listVersions(document.id), now)
  }
  for (const record of trashed) versions[record.document.id] = versionsBrought(record.versions, now)
  return { documents, trashed, versions, fromTrash }
}

/** Every file the project's materials keep, in what it sends: its own, its documents, its documents in
 *  this browser's Trash, and the versions each brings. */
function filesNamed(project: Project, held: HeldHere) {
  const snapshots = Object.values(held.versions).flatMap((versions) => versions.map((version) => version.snapshot))
  return materialFilesOf([{ materials: project.sharedMaterials }, ...held.documents, ...held.trashed.map((record) => record.document), ...snapshots])
}

/**
 * The keys of every file the project sends names (`filesNamed`), which a device that holds them
 * sends to the project's own place on the server once it is there (`projectFiles.ts`).
 */
export async function fileKeysHere(project: Project, documentIds: readonly string[], storage: SeedStorage, now = Date.now(), inTrash?: InTrash): Promise<string[]> {
  return filesNamed(project, await heldHere(project, documentIds, storage, now, inTrash)).map((file) => file.key)
}

/** Everything of the project this machine holds, as the server takes it. */
export async function buildSeedFor(project: Project, documentIds: readonly string[], storage: SeedStorage, options: SeedOptions): Promise<ProjectSeedBody> {
  const { sharer, inTrash, asProjectId } = options
  // The default project goes under the id it takes on the account, and so do its documents.
  const homed = (document: StudioDocument): StudioDocument => (asProjectId === undefined ? document : { ...document, projectId: asProjectId })
  const authored = (document: StudioDocument) => homed(sharer ? fillCommentAuthors(document, sharer) : document)
  const { documents, trashed, versions, fromTrash } = await heldHere(project, documentIds, storage, options.now ?? Date.now(), inTrash)
  const takes: Record<string, DocTakes> = {}
  const cuts: Record<string, readonly Cut[]> = {}
  for (const document of documents) {
    const record = fromTrash.get(document.id)
    takes[document.id] = record ? record.takes : storage.takes.readTakes(document.id)
    cuts[document.id] = cutsOffThePage(document, record ? record.cuts : storage.cuts.listCuts(document.id))
  }
  for (const record of trashed) {
    takes[record.document.id] = record.takes
    cuts[record.document.id] = record.cuts
  }
  return buildProjectSeed(
    {
      project: asProjectId === undefined ? project : { ...project, id: asProjectId },
      documents: documents.map(authored),
      deletedDocuments: trashed.map((record) => ({ document: authored(record.document), deletedAt: record.deletedAt })),
      versions,
      takes,
      cuts,
      savedLines: storage.savedLines.readSavedLines(),
      ...(inTrash ? { trashedAt: inTrash.deletedAt } : {}),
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
  options: CreateOptions,
): Promise<CreateAnswer> {
  const held = await heldHere(project, documentIds, storage, options.now ?? Date.now(), options.inTrash)
  let fileBytes = 0
  for (const file of filesNamed(project, held)) {
    if (!(await storage.materialFiles.has(file.key))) continue
    if (file.size > LIMITS_ON_USE.fileBytes) return { ok: false, reason: 'too-large', message: `This file is over the ${LIMITS_ON_USE.fileMegabytes} MB limit.` }
    fileBytes += file.size
  }
  const seed = await buildSeedFor(project, documentIds, storage, options)
  return createSharedProject({ ...seed, ...(fileBytes > 0 ? { fileBytes } : {}), createKey: options.createKey })
}
