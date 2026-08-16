/**
 * Katib core — the BRIEF: the few plain lines a video is decided by before a word of it
 * is written (ledger §4d, Phase 4). The one idea it promises, who it is for, what they
 * should do, and the angle it takes.
 *
 * THREE RULES, and they are the whole design.
 *
 *  1. **It is never a gate.** Every field is optional, an empty brief is a perfectly
 *     good brief, and nothing anywhere refuses to open, write, package or hand off a
 *     script because the brief is blank (ADR 0003 — the page is always editable).
 *     A brief is a note to yourself, not a form to be cleared.
 *  2. **The writer writes all of it.** Nothing here suggests, completes, ranks or
 *     scores a line, and nothing reads a brief back to say whether the script "matches"
 *     it — that would be the fake measure ADR 0004 forbids, and ADR 0024 already
 *     refused the same thing for titles (`FR-U142`).
 *  3. **The fields are DATA.** This module holds no field names at all: a brief is a
 *     bag of text keyed by field id, and which fields exist — their labels, their
 *     order, their help — is a `BriefProfile` in the packs (ADR 0002). A different kind
 *     of production brings its own fields without a line changing here.
 *
 * The record is DOCUMENT-owned, which is ADR 0024's decision applied again rather than
 * re-taken: the writer types into these fields, so ⌘Z in one of them has to undo THAT
 * and not an unrelated manuscript edit — and being on the document buys the one undo
 * route, the dirty mark, crash backup, explicit Save, History, Duplicate/Trash/Move and
 * `.ktb` with no second persistence model. (Whether a project holding SEVERAL scripts
 * should share one brief is the same open owner question as project-level packaging,
 * and is deliberately not settled in passing.)
 *
 * PURE: every function returns a NEW record, returns the SAME reference on a no-op, and
 * never mutates its input.
 */

/**
 * What the writer has put in the brief, keyed by the profile's field id.
 *
 * A plain keyed bag rather than named properties, for the same reason
 * `Packaging.chapterLabels` is one: the keys belong to DATA. A field that has never
 * been written carries no key, and blanking a field DELETES its key rather than
 * storing an empty string — the residue-free posture every optional record here has.
 */
export interface Brief {
  fields: Record<string, string>
}

/** A brief with nothing in it — what `briefOf` supplies for a document that has none. */
export function emptyBrief(): Brief {
  return { fields: {} }
}

/**
 * The document's brief, or an empty one when it has none.
 *
 * TOLERANT in the same way `packagingOf` is: a document written before briefs existed
 * simply has no field, and a damaged value reads as far as it can rather than throwing.
 * A brief must never be the reason a document will not open.
 */
export function briefOf(doc: { brief?: unknown }): Brief {
  const raw = doc.brief
  if (typeof raw !== 'object' || raw === null) return emptyBrief()
  const stored = (raw as { fields?: unknown }).fields
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return emptyBrief()
  const fields: Record<string, string> = {}
  for (const [key, value] of Object.entries(stored as Record<string, unknown>)) {
    if (typeof value === 'string' && value.trim() !== '') fields[key] = value
  }
  return { fields }
}

/** True when nothing has been written into the brief. */
export function isBriefEmpty(brief: Brief): boolean {
  return Object.keys(brief.fields).length === 0
}

/** One field's text, or `''` when it has never been written. */
export function briefField(brief: Brief, fieldId: string): string {
  return brief.fields[fieldId] ?? ''
}

/**
 * Write one field. Blanking it removes the key rather than storing an empty string, so
 * a brief that was filled in and cleared again is byte-identical to one that never was.
 * Returns the SAME record when the text has not moved.
 */
export function setBriefField(brief: Brief, fieldId: string, text: string): Brief {
  const current = brief.fields[fieldId]
  if (text.trim() === '') {
    if (current === undefined) return brief
    const fields = { ...brief.fields }
    delete fields[fieldId]
    return { fields }
  }
  if (current === text) return brief
  return { fields: { ...brief.fields, [fieldId]: text } }
}
