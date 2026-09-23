/**
 * A project to the server and back.
 *
 * Moving a project to the server the first time it is shared (S-5; ADR 0236 §1 point 2): the
 * body of `POST /api/projects` built from the project on this machine, read through the
 * storage door (T1-8), each document's manuscript made with the canvas's own `docToProse`
 * (the canvas schema, `@katib/core/canvasSchema`) and everything else put in S-3's collections
 * by `@katib/core/sharedProject`'s `buildProjectSeed`, which is where the rule for each record
 * lives. The server answers with the project's id there; the caller keeps it on the local
 * project (`linkProjectToServer`).
 *
 * The document is built with no scene markers: a marker is display, drawn from the pack when a
 * page is shown, and never part of the stored text.
 *
 * Back (S-8; ADR 0236 §1 point 9): when the owner stops sharing a project or deletes it, the
 * server's copy is kept on their machine first, as an ordinary project of theirs
 * (`keepProjectHere`), from what the studio read off the server (`live.content`, `read.ts`'s
 * inverse of the seed): every document, its takes, cuts and versions, the saved lines, and
 * last the project without its `sharedId`, each read back to check it landed. Nothing on the
 * server is deleted until this answers `true`. When a member leaves, the copy this machine
 * holds of the project, if it holds one (the machine it was first shared from), goes
 * (`forgetLocalCopy`).
 *
 * The history comes back too (`serverHistory`, then `versionsToKeep`): of each document,
 * every named version (a restore's "Restored from …" and "Offline changes, …" among them), then
 * the most recent of the others, newest first, up to the cap the versions store keeps for
 * a document (`MAX_VERSIONS_PER_DOC`); each keeps its time and its name. Older versions go
 * with the server. A version that cannot be read back fails the whole copy, and nothing is
 * deleted.
 *
 * Loaded on demand, the first time a writer shares a project (`ShareWindow.tsx`) or leaves,
 * stops sharing or deletes one (`useSharedProjectActions.ts`).
 */
import type { DocumentVersion, Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, type HistoryVersion, type ProjectSeedBody } from '@katib/core/sharedProject'
import type { SharedProjectCopy, StudioStorage } from '@/shared/persistence/studioStorage'
import { MAX_VERSIONS_PER_DOC } from '@/shared/persistence/versionsStore'
import { createSharedProject, fetchVersion, fetchVersions, type Outcome } from '@/features/sharing/sharingClient'
import { docToProse } from '@/pages/editor/canvas/sync'

