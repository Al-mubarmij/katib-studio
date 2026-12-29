/**
 * studioStorage — ONE door to every store the studio touches (T1-8, ADR 0235 §4/§5).
 *
 * WHY: the owner ruled that a co-writing guest opens the writer's whole project in the
 * SAME studio, with a browser that keeps nothing when the session ends. Getting there
 * means every place the studio reads or writes `localStorage`/`indexedDB`/
 * `navigator.storage`/the File System Access API has to sit behind one seam that a
 * later unit (T1-10) can swap for an in-memory one. This file is that seam, extending
 * the port this codebase already ships for documents and projects
 * (`DocumentRepository`/`ProjectRepository`, `packages/core/src/persistence.ts`,
 * ADR 0011 — "storage is behind a port") to every OTHER store: takes, cuts, versions,
 * saved lines, trash, project trash, the crash backup, the `.ktb` import journal, the
 * automatic backup folder, the `navigator.storage` persistence calls, the writer's own
 * preferences, and the writer's own view state (phone-wall language, craft-drawer tab,
 * saved editor layout and panel sizes).
 *
 * `StudioStorage` changes NOTHING about what is stored, when, or under what key — every
 * member's methods are the store module's own exported functions, unchanged, reached
 * through `storage.<member>.<fn>(...)` instead of a top-level import. A synchronous
 * function stays synchronous; an async one stays async (`docs/studio/reference/
 * co-writing-whole-project-grounding-2026-09-23.md` part 1 §3 lists every one).
 *
 * A PROJECT ON THE SERVER (S-6a, ADR 0236 §4 "Each device's copy") gets a door of its own:
 * `features/sharing/sharedProjects.ts` wraps the writer's door and routes, by id, a shared
 * project's documents, its project record, and its takes, cuts and saved lines to that
 * project's `SharedProjectClient`, leaving everything that belongs to the writer here. The
 * `live` member below is what such a project needs beyond the stores; the writer's own door
 * holds no shared project, so every answer it gives is "not one of those" (`noSharedProjects`).
 * Since S-12 a shared project is never one of the writer's own projects: this device keeps its
 * one copy of it in `sharedCopies` (`sharedCopiesStore.ts`), apart from the writer's library.
 *
 * TWO DOORS:
 *  - `createBrowserStorage()` wires today's real modules — IndexedDB-or-localStorage,
 *    unchanged. This is the writer's door, and main.tsx wraps it in the shared projects'.
 *  - `createMemoryStorage()` is the same interface over in-memory state. It never
 *    touches `localStorage`, `sessionStorage`, `indexedDB`, `navigator.storage` or the
 *    File System Access API. Nothing calls it in production yet — T1-10 boots the
 *    guest's studio on it.
 *
 * Pure helpers that do no I/O (`makeCut`, `previewOf`, `lostTakesMessage`,
 * `suggestedKtbFileName`, `remapImportedDocument`, the versions store's cap
 * `MAX_VERSIONS_PER_DOC`, the three readings of a failed read's error `isNewerDatabase`,
 * `isBlockedByAnotherTab` and `isStorageRefused`, and the library's row
 * for a record already read, `readableSummary` with its order `newestFirst`) are
 * NOT members here — they stay directly importable from their own store module
 * everywhere, exactly as today (`storageDoor.test.ts` keeps this list, as data).
 */
import { createContext, useContext, useSyncExternalStore } from 'react'
import type { EditorState, Plugin, Transaction } from 'prosemirror-state'
import type { ProjectRole } from '@katib/core/sharedProject/roles'
import type { AnonymousAnimal } from '@katib/core/sharedProject/frames'
import {
  statusOf,
  documentWordCount,
  type CommentAuthor,
  type DocTakes,
  type DocumentRepository,
  type DocumentVersion,
  type KtbBundle,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type SavedLine,
  type StudioDocument,
} from '@katib/core'
import type { ProjectType } from '@katib/packs'
import { createRepository } from './index'
import { createBrowserSharedCopies, createMemorySharedCopies, type DevicePerson, type SharedCopies, type SharedCopyListing } from './sharedCopiesStore'
import { storeChanges, type LocalStore, type StoreChanges } from './storeChanges'
export type { StoreChange, StoreChangeListener } from './storeChanges'
export { oneAtATime } from './storeChanges'
import type { MaterialFileStore } from './materialFilesStore'
import type { RecordingStore } from './recordingsStore'
import { shownName } from '../shownName'
export type { DevicePerson, SharedCopies, SharedCopy, SharedCopyChange, SharedCopyListing } from './sharedCopiesStore'
import { newestFirst, summarise } from './librarySummaries'
import { createProjectRepository } from './projectsStore'
import { type Cut } from './cutsStore'
import {
  appendCutVerified,
  appendCut,
  clearCuts,
  listCuts,
  readCutsState,
  removeCut,
  removeCutVerified,
  replaceCutsVerified,
  replaceCutsVerifiedAtomic,
  writeCutsStateVerified,
} from './cutsStore'
import { readTakes, writeTakes, clearTakes, readTakesState, writeTakesStateVerified, writeTakesVerified } from './takesStore'
import {
  appendVersion,
  clearVersions,
  getVersion,
  listAllVersions,
  listVersions,
  readVersionsState,
  replaceVersionsVerified,
  updateVersionLabel,
  updateVersionNote,
  writeVersionsStateVerified,
} from './versionsStore'
import { readSavedLines, writeSavedLines, writeSavedLinesVerified } from './savedLinesStore'
import {
  eraseTrashPermanently,
  listTrash,
  moveToTrash,
  recoverTrash,
  restoreFromTrash,
  rewriteTrash,
  trashSummaries,
  type TrashRecord,
  type TrashSummary,
} from './trashStore'
import {
  eraseProjectPermanently,
  listProjectTrash,
  moveProjectToTrash,
  projectTrashSummaries,
  recoverProjectTrash,
  restoreProjectFromTrash,
  trashedProjectIds,
  type ProjectTrashRecord,
  type ProjectTrashSummary,
} from './projectTrashStore'
import { clearBackup, readBackup, writeBackup, type Backup } from './crashBackup'
import {
  clearImportJournal,
  hasPendingKtbImport,
  readImportJournal,
  writeImportJournal,
  type ImportJournal,
} from './ktbImportJournal'
import {
  clearBackupHandle,
  getLastBackupRecord,
  hasDirectoryPickerSupport,
  loadBackupHandle,
  pickBackupDirectory,
  queryBackupPermission,
  recordBackupFailure,
  recordBackupSuccess,
  requestBackupPermission,
  storeBackupHandle,
  writeAndRotateBackup,
  type BackupDirectoryHandle,
  type BackupOrigin,
  type FileSystemPermissionStateValue,
  type LastBackupRecord,
} from './backupFolderStore'
import { type StoredBackupHandle } from './db'
import {
  checkPersisted,
  persistWithoutPrompting,
  requestPersist,
  requestPersistOnce,
  readStorageEstimate,
  type StoragePersisted,
  type StorageEstimateResult,
} from './storagePersistence'
import {
  DEFAULT_PREFERENCES,
  EDITOR_WIDTH_KEY,
  parsePreferences,
  PREFERENCES_KEY,
  type StudioPreferences,
} from './preferencesRecord'

/* ---------------------------------------------------------------------------------- */
/* The door's shape                                                                   */
/* ---------------------------------------------------------------------------------- */

