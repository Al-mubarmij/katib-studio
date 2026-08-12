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
 * The bundle-assembly and fresh-id remap are pure and injectable (versions read /
 * append are passed in, defaulting to the real localStorage-backed store), so they
 * are unit-testable without any browser storage.
 */
import {
  addDocumentToProject,
  createProject,
  isDefaultProject,
  KTB_EXTENSION,
  KTB_MIME,
  parseKtb,
  remapLineage,
  serializeKtb,
  type DocumentRepository,
  type DocumentVersion,
  type KtbBundle,
  type Project,
  type ProjectRepository,
  type StoryPromise,
  type StudioDocument,
} from '@katib/core'
import { downloadFile } from '@/shared/download'
import { appendVersion as appendVersionToStore, listVersions as listVersionsFromStore } from './versionsStore'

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
interface KtbFileHandle {
  createWritable(): Promise<KtbWritable>
  getFile(): Promise<File>
}
interface KtbPickerWindow {
  showSaveFilePicker?: (opts: KtbSavePickerOptions) => Promise<KtbFileHandle>
  showOpenFilePicker?: (opts: KtbOpenPickerOptions) => Promise<KtbFileHandle[]>
}

/** True when the user dismissed a native file picker — treated as "do nothing", never an error. */
function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

/** The `types` filter both pickers share — a `.ktb` project file. */
function ktbAcceptTypes(): KtbAcceptType[] {
  return [{ description: 'Katib project', accept: { [KTB_MIME]: [KTB_EXTENSION] } }]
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
  /** Read a document's version history — injectable for tests. Defaults to the real store. */
  listVersions?: (docId: string) => DocumentVersion[]
  /**
   * The writer's projects, written into the file so a round-trip keeps the grouping.
   * Defaults to none, which produces a file that reads exactly like the pre-projects
   * ones: everything in it belongs to the default project.
   */
  projects?: readonly Project[]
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
  const readVersions = opts.listVersions ?? listVersionsFromStore

  const summaries = await repository.list()
  const documents: StudioDocument[] = []
  const versions: Record<string, DocumentVersion[]> = {}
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
  }

  return {
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: opts.appVersion,
    project,
    documents,
    materials: [],
    versions,
    projects: [...(opts.projects ?? [])],
  }
}

/** Turn a project title into a safe `<name>.ktb` filename (keeps EN + AR letters/digits). */
export function suggestedKtbFileName(projectTitle: string): string {
  const base = projectTitle.trim().replace(/[^\p{L}\p{N} _-]+/gu, '').trim() || 'katib-library'
  return `${base}${KTB_EXTENSION}`
}

/**
 * Serialize a bundle and hand it to the browser to save. Uses the File System
 * Access API's real Save dialog where it exists (Chromium); everywhere else
 * (Firefox / Safari) it falls back to a plain `<a download>` Blob. A cancelled
 * native dialog is a no-op — it does NOT fall through to a download.
 */
