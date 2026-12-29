/**
 * A shared project read back into the studio's own shapes, and the record changes that write
 * the studio's changes to it (S-6a; ADR 0236 §4, "Each device's copy"). `seed.ts` says once
 * where each field of a project lives on the server; this file is its exact inverse, by the
 * same rule, so a project seeded and read back is the project it was (`read.test.ts` here, and
 * the studio's round trip through the real canvas, `pages/share/sharedManuscript.test.ts`).
 *
 * READING goes through `RecordsView`, the two questions a `SharedProjectClient` answers
 * (`record`, `recordIds`) and a plain set of collections answers too (`collectionsView`). A
 * document's manuscript is read by the caller off the canvas's own document (the studio's
 * `snapshotProse`), as `seed.ts` has the caller build it.
 *
 *  - An element comes back whole: the properties `seed.ts` added (`documentId`, `order`, and a
 *    take's `kind`) are dropped, and a list is in `order`. A comment's replies, one property
 *    each, come back as its list (S-9, `commentFromRecord`). A record's id is never read for an
 *    element: an element's identity is its own `id`, inside it.
 *  - A property holding `null` is one that was removed, and reads as absent: JSON has no
 *    `undefined`, and RFC 7396 (JSON Merge Patch) reads `null` the same way. The exceptions
 *    are the fields whose own type holds `null` as a value (`NULL_HOLDING`).
 *  - The project's documents are `projectDocuments`, in `order`. A record there names its
 *    document by `documentId`, or by its own id when `seed.ts` wrote it.
 *
 * WRITING. The `*Changes` functions answer the record changes that make the server's records
 * match a value the studio changed, and nothing when they already do:
 *
 *  - A changed property is set; a removed one is set to `null`.
 *  - A new element gets a record of its own under a key no record has had (`newKey`). The
 *    server keeps a deleted id deleted for good (`records.ts`, the tombstone), so a comment
 *    deleted and brought back by Undo needs a new record to come back in.
 *  - A moved element keeps its record and gets a new `order` between its neighbours
 *    (fractional indexing, `orderKey.ts`); the elements that did not move keep theirs.
 *  - The `document` record and a section's record in `sections` are never deleted, so a
 *    document in the Trash or a section that was cut can come back. A document leaves the
 *    project when its entry in `projectDocuments` goes (`removeDocumentChanges`).
 *
 * Pure: no I/O, no clock; the one source of fresh keys is the caller's `newKey`.
 */

import type { SavedLine } from '../craft'
import type { DeletedMaterial } from '../deleteForGood'
import type { MaterialItem, RangeComment, Section, StudioDocument } from '../document'
import type { HandOver, OutPage } from '../handOver'
import { isFact, type Fact } from '../projectFacts'
import type { Project } from '../project'
import type { DocTakes, Take, TakeAnchor } from '../takes'
import {
  commentFromRecord,
  commentToRecord,
  DELETED_MATERIALS_COLLECTION,
  FACT_COMMENTS,
  factCommentToRecord,
  FACTS_COLLECTION,
  HAND_OVERS_COLLECTION,
  WENT_OUT_COLLECTION,
  metadataFromRecord,
  DOCUMENT_ARRAY_COLLECTIONS,
  DOCUMENT_COLLECTION,
  DOCUMENT_FIELD_HOMES,
  PROJECT_COLLECTION,
  PROJECT_DOCUMENTS_COLLECTION,
  PROJECT_FIELD_HOMES,
  projectToRecord,
  PROJECT_MATERIALS_COLLECTION,
  SECTIONS_COLLECTION,
} from './collections'
import { orderKeyBetween } from './orderKey'
import type { RecordOp, RecordProperties } from './records'
import { documentRecordId, recordFields, sectionExtras, SECTION_MANUSCRIPT_FIELDS, versionRecord, type LocalProjectContent, type StoredElement } from './seed'

