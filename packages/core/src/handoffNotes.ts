/**
 * THE NOTE THAT GOES OUT WITH THE WORK — one per section, written for the next person
 * (ADR 0195, roadmap M12, seam 4 of `reference/copywriting-studio/02-feature-map.md` §5).
 *
 * A copy deck's per-page entry carries a **notes column** beside the copy: where this
 * page sits, what a link points at, what the picture beside it shows, the markup the
 * developer needs. All three practitioner sources agree it is the deck's most
 * load-bearing convention, and all three agree there is no separate designer-notes
 * document — the SAME deck serves the client approving the words and the person building
 * from them (`research/copywriting-deliverables-and-tools.md` §1, checked 2026-09-03).
 * So the note travels inside the deck, beside its own section, rather than in a file of
 * its own.
 *
 * WHAT IT IS NOT. Not a comment: `comments` are the writer's own margin notes and are
 * declared, named and held BACK by default (ADR 0027). Not the craft drawer's scene card
 * (`intention`/`obstacle`, `craft.ts`), which is the writer thinking and stays behind.
 * Not a check, a score or a state — an absent note is an ordinary section, and nothing
 * anywhere refuses a hand-off for one (ADR 0004).
 *
 * WHERE IT IS DECLARED. `PublishRecipe.sectionNote` — pack data (ADR 0002), so the
 * capability belongs to the production kinds whose hand-off actually has a next person
 * reading a deck, and a kind that declares none shows no field at all. The word the
 * writer and the recipient read comes from that same declaration, which is why it is
 * localised where every other recipe word already is (`publishRecipeVocab.ts`).
 */
import type { Section, StudioDocument } from './document'

/** This section's note, with a missing value read as empty. */
export function handoffNoteOf(section: Section): string {
  return section.handoffNote ?? ''
}

/** True when the writer has actually written one here. */
export function hasHandoffNote(section: Section): boolean {
  return handoffNoteOf(section).trim().length > 0
}

/**
 * Write one section's note. Blanking it DELETES the key rather than storing an empty
 * string (the `Section.reel`/`setSceneCard` posture), so a note typed and then cleared
 * leaves nothing behind. Returns the SAME document reference when nothing changed, and
 * never mutates the input.
 */
export function setHandoffNote(
  doc: StudioDocument,
  sectionId: string,
  note: string,
): StudioDocument {
  let changed = false
  const sections = doc.sections.map((section) => {
    if (section.id !== sectionId) return section
    const next: Section = { ...section }
    if (note.trim().length === 0) {
      if (next.handoffNote === undefined) return section
      delete next.handoffNote
      changed = true
      return next
    }
    if (next.handoffNote === note) return section
    next.handoffNote = note
    changed = true
    return next
  })
  return changed ? { ...doc, sections } : doc
}

/** Every section carrying a note, in document order. */
export function sectionsWithHandoffNote(doc: StudioDocument): readonly Section[] {
  return doc.sections.filter(hasHandoffNote)
}
