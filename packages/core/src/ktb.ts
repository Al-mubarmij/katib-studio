/**
 * Katib core — the `.ktb` v1 portable project file (ADR 0012).
 *
 * `.ktb` is a portable project *file* — for save-a-copy / backup / move-between-
 * machines / hand-off / interchange — NEVER the live editing surface (that stays
 * IndexedDB, ADR 0011). v1 is a SINGLE JSON file: zero new dependencies,
 * human-diffable, validated by `ktbFormatVersion`. The v2 ZIP bundle arrives only
 * when binary assets land (Phase 3) and is deliberately OUT OF SCOPE here.
 *
 * PURE: no `Date`, no DOM, no fs. Timestamps and `appVersion` arrive inside the
 * objects; the browser I/O (File System Access / download) is wired in the UI
 * layer later. These functions only turn a bundle into a string and back.
 */
import { type MaterialItem, type Section, type StudioDocument } from './document'
import { type SavedLine } from './craft'
import { type Project } from './project'
import { type DocTakes } from './takes'
import { type DocumentVersion } from './version'

/** The only `.ktb` format version this build reads/writes. v2 (ZIP) is a later step. */
export const KTB_FORMAT_VERSION = 1
/** The v1 (single-JSON) media type. v2 will be `application/vnd.katib.project+zip`. */
export const KTB_MIME = 'application/vnd.katib.project+json'
/** The file extension for a saved project. */
export const KTB_EXTENSION = '.ktb'

/**
 * A section kept in the Cuts tray. The live store owns its retention policy; the
 * portable format only needs the durable record so an archive can bring it back.
 */
export interface KtbCut {
  id: string
  docId: string
  section: Section
  title: string
  preview: string
  cutAt: string
}

/**
 * The whole portable project, self-describing and format-versioned. `documents`
 * are in project order; `versions` is keyed by document id (each doc's version
 * history travels inside the file). `materials` is the project-shared bag.
 */
export interface KtbBundle {
  ktbFormatVersion: 1
  app: 'katib-studio'
  /** The Katib version that wrote the file — informational; carried through untouched. */
  appVersion: string
  project: Project
  documents: StudioDocument[]
  materials: MaterialItem[]
  versions: Record<string, DocumentVersion[]>
  /**
   * Optional v1 additions. Older readers ignore these keys, and older files read as
   * empty records, so archive completeness can improve without breaking v1 files.
   */
  cuts?: Record<string, KtbCut[]>
  takes?: Record<string, DocTakes>
  savedLines?: SavedLine[]
  /**
   * The GROUPING inside the file: the writer's own projects, so a round-trip brings
   * back the same shelves and not one undifferentiated pile. Each document says which
   * one it belongs to through its own `projectId`, so this list only needs to carry
   * the NAMES (and their order).
   *
   * OPTIONAL, and read tolerantly: a `.ktb` written before projects existed simply has
   * no `projects`, and every document in it lands in the default project — the same
   * rule the live library already applies to a document with no `projectId`. `parseKtb`
   * always fills this in (with `[]` when it is absent), so readers need no guard.
   */
  projects?: Project[]
}

/**
 * Thrown when text handed to `parseKtb` is not a valid `.ktb` v1 file — not JSON,
 * the wrong (or missing) `ktbFormatVersion`, or missing the `project`/`documents`.
 * A typed error so callers can tell "bad file" from an unexpected crash.
 */
export class KtbFormatError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'KtbFormatError'
  }
}

/**
 * Recursively rebuild `value` with every object's keys sorted, leaving arrays in
 * place (their order is meaningful — documentIds, sections, versions). This makes
 * the serialized output STABLE: two value-equal bundles produce byte-identical
 * text regardless of the order their keys were inserted in — so `.ktb` files diff
 * cleanly.
 */
function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep)
  if (value !== null && typeof value === 'object') {
    const source = value as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(source).sort()) {
      out[key] = sortKeysDeep(source[key])
    }
    return out
  }
  return value
}