/** The two questions everything here asks of the records. */
export interface RecordsView {
  record(collection: string, id: string): RecordProperties | undefined
  recordIds(collection: string): string[]
}

/** A plain set of collections (a seed, a project frame's records) as a `RecordsView`. */
export function collectionsView(collections: Readonly<Record<string, Readonly<Record<string, RecordProperties>>>>): RecordsView {
  return {
    record: (collection, id) => collections[collection]?.[id],
    recordIds: (collection) => Object.keys(collections[collection] ?? {}),
  }
}

/** A section as its manuscript holds it: what the canvas's own document carries. */
export type ManuscriptSection = Pick<Section, 'id' | 'title' | 'body'> & Partial<Pick<Section, 'role' | 'marks' | 'paragraphDirections'>>

/** A document's manuscript, read off the canvas: its title and its sections. */
export interface Manuscript {
  readonly title: string
  readonly sections: readonly ManuscriptSection[]
}

/** The fields whose own type holds `null` as a value: a `null` there is kept. */
const NULL_HOLDING: Readonly<Record<string, readonly string[]>> = {
  takes: ['sectionId', 'currentId'],
  savedLines: ['sectionId'],
}

/** What `seed.ts` adds to an element of a document's list, dropped on the way back. */
const ADDED_TO_ELEMENT = ['documentId', 'order'] as const

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

/** A record's properties with the removed ones gone and `drop` left out. */
function present(collection: string, properties: RecordProperties, drop: readonly string[] = []): Record<string, unknown> {
  const holding = NULL_HOLDING[collection] ?? []
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(properties)) {
    if (drop.includes(key)) continue
    if (value === null && !holding.includes(key)) continue
    out[key] = value
  }
  return out
}

interface Entry {
  readonly id: string
  readonly order: string
  readonly properties: RecordProperties
}

