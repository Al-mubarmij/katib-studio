/**
 * ProjectArchive — the app-side glue that turns the pure `.ktb` core (ADR 0012)
 * into a real Export / Import feature: back up the whole library to one portable
 * `.ktb` file, and bring one back in.
 *
 * Two hard rules from ADR 0012, kept here:
 *  - `.ktb` is a portable *file* for backup / transfer / hand-off — NEVER the live
 *    editing surface. Export SERIALIZES from the live store; import UNPACKS into it.
 *  - Import is strictly ADDITIVE. Every incoming document is given a BRAND-NEW id
 *    (and brand-new section ids) before it is saved, so an import can only ADD new
 *    documents — it can never overwrite or delete anything already in the library.
 *
 * The file covers the WHOLE library, as it always has — one file is one backup of
 * everything. What is new is that it also carries the GROUPING: the writer's projects
 * travel in `bundle.projects`, and each document says which one it belongs to through
 * its own `projectId`, so a round-trip brings back the same shelves rather than one
 * undifferentiated pile. Older `.ktb` files have neither, and everything in them lands
 * in the default project — the same rule the live library applies to a document
 * written before projects existed.
 *
 * The bundle-assembly and fresh-id remap are pure; every OTHER store touch (versions,
 * cuts, takes, saved lines, the import journal) is REQUIRED input — a `store` slice of
 * `StudioStorage` (T1-8, ADR 0235 §4/§5) — not a default to the real, localStorage-
 * backed modules. That is deliberate: a caller who forgets to pass one must fail to
 * compile, not silently reach past whatever door it was handed (a guest's door, in
 * particular) into the writer's real storage. This file names no store module by
 * VALUE — only by type, for the `Cut`/`ImportJournal` shapes it already carried through
 * its own options — so `storageDoor.test.ts` can hold that guarantee for good.
 */
import {
  addDocumentToProject,
  addSavedLine,
  createProject,
  KTB_EXTENSION,
  KTB_MIME,
  KtbFormatError,
  deliverablesOf,
  materialFilesOf,
  packagingOf,
  parseKtb,
  projectIdOf,
  reconcileProjectDocumentOrder,
  remapLineage,
  remapDeliverables,
  remapPackaging,
  serializeKtb,
  validateKtbAggregate,
  type DocumentRepository,
  type DocumentVersion,
  type DocTakes,
  type KtbCut,
  type KtbBundle,
  type KtbMaterialFile,
  type Project,
  type ProjectRepository,
  type SavedLine,
  type Section,
  type SectionLink,
  type StoryPromise,
  type StudioDocument,
  type Translation,
  answerMovedTo,
  notHome,
} from '@katib/core'
import { WENT } from '@katib/core/goneOut'
import { withOutIds } from '@katib/core/handOver'
import { withPageIds } from '@katib/core/pageFolders'
import { withoutMaterials } from '@katib/core/deleteForGood'
import { standingFor } from '@katib/core/lineUp'
import { deletedOnThisDevice } from '../deletedOnThisDevice'
import type { BackupDirectoryHandle } from './backupFolderStore'
import { suggestedKtbFileName } from './ktbFileName'
import { downloadFile } from '@/shared/download'
import { cutsForAFile } from '../cutsForAFile'
import { settledForAFile } from '@katib/core/materialsInAFile'
import type { Cut } from './cutsStore'
import { type ImportJournal } from './ktbImportJournal'
import { type StudioStorage } from './studioStorage'

/** The store slices `exportProjectToKtb`/`exportLibraryToKtb` need — read-only. The
 *  kept files' bytes (ADR 0244 §1) are read here and written on import. */
export type KtbExportStore = Pick<StudioStorage, 'versions' | 'cuts' | 'takes' | 'savedLines' | 'materialFiles'>
/** The store slices `importKtbIntoLibrary`/`recoverPendingKtbImport` need — the same
 *  five, plus the import journal itself. */
export type KtbImportStore = KtbExportStore & Pick<StudioStorage, 'importJournal'> & Partial<Pick<StudioStorage, 'viewState'>>

/** The Katib build that stamps `appVersion` into a written file — informational only. */
export const KATIB_APP_VERSION = '0.0.0'

/* ---- File System Access API (Chromium) — minimal typing --------------------
 * Declared locally (not `any`, not `lib.dom`'s partial coverage) so we can
 * feature-detect and call it while staying inside the type-checked lint rules. */
interface KtbAcceptType {
  description?: string
  accept: Record<string, string[]>
}
interface KtbSavePickerOptions {
  suggestedName?: string
  types?: KtbAcceptType[]
}
interface KtbOpenPickerOptions {
  types?: KtbAcceptType[]
  multiple?: boolean
  excludeAcceptAllOption?: boolean
}
interface KtbWritable {
  write(data: string): Promise<void>
  close(): Promise<void>
}
/** Exported so `backupFolderStore.ts` (ADR 0115) can pass a remembered directory's
 *  own file handle through the same minimal shape, via an explicit `as unknown as`
 *  cast at its call site — the same idiom `KtbPickerWindow` below already uses for
 *  `window`, rather than making the real (partial) lib.dom types structurally match. */
export interface KtbFileHandle {
  createWritable(): Promise<KtbWritable>
  getFile(): Promise<File>
  /** Chromium's non-standard cleanup — present since 110, used best-effort only. */
  remove?: () => Promise<void>
}
interface KtbPickerWindow {
  showSaveFilePicker?: (opts: KtbSavePickerOptions) => Promise<KtbFileHandle>
  showOpenFilePicker?: (opts: KtbOpenPickerOptions) => Promise<KtbFileHandle[]>
}
/** The minimal shape `writeKtbToDirectory` needs from a remembered directory handle —
 *  declared locally for the same reason every other FSA type in this file is (lib.dom's
 *  partial coverage, this header's own note above). Exported for the same reason
 *  `KtbFileHandle` is. */
export interface KtbBackupDirectory {
  getFileHandle(name: string, options?: { create?: boolean }): Promise<KtbFileHandle>
}

/** True when the user dismissed a native file picker — treated as "do nothing", never an error. */
function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

/** The `types` filter both pickers share — a `.ktb` project file. */
function ktbAcceptTypes(): KtbAcceptType[] {
  return [{ description: 'Katib project', accept: { [KTB_MIME]: [KTB_EXTENSION] } }]
}

/* ---- the bytes of the files materials keep (ADR 0244 §1) ------------------------
 * A `.ktb` is one JSON file with no binary entries, so a kept file travels as base64
 * beside the documents, by the key each material's `file` names: the encoding
 * `exportDocx.ts` already reads images in. */

/** Bytes as base64. In slices: `String.fromCharCode` takes its bytes as arguments, and an
 *  engine caps how many one call can take. */
function base64FromBytes(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let at = 0; at < bytes.length; at += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  }
  return btoa(binary)
}

/** The inverse, `exportDocx.ts`'s `base64Bytes`. */
function bytesFromBase64(base64: string): ArrayBuffer {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes.buffer
}

/**
 * The bytes of every file the materials of these documents keep, in the documents and in
 * their History, and of their projects' own, read from this device. A key whose bytes are not here (a copy whose
 * files were never brought to this device) travels without them: the material still
 * reads, with its text and its file's name. `undefined` when there are none, so a file
 * with no kept files is written exactly as before.
 */
async function keptFilesOf(
  store: Pick<KtbExportStore, 'materialFiles'>,
  documents: readonly StudioDocument[],
  versions: Record<string, DocumentVersion[]>,
  projects: readonly Pick<Project, 'sharedMaterials'>[],
): Promise<Record<string, KtbMaterialFile> | undefined> {
  const named = materialFilesOf([...documents, ...projects.map(({ sharedMaterials }) => ({ materials: sharedMaterials })), ...Object.values(versions).flatMap((history) => history.map((version) => version.snapshot))])
  const files: Record<string, KtbMaterialFile> = {}
  for (const { key } of named) {
    const kept = await store.materialFiles.get(key)
    if (kept) files[key] = { type: kept.type, data: base64FromBytes(kept.bytes) }
  }
  return Object.keys(files).length > 0 ? files : undefined
}

export interface ExportLibraryOptions {
  /** ISO timestamp for the default project's created/updated stamps (injected for determinism). */
  now: string
  /** The writing Katib build — carried into the file untouched. */
  appVersion: string
  /** The default project's id. Defaults to a fresh UUID. */
  projectId?: string
  /** The default project's title. Defaults to "My Library". */
  projectTitle?: string
  /** Mint an id — injectable for tests. Defaults to `crypto.randomUUID`. */
  newId?: () => string
  /**
   * Where versions/cuts/takes/saved lines are read — the door, or the slice of it this
   * needs (T1-8). REQUIRED: no default to the real store lives in this file — a caller
   * that forgets it fails to compile, not reaches past whatever door it was handed.
   * `listVersions`/`listCuts`/`readTakes`/`readSavedLines` below still override ONE
   * store at a time for a test that wants to fake only that one; each still falls back
   * to `store`, never to a hardcoded real module.
   */
  store: KtbExportStore
  /** Read a document's version history — injectable for tests; falls back to `store.versions.listVersions`. */
  listVersions?: (docId: string) => DocumentVersion[]
  /** Read one document's kept Cuts — injectable for archive tests; falls back to `store.cuts.listCuts`. */
  listCuts?: (docId: string) => KtbCut[]
  /** Read one document's alternate Takes — injectable for archive tests; falls back to `store.takes.readTakes`. */
  readTakes?: (docId: string) => DocTakes
  /** Read the library-wide saved-lines memory — injectable for archive tests; falls back to `store.savedLines.readSavedLines`. */
  readSavedLines?: () => SavedLine[]
  /**
   * The writer's projects, written into the file so a round-trip keeps the grouping.
   * Defaults to none, which produces a file that reads exactly like the pre-projects
   * ones: everything in it belongs to the default project.
   */
  projects?: readonly Project[]
}

