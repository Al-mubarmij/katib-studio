/**
 * DELETE FOR GOOD (ADR 0259 point 2): a material, its file and the links to it, taken out of
 * everything that holds them. Pure, and the one rule for all of it: the page, a saved version, a
 * Cut, a Take, Trash, a `.ktb`, a project's records on the server and its history all go through
 * `withoutMaterials` or `recordWithout`. In a module of its own, fetched with the act (ADR 0129).
 *
 * WHAT GOES. The material itself, wherever a list of materials has it; every link and marked
 * passage that names it, because each holds words captured from it; and its file's bytes, where a
 * `.ktb` carries them. Removing a material (`materialRemoval.ts`) keeps its passage links
 * detached, with their words; this does not. The words of a part that went out and rested on it are let go
 * too (`handOver.ts`). WHAT STAYS. The words on a page are the writer's.
 *
 * WHAT IS KEPT. `Project.deletedMaterials`: the material's id and its file's key, neither of which
 * says anything about it, with who deleted it and when. Whatever comes back later from a device
 * that was away, an old tab or an old `.ktb` is read against that list (Zotero keeps one for its
 * sync).
 */
import type { CommentAuthor, MaterialItem } from './document'

/** One material deleted for good: that it happened, who did it and when. */
export interface DeletedMaterial {
  id: string
  /** ISO time. */
  at: string
  /** Who, where the studio knows: someone signed in. */
  by?: CommentAuthor
  /** The keys of the files that went with it (`MaterialFile.key`), so none is sent again. */
  files?: string[]
}

/** What is gone, to be asked of every material and every link. */
export interface GoneMaterials {
  readonly ids: ReadonlySet<string>
  readonly files: ReadonlySet<string>
}

export function goneMaterials(deleted: Iterable<Pick<DeletedMaterial, 'id' | 'files'>>): GoneMaterials {
  const ids = new Set<string>()
  const files = new Set<string>()
  for (const { id, files: keys } of deleted) {
    ids.add(id)
    for (const key of keys ?? []) files.add(key)
  }
  return { ids, files }
}

/**
 * Everything that goes when material `id` does. A page duplicated in the project has a copy of the
 * material under an id of its own, so a material of the pages as they stand (`live`) with the same
 * file, or the same name and text, goes too. `kept` is every material of an earlier version or of
 * Trash: a file is deleted only when nothing that stays names it, since a file replaced by a newer
 * one goes on as a material of its own (ADR 0244 §1).
 */
export function deletionOf(id: string, live: readonly MaterialItem[], kept: readonly MaterialItem[] = []): Pick<DeletedMaterial, 'id' | 'files'>[] {
  const chosen = [...live, ...kept].filter((material) => material.id === id)
  const now = live.filter((material) => material.id === id)
  const of = now.length > 0 ? now : chosen
  const sameAs = (material: MaterialItem) =>
    of.some(
      (one) =>
        one.id === material.id ||
        (one.file !== undefined && one.file.key === material.file?.key) ||
        (one.body.trim() !== '' && one.body === material.body && one.title === material.title),
    )
  const ids = new Set([id, ...live.filter(sameAs).map((material) => material.id)])
  const keys = new Set(of.flatMap((material) => (material.file ? [material.file.key] : [])))
  const goes = (material: MaterialItem) => ids.has(material.id) || (material.file !== undefined && keys.has(material.file.key))
  const all = [...live, ...kept]
  const stays = new Set(all.filter((material) => !goes(material)).flatMap((material) => (material.file ? [material.file.key] : [])))
  const files = [...new Set(all.filter(goes).flatMap((material) => (material.file ? [material.file.key] : [])))].filter((key) => !stays.has(key))
  return [...ids].map((gone) => (files.length > 0 ? { id: gone, files } : { id: gone }))
}

type Fields = Readonly<Record<string, unknown>>

const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Where a list of materials stands: a document's own, and a project's. */
const MATERIAL_LISTS: ReadonlySet<string> = new Set(['materials', 'sharedMaterials'])
/** A list that is left out when nothing is in it, as `removeMaterial` leaves it. */
const LINK_LISTS: ReadonlySet<string> = new Set(['links', 'passageLinks', 'markedPassages'])

