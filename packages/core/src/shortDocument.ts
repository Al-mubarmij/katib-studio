/**
 * Katib core — promoting a marked short into its own Short DOCUMENT (ADR 0037 §4).
 *
 * ADR 0023 logged this as deferred, in those words, when it built the project tree.
 * ADR 0029 sequenced it into N8 and said what it means: a project is one video's JOB —
 * the script, plus what is cut FROM it — so a short that has grown past a marked span
 * belongs in the same project as its own document, not in a second project and not as
 * a mode inside the script.
 *
 * WHAT IT IS. A copy, made once, on purpose, by the writer. It is deliberately NOT a
 * live projection: the moment the Short document exists it is an ordinary document the
 * writer edits, and nothing here or anywhere else keeps it in step with the section it
 * came from. The alternative — a document that silently rewrites itself when the script
 * moves — is the thing every tool that tried it regretted, and it would make the new
 * document's own edits unsafe.
 *
 * WHAT TRAVELS, and why each thing lands where it does:
 *
 *  · **The words.** The marked section's title and body, verbatim, as the new
 *    document's script. That is what carries the DURATION: the same words counted at
 *    the same clock give the same figure to the second, and `shortDocument.test.ts`
 *    asserts the two are equal rather than assuming it.
 *  · **The hook**, when one is written, as the new document's FIRST section, under the
 *    Short Format's own opening slot. It is the short's opening seconds — the Format
 *    already declares a slot for exactly that — and it is a beat of the short, so it
 *    joins the words rather than sitting beside them. A short with no hook written
 *    gets no empty beat, which is why the no-hook duration is exact.
 *  · **The title, the cover line and the caption** into the new document's own
 *    PACKAGING (ADR 0024): the title as its chosen title candidate, the cover line as
 *    its chosen thumbnail-text candidate, the caption as its description. Each lands in
 *    the field of the same name and the same meaning — R9's own reason for adding the
 *    two fields in the first place is that the destination's data model keeps them
 *    apart from the parent video's.
 *
 * WHAT DOES NOT TRAVEL, deliberately: the script's brief (it is the JOB's, and the new
 * document is in the same job, so it already has it — ADR 0037 §1), its comments, its
 * research links, its held beats, its cuts and its versions. A promotion is not a
 * duplicate (`duplicateDocument` is that, and it is a different act with a different
 * ancestry), and copying an anchored record onto words in a different document would
 * make anchors that point at nothing.
 *
 * NOTHING IS REMOVED. The marked short stays marked, its plan stays written, and the
 * script is not touched at all — this function does not take the source document by
 * mutable reference and returns only the new one.
 *
 * PURE: every id and timestamp is injected, so a test gets the same document twice.
 */
import { type Format } from './types'
import { type DocumentAncestry, type Section, type StudioDocument } from './document'
import { type ShortPlan } from './documentDeliverables'
import { roleWordIn } from './structureInLanguage'
import {
  emptyPackaging,
  setPackagingText,
  updatePackagingOption,
  type Packaging,
} from './packaging'

export interface PromoteShortOptions {
  /** The script the short is cut from. Read only; never modified. */
  source: StudioDocument
  /** The marked section that becomes the short. */
  section: Section
  /** The per-short fields the writer wrote (ADR 0030). Blank fields simply do not travel. */
  plan: ShortPlan
  /** The Format the new document is written in — pack DATA, named by the profile. */
  format: Format
  /**
   * The project's language, when it is set to one (ADR 0243 §2): the opening part takes
   * its name in that language's own structure for the Format. Absent or null is the
   * pack's own name.
   */
  language?: string | null
  now: string
  /** Injected id source, so the result is deterministic under test. */
  mintId: () => string
}

/**
 * The slot of the target Format a promoted hook takes: its first declared one, with the
 * Format's OWN name for it.
 *
 * Read from the Format rather than named here, for the reason ADR 0002 gives about every
 * other id in this studio — "Cold open" is the Short Format's word, and a different
 * short-form Format opens with a different one. It is also why the beat is not called
 * "Hook": the walkthrough that found this had a promoted document reading "COLD OPEN
 * Hook" over the hook text and "Hook" again over the marked section, which is exactly the
 * duplication ADR 0026 refused in the outline.
 */