export async function saveKtb(bundle: KtbBundle, suggestedName: string): Promise<void> {
  const text = serializeKtb(bundle)
  const picker = window as unknown as KtbPickerWindow
  const showSaveFilePicker = picker.showSaveFilePicker

  if (typeof showSaveFilePicker === 'function') {
    try {
      const handle = await showSaveFilePicker({ suggestedName, types: ktbAcceptTypes() })
      const writable = await handle.createWritable()
      await writable.write(text)
      await writable.close()
      return
    } catch (err) {
      // User dismissed the Save dialog — respect that, don't force a download.
      if (isAbortError(err)) return
      // Any other failure (blocked, unsupported filesystem): fall back to download.
    }
  }

  downloadFile({ filename: suggestedName, mime: KTB_MIME, content: text })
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
  // Materials keep their own ids through an import, so that end needs no mapping.
  const linkIdMap = new Map<string, string>()
  const mapLinkId = (oldId: string): string => {
    const existing = linkIdMap.get(oldId)
    if (existing) return existing
    const fresh = newId()
    linkIdMap.set(oldId, fresh)
    return fresh
  }
  const rekeyDoc = (doc: StudioDocument): StudioDocument => {
    const next: StudioDocument = {
      ...doc,
      id: newDocId,
      sections: doc.sections.map((s) => ({ ...s, id: mapSectionId(s.id) })),
    }
    if (doc.links && doc.links.length > 0) {
      next.links = remapLineage(doc.links, mapSectionId, mapLinkId)
    }
    // The promise marks ride the same section map, for the same reason: a setup or a
    // payoff must still point at the section it was marked on. The promise ids
    // themselves are only ever referred to from inside this one document, so they need
    // no re-keying (unlike a link id, which has to match across the version snapshots).
    if (doc.promises && doc.promises.length > 0) {
      next.promises = doc.promises.map((p) => {
        const mapped: StoryPromise = { ...p, setupSectionId: mapSectionId(p.setupSectionId) }
        if (p.payoffSectionId !== undefined) {
          mapped.payoffSectionId = mapSectionId(p.payoffSectionId)
        }
        return mapped
      })
    }
    if (mappedProjectId) next.projectId = mappedProjectId
    else delete next.projectId
    return next
  }

  const remappedDocument = rekeyDoc(document)

  const versionIdMap = new Map<string, string>()
  for (const v of versions) versionIdMap.set(v.id, newId())
  const remappedVersions = versions.map((v) => ({
    ...v,
    id: versionIdMap.get(v.id) ?? newId(),
    docId: newDocId,
    parentId: v.parentId !== undefined ? versionIdMap.get(v.parentId) : undefined,
    snapshot: rekeyDoc(v.snapshot),
  }))

  return { document: remappedDocument, versions: remappedVersions }
}

export interface ImportKtbOptions {
  /** Mint an id — injectable for tests. Defaults to `crypto.randomUUID`. */
  newId?: () => string
  /** Persist a re-homed version — injectable for tests. Defaults to the real store. */
  appendVersion?: (v: DocumentVersion) => void
  /**
   * Where the file's projects are recreated. Omit it and the grouping is dropped:
   * every imported document lands in the default project, which is exactly what an
   * older `.ktb` (which carries no projects at all) does anyway.
   */
  projectRepository?: ProjectRepository
}

export interface ImportKtbResult {
  /** How many documents were added. */
  imported: number
  /** How many NEW projects the file brought with it (the default is never recreated). */
  projectsCreated: number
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
  opts: ImportKtbOptions = {},
): Promise<ImportKtbResult> {
  const newId = opts.newId ?? (() => crypto.randomUUID())
  const appendVersion = opts.appendVersion ?? appendVersionToStore
  const projectRepository = opts.projectRepository

  const bundle = parseKtb(text)

  // 1. Plan the projects: old id → new id. Nothing is written yet, because the new
  //    projects' `documentIds` can only be filled in once the documents have their
  //    own fresh ids (step 2).
  const incoming = projectRepository ? (bundle.projects ?? []) : []
  const projectIds = new Map<string, string>()
  const created: Project[] = []
  for (const project of incoming) {
    if (isDefaultProject(project.id)) continue // one default shelf, always the local one
    const freshId = newId()
    projectIds.set(project.id, freshId)
    created.push({ ...project, id: freshId, documentIds: [] })
  }

  // 2. The documents, each re-keyed and re-pointed at its new project.
  const documentIds = new Map<string, string>()
  let imported = 0
  for (const doc of bundle.documents) {
    const history = bundle.versions[doc.id] ?? []
    const { document, versions } = remapImportedDocument(doc, history, newId, projectIds)
    await repository.save(document)
    documentIds.set(doc.id, document.id)
    // The store keeps versions newest-first and prepends on append, so replay the
    // history oldest-first to land it back in newest-first order under the new id.
    for (const v of [...versions].reverse()) appendVersion(v)
    imported += 1
  }

  // 3. Now the projects can be written with their document lists re-pointed too, so
  //    the file's ORDER survives alongside its grouping.
  if (projectRepository) {
    for (const project of created) {
      const original = incoming.find((p) => projectIds.get(p.id) === project.id)
      const orderedIds = (original?.documentIds ?? [])
        .map((oldId) => documentIds.get(oldId))
        .filter((id): id is string => id !== undefined)
      await projectRepository.save({ ...project, documentIds: orderedIds })
    }
  }

  return { imported, projectsCreated: created.length }
}
