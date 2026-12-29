/**
 * Katib core — THE LANGUAGE A PROJECT IS WRITTEN IN, when the writer says so (ADR 0243 §1).
 *
 * Until this, nothing stored a language: every passage, every document and the hand-off
 * read it from the letters (`passageLanguage.ts`, `documentIsPredominantlyArabic`). That
 * reading has a name, Automatic, which is the absence of this record. The language is
 * chosen when the project is made, in the New project window, as Pages chooses it
 * in its template chooser (the owner's ruling of 2026-09-26), and changed afterwards from
 * one control that remembers the choice, as Docs, Word and Obsidian give
 * (`reference/patterns/a-documents-language-and-direction.md`). This is where the choice
 * is remembered.
 *
 * WHAT IS STORED. The declared languages as BCP 47 codes: one (`ar`, a variety such as
 * `arz`, or `en`), or two for a project written in both. Which choices exist, what each
 * is called and what it drives is pack DATA (`@katib/packs`' `PROJECT_LANGUAGE_CHOICES`);
 * core only owns where the codes live, as it does for the project's type. Where there are
 * two, their order is arbitrary and means nothing (ADR 0183: no default language).
 *
 * WHERE. The project's forward-compat `metadata` bag, the home of every project-level
 * fact (`projectTypeId`, `nameChosen`, the brief). So it travels as they do, with nothing
 * added to any format: whole in a `.ktb` (the bundle carries the project record), and as
 * the project record's `metadata` field in a shared project (`PROJECT_FIELD_HOMES` gives
 * `metadata` the home `record`). The canvas schema and the wire are unchanged.
 *
 * RESIDUE-FREE, TOLERANT AND UNDATED, the posture of every fact in that bag: Automatic
 * deletes the key, so a project that never chose is byte-identical to one written before
 * this existed; an unreadable value reads as Automatic rather than throwing; and choosing
 * does not stamp `updatedAt`, because it is a fact about the job, not an edit to the
 * writing (ADR 0226 §4).
 *
 * PURE: no I/O, no clock.
 */
import type { ProjectMetadata } from './project'

/** The `metadata` key a project's declared languages are stored under. Never renamed. */
export const PROJECT_LANGUAGE_KEY = 'language'

/** The narrow shape these helpers need of a project: its bag, and nothing else. */
export interface ProjectLanguageCarrier {
  metadata?: ProjectMetadata
}

/**
 * The project's declared languages, or null for Automatic: nothing chosen, so the writing
 * decides, as it always has. A value that is not a list of codes reads as null; a list
 * keeps the codes that read.
 */
export function projectLanguagesOf(project: ProjectLanguageCarrier): readonly string[] | null {
  const raw = project.metadata?.[PROJECT_LANGUAGE_KEY]
  if (!Array.isArray(raw)) return null
  const codes = raw
    .filter((code): code is string => typeof code === 'string')
    .map((code) => code.trim())
    .filter((code) => code !== '')
  return codes.length === 0 ? null : codes
}

/** Two lists of codes hold the same languages, in any order. */
function sameLanguages(a: readonly string[] | null, b: readonly string[] | null): boolean {
  if (a === null || b === null) return a === b
  if (a.length !== b.length) return false
  const held = new Set(a)
  return b.every((code) => held.has(code))
}

/**
 * Declare the project's languages, or go back to Automatic with null (or an empty list).
 * Returns the SAME reference when nothing changes, so a caller can skip the write.
 */
export function withProjectLanguages<T extends ProjectLanguageCarrier>(
  project: T,
  codes: readonly string[] | null,
): T {
  const next = codes === null ? null : codes.map((code) => code.trim()).filter((code) => code !== '')
  const declared = next === null || next.length === 0 ? null : next
  if (sameLanguages(projectLanguagesOf(project), declared)) return project
  if (declared === null) {
    if (project.metadata?.[PROJECT_LANGUAGE_KEY] === undefined) return project
    const metadata = { ...project.metadata }
    delete metadata[PROJECT_LANGUAGE_KEY]
    return { ...project, metadata }
  }
  return { ...project, metadata: { ...project.metadata, [PROJECT_LANGUAGE_KEY]: [...declared] } }
}

/**
 * A word the studio puts into the writer's content, as data (ADR 0243 §2): its English
 * form, and the form in each language a named source gives. `SectionSlot` already has this
 * shape (`label` and `labels`, ADR 0219), and so does every other seeded word that waits
 * for its Arabic: a word with no `labels` entry for a language stays English there.
 */
export interface WordInLanguages {
  readonly label: string
  readonly labels?: Readonly<Record<string, string>>
}

/**
 * THE ONE LOOKUP for the studio's own words in a project's content (ADR 0243 §2): the
 * word in the language the project is set to, or its English form when the project is
 * Automatic, in both languages, or in a language the word has no source for. A seeded word
 * that names one thing in either language, as a document's name does («النص» for "Script"),
 * reads through here, so its Arabic is one `labels` entry in the pack, never a change of
 * code. A section's seeded name is not such a word: it is a part of the language's own
 * structure (`structureInLanguage.ts`).
 */
export function wordInLanguage(word: WordInLanguages, language: string | null | undefined): string {
  if (!language) return word.label
  return word.labels?.[language] ?? word.label
}

/**
 * Whether a title is still the studio's own word, in any of its languages, character for
 * character (ADR 0219's rule, widened by ADR 0243 §2 to the form a project's language
 * seeded, so a document named «النص» is still the studio's name). Anything else is the
 * writer's, and nothing re-words it.
 */
export function isStudioWord(title: string, word: WordInLanguages): boolean {
  const typed = title.trim()
  return typed === word.label || Object.values(word.labels ?? {}).includes(typed)
}
