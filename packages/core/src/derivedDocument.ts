/**
 * Katib core — ONE SCRIPT, MANY OUTPUTS (N9, ADR 0038).
 *
 * A writer finishes a video script and then writes the newsletter, the thread and the
 * article that come out of it. Today the studio makes them start from a blank page and
 * paste. This module is the smallest honest answer: **copy the script's own words into a
 * new document of the target Format, stamp where they came from, and stop.**
 *
 * ── WHAT IT IS, AND WHAT IT IS NOT ───────────────────────────────────────────────
 *
 * It is a SEEDED START — Scrivener's and Ulysses' duplicate-then-diverge, and Descript's
 * "several independent compositions from one source". The moment the derived document
 * exists it is an ordinary document the writer owns completely: they rewrite it in the
 * new medium's voice, and nothing here or anywhere else touches it again.
 *
 * It is NOT a live transclusion (DITA's `conref`, Notion's synced blocks). That was
 * weighed and refused in `reference/repurposing-research-2026-08-17.md` §3: a transcluded
 * newsletter is a VIEW, not a document the writer owns and rewrites, it fights the
 * writer's own edits, and it would make the stale-output guard meaningless by
 * construction — a live mirror is definitionally never behind.
 *
 * It is NOT AI. Not one word of new prose is written here. The seed carries the writer's
 * own sentences verbatim — which is precisely the promise the AI repurposing tools cannot
 * make — and the rewriting is the writer's job, by hand, as it would be if they pasted.
 *
 * ── HOW THE WORDS ARE PLACED ─────────────────────────────────────────────────────
 *
 * The new document starts as the target Format's OWN structure, exactly as a blank one
 * would (`createDocument`'s rule, including `seed: false`). Then each of the source's
 * sections is placed:
 *
 *  · **By ROLE, where the two Formats agree.** A Video script's `hook` lands in the
 *    Thread Format's `hook`; its `cta` lands in the Thread's `cta`. This needs no mapping
 *    table and invents no vocabulary: two Formats that use the same role id mean the same
 *    beat, which is the whole reason `SectionSlot.role` is an id rather than a label.
 *  · **Otherwise into the target's REPEATABLE slot** — the one the Format declares with
 *    no `max`, which is what a Format means by "the body goes here" (Newsletter's
 *    `section`, Thread's `point`). They arrive in the script's own order, keeping the
 *    writer's own titles, and the empty placeholder the skeleton put there is consumed by
 *    the first of them rather than left standing above them.
 *
 * A slot nothing matched keeps its empty placeholder, so a seeded newsletter still opens
 * with the empty Subject and Dek a blank one would have. Nothing is dropped: a Format with
 * no repeatable slot at all takes the remainder as plain roleless sections at the end.
 *
 * ── WHAT TRAVELS ────────────────────────────────────────────────────────────────
 *
 * The titles, the bodies **verbatim**, the writer's own FORMATTING (ADR 0035's marks)
 * — which is safe precisely because a mark is a span over the same plain string and the
 * string is copied unchanged, so every offset still points at the character it pointed at
 * — and the writer's own THREADS (ADR 0193): a thread is a plain label on those same
 * words, so the copy carries the labels the words were written under, plus the source
 * slot's own name where the source Format declares a lane role.
 *
 * What does not travel, deliberately: the brief (it belongs to the JOB, and the derived
 * document is in the same job — ADR 0037 §1), the comments, the research links, the held
 * beats, the takes, the cuts, the versions and the Short marks. Every one of those is
 * either the job's already or is a record about the VIDEO, and an anchored record copied
 * onto words in another document would anchor at nothing.
 *
 * PURE: every id and timestamp is injected, so a test gets the same document twice.
 */
import { type Format } from './types'
import { type Section, type SectionLink, type StudioDocument } from './document'
import { seedStructure } from './structureInLanguage'
import { type DocumentVersion } from './version'
import { marksOf } from './textMarks'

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