export interface ExportProjectOptions {
  now: string
  appVersion: string
  project: Project
  /** The visible working buffer, used instead of its older stored copy when applicable. */
  visibleDocument?: StudioDocument | null
  /** See `ExportLibraryOptions.store` — the same REQUIRED-input rule applies here. */
  store: KtbExportStore
  listVersions?: (docId: string) => DocumentVersion[]
  listCuts?: (docId: string) => KtbCut[]
  readTakes?: (docId: string) => DocTakes
  readSavedLines?: () => SavedLine[]
}

/** Assemble one selected Project copy and no unrelated Library state. */
export async function exportProjectToKtb(
  repository: DocumentRepository,
  opts: ExportProjectOptions,
): Promise<KtbBundle> {
  const readVersions = opts.listVersions ?? opts.store.versions.listVersions
  const readCuts = opts.listCuts ?? opts.store.cuts.listCuts
  const readTakesForDocument = opts.readTakes ?? opts.store.takes.readTakes
  const readLines = opts.readSavedLines ?? opts.store.savedLines.readSavedLines
  const summaries = (await repository.list()).filter(
    (summary) => projectIdOf(summary) === opts.project.id,
  )
  const loaded: StudioDocument[] = []
  for (const summary of summaries) {
    const document =
      opts.visibleDocument?.id === summary.id
        ? structuredClone(opts.visibleDocument)
        : await repository.get(summary.id)
    if (document) loaded.push(document)
  }
  const [project] = reconcileProjectDocumentOrder([opts.project], loaded)
  if (!project) throw new Error('selected Project is unavailable')
  const byId = new Map(loaded.map((document) => [document.id, document]))
  const documents = project.documentIds.map((id) => byId.get(id)).filter((doc): doc is StudioDocument => Boolean(doc))
  const documentIds = new Set(documents.map((document) => document.id))
  const versions: Record<string, DocumentVersion[]> = {}
  const cuts: Record<string, KtbCut[]> = {}
  const takes: Record<string, DocTakes> = {}
  for (const document of documents) {
    const history = readVersions(document.id)
    if (history.length > 0) versions[document.id] = history
    const documentCuts = cutsForAFile(document, readCuts(document.id))
    if (documentCuts.length > 0) cuts[document.id] = documentCuts
    const documentTakes = readTakesForDocument(document.id)
    if (documentTakes.anchors.length > 0 || documentTakes.takes.length > 0) takes[document.id] = documentTakes
  }
  const materialFiles = await keptFilesOf(opts.store, documents, versions, [project])
  return validateKtbAggregate(settledForAFile({
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: opts.appVersion,
    project: { ...project, sharedMaterials: structuredClone(project.sharedMaterials) },
    documents,
    materials: structuredClone(project.sharedMaterials),
    versions,
    cuts,
    takes,
    savedLines: readLines().filter((line) => documentIds.has(line.docId)),
    ...(materialFiles ? { materialFiles } : {}),
  }))
}

/** A whole project as it was read from somewhere other than this browser's stores. */
export interface ProjectContentForKtb {
  readonly project: Project
  readonly documents: readonly StudioDocument[]
  readonly takes: Readonly<Record<string, DocTakes>>
  readonly cuts: Readonly<Record<string, readonly unknown[]>>
  readonly savedLines: readonly SavedLine[]
  readonly versions: Readonly<Record<string, readonly DocumentVersion[]>>
}

/**
 * One Project copy from a project already read whole (ACCT-8: a project of the account's
 * export, read from the server's answer). The same file `exportProjectToKtb` writes, so
 * "Add a Project Copy (.ktb)…" reads it; `materialFiles` gives each kept file's bytes.
 */
export async function ktbFromProjectContent(
  content: ProjectContentForKtb,
  opts: { appVersion: string; materialFiles: KtbExportStore['materialFiles'] },
): Promise<KtbBundle> {
  const documents = structuredClone([...content.documents])
  const documentIds = new Set(documents.map((document) => document.id))
  const versions: Record<string, DocumentVersion[]> = {}
  const cuts: Record<string, KtbCut[]> = {}
  const takes: Record<string, DocTakes> = {}
  for (const document of documents) {
    const history = content.versions[document.id] ?? []
    if (history.length > 0) versions[document.id] = structuredClone([...history])
    const documentCuts = cutsForAFile(document, (content.cuts[document.id] ?? []) as readonly KtbCut[])
    if (documentCuts.length > 0) cuts[document.id] = structuredClone(documentCuts)
    const documentTakes = content.takes[document.id]
    if (documentTakes && (documentTakes.anchors.length > 0 || documentTakes.takes.length > 0)) takes[document.id] = structuredClone(documentTakes)
  }
  const materialFiles = await keptFilesOf({ materialFiles: opts.materialFiles }, documents, versions, [content.project])
  const project = structuredClone(content.project)
  return validateKtbAggregate(settledForAFile({
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: opts.appVersion,
    project,
    documents,
    materials: structuredClone(project.sharedMaterials),
    versions,
    cuts,
    takes,
    savedLines: content.savedLines.filter((line) => documentIds.has(line.docId)),
    ...(materialFiles ? { materialFiles } : {}),
  }))
}

/**
 * Read the WHOLE library out of the live store and assemble a `.ktb` bundle. Every
 * document (in the store's order) is wrapped, in order, into one wrapper project — the
 * file's "this is one backup of everything" spine; each document's version history
 * travels alongside it keyed by document id. The bundle-level `materials`
 * (project-shared bag) is empty for now — each document already carries its own
 * materials inside it.
 *
 * The writer's own projects travel in `projects`, and every document keeps its
 * `projectId` as part of itself, so the shelves survive the trip.
 */
export async function exportLibraryToKtb(
  repository: DocumentRepository,
  opts: ExportLibraryOptions,
): Promise<KtbBundle> {
  const newId = opts.newId ?? (() => crypto.randomUUID())
  const readVersions = opts.listVersions ?? opts.store.versions.listVersions
  const readCuts = opts.listCuts ?? opts.store.cuts.listCuts
  const readTakesForDocument = opts.readTakes ?? opts.store.takes.readTakes
  const readLines = opts.readSavedLines ?? opts.store.savedLines.readSavedLines

  const summaries = await repository.list()
  const documents: StudioDocument[] = []
  const versions: Record<string, DocumentVersion[]> = {}
  const cuts: Record<string, KtbCut[]> = {}
  const takes: Record<string, DocTakes> = {}
  let project = createProject({
    id: opts.projectId ?? newId(),
    now: opts.now,
    title: opts.projectTitle ?? 'My Library',
  })

  for (const summary of summaries) {
    const doc = await repository.get(summary.id)
    if (!doc) continue
    documents.push(doc)
    project = addDocumentToProject(project, doc.id)
    const history = readVersions(doc.id)
    if (history.length > 0) versions[doc.id] = history
    const documentCuts = cutsForAFile(doc, readCuts(doc.id))
    if (documentCuts.length > 0) cuts[doc.id] = documentCuts
    const documentTakes = readTakesForDocument(doc.id)
    if (documentTakes.anchors.length > 0 || documentTakes.takes.length > 0) {
      takes[doc.id] = documentTakes
    }
  }

  const materialFiles = await keptFilesOf(opts.store, documents, versions, opts.projects ?? [])
  return settledForAFile({
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: opts.appVersion,
    project,
    documents,
    materials: [],
    versions,
    cuts,
    takes,
    savedLines: readLines(),
    projects: [...(opts.projects ?? [])],
    ...(materialFiles ? { materialFiles } : {}),
  })
}

/** Turn a project title into a safe `<name>.ktb` filename (keeps EN + AR letters/digits). */
export { suggestedKtbFileName }

/**
 * Serialize a bundle and hand it to the browser to save. Uses the File System
 * Access API's real Save dialog where it exists (Chromium); everywhere else
 * (Firefox / Safari) it falls back to a plain `<a download>` Blob. A cancelled
 * native dialog is a no-op — it does NOT fall through to a download.
 *
 * Returns whether a copy actually left the browser: `true` for a completed write
 * OR a triggered download, `false` when the writer dismissed the native dialog and
 * nothing happened. ADR 0115's automatic-backup reminder reads this to decide
 * whether a manual export counts as a real protective copy — a cancelled dialog
 * must never be recorded as one.
 */
