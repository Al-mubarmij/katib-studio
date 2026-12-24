/**
 * Katib core — WHAT THE CRAFT DRAWER SAYS OUT LOUD (ADR 0187 §9).
 *
 * Every named, credited thing the Craft drawer shows a writer: the constraint catalogue,
 * the three note instruments, the structure templates, and the fifteen beats. Each one's
 * IDS and document ops stay where the document needs them — `craft.ts` and
 * `craftInstruments.ts` — and this file holds the half a writer READS: the plain name,
 * the one line of what it does, the credit underneath, and (for a beat) where it usually
 * falls. Each catalogue below is the JOIN of the two, in one order, guarded by a test.
 *
 * WHY IT IS ITS OWN FILE, since "one unit, one module" is this codebase's default, and
 * why it is reached by its own subpath rather than the barrel. A bundler assigns whole
 * MODULES, so a module the ENTRY needs is an entry module in full: `ktb.ts` reads a
 * `.ktb` before any document is open, `StudioProvider` ticks a beat, `savedLinesStore`
 * keeps a line — and every credit sharing a file with any of that was downloaded before
 * a writer had opened anything. Splitting the file is half the answer. The other half is
 * that the two catalogues below are JOINED with `.map()` at module scope, and a bundler
 * will not remove work like that from a module it can reach — so while `@katib/core`'s
 * barrel re-exported this file, and the barrel sits in the entry chunk, the credits came
 * with it. (`ideaSets.ts` is re-exported from that same barrel and does NOT land in the
 * entry chunk: it is plain literals nothing eager reads. The barrel alone is not the
 * cause; the barrel plus module-scope work is.) Measured both ways on 2026-09-04:
 * re-exported, entry JS 194.18 kB; on its own subpath, 192.49 kB. Apart, the credits
 * travel with the drawer that shows them, which is where they were always going.
 *
 * THE RULE THIS FILE OBEYS (ADR 0004, hard): the name is PLAIN and the credit is a
 * CAPTION underneath it, never part of it, and never a score or a verdict. It is the
 * shape `CRAFT_TEMPLATES` and `IDEA_QUESTION_SETS` already use.
 *
 * Every credit is what the 2026-09-04 grounding pass could actually attest, in the words
 * it attested it — `research/craft-instruments-spark-worry-constraint-obvious.md`.
 *
 * PURE: strings and two lookups. No clock, no DOM, no I/O.
 */
import { BEAT_IDS, type BeatId, type CraftTemplateId } from './craft'
import {
  CONSTRAINT_SHAPES,
  type ConstraintId,
  type ConstraintParameter,
  type ConstraintScope,
} from './craftInstruments'

/* ========================================================================== */
/* 1. The constraints                                                         */
/* ========================================================================== */

/**
 * One constraint a writer can declare, whole: its shape (from `CONSTRAINT_SHAPES`) plus
 * the text it wears. One pattern, one implementation (ADR 0046).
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
  /** Which record holds it: the document, or the whole job (ADR 0227). */
  scope: ConstraintScope
  /** The starting value for a `number` constraint, and the word its field is counted in. */
  defaultNumber?: number
  unitLabel?: string
}

/** The words each constraint wears. Keyed by id so a row cannot lose its shape. */
const CONSTRAINT_PROSE: Record<
  ConstraintId,
  { name: string; summary: string; attribution: string; unitLabel?: string }
> = {
  'sentence-cap': {
    name: 'A cap on the sentence',
    summary: 'Say it in this many words a sentence, or fewer.',
    attribution:
      'Constrained writing at its plainest — a limit chosen before the words. No single originator; the hard-enforced caps that ship anywhere are submission editors, not writing tools.',
    unitLabel: 'words a sentence',
  },
  avoid: {
    name: 'Words you are avoiding',
    summary: 'Your own list, in either language. Each one is named where it appears.',
    attribution:
      'After the Oulipo’s lipogram — Perec wrote a novel without the letter e (La Disparition, 1969). This bans the words you name instead of a letter.',
  },
  'every-sentence-a-question': {
    name: 'Every sentence a question',
    summary: 'Nothing in the piece may be a statement.',
    attribution:
      'Padgett Powell wrote a whole novel of questions (The Interrogative Mood, 2009). An existence proof, not a school.',
  },
  'say-instead': {
    name: 'Words you say instead',
    summary:
      'The words this job does not use, the word it uses instead, and why. It holds in every document of the job.',
    attribution:
      'After the house style guides technical writers keep as checkable rules: Vale, where one rule is a small record and a style is a folder of them, and ASD-STE100, whose dictionary approves one meaning per word. Both report the span and name the rule; neither scores.',
  },
  'review-list': {
    name: 'Words to check',
    summary: 'Words to look at before this goes out, and why. It holds in every document of the job.',
    attribution: 'After Vale’s existence rule, which reports each use of a listed word.',
  },
}

/**
 * The catalogue, in catalogue order — the shapes joined to their words. Adding a
 * constraint is a row in `CONSTRAINT_SHAPES`, a row here, and a case in
 * `findConstraintBreaks` (`checks.ts`) — and, per the language-equality law, a check
 * that reads both scripts.
 */
export const CONSTRAINT_KINDS: readonly ConstraintSpec[] = CONSTRAINT_SHAPES.map((shape) => ({
  ...shape,
  ...CONSTRAINT_PROSE[shape.id],
}))

/** Look a constraint up by id. Returns null for anything this build does not have. */
export function constraintKind(id: string): ConstraintSpec | null {
  return CONSTRAINT_KINDS.find((c) => c.id === id) ?? null
}

/* ========================================================================== */
/* 2. The three notes                                                         */
/* ========================================================================== */