/** A collection's records in order, or only those of one document. */
function entries(view: RecordsView, collection: string, documentId?: string): Entry[] {
  const out: Entry[] = []
  for (const id of view.recordIds(collection)) {
    const properties = view.record(collection, id)
    if (!properties) continue
    if (documentId !== undefined && properties.documentId !== documentId) continue
    out.push({ id, order: typeof properties.order === 'string' ? properties.order : '', properties })
  }
  return out.sort((a, b) => compare(a.order, b.order) || compare(a.id, b.id))
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/** The id of the project's own record: the project's id on the machine it was shared from. */
export function sharedProjectRecordId(view: RecordsView): string | null {
  return view.recordIds(PROJECT_COLLECTION).sort(compare)[0] ?? null
}

/** The document an entry in `projectDocuments` names. */
function entryDocumentId(entry: Entry): string {
  return typeof entry.properties.documentId === 'string' ? entry.properties.documentId : entry.id
}

/** The project's documents, in the project's order, each once. */
export function projectDocumentIds(view: RecordsView): string[] {
  const ids: string[] = []
  const seen = new Set<string>()
  for (const entry of entries(view, PROJECT_DOCUMENTS_COLLECTION)) {
    const id = entryDocumentId(entry)
    if (seen.has(id)) continue
    seen.add(id)
    ids.push(id)
  }
  return ids
}

/** What a project holds, as its card in the library says it. */
export interface ProjectContents {
  /** How many documents are in it; one deleted inside it is not. */
  readonly documentCount: number
  /** The newest of its documents' own change times, when it was last worked on; `null` with no
   *  documents, since there is nothing to read it from (the library's own rule for its cards). */
  readonly lastWorkedAt: string | null
  /** How many of them went out from the Notebook, where any did (`StudioDocument.publishedAt`). */
  readonly publishedCount?: number
}

/** What the project holds: its documents, and when one of them last changed (ACCT-3). */
export function projectContents(view: RecordsView): ProjectContents {
  const ids = projectDocumentIds(view)
  let lastWorkedAt: string | null = null
  let publishedCount = 0
  for (const id of ids) {
    const record = view.record(DOCUMENT_COLLECTION, id)
    const at = record?.updatedAt
    if (record?.publishedAt !== undefined) publishedCount += 1
    if (typeof at === 'string' && (lastWorkedAt === null || at > lastWorkedAt)) lastWorkedAt = at
  }
  return { documentCount: ids.length, lastWorkedAt, ...(publishedCount > 0 && { publishedCount }) }
}

/** The materials deleted for good, the first one first. */
export function readDeletedMaterials(view: RecordsView): DeletedMaterial[] {
  return view
    .recordIds(DELETED_MATERIALS_COLLECTION)
    .map((id) => view.record(DELETED_MATERIALS_COLLECTION, id) as unknown as DeletedMaterial)
    .sort((a, b) => compare(a.at, b.at) || compare(a.id, b.id))
}

/** The facts, the first one kept first, each with what was answered and asked about it. */
export function readFacts(view: RecordsView): Fact[] {
  const comments = new Map<string, RangeComment[]>()
  for (const { properties } of entries(view, 'comments')) {
    if (typeof properties.factId !== 'string') continue
    const list = comments.get(properties.factId) ?? []
    list.push(commentFromRecord(present('comments', properties, ['factId', 'order'])) as unknown as RangeComment)
    comments.set(properties.factId, list)
  }
  return entries(view, FACTS_COLLECTION)
    .map(({ properties }) => present(FACTS_COLLECTION, properties) as unknown as Fact)
    .filter(isFact)
    .map((fact) => {
      const about = comments.get(fact.id)?.sort((a, b) => compare(a.createdAt, b.createdAt) || compare(a.id, b.id))
      return about ? { ...fact, comments: about } : fact
    })
    .sort((a, b) => compare(a.createdAt, b.createdAt) || compare(a.id, b.id))
}

/** Records that are only made and let go, each once by its own id: two people can have written the same one. */
function readKept<T extends { id: string }>(view: RecordsView, collection: string): T[] {
  const kept = new Map(entries(view, collection).map(({ properties }) => [properties.id as string, present(collection, properties) as unknown as T]))
  return [...kept].sort(([a], [b]) => compare(a, b)).map(([, one]) => one)
}

/** The project, as `Project`. `sharedId`, never on the server, is the caller's to give. */
export function readProject(view: RecordsView, sharedId?: string): Project | null {
  const id = sharedProjectRecordId(view)
  const record = id === null ? undefined : view.record(PROJECT_COLLECTION, id)
  if (id === null || !record) return null
  const fields = present(PROJECT_COLLECTION, record)
  fields.metadata = metadataFromRecord(fields)
  const out: Record<string, unknown> = {}
  for (const [field, home] of Object.entries(PROJECT_FIELD_HOMES)) {
    if (home === 'record' && fields[field] !== undefined) out[field] = fields[field]
  }
  const deletedMaterials = readDeletedMaterials(view)
  const facts = readFacts(view)
  const handOvers = readKept<HandOver>(view, HAND_OVERS_COLLECTION)
  const wentOut = readKept<OutPage>(view, WENT_OUT_COLLECTION)
  return {
    ...(out as Pick<Project, 'title' | 'createdAt' | 'updatedAt' | 'metadata'>),
    id,
    documentIds: projectDocumentIds(view),
    sharedMaterials: entries(view, PROJECT_MATERIALS_COLLECTION).map(
      (entry) => present(PROJECT_MATERIALS_COLLECTION, entry.properties, ['order']) as unknown as MaterialItem,
    ),
    ...(deletedMaterials.length === 0 ? {} : { deletedMaterials }),
    ...(facts.length === 0 ? {} : { facts }),
    ...(handOvers.length === 0 ? {} : { handOvers }),
    ...(wentOut.length === 0 ? {} : { wentOut }),
    ...(sharedId === undefined ? {} : { sharedId }),
  }
}

/** One section: its manuscript and, from `sections`, everything else it holds. */
function readSection(view: RecordsView, documentId: string, section: ManuscriptSection): Section {
  const out: Record<string, unknown> = { id: section.id, title: section.title, body: section.body }
  if (section.role) out.role = section.role
  if (section.marks && section.marks.length > 0) out.marks = section.marks
  if (section.paragraphDirections && section.paragraphDirections.length > 0) out.paragraphDirections = section.paragraphDirections
  const extras = view.record(SECTIONS_COLLECTION, documentRecordId(documentId, section.id))
  if (extras) {
    for (const [field, value] of Object.entries(present(SECTIONS_COLLECTION, extras, ['documentId']))) {
      if (!SECTION_MANUSCRIPT_FIELDS.has(field)) out[field] = value
    }
  }
  return out as unknown as Section
}

/** One document, as `StudioDocument`, from its records and its manuscript. */
export function readDocument(view: RecordsView, documentId: string, manuscript: Manuscript): StudioDocument | null {
  const record = view.record(DOCUMENT_COLLECTION, documentId)
  if (!record) return null
  const fields = present(DOCUMENT_COLLECTION, record)
  const out: Record<string, unknown> = {}
  for (const [field, home] of Object.entries(DOCUMENT_FIELD_HOMES)) {
    if (home === 'record' && fields[field] !== undefined) out[field] = fields[field]
  }
  out.id = documentId
  out.title = manuscript.title
  out.sections = manuscript.sections.map((section) => readSection(view, documentId, section))
  for (const field of DOCUMENT_ARRAY_COLLECTIONS) {
    const list = entries(view, field, documentId).map((entry) => {
      const element = present(field, entry.properties, ADDED_TO_ELEMENT)
      // A comment's replies, each a property of its record, back in its list (S-9).
      return field === 'comments' ? commentFromRecord(element) : element
    })
    if (list.length > 0) out[field] = list
  }
  return out as unknown as StudioDocument
}

/** A document's takes: its anchors and its takes, each list in its own order. */
export function readTakes(view: RecordsView, documentId: string): DocTakes {
  const anchors: TakeAnchor[] = []
  const takes: Take[] = []
  for (const entry of entries(view, 'takes', documentId)) {
    const element = present('takes', entry.properties, [...ADDED_TO_ELEMENT, 'kind'])
    if (entry.properties.kind === 'anchor') anchors.push(element as unknown as TakeAnchor)
    else takes.push(element as unknown as Take)
  }
  return { anchors, takes }
}

/** A document's cuts, in the order the studio keeps them. */
export function readCuts<T extends StoredElement>(view: RecordsView, documentId: string): T[] {
  return entries(view, 'cuts', documentId).map((entry) => present('cuts', entry.properties, ADDED_TO_ELEMENT) as unknown as T)
}

/** A document's versions, newest first, as the studio lists them (S-6b; kept here until S-7). */
export function readVersions<T extends StoredElement & { readonly createdAt: string }>(view: RecordsView, documentId: string): T[] {
  return entries(view, 'versions', documentId)
    .map((entry) => present('versions', entry.properties, ADDED_TO_ELEMENT) as unknown as T)
    .sort((a, b) => compare(b.createdAt, a.createdAt) || compare(a.id, b.id))
}

/** The change that keeps a new version of a document: one record, its id the version's own. */
export function versionChanges<T extends StoredElement>(documentId: string, version: T): RecordOp[] {
  const { id, properties } = versionRecord(documentId, version)
  return [{ op: 'create', collection: 'versions', id, properties }]
}

/** The saved lines of the project's documents, document by document in the project's order. */
export function readSavedLines(view: RecordsView): SavedLine[] {
  return projectDocumentIds(view).flatMap((documentId) =>
    entries(view, 'savedLines', documentId).map((entry) => present('savedLines', entry.properties, ADDED_TO_ELEMENT) as unknown as SavedLine),
  )
}

/**
 * The whole project read back, as `seed.ts` takes it: the inverse of `projectRecords`.
 * `manuscriptOf` reads a document's manuscript; a document it cannot read is left out.
 */
export function readProjectContent(
  view: RecordsView,
  manuscriptOf: (documentId: string) => Manuscript | null,
  sharedId?: string,
): LocalProjectContent | null {
  const project = readProject(view, sharedId)
  if (!project) return null
  const documents: StudioDocument[] = []
  const takes: Record<string, DocTakes> = {}
  const cuts: Record<string, StoredElement[]> = {}
  for (const documentId of project.documentIds) {
    const manuscript = manuscriptOf(documentId)
    const document = manuscript ? readDocument(view, documentId, manuscript) : null
    if (!document) continue
    documents.push(document)
    const filed = readTakes(view, documentId)
    if (filed.anchors.length > 0 || filed.takes.length > 0) takes[documentId] = filed
    const cutList = readCuts(view, documentId)
    if (cutList.length > 0) cuts[documentId] = cutList
  }
  return { project, documents, takes, cuts, savedLines: readSavedLines(view) }
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

function sameValue(a: unknown, b: unknown): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b)
}