/**
 * A generic, synchronous key-value accessor — the shape every writer's-own,
 * best-effort `localStorage` read/write already had before this unit (the phone-wall
 * language, the craft drawer's own view, the saved editor layout, the four docked-panel
 * sizes). One member, because none of these keys are read or written from more than
 * one file, and a fifth would need no new shape.
 */
export interface KeyValueStore {
  get: (key: string) => string | null
  set: (key: string, value: string) => void
}

/** Which documents have a recording, asked beside every section's facts, and the store itself,
 *  fetched when there is one to keep, play or take away. */
export interface Recordings {
  has: (documentId: string) => boolean
  /** `visit`: the one held in this tab's memory, for a person who came by a link with no account,
   *  whose visit keeps nothing on the device (S-13). */
  open: (visit?: boolean) => Promise<RecordingStore>
}

/** Whether a shared project's changes have reached the server (ADR 0236 §1 point 5). */
export type LiveSaveState = 'saving' | 'saved' | 'offline'

/**
 * A document deleted from its project, as File ▸ Show deleted documents lists it (S-12; S-12b
 * adds when it went and what it holds, `restoring-a-deleted-page-inside-a-shared-item.md` row
 * 7: "Opening it shows its contents").
 */
export interface DeletedDocument {
  id: string
  title: string
  /** ISO time it was deleted; empty for one deleted before the time was kept. */
  deletedAt: string
  /** Its contents as they were, to read; restoring it is the way to change them. */
  document: StudioDocument
}

/** For somebody with some of a project's pages (`refusals.ts`): why a command, or with none named anything
 *  of the project's own, is not theirs, or null (of a material: that one); and its type as they have it. */
export interface PagesLimit {
  (command?: string, materialId?: string): string | null
  type(whole: ProjectType, project: Project | null, documents: readonly DocumentSummary[]): ProjectType
}
/** A change the server would not take, of the kinds a person can cause (S-6b): their role
 *  does not allow it, it changes a comment someone else wrote (a commenter's), the section it
 *  moves is gone, it is too large to keep, or it would take a document out of its shared
 *  project (`stays-in-project`, the door's own rule). */
export type LiveRefusal = 'not-allowed' | 'others-comment' | 'gone' | 'too-large' | 'stays-in-project' | 'storage-full'

/** The provider's `Notice`, in the fields `offlineNotice.ts` fills. */
export interface OfflineNotice {
  kind: 'info' | 'error'
  text: string
  sticky?: boolean
  action?: { label: string; run: () => void }
}

/** What Review opens once offline work has met somebody else's (S-12, C9-1). */
export interface OfflineReview {
  readonly documentId: string
  /** The page as the returning person had it, kept in the project's records, if it was. */
  readonly versionId: string | null
  /** The page as it stood before their changes, kept by the server when they took out words
   *  somebody else had written since: a version of its history. */
  readonly before: { readonly id: number; readonly at: number; readonly name: string } | null
}

/**
 * Something that changed in a shared project and not by this studio's own hand: someone
 * else's change, the server's answer, or the connection. The provider re-reads what each one
 * touches through the door (S-6a), and says what a person needs told: the work made with the
 * connection down, all sent now (`synced`, S-12), with the version it was kept as when some of
 * it met someone else's (`conflicts`, `review`); and a change that was refused (S-6b).
 */
export type LiveChange =
  | { kind: 'document'; documentId: string }
  | { kind: 'documents' }
  | { kind: 'projects' }
  | { kind: 'takes'; documentId: string }
  | { kind: 'cuts'; documentId: string }
  | { kind: 'savedLines' }
  | { kind: 'saveState' }
  | { kind: 'versions'; documentId: string }
  | { kind: 'people' }
  | { kind: 'role' }
  /** How many requests for access wait, told to whoever may answer them (S-16): the dot on Share. */
  | { kind: 'requests'; sharedId: string; waiting: number }
  /** Offline work is on the server: this person's, or somebody else's whose changes took out
   *  words this person had written since (C9-1). `notice` says it, with Review where there is
   *  something to review: its words come with the shared projects' own code (`offlineNotice.ts`).
   *  The same carries what else that code has to tell (C9-12). */
  | { kind: 'synced'; conflicts: boolean; review: OfflineReview | null; notice: (review: (() => void) | null) => OfflineNotice }
  /** `text`: what is said of it, if anything (`refusals.ts`). `documentId`: a new document the server did not add, gone from the project again (G-2). */
  | { kind: 'refused'; reason: LiveRefusal; text: string | null; documentId?: string }
  /** The server ended this person's access (S-8): they were removed, or the owner deleted it
   *  forever. The project is closed here and this device's copy of it is gone (S-12: removal
   *  only ends access); the provider shows "You need access" (`access-ended.md`). `opening`: their last day passed
   *  while the studio was closed, and it is being opened now (C9-12). */
  | { kind: 'ended'; sharedId: string; projectId: string; title: string; opening?: true }
  /** A project reached the person's list on the server from here (ACCT-2): the library reads
   *  the list again. */
  | { kind: 'listed' }

/**
 * Everything of a shared project, read off the server's copy this studio holds (S-8): what
 * Delete keeps on the owner's machine, as an ordinary project of theirs, before the server
 * lets the project go. `project` carries no `sharedId`.
 */
export interface SharedProjectCopy {
  readonly project: Project
  /** In the project's own order. */
  readonly documents: readonly StudioDocument[]
  readonly takes: Readonly<Record<string, DocTakes>>
  readonly cuts: Readonly<Record<string, readonly Cut[]>>
  readonly savedLines: readonly SavedLine[]
  /** The project's own versions of each document (offline changes, named drafts). */
  readonly versions: Readonly<Record<string, readonly DocumentVersion[]>>
}

/** Someone else in a shared project, as the faces show them (S-6b): one per person. */
export interface LivePerson {
  /** Their studio's client id: where `goTo` takes this studio. */
  readonly id: string
  readonly userId: string
  readonly name: string
  /** Their caret's colour, one of the studio's five (`features/sharing/sharing.css`). */
  readonly color: number
  /** The document they are in, or `null` for none. */
  readonly documentId: string | null
  /** The animal they show as, in by the link alone (S-13), or `null` for someone invited by name. */
  readonly animal: AnonymousAnimal | null
  /** Their account's profile picture, an https address, or `null` for none (S-16). */
  readonly picture: string | null
  /** Their studio is out of sight: another tab, or the window hidden (S-16; the face fades). */
  readonly away: boolean
}

/** How opening a shared project went. `documentId` is the one to land on; `ended` is told already. */
export type LiveOpenOutcome =
  | { ok: true; projectId: string; documentId: string | null }
  | { ok: false; reason: 'failed' | 'ended' }

/**
 * A project's move to the account (ACCT-2; `live.moveToAccount`): its id there, or why it is not
 * there yet. `unreachable`: no answer, or the project could not be read back yet, to be tried
 * again; `storage-full` and `too-large`: the server will not take it; `refused`: any other
 * refusal; `gone`: the project is no longer in this browser. `message` is Share's sentence.
 * `withheld`: the project moved, but a file its materials keep found no room on the account and
 * stays on this device only; the limit's own sentence.
 */
export type AccountMove =
  | { ok: true; sharedId: string; withheld?: string }
  | { ok: false; reason: 'unreachable' | 'storage-full' | 'too-large' | 'refused' | 'gone'; message: string }

