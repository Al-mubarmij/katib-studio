/**
 * Has the document a derived one came from been saved since (ADR 0038)? Fetched with the line that
 * says so (`LineageLine.tsx`), never at the start (ADR 0129).
 */
import { type DerivedAncestry } from './derivedDocument'
import { type DocumentVersion } from './version'

/* ── THE STALE-OUTPUT GUARD ──────────────────────────────────────────────────────
 *
 * ADR 0008 is why this shipped in the same commit as the mechanism it guards (`deriveDocument.ts`):
 * complementary capabilities ship as one unit, and a derived document that cannot say
 * its source has moved on is the half that quietly misrepresents it — which is the
 * roadmap's own wording for the row.
 *
 * The shape is Google Docs' linked-object pattern, and nothing more: the copy stays a
 * copy, a plain visible line says the source has been saved since, and the writer decides
 * what — if anything — to carry over. There is NEVER an automatic update, never a merge,
 * never a percentage and never a verdict (ADR 0004). ADR 0020's own words for the same
 * posture: repair visibility, not a quality verdict.
 */

/** What a derived document can truthfully say about the source it was cut from. */
export type DerivedSourceStatus =
  /** The source is no longer in the studio — deleted, or in another library. */
  | 'source-missing'
  /** The source has recorded no save at all since the copy was made. */
  | 'unchanged'
  /** The source has been saved since. A fact about saves, never about the words. */
  | 'saved-since'

export interface DerivedSourceState {
  status: DerivedSourceStatus
  /** The stamped save, as it reads to a person: its label, or null when none was stamped. */
  fromLabel: string | null
  /** When the stamped save was made (ISO), or null. */
  fromSavedAt: string | null
  /** The source's newest stored save, or null when it has none. */
  latestLabel: string | null
  latestSavedAt: string | null
  latestVersionId: string | null
  /**
   * How many of the source's STORED saves are newer than the stamp. History is capped at
   * 50 per document, so this counts what the studio still holds — which is why the
   * sentence built from it talks about saves, not about how much changed.
   */
  savesSince: number
  /**
   * Both ends of the comparison are still in the store, so the existing two-version lens
   * can really open. A stamp whose save has aged out of history says so instead of
   * offering a button that would do nothing.
   */
  comparable: boolean
  /** The stamped version's id, when it is still stored. */
  fromVersionId: string | null
}

export interface DerivedSourceInput {
  /** Is the source document still in the library? */
  found: boolean
  /** Its stored saves. Order does not matter; this sorts by `createdAt` itself. */
  versions: readonly DocumentVersion[]
}

/**
 * Compare the lineage stamp with the source's history. PURE: it reads two records and
 * writes nothing — the guard can never change either document, which is the property that
 * makes "never automatic updating" true by construction rather than by care.
 */
export function derivedSourceState(
  stamp: DerivedAncestry,
  source: DerivedSourceInput,
): DerivedSourceState {
  const sorted = [...source.versions].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const latest = sorted[sorted.length - 1]
  const fromVersion = stamp.sourceVersionId
    ? sorted.find((version) => version.id === stamp.sourceVersionId)
    : undefined
  // The DATE is the durable half of the stamp: the id can age out of a capped history, and
  // when it does the comparison is still exactly right.
  const fromSavedAt = stamp.sourceVersionSavedAt ?? null
  const savesSince = sorted.filter((version) =>
    fromSavedAt === null ? true : version.createdAt > fromSavedAt,
  ).length

  const status: DerivedSourceStatus = !source.found
    ? 'source-missing'
    : savesSince > 0
      ? 'saved-since'
      : 'unchanged'

  return {
    status,
    fromLabel: stamp.sourceVersionLabel ?? null,
    fromSavedAt,
    latestLabel: latest?.label ?? null,
    latestSavedAt: latest?.createdAt ?? null,
    latestVersionId: latest?.id ?? null,
    savesSince,
    comparable:
      source.found &&
      savesSince > 0 &&
      fromVersion !== undefined &&
      latest !== undefined &&
      latest.id !== fromVersion.id,
    fromVersionId: fromVersion?.id ?? null,
  }
}