export async function saveKtb(bundle: KtbBundle, suggestedName: string): Promise<boolean> {
  const text = serializeKtb(bundle)
  const picker = window as unknown as KtbPickerWindow
  const showSaveFilePicker = picker.showSaveFilePicker

  if (typeof showSaveFilePicker === 'function') {
    let handle: KtbFileHandle | undefined
    try {
      handle = await showSaveFilePicker({ suggestedName, types: ktbAcceptTypes() })
    } catch (err) {
      // User dismissed the Save dialog — respect that, don't force a download.
      if (isAbortError(err)) return false
      // The dialog itself failed (blocked, unsupported filesystem): fall back to download.
    }
    if (handle) {
      try {
        const writable = await handle.createWritable()
        await writable.write(text)
        await writable.close()
        return true
      } catch (err) {
        if (isAbortError(err)) return false
        // The write died AFTER the Save dialog already created the file on disk. Left
        // alone, that husk is a 0-byte `.ktb` that looks exactly like a saved copy and
        // later fails import as "empty file" (observed 2026-08-24). Remove it
        // best-effort, then fall back to the download below so the copy still lands.
        try {
          await handle.remove?.()
        } catch {
          // Even the cleanup was blocked; the import-side empty-file message covers it.
        }
      }
    }
  }

  downloadFile({ filename: suggestedName, mime: KTB_MIME, content: text })
  return true
}

/**
 * Write a `.ktb` bundle straight into a REMEMBERED directory — no dialog, no picker.
 * The automatic backup engine's own write mechanics (ADR 0115): the manual export
 * command above keeps using `saveKtb()`'s per-call Save dialog; this is the ONLY
 * other place `.ktb` bytes touch a real filesystem, and it copies `saveKtb()`'s own
 * proven try/write/catch/0-byte-husk-cleanup shape for this exact API's failure
 * modes rather than inventing a second one. Unlike `saveKtb()`, a failure here is
 * NOT swallowed into a fallback — it is rethrown so the caller can record it as a
 * failed backup rather than silently doing nothing.
 */
export async function writeKtbToDirectory(
  bundle: KtbBundle,
  directory: KtbBackupDirectory,
  fileName: string,
): Promise<void> {
  const text = serializeKtb(bundle)
  let handle: KtbFileHandle | undefined
  try {
    handle = await directory.getFileHandle(fileName, { create: true })
    const writable = await handle.createWritable()
    await writable.write(text)
    await writable.close()
  } catch (err) {
    if (handle) {
      try {
        await handle.remove?.()
      } catch {
        // Even the cleanup was blocked; the caller records the failure either way.
      }
    }
    throw err
  }
}

/* ---- filenames — reusing the manual export's own sanitizer, never a second one - */

/** The safe base name the manual export already builds (ADR 0107 territory), minus
 *  its `.ktb` extension — reused, not reimplemented, per the spec's own instruction. */
function backupBaseName(projectTitle: string): string {
  const withExtension = suggestedKtbFileName(projectTitle)
  return withExtension.slice(0, -KTB_EXTENSION.length)
}

/** "2026-08-26T14:32:05.123Z" → "2026-08-26 14-32-05" — colons are invalid in a
 *  Windows filename, and second-level granularity is what lets several same-day
 *  backups coexist for rotation to actually prune between. */
function backupTimestamp(iso: string): string {
  return iso.slice(0, 19).replace('T', ' ').replaceAll(':', '-')
}

/** The em dash `publish.ts`'s own `publishArchiveFilename` joins a date onto a
 *  title with (ADR 0086/0107 territory) — the same field-separator convention,
 *  reused rather than invented, now carrying a full timestamp instead of a date. */
const FIELD_DASH = '—'

export function suggestedBackupFileName(projectTitle: string, iso: string): string {
  return `${backupBaseName(projectTitle)} ${FIELD_DASH} ${backupTimestamp(iso)}${KTB_EXTENSION}`
}

/** What `suggestedBackupFileName` ends every dated backup with. */
const BACKUP_NAME = / — \d{4}-\d\d-\d\d \d\d-\d\d-\d\d\.ktb$/

/* ---- rotation — mirrors versionsStore.ts's own cap shape, smaller (ADR 0115) --- */

/** Whole project archive files on the writer's real disk are heavier than the
 *  in-app version history, so the cap is deliberately smaller than
 *  `versionsStore.ts`'s 50 — an owner call, open to override. */
const MAX_BACKUPS_PER_PROJECT = 5

/** Every backup filename this project's OWN prefix produced, out of everything a
 *  shared folder may hold for OTHER projects too. */
export function backupFileNamesForProject(
  allNames: readonly string[],
  projectTitle: string,
): string[] {
  const prefix = `${backupBaseName(projectTitle)} ${FIELD_DASH} `
  return allNames.filter((name) => name.startsWith(prefix) && name.endsWith(KTB_EXTENSION))
}

/**
 * PURE: which of this project's own backup filenames survive, and which are
 * pruned — newest first, oldest dropped past `keep`. The timestamp format sorts
 * correctly as a plain string (fixed-width, zero-padded, ISO-ordered fields), so
 * no date parsing is needed to rank them.
 */
export function pruneBackupFileNames(
  names: readonly string[],
  keep: number = MAX_BACKUPS_PER_PROJECT,
): { toKeep: string[]; toRemove: string[] } {
  const newestFirst = [...names].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
  return { toKeep: newestFirst.slice(0, keep), toRemove: newestFirst.slice(keep) }
}

/**
 * List this project's own backups already in the folder, and remove everything
 * past the cap. Best-effort and silent on failure: a rotation that cannot list or
 * remove files must never turn a backup that just succeeded into a reported
 * failure — a stale extra copy is a smaller problem than a false failure notice.
 */
export async function rotateProjectBackups(
  directory: BackupDirectoryHandle,
  projectTitle: string,
  keep: number = MAX_BACKUPS_PER_PROJECT,
): Promise<void> {
  const names: string[] = []
  try {
    for await (const name of directory.keys()) names.push(name)
  } catch {
    return
  }
  const { toRemove } = pruneBackupFileNames(backupFileNamesForProject(names, projectTitle), keep)
  for (const name of toRemove) {
    try {
      await directory.removeEntry(name)
    } catch {
      // Best-effort — the next successful backup's own rotation retries.
    }
  }
}

/**
 * This project's dated backups in the remembered folder, each written again without what the
 * project deleted for good (C9-4). A file the writer saved there by hand has no date of ours in
 * its name and is theirs; one that does not read is left as it is.
 */
export async function rewriteProjectBackups(directory: BackupDirectoryHandle, project: Pick<Project, 'id' | 'deletedMaterials'>): Promise<void> {
  const names: string[] = []
  for await (const name of directory.keys()) if (BACKUP_NAME.test(name)) names.push(name)
  for (const name of names) {
    const text = await (await (await directory.getFileHandle(name)).getFile()).text()
    let backup: KtbBundle
    try {
      backup = parseKtb(text)
    } catch {
      continue
    }
    if (backup.project.id !== project.id) continue
    const next = validateKtbAggregate({ ...backup, project: { ...backup.project, deletedMaterials: project.deletedMaterials } })
    if (JSON.stringify(next) !== JSON.stringify(backup)) await writeKtbToDirectory(next, directory, name)
  }
}

/** Write this project's bundle into the remembered folder, then rotate it. */
export async function writeBackupFile(
  directory: BackupDirectoryHandle,
  bundle: KtbBundle,
  projectTitle: string,
  iso: string,
): Promise<void> {
  const fileName = suggestedBackupFileName(projectTitle, iso)
  await writeKtbToDirectory(bundle, directory, fileName)
  await rotateProjectBackups(directory, projectTitle)
}

/**
 * Let the user pick a `.ktb` file and return its text (or null if they cancelled).
 * Uses the File System Access Open dialog where it exists; falls back to a hidden
 * `<input type="file">` + `FileReader` (Firefox / Safari).
 */
export async function pickAndReadKtb(): Promise<string | null> {
  const picker = window as unknown as KtbPickerWindow
  const showOpenFilePicker = picker.showOpenFilePicker

  if (typeof showOpenFilePicker === 'function') {
    try {
      const [handle] = await showOpenFilePicker({ types: ktbAcceptTypes(), multiple: false })
      if (!handle) return null
      const file = await handle.getFile()
      return await file.text()
    } catch (err) {
      if (isAbortError(err)) return null
      // Fall through to the input fallback on any other failure.
    }
  }

  return readViaFileInput()
}

/** The Firefox / Safari open path: a hidden file input read as text. Resolves null if cancelled. */
function readViaFileInput(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = KTB_EXTENSION
    input.style.display = 'none'
    input.addEventListener('change', () => {
      const file = input.files?.[0]
      input.remove()
      if (!file) {
        resolve(null)
        return
      }
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null)
      reader.onerror = () => resolve(null)
      reader.readAsText(file)
    })
    document.body.appendChild(input)
    input.click()
  })
}