/**
 * A shared document's manuscript, for the one canvas that edits it (S-6a): the canvas mounts
 * its view on this state, sends every transaction through `dispatch`, and follows `subscribe`
 * for every change that did not come from its own `dispatch`.
 */
export interface LiveManuscript {
  /** The state, with the canvas's own plugins beside the shared project's. */
  attach: (plugins: readonly Plugin[]) => EditorState
  /** A transaction made from the current state: applied, sent, and the new state. */
  dispatch: (tr: Transaction) => EditorState
  subscribe: (listener: (state: EditorState) => void) => () => void
  /** The canvas went; its plugins go with it. */
  detach: () => void
  /** Whether the page takes typing: not while Viewing or previewing (S-17). */
  editable: () => boolean
  /** The page as it stands, suggestions among its words, whether a canvas is on it or not (C9-7). */
  now: () => EditorState
  /** The caret somewhere else, by a transaction made from `now`, and the canvas on it follows. */
  show: (tr: Transaction) => void
}

/** Google Docs' three modes (S-17, `reference/patterns/suggesting-edits.md` rows 1 to 7). */
export type SuggestingMode = 'editing' | 'suggesting' | 'viewing'

/** What the page shows of the suggestions: them, or the text as if all were accepted or rejected (rows 37 to 40). */
export type SuggestionPreview = 'show' | 'accept' | 'reject'

/** A shared project's suggestions, for the mode button, the menus, the margin and the review box (S-17). */
export interface LiveSuggesting {
  mode: SuggestingMode
  /** The modes this person may pick: a commenter cannot switch to Editing, a viewer only views. */
  modes: readonly SuggestingMode[]
  setMode: (mode: SuggestingMode) => void
  preview: SuggestionPreview
  setPreview: (preview: SuggestionPreview) => void
  /** Why this person cannot accept or reject this suggestion, or `null` when they can: one who
   *  may edit settles any, a commenter only rejects their own. */
  settleLimit: (id: string, accept: boolean) => string | null
  /** Accepts or rejects the suggestions named, or every one (`null`). */
  settle: (ids: readonly string[] | null, accept: boolean) => void
  /** The suggestion at the caret, or none. */
  atCaret: () => string | null
  /** Puts the caret at the start of the suggestion after the caret (`1`) or before it (`-1`), in view. */
  step: (direction: 1 | -1) => string | null
  /** The first message under a suggestion: a comment on it (rows 25, 26). */
  startThread: (id: string, text: string, mentions: readonly { id: string; name: string }[]) => void
}

/** Every store the studio touches, behind one door (ADR 0235 §4/§5). See this file's
 *  own header for what "behind one door" does and does not change. */
