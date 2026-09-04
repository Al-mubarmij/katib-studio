/**
 * Filling a BRIEF from a file the writer was SENT (ADR 0182).
 *
 * A brief does not usually start in this studio. It arrives — from a client, a
 * producer, an editor — as a Word file, a Markdown file or a plain email saved to
 * disk, with its sections headed in the trade's own words. Until now the only way in
 * was to retype it, field by field, and the reason is plain in the code: the studio's
 * one import route (`backCatalogueImport.ts`) was written for a back catalogue of old
 * SCRIPTS, so it only ever knew how to make a whole document.
 *
 * THIS MODULE IS PURE and holds NO field names. It takes passages that already carry a
 * heading and a body, and the fields some profile declares, and says which passage
 * belongs to which field. Which fields exist, what they are called and what a client
 * might head them is DATA in the packs (ADR 0002) — so every project type that has a
 * brief gets this, in its own words, with nothing here changing.
 *
 * THREE RULES, and they follow the brief's own three (`brief.ts`):
 *
 *  1. **It never overwrites.** A field the writer has already written keeps their
 *     words; the incoming passage is reported instead. An import adds, it does not
 *     replace.
 *  2. **It never guesses.** A passage is placed only when its heading MATCHES a name
 *     the field declares. Nothing is placed by position, by length, or by being the
 *     only one left — a client's Background section is not the writer's angle.
 *  3. **Nothing is lost silently.** Every passage that was not placed comes back in
 *     `unplaced`, with its heading and its words, for the surface to show.
 */
import { isBriefEmpty, setBriefField, type Brief } from './brief'
import { normalizeSearchText } from './searchNormalization'

/** The narrow view of a pack's `BriefField` this needs. Core declares no field names. */
export interface BriefImportField {
  id: string
  label: string
  /**
   * What a sender might head this section, beyond the field's own label — the trade's
   * own words, in both languages. DATA in the pack, sourced there.
   */
  aliases?: readonly string[]
  /**
   * The field's shape, only so a CLOSED-CHOICE field can be left out (ADR 0192). A
   * choice field stores an id from a settled list, and a passage of a client's prose
   * is not one of those ids — placing it would store a value the form cannot show,
   * which is a silent loss dressed as a match. So a heading naming a choice field
   * matches nothing and comes back in `unplaced` under rule 3, where the writer reads
   * it and clicks the rung themselves.
   */
  shape?: string
}

/** One headed passage of a brief file: a heading and the words under it. */
export interface LabelledPassage {
  heading: string
  text: string
}

export interface BriefImportResult {
  /** The brief with every matched, still-empty field filled. */
  brief: Brief
  /** What was placed, so a surface can say so. */
  placed: { fieldId: string; heading: string }[]
  /** What was not placed, in the file's own order, with the reason. */
  unplaced: (LabelledPassage & { reason: 'no-matching-field' | 'field-already-written' })[]
}

/**
 * A brief file's passages, from sections that already have titles AND from the
 * `Label: value` lines a plain-text brief is written with.
 *
 * Both shapes are real and neither is rarer than the other: a `.docx` or Markdown brief
 * carries real headings, and an emailed one is as often a run of lines reading
 * "Objective: …". A section's own title heads whatever sits above its first labelled
 * line, so nothing is lost by the split.
 */
export function labelledPassages(
  sections: readonly { title: string; body: string }[],
  fields: readonly BriefImportField[],
): LabelledPassage[] {
  const names = fieldNames(fields)
  const passages: LabelledPassage[] = []
  for (const section of sections) {
    let heading = section.title.trim()
    let lines: string[] = []
    const flush = () => {
      const text = lines.join('\n').trim()
      if (heading || text) passages.push({ heading, text })
      lines = []
    }
    for (const line of section.body.split(/\r?\n/u)) {
      const label = labelledLine(line, names)
      if (label) {
        flush()
        heading = label.heading
        lines = label.rest ? [label.rest] : []
        continue
      }
      lines.push(line)
    }
    flush()
  }
  return passages.filter((passage) => passage.heading || passage.text)
}