export interface DeriveDocumentOptions {
  /** The Script the words come from. Read only; never modified. */
  source: StudioDocument
  /**
   * The SOURCE Format's lane-slot role, when it declares one (`Format.laneRole`, ADR
   * 0193) - the role whose sections name the ideas the job carries, a Message's Pillar.
   * A section copied out of one of those slots arrives in the derived document already
   * carrying that slot's own title as a thread.
   *
   * Optional and absent for every Format that declares no lane role, which is every one
   * of them but the Message: a script derived into a newsletter behaves exactly as it
   * did before this field existed.
   */
  sourceLaneRole?: string
  /** The Format the new document is written in — pack DATA the source's Format declared. */
  target: Format
  /**
   * The project's language, when it is set to one (ADR 0243 §2): the new document is
   * built on the target's own structure in that language (`Format.structureIn`), its
   * parts under that language's names. Absent or null is the pack's own structure.
   */
  language?: string | null
  /**
   * The source's newest saved version at the moment of the copy, when it has one. This is
   * what makes the stamp a point in the source's history rather than only its name.
   */
  sourceVersion?: SourceVersionStamp
  now: string
  mintId: () => string
}

/** One part of the new document's structure: its job, its name, and how many it takes. */
interface SkeletonPart {
  role?: string
  label: string
  max?: number
}

/**
 * The parts the new document is built on: the target's structure in the project's
 * language (the pack's own when none is declared, ADR 0243 §2), each with its role's cap.
 */
function skeletonOf(target: Format, language: string | null | undefined): SkeletonPart[] {
  return seedStructure(target, language).map((part) => {
    const max =
      part.role === undefined ? undefined : target.structureTemplate.find((slot) => slot.role === part.role)?.max
    return {
      ...(part.role === undefined ? {} : { role: part.role }),
      label: part.title,
      ...(max === undefined ? {} : { max }),
    }
  })
}

/** A Format's repeatable slot: the one with no `max`. That is what "the body" means here. */
function bodySlotIndex(skeleton: readonly SkeletonPart[]): number {
  return skeleton.findIndex((slot) => slot.role !== undefined && slot.max === undefined)
}

/** Copy one section's words, verbatim, under a fresh identity, with what was said of them: the
 *  marks, each paragraph's settings and the lanes. A Short made from a section copies it so too. */
export function copySection(
  section: Section,
  role: string | undefined,
  mintId: () => string,
  extraThread?: string,
): Section {
  const marks = marksOf(section)
  // The source section's own labels, plus - when the source section IS one of the
  // source Format's lane slots - that slot's own name. A Pillar titled "Speed" makes
  // every section cut from it a section in the Speed lane, which is the record the
  // writer would otherwise have to make by hand on every asset.
  const own = section.threads ?? []
  const threads =
    extraThread !== undefined && extraThread !== '' && !own.includes(extraThread)
      ? [...own, extraThread]
      : own
  return {
    id: mintId(),
    ...(role === undefined ? {} : { role }),
    title: section.title,
    body: section.body,
    // Structurally cloned so the two documents can never share one array: editing the
    // newsletter's bold must not reach into the script's.
    ...(marks.length > 0 ? { marks: marks.map((mark) => ({ ...mark })) } : {}),
    // What was said of a paragraph goes with its words: its direction, which Arabic it is in
    // and Do not check (VD-18).
    ...(section.paragraphDirections && { paragraphDirections: section.paragraphDirections.map((span) => ({ ...span })) }),
    // THE LANES TRAVEL (ADR 0193). A thread is the writer's own plain label on their own
    // words (`Section.threads`), so a copy of those words carries the labels they were
    // written under - the same reason the marks above travel, and the same clone so the
    // two arrays can never be one. A campaign's Pillars are these threads doing their
    // real job: an asset cut from the Message arrives already carrying which idea it
    // carries, which is what makes "no asset carries this Pillar" a fact and not a chore.
    ...(threads.length > 0 ? { threads: [...threads] } : {}),
  }
}

/**
 * The new document's name — the target Format's own label, so the tree row reads as
 * what the document IS rather than as the script it was cut from.
 *
 * This used to lead with the source's own title ("Why Chernobyl exploded — Newsletter"),
 * which is the softer half of the "first section's words" defect the owner named (G14,
 * build-wave grounding 2026-08-27): the row read primarily as the SOURCE's words, with
 * the type demoted to a trailing suffix. Three of the four real precedents checked
 * (Scrivener, Notion, Craft) hold a document's title as its OWN fact, independent of
 * body content — only Ulysses derives a title from content, and it does so because it
 * has no type system to protect; Katib's tree holds several different KINDS side by
 * side, so the type is the fact that tells the rows apart (ADR 0063 addendum).
 *
 * A source with no title of its own still reads "Untitled <Format>" — the same
 * "Untitled …" family every other from-scratch document uses (`createDocument`) — so a
 * derived document is never truly nameless either.
 */
