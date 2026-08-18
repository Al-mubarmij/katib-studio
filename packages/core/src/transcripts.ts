/**
 * Katib core — the AS-RECORDED transcript and the TRANSLATED transcript (`FR-U267`,
 * ADR 0036 §3).
 *
 * Two plain texts that are NOT the script, kept on the document beside it.
 *
 * WHY THEY ARE TWO TEXTS AND NOT ONE FIELD ON THE SCRIPT. R5's evidence is unanimous
 * and it is about reconciliation, not storage. Descript keeps "the script you wrote"
 * and "the transcript of what was actually said" apart, with an explicit human step
 * between them, and offers REPLACE rather than merge. Netflix tracks a translation as
 * its own timed file against a shared timeline, never as edits to the source. So the
 * script stays the script, and what was said and what it says in another language are
 * each their own text with their own name.
 *
 * WHAT THIS FILE REFUSES, and each refusal is R5's:
 *  · no transcription — nothing records, uploads or listens; the text arrives by paste;
 *  · no merging — there is no "apply to the script", no diff and no alignment;
 *  · no translation — the field holds a translation the writer already has, and the
 *    roadmap's translation lane stays its own later phase.
 *
 * They are excluded from the word count, both clocks, captions, the autocue and the
 * prompter by CONSTRUCTION — they live here, not in `Section.body` — which is exactly
 * the exclusion Materials already have. They ARE exportable, because a transcript that
 * cannot leave the studio is a transcript nobody will paste in.
 */

export interface Transcripts {
  /** What was actually said, pasted by the writer. Never generated. */
  recorded?: string
  /** The same piece in another language, pasted by the writer. Never generated. */
  translated?: string
  /**
   * The writer's own name for the language `translated` is in — "Arabic", "français",
   * whatever they call it. Free text on purpose: a language TAG would imply the studio
   * does something with it, and it does not.
   */
  translatedLanguage?: string
}

const EMPTY: Transcripts = {}

export type TranscriptField = 'recorded' | 'translated' | 'translatedLanguage'

export const TRANSCRIPT_FIELDS: readonly TranscriptField[] = [
  'recorded',
  'translated',
  'translatedLanguage',
]

function readText(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

/** Read the record defensively; a missing or damaged value reads as empty. */
export function transcriptsOf(doc: { transcripts?: unknown }): Transcripts {
  const value = doc.transcripts
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return EMPTY
  const raw = value as Record<string, unknown>
  const next: Transcripts = {}
  const recorded = readText(raw.recorded)
  const translated = readText(raw.translated)
  const language = readText(raw.translatedLanguage)
  if (recorded !== undefined) next.recorded = recorded
  if (translated !== undefined) next.translated = translated
  if (language !== undefined) next.translatedLanguage = language
  return next
}

export function isTranscriptsEmpty(value: Transcripts): boolean {
  return (
    (value.recorded ?? '') === '' &&
    (value.translated ?? '') === '' &&
    (value.translatedLanguage ?? '') === ''
  )
}

/** Set one field, residue-free: blanking it deletes the key rather than storing `''`. */
export function setTranscriptField(
  current: Transcripts,
  field: TranscriptField,
  value: string,
): Transcripts {
  const next: Transcripts = { ...current }
  if (value === '') delete next[field]
  else next[field] = value
  return next
}

/** Does the record hold a language name with no translation to name? Reported, never fixed. */
export function hasOrphanTranscriptLanguage(value: Transcripts): boolean {
  return (value.translatedLanguage ?? '') !== '' && (value.translated ?? '') === ''
}