function isGone(material: unknown, gone: GoneMaterials): boolean {
  if (!isFields(material)) return false
  if (typeof material.id === 'string' && gone.ids.has(material.id)) return true
  const key = isFields(material.file) ? material.file.key : undefined
  return typeof key === 'string' && gone.files.has(key)
}

/** A section's link names the material itself; a passage link and a marked passage, in `material`. */
function namesOneGone(value: unknown, gone: GoneMaterials): boolean {
  if (!isFields(value)) return false
  const id = value.materialId ?? (isFields(value.material) ? value.material.materialId : undefined)
  return typeof id === 'string' && gone.ids.has(id)
}

function without(value: unknown, gone: GoneMaterials, field: string): unknown {
  if (Array.isArray(value)) {
    const drop = MATERIAL_LISTS.has(field) ? isGone : namesOneGone
    const left = value.filter((item) => !drop(item, gone)).map((item: unknown) => without(item, gone, field === 'parts' ? field : ''))
    return left.length === value.length && left.every((item, index) => item === value[index]) ? value : left
  }
  if (!isFields(value)) return value
  // A material gone by its file in an earlier version takes the links it had there.
  const here = goneHere(value.materials, gone)
  // The words of a part that went out, where they came from it (`handOver.ts`): that it went stays.
  if (field === 'parts' && Array.isArray(value.from) && value.from.some((id) => here.ids.has(id as string))) return { id: value.id, label: value.label, words: '', ...(value.key !== undefined && { key: value.key }), letGo: true }
  const out: Record<string, unknown> = {}
  let changed = false
  for (const [key, held] of Object.entries(value)) {
    if (field === 'materialFiles' && gone.files.has(key)) {
      changed = true
      continue
    }
    // What a page or a part is seen with (`pictures.ts`).
    if (key === 'picture' && typeof held === 'string' && here.ids.has(held)) {
      changed = true
      continue
    }
    // The passage that proves a fact is the material's words (`projectFacts.ts`).
    if (key === 'proof' && isFields(held) && typeof held.materialId === 'string' && here.ids.has(held.materialId)) {
      changed = true
      continue
    }
    const next = without(held, here, key)
    changed ||= next !== held
    if (next !== held && LINK_LISTS.has(key) && (next as unknown[]).length === 0) continue
    out[key] = next
  }
  return changed ? out : value
}

function goneHere(materials: unknown, gone: GoneMaterials): GoneMaterials {
  if (!Array.isArray(materials)) return gone
  const ids = materials.filter((material) => isGone(material, gone)).map((material) => (material as MaterialItem).id)
  return ids.every((id) => gone.ids.has(id)) ? gone : { ...gone, ids: new Set([...gone.ids, ...ids]) }
}

/**
 * `value` without these materials, however deep it holds them: a document, a version, a Cut, a
 * Trash record, a whole `.ktb`. The same value when it held none, so a caller can skip a write.
 */
export function withoutMaterials<T>(value: T, gone: GoneMaterials): T {
  return without(value, gone, '') as T
}

/** One record of a shared project without these materials; `null` when the record goes whole. */
export function recordWithout(collection: string, properties: Fields, gone: GoneMaterials): Fields | null {
  if (MATERIAL_LISTS.has(collection) ? isGone(properties, gone) : namesOneGone(properties, gone)) return null
  return withoutMaterials(properties, gone)
}

/** A shared project's records without these materials: the same value when they held none. */
export function collectionsWithout<T extends Readonly<Record<string, Readonly<Record<string, Fields>>>>>(collections: T, gone: GoneMaterials): T {
  let here = gone
  for (const field of MATERIAL_LISTS) here = goneHere(Object.values(collections[field] ?? {}), here)
  const out: Record<string, Record<string, Fields>> = {}
  let changed = false
  for (const [collection, records] of Object.entries(collections)) {
    const left: Record<string, Fields> = {}
    for (const [id, properties] of Object.entries(records)) {
      const next = recordWithout(collection, properties, here)
      changed ||= next !== properties
      if (next) left[id] = next
    }
    out[collection] = left
  }
  return changed ? (out as unknown as T) : collections
}
