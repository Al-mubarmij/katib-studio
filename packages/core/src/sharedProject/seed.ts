/**
 * A project on this machine, as the server takes it when the writer shares it (S-5; ADR 0236
 * §1 point 2): the body of `POST /api/projects` (`apps/share/src/projectRoom.ts`,
 * `readProjectSeed`) — the project's name, every document's manuscript, and everything else
 * as records in the collections `collections.ts` names. S-6 reads the same records back into
 * the studio, so the rule for each record is written here once, and nowhere else:
 *
 *  - `project`: one record, its id the project's id, holding the project's `record` fields
 *    (`PROJECT_FIELD_HOMES`: the title, the two times, the metadata).
 *  - `projectDocuments`: one record per document, its id the document's id, holding `order`,
 *    an order key (`orderKey.ts`) for the document's place in the project.
 *  - `facts`: one record per fact, its id the fact's id, and its comments among the project's.
 *  - `sharedMaterials`: one record per shared material, its id the material's id, holding the
 *    material whole and its `order`.
 *  - `deletedMaterials`: one record per material deleted for good, its id the material's id.
 *  - `handOvers`, `wentOut`: one record per hand-over, and per page as it went, by its id.
 *  - `document`: one record per document, its id the document's id, holding the document's
 *    `record` fields (`DOCUMENT_FIELD_HOMES`).
 *  - `sections`: one record per section that has fields the manuscript does not hold (its
 *    threads, its reel mark, its scene card, its hand-off note, its rung), holding those fields
 *    and `documentId`. A section's id, role, title, body, formatting and paragraph directions
 *    are the manuscript.
 *  - each of a document's array fields (`DOCUMENT_ARRAY_COLLECTIONS`): one record per element,
 *    holding the element whole, `documentId` and `order`; a comment's replies each under a
 *    property of their own (S-9, `commentToRecord` in `collections.ts`).
 *  - `takes`: one record per take and per take anchor of a document, the element whole, with
 *    `documentId`, `order` and `kind` (`'take'` or `'anchor'`): the studio keeps a document's
 *    takes as the two lists `DocTakes` holds, and both are needed to put a take back where it
 *    hangs.
 *  - `cuts` and `savedLines`: one record per cut and per saved line, the element whole, with
 *    `documentId` and `order`.
 *  - `versions`: one record per saved version a document brings (`versionsBrought`), the
 *    version whole with `documentId`, as a shared project keeps any saved version
 *    (`versionChanges`, `read.ts`), so Version history lists it on every device (ACCT-1).
 *
 * A project moving to the account brings everything it has (ACCT-1; ADR 0248 point 4): its
 * documents in the browser's Trash come as the project's deleted documents, each with its
 * manuscript and records, `deletedAt` on its own record and no place in `projectDocuments`, as a
 * document deleted inside a shared project stays (S-12b); and a project in the browser's Trash
 * says when it went there (`trashedAt`), so it arrives in its owner's Trash.
 *
 * A record in a document's collection has the id `documentRecordId(documentId, key)`: the
 * document's id, a colon, and the element's own id. The document's id comes first because an
 * element's id is not always unique across a project: a writing constraint's id is its kind
 * (`ActiveConstraint`), a dismissed finding has no id at all (`FindingDismissal`, which takes
 * its place in the list instead), and a document made from another can carry the same section
 * ids. Elements are kept whole rather than taken apart, so reading one back is dropping the
 * three properties added here.
 *
 * The project's `sharedId` (home `local`) is never sent: it is what the server answers with.
 * Pure: no I/O, no clock, no randomness; the caller reads the stores and builds each
 * manuscript (the studio's `docToProse`, through the canvas schema).
 */

