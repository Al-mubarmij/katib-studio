/**
 * Katib core — A DOCUMENT MADE FROM ANOTHER, as the studio reads it (N9, ADR 0038): the stamp
 * it carries, whether its source has been saved since, how each of its parts stands to the
 * part it was cut from, and what a Format is made into. The making itself is
 * `deriveDocument.ts`, which loads when a writer makes one.
 */
import { type Format } from './types'
import { type DocumentAncestry, type SectionLink, type StudioDocument } from './document'
import { type DocumentVersion } from './version'

/** The lineage stamp, as its own name — the `derived` arm of `DocumentAncestry`. */
export type DerivedAncestry = Extract<
  NonNullable<StudioDocument['ancestry']>,
  { kind: 'derived' }
>

/**
 * The source's saved version at copy time, as this module needs to see it. A source that
 * has never been saved has none, and the stamp is honest about that rather than inventing
 * one.
 */
export type SourceVersionStamp = Pick<DocumentVersion, 'id' | 'label' | 'createdAt'>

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

/* ── THE PER-SECTION STATES (register row 50, ADR 0149) ──────────────────────────
 *
 * Everything the linked-section surfaces show falls out of two string comparisons —
 * PURE, computed at read time, nothing stored beyond the birth record, nothing to rot.
 * Read-time computation is also what makes deletion undramatic: restore the script
 * section and every link to it answers again, because nothing was ever torn down.
 */

/** What the SCRIPT has done since this section was cut (or last caught up). */
export type LinkedScriptStatus =
  /** The source section's body is exactly the fingerprint — nothing moved. */
  | 'in-step'
  /** The source section's body differs from the fingerprint. A fact about words. */
  | 'script-changed'
  /** The source section is not in the source document any more. Unanswered, not lost. */
  | 'script-section-removed'

/** What the WRITER has done to their own copy. */
export type LinkedOwnTextStatus =
  /** The derived body is exactly the fingerprint — the verbatim replace is lossless. */
  | 'still-the-scripts-words'
  /** The writer has made it their own. The link lives on; only the replace greys. */
  | 'rewritten'

export interface LinkedSectionState {
  script: LinkedScriptStatus
  ownText: LinkedOwnTextStatus
}

/**
 * One linked section's two-axis state. `liveSourceBody` is the source section's body
 * today, or `undefined` when that section is gone from the source document; the caller
 * finds it (or doesn't) — this function never sees a document, which is what makes it
 * impossible for it to change one.
 */
export function linkedSectionState(
  link: SectionLink,
  liveSourceBody: string | undefined,
  derivedSectionBody: string,
): LinkedSectionState {
  const script: LinkedScriptStatus =
    liveSourceBody === undefined
      ? 'script-section-removed'
      : liveSourceBody === link.sourceText
        ? 'in-step'
        : 'script-changed'
  return {
    script,
    ownText: derivedSectionBody === link.sourceText ? 'still-the-scripts-words' : 'rewritten',
  }
}

/** The `derived` stamp on a document, or null when it has none. */
export function derivedStampOf(doc: {
  ancestry?: StudioDocument['ancestry']
}): DerivedAncestry | null {
  const ancestry = doc.ancestry
  return ancestry?.kind === 'derived' ? ancestry : null
}

/**
 * What a document written in this Format is CALLED when another is cut from it — the
 * word `File ▸ Add document from …` names as its source (ADR 0167).
 *
 * The other half of `repurposeTargetsFor` below: that function says WHICH Formats a
 * document turns into, this one says what the document is called while it does. Pack
 * DATA, so a project type whose source document is a Message reads "Message" without a
 * line of code changing (ADR 0002).
 *
 * A Format that omits it falls back to its own `label`, which is the honest second-best:
 * "Add document from Video script" names the right document in the wrong register, where
 * a hardcoded "Script" would name the wrong document outright. Every Format that declares
 * `repurposeTargets` is required to declare this too, and a guard test says so — the
 * fallback is for a third-party pack, not for the studio's own.
 */
export function sourceRoleLabelFor(format: Format | null | undefined): string | null {
  if (!format) return null
  return format.sourceRoleLabel ?? format.label
}

/**
 * The Formats a document may be derived into — read from its OWN Format's declaration.
 *
 * `Format.repurposeTargets` has been declared, documented and READ BY NOTHING since ADR
 * 0007 (`reference/repurposing-research-2026-08-17.md` §5 found every occurrence outside
 * test fixtures dead). This is the seam that revives it: a Format says what it turns into,
 * and the menu is that list. Adding a target is adding an id to pack data (ADR 0002).
 *
 * A target id no Format in the registry answers to is DROPPED rather than offered — a
 * dangling leaf-pack id has always been inert here, and a menu row that could not create
 * anything is worse than no row.
 */
export function repurposeTargetsFor(
  format: Format | null | undefined,
  formats: readonly Format[],
): Format[] {
  if (!format) return []
  const byId = new Map(formats.map((candidate) => [candidate.id, candidate]))
  const seen = new Set<string>()
  const targets: Format[] = []
  for (const id of format.repurposeTargets) {
    if (seen.has(id)) continue
    seen.add(id)
    const found = byId.get(id)
    if (found) targets.push(found)
  }
  return targets
}

/**
 * The ids of the sections this document already has a promoted Short for.
 *
 * Read from the documents themselves rather than stored on the script, so the answer
 * cannot go stale: deleting the Short document makes its section promotable again with
 * nothing to clean up, which is the same read-time posture the whole of ADR 0037 takes.
 */
export function promotedShortSectionIds(
  sourceDocumentId: string,
  documents: readonly { ancestry?: DocumentAncestry }[],
): Set<string> {
  const ids = new Set<string>()
  for (const doc of documents) {
    const ancestry = doc.ancestry
    if (ancestry?.kind !== 'short') continue
    if (ancestry.sourceDocumentId !== sourceDocumentId) continue
    ids.add(ancestry.sourceSectionId)
  }
  return ids
}