// Every member below is written as a PROPERTY of function type (`foo: (x) => y`),
// never a method signature (`foo(x): y`) — the two are different things to
// TypeScript, and only the property form lets a consumer destructure `const { foo } =
// storage.member` without eslint's `@typescript-eslint/unbound-method` treating it as
// a class method torn from its instance. `documents`/`projects` keep
// `DocumentRepository`/`ProjectRepository` exactly as `packages/core/src/
// persistence.ts` already declares them (method signatures, ADR 0011) — nothing here
// destructures either of those two, only reads them as `storage.documents`/
// `storage.projects` and calls through the dot, the way this codebase always has.
export interface StudioStorage {
  documents: DocumentRepository
  projects: ProjectRepository
  takes: {
    readTakes: (docId: string) => DocTakes
    writeTakes: (docId: string, takes: DocTakes) => void
    clearTakes: (docId: string) => void
    readTakesState: () => Record<string, DocTakes>
    writeTakesStateVerified: (state: Record<string, DocTakes>) => void
    writeTakesVerified: (docId: string, takes: DocTakes) => void
  }
  cuts: {
    appendCut: (cut: Cut) => void
    appendCutVerified: (cut: Cut) => void
    listCuts: (docId: string) => Cut[]
    removeCut: (cutId: string) => void
    removeCutVerified: (cutId: string) => void
    clearCuts: (docId: string) => void
    readCutsState: () => Record<string, Cut[]>
    writeCutsStateVerified: (state: Record<string, Cut[]>) => void
    replaceCutsVerified: (docId: string, cuts: readonly Cut[]) => void
    replaceCutsVerifiedAtomic: (docId: string, cuts: readonly Cut[]) => void
  }
  versions: {
    appendVersion: (v: DocumentVersion) => void
    listVersions: (docId: string) => DocumentVersion[]
    listAllVersions: () => DocumentVersion[]
    getVersion: (id: string) => DocumentVersion | undefined
    updateVersionNote: (id: string, note: string) => void
    updateVersionLabel: (id: string, label: string) => void
    clearVersions: (docId: string) => void
    readVersionsState: () => Record<string, DocumentVersion[]>
    writeVersionsStateVerified: (state: Record<string, DocumentVersion[]>) => void
    replaceVersionsVerified: (docId: string, versions: readonly DocumentVersion[]) => void
  }
  savedLines: {
    readSavedLines: () => SavedLine[]
    writeSavedLines: (lines: readonly SavedLine[]) => void
    writeSavedLinesVerified: (lines: readonly SavedLine[]) => void
  }
  trash: {
    listTrash: () => TrashRecord[]
    trashSummaries: () => TrashSummary[]
    moveToTrash: (document: StudioDocument, repository: DocumentRepository, deletedAt: string) => Promise<void>
    recoverTrash: (repository: DocumentRepository) => Promise<void>
    restoreFromTrash: (id: string, repository: DocumentRepository) => Promise<void>
    eraseTrashPermanently: (id: string) => void
    rewriteTrash: (change: (record: TrashRecord) => TrashRecord) => void
  }
  projectTrash: {
    listProjectTrash: () => ProjectTrashRecord[]
    projectTrashSummaries: () => ProjectTrashSummary[]
    moveProjectToTrash: (
      project: Project,
      documents: StudioDocument[],
      keptInTrashIds: readonly string[],
      repository: DocumentRepository,
      projects: ProjectRepository,
      deletedAt: string,
    ) => Promise<void>
    recoverProjectTrash: (projects: ProjectRepository) => Promise<void>
    restoreProjectFromTrash: (id: string, repository: DocumentRepository, projects: ProjectRepository) => Promise<void>
    eraseProjectPermanently: (id: string) => void
    trashedProjectIds: () => Set<string>
  }
  crashBackup: {
    writeBackup: (doc: StudioDocument, backedUpAt: string) => boolean
    readBackup: (id: string) => Backup | null
    clearBackup: (id: string) => void
  }
  importJournal: {
    writeImportJournal: (journal: ImportJournal) => void
    readImportJournal: () => ImportJournal | null
    clearImportJournal: () => void
    hasPendingKtbImport: () => boolean
  }
  backupFolder: {
    hasDirectoryPickerSupport: () => boolean
    pickBackupDirectory: () => Promise<BackupDirectoryHandle | 'unsupported' | 'cancelled'>
    queryBackupPermission: (handle: BackupDirectoryHandle) => Promise<FileSystemPermissionStateValue>
    requestBackupPermission: (handle: BackupDirectoryHandle) => Promise<FileSystemPermissionStateValue>
    storeBackupHandle: (handle: BackupDirectoryHandle, grantedAt: string) => Promise<void>
    loadBackupHandle: () => Promise<StoredBackupHandle | null>
    clearBackupHandle: () => Promise<void>
    writeAndRotateBackup: (
      directory: BackupDirectoryHandle,
      bundle: KtbBundle,
      projectTitle: string,
      iso: string,
    ) => Promise<void>
    getLastBackupRecord: (projectId: string) => LastBackupRecord
    recordBackupSuccess: (projectId: string, at: string, origin: BackupOrigin, folderName?: string) => void
    recordBackupFailure: (projectId: string, at: string, reason: string) => void
  }
  persistence: {
    checkPersisted: () => Promise<StoragePersisted>
    /** The request where the browser decides it without a prompt, else the state as it is. */
    persistWithoutPrompting: () => Promise<StoragePersisted>
    requestPersist: () => Promise<StoragePersisted>
    requestPersistOnce: () => Promise<StoragePersisted>
    readStorageEstimate: () => Promise<StorageEstimateResult>
  }
  preferences: {
    read: () => StudioPreferences
    write: (preferences: StudioPreferences) => void
  }
  /** The writer's own view state, kept by key — see `KeyValueStore`'s own doc. */
  viewState: KeyValueStore
  /** This device's copy of each shared project, per person (S-12, `sharedCopiesStore.ts`). */
  sharedCopies: SharedCopies
  /** The bytes of the files materials keep, by key, on this device (ADR 0244 §1,
   *  `materialFilesStore.ts`). */
  materialFiles: MaterialFileStore
  /** The last recording of each document read aloud, on this device (ADR 0257 VD-9,
   *  `recordingsStore.ts`). */
  recordings: Recordings
  /** Each change to a store the studio shows, once it is written, from this tab or another
   *  (`storeChanges.ts`): what shows a store reads it again when it hears (`telling`). */
  changes: Pick<StoreChanges, 'watch'>
  /** Projects on the studio's server (S-6a): see this file's own header. */
  live: {
    /** `null` for a document that waits for Save (ADR 0011); for one in a shared project, what
     *  its footer says: `saving` only while a change is late reaching the server (ADR 0249
     *  point 2), `offline` without the connection. Whether every change has reached the
     *  server is `saveDetail`'s `waiting`. */
    saveState: (documentId: string) => LiveSaveState | null
    /** The server's own id for the shared project `documentId` is open in (MB-3; ADR 0244 §1),
     *  the id every `/api/projects/:id/…` call needs — never `document.projectId`, the writer's
     *  own local grouping. `null` for a document that is not (or no longer) shared. */
    sharedIdOf: (documentId: string) => string | null
    /** Beside the saving state (S-12): how many changes wait to be sent, and whether this
     *  device's copy holds every change seen; `null` for a document that waits for Save. */
    saveDetail: (documentId: string) => { waiting: number; onDevice: boolean } | null
    /** Whether any shared project open here has changes not yet on the server (S-12: the
     *  browser asks before such a tab closes). */
    hasUnsent: () => boolean
    /** Sends now what waits to go (the typing a batch holds, ADR 0249 point 2) and gives it a
     *  moment to be confirmed: signing out asks about unsent work only after it. */
    sendNow: () => Promise<void>
    /**
     * Writes a changed document at once when it is in a shared project, and answers whether
     * it did. `manuscript: false` when the canvas already sent the text as it was typed; `act`
     * when the change is one of this person's undoable acts, for the page's own history.
     */
    write: (document: StudioDocument, options: { manuscript: boolean; act?: boolean }) => boolean
    /** Sends a section move as what the person meant (ADR 0236 §4, "Moves"), and answers
     *  whether it did; `before` is the section it goes before, `null` for the end. */
    moveSection: (documentId: string, sectionId: string, before: string | null) => boolean
    /** The manuscript a canvas edits, for a document in a shared project. */
    manuscript: (documentId: string) => LiveManuscript | null
    /** A document in a shared project, read now. */
    read: (documentId: string) => StudioDocument | null
    /** A shared project's own record, read now. */
    readProject: (projectId: string) => Project | null
    subscribe: (listener: (change: LiveChange) => void) => () => void
    /** Opens a shared project through the server, as this person (`name`, their account's); with
     *  `userId` null, by its link with no account (S-13): at the link's role, for this tab's
     *  visit, with nothing kept on this device. */
    open: (sharedId: string, userId: string | null, name?: string) => Promise<LiveOpenOutcome>
    /** The shared project a document is in was opened with no account (S-13). */
    withoutAccount: (documentId: string) => boolean
    /** Keeps this shared project open (`null`: none) and closes the others. */
    keepOnly: (sharedId: string | null) => void
    /** This person's role in the shared project a document is in; `null` for the writer's own. */
    role: (documentId: string) => ProjectRole | null
    /** They have some of that project's pages, and not all of it (C9-12). */
    pagesLimit: (documentId: string) => PagesLimit | null
    /** The signed-in person, in the shared project a document is in: a comment's author. */
    me: (documentId: string) => CommentAuthor | null
    /** Everyone else in the shared project a document is in, one each, in the order they came. */
    people: (documentId: string) => LivePerson[]
    /** Goes to where this person is: answers the document to open, whose page then puts the
     *  caret at theirs, in view; `null` when they are in no document. */
    goTo: (personId: string) => string | null
    /** Everything of an open shared project as the server has it, or `null` when it is not
     *  open here (S-8). */
    content: (sharedId: string) => SharedProjectCopy | null
    /** This studio is done with a shared project (S-8: leaving, deleting): it closes now,
     *  and what the server says of it afterwards is not news. */
    release: (sharedId: string) => void
    /** Leaving it, or its owner deleting it forever (S-12): this studio lets the project go,
     *  and this device's copy of it (`sharedCopies`, this person's) goes with it. `keep`: it was
     *  not their own act, so what they wrote and had not sent goes to their Notebook first. */
    forget: (sharedId: string, userId: string, keep?: boolean) => Promise<void>
    /**
     * The person signed out here (ADR 0248 point 8, ACCT-4;
     * `signing-out-where-the-account-keeps-a-copy.md`): every project of theirs open here closes
     * at once, and everything this device kept of their projects goes: each copy, the document
     * each was last on, and the takes and cuts a project left in the writer's own stores when it
     * moved to the server. The next person on this browser finds none of it.
     */
    leaveDevice: (userId: string) => Promise<void>
    /**
     * EVERY PROJECT ON EVERY DEVICE (ACCT-6; ADR 0248 point 1, ADR 0249 point 8): each project in
     * the person's list, `listings` as the server just named it, is kept in this device's copy, so
     * any of them opens without a connection. Only a project whose change time moved since its
     * copy was last brought up to it is fetched, one at a time, in the background; one open here
     * keeps its copy as it changes, one in its owner's Trash is not fetched, and one whose copy
     * holds work not yet sent waits for the writer to open it. A newer list takes over from an
     * older one; signing out stops it.
     */
    keepEvery: (userId: string, name: string, listings: readonly SharedCopyListing[], listedAt: number) => void
    /**
     * ONE PROJECT, NOT TWO (S-12, the migration): a project of the writer's own that carries a
     * `sharedId` (S-5 kept one on the project a machine shared, frozen from the moment it was
     * shared) becomes the shared project's copy on this device. The shared project is opened
     * through the server; a document of the local copy whose writing differs from the
     * server's is kept first as a version of that document on this device, so no writing is
     * lost; a document the server does not hold joins the shared project; then the local
     * project and its documents leave the writer's own library. `false` when the project could
     * not be opened, or a document could not join, and nothing local was removed.
     */
    adopt: (project: Project, userId: string, name: string) => Promise<boolean>
    /**
     * ONE MOVER (ACCT-2; ADR 0248 point 5, `moving-work-to-the-account.md`): a project of the
     * writer's own goes to their account, whole (`features/sharing/moveProjectToServer.ts`), and
     * becomes the account's (`adopt`), anything saved here after it was sent going with it. On
     * success the project is open here, and a page of it that was open stays the writer's own
     * page until `handOver`, so nothing typed in the meantime is lost: what it saves goes to the
     * account's copy. One move at a time per project; a second call waits for the first.
     */
    moveToAccount: (projectId: string, person: { id: string; name: string }) => Promise<AccountMove>
    /** The pages of a project that just moved become the account's (ACCT-2): its manuscripts,
     *  its saving states and its changes reach the page again. */
    handOver: (sharedId: string) => void
    /** Every document of this person's shared projects as this device's copies hold them (and as
     *  the server has them, for one open here), each with its project and its id on the server: the
     *  library's search finds the writing of a shared project, which then opens through the server
     *  (S-6b's search, S-12's one project). */
    copiedDocuments: (userId: string) => Promise<{ sharedId: string; project: Project; document: StudioDocument }[]>
    /**
     * The documents deleted from inside a shared project (S-12,
     * `restoring-a-deleted-page-inside-a-shared-item.md`): out of the project for everyone, and
     * kept on the server with their records, for any editor to restore; never in the deleter's
     * own Trash. `null` for a project that is not shared.
     */
    deletedDocuments: (projectId: string) => DeletedDocument[] | null
    /** Puts a document deleted from inside a shared project back in it, for everyone; `false`
     *  when it is not one, or the person's role may not. */
    restoreDocument: (documentId: string) => boolean
  }
}