import type { DocTakes } from '../takes'
import type { SavedLine } from '../craft'
import type { StudioDocument } from '../document'
import type { Project } from '../project'
import { isNamedVersion, type DocumentVersion } from '../version'
import {
  commentToRecord,
  DELETED_MATERIALS_COLLECTION,
  FACT_COMMENTS,
  factCommentToRecord,
  FACTS_COLLECTION,
  HAND_OVERS_COLLECTION,
  WENT_OUT_COLLECTION,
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
import { LIMITS_ON_USE } from './limits'
import { orderKeyBetween } from './orderKey'
import type { RecordProperties } from './records'

/** A section's fields that are its manuscript; every other field goes in `sections`. */
export const SECTION_MANUSCRIPT_FIELDS: ReadonlySet<string> = new Set(['id', 'role', 'title', 'body', 'marks', 'paragraphDirections'])

/** One element of a list the studio keeps beside a document (a cut): kept whole. */
export interface StoredElement {
  readonly id: string
}

/** Everything of one project this machine holds, read through the storage door. */
export interface LocalProjectContent {
  readonly project: Project
  /** The project's documents, in the project's own order. */
  readonly documents: readonly StudioDocument[]
  /** Each document's takes, by document id; a document with none may be missing. */
  readonly takes: Readonly<Record<string, DocTakes>>
  /** Each document's cuts, by document id; a document with none may be missing. */
  readonly cuts: Readonly<Record<string, readonly StoredElement[]>>
  /** Saved lines; only those whose document is in the project are sent. */
  readonly savedLines: readonly SavedLine[]
  /** The project's documents in the browser's Trash, each with when it went there (ACCT-1). */
  readonly deletedDocuments?: readonly { readonly document: StudioDocument; readonly deletedAt: string }[]
  /** Each document's saved versions to bring, by document id (`versionsBrought`). */
  readonly versions?: Readonly<Record<string, readonly DocumentVersion[]>>
  /** When the project went to the browser's Trash, for a project that is there (ACCT-1). */
  readonly trashedAt?: string
}

export type SeedCollections = Record<string, Record<string, RecordProperties>>

/** The body of `POST /api/projects`. */
export interface ProjectSeedBody {
  readonly name: string
  readonly documents: readonly { readonly documentId: string; readonly doc: unknown }[]
  readonly collections: SeedCollections
  /** When the project went to the browser's Trash (ISO), for a project that is there. */
  readonly trashedAt?: string
  /** What the files its materials keep come to, in bytes, sent next to the project's own place
   *  (ADR 0248 point 5); left out when there are none. The server keeps room for them first. */
  readonly fileBytes?: number
}

/** The body of `POST /api/projects` as a studio sends it: the seed, with the create key its
 *  studio minted for it once and sends again with every retry, so a project sent twice is made
 *  once (ACCT-3, `keyedProjectId`, the server's). */
export interface ProjectCreateBody extends ProjectSeedBody {
  readonly createKey: string
}

/**
 * The saved versions one document brings when its project moves to the account (ACCT-1; ADR
 * 0248 point 4), newest first: every named one, then the unnamed ones from the time the server
 * keeps every version (`historyKeepsEveryMs`), up to `versionsBroughtPerDocument` in all. An
 * unnamed version older than that would go at the server's first merge of the history.
 */
export function versionsBrought(versions: readonly DocumentVersion[], now: number): DocumentVersion[] {
  const newest = [...versions].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
  const named = newest.filter(isNamedVersion)
  const recent = newest.filter((version) => !isNamedVersion(version) && now - Date.parse(version.createdAt) <= LIMITS_ON_USE.historyKeepsEveryMs)
  return [...named, ...recent].slice(0, LIMITS_ON_USE.versionsBroughtPerDocument)
}

/** A saved version as a shared project keeps it: one record, the version whole with its
 *  document's id, its id the version's own (`versionChanges`, `read.ts`, sends the same). */
export function versionRecord(documentId: string, version: StoredElement): { id: string; properties: RecordProperties } {
  return { id: documentRecordId(documentId, version.id), properties: { ...version, documentId } }
}

/** A record's id in one of a document's collections (see the file head). */
export function documentRecordId(documentId: string, key: string): string {
  return `${documentId}:${key}`
}

/** `count` order keys, each after the one before. */
function orderKeys(count: number): string[] {
  const keys: string[] = []
  let previous: string | null = null
  for (let index = 0; index < count; index += 1) {
    previous = orderKeyBetween(previous, null)
    keys.push(previous)
  }
  return keys
}

/** The fields of `value` whose home is `record`, those that are set. */
export function recordFields(value: object, homes: Readonly<Record<string, string>>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [field, home] of Object.entries(homes)) {
    if (home !== 'record') continue
    const fieldValue = (value as Record<string, unknown>)[field]
    if (fieldValue !== undefined) out[field] = fieldValue
  }
  return out
}

/** A section's fields that the manuscript does not hold, those that are set. */
export function sectionExtras(section: object): Record<string, unknown> {
  const extras: Record<string, unknown> = {}
  for (const [field, value] of Object.entries(section)) {
    if (!SECTION_MANUSCRIPT_FIELDS.has(field) && value !== undefined) extras[field] = value
  }
  return extras
}

function put(collections: SeedCollections, collection: string, id: string, properties: RecordProperties): void {
  const records = collections[collection] ?? (collections[collection] = {})
  records[id] = properties
}

/**
 * A list beside or inside a document, one record per element, each keyed by the element's
 * own id (or its place, for an element with none, or with an id already taken in this list).
 */
