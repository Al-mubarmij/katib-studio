/**
 * Katib core — THE FOUR RECLAIMED CRAFT INSTRUMENTS (roadmap, "The remaining craft
 * instruments"; ADR 0187). Four things a writer sets down beside the piece and reads
 * back later: the Spark, the Worry Ledger, the Obvious List, and the constraints they
 * are writing under.
 *
 * WHY THEY ARE ONE FILE AND NOT FOUR. They are one unit of work and they share one
 * contract to the letter: each is a small, optional, DOCUMENT-owned record of the
 * writer's OWN words, written through the ordinary edit door (one ⌘Z step, dirty until
 * an explicit save), residue-free (the last thing removed deletes the key, so a
 * document nobody used the instrument on is byte-identical to one written before it
 * existed), and read by nothing that judges. Splitting them into four modules would
 * repeat that contract four times and hide the fact that it is one.
 *
 * WHY DOCUMENT-OWNED and not project-owned: it is `beatSheet`'s and `sceneCard`'s
 * posture, taken again rather than re-argued (`craft.ts` §6, ADR 0024's rule). The
 * writer types into these, so ⌘Z has to undo THAT — and being on the document buys the
 * one undo route, the dirty mark, crash backup, History, Duplicate, Trash and `.ktb`
 * with no second persistence model.
 *
 * THE POSTURE (Charter principle 6): craft is OPTIONAL, PULL-ONLY and POST-HOC. None of
 * these four leads, none is a gate, none rewrites a word, and none produces a score
 * (ADR 0004). The constraint family is the one that had to be argued down to that line
 * and the argument is written where it lives, in `CONSTRAINT_SHAPES` below and in
 * `craftCatalogue.ts`.
 *
 * BOTH LANGUAGES, EQUALLY. Every one of the four holds the writer's own words, so three
 * of them are language-blind by construction. The fourth — the constraint family — is
 * the one that could have shipped English-only, and did not: its checks count words and
 * sentences through `countWords` and `splitSentences` (both already bilingual), and the
 * avoid-list matches through `checks.ts`'s own normaliser, which reads Arabic through
 * its marks and attached prefixes. No constraint in the catalogue needs a dictionary or
 * a part-of-speech tagger, which is exactly why none of the corset family's
 * "no adjectives" / "only words that existed before 1900" members is in it.
 *
 * PURE: no clock (timestamps are passed in), no DOM, no I/O — `document.ts`'s contract.
 */
import { type StudioDocument } from './document'
import type { ProjectMetadata } from './project'

/* ========================================================================== */
/* 1. The Spark — the founding note                                           */
/* ========================================================================== */

/**
 * Why this piece exists, in the writer's own words, written at the start and read back
 * when the draft has wandered.
 *
 * TWO DATES, and they are the whole honesty of the record. `writtenAt` is when the
 * spark was first set down and never moves again; `rewrittenAt` appears only if the
 * writer changed the words afterwards. A studio that showed one date and let the words
 * be edited underneath it would be stating something false — and one that refused the
 * edit outright would be a gate over the writer's own note, which ADR 0003 does not
 * allow anywhere else either. So the record simply says what happened.
 */
export interface Spark {
  /** The founding note, verbatim. */
  text: string
  /** When it was first written — ISO. Never moves. */
  writtenAt: string
  /** When the words were last changed, if they ever were — ISO. */
  rewrittenAt?: string
}

/** The document's spark, or null when it has none. Tolerant: a damaged value reads as none. */
export function sparkOf(doc: { spark?: unknown }): Spark | null {
  const raw = doc.spark
  if (typeof raw !== 'object' || raw === null) return null
  const { text, writtenAt, rewrittenAt } = raw as Record<string, unknown>
  if (typeof text !== 'string' || text.trim() === '') return null
  if (typeof writtenAt !== 'string' || writtenAt === '') return null
  const spark: Spark = { text, writtenAt }
  if (typeof rewrittenAt === 'string' && rewrittenAt !== '') spark.rewrittenAt = rewrittenAt
  return spark
}

/**
 * Write the spark. The first write sets `writtenAt`; a later one that actually changes
 * the words keeps it and stamps `rewrittenAt`. Blanking it removes the record entirely
 * rather than storing an empty string, and re-writing after that starts a new founding
 * date — because it is a new founding note.
 *
 * Returns the SAME document when nothing moved.
 */