function openingSlot(format: Format, language: string | null | undefined): { role?: string; label: string } {
  const slot = format.structureTemplate[0]
  return {
    ...(slot?.role === undefined ? {} : { role: slot.role }),
    // In the project's language, the opening's name in that language's own structure
    // (an Arabic Short opens on «مقدمة», ADR 0243 §2).
    label: (slot ? roleWordIn(format, slot.role, language) : null) ?? 'Opening',
  }
}

/** The packaging a promoted short is born with: its own three fields, already filled. */
function promotedPackaging(plan: ShortPlan): Packaging | undefined {
  const title = plan.title.trim()
  const coverLine = plan.coverLine.trim()
  const caption = plan.caption.trim()
  if (!title && !coverLine && !caption) return undefined
  // The FIXED starting ids (`title-1`, `thumb-1`) are the ones `packagingOf` supplies on
  // every read, which is exactly why ADR 0024 fixed them — writing into option one here
  // means the first keystroke in the new document's Packaging panel finds the same row.
  let packaging = emptyPackaging()
  if (title) packaging = updatePackagingOption(packaging, 'title', 'title-1', title)
  if (coverLine) packaging = updatePackagingOption(packaging, 'thumbnailText', 'thumb-1', coverLine)
  if (caption) packaging = setPackagingText(packaging, 'description', caption)
  return packaging
}

/**
 * Make the Short document. Returns the NEW document only — the source is untouched, and
 * filing the result under the project is the caller's job (`document.projectId` still
 * owns membership, ADR 0012/0016).
 */
export function promoteShortToDocument(options: PromoteShortOptions): StudioDocument {
  const { source, section, plan, format, now, mintId, language } = options
  const hook = plan.hook.trim()
  const opening = openingSlot(format, language)
  const sections: Section[] = []
  if (hook) {
    sections.push({
      id: mintId(),
      ...(opening.role === undefined ? {} : { role: opening.role }),
      title: opening.label,
      body: hook,
    })
  }
  const copiedId = mintId()
  sections.push({
    id: copiedId,
    title: section.title,
    body: section.body,
    ...(section.paragraphDirections && { paragraphDirections: section.paragraphDirections.map((span) => ({ ...span })) }),
  })
  const packaging = promotedPackaging(plan)
  // The writer's own Packaging title candidate is a real title field (ADR 0030) — kept.
  // The marked SECTION's own title used to be the next fallback, which is exactly the
  // "first section's words" pattern the owner named as a defect (G14, build-wave
  // grounding 2026-08-27): a section title is content, not a name the writer chose for
  // this document, so a promoted Short with no Packaging title yet fell back to reading
  // as its source material rather than as what it IS. It now falls straight to the same
  // "Untitled <Format>" default `createDocument` already uses, so an unnamed document
  // always reads as its TYPE, never as a scrap of body text (ADR 0063 addendum).
  const title = plan.title.trim() || `Untitled ${format.label}`
  return {
    id: mintId(),
    title,
    formatId: format.id,
    status: 'draft',
    sections,
    // THE BIRTH RECORD (register row 50, ADR 0149) — a promotion is the same act as a
    // derivation, one section copied once, so the copy keeps the same record: the
    // script section it came from and the exact words it was cut from. The HOOK gets
    // no entry — it was typed by the writer into the plan, never cut from the script.
    sectionLinks: {
      [copiedId]: {
        sourceSectionId: section.id,
        sourceTitle: section.title,
        sourceText: section.body,
        linkedAt: now,
      },
    },
    ...(packaging === undefined ? {} : { packaging }),
    // Where it came from, recorded the way a duplicate records its own source — so the
    // studio can say "already made" beside a short that has one, and so a writer
    // reading the document a month later knows it is a cut and not the original.
    ancestry: {
      kind: 'short',
      sourceDocumentId: source.id,
      sourceTitle: source.title,
      sourceSectionId: section.id,
      promotedAt: now,
    },
    createdAt: now,
    updatedAt: now,
  }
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
