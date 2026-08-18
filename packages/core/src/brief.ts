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

/* ---- WHERE THE BRIEF LIVES: the project, not the document (ADR 0037, D1) ------
 *
 * ADR 0029 settled that a project is one video's JOB — the script, plus what is cut
 * from it — and named the Brief as "the only record genuinely in the wrong place".
 * One idea decides the video; a Short cut from that video does not get a second idea.
 * So the brief moves up one level, and everything cut from the script inherits it.
 *
 * TWO THINGS MAKE THE MOVE SAFE, and they are the whole design:
 *
 *  1. **It is a READ-TIME rule, so nothing on disk is rewritten.** A project that has
 *     never had its Brief opened has no stored brief, and `resolveProjectBrief` reads
 *     the one on its documents instead — exactly the way a document with no
 *     `projectId` resolves to the default project (ADR 0012) and a project with no
 *     `projectTypeId` resolves to the plain type (ADR 0023). The migration is a
 *     function, not a pass over the store: it cannot be half-done, and deleting one
 *     key undoes it.
 *  2. **The first write LIFTS what was already there.** Typing into the Brief writes
 *     the RESOLVED record — the document's own fields plus the keystroke — to the
 *     project, so a project migrating on its first edit never loses the lines the
 *     writer wrote before the move. The document's own `brief` key is deliberately
 *     left where it is: it is inert once the project has one, and leaving it is what
 *     makes the move reversible and lossless in both directions.
 *
 * The record goes in the project's forward-compat `metadata` bag, which is where every
 * project-level fact this studio keeps already lives (`projectTypeId`, `nameChosen`),
 * for the reason `project.ts` gives there: a project written before the key existed
 * simply has no key.
 */

/** The `metadata` key a project's brief is stored under. Never renamed. */
export const PROJECT_BRIEF_KEY = 'brief'

/** The narrow shape these helpers need of a project — its bag, and nothing else. */
export interface BriefCarrier {
  metadata?: Record<string, unknown>
}

/**
 * The project's OWN brief, or null when it has never had one written.
 *
 * Null and "empty" are different answers here, and the difference is the migration:
 * null means "nothing stored, go and look at the documents", while an empty record
 * means "the writer cleared it" — and a cleared brief must not silently come back from
 * a document. That is why `withProjectBrief` stores an empty record rather than
 * deleting the key once the project has one.
 */
export function projectBriefOf(project: BriefCarrier): Brief | null {
  const raw = project.metadata?.[PROJECT_BRIEF_KEY]
  if (typeof raw !== 'object' || raw === null) return null
  return briefOf({ brief: raw })
}

/**
 * Store the project's brief. Returns the SAME reference on a no-op, so a caller can
 * skip a write, and never stamps `updatedAt` — the same posture `withProjectType` and
 * `withProjectNamed` take, because these are facts about the project rather than edits
 * to the writing.
 *
 * A project that has never carried a brief and is handed an empty one keeps no key at
 * all, so nothing is written for a Brief node that was merely LOOKED at.
 */
export function withProjectBrief<T extends BriefCarrier>(project: T, brief: Brief): T {
  const current = projectBriefOf(project)
  if (current === null && isBriefEmpty(brief)) return project
  if (current !== null && sameBrief(current, brief)) return project
  return { ...project, metadata: { ...project.metadata, [PROJECT_BRIEF_KEY]: brief } }
}

/** Field-by-field equality, so a no-op write is recognised as one. */
function sameBrief(left: Brief, right: Brief): boolean {
  const keys = Object.keys(left.fields)
  if (keys.length !== Object.keys(right.fields).length) return false
  return keys.every((key) => left.fields[key] === right.fields[key])
}

/**
 * Which document a project's brief is being read forward FROM, or null when the
 * project has its own (or when no document carries one).
 *
 * The rule is the first document in the PROJECT'S OWN ORDER with something written in
 * it. Deterministic on purpose: a job that somehow holds two briefed documents must
 * resolve to the same one on every read, and the project's order is the one the writer
 * can see and rearrange.
 */
export function briefMigrationSource<T extends { id: string; brief?: unknown }>(
  project: BriefCarrier,
  documents: readonly T[],
): T | null {
  if (projectBriefOf(project) !== null) return null
  return documents.find((doc) => !isBriefEmpty(briefOf(doc))) ?? null
}

/**
 * The brief for this job — the project's own, or the one still sitting on a document
 * from before the move. Never throws and never returns null: a job always has a brief,
 * even if every line of it is blank.
 */
export function resolveProjectBrief<T extends { id: string; brief?: unknown }>(
  project: BriefCarrier,
  documents: readonly T[],
): Brief {
  const own = projectBriefOf(project)
  if (own !== null) return own
  const source = briefMigrationSource(project, documents)
  return source ? briefOf(source) : emptyBrief()
}