export interface RemappedDocument {
  /** The document to save — brand-new top-level id and brand-new section ids. */
  document: StudioDocument
  /** Its version history, re-homed under the new id (fresh version ids, graph edges preserved). */
  versions: DocumentVersion[]
  /**
   * Re-home a section reference held by document-owned side state. It shares the
   * same map as the live document and its versions, including sections now only kept
   * in the Cuts tray.
   */
  mapSectionId: (oldId: string) => string
  /** Re-home a Held Beat id through the same map in live state, History, and Cuts. */
  mapHeldBeatId: (oldId: string) => string
  mapMaterialId: (oldId: string) => string
  mapLinkId: (oldId: string) => string
  mapCommentId: (oldId: string) => string
  mapRangeAnchorId: (oldId: string) => string
  mapPassageLinkId: (oldId: string) => string
  mapPassageMaterialAnchorId: (oldId: string) => string
  mapPassageManuscriptAnchorId: (oldId: string) => string
  /** Re-home a deliverable-owned id (a screen note, its anchor, a pronunciation row). */
  mapDeliverableId: (oldId: string) => string
  /** Re-home a breath mark's id (ADR 0091 piece 2). */
  mapBreathMarkId: (oldId: string) => string
  /**
   * Re-home a reference to one of this document's SAVED VERSIONS. Unlike every map above
   * it can answer "not here": versions are capped at 50 per document and a `.ktb` carries
   * only what the store still held, so a stamp may name a save the file does not contain
   * (ADR 0038). `undefined` means exactly that, and the caller drops the id rather than
   * minting a new one that would point at a version nobody has.
   */
  mapVersionId: (oldId: string) => string | undefined
}

/** An old id's new one, the same each time it is met. */
const freshIds = (newId: () => string, given: Map<string, string>) => (oldId: string): string => {
  const fresh = given.get(oldId) ?? newId()
  given.set(oldId, fresh)
  return fresh
}

/**
 * Re-key one imported document tree with FRESH ids. This is the heart of the
 * non-destructive guarantee: because the new document id never matches an existing
 * one, saving it can only ADD — never overwrite. A single per-document section-id
 * map is shared across the current document AND every version snapshot, so a section
 * that persisted through history keeps ONE consistent (new) id everywhere, while no
 * original id is ever reused. Version ids are freshly minted and `parentId` edges are
 * rewritten through the same map, so the version graph survives the remap intact.
 * PURE: mutates nothing, mints ids only through the injected `newId`.
 */
export function remapImportedDocument(
  document: StudioDocument,
  versions: DocumentVersion[],
  newId: () => string,
  projectIds: ReadonlyMap<string, string> = new Map(),
  /** The whole file's: a page's link may name a material of another page, or the project's own. */
  materialIds: Map<string, string> = new Map(),
): RemappedDocument {
  const newDocId = newId()
  const sectionIdMap = new Map<string, string>()
  const mapSectionId = (oldId: string): string => {
    const existing = sectionIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId()
    sectionIdMap.set(oldId, fresh)
    return fresh
  }
  // The document's shelf, re-pointed at the project this import just created. A
  // project the file never named (or the default) leaves NO key behind, so the
  // document reads as unfiled and lands in the default project — never orphaned.
  const mappedProjectId = document.projectId ? projectIds.get(document.projectId) : undefined
  // The Material↔Section links ride the SAME two maps, for the same reason the section map is
  // shared with the version snapshots: a link must still point at the section it was
  // made against, and it must be the same link in the document and in its history.
  const linkIdMap = new Map<string, string>()
  const mapLinkId = (oldId: string): string => {
    const existing = linkIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId()
    linkIdMap.set(oldId, fresh)
    return fresh
  }
  const mapMaterialId = freshIds(newId, materialIds)
  const promiseIdMap = new Map<string, string>()
  const mapPromiseId = (oldId: string): string => {
    const existing = promiseIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId()
    promiseIdMap.set(oldId, fresh)
    return fresh
  }
  const heldBeatIdMap = new Map<string, string>()
  const mapHeldBeatId = (oldId: string): string => {
    const existing = heldBeatIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId()
    heldBeatIdMap.set(oldId, fresh)
    return fresh
  }
  const commentIdMap = new Map<string, string>()
  const mapCommentId = (oldId: string): string => {
    const existing = commentIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); commentIdMap.set(oldId, fresh); return fresh
  }
  const rangeAnchorIdMap = new Map<string, string>()
  const mapRangeAnchorId = (oldId: string): string => {
    const existing = rangeAnchorIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); rangeAnchorIdMap.set(oldId, fresh); return fresh
  }
  const passageLinkIdMap = new Map<string, string>()
  const mapPassageLinkId = (oldId: string): string => {
    const existing = passageLinkIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); passageLinkIdMap.set(oldId, fresh); return fresh
  }
  const passageMaterialAnchorIdMap = new Map<string, string>()
  const mapPassageMaterialAnchorId = (oldId: string): string => {
    const existing = passageMaterialAnchorIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); passageMaterialAnchorIdMap.set(oldId, fresh); return fresh
  }
  const passageManuscriptAnchorIdMap = new Map<string, string>()
  const mapPassageManuscriptAnchorId = (oldId: string): string => {
    const existing = passageManuscriptAnchorIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); passageManuscriptAnchorIdMap.set(oldId, fresh); return fresh
  }
  // A marked passage and its anchor (ADR 0228) are memoised like the pair above, for the
  // same reason: `rekeyDoc` runs once for the live document and again for every version
  // snapshot, and the same mark must keep one identity across all of them.
  const markedPassageIdMap = new Map<string, string>()
  const mapMarkedPassageId = (oldId: string): string => {
    const existing = markedPassageIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); markedPassageIdMap.set(oldId, fresh); return fresh
  }
  const markedPassageAnchorIdMap = new Map<string, string>()
  const mapMarkedPassageAnchorId = (oldId: string): string => {
    const existing = markedPassageAnchorIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); markedPassageAnchorIdMap.set(oldId, fresh); return fresh
  }
  // Packaging option ids are memoised for the same reason link ids are: `rekeyDoc` runs
  // once for the live document and again for every version snapshot, and the PRIMARY
  // mark inside each of those must still name the same option.
  const packagingOptionIdMap = new Map<string, string>()
  const mapPackagingOptionId = (oldId: string): string => {
    const existing = packagingOptionIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); packagingOptionIdMap.set(oldId, fresh); return fresh
  }
  // Deliverable-owned ids — screen notes, their anchors, pronunciation rows — are
  // memoised for exactly the reason the packaging option ids are: `rekeyDoc` runs once
  // for the live document and again for every version snapshot, and a note must keep
  // the same identity across all of them.
  const deliverableIdMap = new Map<string, string>()
  const mapDeliverableId = (oldId: string): string => {
    const existing = deliverableIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); deliverableIdMap.set(oldId, fresh); return fresh
  }
  // Breath-mark ids (ADR 0091 piece 2), memoised for the same reason: `rekeyDoc` runs
  // once for the live document and again for every version snapshot, and a mark must
  // keep the same identity across all of them.
  const breathMarkIdMap = new Map<string, string>()
  const mapBreathMarkId = (oldId: string): string => {
    const existing = breathMarkIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); breathMarkIdMap.set(oldId, fresh); return fresh
  }
  // Translation rows (ADR 0053), memoised for the same reason: `rekeyDoc` runs once
  // for the live document and again for every version snapshot, and a language row
  // must keep the same identity across all of them.
  const translationIdMap = new Map<string, string>()
  const mapTranslationId = (oldId: string): string => {
    const existing = translationIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId(); translationIdMap.set(oldId, fresh); return fresh
  }
  // Re-key a section-id-keyed bag onto the imported copy's own sections — the same
  // unconditional walk `remapPackaging` gives `chapterLabels`, so an orphan key (a
  // section the file no longer holds) is carried, never dropped.
  const rekeySectionMap = (bag: Record<string, string>): Record<string, string> => {
    const next: Record<string, string> = {}
    for (const [sectionId, value] of Object.entries(bag)) next[mapSectionId(sectionId)] = value
    return next
  }
  const rekeyDoc = (doc: StudioDocument): StudioDocument => {
    const next: StudioDocument = {
      ...doc,
      id: newDocId,
      sections: doc.sections.map((s) => ({ ...s, id: mapSectionId(s.id), ...(s.picture !== undefined && { picture: mapMaterialId(s.picture) }) })),
      ...(doc.picture !== undefined && { picture: mapMaterialId(doc.picture) }),
    }
    if (doc.materials) {
      next.materials = doc.materials.map((material) => ({
        ...material,
        id: mapMaterialId(material.id),
      }))
    }
    if (doc.links && doc.links.length > 0) {
      next.links = remapLineage(doc.links, mapSectionId, mapLinkId).map((link) => ({
        ...link,
        materialId: mapMaterialId(link.materialId),
      }))
    }
    // The promise marks ride the same section map, for the same reason: a setup or a
    // payoff must still point at the section it was marked on. The promise ids
    // themselves are only ever referred to from inside this one document, so they need
    // no re-keying (unlike a link id, which has to match across the version snapshots).
    if (doc.promises && doc.promises.length > 0) {
      next.promises = doc.promises.map((p) => {
        const mapped: StoryPromise = {
          ...p,
          id: mapPromiseId(p.id),
          setupSectionId: mapSectionId(p.setupSectionId),
        }
        if (p.payoffSectionId !== undefined) {
          mapped.payoffSectionId = mapSectionId(p.payoffSectionId)
        }
        return mapped
      })
    }
    if (doc.heldBeats && doc.heldBeats.length > 0) {
      next.heldBeats = doc.heldBeats.map((beat) => ({
        ...beat,
        id: mapHeldBeatId(beat.id),
        sectionId: mapSectionId(beat.sectionId),
      }))
    }
    if (doc.comments && doc.comments.length > 0) {
      next.comments = doc.comments.map((comment) => ({
        ...answerMovedTo(comment, (id) => (comment.material ? mapMaterialId(id) : mapSectionId(id))),
        id: mapCommentId(comment.id),
        anchor: {
          ...comment.anchor,
          id: mapRangeAnchorId(comment.anchor.id),
          sectionId: mapSectionId(comment.anchor.sectionId),
        },
      }))
    }
    if (doc.breathMarks && doc.breathMarks.length > 0) {
      next.breathMarks = doc.breathMarks.map((mark) => ({
        ...mark,
        id: mapBreathMarkId(mark.id),
        sectionId: mapSectionId(mark.sectionId),
      }))
    }
    // The marks a writer put on a Material's passages (ADR 0228) ride the material map
    // and take fresh ids of their own, the same way the links below do: left unmapped
    // they would arrive pointing at a Material the import no longer holds.
    if (doc.markedPassages && doc.markedPassages.length > 0) {
      next.markedPassages = doc.markedPassages.map((passage) => ({
        ...passage,
        id: mapMarkedPassageId(passage.id),
        material: {
          ...passage.material,
          id: mapMarkedPassageAnchorId(passage.material.id),
          materialId: mapMaterialId(passage.material.materialId),
        },
      }))
    }
    if (doc.passageLinks && doc.passageLinks.length > 0) {
      next.passageLinks = doc.passageLinks.map((link) => ({
        ...link,
        id: mapPassageLinkId(link.id),
        material: {
          ...link.material,
          id: mapPassageMaterialAnchorId(link.material.id),
          materialId: mapMaterialId(link.material.materialId),
        },
        manuscript: {
          ...link.manuscript,
          id: mapPassageManuscriptAnchorId(link.manuscript.id),
          sectionId: mapSectionId(link.manuscript.sectionId),
        },
      }))
    }
    // Packaging rides both maps: fresh option ids (with the primary marks re-pointed
    // at them) and chapter labels re-keyed onto the imported copy's own sections.
    if (doc.packaging !== undefined) {
      next.packaging = remapPackaging(packagingOf(doc), mapPackagingOptionId, mapSectionId)
    }
    // Deliverables ride both maps too: fresh note/anchor/term ids, and every
    // section-keyed row — the shot rows, the short plans, each note's anchor —
    // re-pointed at the imported copy's own sections.
    if (doc.deliverables !== undefined) {
      next.deliverables = remapDeliverables(deliverablesOf(doc), mapDeliverableId, mapSectionId)
    }
    // Translations (ADR 0053) are keyed by section id twice over — the text per
    // section and the reviewed-source fingerprint — so both bags ride `mapSectionId`,
    // and each language row takes a fresh id like every other imported record. Left
    // unmapped they arrive keyed to sections that no longer exist and the languages
    // silently vanish from the panel (found 2026-08-24).
    if (doc.translations && doc.translations.length > 0) {
      next.translations = doc.translations.map((translation) => {
        const mapped: Translation = {
          ...translation,
          id: mapTranslationId(translation.id),
          sections: rekeySectionMap(translation.sections),
        }
        if (translation.reviewedSource !== undefined) {
          mapped.reviewedSource = rekeySectionMap(translation.reviewedSource)
        }
        return mapped
      })
    }
    // Translator notes are one more section-keyed bag, and ride the same map.
    if (doc.translatorNotes && Object.keys(doc.translatorNotes).length > 0) {
      next.translatorNotes = rekeySectionMap(doc.translatorNotes)
    }
    // The per-section birth records (ADR 0149) are keyed by this document's own section
    // ids, so the KEYS ride `mapSectionId` like the translations bags above — left keyed to
    // the old ids the markers would silently vanish (the ac2ec38 orphaned-translations
    // defect). The source pointer INSIDE each record names another document (the script)
    // and is re-keyed in the cross-document pass below, the only place the source
    // document's map is reachable.
    if (doc.sectionLinks && Object.keys(doc.sectionLinks).length > 0) {
      const remapped: Record<string, SectionLink> = {}
      for (const [sectionId, linkRecord] of Object.entries(doc.sectionLinks)) {
        remapped[mapSectionId(sectionId)] = { ...linkRecord }
      }
      next.sectionLinks = remapped
    }
    if (mappedProjectId) next.projectId = mappedProjectId
    else delete next.projectId
    return next
  }

  const remappedDocument = rekeyDoc(document)

  const versionIdMap = new Map<string, string>()
  // The one a page went out as says so by its id (`goneOut.ts`).
  for (const v of versions) versionIdMap.set(v.id, `${v.id.startsWith(WENT) ? WENT : ''}${newId()}`)
  const remappedVersions = versions.map((v) => ({
    ...v,
    id: versionIdMap.get(v.id) ?? newId(),
    docId: newDocId,
    parentId: v.parentId !== undefined ? versionIdMap.get(v.parentId) : undefined,
    snapshot: rekeyDoc(v.snapshot),
  }))

  return {
    document: remappedDocument,
    versions: remappedVersions,
    mapVersionId: (oldId: string) => versionIdMap.get(oldId),
    mapSectionId,
    mapHeldBeatId,
    mapMaterialId,
    mapLinkId,
    mapCommentId,
    mapRangeAnchorId,
    mapPassageLinkId,
    mapPassageMaterialAnchorId,
    mapPassageManuscriptAnchorId,
    mapDeliverableId,
    mapBreathMarkId,
  }
}