/** The properties to set so that `current` holds `target`, or `null` when it already does. */
function propertyChanges(current: RecordProperties, target: Readonly<Record<string, unknown>>): Record<string, unknown> | null {
  const changes: Record<string, unknown> = {}
  let any = false
  for (const [key, value] of Object.entries(target)) {
    if (value === undefined || sameValue(current[key], value)) continue
    changes[key] = value
    any = true
  }
  for (const [key, value] of Object.entries(current)) {
    if (target[key] !== undefined || value === null) continue
    changes[key] = null
    any = true
  }
  return any ? changes : null
}

/**
 * Order keys for a list in its new order, given the key each element holds now (`null` for a
 * new one): the longest run already in order keeps its keys, and every other element gets a
 * key between its neighbours.
 */
export function assignOrder(existing: readonly (string | null)[]): string[] {
  const n = existing.length
  const length = new Array<number>(n).fill(0)
  const previous = new Array<number>(n).fill(-1)
  let end = -1
  for (let i = 0; i < n; i += 1) {
    const key = existing[i]
    if (!key) continue
    length[i] = 1
    for (let j = 0; j < i; j += 1) {
      const before = existing[j]
      if (before && before < key && length[j]! + 1 > length[i]!) {
        length[i] = length[j]! + 1
        previous[i] = j
      }
    }
    if (end === -1 || length[i]! > length[end]!) end = i
  }
  const keep = new Set<number>()
  for (let i = end; i !== -1; i = previous[i]!) keep.add(i)

  const out: string[] = []
  let i = 0
  while (i < n) {
    if (keep.has(i)) {
      out.push(existing[i]!)
      i += 1
      continue
    }
    let j = i
    while (j < n && !keep.has(j)) j += 1
    const after = j < n ? existing[j]! : null
    let last = i > 0 ? out[i - 1]! : null
    for (let k = i; k < j; k += 1) {
      last = orderKeyBetween(last, after)
      out.push(last)
    }
    i = j
  }
  return out
}