/**
 * THE PERSON SIGNED IN HERE, as a comment's author in the writer's own project. The account
 * tells this device who signed in and who signed out (`sharedCopies.rememberPerson` and
 * `forgetPerson`, S-12; `lastPerson` when the studio opens with no connection), and the door
 * keeps that answer at hand for `live.me`: a comment carries its account wherever it is written
 * (Google Docs), so when the project is shared later, everyone knows who wrote it. Signed out,
 * a comment carries no one, as before.
 */
function personAtHand(copies: SharedCopies): { copies: SharedCopies; me: () => CommentAuthor | null } {
  let person: DevicePerson | null = null
  return {
    copies: {
      ...copies,
      rememberPerson(next) {
        person = next
        return copies.rememberPerson(next)
      },
      async lastPerson() {
        const last = await copies.lastPerson()
        if (last) person = last
        return last
      },
      forgetPerson(userId) {
        if (person?.id === userId) person = null
        return copies.forgetPerson(userId)
      },
    },
    me: () => (person ? { id: person.id, name: shownName(person) } : null),
  }
}

/** The `live` member of a door that holds no shared project; `me` is the person signed in here. */
export function noSharedProjects(signedIn: () => CommentAuthor | null = () => null): StudioStorage['live'] {
  return {
    saveState: () => null,
    sharedIdOf: () => null,
    saveDetail: () => null,
    hasUnsent: () => false,
    sendNow: () => Promise.resolve(),
    write: () => false,
    moveSection: () => false,
    manuscript: () => null,
    read: () => null,
    readProject: () => null,
    subscribe: () => () => {},
    open: () => Promise.resolve({ ok: false, reason: 'failed' }),
    withoutAccount: () => false,
    keepOnly: () => {},
    role: () => null,
    pagesLimit: () => null,
    me: () => signedIn(),
    people: () => [],
    goTo: () => null,
    content: () => null,
    release: () => {},
    forget: () => Promise.resolve(),
    leaveDevice: () => Promise.resolve(),
    keepEvery: () => {},
    adopt: () => Promise.resolve(false),
    moveToAccount: () => Promise.resolve({ ok: false, reason: 'unreachable', message: 'The project could not be shared. Try again.' }),
    handOver: () => {},
    copiedDocuments: () => Promise.resolve([]),
    deletedDocuments: () => null,
    restoreDocument: () => false,
  }
}

/* ---------------------------------------------------------------------------------- */
/* Every store the studio shows tells its changes                                     */
/* ---------------------------------------------------------------------------------- */

/**
 * The door with every write to a store the studio shows told once it is done (`storeChanges.ts`),
 * whoever makes it: the documents and projects, the Trash of each, the versions, cuts, takes and
 * saved lines, the preferences, each project's last automatic backup, and this device's copies
 * (which tell through the same feed themselves). A write that fails tells nothing. The other
 * members are read where they are used and never shown as the store's contents: the view state,
 * the crash backup, the import's journal, the backup folder's own handle, the storage estimate,
 * and the files' bytes.
 */
function telling(changes: StoreChanges, door: Omit<StudioStorage, 'changes'>): StudioStorage {
  /** `write`, then its change told once it is done; `named`: the change names the item, the
   *  write's first argument or that argument's own `id`. */
  const after =
    <A extends unknown[], R>(write: (...args: A) => R, store: LocalStore, named?: boolean) =>
    (...args: A): R => {
      const tell = () => changes.tell(named ? { store, id: typeof args[0] === 'string' ? args[0] : (args[0] as { id?: string }).id } : { store })
      const done = write(...args)
      if (done instanceof Promise) return done.then((value: unknown) => (tell(), value)) as R
      tell()
      return done
    }
  /** The member, each of its `writes` told. */
  const told = <M extends object>(member: M, store: LocalStore, writes: readonly (keyof M)[], named?: boolean): M => {
    const out = { ...member }
    for (const name of writes) out[name] = after(member[name] as (...args: unknown[]) => unknown, store, named) as M[keyof M]
    return out
  }
  const { documents, projects, preferences } = door
  return {
    ...door,
    changes: { watch: changes.watch },
    documents: {
      list: () => documents.list(),
      get: (id) => documents.get(id),
      ...(documents.whole && { whole: () => documents.whole!() }),
      save: after((doc: StudioDocument) => documents.save(doc), 'documents', true),
      delete: after((id: string) => documents.delete(id), 'documents', true),
    },
    projects: {
      list: () => projects.list(),
      save: after((project: Project) => projects.save(project), 'projects', true),
      delete: after((id: string) => projects.delete(id), 'projects', true),
    },
    preferences: {
      read: () => preferences.read(),
      write: after((next: StudioPreferences) => preferences.write(next), 'preferences'),
    },
    takes: told(door.takes, 'takes', ['writeTakes', 'clearTakes', 'writeTakesStateVerified', 'writeTakesVerified'], true),
    cuts: told(door.cuts, 'cuts', ['appendCut', 'appendCutVerified', 'removeCut', 'removeCutVerified', 'clearCuts', 'writeCutsStateVerified', 'replaceCutsVerified', 'replaceCutsVerifiedAtomic']),
    versions: told(door.versions, 'versions', ['appendVersion', 'updateVersionNote', 'updateVersionLabel', 'clearVersions', 'writeVersionsStateVerified', 'replaceVersionsVerified']),
    savedLines: told(door.savedLines, 'savedLines', ['writeSavedLines', 'writeSavedLinesVerified']),
    trash: told(door.trash, 'trash', ['moveToTrash', 'recoverTrash', 'restoreFromTrash', 'eraseTrashPermanently', 'rewriteTrash']),
    projectTrash: told(door.projectTrash, 'projectTrash', ['moveProjectToTrash', 'recoverProjectTrash', 'restoreProjectFromTrash', 'eraseProjectPermanently']),
    backupFolder: told(door.backupFolder, 'backupFolder', ['recordBackupSuccess', 'recordBackupFailure']),
  }
}

