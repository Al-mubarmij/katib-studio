/**
 * A door per project (S-6a; ADR 0236 §4, "Each device's copy"): the one place the studio
 * routes by id between the writer's own door (T1-8's `StudioStorage`, which it wraps) and the
 * door of a project open through the studio's server (`sharedProjectsEngine.ts`). A shared
 * project's documents, its project record, its takes, cuts and saved lines, and from S-6b its
 * documents' versions go to the shared door; everything that belongs to the writer
 * (preferences, view state, the Trash, the backup folder, the crash backup, the import
 * journal, the browser's persistence) stays on their own. `StudioProvider` reads this door as it read the writer's, and the
 * library, the Trash and `projectsStore` see a shared project as they see any project. This
 * device's copy of each shared project (`sharedCopies`, S-12) is the writer's door's own store,
 * read and written by the shared door and the library.
 *
 * Until a shared project is first opened, every call is the writer's own door's, unchanged:
 * the shared door is loaded on demand (`load`), ADR 0188's idiom, so nothing of it reaches a
 * writer who never opens one. Building this door calls nothing on the writer's.
 */
import { wholeOf } from '@katib/core'
import type { LiveChange, StudioStorage } from '@/shared/persistence/studioStorage'
import type { SharedProjectsDoor } from './sharedProjectsEngine'

/** Builds the shared projects' door over the writer's, telling `emit` what arrives. */
export type LoadSharedProjectsDoor = (own: StudioStorage, emit: (change: LiveChange) => void) => Promise<SharedProjectsDoor>

