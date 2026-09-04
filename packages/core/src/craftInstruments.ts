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
export type ConstraintId = 'sentence-cap' | 'avoid' | 'every-sentence-a-question'

/** What the writer sets when they pull a constraint on. */
export type ConstraintParameter = 'number' | 'words' | 'none'

/** One constraint the writer has pulled on, with what they set it to. */
export interface ActiveConstraint {
  id: ConstraintId
  /** Set for a `number` constraint. */
  number?: number
  /** Set for a `words` constraint — the writer's own list, in either language. */
  words?: string[]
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
  /** The starting value for a `number` constraint. */
  defaultNumber?: number
}

export const CONSTRAINT_SHAPES: readonly ConstraintShape[] = [
  { id: 'sentence-cap', parameter: 'number', defaultNumber: 15 },
  { id: 'avoid', parameter: 'words' },
  { id: 'every-sentence-a-question', parameter: 'none' },
]

/** Look a constraint's shape up by id. Returns null for anything this build does not have. */
export function constraintShape(id: string): ConstraintShape | null {
  return CONSTRAINT_SHAPES.find((c) => c.id === id) ?? null
}

/** The constraints the writer has pulled on, in catalogue order. Tolerant: unknown ids drop. */
export function constraintsOf(doc: { constraints?: unknown }): ActiveConstraint[] {
  if (!Array.isArray(doc.constraints)) return []
  const seen = new Set<ConstraintId>()
  const out: ActiveConstraint[] = []
  for (const raw of doc.constraints) {
    if (typeof raw !== 'object' || raw === null) continue
    const { id, number, words } = raw as Record<string, unknown>
    const spec = typeof id === 'string' ? constraintShape(id) : null
    if (!spec || seen.has(spec.id)) continue
    seen.add(spec.id)
    const active: ActiveConstraint = { id: spec.id }
    if (spec.parameter === 'number') {
      if (typeof number !== 'number' || !Number.isFinite(number) || number <= 0) continue
      active.number = Math.trunc(number)
    }
    if (spec.parameter === 'words') {
      if (!Array.isArray(words)) continue
      const list = words.filter((w): w is string => typeof w === 'string' && w.trim() !== '')
      if (list.length === 0) continue
      active.words = list
    }
    out.push(active)
  }
  const order = CONSTRAINT_SHAPES.map((c) => c.id)
  return out.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}

/** Is this constraint pulled on? */
export function constraintActive(doc: StudioDocument, id: ConstraintId): boolean {
  return constraintsOf(doc).some((c) => c.id === id)
}

/** What the writer set this constraint to, or null when it is not pulled on. */
export function activeConstraint(doc: StudioDocument, id: ConstraintId): ActiveConstraint | null {
  return constraintsOf(doc).find((c) => c.id === id) ?? null
}

/**
 * Pull a constraint on, change what it is set to, or let it go (`value` of null).
 *
 * A `words` constraint with an empty list and a `number` constraint set to zero are
 * both the SAME thing as letting it go, so they take that path rather than storing a
 * constraint that can never be crossed. Removing the last one deletes the key.
 */
export function setConstraint(
  doc: StudioDocument,
  id: ConstraintId,
  value: { number?: number; words?: string[] } | null,
): StudioDocument {
  const spec = constraintShape(id)
  if (!spec) return doc
  const current = constraintsOf(doc)
  const without = current.filter((c) => c.id !== id)

  let next: ActiveConstraint | null = null
  if (value !== null) {
    const candidate: ActiveConstraint = { id }
    if (spec.parameter === 'number') {
      const n = Math.trunc(value.number ?? 0)
      if (Number.isFinite(n) && n > 0) candidate.number = n
      else return applyConstraints(doc, without)
    }
    if (spec.parameter === 'words') {
      const list = (value.words ?? []).map((w) => w.trim()).filter((w) => w !== '')
      if (list.length === 0) return applyConstraints(doc, without)
      candidate.words = list
    }
    next = candidate
  }

  const wanted = next ? [...without, next] : without
  return applyConstraints(doc, wanted)
}

/** Write the list back, in catalogue order, deleting the key when nothing is left. */
function applyConstraints(doc: StudioDocument, list: ActiveConstraint[]): StudioDocument {
  const order = CONSTRAINT_SHAPES.map((c) => c.id)
  const sorted = [...list].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  const same =
    JSON.stringify(sorted) === JSON.stringify(constraintsOf(doc)) &&
    (sorted.length > 0 || doc.constraints === undefined)
  if (same) return doc
  if (sorted.length === 0) {
    if (doc.constraints === undefined) return doc
    const cleared = { ...doc }
    delete cleared.constraints
    return cleared
  }
  return { ...doc, constraints: sorted }
}