export function setSpark(doc: StudioDocument, text: string, now: string): StudioDocument {
  const current = sparkOf(doc)
  const trimmed = text.trim()
  if (trimmed === '') {
    if (doc.spark === undefined) return doc
    const next = { ...doc }
    delete next.spark
    return next
  }
  if (current === null) return { ...doc, spark: { text: trimmed, writtenAt: now } }
  if (current.text === trimmed) return doc
  return { ...doc, spark: { text: trimmed, writtenAt: current.writtenAt, rewrittenAt: now } }
}

/* ========================================================================== */
/* 2. The Worry Ledger — park it, keep writing                                */
/* ========================================================================== */

/**
 * One worry, parked. The point of the instrument is the SPEED of getting it out of the
 * writer's head without leaving the page, so the record is one line and a time and
 * nothing else — no kind, no severity, no target, nothing to fill in.
 *
 * `settled` is the writer's own tick, and it is a mark rather than a removal because
 * a worry you decided was groundless is worth seeing at the end of a draft. Removing
 * one outright is the other route, and it is an ordinary undoable edit.
 */
export interface Worry {
  id: string
  /** The worry in the writer's own words, verbatim. */
  text: string
  parkedAt: string // ISO
  /** Ticked when the writer has dealt with it, or decided it was nothing. */
  settled?: boolean
}

/** How many parked worries a document keeps. Past this, the oldest fall off the end. */
export const MAX_WORRIES = 200

/** The document's parked worries, newest first. Tolerant: damaged rows are skipped. */
export function worriesOf(doc: { worries?: unknown }): Worry[] {
  if (!Array.isArray(doc.worries)) return []
  const out: Worry[] = []
  for (const raw of doc.worries) {
    if (typeof raw !== 'object' || raw === null) continue
    const { id, text, parkedAt, settled } = raw as Record<string, unknown>
    if (typeof id !== 'string' || id === '') continue
    if (typeof text !== 'string' || text.trim() === '') continue
    if (typeof parkedAt !== 'string' || parkedAt === '') continue
    const worry: Worry = { id, text, parkedAt }
    if (settled === true) worry.settled = true
    out.push(worry)
  }
  return out
}

/** Park a worry. Empty text is a no-op, so a mis-hit shortcut leaves nothing behind. */
export function parkWorry(doc: StudioDocument, text: string, now: string): StudioDocument {
  const trimmed = text.trim()
  if (trimmed === '') return doc
  const worry: Worry = { id: crypto.randomUUID(), text: trimmed, parkedAt: now }
  return { ...doc, worries: [worry, ...worriesOf(doc)].slice(0, MAX_WORRIES) }
}

/** Tick a worry as settled, or un-tick it. Unknown ids are a no-op. */
export function setWorrySettled(doc: StudioDocument, id: string, settled: boolean): StudioDocument {
  const worries = worriesOf(doc)
  if (!worries.some((w) => w.id === id)) return doc
  return {
    ...doc,
    worries: worries.map((w) => {
      if (w.id !== id) return w
      if (!settled) {
        const { settled: _drop, ...rest } = w
        return rest
      }
      return { ...w, settled: true }
    }),
  }
}

/** Let a worry go. Removing the last one deletes the key — no residue. */
export function removeWorry(doc: StudioDocument, id: string): StudioDocument {
  const worries = worriesOf(doc)
  if (!worries.some((w) => w.id === id)) return doc
  const kept = worries.filter((w) => w.id !== id)
  if (kept.length === 0) {
    const next = { ...doc }
    delete next.worries
    return next
  }
  return { ...doc, worries: kept }
}

/* ========================================================================== */
/* 3. The Obvious List — the takes you are ruling out                         */
/* ========================================================================== */

/**
 * The obvious takes on this subject, written by the writer, before the piece.
 *
 * FIVE SLOTS, and the number is the instrument. An open-ended list is a brainstorm and
 * gets abandoned at two; a fixed small number is a ritual that finishes. The list is
 * stored as plain strings in slot order, trailing blanks trimmed, so a writer who fills
 * three slots stores three.
 */
export const OBVIOUS_LIST_SLOTS = 5

/** The document's obvious takes, in slot order. Tolerant: non-strings are dropped. */
export function obviousTakesOf(doc: { obviousTakes?: unknown }): string[] {
  if (!Array.isArray(doc.obviousTakes)) return []
  return doc.obviousTakes
    .filter((t): t is string => typeof t === 'string')
    .slice(0, OBVIOUS_LIST_SLOTS)
}

