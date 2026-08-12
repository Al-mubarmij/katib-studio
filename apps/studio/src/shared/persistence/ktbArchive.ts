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
 * The IndexedDB schema is untouched: the whole current library is treated as one
 * default project (the projects store / library-by-project UI is a later step).
 *
 * The bundle-assembly and fresh-id remap are pure and injectable (versions read /
 * append are passed in, defaulting to the real localStorage-backed store), so they
 * are unit-testable without any browser storage.
 */
import {
  addDocumentToProject,
  createProject,
  KTB_EXTENSION,
  KTB_MIME,
  parseKtb,
  serializeKtb,
  type DocumentRepository,
  type DocumentVersion,
  type KtbBundle,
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
}

/**
 * Read the WHOLE library out of the live store and assemble a `.ktb` bundle. Every
 * document (in the store's order) is wrapped, in order, into one default project;
 * each document's version history travels alongside it keyed by document id. The
 * bundle-level `materials` (project-shared bag) is empty for now — each document
 * already carries its own materials inside it.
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
  const rekeyDoc = (doc: StudioDocument): StudioDocument => ({
    ...doc,
    id: newDocId,
    sections: doc.sections.map((s) => ({ ...s, id: mapSectionId(s.id) })),
  })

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
}

/**
 * Parse `.ktb` text and ADD its documents to the library. `parseKtb` throws
 * `KtbFormatError` on a bad file — that is left to propagate so the caller can show
 * a friendly message. Each document is re-keyed with fresh ids (see
 * `remapImportedDocument`) before it is saved, which is what makes the import
 * strictly additive: it can only create new documents, never touch existing ones.
 * Returns how many documents were imported.
 */
export async function importKtbIntoLibrary(
  text: string,
  repository: DocumentRepository,
  opts: ImportKtbOptions = {},
): Promise<{ imported: number }> {
  const newId = opts.newId ?? (() => crypto.randomUUID())
  const appendVersion = opts.appendVersion ?? appendVersionToStore

  const bundle = parseKtb(text)
  let imported = 0
  for (const doc of bundle.documents) {
    const history = bundle.versions[doc.id] ?? []
    const { document, versions } = remapImportedDocument(doc, history, newId)
    await repository.save(document)
    // The store keeps versions newest-first and prepends on append, so replay the
    // history oldest-first to land it back in newest-first order under the new id.
    for (const v of [...versions].reverse()) appendVersion(v)
    imported += 1
  }
  return { imported }
}
