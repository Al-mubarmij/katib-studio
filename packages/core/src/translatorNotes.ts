/**
 * Katib core — a short note the writer leaves the TRANSLATOR, one per SECTION
 * (LEX-036, ADR 0071).
 *
 * Guidance about the SOURCE — how a name should be said, a joke that will not survive
 * translation, a term to leave alone — so it belongs to the section's own English, not
 * to any one language, and rides beside the pair for every language the Translations
 * grid switches to. Grain is the WHOLE SECTION (owner decision, 2026-08-21): one note
 * per section, matching the stable `sectionId` every other cross-reference in the
 * document already keys off, and the same grain LEX-035's staleness flag uses.
 *
 * Real precedent, not invented: XLIFF 2.0's `<note>` element is a per-unit note attached
 * to the SOURCE segment (OASIS,
 * https://docs.oasis-open.org/xliff/xliff-core/v2.0/os/xliff-core-v2.0-os.html), and
 * gettext PO's `#.` "extracted comment" is the same idea under a plainer name
 * (https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html) — both sit
 * beside the source, never inside any one target language
 * (`research/translator-notes-and-non-translatables.md`).
 *
 * Core never reads or interprets the text — a plain string the writer owns, exactly
 * like a shot row's own free-text fields (ADR 0004: no AI, no scoring).
 */

/** A document's translator notes, keyed by section id. */
export type TranslatorNotes = Record<string, string>

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/**
 * Read a document's translator notes tolerantly — a missing or damaged value reads as
 * no notes at all, never a reason the document will not open (the same posture
 * `translationsOf` and `deliverablesOf` take). Non-string or blank entries are dropped.
 */
export function translatorNotesOf(doc: { translatorNotes?: unknown }): TranslatorNotes {
  const value = doc.translatorNotes
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  const out: TranslatorNotes = {}
  for (const [sectionId, item] of Object.entries(value as Record<string, unknown>)) {
    if (!sectionId) continue
    const text = readText(item)
    if (text) out[sectionId] = text
  }
  return out
}

export function isTranslatorNotesEmpty(notes: TranslatorNotes): boolean {
  return Object.keys(notes).length === 0
}

/** One section's note, or `''` when it has none. */
export function translatorNoteFor(notes: TranslatorNotes, sectionId: string): string {
  return notes[sectionId] ?? ''
}

/**
 * Set (or clear) one section's note, residue-free: a blank note deletes the key rather
 * than storing `''`, so a document with every note cleared is byte-identical to one
 * that never had any (the `setChapterLabel`/`setTranslationSection` shape). This one
 * function is the add, the edit AND the remove — unlike a translation's own languages,
 * there is no separate list to manage, so a plain set-or-clear covers all three.
 */
export function setTranslatorNote(
  notes: TranslatorNotes,
  sectionId: string,
  text: string,
): TranslatorNotes {
  const next = { ...notes }
  if (text.trim()) next[sectionId] = text
  else delete next[sectionId]
  return next
}