/**
 * Write one slot. Blanking the last written slot removes the record when nothing is
 * left, the residue-free rule every optional record here carries.
 */
export function setObviousTake(doc: StudioDocument, index: number, text: string): StudioDocument {
  if (!Number.isInteger(index) || index < 0 || index >= OBVIOUS_LIST_SLOTS) return doc
  const takes = obviousTakesOf(doc)
  const next = [...takes]
  while (next.length <= index) next.push('')
  if (next[index] === text) return doc
  next[index] = text
  // Trailing empties carry nothing: a list of one take and four blanks is a list of one.
  while (next.length > 0 && (next[next.length - 1] ?? '').trim() === '') next.pop()
  if (next.length === 0) {
    if (doc.obviousTakes === undefined) return doc
    const cleared = { ...doc }
    delete cleared.obviousTakes
    return cleared
  }
  return { ...doc, obviousTakes: next }
}

/** How many of the five slots carry words. */
export function obviousTakeCount(doc: StudioDocument): number {
  return obviousTakesOf(doc).filter((t) => t.trim() !== '').length
}

/* ========================================================================== */
/* 4. The constraint family — the rules the writer is writing under           */
/* ========================================================================== */

/**
 * WHAT WAS BUILT AND WHAT WAS REFUSED, because this is the instrument that had to be
 * argued down to the studio's own line.
 *
 * The recovered row asks for constraints with "soft or hard enforcement", and the
 * exploratory record went further: a tightness dial running to "whalebone", where the
 * editor refuses the seventh word and greys the adjective as you type it. **Hard
 * enforcement is refused, and it is not a shortcut.** ADR 0003 makes the page one
 * continuous editable document that nothing gates, and a keystroke the studio declines
 * to accept is the strongest gate a writing tool can hold. A writer who has set a
 * six-word cap and needs a seventh word for one line must be able to type it — that
 * seventh word, chosen against a felt pressure, is the whole value of working under a
 * constraint, and software that made it impossible would be destroying what it was
 * built to produce. So a constraint is DECLARED, and where the writing crosses it the
 * studio SAYS SO, in the one place every other observation about the text already
 * lives: Findings (ADR 0013). Nothing is blocked, nothing is corrected, nothing is
 * scored (ADR 0004).
 *
 * WHAT IS NOT IN THE CATALOGUE, and why: every member of the exploratory corset family
 * that needs a dictionary or a part-of-speech tagger — "no adjectives", "only words a
 * ten-year-old knows", "only words that existed before 1900". Half the writing here is
 * Arabic, no published source gives those lists for it, and the language-equality law
 * is that a capability ships in both languages or in neither. The catalogue below is
 * exactly the constraints that can be checked by counting and by matching the writer's
 * own words, which both languages support equally (`countWords`, `splitSentences`, and
 * the Arabic-aware normaliser in `checks.ts`).
 *
 * ALSO NOT HERE: a word target for the whole piece. That already exists and is one
 * fact with one home — `RuntimeTarget` (`targets.ts`, ADR 0026). A constraint that
 * restated it would be a second place to set the same number.
 */

/** The constraints this build ships. Adding one is a row here plus a case in `checks.ts`. */
export type ConstraintId = 'sentence-cap' | 'avoid' | 'every-sentence-a-question' | 'say-instead' | 'review-list'

/** What the writer sets when they pull a constraint on. */
export type ConstraintParameter = 'number' | 'words' | 'none' | 'wording'

/**
 * WHICH RECORD A CONSTRAINT SITS ON (ADR 0227).
 *
 * `document` is where every constraint sat until the wording rules: a cap on the
 * sentence is a decision about THIS piece, and the piece is the document. `job` is the
 * project, because the wording the brand has settled on does not change between the
 * Message and the email cut out of it — the same reasoning `brief.ts` and `lexicon.ts`
 * already give for the records that live one level up.
 *
 * It is a field rather than a list of ids somewhere else so that the rack, the reader
 * and the writer all learn the answer from the shape itself.
 */
export type ConstraintScope = 'document' | 'job'

/**
 * ONE WORDING RULE: the words the brand does not use, the word it uses instead, and why.
 *
 * The reason is the field that makes this more than a second avoid-list. A word list
 * says a word is out; a rule says what to write and what the decision rests on, which is
 * what a writer coming back to a job in three weeks, or a second writer on the same
 * brand, actually needs. `changed` is the day the writer last touched the rule — the
 * maintenance half the corpus records (`copywriting-discovery-the-copywriters-day.md`
 * F22: a living guide's changes carry a date and the reason, not just the new text).
 *
 * `instead` and `reason` may both be blank. A rule with neither is an avoid-list with
 * extra steps and the writer will feel that; the studio does not refuse it.
 */
