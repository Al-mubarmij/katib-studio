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
import {
  isValidIsoTimestamp,
  rangeCommentIntegrity,
  type HeldBeat,
  type MaterialItem,
  type RangeComment,
  type Section,
  type StudioDocument,
} from './document'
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
  /** Held Beats owned by the removed Section, preserved and restored with it. */
  heldBeats?: HeldBeat[]
  comments?: RangeComment[]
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

function parseHeldBeats(
  value: unknown,
  path: string,
  ownedSectionIds: ReadonlySet<string>,
): HeldBeat[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const ids = new Set<string>()
  return value.map((record, index) => {
    const beatPath = `${path}[${index}]`
    if (!isPlainObject(record)) invalidArchiveField(beatPath)
    const id = requiredString(record.id, `${beatPath}.id`)
    if (id.trim().length === 0 || ids.has(id)) invalidArchiveField(`${beatPath}.id`)
    ids.add(id)
    const sectionId = requiredString(record.sectionId, `${beatPath}.sectionId`)
    if (!ownedSectionIds.has(sectionId)) invalidArchiveField(`${beatPath}.sectionId`)
    const durationSeconds = record.durationSeconds
    if (
      typeof durationSeconds !== 'number' ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0
    ) invalidArchiveField(`${beatPath}.durationSeconds`)
    const createdAt = requiredString(record.createdAt, `${beatPath}.createdAt`)
    if (!isValidIsoTimestamp(createdAt)) invalidArchiveField(`${beatPath}.createdAt`)
    const intention = optionalString(record.intention, `${beatPath}.intention`)
    if (intention !== undefined && intention.trim().length === 0) {
      invalidArchiveField(`${beatPath}.intention`)
    }
    return {
      id,
      sectionId,
      durationSeconds,
      ...(intention === undefined ? {} : { intention }),
      createdAt,
    }
  })
}