/** Who an element is, to match it with its record: its kind and id, or all of it. */
function identityOf(properties: Readonly<Record<string, unknown>>): string {
  const kind = typeof properties.kind === 'string' ? properties.kind : ''
  if (typeof properties.id === 'string' && properties.id !== '') return `${kind}#${properties.id}`
  const { order: _order, ...rest } = properties
  return `=${JSON.stringify(rest)}`
}

/** The changes that make a list's records (`current`, in order) hold `targets`, in order. */
function listChanges(
  collection: string,
  current: readonly Entry[],
  targets: readonly Readonly<Record<string, unknown>>[],
  newId: () => string,
): RecordOp[] {
  const pool = new Map<string, Entry[]>()
  for (const entry of current) {
    const identity = identityOf(present(collection, entry.properties))
    const list = pool.get(identity)
    if (list) list.push(entry)
    else pool.set(identity, [entry])
  }
  const matched = targets.map((target) => pool.get(identityOf(target))?.shift() ?? null)
  const orders = assignOrder(matched.map((entry) => (entry && entry.order !== '' ? entry.order : null)))
  const ops: RecordOp[] = []
  targets.forEach((target, index) => {
    const entry = matched[index] ?? null
    const properties = { ...target, order: orders[index]! }
    if (!entry) {
      ops.push({ op: 'create', collection, id: newId(), properties })
      return
    }
    const changes = propertyChanges(entry.properties, properties)
    if (changes) ops.push({ op: 'set', collection, id: entry.id, properties: changes })
  })
  for (const rest of pool.values()) for (const entry of rest) ops.push({ op: 'delete', collection, id: entry.id })
  return ops
}