export interface WordingRule {
  /** The words this rule rules out — the writer's own, in either language. */
  avoid: string[]
  /** The word to say instead. Blank when the rule names none. */
  instead?: string
  /** Why, in the writer's own words. One line. */
  reason?: string
  /**
   * When the writer last changed this rule, as an ISO instant — the same stamp the
   * founding note and a parked worry carry. A rule nobody has changed has no date, which
   * is why a seeded one arrives without one: the studio wrote it, not the writer.
   */
  changed?: string
}

/** One constraint the writer has pulled on, with what they set it to. */
export interface ActiveConstraint {
  id: ConstraintId
  /** Set for a `number` constraint. */
  number?: number
  /** Set for a `words` constraint — the writer's own list, in either language. */
  words?: string[]
  /** Set for a `wording` constraint — the job's rules, in the order the writer keeps them. */
  rules?: WordingRule[]
}

/**
 * THE SHAPE of each constraint — what the writer sets when they pull it on, and where a
 * `number` one starts. This is the half the RECORD needs: `setConstraint` has to know
 * whether a value is a number or a word list to decide what "set to nothing" means, and
 * `constraintsOf` has to know which ids exist to drop the rest.
 *
 * The half a writer READS — the plain name, the one-line summary and the credit — is in
 * `craftCatalogue.ts`, which joins the two. They are apart for one measured reason: a
 * bundler assigns whole MODULES, and this one is reached by `ktb.ts`, which the library
 * loads before any document is open, while the prose is reached only by the Craft
 * drawer, which loads on demand (ADR 0129, ADR 0187 §9). Together they put the credits
 * into the bundle every writer downloads before choosing anything. The catalogue is
 * still ONE list in catalogue order: it is built from the rows below, and a test fails
 * if a row loses its prose.
 */
export interface ConstraintShape {
  id: ConstraintId
  parameter: ConstraintParameter
  /** Which record holds it: the document, or the whole job (ADR 0227). */
  scope: ConstraintScope
  /** The starting value for a `number` constraint. */
  defaultNumber?: number
}

export const CONSTRAINT_SHAPES: readonly ConstraintShape[] = [
  { id: 'sentence-cap', parameter: 'number', scope: 'document', defaultNumber: 15 },
  { id: 'avoid', parameter: 'words', scope: 'document' },
  { id: 'every-sentence-a-question', parameter: 'none', scope: 'document' },
  { id: 'say-instead', parameter: 'wording', scope: 'job' },
  { id: 'review-list', parameter: 'wording', scope: 'job' },
]

/** Look a constraint's shape up by id. Returns null for anything this build does not have. */
export function constraintShape(id: string): ConstraintShape | null {
  return CONSTRAINT_SHAPES.find((c) => c.id === id) ?? null
}

/** The wording rules in a stored value, dropping anything that is not one. */
function readRules(value: unknown): WordingRule[] {
  if (!Array.isArray(value)) return []
  const out: WordingRule[] = []
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue
    const { avoid, instead, reason, changed } = raw as Record<string, unknown>
    if (!Array.isArray(avoid)) continue
    // A rule with no word to match on can never fire, so it is not a rule. The other
    // three fields are the writer's prose and are kept exactly as they were typed.
    const words = avoid.filter((w): w is string => typeof w === 'string' && w.trim() !== '')
    if (words.length === 0) continue
    const rule: WordingRule = { avoid: words }
    if (typeof instead === 'string' && instead.trim() !== '') rule.instead = instead
    if (typeof reason === 'string' && reason.trim() !== '') rule.reason = reason
    if (typeof changed === 'string' && changed.trim() !== '') rule.changed = changed
    out.push(rule)
  }
  return out
}

/**
 * Read a stored constraint list at ONE scope, in catalogue order.
 *
 * Tolerant in the two ways every reader here is: an id this build does not have drops,
 * and a constraint set to nothing drops rather than being kept as a rule that can never
 * be crossed. It also drops a constraint belonging to the OTHER scope, which is how one
 * fact keeps one home: a wording rule found on a document is not read, because the job
 * is where it lives (ADR 0227).
 */