export interface ImportKtbOptions {
  /**
   * Where every store this import touches lives — the door, or the slice of it this
   * needs (T1-8). REQUIRED: no default to the real store lives in this file. Every
   * `append*`/`list*`/`read*`/`write*` option below still overrides ONE store at a
   * time for a test that wants to fake only that one; each still falls back to
   * `store`, never to a hardcoded real module.
   */
  store: KtbImportStore
  /** Mint an id — injectable for tests. Defaults to `crypto.randomUUID`. */
  newId?: () => string
  /** Persist a re-homed version — injectable for tests. Falls back to `store.versions.appendVersion`. */
  appendVersion?: (v: DocumentVersion) => void
  /** Read every stored version so imported version ids cannot collide with history. */
  listAllVersions?: () => readonly DocumentVersion[]
  /** Persist a re-homed Cut — injectable for tests. Defaults to the real store. */
  appendCut?: (cut: Cut) => void
  /** Read existing Cuts so fresh imported cut ids cannot collide with them. */
  listCuts?: (docId: string) => KtbCut[]
  /** Persist re-homed Takes under their fresh document id — injectable for tests. */
  writeTakes?: (docId: string, takes: DocTakes) => void
  /** Read the existing library-wide saved-lines memory before additive import. */
  readSavedLines?: () => SavedLine[]
  /** Persist the merged library-wide saved-lines memory after import. */
  writeSavedLines?: (lines: readonly SavedLine[]) => void
  /**
   * Where the file's projects are recreated. Omit it and the grouping is dropped:
   * every imported document lands in the default project, which is exactly what an
   * older `.ktb` (which carries no projects at all) does anyway.
   */
  projectRepository?: ProjectRepository
  /** Test seam: called after each durable boundary, with a stable boundary label. */
  afterWrite?: (boundary: string) => void | Promise<void>
}

export interface ImportKtbResult {
  /** How many documents were added. */
  imported: number
  /** How many NEW projects the file brought with it (the default is never recreated). */
  projectsCreated: number
  /** How many of its materials were deleted for good on this device, and were not added. */
  leftOut: number
  /** Their ids here, so a signed-in studio moves each to the account (ACCT-2). */
  projectIds: string[]
}

/** File ▸ Import: the writer chooses a file, its projects are added, and what the studio says of
 *  it; null where they chose none. */
