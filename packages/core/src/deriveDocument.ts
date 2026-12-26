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
 * ── OR IT STARTS EMPTY ───────────────────────────────────────────────────────────
 *
 * A Message is not a draft of the pages made from it: its Format says they start empty
 * (`Format.targetsStartEmpty`, ADR 0258). Such a document has the target's own parts and the
 * name of the lane it was started from, and none of the source's words.
 *
 * It loads when a writer makes one, not at the start (ADR 0129): what the start reads of a
 * document made from another is `derivedDocument.ts`.
 *
 * PURE: every id and timestamp is injected, so a test gets the same document twice.
 */
import { type Format } from './types'
import { type Section, type SectionLink, type StudioDocument } from './document'
import { type SourceVersionStamp } from './derivedDocument'
import { seedStructure } from './structureInLanguage'
import { marksOf } from './textMarks'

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
  /**
   * The lane the new document is started from, by name, where the source's Format says its
   * documents start empty (`Format.targetsStartEmpty`, ADR 0258): every part carries it as a
   * keyword. Null is a document started from no lane in particular. Absent is a source whose
   * words are copied.
   */
  startEmptyOn?: string | null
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
  const { source, target, sourceVersion, now, mintId, sourceLaneRole, startEmptyOn, language } = options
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
    {
      id: mintId(),
      ...(slot.role === undefined ? {} : { role: slot.role }),
      title: slot.label,
      body: '',
      ...(startEmptyOn ? { threads: [startEmptyOn] } : {}),
    },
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

  for (const section of startEmptyOn === undefined ? source.sections : []) {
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
