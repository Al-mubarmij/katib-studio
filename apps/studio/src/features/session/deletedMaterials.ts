/**
 * WHAT WAS DELETED FOR GOOD LEAVES THIS DEVICE (C9-4; ADR 0259 point 2). A project's record says
 * which materials were deleted (`Project.deletedMaterials`); this takes them out of every store
 * the studio keeps here: the project's saved pages, their versions, the Cuts, the Trash, the crash
 * backups, the files' bytes, and the dated backups in the writer's folder. What a page held in
 * memory loses is `cleanPages.tsx`'s.
 *
 * THE RECORD FIRST, SO A CRASH LEAVES IT WHOLE OR GONE. The project is saved with the deletion
 * written on it, and what is written there is final: every later step can be done twice, and is.
 * The project's id is noted (`DELETING`) until they are all over, and the studio finishes a noted
 * one before it next reads the library (`finishDeleting`). A project that has deleted something is
 * also gone over each time it opens, for a copy another tab wrote back in between.
 *
 * THE DEVICE REMEMBERS THE IDS (`DELETED`), of its own projects and of the account's, so a `.ktb`
 * downloaded before does not bring them back when it is added here (`ktbArchive.ts`).
 *
 * Every function takes the storage door it works on. Fetched with a deletion, or with a project
 * that has one, never at the studio's start.
 */
import { materialFilesOf, projectIdOf, type Project } from '@katib/core'
import { goneMaterials, withoutMaterials, type DeletedMaterial, type GoneMaterials } from '@katib/core/deleteForGood'
import { deletedOnThisDevice, DELETED_ON_THIS_DEVICE } from '@/shared/deletedOnThisDevice'
import type { BackupDirectoryHandle } from '@/shared/persistence/backupFolderStore'
import type { StudioStorage } from '@/shared/persistence/studioStorage'

/** The projects whose deletion is not over yet (`viewState`): StudioProvider asks for it by name. */
const DELETING = 'katib.deletingMaterials'

type Door = Omit<StudioStorage, 'live' | 'changes'>

const readIds = (storage: Pick<StudioStorage, 'viewState'>): string[] => (storage.viewState.get(DELETING) ?? '').split(' ').filter(Boolean)

function note(storage: Pick<StudioStorage, 'viewState'>, projectId: string, deleting: boolean): void {
  const others = readIds(storage).filter((id) => id !== projectId)
  storage.viewState.set(DELETING, (deleting ? [...others, projectId] : others).join(' '))
}

/** Adds what a project deleted to what this device never takes back. */
export function rememberDeleted(storage: Pick<StudioStorage, 'viewState'>, deleted: readonly DeletedMaterial[]): void {
  const known = deletedOnThisDevice(storage.viewState)
  const { ids, files } = goneMaterials(deleted)
  if ([...ids].every((id) => known.ids.has(id)) && [...files].every((key) => known.files.has(key))) return
  storage.viewState.set(DELETED_ON_THIS_DEVICE, JSON.stringify({ ids: [...new Set([...known.ids, ...ids])], files: [...new Set([...known.files, ...files])] }))
}

/** Every store of this device without what the project deleted. Changes nothing where nothing is held. */
export async function takeOutOfStores(storage: Door, projectId: string, deleted: readonly DeletedMaterial[]): Promise<void> {
  rememberDeleted(storage, deleted)
  const gone = goneMaterials(deleted)
  const documentIds = new Set<string>()
  for (const summary of await storage.documents.list()) {
    if (projectIdOf(summary) !== projectId) continue
    documentIds.add(summary.id)
    const document = await storage.documents.get(summary.id)
    const next = withoutMaterials(document, gone)
    // The same time as before: the writer wrote nothing, so no other tab is told it did.
    if (next && next !== document) await storage.documents.save(next)
  }
  storage.trash.rewriteTrash((record) => {
    if (projectIdOf(record.document) !== projectId) return record
    documentIds.add(record.id)
    return withoutMaterials(record, gone)
  })
  const versions = storage.versions.readVersionsState()
  const versionsLeft = Object.fromEntries(
    Object.entries(versions).map(([id, list]) => {
      const ofProject = list.some(({ snapshot }) => projectIdOf(snapshot) === projectId)
      if (ofProject) documentIds.add(id)
      return [id, ofProject ? withoutMaterials(list, gone) : list]
    }),
  )
  if (Object.keys(versions).some((id) => versionsLeft[id] !== versions[id])) storage.versions.writeVersionsStateVerified(versionsLeft)
  // A Cut names no project, and holds links alone, whose material's id is no other project's.
  const cuts = storage.cuts.readCutsState()
  const cutsLeft = withoutMaterials(cuts, gone)
  if (cutsLeft !== cuts) storage.cuts.writeCutsStateVerified(cutsLeft)
  for (const id of documentIds) {
    const backup = storage.crashBackup.readBackup(id)
    const next = withoutMaterials(backup, gone)
    if (next && next !== backup) storage.crashBackup.writeBackup(next.doc, next.backedUpAt)
  }
  await takeOutFiles(storage, gone)
}