function readConstraints(value: unknown, scope: ConstraintScope): ActiveConstraint[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<ConstraintId>()
  const out: ActiveConstraint[] = []
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue
    const { id, number, words, rules } = raw as Record<string, unknown>
    const spec = typeof id === 'string' ? constraintShape(id) : null
    if (!spec || spec.scope !== scope || seen.has(spec.id)) continue
    seen.add(spec.id)
    const active: ActiveConstraint = { id: spec.id }
    if (spec.parameter === 'number') {
      if (typeof number !== 'number' || !Number.isFinite(number) || number < 1) continue
      active.number = Math.trunc(number)
    }
    if (spec.parameter === 'words') {
      if (!Array.isArray(words)) continue
      const list = words.filter((w): w is string => typeof w === 'string' && w.trim() !== '')
      if (list.length === 0) continue
      active.words = list
    }
    if (spec.parameter === 'wording') {
      const list = readRules(rules)
      if (list.length === 0) continue
      active.rules = list
    }
    out.push(active)
  }
  return inOrder(out)
}

/** A list in catalogue order. */
const inOrder = (list: ActiveConstraint[]): ActiveConstraint[] => {
  const order = CONSTRAINT_SHAPES.map((c) => c.id)
  return list.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}

/** The constraints the writer has pulled on for this DOCUMENT, in catalogue order. */
export function constraintsOf(doc: { constraints?: unknown }): ActiveConstraint[] {
  return readConstraints(doc.constraints, 'document')
}

/** What the writer set this constraint to, or null when it is not pulled on. */
export function activeConstraint(doc: StudioDocument, id: ConstraintId): ActiveConstraint | null {
  return constraintsOf(doc).find((c) => c.id === id) ?? null
}

/** What the writer set a constraint to, whichever parameter it takes. */
export interface ConstraintValue {
  number?: number
  words?: string[]
  rules?: readonly WordingRule[]
}

/**
 * Pull a constraint on, change what it is set to, or let it go (`value` of null) — on a
 * constraint LIST, whichever record is holding it.
 *
 * A `words` constraint with an empty list, a `number` constraint set to zero and a
 * `wording` constraint with no rules left are all the SAME thing as letting it go, so
 * they take that path rather than storing a constraint that can never be crossed.
 *
 * It is the list and not the document that this takes, because two records hold one now:
 * the document holds the caps and the avoid-list, the project holds the wording rules,
 * and one implementation serves both (ADR 0046, ADR 0227).
 */
export function setConstraintIn(
  list: readonly ActiveConstraint[],
  id: ConstraintId,
  value: ConstraintValue | null,
): ActiveConstraint[] {
  const spec = constraintShape(id)
  if (!spec) return [...list]
  // Read as a stored one is, so set to nothing it is let go.
  const next = value ? readConstraints([{ ...value, words: value.words?.map((w) => w.trim()), id }], spec.scope) : []
  return inOrder([...list.filter((c) => c.id !== id), ...next])
}

/**
 * Set one of the DOCUMENT'S constraints. Removing the last one deletes the key.
 *
 * A job-scoped id is refused rather than written here, so a wording rule cannot end up
 * on a document where nothing would read it (`setProjectConstraint` is its door).
 */
export function setConstraint(
  doc: StudioDocument,
  id: ConstraintId,
  value: ConstraintValue | null,
): StudioDocument {
  const spec = constraintShape(id)
  if (!spec || spec.scope !== 'document') return doc
  return applyConstraints(doc, setConstraintIn(constraintsOf(doc), id, value))
}

/* ------------------------------------------------------------------------- *
 * The JOB's constraints — the wording the brand has settled on (ADR 0227).
 * ------------------------------------------------------------------------- */

/**
 * WHERE A WORDING RULE LIVES, and why it is not on the document.
 *
 * The instrument is "never 'cheap'; say 'affordable', because the price is the proof",
 * and a brand does not change its mind about that between the Message and the email cut
 * out of it. A document-scoped rule would be re-typed once per asset and would disagree
 * with itself by the third one. So the list sits on the PROJECT, in the same
 * forward-compat `metadata` bag the brief (`brief.ts`) and the names and terms
 * (`lexicon.ts`) already use: a project written before the key existed simply has no key.
 *
 * THERE IS NO MIGRATION FROM DOCUMENTS, for `lexicon.ts`'s reason rather than
 * `brief.ts`'s: the brief needed a read-time rule because it was MOVING a record that
 * already existed on documents, and no document has ever carried a wording rule. There
 * is nothing on disk to read forward.
 *
 * WHAT IS READ FORWARD is the project TYPE's seed (`resolveJobConstraints`), and the
 * rule there is the brief's: once the writer has written anything, the stored list is
 * the answer, INCLUDING when they have emptied it. That is why the key is stored even
 * for an empty list — a seeded rule the writer deleted must not come back on the next
 * read, which is exactly what `withProjectBrief` stores an empty record for.
 */