/** One record set to hold `target`: created when it does not exist, or only what differs. With
 *  `previous`, the value last written or read, only what is not as it was there: the rest stands
 *  as the record has it, whoever wrote it. */
function recordChanges(view: RecordsView, collection: string, id: string, target: Readonly<Record<string, unknown>>, previous?: Readonly<Record<string, unknown>>): RecordOp[] {
  const current = view.record(collection, id)
  if (!current) {
    const properties: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(target)) if (value !== undefined) properties[key] = value
    return [{ op: 'create', collection, id, properties }]
  }
  let next = target
  if (previous) {
    const over: Record<string, unknown> = { ...current }
    for (const key in { ...previous, ...target }) if (!sameValue(previous[key], target[key])) over[key] = target[key]
    next = over
  }
  const changes = propertyChanges(current, next)
  return changes ? [{ op: 'set', collection, id, properties: changes }] : []
}

/** Fresh record keys: for a document's list, `documentRecordId(documentId, key)`. */
export type NewKey = () => string

/**
 * The changes that make one document's records hold `document`: its own record, its sections'
 * records and each of its lists. The manuscript is not here: it travels as steps. `previous`,
 * the value last written or read, lets an unchanged field (the same object) be passed over.
 */
export function documentChanges(view: RecordsView, document: StudioDocument, newKey: NewKey, previous?: StudioDocument): RecordOp[] {
  const documentId = document.id
  const ops: RecordOp[] = []
  ops.push(...recordChanges(view, DOCUMENT_COLLECTION, documentId, recordFields(document, DOCUMENT_FIELD_HOMES), previous && recordFields(previous, DOCUMENT_FIELD_HOMES)))

  if (!previous || previous.sections !== document.sections) {
    const before = new Map((previous?.sections ?? []).map((section) => [section.id, section]))
    for (const section of document.sections) {
      if (before.get(section.id) === section) continue
      const id = documentRecordId(documentId, section.id)
      const extras = sectionExtras(section)
      if (!view.record(SECTIONS_COLLECTION, id) && Object.keys(extras).length === 0) continue
      const current = view.record(SECTIONS_COLLECTION, id)
      const full: Record<string, unknown> = { ...extras, documentId }
      if (current) for (const key of Object.keys(current)) if (!(key in full)) full[key] = undefined
      ops.push(...recordChanges(view, SECTIONS_COLLECTION, id, full))
    }
  }

  for (const field of DOCUMENT_ARRAY_COLLECTIONS) {
    if (previous && previous[field] === document[field]) continue
    const elements = (document[field] ?? []) as readonly object[]
    ops.push(
      ...listChanges(
        field,
        entries(view, field, documentId),
        elements.map((element) => ({ ...(field === 'comments' ? commentToRecord(element as Record<string, unknown>) : element), documentId })),
        () => documentRecordId(documentId, newKey()),
      ),
    )
  }
  return ops
}