/** The bytes of its files, unless another project on this device still names them. */
async function takeOutFiles(storage: Door, gone: GoneMaterials): Promise<void> {
  const kept: string[] = []
  for (const key of gone.files) if (await storage.materialFiles.has(key)) kept.push(key)
  if (kept.length === 0) return
  const documents = await Promise.all((await storage.documents.list()).map(({ id }) => storage.documents.get(id)))
  const projects = [...(await storage.projects.list()), ...storage.projectTrash.listProjectTrash().map(({ project }) => project)]
  const pages = [
    ...projects.map(({ sharedMaterials }) => ({ materials: sharedMaterials })),
    ...documents.flatMap((document) => document ?? []),
    ...storage.versions.listAllVersions().map(({ snapshot }) => snapshot),
    ...storage.trash.listTrash().flatMap((record) => [record.document, ...record.versions.map(({ snapshot }) => snapshot)]),
  ]
  const named = new Set(materialFilesOf(pages).map(({ key }) => key))
  // This device's copies of the account's projects: a file one of them could not send there for
  // want of room is nowhere else.
  const person = await storage.sharedCopies.lastPerson().catch(() => null)
  for (const { snapshot } of person ? await storage.sharedCopies.list(person.id).catch(() => []) : []) {
    const { materials, sharedMaterials, versions } = snapshot?.records.collections ?? {}
    const text = JSON.stringify([materials, sharedMaterials, versions])
    for (const key of kept) if (text.includes(key)) named.add(key)
  }
  for (const key of kept) if (!named.has(key)) await storage.materialFiles.delete(key)
}

/**
 * Deletes materials of a project of the writer's own for good: `project` is its record with the
 * deletion on it (`deletedMaterials`). Once this has saved it, it is deleted, whatever happens
 * next: the project's open page goes over the stores (`cleanPages.tsx`), or the next start does.
 */
export async function deleteOnThisDevice(storage: Pick<StudioStorage, 'viewState' | 'projects'>, project: Project): Promise<void> {
  note(storage, project.id, true)
  await storage.projects.save(project)
}

/** The stores gone over, and the rest of a deletion that is not over: the dated backups in the
 *  writer's folder. */
export async function goOver(storage: StudioStorage, project: Pick<Project, 'id' | 'deletedMaterials'>): Promise<void> {
  const deleted = project.deletedMaterials ?? []
  if (deleted.length > 0) {
    await takeOutOfStores(storage, project.id, deleted)
    if (!readIds(storage).includes(project.id)) return
    const { backupFolder } = storage
    const saved = await backupFolder.loadBackupHandle().catch(() => null)
    const folder = saved && (saved.handle as unknown as BackupDirectoryHandle)
    if (folder && (await backupFolder.queryBackupPermission(folder)) === 'granted') {
      const { rewriteProjectBackups } = await import('@/shared/persistence/ktbArchive')
      await rewriteProjectBackups(folder, project)
    }
  }
  note(storage, project.id, false)
}

/** Every deletion a crash or a closed tab left in the middle, before the library is read. */
export async function finishDeleting(storage: StudioStorage): Promise<void> {
  const waiting = readIds(storage)
  const projects = await storage.projects.list()
  for (const id of waiting) {
    const project = projects.find((one) => one.id === id)
    if (project) await goOver(storage, project)
    else note(storage, id, false)
  }
}