export function withSharedProjects(own: StudioStorage, load: LoadSharedProjectsDoor): StudioStorage {
  let shared: SharedProjectsDoor | null = null
  let loading: Promise<SharedProjectsDoor> | null = null
  const listeners = new Set<(change: LiveChange) => void>()
  const emit = (change: LiveChange): void => {
    for (const listener of [...listeners]) listener(change)
  }
  /** The door that answers now: the shared projects' once one has been opened. */
  const door = (): Pick<StudioStorage, 'documents' | 'projects' | 'takes' | 'cuts' | 'savedLines' | 'versions'> => shared ?? own
  /** A store of the writer's, each of whose acts goes to the door that answers when it is asked. */
  const routed = <Name extends 'takes' | 'cuts' | 'savedLines' | 'versions'>(name: Name): StudioStorage[Name] =>
    Object.fromEntries(Object.keys(own[name]).map((act) => [act, (...asked: unknown[]) => (door()[name] as unknown as Record<string, (...asked: unknown[]) => unknown>)[act]!(...asked)])) as unknown as StudioStorage[Name]
  /** The shared door, loaded the first time something needs it; `null` when it could not be. */
  const loaded = async (): Promise<SharedProjectsDoor | null> => {
    try {
      shared ??= await (loading ??= load(own, emit))
      return shared
    } catch {
      loading = null
      return null
    }
  }

  return {
    // Everything else is this device's own, whoever's project it is: the Trash, the backup, the preferences, the
    // sound of a read (ADR 0257 VD-9), and the bytes of a material's kept file, which in a shared project also
    // go to the server under the same key (ADR 0244, MB-3). Its stores tell their own changes; a shared
    // project's are `live.subscribe`, since nothing of it is in them.
    ...own,
    documents: {
      list: () => door().documents.list(),
      get: (id) => door().documents.get(id),
      whole: () => wholeOf(door().documents),
      save: (doc) => door().documents.save(doc),
      delete: (id) => door().documents.delete(id),
    },
    projects: {
      list: () => door().projects.list(),
      save: (project) => door().projects.save(project),
      delete: (id) => door().projects.delete(id),
    },
    takes: routed('takes'),
    cuts: routed('cuts'),
    savedLines: routed('savedLines'),
    versions: routed('versions'),
    live: {
      saveState: (documentId) => shared?.live.saveState(documentId) ?? null,
      sharedIdOf: (documentId) => shared?.live.sharedIdOf(documentId) ?? null,
      saveDetail: (documentId) => shared?.live.saveDetail(documentId) ?? null,
      hasUnsent: () => shared?.live.hasUnsent() ?? false,
      sendNow: () => shared?.live.sendNow() ?? Promise.resolve(),
      write: (document, options) => shared?.live.write(document, options) ?? false,
      moveSection: (documentId, sectionId, before) => shared?.live.moveSection(documentId, sectionId, before) ?? false,
      manuscript: (documentId) => shared?.live.manuscript(documentId) ?? null,
      read: (documentId) => shared?.live.read(documentId) ?? null,
      readProject: (projectId) => shared?.live.readProject(projectId) ?? null,
      subscribe: (listener) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
      async open(sharedId, userId, name) {
        const engine = await loaded()
        return engine ? engine.live.open(sharedId, userId, name) : { ok: false, reason: 'failed' }
      },
      withoutAccount: (documentId) => shared?.live.withoutAccount(documentId) ?? false,
      keepOnly: (sharedId) => shared?.live.keepOnly(sharedId),
      role: (documentId) => shared?.live.role(documentId) ?? null,
      pagesLimit: (documentId) => shared?.live.pagesLimit(documentId) ?? null,
      // In the writer's own project, the person signed in here (the writer's door keeps them).
      me: (documentId) => shared?.live.me(documentId) ?? own.live.me(documentId),
      people: (documentId) => shared?.live.people(documentId) ?? [],
      goTo: (personId) => shared?.live.goTo(personId) ?? null,
      content: (sharedId) => shared?.live.content(sharedId) ?? null,
      release: (sharedId) => shared?.live.release(sharedId),
      // The shared door knows what the project left on this device (its takes, its cuts, a
      // recorded read), so it is loaded for it as for signing out.
      async forget(sharedId, userId, keep) {
        const engine = await loaded()
        if (engine) await engine.live.forget(sharedId, userId, keep)
        else await own.sharedCopies.remove(userId, sharedId).catch(() => {})
      },
      // Signing out (ACCT-4): the shared door knows what each project left on this device, so it
      // is loaded for it even when no project was opened in this tab.
      async leaveDevice(userId) {
        const engine = await loaded()
        if (engine) await engine.live.leaveDevice(userId)
        else await own.sharedCopies.removeAll(userId).catch(() => {})
      },
      // A list whose every project this device already keeps as it is asks nothing of the
      // server: the engine loads only for a project to fetch.
      keepEvery(userId, name, listings, listedAt) {
        void (async () => {
          if (shared) {
            shared.live.keepEvery(userId, name, listings, listedAt)
            return
          }
          const copies = new Map((await own.sharedCopies.list(userId).catch(() => [])).map((copy) => [copy.sharedId, copy]))
          const behind = listings.some((listing) => {
            const copy = copies.get(listing.id)
            return listing.trashedAt === null && (copy?.snapshot == null || (copy.keptAt ?? -1) < listing.updatedAt)
          })
          if (!behind) return
          const engine = await loaded()
          engine?.live.keepEvery(userId, name, listings, listedAt)
        })()
      },
      // A person with no copy on this device has nothing to search: the engine stays unloaded.
      async copiedDocuments(userId) {
        const copies = await own.sharedCopies.list(userId).catch(() => [])
        if (!copies.some((copy) => copy.snapshot !== null)) return []
        const engine = await loaded()
        return engine ? engine.live.copiedDocuments(userId) : []
      },
      async adopt(project, userId, name) {
        const engine = await loaded()
        return engine ? engine.live.adopt(project, userId, name) : false
      },
      // A move to the account opens the project through the server, so the shared door loads.
      async moveToAccount(projectId, person) {
        const engine = await loaded()
        return engine ? engine.live.moveToAccount(projectId, person) : { ok: false, reason: 'unreachable', message: 'The project could not be shared. Try again.' }
      },
      handOver: (sharedId) => shared?.live.handOver(sharedId),
      deletedDocuments: (projectId) => shared?.live.deletedDocuments(projectId) ?? null,
      restoreDocument: (documentId) => shared?.live.restoreDocument(documentId) ?? false,
    },
  }
}