function parseRangeComments(value: unknown, path: string, sections: readonly Section[]): RangeComment[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const commentIds = new Set<string>()
  const anchorIds = new Set<string>()
  const sectionById = new Map(sections.map((section) => [section.id, section]))
  const comments: RangeComment[] = value.map((record, index) => {
    const commentPath = `${path}[${index}]`
    if (!isPlainObject(record) || !isPlainObject(record.anchor)) invalidArchiveField(commentPath)
    const id = requiredString(record.id, `${commentPath}.id`)
    const anchorId = requiredString(record.anchor.id, `${commentPath}.anchor.id`)
    if (!id.trim() || commentIds.has(id)) invalidArchiveField(`${commentPath}.id`)
    if (!anchorId.trim() || anchorIds.has(anchorId)) invalidArchiveField(`${commentPath}.anchor.id`)
    commentIds.add(id); anchorIds.add(anchorId)
    const sectionId = requiredString(record.anchor.sectionId, `${commentPath}.anchor.sectionId`)
    const section = sectionById.get(sectionId)
    if (!section) invalidArchiveField(`${commentPath}.anchor.sectionId`)
    const start = record.anchor.start
    const end = record.anchor.end
    const quote = requiredString(record.anchor.quote, `${commentPath}.anchor.quote`)
    const prefix = requiredString(record.anchor.prefix, `${commentPath}.anchor.prefix`)
    const suffix = requiredString(record.anchor.suffix, `${commentPath}.anchor.suffix`)
    const rawAnchorState = record.anchor.state
    if (!Number.isInteger(start) || !Number.isInteger(end) || (start as number) < 0 || (end as number) <= (start as number) || (end as number) - (start as number) !== quote.length || !quote || prefix.length > 32 || suffix.length > 32 || (rawAnchorState !== 'attached' && rawAnchorState !== 'detached')) invalidArchiveField(`${commentPath}.anchor`)
    const anchorState: RangeComment['anchor']['state'] = rawAnchorState
    if (anchorState === 'attached' && ((end as number) > section.body.length || section.body.slice(start as number, end as number) !== quote)) invalidArchiveField(`${commentPath}.anchor`)
    const rawState = record.state
    if (rawState !== 'open' && rawState !== 'resolved') invalidArchiveField(`${commentPath}.state`)
    const state: RangeComment['state'] = rawState
    const createdAt = requiredString(record.createdAt, `${commentPath}.createdAt`)
    const updatedAt = requiredString(record.updatedAt, `${commentPath}.updatedAt`)
    if (!isValidIsoTimestamp(createdAt) || !isValidIsoTimestamp(updatedAt)) invalidArchiveField(`${commentPath}.updatedAt`)
    const body = requiredString(record.body, `${commentPath}.body`)
    if (!body.trim()) invalidArchiveField(`${commentPath}.body`)
    return { id, anchor: { id: anchorId, sectionId, start: start as number, end: end as number, quote, prefix, suffix, state: anchorState }, body, state, createdAt, updatedAt }
  })
  const validationDoc: StudioDocument = {
    id: 'range-validation', title: '', formatId: '', status: 'draft', sections: [...sections],
    comments, createdAt: '1970-01-01T00:00:00.000Z', updatedAt: '1970-01-01T00:00:00.000Z',
  }
  if (rangeCommentIntegrity(validationDoc).length > 0) invalidArchiveField(path)
  return comments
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
      const section = parseSection(record.section, `${path}.section`)
      const heldBeats = parseHeldBeats(record.heldBeats, `${path}.heldBeats`, new Set([section.id]))
      const comments = parseRangeComments(record.comments, `${path}.comments`, [section])
      return {
        id: requiredString(record.id, `${path}.id`),
        docId: recordDocId,
        section,
        title: requiredString(record.title, `${path}.title`),
        preview: requiredString(record.preview, `${path}.preview`),
        cutAt: requiredString(record.cutAt, `${path}.cutAt`),
        ...(heldBeats === undefined || heldBeats.length === 0 ? {} : { heldBeats }),
        ...(comments === undefined || comments.length === 0 ? {} : { comments }),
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

  const snapshotSectionIds = new Set(snapshot.sections.map((section) => section.id))
  const heldBeats = parseHeldBeats(value.heldBeats, `${path}.heldBeats`, snapshotSectionIds)
  if (heldBeats !== undefined && heldBeats.length > 0) snapshot.heldBeats = heldBeats
  const comments = parseRangeComments(value.comments, `${path}.comments`, snapshot.sections)
  if (comments !== undefined && comments.length > 0) snapshot.comments = comments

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
  if (value.ancestry !== undefined) {
    const ancestryPath = `${path}.ancestry`
    if (!isPlainObject(value.ancestry) || value.ancestry.kind !== 'duplicate') {
      invalidArchiveField(ancestryPath)
    }
    snapshot.ancestry = {
      kind: 'duplicate',
      sourceDocumentId: requiredString(value.ancestry.sourceDocumentId, `${ancestryPath}.sourceDocumentId`),
      sourceTitle: requiredString(value.ancestry.sourceTitle, `${ancestryPath}.sourceTitle`),
      duplicatedAt: requiredString(value.ancestry.duplicatedAt, `${ancestryPath}.duplicatedAt`),
    }
  }

  const sectionIds = new Set<string>()
  for (const section of snapshot.sections) {
    if (sectionIds.has(section.id)) invalidArchiveField(`${path}.sections`)
    sectionIds.add(section.id)
  }
  const materialIds = new Set<string>()
  for (const material of snapshot.materials ?? []) {
    if (materialIds.has(material.id)) invalidArchiveField(`${path}.materials`)
    materialIds.add(material.id)
  }
  const linkIds = new Set<string>()
  for (const link of snapshot.links ?? []) {
    if (
      linkIds.has(link.id) ||
      !materialIds.has(link.materialId) ||
      !sectionIds.has(link.sectionId)
    ) {
      invalidArchiveField(`${path}.links`)
    }
    linkIds.add(link.id)
  }
  const promiseIds = new Set<string>()
  for (const promise of snapshot.promises ?? []) {
    if (
      promiseIds.has(promise.id) ||
      !sectionIds.has(promise.setupSectionId) ||
      (promise.payoffSectionId !== undefined && !sectionIds.has(promise.payoffSectionId))
    ) {
      invalidArchiveField(`${path}.promises`)
    }
    promiseIds.add(promise.id)
  }
  if (rangeCommentIntegrity(snapshot).length > 0) invalidArchiveField(`${path}.comments`)
  return snapshot
}

/**
 * Validate relationships that span the complete one-Project aggregate. This is kept
 * separate from tolerant JSON parsing so older text can still receive a precise,
 * pre-write compatibility error.
 */
export function validateKtbAggregate(bundle: KtbBundle): KtbBundle {
  const project = bundle.project
  if (
    !isPlainObject(project) ||
    typeof project.id !== 'string' ||
    project.id.length === 0 ||
    typeof project.title !== 'string' ||
    typeof project.createdAt !== 'string' ||
    typeof project.updatedAt !== 'string' ||
    !Array.isArray(project.documentIds) ||
    !project.documentIds.every((id) => typeof id === 'string') ||
    !Array.isArray(project.sharedMaterials)
  ) {
    invalidArchiveField('project')
  }
  if ((bundle.projects?.length ?? 0) > 1) {
    throw new KtbFormatError('Invalid .ktb file: this archive contains more than one Project.')
  }

  const claimedIds = new Set<string>()
  const claim = (id: string, path: string): void => {
    if (!id || claimedIds.has(id)) invalidArchiveField(path)
    claimedIds.add(id)
  }
  const commentIdentityOwners = new Map<string, { documentId: string; anchorId: string }>()
  const anchorIdentityOwners = new Map<string, { documentId: string; commentId: string }>()
  const claimCommentIdentity = (documentId: string, comment: RangeComment, path: string): void => {
    const commentOwner = commentIdentityOwners.get(comment.id)
    if (commentOwner) {
      if (commentOwner.documentId !== documentId || commentOwner.anchorId !== comment.anchor.id) {
        invalidArchiveField(`${path}.id`)
      }
    } else {
      claim(comment.id, `${path}.id`)
      commentIdentityOwners.set(comment.id, { documentId, anchorId: comment.anchor.id })
    }
    const anchorOwner = anchorIdentityOwners.get(comment.anchor.id)
    if (anchorOwner) {
      if (anchorOwner.documentId !== documentId || anchorOwner.commentId !== comment.id) {
        invalidArchiveField(`${path}.anchor.id`)
      }
    } else {
      claim(comment.anchor.id, `${path}.anchor.id`)
      anchorIdentityOwners.set(comment.anchor.id, { documentId, commentId: comment.id })
    }
  }
  claim(project.id, 'project.id')
  if (
    project.sharedMaterials.length > 0 &&
    bundle.materials.length > 0 &&
    JSON.stringify(project.sharedMaterials) !== JSON.stringify(bundle.materials)
  ) {
    invalidArchiveField('materials')
  }
  const transportedShared = project.sharedMaterials.length > 0 ? project.sharedMaterials : bundle.materials
  const sharedIds = new Set<string>()
  project.sharedMaterials = transportedShared.map((value, index) => {
    const path = `project.sharedMaterials[${index}]`
    if (!isPlainObject(value)) invalidArchiveField(path)
    const material = {
      id: requiredString(value.id, `${path}.id`),
      title: requiredString(value.title, `${path}.title`),
      source: requiredString(value.source, `${path}.source`),
      body: requiredString(value.body, `${path}.body`),
    }
    if (sharedIds.has(material.id)) invalidArchiveField(`${path}.id`)
    sharedIds.add(material.id)
    claim(material.id, `${path}.id`)
    return material
  })
  bundle.materials = structuredClone(project.sharedMaterials)

  const documentIds = new Set<string>()
  const sectionIds = new Set<string>()
  const sectionIdsByDocument = new Map<string, Set<string>>()
  for (let index = 0; index < bundle.documents.length; index += 1) {
    const raw = bundle.documents[index]
    if (!raw || typeof raw.id !== 'string') invalidArchiveField(`documents[${index}]`)
    const document = parseVersionSnapshot(raw, `documents[${index}]`, raw.id)
    bundle.documents[index] = document
    if (documentIds.has(document.id)) invalidArchiveField(`documents[${index}].id`)
    documentIds.add(document.id)
    claim(document.id, `documents[${index}].id`)
    const membership = document.projectId?.trim() || (project.id === 'default' ? 'default' : project.id)
    const projectMembership = project.id === 'default' ? 'default' : project.id
    if (membership !== projectMembership) invalidArchiveField(`documents[${index}].projectId`)
    if (project.id !== 'default' && document.projectId === undefined) document.projectId = project.id
    for (const section of document.sections) {
      if (sectionIds.has(section.id)) invalidArchiveField(`documents[${index}].sections`)
      sectionIds.add(section.id)
      claim(section.id, `documents[${index}].sections`)
    }
    sectionIdsByDocument.set(document.id, new Set(document.sections.map((section) => section.id)))
    for (const material of document.materials ?? []) claim(material.id, `documents[${index}].materials`)
    for (const link of document.links ?? []) claim(link.id, `documents[${index}].links`)
    for (const promise of document.promises ?? []) claim(promise.id, `documents[${index}].promises`)
    for (const beat of document.heldBeats ?? []) claim(beat.id, `documents[${index}].heldBeats`)
    for (const comment of document.comments ?? []) {
      claimCommentIdentity(document.id, comment, `documents[${index}].comments`)
    }
  }
  const orderIds = new Set<string>()
  for (const id of project.documentIds) {
    if (orderIds.has(id) || !documentIds.has(id)) invalidArchiveField('project.documentIds')
    orderIds.add(id)
  }
  for (const document of bundle.documents) {
    if (!orderIds.has(document.id)) {
      project.documentIds.push(document.id)
      orderIds.add(document.id)
    }
  }

  for (const [docId, records] of Object.entries(bundle.versions)) {
    const versionIds = new Set(records.map((version) => version.id))
    for (const id of versionIds) claim(id, 'versions.id')
    for (const version of records) {
      if (version.parentId !== undefined && !versionIds.has(version.parentId)) {
        invalidArchiveField('versions.parentId')
      }
      for (const comment of version.snapshot.comments ?? []) {
        claimCommentIdentity(docId, comment, `versions.${docId}.snapshot.comments`)
      }
    }
  }
  for (const [docId, records] of Object.entries(bundle.cuts ?? {})) {
    if (!documentIds.has(docId)) invalidArchiveField(`cuts.${docId}`)
    const ids = new Set<string>()
    const cutCommentIds = new Set<string>()
    const cutAnchorIds = new Set<string>()
    for (const cut of records) {
      if (ids.has(cut.id)) invalidArchiveField(`cuts.${docId}`)
      ids.add(cut.id)
      claim(cut.id, `cuts.${docId}.id`)
      claim(cut.section.id, `cuts.${docId}.section.id`)
      for (const beat of cut.heldBeats ?? []) {
        if (beat.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.heldBeats.sectionId`)
        claim(beat.id, `cuts.${docId}.heldBeats.id`)
      }
      for (const comment of cut.comments ?? []) {
        if (comment.anchor.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.comments.sectionId`)
        if (cutCommentIds.has(comment.id)) invalidArchiveField(`cuts.${docId}.comments.id`)
        if (cutAnchorIds.has(comment.anchor.id)) invalidArchiveField(`cuts.${docId}.comments.anchor.id`)
        cutCommentIds.add(comment.id)
        cutAnchorIds.add(comment.anchor.id)
        claimCommentIdentity(docId, comment, `cuts.${docId}.comments`)
      }
    }
  }
  for (const [docId, takes] of Object.entries(bundle.takes ?? {})) {
    if (!documentIds.has(docId)) invalidArchiveField(`takes.${docId}`)
    const ownedSections = sectionIdsByDocument.get(docId)
    for (const anchor of takes.anchors) {
      if (anchor.sectionId !== null && !ownedSections?.has(anchor.sectionId)) {
        invalidArchiveField(`takes.${docId}.anchors.sectionId`)
      }
      claim(anchor.id, `takes.${docId}.anchors`)
    }
    for (const take of takes.takes) claim(take.id, `takes.${docId}.takes`)
  }
  for (const line of bundle.savedLines ?? []) {
    if (!documentIds.has(line.docId)) invalidArchiveField('savedLines.docId')
    if (
      line.sectionId !== null &&
      !sectionIdsByDocument.get(line.docId)?.has(line.sectionId)
    ) {
      invalidArchiveField('savedLines.sectionId')
    }
    claim(line.id, 'savedLines.id')
  }
  return bundle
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
