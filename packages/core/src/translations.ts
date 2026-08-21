/**
 * Katib core — TRANSLATIONS of the script, aligned by section (de-personalization #6,
 * supersedes ADR 0036 §3's transcript model).
 *
 * A translation is the script's own words in ANOTHER LANGUAGE — the writer's own,
 * keyed by SECTION id, the same anchor every other cross-reference in this studio
 * already uses (comments, materials, delivery marks, captions' `sectionId`, shot rows).
 * Aligning by section is not a new data shape; it is the one peg the codebase already
 * hangs everything off. Sentence-level alignment (the CAT-tool ideal) is a materially
 * bigger later step and is deliberately not attempted here.
 *
 * N LANGUAGES, never one slot: YouTube carries unbounded caption-language tracks and
 * Netflix tracks per-language files in parallel, so "how many languages" is unbounded
 * everywhere the trade was checked (`research/transcripts-captions-and-translation.md`).
 *
 * WHAT THIS REFUSES: no machine translation, no transcription, no alignment automation —
 * the text arrives by the writer typing or pasting it (ADR 0004, no AI). Excluded from
 * the word count and both clocks BY CONSTRUCTION: they live here, not in `Section.body`,
 * exactly the exclusion Materials and the old transcripts had.
 *
 * WHAT IS GONE: the AS-RECORDED transcript that used to live beside this (ADR 0036 §3's
 * `recorded` field) is CUT. What was actually said is a post-production record, and this
 * studio ends at Hand off, before the shoot — a transcript cannot be authored here
 * without the finished video, so it has no place in a pre-production tool.
 */

/** One language version of the script, its text aligned to the script by section. */
export interface Translation {
  /** Stable id for this language version — the provider mints it. */
  id: string
  /**
   * The writer's own name for the language — "Arabic", "français", whatever they call
   * it. Free text on purpose: a language TAG would imply the studio does something with
   * it (matching, machine translation), and it does not.
   */
  language: string
  /**
   * The script's text in this language, keyed by section id. A missing key is a section
   * the writer has not translated yet, not an empty string — residue-free, like every
   * other keyed record here.
   */
  sections: Record<string, string>
}

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/** The per-section map, read tolerantly: non-string or blank values are dropped. */
function readSections(value: unknown): Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (!key) continue
    const text = readText(item)
    if (text) out[key] = text
  }
  return out
}

/**
 * Read the translations off a document defensively — a missing or damaged value reads
 * as an empty list, never a reason a document will not open (the same tolerance
 * `deliverablesOf` and the old `transcriptsOf` use). Duplicate or blank ids are dropped.
 */
export function translationsOf(doc: { translations?: unknown }): Translation[] {
  const value = doc.translations
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const list: Translation[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    seen.add(raw.id)
    list.push({ id: raw.id, language: readText(raw.language), sections: readSections(raw.sections) })
  }
  return list
}

export function isTranslationsEmpty(list: readonly Translation[]): boolean {
  return list.length === 0
}

/** Append a language, refusing a duplicate or blank id. Same reference on refusal. */
export function addTranslation(list: readonly Translation[], translation: Translation): Translation[] {
  if (!translation.id.trim() || list.some((item) => item.id === translation.id)) return [...list]
  return [...list, translation]
}

/** Remove one language by id. */
export function removeTranslation(list: readonly Translation[], id: string): Translation[] {
  return list.filter((item) => item.id !== id)
}

/** Rename one language — the writer's own free-text name. */
export function setTranslationLanguage(
  list: readonly Translation[],
  id: string,
  language: string,
): Translation[] {
  return list.map((item) => (item.id === id ? { ...item, language } : item))
}

/**
 * Set (or clear) one section's text for one language, residue-free: blanking it deletes
 * the section key rather than storing `''`, so a translation carries only the sections
 * the writer actually put words into.
 */
export function setTranslationSection(
  list: readonly Translation[],
  id: string,
  sectionId: string,
  text: string,
): Translation[] {
  return list.map((item) => {
    if (item.id !== id) return item
    const sections = { ...item.sections }
    if (text) sections[sectionId] = text
    else delete sections[sectionId]
    return { ...item, sections }
  })
}

/**
 * The script's sections paired with one language's text, in document order — the shape
 * `captionsFromSections` reads to derive that language's caption draft. A section with
 * no translated text yet contributes an empty body, which the caption deriver skips,
 * exactly as it skips an untranslated (empty) section of the script itself.
 */
export function translationSectionBodies(
  sections: readonly { id: string }[],
  translation: Translation,
): { id: string; body: string }[] {
  return sections.map((section) => ({ id: section.id, body: translation.sections[section.id] ?? '' }))
}

/* ---- coverage: which sections are translated in each language (LANG-009) ------
 *
 * A plain readout of what is PRESENT, never a quality score — the same posture the
 * source-lineage Coverage lens takes ("presence, not a verdict", ADR 0004), and the same
 * shape every localization tool ships (Weblate's "untranslated strings", Crowdin's
 * "Untranslated" filter and per-language progress). It is deliberately NOT called
 * "coverage" to a writer — that word already names the source-lineage lens (ADR 0039);
 * the surface reads "untranslated sections".
 *
 * Two honesty rules decide the arithmetic:
 *  · The denominator is only sections that HAVE prose. A section with no script text
 *    needs no translation, so it is never counted "untranslated" — the same sections the
 *    caption deriver reads (an empty body contributes no captions).
 *  · "Translated" is non-blank stored text for that section, which is exactly what a
 *    language's caption draft is built from — so "this section lacks a translation" and
 *    "this section lacks captions in that language" are the one fact, answered once.
 */
export interface TranslationCoverage {
  /** The languages, in the order they were added. */
  languages: { id: string; language: string }[]
  /**
   * Every section that has prose (the ones that need translating), in document order,
   * with the ids of the languages that already carry its text.
   */
  sections: { id: string; title: string; translatedIn: string[] }[]
  /** Per language id → how many of `sections` it has non-blank text for. */
  counts: Record<string, number>
}

export function translationCoverage(
  sections: readonly { id: string; title: string; body: string }[],
  translations: readonly Translation[],
): TranslationCoverage {
  const languages = translations.map((translation) => ({
    id: translation.id,
    language: translation.language,
  }))
  const rows = sections
    .filter((section) => section.body.trim() !== '')
    .map((section) => ({
      id: section.id,
      title: section.title,
      translatedIn: translations
        .filter((translation) => (translation.sections[section.id] ?? '').trim() !== '')
        .map((translation) => translation.id),
    }))
  const counts: Record<string, number> = {}
  for (const translation of translations) {
    counts[translation.id] = rows.filter((row) => row.translatedIn.includes(translation.id)).length
  }
  return { languages, sections: rows, counts }
}