function derivedTitle(source: StudioDocument, target: Format): string {
  const base = source.title.trim()
  return base ? target.label : `Untitled ${target.label}`
}

/**
 * Make the derived document. Returns the NEW document only — the source is untouched, and
 * filing the result under the project is the caller's job (`document.projectId` still owns
 * membership, ADR 0012/0016).
 */
export function deriveDocumentFromSource(options: DeriveDocumentOptions): StudioDocument {
  const { source, target, sourceVersion, now, mintId, sourceLaneRole, language } = options
  /** The lane a source section declares by BEING one, or nothing at all. */
  const laneOf = (section: Section): string | undefined =>
    sourceLaneRole !== undefined && section.role === sourceLaneRole
      ? section.title.trim() || undefined
      : undefined
  const skeleton = skeletonOf(target, language)
  const bodyIndex = bodySlotIndex(skeleton)

  // One group per skeleton slot, each starting as that slot's empty placeholder. A group
  // that takes words replaces its placeholder; a group nothing matched keeps it.
  const groups: Section[][] = skeleton.map((slot) => [
    { id: mintId(), ...(slot.role === undefined ? {} : { role: slot.role }), title: slot.label, body: '' },
  ])
  const used: number[] = skeleton.map(() => 0)
  const tail: Section[] = []
  // THE BIRTH RECORD (register row 50, ADR 0149). This loop has always decided, for
  // every copied section, exactly which source section it came from — and dropped that
  // knowledge on the floor. Now it is kept: one entry per copy, holding the source
  // section's id and the exact words being copied. Placeholders take no script words
  // and get no entry.
  const links: Record<string, SectionLink> = {}
  const recordLink = (copied: Section, from: Section): Section => {
    links[copied.id] = {
      sourceSectionId: from.id,
      sourceTitle: from.title,
      sourceText: from.body,
      linkedAt: now,
    }
    return copied
  }

  for (const section of source.sections) {
    let index = -1
    if (section.role !== undefined) {
      index = skeleton.findIndex(
        (slot, i) =>
          slot.role === section.role && i !== bodyIndex && used[i]! < (slot.max ?? Number.POSITIVE_INFINITY),
      )
    }
    if (index === -1) index = bodyIndex
    if (index === -1) {
      // A Format with no repeatable slot at all. Nothing is dropped: the remainder
      // arrives as plain sections after the structure, which is what a writer pasting
      // into that Format would end up with anyway.
      tail.push(recordLink(copySection(section, undefined, mintId, laneOf(section)), section))
      continue
    }
    const copied = recordLink(
      copySection(section, skeleton[index]!.role, mintId, laneOf(section)),
      section,
    )
    if (used[index] === 0) groups[index] = [copied]
    else groups[index]!.push(copied)
    used[index]! += 1
  }

  const sections = [...groups.flat(), ...tail]

  return {
    id: mintId(),
    title: derivedTitle(source, target),
    formatId: target.id,
    status: 'draft',
    sections,
    // Residue-free from birth: a derivation that copied nothing writes no key.
    ...(Object.keys(links).length > 0 ? { sectionLinks: links } : {}),
    ancestry: {
      kind: 'derived',
      sourceDocumentId: source.id,
      sourceTitle: source.title,
      ...(sourceVersion === undefined
        ? {}
        : {
            sourceVersionId: sourceVersion.id,
            sourceVersionLabel: sourceVersion.label,
            sourceVersionSavedAt: sourceVersion.createdAt,
          }),
      derivedAt: now,
    },
    createdAt: now,
    updatedAt: now,
  }
}

/* ── THE STALE-OUTPUT GUARD ──────────────────────────────────────────────────────
 *
 * ADR 0008 is why this is in the same file and the same commit as the mechanism above:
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