/**
 * Serialize a bundle to the `.ktb` v1 file text — deterministic, stable
 * (key-sorted) and pretty-printed with a 2-space indent. Pure: no clock, no I/O.
 */
export function serializeKtb(bundle: KtbBundle): string {
  return JSON.stringify(sortKeysDeep(bundle), null, 2)
}

/** True for a plain (non-array, non-null) object. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function invalidArchiveField(path: string): never {
  throw new KtbFormatError(`Invalid .ktb file: "${path}" has an invalid shape.`)
}

function requiredString(value: unknown, path: string): string {
  if (typeof value !== 'string') invalidArchiveField(path)
  return value
}

function optionalString(value: unknown, path: string): string | undefined {
  if (value === undefined) return undefined
  return requiredString(value, path)
}

/** One exact record shape, shared by live imported documents and History snapshots. */
function parseImportRecord(value: unknown, path: string): NonNullable<StudioDocument['importRecord']> {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const kind = value.kind
  const sourceTrail = value.sourceTrail
  const sourceFormat = value.sourceFormat
  if (
    kind !== 'back-catalogue' ||
    sourceTrail !== 'unknown' ||
    (sourceFormat !== 'txt' && sourceFormat !== 'markdown')
  ) {
    invalidArchiveField(path)
  }
  return {
    kind,
    sourceTrail,
    sourceFormat,
    originalFilename: requiredString(value.originalFilename, `${path}.originalFilename`),
    importedAt: requiredString(value.importedAt, `${path}.importedAt`),
  }
}

function parseSection(value: unknown, path: string): Section {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const section: Section = {
    id: requiredString(value.id, `${path}.id`),
    title: requiredString(value.title, `${path}.title`),
    body: requiredString(value.body, `${path}.body`),
  }
  const role = optionalString(value.role, `${path}.role`)
  if (role !== undefined) section.role = role
  if (value.threads !== undefined) {
    if (!Array.isArray(value.threads) || !value.threads.every((thread) => typeof thread === 'string')) {
      invalidArchiveField(`${path}.threads`)
    }
    section.threads = [...value.threads]
  }
  if (value.reel !== undefined) {
    if (value.reel !== true) invalidArchiveField(`${path}.reel`)
    section.reel = true
  }
  const intention = optionalString(value.intention, `${path}.intention`)
  if (intention !== undefined) section.intention = intention
  const obstacle = optionalString(value.obstacle, `${path}.obstacle`)
  if (obstacle !== undefined) section.obstacle = obstacle
  return section
}

function parseCuts(value: unknown): Record<string, KtbCut[]> {
  if (value === undefined) return {}
  if (!isPlainObject(value)) invalidArchiveField('cuts')
  const cuts: Record<string, KtbCut[]> = {}
  for (const [docId, records] of Object.entries(value)) {
    if (!Array.isArray(records)) invalidArchiveField(`cuts.${docId}`)
    cuts[docId] = records.map((record, index) => {
      const path = `cuts.${docId}[${index}]`
      if (!isPlainObject(record)) invalidArchiveField(path)
      const recordDocId = requiredString(record.docId, `${path}.docId`)
      if (recordDocId !== docId) invalidArchiveField(`${path}.docId`)
      return {
        id: requiredString(record.id, `${path}.id`),
        docId: recordDocId,
        section: parseSection(record.section, `${path}.section`),
        title: requiredString(record.title, `${path}.title`),
        preview: requiredString(record.preview, `${path}.preview`),
        cutAt: requiredString(record.cutAt, `${path}.cutAt`),
      }
    })
  }
  return cuts
}