/** The `metadata` key a project's own constraints are stored under. Never renamed. */
export const PROJECT_CONSTRAINTS_KEY = 'constraints'

/**
 * The words to check (ADR 0257 VD-17): rules with a reason and no word to say instead, beside the
 * list above and not in it. A studio from before them reads that list by the ids it knows and
 * writes back what it read, so there they would be lost; it leaves a key it does not know as it is.
 */
const REVIEW_LIST_KEY = 'reviewList'

/** The narrow shape these helpers need of a project — its bag, and nothing else. */
export interface ConstraintCarrier {
  metadata?: ProjectMetadata
}

/**
 * The job's OWN constraints, or null when it has never had any written.
 *
 * Null and empty are different answers, and the difference is the seed: null means
 * "nothing stored, use what the project type declares", while an empty list means "the
 * writer cleared it" and the seed does not come back.
 */
export function projectConstraintsOf(project: ConstraintCarrier): ActiveConstraint[] | null {
  const raw = project.metadata?.[PROJECT_CONSTRAINTS_KEY]
  if (raw === undefined) return null
  return readConstraints(raw, 'job')
}

/**
 * The constraints this job runs under: its own if the writer has written any, otherwise
 * the ones its project type seeds. Never null — a job with neither runs under none.
 */
export function resolveJobConstraints(
  project: ConstraintCarrier,
  seeded: readonly ActiveConstraint[] = [],
): ActiveConstraint[] {
  return readConstraints([...(projectConstraintsOf(project) ?? seeded), { id: 'review-list', rules: project.metadata?.[REVIEW_LIST_KEY] }], 'job')
}

/**
 * Store the job's constraints. Returns the SAME reference on a no-op, and never stamps
 * `updatedAt` — the posture `withProjectBrief` and `withProjectLexicon` both take,
 * because this is a fact about the project rather than an edit to the writing.
 *
 * AN EMPTY LIST IS STORED, which is where this parts from `withProjectLexicon`, and the
 * seed is the reason. A writer who deletes the one rule their project type seeded has
 * decided something, and a project left with no key would read the seed forward again on
 * the next open and hand the rule back. So the key is written, an empty list means "the
 * writer cleared it", and nothing calls this on a rack that was merely opened.
 */
export function withProjectConstraints<T extends ConstraintCarrier>(
  project: T,
  list: readonly ActiveConstraint[],
): T {
  const wanted = readConstraints(list, 'job').filter((c) => c.id !== 'review-list')
  const stored = projectConstraintsOf(project)
  if (sameRecord(stored, wanted)) return project
  return { ...project, metadata: { ...project.metadata, [PROJECT_CONSTRAINTS_KEY]: wanted } }
}

/** Store the words to check. An empty list takes the key off: no project type seeds any. */
export function withReviewList<T extends ConstraintCarrier>(project: T, rules: readonly WordingRule[]): T {
  const { [REVIEW_LIST_KEY]: stored, ...rest } = project.metadata ?? {}
  const wanted = readRules(rules)
  if (sameRecord(readRules(stored), wanted)) return project
  return { ...project, metadata: wanted.length > 0 ? { ...rest, [REVIEW_LIST_KEY]: wanted } : rest }
}

/** The rules of one kind inside a constraint list, in the order the writer keeps them. */
export function wordingRulesOf(list: readonly ActiveConstraint[], id: ConstraintId = 'say-instead'): WordingRule[] {
  return list.find((c) => c.id === id)?.rules ?? []
}

const sameRecord = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)

/** Write the list back, deleting the key when nothing is left. */
function applyConstraints(doc: StudioDocument, list: ActiveConstraint[]): StudioDocument {
  if (sameRecord(list, constraintsOf(doc)) && (list.length > 0 || doc.constraints === undefined)) return doc
  if (list.length === 0) {
    const cleared = { ...doc }
    delete cleared.constraints
    return cleared
  }
  return { ...doc, constraints: list }
}