export async function importChosenKtb(
  repository: DocumentRepository,
  opts: ImportKtbOptions,
): Promise<{ said: string; failed: boolean; projectIds: string[] } | null> {
  try {
    const text = await pickAndReadKtb()
    if (text === null) return null
    const { imported, projectsCreated, projectIds, leftOut } = await importKtbIntoLibrary(text, repository, opts)
    const into = projectsCreated > 0 ? ` into ${projectsCreated} new project${projectsCreated === 1 ? '' : 's'}` : ''
    const without = leftOut > 0 ? ` ${leftOut === 1 ? '1 material was' : `${leftOut} materials were`} left out, deleted for good before.` : ''
    return {
      said: imported > 0 ? `Imported ${imported} document${imported === 1 ? '' : 's'}${into}.${without}` : 'That file had no documents to import.',
      failed: false,
      projectIds,
    }
  } catch (err) {
    if (err instanceof KtbFormatError) return { said: err.message, failed: true, projectIds: [] }
    throw err
  }
}

async function rollbackJournal(
  journal: ImportJournal,
  repository: DocumentRepository,
  store: KtbImportStore,
  projectRepository?: ProjectRepository,
): Promise<void> {
  for (const id of journal.documentIds) await repository.delete(id)
  if (projectRepository) {
    for (const id of journal.projectIds) await projectRepository.delete(id)
  }
  store.versions.writeVersionsStateVerified(journal.versions)
  store.cuts.writeCutsStateVerified(journal.cuts)
  store.takes.writeTakesStateVerified(journal.takes)
  store.savedLines.writeSavedLinesVerified(journal.savedLines)
  store.importJournal.clearImportJournal()
}

/** Complete recovery for an interrupted Add-a-Copy before the Library is shown. */
export async function recoverPendingKtbImport(
  repository: DocumentRepository,
  store: KtbImportStore,
  projectRepository?: ProjectRepository,
): Promise<boolean> {
  const journal = store.importJournal.readImportJournal()
  if (!journal) return false
  await rollbackJournal(journal, repository, store, projectRepository)
  return true
}

/**
 * Parse `.ktb` text and ADD its contents to the library. `parseKtb` throws
 * `KtbFormatError` on a bad file — that is left to propagate so the caller can show
 * a friendly message.
 *
 * Everything is re-keyed with fresh ids — documents, sections, versions AND projects
 * (see `remapImportedDocument`) — which is what makes the import strictly additive:
 * it can only create new things, never touch or replace existing ones. Importing the
 * same file twice gives you two copies, never a silent overwrite.
 *
 * The DEFAULT project is the one exception: it is mapped to the local default rather
 * than recreated, because there is only ever one "everything else" shelf and a file
 * must not be able to add a second.
 */