/**
 * `Objective: bookings` → a heading and its first words.
 *
 * A line is a label ONLY when what stands before the colon is a name some field
 * actually answers to. Trying to recognise labels in general needs a heuristic — how
 * short, how many words, which punctuation — and every such heuristic reads "The rule
 * is this: say it once" as a label. Looking for the names we are looking for has no
 * such failure mode, and it costs nothing: an unrecognised line simply stays in the
 * passage it was already part of, where the surface still shows it.
 */
function labelledLine(line: string, names: Map<string, string>): { heading: string; rest: string } | null {
  const match = /^\s{0,3}(?:[-*•]\s*)?(?:\*\*)?([^:\n]{2,48}?)(?:\*\*)?\s*[:：]\s*(.*)$/u.exec(line)
  if (!match) return null
  const heading = match[1]?.trim() ?? ''
  if (!heading || !names.has(fold(heading))) return null
  return { heading, rest: match[2]?.trim() ?? '' }
}

/**
 * One heading, folded for comparison — through the studio's OWN normaliser, not a
 * second one. It lower-cases, drops Arabic diacritics and tatweel, folds alef
 * variants and bidi controls, and unifies digits (ADR 0163), so `التشكيل` on a heading
 * cannot stop it matching and `Tone of Voice` matches `tone of voice`.
 */
function fold(text: string): string {
  return normalizeSearchText(text.replace(/[:：]\s*$/u, ''))
    // Tatweel (U+0640) is a letter to Unicode, so the search normaliser leaves it: it
    // stretches a word's shape without changing the word, and a sender who justified a
    // heading must still match. The general Arabic hygiene module lands separately
    // (ADR 0163); when it does, this line reads from it rather than repeating it.
    .text.replace(/\u0640/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

/** Every name a field answers to, folded. The id counts: `tone-of-voice` reads as one. */
function namesOf(field: BriefImportField): string[] {
  return [field.id.replace(/-/gu, ' '), field.label, ...(field.aliases ?? [])]
    .map(fold)
    .filter((name) => name.length > 0)
}

/** Folded name → field id, first declaration winning, so two fields cannot both claim one. */
function fieldNames(fields: readonly BriefImportField[]): Map<string, string> {
  const names = new Map<string, string>()
  for (const field of fields) {
    if (field.shape === 'choice') continue
    for (const name of namesOf(field)) if (!names.has(name)) names.set(name, field.id)
  }
  return names
}

/**
 * Match each passage to a field and fill what is empty.
 *
 * Two passages heading the same field are JOINED rather than one winning: a sender who
 * wrote "Audience" twice meant both, and dropping the second would be a silent loss.
 */
export function briefFromPassages(
  passages: readonly LabelledPassage[],
  fields: readonly BriefImportField[],
  into: Brief,
): BriefImportResult {
  const names = fieldNames(fields)
  const taken = new Set(Object.keys(into.fields))
  const gathered = new Map<string, { heading: string; text: string }>()
  const unplaced: BriefImportResult['unplaced'] = []

  for (const passage of passages) {
    if (!passage.text.trim()) continue
    const fieldId = names.get(fold(passage.heading))
    if (fieldId === undefined) {
      unplaced.push({ ...passage, reason: 'no-matching-field' })
      continue
    }
    if (taken.has(fieldId)) {
      unplaced.push({ ...passage, reason: 'field-already-written' })
      continue
    }
    const already = gathered.get(fieldId)
    if (already) already.text = `${already.text}\n\n${passage.text.trim()}`
    else gathered.set(fieldId, { heading: passage.heading, text: passage.text.trim() })
  }

  let brief = into
  const placed: BriefImportResult['placed'] = []
  // The profile's own order, not the file's, so the result is the same however the
  // sender arranged their document.
  for (const field of fields) {
    const found = gathered.get(field.id)
    if (!found) continue
    brief = setBriefField(brief, field.id, found.text)
    placed.push({ fieldId: field.id, heading: found.heading })
  }
  return { brief, placed, unplaced }
}

/** True when a file gave the brief nothing at all — what a surface says "no" about. */
export function briefImportFoundNothing(result: BriefImportResult): boolean {
  return result.placed.length === 0 && isBriefEmpty(result.brief)
}
