/**
 * Katib core — document version history (the "File → Version history" checkpoint
 * model). A DocumentVersion is a restorable snapshot recorded at an explicit save,
 * never a running diff/edit log. PURE: no I/O, no clock — `createdAt` is passed in
 * by the caller so this stays deterministic and unit-testable (mirrors document.ts).
 *
 * Deliberately does NOT import `@katib/packs` — packs sits above core (ADR 0002).
 */
import { documentWordCount, type StudioDocument } from './document'

/** How often a project that saves as it changes keeps a version (its one home). */
export { HISTORY_EVERY_MS } from './historyCadence'

export interface DocumentVersion {
  id: string
  docId: string
  /** Short human label, e.g. an ISO timestamp or "Save". Defaults to `createdAt`. */
  label: string
  createdAt: string // ISO
  wordCount: number
  /**
   * The version this one was saved on top of — the parent in the version graph. A
   * save chains from the previous save; restoring an older version and saving again
   * branches from THAT node instead ("what if I'd gone another way"). OPTIONAL so
   * existing stored versions (which never had it) stay valid: an absent — or dangling
   * — parentId simply reads as a root of the graph.
   */
  parentId?: string
  /**
   * The writer's own account of what changed in this version, in prose — `''` until
   * they write one (ADR 0198). It is what the copy deck prints instead of a red page:
   * past the first draft a deck states what changed in a few sentences rather than in
   * inline track changes, because "tracking changes becomes distracting if there are
   * more than a few small changes" — the practitioners' own words, given identically by
   * two independent sources (`research/copywriting-deliverables-and-tools.md` §1).
   * OPTIONAL on the way in, like `parentId`: a version stored before this existed reads
   * as having no note rather than as a corrupt record.
   */
  note: string
  /** A structural clone of the document at save time — later edits to the live doc never touch this. */
  snapshot: StudioDocument
}

/**
 * A version the writer named ("Name this draft", or a name given it since): its label is its
 * own. A plain save's label is its time (`makeVersion`'s default). The studio's list reads it
 * (`versionHistoryModel.ts`), and a project moving to the account brings every named version
 * (`sharedProject/seed.ts`).
 */
export function isNamedVersion(version: Pick<DocumentVersion, 'label' | 'createdAt'>): boolean {
  return version.label !== version.createdAt
}

/**
 * Record a restorable snapshot of `doc`. The snapshot is deep-cloned so the caller
 * can keep editing the live document afterward without mutating the stored version.
 * `parentId` links this snapshot to the one it was saved on top of (the graph edge).
 */
export function makeVersion(
  doc: StudioDocument,
  createdAt: string,
  label?: string,
  parentId?: string,
): DocumentVersion {
  const version: DocumentVersion = {
    id: crypto.randomUUID(),
    docId: doc.id,
    label: label ?? createdAt,
    createdAt,
    wordCount: documentWordCount(doc),
    note: '',
    snapshot: structuredClone(doc),
  }
  if (parentId !== undefined) version.parentId = parentId
  return version
}

/**
 * WRITE THE CHANGE NOTE on one version (ADR 0198), or clear it. Trimmed on the way in.
 * The same list back — so the caller writes nothing — when the id is unknown or the
 * note is what it already was. Pure, like everything else here; the store commits it.
 */
export function describeVersion(
  versions: readonly DocumentVersion[],
  id: string,
  note: string,
): DocumentVersion[] {
  const found = versions.find((v) => v.id === id)
  const next = note.trim()
  if (!found || (found.note ?? '') === next) return versions as DocumentVersion[]
  return versions.map((v) => (v.id === id ? { ...v, note: next } : v))
}

/**
 * WHERE A VERSION SITS IN THE SAVED RUN — "V2 of 3" (ADR 0198). Counted in creation
 * order over the versions given, oldest first, so V1 is the first save this document
 * ever had. That number is a plain fact about what is stored (ADR 0004): the copy
 * deck's own convention writes a total of versions PLANNED, which the studio cannot
 * know and therefore does not claim.
 *
 * Null when the id is not among them.
 */
export function versionPosition(
  versions: readonly DocumentVersion[],
  id: string,
): { number: number; total: number } | null {
  const oldestFirst = [...versions].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
  const index = oldestFirst.findIndex((v) => v.id === id)
  if (index === -1) return null
  return { number: index + 1, total: oldestFirst.length }
}

/** The version saved immediately before `id`, or null when it is the first. */
export function versionBefore(
  versions: readonly DocumentVersion[],
  id: string,
): DocumentVersion | null {
  const oldestFirst = [...versions].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
  const index = oldestFirst.findIndex((v) => v.id === id)
  return index > 0 ? (oldestFirst[index - 1] ?? null) : null
}

/** One node in the version graph — a version plus the versions saved on top of it. */
export interface VersionNode {
  version: DocumentVersion
  /** Versions whose parent is this one, newest first. */
  children: VersionNode[]
  /** Distance from a root (roots are depth 0). Used by the UI to indent branches. */
  depth: number
}

/**
 * Arrange a flat version list into the version graph — roots, then their children by
 * `parentId`, recursively. PURE and deterministic. A version whose `parentId` is
 * missing (or points at a version not in the list) is treated as a ROOT, so nothing
 * is ever dropped. Siblings — and roots — are ordered newest first (by `createdAt`,
 * input order breaking ties). Cycles cannot arise from the append-only model (a
 * parent is always an older, already-saved version), and any node caught inside one
 * would have a parent and so never surface as a root — it simply won't appear.
 */
export function buildVersionTree(versions: DocumentVersion[]): VersionNode[] {
  const known = new Set(versions.map((v) => v.id))
  const childrenOf = new Map<string, DocumentVersion[]>()
  const roots: DocumentVersion[] = []

  for (const v of versions) {
    if (v.parentId !== undefined && known.has(v.parentId)) {
      const list = childrenOf.get(v.parentId)
      if (list) list.push(v)
      else childrenOf.set(v.parentId, [v])
    } else {
      roots.push(v)
    }
  }

  // Newest first, stable on input order for equal timestamps (Array.sort is stable).
  const newestFirst = (list: DocumentVersion[]): DocumentVersion[] =>
    [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))

  const build = (v: DocumentVersion, depth: number): VersionNode => ({
    version: v,
    depth,
    children: newestFirst(childrenOf.get(v.id) ?? []).map((child) => build(child, depth + 1)),
  })

  return newestFirst(roots).map((root) => build(root, 0))
}