function parseTakes(value: unknown): Record<string, DocTakes> {
  if (value === undefined) return {}
  if (!isPlainObject(value)) invalidArchiveField('takes')
  const takesByDocument: Record<string, DocTakes> = {}
  for (const [docId, record] of Object.entries(value)) {
    const path = `takes.${docId}`
    if (!isPlainObject(record) || !Array.isArray(record.anchors) || !Array.isArray(record.takes)) {
      invalidArchiveField(path)
    }
    const anchorIds = new Set<string>()
    const anchors = record.anchors.map((anchor, index) => {
      const anchorPath = `${path}.anchors[${index}]`
      if (!isPlainObject(anchor)) invalidArchiveField(anchorPath)
      const id = requiredString(anchor.id, `${anchorPath}.id`)
      if (anchorIds.has(id)) invalidArchiveField(`${anchorPath}.id`)
      anchorIds.add(id)
      const sectionId = anchor.sectionId
      if (sectionId !== null && typeof sectionId !== 'string') {
        invalidArchiveField(`${anchorPath}.sectionId`)
      }
      return { id, sectionId, text: requiredString(anchor.text, `${anchorPath}.text`) }
    })
    const takeIds = new Set<string>()
    const takes = record.takes.map((take, index) => {
      const takePath = `${path}.takes[${index}]`
      if (!isPlainObject(take)) invalidArchiveField(takePath)
      const id = requiredString(take.id, `${takePath}.id`)
      if (takeIds.has(id)) invalidArchiveField(`${takePath}.id`)
      takeIds.add(id)
      const anchorId = requiredString(take.anchorId, `${takePath}.anchorId`)
      if (!anchorIds.has(anchorId)) invalidArchiveField(`${takePath}.anchorId`)
      const state: 'kept' | 'cut' =
        take.state === 'kept' ? 'kept' : take.state === 'cut' ? 'cut' : invalidArchiveField(`${takePath}.state`)
      return {
        id,
        anchorId,
        text: requiredString(take.text, `${takePath}.text`),
        preview: requiredString(take.preview, `${takePath}.preview`),
        createdAt: requiredString(take.createdAt, `${takePath}.createdAt`),
        state,
      }
    })
    takesByDocument[docId] = { anchors, takes }
  }
  return takesByDocument
}

function parseSavedLines(value: unknown): SavedLine[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) invalidArchiveField('savedLines')
  const ids = new Set<string>()
  return value.map((line, index) => {
    const path = `savedLines[${index}]`
    if (!isPlainObject(line)) invalidArchiveField(path)
    const id = requiredString(line.id, `${path}.id`)
    if (ids.has(id)) invalidArchiveField(`${path}.id`)
    ids.add(id)
    const sectionId = line.sectionId
    if (sectionId !== null && typeof sectionId !== 'string') {
      invalidArchiveField(`${path}.sectionId`)
    }
    return {
      id,
      text: requiredString(line.text, `${path}.text`),
      docId: requiredString(line.docId, `${path}.docId`),
      docTitle: requiredString(line.docTitle, `${path}.docTitle`),
      sectionId,
      sectionTitle: requiredString(line.sectionTitle, `${path}.sectionTitle`),
      savedAt: requiredString(line.savedAt, `${path}.savedAt`),
    }
  })
}

