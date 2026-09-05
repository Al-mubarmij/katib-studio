/**
 * Katib core — the words this project spells its own way.
 *
 * A writer's own work carries words no dictionary and no word list knows: the people in
 * it, the places, a coined term, a product, a character, and — for a piece written in
 * Arabic — the spelling this particular work has settled on for a foreign name. They are
 * correct, they are the writer's, and until now the studio had nowhere to be told so. The
 * consequence was two-sided: the Arabic spelling check spoke about words that were never
 * wrong, and the person who receives the finished script received no list of them.
 *
 * WHERE THE RECORD LIVES: the PROJECT, and the reasoning is `brief.ts`'s, applied again.
 * A project is one job; a Short cut out of the script, a newsletter derived from it and a
 * translation of it are the same job, and the name of the person in it does not change
 * between them. So the list sits one level above the document, in the project's
 * forward-compat `metadata` bag — where `projectTypeId`, `nameChosen` and the brief
 * already are, for the reason `project.ts` gives there: a project written before the key
 * existed simply has no key. `project.ts` has named a "later show lexicon" as belonging
 * here since ADR 0012; this is that record.
 *
 * THERE IS NO MIGRATION, and that is deliberate rather than lucky. A project with no
 * stored list has no words of its own, which is the true answer for every project on disk
 * — so nothing is rewritten, nothing can be half-migrated, and deleting one key undoes
 * the whole feature. The brief needed a read-time rule because it was MOVING a record
 * that already existed; this record never existed anywhere else.
 *
 * NOT A DICTIONARY ACROSS PROJECTS. One writer's two jobs are two vocabularies — the
 * names in a documentary about Khartoum are not the names in a product launch — and the
 * studio has no cross-project home to put one in: every record it keeps belongs to a
 * document or to a project (ADR 0012, ADR 0013). A word wanted in a second project is
 * added there, which is also the only version of this that stays true when the writer
 * shares one project and not the other.
 *
 * The helpers are PURE, immutable, and return the SAME reference on a no-op so a caller
 * can skip a write — the convention `document.ts`, `project.ts` and `brief.ts` all keep.
 */

/** The `metadata` key a project's own words are stored under. Never renamed. */
export const PROJECT_LEXICON_KEY = 'lexicon'

/**
 * One word this project spells its own way.
 *
 * TWO FIELDS, and the shortness is the decision. A row a writer will not fill in is a row
 * that ships empty, and every field beyond the word itself has to earn the typing: the
 * word is what the checks need, and one line of plain description is what the person
 * receiving the script needs. Everything else a studio could ask for here already has a
 * home — how to SAY it is the Pronunciation list (ADR 0073), what must not be translated
 * is the translator's own mark (ADR 0100), and neither is duplicated here.
 *
 * NO LANGUAGE FIELD ON PURPOSE. The script the word is written in already says which
 * checks will ever see it, and asking a bilingual writer to declare in a select what the
 * letters already state is a field with one correct answer — which is a field the studio
 * should fill in itself. `arabicOwnWords` below reads it from the characters.
 */
export interface LexiconEntry {
  /** Stable id, minted by the caller the way every other record's is. */
  id: string
  /** The word or name, exactly as this project spells it. */
  word: string
  /** One plain line: who they are, what it means, how it is to be handled. Optional. */
  note?: string
}

/** The narrow shape these helpers need of a project — its bag, and nothing else. */
export interface LexiconCarrier {
  metadata?: Record<string, unknown>
}

/** Is there nothing in this row a reader could use? */
export function isBlankLexiconEntry(entry: LexiconEntry): boolean {
  return entry.word.trim().length === 0 && (entry.note ?? '').trim().length === 0
}

/** Read one stored row, dropping anything that is not the shape above. */
function readEntry(value: unknown): LexiconEntry | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  if (typeof raw.id !== 'string' || typeof raw.word !== 'string') return null
  const entry: LexiconEntry = { id: raw.id, word: raw.word }
  if (typeof raw.note === 'string' && raw.note.length > 0) entry.note = raw.note
  return entry
}

