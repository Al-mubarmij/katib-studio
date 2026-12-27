/**
 * Katib core — A DOCUMENT MADE FROM ANOTHER, as the studio reads it (N9, ADR 0038): the stamp
 * it carries, how each of its parts stands to the part it was cut from, and what a Format is
 * made into. The making itself is `deriveDocument.ts`, which loads when a writer makes one, and
 * whether its source has been saved since is `derivedSource.ts`.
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
