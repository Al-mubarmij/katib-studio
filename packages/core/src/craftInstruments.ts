/**
 * Katib core — THE FOUR RECLAIMED CRAFT INSTRUMENTS (roadmap, "The remaining craft
 * instruments"; ADR 0185). Four things a writer sets down beside the piece and reads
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
 * and the argument is written where it lives, in `CONSTRAINT_KINDS` below.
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

/**
 * One constraint a writer can declare. The shape is `CraftTemplate`'s, deliberately: a
 * plain name, one line of what it does, and the credit as a caption underneath — never
 * in the name (ADR 0004). One pattern, one implementation (ADR 0046).
 */
export interface ConstraintSpec {
  id: ConstraintId
  /** The plain name the writer reads. */
  name: string
  /** One line: what declaring this actually does. */
  summary: string
  /** The credit, shown as a caption under the name. Never part of the name. */
  attribution: string
  parameter: ConstraintParameter
  /** The starting value for a `number` constraint, and the word its field is counted in. */
  defaultNumber?: number
  unitLabel?: string
}

/** One constraint the writer has pulled on, with what they set it to. */
export interface ActiveConstraint {
  id: ConstraintId
  /** Set for a `number` constraint. */
  number?: number
  /** Set for a `words` constraint — the writer's own list, in either language. */
  words?: string[]
}

/**
 * The catalogue. Adding one is a row here plus a case in `findConstraintBreaks`
 * (`checks.ts`) — and, per the language-equality law, a check that reads both scripts.
 *
 * The names are plain and the credit is a caption underneath, never part of the name
 * (ADR 0004) — the shape `CRAFT_TEMPLATES` and `IDEA_QUESTION_SETS` already use.
 */
export const CONSTRAINT_KINDS: readonly ConstraintSpec[] = [
  {
    id: 'sentence-cap',
    name: 'A cap on the sentence',
    summary: 'Say it in this many words a sentence, or fewer.',
    attribution:
      'Constrained writing at its plainest — a limit chosen before the words. No single originator; the hard-enforced caps that ship anywhere are submission editors, not writing tools.',
    parameter: 'number',
    defaultNumber: 15,
    unitLabel: 'words a sentence',
  },
  {
    id: 'avoid',
    name: 'Words you are avoiding',
    summary: 'Your own list, in either language. Each one is named where it appears.',
    attribution:
      'After the Oulipo’s lipogram — Perec wrote a novel without the letter e (La Disparition, 1969). This bans the words you name instead of a letter.',
    parameter: 'words',
  },
  {
    id: 'every-sentence-a-question',
    name: 'Every sentence a question',
    summary: 'Nothing in the piece may be a statement.',
    attribution:
      'Padgett Powell wrote a whole novel of questions (The Interrogative Mood, 2009). An existence proof, not a school.',
    parameter: 'none',
  },
]

/** Look a constraint up by id. Returns null for anything this build does not have. */
export function constraintKind(id: string): ConstraintSpec | null {
  return CONSTRAINT_KINDS.find((c) => c.id === id) ?? null
}

/** The constraints the writer has pulled on, in catalogue order. Tolerant: unknown ids drop. */
export function constraintsOf(doc: { constraints?: unknown }): ActiveConstraint[] {
  if (!Array.isArray(doc.constraints)) return []
  const seen = new Set<ConstraintId>()
  const out: ActiveConstraint[] = []
  for (const raw of doc.constraints) {
    if (typeof raw !== 'object' || raw === null) continue
    const { id, number, words } = raw as Record<string, unknown>
    const spec = typeof id === 'string' ? constraintKind(id) : null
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
  const order = CONSTRAINT_KINDS.map((c) => c.id)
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
  const spec = constraintKind(id)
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
  const order = CONSTRAINT_KINDS.map((c) => c.id)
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

/* ========================================================================== */
/* 5. The three notes' own names and credits                                  */
/* ========================================================================== */

/**
 * The writer-facing name and credit for each of the three note instruments, kept beside
 * `CONSTRAINT_KINDS` because they obey the same rule: the name is PLAIN and the credit
 * is a caption underneath it, never part of it (ADR 0004). The roadmap's own words —
 * "Spark", "Worry Ledger", "Obvious List" — are the internal ids, not what a writer
 * reads: "Spark" already means a different thing in the world (Johnson's spark file is
 * one running list of many ideas across projects, not one note per piece), and a plain
 * name costs nothing.
 *
 * Every credit here is what the 2026-09-04 grounding pass could actually attest, in the
 * words it attested it — `research/craft-instruments-spark-worry-constraint-obvious.md`.
 */
export interface InstrumentSpec {
  id: 'spark' | 'worries' | 'obvious-takes'
  name: string
  summary: string
  attribution: string
}

export const CRAFT_INSTRUMENTS: readonly InstrumentSpec[] = [
  {
    id: 'spark',
    name: 'Why you started',
    summary: 'The note you write at the beginning and read when the draft has wandered.',
    attribution:
      'After Henry James’s “germ” — the seed a piece grows from, kept apart from the work and returned to (his notebooks; the 1907–09 prefaces). Public domain.',
  },
  {
    id: 'worries',
    name: 'Parked worries',
    summary: 'Put the worry down in one line and keep writing. Come back to it at the end.',
    attribution:
      'The parking lot facilitators keep, and the sheet Cirillo’s pomodoro jots an interrupting thought on. That postponing a worry works better than fighting it is Borkovec’s 1983 finding.',
  },
  {
    id: 'obvious-takes',
    name: 'The obvious takes',
    summary: 'Write the obvious versions down yourself, first, so you stop reaching for them.',
    attribution:
      'After Sullivan’s rule for advertising creatives — get the obvious ones out early, on purpose, and never use them (Hey Whipple, Squeeze This). The go-for-quantity rule under it is Osborn’s, 1953.',
  },
]

/** Look one up by id. Returns null for anything this build does not have. */
export function craftInstrument(id: string): InstrumentSpec | null {
  return CRAFT_INSTRUMENTS.find((i) => i.id === id) ?? null
}