/* ---------------------------------------------------------------------------------- */
/* The writer's door                                                                  */
/* ---------------------------------------------------------------------------------- */

/** A plain, best-effort `localStorage`-backed `KeyValueStore` — the exact posture
 *  every one of the writer's-own view-state readers already had (try/catch, never
 *  throws, a blocked or full store is simply not remembered). */
/**
 * The store of the files materials keep, fetched the first time a file is kept or read
 * (ADR 0129: this module is in the entry chunk, and a writer opening the studio touches no
 * kept file). Every act on it is already a promise, so no caller knows the difference.
 */
function materialFilesOnDemand(inIndexedDb: boolean): MaterialFileStore {
  let store: Promise<MaterialFileStore> | undefined
  const at = () =>
    (store ??= import('./materialFilesStore').then((files) =>
      inIndexedDb ? files.createBrowserMaterialFiles() : files.createMemoryMaterialFiles(),
    ))
  return {
    put: async (key, file) => (await at()).put(key, file),
    putIfAbsent: async (key, file) => (await at()).putIfAbsent(key, file),
    get: async (key) => (await at()).get(key),
    has: async (key) => (await at()).has(key),
    delete: async (key) => (await at()).delete(key),
  }
}

/** Where the documents with a recording are listed, so that asking fetches nothing. */
const RECORDED_KEY = 'katib.recorded'

function recordingsOnDemand(viewState: KeyValueStore, inIndexedDb: boolean, changes: StoreChanges): Recordings {
  const stores: Promise<RecordingStore>[] = []
  let visited = ''
  return {
    has: (documentId) => `${viewState.get(RECORDED_KEY) ?? ''}${visited}`.includes(documentId),
    open: (visit = false) =>
      (stores[+visit] ??= import('./recordingsStore').then(({ createRecordings }) =>
        createRecordings(inIndexedDb && !visit, (documentIds) => {
          if (visit) visited = documentIds
          else viewState.set(RECORDED_KEY, documentIds)
          changes.tell({ store: 'recordings' })
        }),
      )),
  }
}

function browserViewState(): KeyValueStore {
  return {
    get(key) {
      try {
        return localStorage.getItem(key)
      } catch {
        return null
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value)
      } catch {
        // A blocked/full localStorage must never break the studio — best-effort,
        // exactly like every other writer's-own store in this file.
      }
    },
  }
}

/**
 * The writer's door: today's storage, unchanged. `documents`/`projects` default to the
 * same IndexedDB-or-localStorage choice `createRepository()`/`createProjectRepository()`
 * already made (ADR 0011) — the choice itself still lives in those two functions, only
 * called from here now instead of from `main.tsx`/`StudioProvider` directly.
 *
 * `overrides` exists for tests only: today's ~60 test call sites inject a fake
 * `DocumentRepository`/`ProjectRepository` (`<StudioProvider repository={...}
 * projectRepository={...}>`); this lets them keep doing exactly that, one level up
 * (`createBrowserStorage({ documents, projects })`), while every OTHER member stays
 * wired to the real, unchanged modules — so an existing test's assertions against real
 * `localStorage` (cuts, takes, versions, …) still see exactly what they saw before.
 */
export function createBrowserStorage(overrides?: {
  documents?: DocumentRepository
  projects?: ProjectRepository
  materialFiles?: MaterialFileStore
}): StudioStorage {
  const projects = overrides?.projects ?? createProjectRepository()
  const hasIndexedDb = typeof indexedDB !== 'undefined' && indexedDB !== null
  const changes = storeChanges(true)
  const here = personAtHand(hasIndexedDb ? createBrowserSharedCopies(changes) : createMemorySharedCopies(changes))
  const viewState = browserViewState()
  return telling(changes, {
    documents: overrides?.documents ?? createRepository(),
    projects,
    takes: { readTakes, writeTakes, clearTakes, readTakesState, writeTakesStateVerified, writeTakesVerified },
    cuts: {
      appendCut,
      appendCutVerified,
      listCuts,
      removeCut,
      removeCutVerified,
      clearCuts,
      readCutsState,
      writeCutsStateVerified,
      replaceCutsVerified,
      replaceCutsVerifiedAtomic,
    },
    versions: {
      appendVersion,
      listVersions,
      listAllVersions,
      getVersion,
      updateVersionNote,
      updateVersionLabel,
      clearVersions,
      readVersionsState,
      writeVersionsStateVerified,
      replaceVersionsVerified,
    },
    savedLines: { readSavedLines, writeSavedLines, writeSavedLinesVerified },
    trash: { listTrash, trashSummaries, moveToTrash, recoverTrash, restoreFromTrash, eraseTrashPermanently, rewriteTrash },
    projectTrash: {
      listProjectTrash,
      projectTrashSummaries,
      moveProjectToTrash,
      recoverProjectTrash,
      restoreProjectFromTrash,
      eraseProjectPermanently,
      trashedProjectIds,
    },
    crashBackup: { writeBackup, readBackup, clearBackup },
    importJournal: { writeImportJournal, readImportJournal, clearImportJournal, hasPendingKtbImport },
    backupFolder: {
      hasDirectoryPickerSupport,
      pickBackupDirectory,
      queryBackupPermission,
      requestBackupPermission,
      storeBackupHandle,
      loadBackupHandle,
      clearBackupHandle,
      writeAndRotateBackup,
      getLastBackupRecord,
      recordBackupSuccess,
      recordBackupFailure,
    },
    persistence: { checkPersisted, persistWithoutPrompting, requestPersist, requestPersistOnce, readStorageEstimate },
    preferences: {
      read(): StudioPreferences {
        try {
          const raw = localStorage.getItem(PREFERENCES_KEY)
          return parsePreferences(raw ? JSON.parse(raw) : {}, localStorage.getItem(EDITOR_WIDTH_KEY))
        } catch {
          // A blocked, full or corrupt store must never break the studio — the writer
          // simply gets the shipped defaults, exactly as every other reader here does.
          return { ...DEFAULT_PREFERENCES }
        }
      },
      write(preferences: StudioPreferences): void {
        try {
          const { editorWidth, ...rest } = preferences
          localStorage.setItem(PREFERENCES_KEY, JSON.stringify(rest))
          localStorage.setItem(EDITOR_WIDTH_KEY, editorWidth)
        } catch {
          // Best-effort, like every other layout write in this studio.
        }
      },
    },
    viewState,
    sharedCopies: here.copies,
    materialFiles: overrides?.materialFiles ?? materialFilesOnDemand(hasIndexedDb),
    recordings: recordingsOnDemand(viewState, hasIndexedDb, changes),
    live: noSharedProjects(here.me),
  })
}

/* ---------------------------------------------------------------------------------- */
/* The memory door                                                                    */
/* ---------------------------------------------------------------------------------- */