export async function importKtbIntoLibrary(
  text: string,
  repository: DocumentRepository,
  opts: ImportKtbOptions,
): Promise<ImportKtbResult> {
  await recoverPendingKtbImport(repository, opts.store, opts.projectRepository)
  const rawNewId = opts.newId ?? (() => crypto.randomUUID())
  const appendVersion = opts.appendVersion ?? opts.store.versions.appendVersion
  const readAllVersions = opts.listAllVersions ?? opts.store.versions.listAllVersions
  const appendCut = opts.appendCut ?? opts.store.cuts.appendCut
  const readCuts = opts.listCuts ?? opts.store.cuts.listCuts
  const writeImportedTakes = opts.writeTakes ?? opts.store.takes.writeTakes
  const readLines = opts.readSavedLines ?? opts.store.savedLines.readSavedLines
  const writeLines = opts.writeSavedLines ?? opts.store.savedLines.writeSavedLines
  const projectRepository = opts.projectRepository

  const read = validateKtbAggregate(parseKtb(text))
  // A material deleted for good on this device does not come back in a file downloaded before (C9-4).
  const bundle = opts.store.viewState ? withoutMaterials(read, deletedOnThisDevice(opts.store.viewState)) : read
  const materialsIn = ({ documents, project }: KtbBundle) => documents.reduce((sum, document) => sum + (document.materials?.length ?? 0), project.sharedMaterials.length)
  const leftOut = materialsIn(read) - materialsIn(bundle)
  const existingDocuments = await repository.list()
  const existingLoadedDocuments = (
    await Promise.all(existingDocuments.map((document) => repository.get(document.id)))
  ).filter((document): document is StudioDocument => document !== undefined)
  const existingVersions = readAllVersions()
  const existingSavedLines = readLines()
  const reservedIds = new Set<string>([
    ...existingDocuments.map((document) => document.id),
    ...existingLoadedDocuments.flatMap((document) =>
      [
        ...(document.heldBeats ?? []).map((beat) => beat.id),
        ...(document.comments ?? []).flatMap((comment) => [comment.id, comment.anchor.id]),
        ...(document.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]),
      ],
    ),
    ...existingVersions.flatMap((version) => [
      version.id,
      ...(version.snapshot.heldBeats ?? []).map((beat) => beat.id),
      ...(version.snapshot.comments ?? []).flatMap((comment) => [comment.id, comment.anchor.id]),
      ...(version.snapshot.links ?? []).map((link) => link.id),
      ...(version.snapshot.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]),
    ]),
    ...existingSavedLines.map((line) => line.id),
    ...bundle.documents.flatMap((document) => [
      document.id,
      ...document.sections.map((section) => section.id),
      ...(document.materials ?? []).map((material) => material.id),
      ...(document.links ?? []).map((link) => link.id),
      ...(document.promises ?? []).map((promise) => promise.id),
      ...(document.heldBeats ?? []).map((beat) => beat.id),
      ...(document.comments ?? []).flatMap((comment) => [comment.id, comment.anchor.id]),
      ...(document.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]),
      ...(bundle.versions[document.id] ?? []).map((version) => version.id),
      ...(bundle.versions[document.id] ?? []).flatMap((version) =>
        (version.snapshot.heldBeats ?? []).map((beat) => beat.id),
      ),
      ...(bundle.versions[document.id] ?? []).flatMap((version) =>
        (version.snapshot.comments ?? []).flatMap((comment) => [comment.id, comment.anchor.id]),
      ),
      ...(bundle.versions[document.id] ?? []).flatMap((version) =>
        (version.snapshot.links ?? []).map((link) => link.id),
      ),
      ...(bundle.versions[document.id] ?? []).flatMap((version) =>
        (version.snapshot.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]),
      ),
    ]),
    ...Object.values(bundle.cuts ?? {}).flatMap((cuts) =>
      cuts.flatMap((cut) => [
        cut.id,
        cut.section.id,
        ...(cut.heldBeats ?? []).map((beat) => beat.id),
        ...(cut.comments ?? []).flatMap((comment) => [comment.id, comment.anchor.id]),
        ...(cut.links ?? []).map((link) => link.id),
        ...(cut.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]),
        ...(cut.deliverables?.screenNotes ?? []).flatMap((note) => [note.id, note.anchor.id]),
        ...(cut.deliverables?.terms ?? []).map((term) => term.id),
      ]),
    ),
    ...(bundle.savedLines ?? []).map((line) => line.id),
    ...bundle.project.sharedMaterials.map((material) => material.id),
    ...Object.values(bundle.takes ?? {}).flatMap((takes) => [
      ...takes.anchors.map((anchor) => anchor.id),
      ...takes.takes.map((take) => take.id),
    ]),
  ])
  for (const document of existingDocuments) {
    for (const cut of readCuts(document.id)) {
      reservedIds.add(cut.id)
      for (const beat of cut.heldBeats ?? []) reservedIds.add(beat.id)
      for (const comment of cut.comments ?? []) { reservedIds.add(comment.id); reservedIds.add(comment.anchor.id) }
      for (const link of cut.links ?? []) reservedIds.add(link.id)
      for (const link of cut.passageLinks ?? []) {
        reservedIds.add(link.id); reservedIds.add(link.material.id); reservedIds.add(link.manuscript.id)
      }
      for (const note of cut.deliverables?.screenNotes ?? []) {
        reservedIds.add(note.id); reservedIds.add(note.anchor.id)
      }
      for (const term of cut.deliverables?.terms ?? []) reservedIds.add(term.id)
    }
  }
  const sourceDocumentIds = new Set<string>()
  for (const document of bundle.documents) {
    if (sourceDocumentIds.has(document.id)) {
      throw new KtbFormatError('Invalid .ktb file: duplicate document ids cannot be imported safely.')
    }
    sourceDocumentIds.add(document.id)
  }
  for (const docId of [...Object.keys(bundle.cuts ?? {}), ...Object.keys(bundle.takes ?? {})]) {
    if (!sourceDocumentIds.has(docId)) {
      throw new KtbFormatError('Invalid .ktb file: document-owned archive state has no source document.')
    }
  }
  if (projectRepository) {
    for (const project of await projectRepository.list()) reservedIds.add(project.id)
  }
  const newId = (): string => {
    const id = rawNewId()
    if (id.length === 0 || reservedIds.has(id)) {
      throw new KtbFormatError('Could not import: a fresh id collided with existing archive state.')
    }
    reservedIds.add(id)
    return id
  }

  // 1. Plan the projects: old id → new id. Nothing is written yet, because the new
  //    projects' `documentIds` can only be filled in once the documents have their
  //    own fresh ids (step 2).
  const incoming = projectRepository ? [bundle.project] : []
  const projectIds = new Map<string, string>()
  const created: Project[] = []
  const materialIds = new Map<string, string>()
  const mapMaterialId = freshIds(newId, materialIds)
  for (const incomingProject of incoming) {
    // A shared project's link to the server (`sharedId`, S-5) stays with the copy that was
    // shared: an imported copy is a new project on this machine, never the server's.
    const { sharedId: _serverLink, ...project } = incomingProject
    const freshId = newId()
    projectIds.set(project.id, freshId)
    created.push({
      // The Notebook's own file comes back as a project: a person has one Notebook (ADR 0262).
      ...notHome(project),
      id: freshId,
      documentIds: [],
      sharedMaterials: project.sharedMaterials.map((material) => ({ ...material, id: mapMaterialId(material.id) })),
      // A fact keeps its id, which the passages linked to it name.
      ...(project.facts && { facts: project.facts.map((fact) => (fact.proof ? { ...fact, proof: { ...fact.proof, materialId: mapMaterialId(fact.proof.materialId) } } : fact)) }),
    })
  }

  // 2. Plan every document and every side record before writing anything. This keeps
  // a bad/repeated id source from leaving a partly imported library behind.
  const documentIds = new Map<string, string>()
  const remappedDocuments = new Map<
    string,
    {
      documentId: string
      mapSectionId: (oldId: string) => string
      mapHeldBeatId: (oldId: string) => string
      mapMaterialId: (oldId: string) => string
      mapLinkId: (oldId: string) => string
      mapCommentId: (oldId: string) => string
      mapRangeAnchorId: (oldId: string) => string
      mapPassageLinkId: (oldId: string) => string
      mapPassageMaterialAnchorId: (oldId: string) => string
      mapPassageManuscriptAnchorId: (oldId: string) => string
      mapDeliverableId: (oldId: string) => string
      mapBreathMarkId: (oldId: string) => string
      mapVersionId: (oldId: string) => string | undefined
    }
  >()
  const plannedDocuments: Array<{ document: StudioDocument; versions: DocumentVersion[] }> = []
  for (const doc of bundle.documents) {
    const history = bundle.versions[doc.id] ?? []
    const remapped = remapImportedDocument(
      doc,
      history,
      newId,
      projectIds,
      materialIds,
    )
    const { document, versions } = remapped
    documentIds.set(doc.id, document.id)
    remappedDocuments.set(doc.id, { documentId: document.id, ...remapped })
    plannedDocuments.push({ document, versions })
  }

  // 2b. The pointers that cross documents. Both can only be re-pointed here, after every
  // document's id, section map and VERSION map is known — `remapImportedDocument` sees one
  // document at a time and cannot reach the other end.
  //
  //  · A promoted Short names the SCRIPT and the SECTION it was cut from (ADR 0037 §4).
  //    Left alone it would still read back fine, but the studio would stop saying "already
  //    made" beside the short it came from, and the writer would promote a second copy.
  //  · A DERIVED document names the script and the script's SAVED VERSION at copy time
  //    (ADR 0038). That version id is reminted on import like every other id, so an
  //    un-remapped stamp would point at nothing and the stale-output guard would lose its
  //    "compare the two" jump — silently, which is the worst way to lose it.
  //
  // A pointer at a document the file did not carry is DROPPED rather than left dangling.
  // A derived stamp whose VERSION the file did not carry keeps the stamp and loses only
  // the id: the date is the durable half, and the sentence stays true without it.
  const bundleDocById = new Map(bundle.documents.map((d) => [d.id, d]))
  /** Every part the file holds, by its old id, with the one it is now. */
  const partNow = new Map<string, string>()
  for (const { id, sections } of [...bundle.documents, ...Object.entries(bundle.versions).flatMap(([id, held]) => held.map(({ snapshot }) => ({ id, sections: snapshot.sections }))), ...Object.entries(bundle.cuts ?? {}).map(([id, held]) => ({ id, sections: held.map(({ section }) => section) }))])
    for (const section of sections) {
      const now = remappedDocuments.get(id)?.mapSectionId(section.id)
      if (now) partNow.set(section.id, now)
    }
  const standing = (section: Section) => standingFor(section, (id) => partNow.get(id))
  for (const planned of plannedDocuments) {
    const ancestry = planned.document.ancestry
    // The section birth records' SOURCE pointers (ADR 0149) reach into the script — only
    // this pass can re-point them, having every document's section map. Re-key each through
    // the source document's map when the file carries that document AND still holds that
    // section; a source the file did not carry, or a section the script has since deleted,
    // keeps its id verbatim, so the link reads honestly as "script section removed" rather
    // than pointing at a fabricated id. This is the OTHER end of the ac2ec38 orphaned-keys
    // fix — the keys were re-pointed in `rekeyDoc`, the source pointers here.
    const sectionLinks = planned.document.sectionLinks
    if (sectionLinks && ancestry && (ancestry.kind === 'derived' || ancestry.kind === 'short')) {
      const source = remappedDocuments.get(ancestry.sourceDocumentId)
      const sourceDoc = bundleDocById.get(ancestry.sourceDocumentId)
      if (source && sourceDoc) {
        const sourceSectionIds = new Set(sourceDoc.sections.map((s) => s.id))
        const remapped: Record<string, SectionLink> = {}
        for (const [sectionId, linkRecord] of Object.entries(sectionLinks)) {
          remapped[sectionId] = sourceSectionIds.has(linkRecord.sourceSectionId)
            ? { ...linkRecord, sourceSectionId: source.mapSectionId(linkRecord.sourceSectionId) }
            : { ...linkRecord }
        }
        planned.document.sectionLinks = remapped
      }
    }
    // The idea an episode was started from is a section of the show's Ideas (ADR 0238).
    const idea = planned.document.fromIdea
    const ideas = idea && bundle.documents.find(({ sections }) => sections.some(({ id }) => id === idea))
    if (ideas) planned.document.fromIdea = remappedDocuments.get(ideas.id)?.mapSectionId(idea)
    // Its guests are documents of the show; one the file did not carry is nobody here.
    for (const held of [planned.document, ...planned.versions.map(({ snapshot }) => snapshot)]) {
      // A set's rows stand for the jokes of another page, and a joke calls back to another (ADR 0262).
      held.sections = held.sections.map(standing)
      // The set a night told; one the file did not carry keeps its name.
      if (held.toldFrom) held.toldFrom = { ...held.toldFrom, id: remappedDocuments.get(held.toldFrom.id)?.documentId ?? held.toldFrom.id }
      if (Array.isArray(held.guestIds)) held.guestIds = held.guestIds.flatMap((id) => remappedDocuments.get(id)?.documentId ?? [])
      // Nor is the creator a post goes out with (ADR 0258).
      if (held.creator !== undefined) {
        const creator = remappedDocuments.get(held.creator)?.documentId
        if (creator) held.creator = creator
        else delete held.creator
      }
      // Nor does a question hold up a page that did not come (ADR 0259 point 7).
      for (const comment of held.comments ?? []) {
        const holds = comment.holds?.flatMap((id) => remappedDocuments.get(id)?.documentId ?? [])
        if (holds?.length) comment.holds = holds
        else delete comment.holds
      }
    }
    if (ancestry?.kind === 'short') {
      const source = remappedDocuments.get(ancestry.sourceDocumentId)
      if (!source) {
        delete planned.document.ancestry
        continue
      }
      planned.document.ancestry = {
        ...ancestry,
        sourceDocumentId: source.documentId,
        sourceSectionId: source.mapSectionId(ancestry.sourceSectionId),
      }
      continue
    }
    if (ancestry?.kind === 'derived') {
      const source = remappedDocuments.get(ancestry.sourceDocumentId)
      if (!source) {
        delete planned.document.ancestry
        continue
      }
      const mappedVersionId =
        ancestry.sourceVersionId === undefined
          ? undefined
          : source.mapVersionId(ancestry.sourceVersionId)
      const next = { ...ancestry, sourceDocumentId: source.documentId }
      if (mappedVersionId === undefined) delete next.sourceVersionId
      else next.sourceVersionId = mappedVersionId
      planned.document.ancestry = next
    }
  }

  // 3. The side state has no live-document store of its own, but it is still writer
  // state. Re-home it only AFTER all document ids are known so it cannot keep an old
  // reference or attach to an existing document that happened to have the same id.
  const plannedCuts: Cut[] = []
  for (const [oldDocId, documentCuts] of Object.entries(bundle.cuts ?? {})) {
    const mapped = remappedDocuments.get(oldDocId)
    if (!mapped) continue
    for (const cut of documentCuts) {
      plannedCuts.push({
        ...cut,
        id: newId(),
        docId: mapped.documentId,
        section: { ...standing(cut.section), id: mapped.mapSectionId(cut.section.id), ...(cut.section.picture !== undefined && { picture: mapped.mapMaterialId(cut.section.picture) }) },
        ...(cut.heldBeats && cut.heldBeats.length > 0
          ? {
              heldBeats: cut.heldBeats.map((beat) => ({
                ...beat,
                id: mapped.mapHeldBeatId(beat.id),
                sectionId: mapped.mapSectionId(beat.sectionId),
              })),
            }
          : {}),
        ...(cut.comments && cut.comments.length > 0
          ? {
              comments: cut.comments.map((comment) => ({
                ...comment,
                id: mapped.mapCommentId(comment.id),
                anchor: {
                  ...comment.anchor,
                  id: mapped.mapRangeAnchorId(comment.anchor.id),
                  sectionId: mapped.mapSectionId(comment.anchor.sectionId),
                },
              })),
            }
          : {}),
        ...(cut.breathMarks && cut.breathMarks.length > 0
          ? {
              breathMarks: cut.breathMarks.map((mark) => ({
                ...mark,
                id: mapped.mapBreathMarkId(mark.id),
                sectionId: mapped.mapSectionId(mark.sectionId),
              })),
            }
          : {}),
        ...(cut.links && cut.links.length > 0
          ? {
              links: cut.links.map((link) => ({
                ...link,
                id: mapped.mapLinkId(link.id),
                materialId: mapped.mapMaterialId(link.materialId),
                sectionId: mapped.mapSectionId(link.sectionId),
              })),
            }
          : {}),
        ...(cut.passageLinks && cut.passageLinks.length > 0
          ? {
              passageLinks: cut.passageLinks.map((link) => ({
                ...link,
                id: mapped.mapPassageLinkId(link.id),
                material: {
                  ...link.material,
                  id: mapped.mapPassageMaterialAnchorId(link.material.id),
                  materialId: mapped.mapMaterialId(link.material.materialId),
                },
                manuscript: {
                  ...link.manuscript,
                  id: mapped.mapPassageManuscriptAnchorId(link.manuscript.id),
                  sectionId: mapped.mapSectionId(link.manuscript.sectionId),
                },
              })),
            }
          : {}),
        // A Cut's deliverables ride the same two maps the live record does: fresh
        // note/anchor/term ids, and the note's anchor re-pointed at the imported copy's
        // own section (which for a Cut is the cut section itself).
        ...(cut.deliverables === undefined
          ? {}
          : {
              deliverables: remapDeliverables(
                cut.deliverables,
                mapped.mapDeliverableId,
                mapped.mapSectionId,
              ),
            }),
      })
    }
  }

  const plannedTakes: Array<{ docId: string; takes: DocTakes }> = []
  for (const [oldDocId, documentTakes] of Object.entries(bundle.takes ?? {})) {
    const mapped = remappedDocuments.get(oldDocId)
    if (!mapped) continue
    plannedTakes.push({ docId: mapped.documentId, takes: {
      anchors: documentTakes.anchors.map((anchor) => ({
        ...anchor,
        sectionId:
          anchor.sectionId === null ? null : mapped.mapSectionId(anchor.sectionId),
      })),
      // Take and anchor ids are only scoped inside their document. Preserve both so
      // each Take remains attached to the same re-homed anchor.
      takes: documentTakes.takes.map((take) => ({ ...take })),
    } })
  }

  let savedLines = existingSavedLines
  for (const line of bundle.savedLines ?? []) {
    const mapped = remappedDocuments.get(line.docId)
    // A Saved Line's source must arrive in this import. Keeping an old id can make it
    // point at an unrelated destination document with that same id, so an orphan is
    // deliberately skipped rather than preserved as a false attachment.
    if (!mapped) continue
    const importedLine: SavedLine = {
      ...line,
      id: newId(),
      docId: mapped.documentId,
      sectionId: line.sectionId === null ? null : mapped.mapSectionId(line.sectionId),
    }
    savedLines = addSavedLine(savedLines, importedLine)
  }

  const plannedProjects = created.map((project) => {
    const original = incoming.find((candidate) => projectIds.get(candidate.id) === project.id)
    const orderedIds = (original?.documentIds ?? [])
      .map((oldId) => documentIds.get(oldId))
      .filter((id): id is string => id !== undefined)
    // Its folders, its pairs and what goes in the hand-off are said of its pages by their ids (ADR 0259 point 12).
    // So is what went out, and the names it went out by (point 9).
    const page = (id: string) => documentIds.get(id)
    return { ...withOutIds(withPageIds(project, page), { page, part: (id) => partNow.get(id), material: (id) => materialIds.get(id) }), documentIds: orderedIds }
  })

  // 3b. The bytes of the files the materials keep (ADR 0244 §1), decoded before anything
  // is written and kept before any document that names them is saved, so no document
  // lands pointing at bytes this device does not hold. A key already here keeps its bytes:
  // a key never names other bytes, so they are the same. A rollback leaves them, since
  // bytes no document names take room and give no wrong answer.
  const keptFiles = Object.entries(bundle.materialFiles ?? {}).map(
    ([key, file]) => [key, { type: file.type, bytes: bytesFromBase64(file.data) }] as const,
  )
  for (const [key, file] of keptFiles) await opts.store.materialFiles.putIfAbsent(key, file)

  // 4. The plan is complete. Persist a verified rollback journal BEFORE the first
  // aggregate write. Fresh ids make deleting a partly written copy safe.
  const journal: ImportJournal = {
    documentIds: plannedDocuments.map(({ document }) => document.id),
    projectIds: plannedProjects.map((project) => project.id),
    versions: opts.store.versions.readVersionsState(),
    cuts: opts.store.cuts.readCutsState(),
    takes: opts.store.takes.readTakesState(),
    savedLines: opts.store.savedLines.readSavedLines(),
  }
  opts.store.importJournal.writeImportJournal(journal)

  try {
    await opts.afterWrite?.('journal')
    for (const { document, versions } of plannedDocuments) {
      await repository.save(document)
      await opts.afterWrite?.(`document:${document.id}`)
      if (opts.appendVersion) {
        for (const version of [...versions].reverse()) appendVersion(version)
      } else {
        opts.store.versions.replaceVersionsVerified(document.id, versions)
      }
      await opts.afterWrite?.(`versions:${document.id}`)
    }

    const cutsByDocument = new Map<string, Cut[]>()
    for (const cut of plannedCuts) {
      const list = cutsByDocument.get(cut.docId) ?? []
      list.push(cut)
      cutsByDocument.set(cut.docId, list)
    }
    if (opts.appendCut) {
      for (const cut of plannedCuts) appendCut(cut)
    } else {
      for (const [docId, documentCuts] of cutsByDocument) {
        opts.store.cuts.replaceCutsVerified(docId, documentCuts)
      }
    }
    if (plannedCuts.length > 0) await opts.afterWrite?.('cuts')

    for (const { docId, takes } of plannedTakes) {
      if (opts.writeTakes) writeImportedTakes(docId, takes)
      else opts.store.takes.writeTakesVerified(docId, takes)
      await opts.afterWrite?.(`takes:${docId}`)
    }
    if (savedLines !== existingSavedLines) {
      if (opts.writeSavedLines) writeLines(savedLines)
      else opts.store.savedLines.writeSavedLinesVerified(savedLines)
      await opts.afterWrite?.('savedLines')
    }
    if (projectRepository) {
      for (const project of plannedProjects) {
        await projectRepository.save(project)
        await opts.afterWrite?.(`project:${project.id}`)
      }
    }

    // 5. Success is a read-back claim, not an absence-of-throws claim.
    for (const { document, versions } of plannedDocuments) {
      const stored = await repository.get(document.id)
      if (!stored || JSON.stringify(stored) !== JSON.stringify(document)) {
        throw new Error('imported document could not be verified')
      }
      if (
        !opts.appendVersion &&
        JSON.stringify(opts.store.versions.listVersions(document.id)) !== JSON.stringify(versions)
      ) {
        throw new Error('imported History could not be verified')
      }
    }
    if (!opts.appendCut) {
      for (const [docId, documentCuts] of cutsByDocument) {
        if (JSON.stringify(opts.store.cuts.listCuts(docId)) !== JSON.stringify(documentCuts)) {
          throw new Error('imported Cuts could not be verified')
        }
      }
    }
    if (!opts.writeTakes) {
      for (const { docId, takes } of plannedTakes) {
        if (JSON.stringify(opts.store.takes.readTakes(docId)) !== JSON.stringify(takes)) {
          throw new Error('imported Takes could not be verified')
        }
      }
    }
    if (
      !opts.writeSavedLines &&
      JSON.stringify(opts.store.savedLines.readSavedLines()) !== JSON.stringify(savedLines)
    ) {
      throw new Error('imported Saved Lines could not be verified')
    }
    if (projectRepository) {
      const stored = await projectRepository.list()
      for (const project of plannedProjects) {
        const found = stored.find((candidate) => candidate.id === project.id)
        if (!found || JSON.stringify(found) !== JSON.stringify(project)) {
          throw new Error('imported Project could not be verified')
        }
      }
    }
    opts.store.importJournal.clearImportJournal()
    return { imported: plannedDocuments.length, projectsCreated: plannedProjects.length, leftOut, projectIds: plannedProjects.map((project) => project.id) }
  } catch (error) {
    try {
      await rollbackJournal(journal, repository, opts.store, projectRepository)
    } catch {
      // Leave the journal in place so the next application start retries recovery.
    }
    throw error
  }
}