/** Validate the complete document shape stored inside a restorable version snapshot. */
function parseVersionSnapshot(value: unknown, path: string, expectedDocumentId: string): StudioDocument {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const id = requiredString(value.id, `${path}.id`)
  if (id !== expectedDocumentId) invalidArchiveField(`${path}.id`)
  const status = value.status
  if (status !== 'draft' && status !== 'revised' && status !== 'final') {
    invalidArchiveField(`${path}.status`)
  }
  if (!Array.isArray(value.sections)) invalidArchiveField(`${path}.sections`)

  const snapshot: StudioDocument = {
    id,
    title: requiredString(value.title, `${path}.title`),
    formatId: requiredString(value.formatId, `${path}.formatId`),
    status,
    sections: value.sections.map((section, index) => parseSection(section, `${path}.sections[${index}]`)),
    createdAt: requiredString(value.createdAt, `${path}.createdAt`),
    updatedAt: requiredString(value.updatedAt, `${path}.updatedAt`),
  }

  const notes = optionalString(value.notes, `${path}.notes`)
  if (notes !== undefined) snapshot.notes = notes
  const projectId = optionalString(value.projectId, `${path}.projectId`)
  if (projectId !== undefined) snapshot.projectId = projectId
  if (value.importRecord !== undefined) snapshot.importRecord = parseImportRecord(value.importRecord, `${path}.importRecord`)
  if (value.beatSheet !== undefined) {
    if (!Array.isArray(value.beatSheet) || !value.beatSheet.every((beat) => typeof beat === 'string')) {
      invalidArchiveField(`${path}.beatSheet`)
    }
    snapshot.beatSheet = [...value.beatSheet]
  }
  if (value.materials !== undefined) {
    if (!Array.isArray(value.materials)) invalidArchiveField(`${path}.materials`)
    snapshot.materials = value.materials.map((material, index) => {
      const materialPath = `${path}.materials[${index}]`
      if (!isPlainObject(material)) invalidArchiveField(materialPath)
      return {
        id: requiredString(material.id, `${materialPath}.id`),
        title: requiredString(material.title, `${materialPath}.title`),
        source: requiredString(material.source, `${materialPath}.source`),
        body: requiredString(material.body, `${materialPath}.body`),
      }
    })
  }
  if (value.links !== undefined) {
    if (!Array.isArray(value.links)) invalidArchiveField(`${path}.links`)
    snapshot.links = value.links.map((link, index) => {
      const linkPath = `${path}.links[${index}]`
      if (!isPlainObject(link)) invalidArchiveField(linkPath)
      const note = optionalString(link.note, `${linkPath}.note`)
      return {
        id: requiredString(link.id, `${linkPath}.id`),
        materialId: requiredString(link.materialId, `${linkPath}.materialId`),
        sectionId: requiredString(link.sectionId, `${linkPath}.sectionId`),
        ...(note === undefined ? {} : { note }),
        createdAt: requiredString(link.createdAt, `${linkPath}.createdAt`),
      }
    })
  }
  if (value.promises !== undefined) {
    if (!Array.isArray(value.promises)) invalidArchiveField(`${path}.promises`)
    snapshot.promises = value.promises.map((promise, index) => {
      const promisePath = `${path}.promises[${index}]`
      if (!isPlainObject(promise)) invalidArchiveField(promisePath)
      const payoffSectionId = optionalString(promise.payoffSectionId, `${promisePath}.payoffSectionId`)
      return {
        id: requiredString(promise.id, `${promisePath}.id`),
        setupSectionId: requiredString(promise.setupSectionId, `${promisePath}.setupSectionId`),
        setupText: requiredString(promise.setupText, `${promisePath}.setupText`),
        ...(payoffSectionId === undefined ? {} : { payoffSectionId }),
        createdAt: requiredString(promise.createdAt, `${promisePath}.createdAt`),
      }
    })
  }
  return snapshot
}