/**
 * This project's own words, in the order the writer keeps them. Empty for a project that
 * has never had any — never null, so no caller has a second case to handle.
 */
export function projectLexiconOf(project: LexiconCarrier): LexiconEntry[] {
  const raw = project.metadata?.[PROJECT_LEXICON_KEY]
  if (!Array.isArray(raw)) return []
  const out: LexiconEntry[] = []
  for (const value of raw) {
    const entry = readEntry(value)
    if (entry) out.push(entry)
  }
  return out
}

/**
 * Store this project's own words. Returns the SAME reference on a no-op, and never
 * stamps `updatedAt` — the posture `withProjectBrief`, `withProjectType` and
 * `withProjectNamed` all take, because these are facts about the project rather than
 * edits to the writing.
 *
 * A project that has never carried the key and is handed an empty list keeps no key at
 * all, so nothing is written for a list that was merely LOOKED at.
 */
export function withProjectLexicon<T extends LexiconCarrier>(
  project: T,
  entries: readonly LexiconEntry[],
): T {
  const current = projectLexiconOf(project)
  const stored = project.metadata?.[PROJECT_LEXICON_KEY] !== undefined
  if (!stored && entries.length === 0) return project
  if (sameLexicon(current, entries)) return project
  return { ...project, metadata: { ...project.metadata, [PROJECT_LEXICON_KEY]: [...entries] } }
}

/** Field-by-field equality, so a no-op write is recognised as one. */
function sameLexicon(left: readonly LexiconEntry[], right: readonly LexiconEntry[]): boolean {
  if (left.length !== right.length) return false
  return left.every((entry, index) => {
    const other = right[index]
    return (
      other !== undefined &&
      entry.id === other.id &&
      entry.word === other.word &&
      (entry.note ?? '') === (other.note ?? '')
    )
  })
}

/** Add an empty row at the end, for the writer to type into. */
export function addLexiconEntry(
  entries: readonly LexiconEntry[],
  id: string,
  word = '',
): LexiconEntry[] {
  return [...entries, { id, word }]
}

/**
 * Change one row's fields. Returns the SAME reference when the id is not there or nothing
 * actually differs.
 */
export function updateLexiconEntry(
  entries: readonly LexiconEntry[],
  id: string,
  patch: Partial<Omit<LexiconEntry, 'id'>>,
): readonly LexiconEntry[] {
  const index = entries.findIndex((entry) => entry.id === id)
  const current = entries[index]
  if (current === undefined) return entries
  const next: LexiconEntry = { ...current, ...patch }
  if (next.note !== undefined && next.note.length === 0) delete next.note
  if (next.word === current.word && (next.note ?? '') === (current.note ?? '')) return entries
  const out = [...entries]
  out[index] = next
  return out
}

/** Take one row out. Returns the SAME reference when the id is not there. */
export function removeLexiconEntry(
  entries: readonly LexiconEntry[],
  id: string,
): readonly LexiconEntry[] {
  if (!entries.some((entry) => entry.id === id)) return entries
  return entries.filter((entry) => entry.id !== id)
}

/**
 * Is this word already one of the project's own?
 *
 * Compared on the trimmed, case-folded word, because "Khartoum" and "khartoum" are one
 * entry to a writer and offering to add the second is offering to add a duplicate. Arabic
 * has no case, so `toLowerCase` leaves it exactly as written — which is why this needs no
 * second branch.
 */
export function lexiconHasWord(entries: readonly LexiconEntry[], word: string): boolean {
  const key = word.trim().toLowerCase()
  if (key.length === 0) return false
  return entries.some((entry) => entry.word.trim().toLowerCase() === key)
}

/**
 * The words themselves, for a check to be told about. Blank rows are left out: a row the
 * writer has opened and not filled in is not a word, and passing "" to a matcher that
 * compares on equality would silence every empty token it ever sees.
 */
export function lexiconWords(entries: readonly LexiconEntry[]): string[] {
  const out: string[] = []
  for (const entry of entries) {
    const word = entry.word.trim()
    if (word.length > 0) out.push(word)
  }
  return out
}