/** The changes that put a document in the project when its entry is missing: at the end. */
export function projectEntryChanges(view: RecordsView, documentId: string, newKey: NewKey): RecordOp[] {
  const current = entries(view, PROJECT_DOCUMENTS_COLLECTION)
  if (current.some((entry) => entryDocumentId(entry) === documentId)) return []
  const last = current.length > 0 ? current[current.length - 1]!.order : null
  return [{ op: 'create', collection: PROJECT_DOCUMENTS_COLLECTION, id: newKey(), properties: { documentId, order: orderKeyBetween(last || null, null) } }]
}

/** The changes that take a document out of the project (its records stay, for the Trash). */
export function removeDocumentChanges(view: RecordsView, documentId: string): RecordOp[] {
  return entries(view, PROJECT_DOCUMENTS_COLLECTION)
    .filter((entry) => entryDocumentId(entry) === documentId)
    .map((entry): RecordOp => ({ op: 'delete', collection: PROJECT_DOCUMENTS_COLLECTION, id: entry.id }))
}

/**
 * The changes that make the project's records hold `project`: its own record, the order of
 * its documents and its shared materials; what was deleted for good only the server writes.
 * A document is only ever taken out of the project by `removeDocumentChanges`: a list of
 * documents that is out of date must not take out a document someone else has just added.
 */
export function projectChanges(view: RecordsView, project: Project, newKey: NewKey, previous?: Project): RecordOp[] {
  const ops: RecordOp[] = []
  const id = sharedProjectRecordId(view) ?? project.id
  const fieldsOf = (of: Project) => projectToRecord(recordFields(of, PROJECT_FIELD_HOMES))
  ops.push(...recordChanges(view, PROJECT_COLLECTION, id, fieldsOf(project), previous && fieldsOf(previous)))

  if (!previous || previous.documentIds !== project.documentIds) {
    const current = entries(view, PROJECT_DOCUMENTS_COLLECTION)
    const byDocument = new Map<string, Entry>()
    for (const entry of current) if (!byDocument.has(entryDocumentId(entry))) byDocument.set(entryDocumentId(entry), entry)
    const listed = new Set(project.documentIds)
    // The documents the project lists, in its order, then any it does not list, where they are.
    const order = [...project.documentIds.filter((documentId) => byDocument.has(documentId)), ...current.map(entryDocumentId).filter((documentId) => !listed.has(documentId))]
    const seen = new Set<string>()
    const unique = order.filter((documentId) => (seen.has(documentId) ? false : (seen.add(documentId), true)))
    const keys = assignOrder(unique.map((documentId) => byDocument.get(documentId)?.order || null))
    unique.forEach((documentId, index) => {
      const entry = byDocument.get(documentId)!
      if (entry.order !== keys[index]) ops.push({ op: 'set', collection: PROJECT_DOCUMENTS_COLLECTION, id: entry.id, properties: { order: keys[index]! } })
    })
  }

  if (!previous || previous.sharedMaterials !== project.sharedMaterials) {
    ops.push(...listChanges(PROJECT_MATERIALS_COLLECTION, entries(view, PROJECT_MATERIALS_COLLECTION), project.sharedMaterials.map((material) => ({ ...material })), newKey))
  }
  if (!previous || previous.facts !== project.facts) ops.push(...factChanges(view, project.facts ?? [], previous ? (previous.facts ?? []) : readFacts(view), newKey))
  for (const [field, collection] of [['handOvers', HAND_OVERS_COLLECTION], ['wentOut', WENT_OUT_COLLECTION]] as const)
    if (!previous || previous[field] !== project[field]) ops.push(...keptChanges(view, collection, project[field] ?? [], previous ? (previous[field] ?? []) : readKept<{ id: string }>(view, collection), newKey))
  return ops
}