/**
 * The writer-facing name and credit for each of the three note instruments. The
 * roadmap's own words — "Spark", "Worry Ledger", "Obvious List" — are internal ids, not
 * what a writer reads: "Spark" already means a different thing in the world (Johnson's
 * spark file is one running list of many ideas across projects, not one note per piece),
 * and a plain name costs nothing.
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

/* ========================================================================== */
/* 3. The structure templates                                                 */
/* ========================================================================== */

/**
 * One template a writer can lay over the piece: a plain name, one line of what laying it
 * over the piece does, and the credit as a caption. Its ID lives in `craft.ts`, which the
 * document ops need; these words live here, with the drawer that shows them.
 */
export interface CraftTemplate {
  id: CraftTemplateId
  /** The plain name. Never a trademarked or branded title (ADR 0004). */
  name: string
  /** One line: what laying this over your piece actually does. */
  summary: string
  /** The credit, shown as a caption under the name. Never part of the name. */
  attribution: string
}

/**
 * The catalogue. Three real ones first (the ones that need no new machinery); the
 * rest of the ranked list in `docs/studio/reference/salvage.md` §2b joins here one
 * row at a time — Story Circle (after Harmon), hero's-journey lens (after Vogler),
 * index-card / corkboard, the fixed-form poetry scaffolds, the ʿarūḍ meter pack.
 *
 * NOT here on purpose: the setup/payoff ("unfired guns") tracker, which is being
 * built as the promise tracker in its own instrument rather than twice.
 */
export const CRAFT_TEMPLATES: readonly CraftTemplate[] = [
  {
    id: 'act-ruler',
    name: 'Act-structure ruler',
    summary: 'Lay act breaks over your piece and see which section each one lands in.',
    attribution: 'Traditional dramatic structure — public domain.',
  },
  {
    id: 'beat-sheet',
    name: '15-beat sheet',
    summary: 'Fifteen story beats at the places they usually fall. Tick the ones you have.',
    attribution:
      'After Snyder. The beat names here are plain descriptions written for this tool, not a published set.',
  },
  {
    id: 'scene-card',
    name: 'Scene intention / obstacle card',
    summary: 'Two questions per section: who wants what, and what stands in the way.',
    attribution: 'Common scene-analysis practice — public domain.',
  },
]

/** Look a template up by id. Returns null for anything this build does not have. */
export function craftTemplate(id: string): CraftTemplate | null {
  return CRAFT_TEMPLATES.find((t) => t.id === id) ?? null
}

/* ========================================================================== */
/* 4. The fifteen beats                                                       */
/* ========================================================================== */

/** One beat of the sheet: where it usually falls, and what it is for. */
export interface Beat {
  id: BeatId
  name: string
  /** Where it usually falls, as a percentage of the whole. */
  at: number
  /** For a beat that covers a stretch, where that stretch ends. */
  to?: number
  /** One line of help — what the beat is for. */
  note: string
}

/** The words and the places, keyed by id so a beat cannot lose either. */
const BEAT_PROSE: Record<BeatId, Omit<Beat, 'id'>> = {
  'first-image': { name: 'First image', at: 0, note: 'The first thing the reader sees.' },
  'what-its-about': {
    name: "What it's about, said early",
    at: 5,
    note: 'Someone says the thing the piece is really about, before it is earned.'
  },
  'world-as-it-is': {
    name: 'The world as it is',
    at: 1,
    to: 10,
    note: 'How things stand before anything moves.'
  },
  'the-disturbance': {
    name: 'The thing that disturbs it',
    at: 10,
    note: 'The event that makes carrying on as before impossible.'
  },
  'the-hesitation': {
    name: 'The hesitation',
    at: 10,
    to: 20,
    note: 'The stretch spent arguing with the decision.'
  },
  'crossing-over': {
    name: 'Crossing over',
    at: 20,
    note: 'The decision is made and the new situation begins.'
  },
  'second-thread': {
    // "Line", not "thread" — the note below already says it, and the studio now ships a
    // Format called Thread (ADR 0038/0039). The stored id is untouched: a beat a writer
    // has already ticked keeps its identity, exactly as every other rename here does.
    name: 'The second line',
    at: 22,
    note: 'The other line — usually the one carrying the feeling — starts.'
  },
  'the-new-world': {
    name: 'Living in the new world',
    at: 20,
    to: 50,
    note: 'The stretch that delivers what the piece promised it was about.'
  },
  'middle-turn': {
    name: 'The middle turn',
    at: 50,
    note: 'A win or a loss that changes what is at stake.'
  },
  'the-squeeze': {
    name: 'The squeeze',
    at: 50,
    to: 75,
    note: 'Pressure builds and the room gets smaller.'
  },
  'lowest-point': {
    name: 'The lowest point',
    at: 75,
    note: 'The worst of it — what looks like the end of the attempt.'
  },
  'dark-stretch': {
    name: 'The dark stretch',
    at: 75,
    to: 80,
    note: 'The pause after the loss, before anything is figured out.'
  },
  'last-push': {
    name: 'The last push',
    at: 80,
    note: 'What was learned turns into one more attempt.'
  },
  'the-finish': { name: 'The finish', at: 80, to: 99, note: 'The attempt plays out.' },
  'last-image': {
    name: 'Last image',
    at: 100,
    note: 'The closing picture — usually answering the first one.'
  },
}

/**
 * The sheet a writer reads, in sheet order — `BEAT_IDS` joined to its words. Adding a
 * beat is a row in `BEAT_IDS` and a row above; `craft.test.ts` fails if either is missing.
 */
export const BEAT_SHEET: readonly Beat[] = BEAT_IDS.map((id) => ({ id, ...BEAT_PROSE[id] }))