/** An in-memory `DocumentRepository` — a plain `Map`, keyed by document id. */
function memoryDocuments(): DocumentRepository {
  const byId = new Map<string, StudioDocument>()
  return {
    list() {
      return Promise.resolve([...byId.values()].map(summarise).sort(newestFirst))
    },
    get(id) {
      return Promise.resolve(byId.get(id))
    },
    save(doc) {
      byId.set(doc.id, doc)
      return Promise.resolve()
    },
    delete(id) {
      byId.delete(id)
      return Promise.resolve()
    },
  }
}

/** An in-memory `ProjectRepository` — a plain `Map`, keyed by project id. */
function memoryProjects(): ProjectRepository {
  const byId = new Map<string, Project>()
  return {
    list() {
      return Promise.resolve([...byId.values()])
    },
    save(project) {
      byId.set(project.id, project)
      return Promise.resolve()
    },
    delete(id) {
      byId.delete(id)
      return Promise.resolve()
    },
  }
}

/** A `KeyValueStore` over a plain `Map` — never touches `localStorage`. */
function memoryKeyValueStore(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    get(key) {
      return map.get(key) ?? null
    },
    set(key, value) {
      map.set(key, value)
    },
  }
}

/**
 * The memory door: the same interface, held entirely in the tab's own memory for the
 * length of the tab. It never touches `localStorage`, `sessionStorage`, `indexedDB`,
 * `navigator.storage` or the File System Access API (ADR 0235 §5 — a guest's browser
 * keeps nothing). Not used in production yet: T1-10 boots the guest's studio on it.
 */