/** Strictly parse history because import re-keys every nested snapshot before writing. */
function parseVersions(value: unknown, documentIds: ReadonlySet<string>): Record<string, DocumentVersion[]> {
  if (value === undefined) return {}
  if (!isPlainObject(value)) invalidArchiveField('versions')
  const versionsByDocument: Record<string, DocumentVersion[]> = {}
  const versionIds = new Set<string>()
  for (const [docId, records] of Object.entries(value)) {
    const path = `versions.${docId}`
    if (!documentIds.has(docId) || !Array.isArray(records)) invalidArchiveField(path)
    versionsByDocument[docId] = records.map((record, index) => {
      const versionPath = `${path}[${index}]`
      if (!isPlainObject(record)) invalidArchiveField(versionPath)
      const id = requiredString(record.id, `${versionPath}.id`)
      if (versionIds.has(id)) invalidArchiveField(`${versionPath}.id`)
      versionIds.add(id)
      const recordDocId = requiredString(record.docId, `${versionPath}.docId`)
      if (recordDocId !== docId) invalidArchiveField(`${versionPath}.docId`)
      const parentId = optionalString(record.parentId, `${versionPath}.parentId`)
      const wordCount = record.wordCount
      if (typeof wordCount !== 'number' || !Number.isFinite(wordCount) || wordCount < 0) {
        invalidArchiveField(`${versionPath}.wordCount`)
      }
      return {
        id,
        docId: recordDocId,
        label: requiredString(record.label, `${versionPath}.label`),
        createdAt: requiredString(record.createdAt, `${versionPath}.createdAt`),
        wordCount,
        ...(parentId === undefined ? {} : { parentId }),
        snapshot: parseVersionSnapshot(record.snapshot, `${versionPath}.snapshot`, docId),
      }
    })
  }
  return versionsByDocument
}

/**
 * Parse + VALIDATE `.ktb` v1 file text into a `KtbBundle`. Throws `KtbFormatError`
 * on: text that is not JSON; a top level that is not an object; a
 * `ktbFormatVersion` that is missing or not exactly `1` (the forward-compat gate —
 * an unknown FUTURE version is rejected, never silently accepted); a missing
 * `project` or `documents`. The optional arrays are tolerant: an absent
 * `materials` defaults to `[]`, an absent `versions` to `{}`, and an absent
 * `projects` to `[]` (an older file with no grouping — everything in it belongs to
 * the default project). The later optional v1 archive fields follow the same rule:
 * absent Cuts, Takes, or Saved Lines read as empty rather than rejecting a valid
 * older backup.
 */
export function parseKtb(text: string): KtbBundle {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new KtbFormatError('Not a valid .ktb file: the contents are not valid JSON.')
  }
  if (!isPlainObject(raw)) {
    throw new KtbFormatError('Not a valid .ktb file: expected a JSON object at the top level.')
  }
  if (raw.ktbFormatVersion !== KTB_FORMAT_VERSION) {
    throw new KtbFormatError(
      `Unsupported .ktb format version: this build reads version ${KTB_FORMAT_VERSION}, ` +
        `but the file says ${JSON.stringify(raw.ktbFormatVersion)}.`,
    )
  }
  if (!isPlainObject(raw.project)) {
    throw new KtbFormatError('Invalid .ktb file: it is missing the "project".')
  }
  if (!Array.isArray(raw.documents)) {
    throw new KtbFormatError('Invalid .ktb file: it is missing the "documents" list.')
  }

  const documentIds = new Set(
    raw.documents
      .filter(isPlainObject)
      .map((document) => document.id)
      .filter((id): id is string => typeof id === 'string'),
  )
  const documents = raw.documents.map((value, index) => {
    if (!isPlainObject(value)) return value as unknown as StudioDocument
    // The v1 parser remains tolerant of older live-document fields, but this one
    // claimed structured fact must be valid wherever it appears.
    if (value.importRecord === undefined) return value as unknown as StudioDocument
    return {
      ...value,
      importRecord: parseImportRecord(value.importRecord, `documents[${index}].importRecord`),
    } as unknown as StudioDocument
  })

  return {
    ktbFormatVersion: KTB_FORMAT_VERSION,
    app: 'katib-studio',
    appVersion: typeof raw.appVersion === 'string' ? raw.appVersion : '',
    project: raw.project as unknown as Project,
    documents,
    materials: Array.isArray(raw.materials) ? (raw.materials as unknown as MaterialItem[]) : [],
    versions: parseVersions(raw.versions, documentIds),
    cuts: parseCuts(raw.cuts),
    takes: parseTakes(raw.takes),
    savedLines: parseSavedLines(raw.savedLines),
    projects: Array.isArray(raw.projects) ? (raw.projects as unknown as Project[]) : [],
  }
}