/** Only what differs between now and before on this device: one somebody else has added since stays. */
function keptChanges(view: RecordsView, collection: string, now: readonly { id: string }[], before: readonly { id: string }[], newKey: NewKey): RecordOp[] {
  const records = new Map<string, string[]>()
  for (const { id, properties } of entries(view, collection)) records.set(properties.id as string, [...(records.get(properties.id as string) ?? []), id])
  const had = new Map(before.map((one) => [one.id, one]))
  const ops = now.flatMap((one) => {
    const old = had.get(one.id)
    had.delete(one.id)
    return old === one ? [] : recordChanges(view, collection, records.get(one.id)?.[0] ?? newKey(), { ...one }, old && { ...old })
  })
  return [...ops, ...[...had.keys()].flatMap((id) => (records.get(id) ?? []).map((record): RecordOp => ({ op: 'delete', collection, id: record })))]
}

/**
 * The changes that make the facts hold `facts`, where they were `before` on this device: only what
 * differs between the two, so a fact, a wording or an answer that came from somebody else since stays.
 */
function factChanges(view: RecordsView, facts: readonly Fact[], before: readonly Fact[], newKey: NewKey): RecordOp[] {
  const ops: RecordOp[] = []
  const recordOf = (collection: string, id: string) => entries(view, collection).find(({ properties }) => properties.id === id)?.id
  const list = <T extends { id: string }>(collection: string, now: readonly T[], was: readonly T[], record: (one: T) => Record<string, unknown>, freshId: () => string) => {
    const had = new Map(was.map((one) => [one.id, one]))
    for (const one of now) {
      const old = had.get(one.id)
      had.delete(one.id)
      if (old !== one) ops.push(...recordChanges(view, collection, recordOf(collection, one.id) ?? freshId(), record(one), old && record(old)))
    }
    for (const id of had.keys()) {
      const gone = recordOf(collection, id)
      if (gone !== undefined) ops.push({ op: 'delete', collection, id: gone })
    }
  }
  const fact = ({ comments: _comments, ...rest }: Fact): Record<string, unknown> => rest
  list(FACTS_COLLECTION, facts, before, fact, newKey)
  const had = new Map(before.map((one) => [one.id, one.comments]))
  for (const { id, comments = [] } of facts) {
    const was = had.get(id) ?? []
    had.delete(id)
    if (comments !== was) list('comments', comments, was, (comment) => factCommentToRecord(id, comment), () => documentRecordId(FACT_COMMENTS, newKey()))
  }
  for (const [id, was] of had) if (was) list('comments', [], was, (comment) => factCommentToRecord(id, comment), newKey)
  return ops
}

/** The changes that make a document's takes hold `takes`. */
export function takesChanges(view: RecordsView, documentId: string, takes: DocTakes, newKey: NewKey): RecordOp[] {
  const targets = [
    ...takes.anchors.map((anchor) => ({ ...anchor, documentId, kind: 'anchor' })),
    ...takes.takes.map((take) => ({ ...take, documentId, kind: 'take' })),
  ]
  return listChanges('takes', entries(view, 'takes', documentId), targets, () => documentRecordId(documentId, newKey()))
}

/** The changes that make a document's cuts hold `cuts`. */
export function cutsChanges(view: RecordsView, documentId: string, cuts: readonly StoredElement[], newKey: NewKey): RecordOp[] {
  return listChanges('cuts', entries(view, 'cuts', documentId), cuts.map((cut) => ({ ...cut, documentId })), () => documentRecordId(documentId, newKey()))
}

/** The changes that make one document's saved lines hold `lines` (those whose `docId` it is). */
export function savedLinesChanges(view: RecordsView, documentId: string, lines: readonly SavedLine[], newKey: NewKey): RecordOp[] {
  const mine = lines.filter((line) => line.docId === documentId).map((line) => ({ ...line, documentId }))
  return listChanges('savedLines', entries(view, 'savedLines', documentId), mine, () => documentRecordId(documentId, newKey()))
}