/** Everything of the project this machine holds, as the server takes it. */
export async function buildSeedFor(
  project: Project,
  documentIds: readonly string[],
  storage: Pick<StudioStorage, 'documents' | 'takes' | 'cuts' | 'savedLines'>,
): Promise<ProjectSeedBody> {
  const documents: StudioDocument[] = []
  for (const id of documentIds) {
    const document = await storage.documents.get(id)
    if (document) documents.push(document)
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
): Promise<Outcome<string>> {
  return createSharedProject(await buildSeedFor(project, documentIds, storage))
}

/** A version with a name of its own: `isMilestone`'s rule (`versionHistoryModel.ts`), a plain
 *  version's label being its time. */
const isNamed = (version: DocumentVersion) => version.label !== version.createdAt

const newestFirst = (a: DocumentVersion, b: DocumentVersion) => b.createdAt.localeCompare(a.createdAt)

/** Of a document's versions, the ones kept on this machine: every named one, then the newest
 *  others up to the store's cap, all newest first, as the store keeps them. */
export function versionsToKeep(versions: readonly DocumentVersion[]): DocumentVersion[] {
  const named = versions.filter(isNamed)
  const others = versions.filter((version) => !isNamed(version)).sort(newestFirst)
  return [...named, ...others.slice(0, Math.max(0, MAX_VERSIONS_PER_DOC - named.length))].sort(newestFirst)
}

/**
 * The server's history of each document (S-7's versions), as versions this machine keeps:
 * every named one and the newest others, as many as `versionsToKeep` could keep. `null` when
 * any list or version could not be read.
 */
export async function serverHistory(sharedId: string, documentIds: readonly string[]): Promise<Record<string, DocumentVersion[]> | null> {
  // Read by the shared project's own codec, loaded on demand: a static import would fold the
  // two chunks' common code into one (`sharedProjectsBudget.test.ts` pins their shapes).
  const { versionOfHistory } = await import('./sharedManuscript')
  const out: Record<string, DocumentVersion[]> = {}
  for (const documentId of documentIds) {
    let page = await fetchVersions(sharedId, documentId)
    if (!page) return null
    const named = page.named ?? []
    const others: HistoryVersion[] = []
    while (page) {
      others.push(...page.versions.filter((version) => version.name === null))
      if (others.length >= MAX_VERSIONS_PER_DOC || page.next === null) break
      page = await fetchVersions(sharedId, documentId, page.next)
      if (!page) return null
    }
    const read = await Promise.all(
      [...named, ...others.slice(0, Math.max(0, MAX_VERSIONS_PER_DOC - named.length))].map(async (version) => {
        const content = await fetchVersion(sharedId, documentId, version.id)
        return content ? versionOfHistory(documentId, content) : null
      }),
    )
    if (read.some((version) => version === null)) return null
    out[documentId] = read as DocumentVersion[]
  }
  return out
}

/** A shared project's copy, written to this machine as an ordinary project, with its history
 *  (`history`: the server's, by document); `false` when any of it could not be written or
 *  read back, and the project was left as it was. */
export async function keepProjectHere(
  copy: SharedProjectCopy,
  history: Readonly<Record<string, readonly DocumentVersion[]>>,
  storage: Pick<StudioStorage, 'documents' | 'projects' | 'takes' | 'cuts' | 'savedLines' | 'versions'>,
): Promise<boolean> {
  const { project, documents } = copy
  try {
    for (const document of documents) await storage.documents.save({ ...document, projectId: project.id })
    for (const document of documents) {
      storage.takes.writeTakesVerified(document.id, copy.takes[document.id] ?? { anchors: [], takes: [] })
      storage.cuts.replaceCutsVerified(document.id, copy.cuts[document.id] ?? [])
      // The project's own versions and the server's history, then any this machine kept of
      // the document before it was shared, as many as the store keeps.
      const pool: DocumentVersion[] = [...(copy.versions[document.id] ?? []), ...(history[document.id] ?? [])]
      for (const version of storage.versions.listVersions(document.id)) if (!pool.some((own) => own.id === version.id)) pool.push(version)
      storage.versions.replaceVersionsVerified(document.id, versionsToKeep(pool))
    }
    const here = new Set(documents.map((document) => document.id))
    storage.savedLines.writeSavedLinesVerified([
      ...storage.savedLines.readSavedLines().filter((line) => !here.has(line.docId)),
      ...copy.savedLines.filter((line) => here.has(line.docId)),
    ])
    // Last, the project itself, without the link: from here on it is the writer's own.
    const { sharedId: _link, ...own } = project
    await storage.projects.save(own)
    for (const document of documents) if (!(await storage.documents.get(document.id))) return false
    return (await storage.projects.list()).some((candidate) => candidate.id === project.id && candidate.sharedId === undefined)
  } catch {
    return false
  }
}

/** The copy this machine holds of a shared project the person left, if any: the project
 *  linked to it, its documents, and their takes, cuts and versions. */
export async function forgetLocalCopy(
  storage: Pick<StudioStorage, 'documents' | 'projects' | 'takes' | 'cuts' | 'versions'>,
  sharedId: string,
): Promise<void> {
  const linked: Project[] = (await storage.projects.list()).filter((project) => project.sharedId === sharedId)
  if (linked.length === 0) return
  const ids = new Set(linked.map((project) => project.id))
  for (const summary of await storage.documents.list()) {
    if (summary.projectId === undefined || !ids.has(summary.projectId)) continue
    await storage.documents.delete(summary.id)
    storage.takes.clearTakes(summary.id)
    storage.cuts.clearCuts(summary.id)
    storage.versions.clearVersions(summary.id)
  }
  for (const project of linked) await storage.projects.delete(project.id)
}