function putList(
  collections: SeedCollections,
  collection: string,
  documentId: string,
  elements: readonly object[],
  extra: (element: object) => Record<string, unknown> = () => ({}),
): void {
  const keys = orderKeys(elements.length)
  const taken = new Set<string>()
  elements.forEach((element, index) => {
    const own = (element as { id?: unknown }).id
    const key = typeof own === 'string' && own !== '' && !taken.has(own) ? own : `#${index}`
    taken.add(key)
    put(collections, collection, documentRecordId(documentId, key), { ...element, ...extra(element), documentId, order: keys[index] })
  })
}

/** Every record of the project, in the collections the server holds (see the file head). */
export function projectRecords(content: LocalProjectContent): SeedCollections {
  const collections: SeedCollections = {}
  const { project, documents } = content
  const deleted = content.deletedDocuments ?? []

  put(collections, PROJECT_COLLECTION, project.id, projectToRecord(recordFields(project, PROJECT_FIELD_HOMES)))
  const documentOrder = orderKeys(documents.length)
  documents.forEach((document, index) => put(collections, PROJECT_DOCUMENTS_COLLECTION, document.id, { order: documentOrder[index] }))
  const materialOrder = orderKeys(project.sharedMaterials.length)
  project.sharedMaterials.forEach((material, index) => put(collections, PROJECT_MATERIALS_COLLECTION, material.id, { ...material, order: materialOrder[index] }))
  for (const deletedMaterial of project.deletedMaterials ?? []) put(collections, DELETED_MATERIALS_COLLECTION, deletedMaterial.id, { ...deletedMaterial })

  for (const { comments, ...fact } of project.facts ?? []) {
    put(collections, FACTS_COLLECTION, fact.id, { ...fact })
    for (const comment of comments ?? []) put(collections, 'comments', documentRecordId(FACT_COMMENTS, comment.id), factCommentToRecord(fact.id, comment))
  }

  for (const over of project.handOvers ?? []) put(collections, HAND_OVERS_COLLECTION, over.id, { ...over })
  for (const state of project.wentOut ?? []) put(collections, WENT_OUT_COLLECTION, state.id, { ...state })

  // A deleted document is every other document's records, and no place in the project.
  const deletedAt = new Map(deleted.map(({ document, deletedAt: at }) => [document.id, at]))
  const carried = new Set([...documents, ...deleted.map(({ document }) => document)].map((document) => document.id))
  for (const document of [...documents, ...deleted.map(({ document: gone }) => gone)]) {
    const at = deletedAt.get(document.id)
    put(collections, DOCUMENT_COLLECTION, document.id, { ...recordFields(document, DOCUMENT_FIELD_HOMES), ...(at === undefined ? {} : { deletedAt: at }) })

    for (const section of document.sections) {
      const extras = sectionExtras(section)
      if (Object.keys(extras).length > 0) {
        put(collections, SECTIONS_COLLECTION, documentRecordId(document.id, section.id), { ...extras, documentId: document.id })
      }
    }

    for (const field of DOCUMENT_ARRAY_COLLECTIONS) {
      const elements = document[field] as readonly object[] | undefined
      if (!elements || elements.length === 0) continue
      // A comment's replies go in its record one property each (S-9, `commentToRecord`).
      putList(collections, field, document.id, field === 'comments' ? elements.map((element) => commentToRecord(element as Record<string, unknown>)) : elements)
    }

    const takes = content.takes[document.id]
    if (takes && (takes.anchors.length > 0 || takes.takes.length > 0)) {
      putList(collections, 'takes', document.id, [...takes.anchors, ...takes.takes], (element) => ({
        kind: takes.anchors.includes(element as DocTakes['anchors'][number]) ? 'anchor' : 'take',
      }))
    }
    const cuts = content.cuts[document.id]
    if (cuts && cuts.length > 0) putList(collections, 'cuts', document.id, cuts)

    for (const version of content.versions?.[document.id] ?? []) {
      const record = versionRecord(document.id, version)
      put(collections, 'versions', record.id, record.properties)
    }
  }

  for (const documentId of carried) {
    const lines = content.savedLines.filter((line) => line.docId === documentId)
    if (lines.length > 0) putList(collections, 'savedLines', documentId, lines)
  }
  return collections
}

/**
 * The whole body of `POST /api/projects`: the project's name, each document's manuscript as
 * `manuscriptOf` builds it (ProseMirror JSON of the canvas schema), and every record.
 */
export function buildProjectSeed(content: LocalProjectContent, manuscriptOf: (document: StudioDocument) => unknown): ProjectSeedBody {
  const every = [...content.documents, ...(content.deletedDocuments ?? []).map(({ document }) => document)]
  return {
    name: content.project.title,
    documents: every.map((document) => ({ documentId: document.id, doc: manuscriptOf(document) })),
    collections: projectRecords(content),
    ...(content.trashedAt === undefined ? {} : { trashedAt: content.trashedAt }),
  }
}
