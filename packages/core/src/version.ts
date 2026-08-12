/**
 * Katib core — document version history (the "File → Version history" checkpoint
 * model). A DocumentVersion is a restorable snapshot recorded at an explicit save,
 * never a running diff/edit log. PURE: no I/O, no clock — `createdAt` is passed in
 * by the caller so this stays deterministic and unit-testable (mirrors document.ts).
 *
 * Deliberately does NOT import `@katib/packs` — packs sits above core (ADR 0002).
 */
import { documentWordCount, type StudioDocument } from './document'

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
  /** A structural clone of the document at save time — later edits to the live doc never touch this. */
  snapshot: StudioDocument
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
    snapshot: structuredClone(doc),
  }
  if (parentId !== undefined) version.parentId = parentId
  return version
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