export function createMemoryStorage(): StudioStorage {
  const changes = storeChanges(false)
  const here = personAtHand(createMemorySharedCopies(changes))
  const takesById = new Map<string, DocTakes>()
  const cutsById = new Map<string, Cut[]>()
  const versionsById = new Map<string, DocumentVersion[]>()
  let savedLinesList: SavedLine[] = []
  const trashById = new Map<string, TrashRecord>()
  const projectTrashById = new Map<string, ProjectTrashRecord>()
  const backupsById = new Map<string, Backup>()
  let importJournal: ImportJournal | null = null
  const lastBackupRecordByProject = new Map<string, LastBackupRecord>()
  const documents = memoryDocuments()
  const projects = memoryProjects()
  let preferences: StudioPreferences = { ...DEFAULT_PREFERENCES }
  const viewState = memoryKeyValueStore()

  /** Shared by `trash.moveToTrash` and `projectTrash.moveProjectToTrash` — a plain
   *  local function rather than one member calling another through `this`, which an
   *  object literal's own shorthand methods cannot do safely. */
  async function moveDocumentToTrash(
    document: StudioDocument,
    repository: DocumentRepository,
    deletedAt: string,
  ): Promise<void> {
    trashById.set(document.id, {
      id: document.id,
      deletedAt,
      state: 'trashed',
      document: structuredClone(document),
      versions: structuredClone(versionsById.get(document.id) ?? []),
      cuts: structuredClone(cutsById.get(document.id) ?? []),
      takes: structuredClone(takesById.get(document.id) ?? { anchors: [], takes: [] }),
    })
    await repository.delete(document.id)
    versionsById.delete(document.id)
    cutsById.delete(document.id)
    takesById.delete(document.id)
    backupsById.delete(document.id)
  }

  return telling(changes, {
    documents,
    projects,
    takes: {
      readTakes(docId) {
        return takesById.get(docId) ?? { anchors: [], takes: [] }
      },
      writeTakes(docId, takes) {
        takesById.set(docId, takes)
      },
      clearTakes(docId) {
        takesById.delete(docId)
      },
      readTakesState() {
        return Object.fromEntries(takesById)
      },
      writeTakesStateVerified(state) {
        takesById.clear()
        for (const [docId, takes] of Object.entries(state)) takesById.set(docId, takes)
      },
      writeTakesVerified(docId, takes) {
        if (takes.anchors.length === 0 && takes.takes.length === 0) takesById.delete(docId)
        else takesById.set(docId, takes)
      },
    },
    cuts: {
      appendCut(cut) {
        const existing = cutsById.get(cut.docId) ?? []
        cutsById.set(cut.docId, [cut, ...existing])
      },
      appendCutVerified(cut) {
        const existing = cutsById.get(cut.docId) ?? []
        cutsById.set(cut.docId, [cut, ...existing])
      },
      listCuts(docId) {
        return cutsById.get(docId) ?? []
      },
      removeCut(cutId) {
        for (const [docId, list] of cutsById) {
          const next = list.filter((cut) => cut.id !== cutId)
          if (next.length !== list.length) cutsById.set(docId, next)
        }
      },
      removeCutVerified(cutId) {
        for (const [docId, list] of cutsById) {
          const next = list.filter((cut) => cut.id !== cutId)
          if (next.length !== list.length) cutsById.set(docId, next)
        }
      },
      clearCuts(docId) {
        cutsById.delete(docId)
      },
      readCutsState() {
        return Object.fromEntries(cutsById)
      },
      writeCutsStateVerified(state) {
        cutsById.clear()
        for (const [docId, cuts] of Object.entries(state)) cutsById.set(docId, cuts)
      },
      replaceCutsVerified(docId, cuts) {
        if (cuts.length === 0) cutsById.delete(docId)
        else cutsById.set(docId, [...cuts])
      },
      replaceCutsVerifiedAtomic(docId, cuts) {
        if (cuts.length === 0) cutsById.delete(docId)
        else cutsById.set(docId, [...cuts])
      },
    },
    versions: {
      appendVersion(v) {
        const existing = versionsById.get(v.docId) ?? []
        versionsById.set(v.docId, [v, ...existing])
      },
      listVersions(docId) {
        return versionsById.get(docId) ?? []
      },
      listAllVersions() {
        return [...versionsById.values()].flat()
      },
      getVersion(id) {
        for (const list of versionsById.values()) {
          const found = list.find((v) => v.id === id)
          if (found) return found
        }
        return undefined
      },
      updateVersionNote(id, note) {
        for (const [docId, list] of versionsById) {
          const idx = list.findIndex((v) => v.id === id)
          if (idx === -1) continue
          const found = list[idx]
          if (found) {
            const next = [...list]
            next[idx] = { ...found, note: note.trim() }
            versionsById.set(docId, next)
          }
          return
        }
      },
      updateVersionLabel(id, label) {
        for (const [docId, list] of versionsById) {
          const idx = list.findIndex((v) => v.id === id)
          if (idx === -1) continue
          const found = list[idx]
          if (found) {
            const next = [...list]
            next[idx] = { ...found, label }
            versionsById.set(docId, next)
          }
          return
        }
      },
      clearVersions(docId) {
        versionsById.delete(docId)
      },
      readVersionsState() {
        return Object.fromEntries(versionsById)
      },
      writeVersionsStateVerified(state) {
        versionsById.clear()
        for (const [docId, versions] of Object.entries(state)) versionsById.set(docId, versions)
      },
      replaceVersionsVerified(docId, versions) {
        if (versions.length === 0) versionsById.delete(docId)
        else versionsById.set(docId, [...versions])
      },
    },
    savedLines: {
      readSavedLines() {
        return savedLinesList
      },
      writeSavedLines(lines) {
        savedLinesList = [...lines]
      },
      writeSavedLinesVerified(lines) {
        savedLinesList = [...lines]
      },
    },
    trash: {
      listTrash() {
        return [...trashById.values()].sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
      },
      trashSummaries() {
        return [...trashById.values()]
          .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
          .map(({ document, deletedAt }) => ({
            id: document.id,
            title: document.title,
            formatId: document.formatId,
            status: statusOf(document),
            projectId: document.projectId,
            updatedAt: document.updatedAt,
            deletedAt,
            wordCount: documentWordCount(document),
          }))
      },
      moveToTrash: moveDocumentToTrash,
      recoverTrash() {
        return Promise.resolve()
      },
      async restoreFromTrash(id, repository) {
        const record = trashById.get(id)
        if (!record) return
        await repository.save(record.document)
        versionsById.set(id, record.versions)
        cutsById.set(id, record.cuts)
        if (record.takes.anchors.length > 0 || record.takes.takes.length > 0) takesById.set(id, record.takes)
        trashById.delete(id)
      },
      eraseTrashPermanently(id) {
        trashById.delete(id)
      },
      rewriteTrash(change) {
        for (const [id, record] of trashById) trashById.set(id, change(record))
      },
    },
    projectTrash: {
      listProjectTrash() {
        return [...projectTrashById.values()].sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
      },
      projectTrashSummaries() {
        return [...projectTrashById.values()].map((record) => ({
          id: record.id,
          title: record.project.title,
          typeId: null,
          deletedAt: record.deletedAt,
          documentCount: record.documentIds.length + record.keptInTrashIds.length,
        }))
      },
      async moveProjectToTrash(project, docs, keptInTrashIds, repository, projectRepository, deletedAt) {
        for (const document of docs) {
          await moveDocumentToTrash(document, repository, deletedAt)
        }
        projectTrashById.set(project.id, {
          id: project.id,
          deletedAt,
          state: 'trashed',
          project: structuredClone(project),
          documentIds: docs.map((document) => document.id),
          keptInTrashIds: [...keptInTrashIds],
        })
        await projectRepository.delete(project.id)
      },
      recoverProjectTrash() {
        return Promise.resolve()
      },
      async restoreProjectFromTrash(id, repository, projectRepository) {
        const record = projectTrashById.get(id)
        if (!record) return
        await projectRepository.save(record.project)
        for (const documentId of record.documentIds) {
          const trashed = trashById.get(documentId)
          if (!trashed) continue
          await repository.save(trashed.document)
          versionsById.set(documentId, trashed.versions)
          cutsById.set(documentId, trashed.cuts)
          if (trashed.takes.anchors.length > 0 || trashed.takes.takes.length > 0) {
            takesById.set(documentId, trashed.takes)
          }
          trashById.delete(documentId)
        }
        projectTrashById.delete(id)
      },
      eraseProjectPermanently(id) {
        const record = projectTrashById.get(id)
        if (!record) return
        for (const documentId of [...record.documentIds, ...record.keptInTrashIds]) trashById.delete(documentId)
        projectTrashById.delete(id)
      },
      trashedProjectIds() {
        return new Set(projectTrashById.keys())
      },
    },
    crashBackup: {
      writeBackup(doc, backedUpAt) {
        backupsById.set(doc.id, { doc, backedUpAt })
        return true
      },
      readBackup(id) {
        return backupsById.get(id) ?? null
      },
      clearBackup(id) {
        backupsById.delete(id)
      },
    },
    importJournal: {
      writeImportJournal(journal) {
        importJournal = journal
      },
      readImportJournal() {
        return importJournal
      },
      clearImportJournal() {
        importJournal = null
      },
      hasPendingKtbImport() {
        return importJournal !== null
      },
    },
    // A guest's tab has no folder permission to remember and nothing to write to it —
    // the SAME status the writer's own browser reports when it has no File System
    // Access support at all (grounding part 2 §5). No File System Access call is ever
    // made here.
    backupFolder: {
      hasDirectoryPickerSupport() {
        return false
      },
      pickBackupDirectory() {
        return Promise.resolve('unsupported')
      },
      queryBackupPermission() {
        return Promise.resolve('denied')
      },
      requestBackupPermission() {
        return Promise.resolve('denied')
      },
      storeBackupHandle() {
        return Promise.resolve()
      },
      loadBackupHandle() {
        return Promise.resolve(null)
      },
      clearBackupHandle() {
        return Promise.resolve()
      },
      writeAndRotateBackup() {
        return Promise.resolve()
      },
      getLastBackupRecord(projectId) {
        return lastBackupRecordByProject.get(projectId) ?? {}
      },
      recordBackupSuccess(projectId, at, origin, folderName) {
        const existing = lastBackupRecordByProject.get(projectId) ?? {}
        lastBackupRecordByProject.set(projectId, {
          ...existing,
          lastSuccessAt: at,
          lastSuccessOrigin: origin,
          lastSuccessFolderName: origin === 'automatic' ? folderName : undefined,
        })
      },
      recordBackupFailure(projectId, at, reason) {
        const existing = lastBackupRecordByProject.get(projectId) ?? {}
        lastBackupRecordByProject.set(projectId, { ...existing, lastFailureAt: at, lastFailureReason: reason })
      },
    },
    // No `navigator.storage` call is ever made: a guest's tab has nothing durable to
    // ask the browser to protect, so it truthfully reports "not persisted" and never
    // prompts (ADR 0235 §5).
    persistence: {
      checkPersisted() {
        return Promise.resolve(false)
      },
      persistWithoutPrompting() {
        return Promise.resolve(false)
      },
      requestPersist() {
        return Promise.resolve(false)
      },
      requestPersistOnce() {
        return Promise.resolve(false)
      },
      readStorageEstimate() {
        return Promise.resolve('unsupported')
      },
    },
    preferences: {
      read() {
        return preferences
      },
      write(next) {
        preferences = next
      },
    },
    viewState,
    materialFiles: materialFilesOnDemand(false),
    recordings: recordingsOnDemand(viewState, false, changes),
    sharedCopies: here.copies,
    live: { ...noSharedProjects(here.me), forget: (sharedId, userId) => here.copies.remove(userId, sharedId) },
  })
}

/* ---------------------------------------------------------------------------------- */
/* The context — for components below the top-level providers                        */
/* ---------------------------------------------------------------------------------- */

export const StudioStorageContext = createContext<StudioStorage | null>(null)

/**
 * Read the one storage door. Every component below `StudioProvider`/
 * `PreferencesProvider` reads it here rather than importing a store module directly
 * (that is the whole point of the door — see this file's own header). Throws with no
 * provider: unlike `usePreferences()`, nothing below the writer's own tree is ever
 * mounted without one, so a missing provider here is a wiring mistake worth surfacing
 * loudly rather than papering over with a fallback nobody asked for.
 */
export function useStudioStorage(): StudioStorage {
  const storage = useContext(StudioStorageContext)
  if (!storage) {
    throw new Error(
      'useStudioStorage() called with no StudioStorageContext.Provider above it — ' +
        'see main.tsx, which provides the door beside PreferencesProvider/StudioProvider.',
    )
  }
  return storage
}

/** Whether a document has a recording of its read (ADR 0257 VD-9), as one is kept or cleared. */
export function useHasRecording(documentId: string): boolean {
  const { recordings, changes } = useStudioStorage()
  return useSyncExternalStore(changes.watch, () => recordings.has(documentId))
}
