/**
 * Katib core — the CRAFT drawer's data and pure operations (roadmap Phase 3:
 * "structure templates (plain, attributed names) · idea prompts (one small engine) ·
 * your saved-lines memory with gentle resurfacing").
 *
 * THE IP LINE (ADR 0004, hard):
 * A craft method is named PLAINLY and attributed in help text. A trademarked or
 * branded title NEVER appears in anything a writer reads — not as a template name,
 * not as a beat name, not in a caption. So the sheet below is "15-beat sheet", after
 * Snyder, and its fifteen beats carry plain descriptions written for this tool, not
 * the published set of names. Same rule for every method added later (Story Circle
 * after Harmon; hero's-journey lens after Vogler; and so on).
 *
 * THE POSTURE (Charter principle 6): craft is OPTIONAL, PULL-ONLY and POST-HOC. None
 * of this leads. Nothing here rewrites a writer's prose, scores it, or appears until
 * it is chosen: the ruler is a read-only overlay, the beat sheet is a checklist the
 * writer ticks, the scene card is two optional notes, the prompts are prompts (never
 * judgments), and the saved-lines memory resurfaces gently — never as a badge or a
 * reminder queue.
 *
 * PURE: no clock (timestamps are passed in), no DOM, no I/O — the same contract as
 * `document.ts`. The storage of saved lines lives in the app layer.
 */
import { type Section, type StudioDocument } from './document'
import { countWords } from './runtime'

/* ========================================================================== */
/* 1. The structure-template catalogue                                        */
/* ========================================================================== */

/**
 * One structure template a writer can lay over their piece. `name` is what they read
 * — always a plain, generic name; `attribution` is the help-text credit that sits
 * UNDER it as a caption, which is the only place a person's name ever appears.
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

/** The templates this build actually ships. Adding one is adding a row + a view. */
export type CraftTemplateId = 'act-ruler' | 'beat-sheet' | 'scene-card'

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
/* 2. Act-structure ruler — a READ-ONLY overlay, no data of its own           */
/* ========================================================================== */

/** The act counts the ruler offers. 3 is the traditional one, so it is the default. */
export const ACT_CHOICES = [2, 3, 4, 5] as const
export const DEFAULT_ACTS = 3

/** One section, measured as its share of the whole piece. */
export interface RulerSection {
  id: string
  title: string
  words: number
  /** Where this section starts and ends, as a percentage of the piece's words. */
  startPct: number
  endPct: number
}

/** One act break: where it falls, and which section it lands in. */
export interface ActMarker {
  /** The act that STARTS here — 'Act 2'. */
  label: string
  at: number
  /** The section the break falls inside; null when there is nothing written yet. */
  sectionId: string | null
}

export interface ActRulerView {
  acts: number
  totalWords: number
  sections: RulerSection[]
  markers: ActMarker[]
}

/** Keep percentages readable (and stable to compare) — one decimal place. */
const round1 = (n: number): number => Math.round(n * 10) / 10

/**
 * Where the breaks fall for an N-act ruler, as percentages of the whole.
 *
 * Three acts uses the traditional quarter / three-quarter breaks, and four is that
 * ruler with its midpoint drawn in. Everything else splits evenly — which is an
 * honest ruler, not a claim about how stories work (ADR 0004: no invented authority).
 */
export function actBreakPercents(acts: number): number[] {
  const n = Math.max(2, Math.min(5, Math.round(acts)))
  if (n === 3) return [25, 75]
  if (n === 4) return [25, 50, 75]
  return Array.from({ length: n - 1 }, (_, i) => round1(((i + 1) / n) * 100))
}

/** The section a percentage falls inside. Empty sections occupy no span, so they never match. */
function sectionAtPercent(sections: RulerSection[], at: number): RulerSection | null {
  return sections.find((s) => s.words > 0 && s.startPct <= at && at < s.endPct) ?? null
}

/**
 * Measure the piece and place the act breaks over it. Reads NOTHING but word counts
 * and writes nothing at all — selecting this template can never change a document.
 *
 * With nothing written yet every span is zero and every marker lands nowhere
 * (`sectionId: null`), which is the truth: a ruler measures words, and there are none.
 */
export function actRuler(doc: StudioDocument, acts: number): ActRulerView {
  const counts = doc.sections.map((s) => countWords(s.body))
  const totalWords = counts.reduce((sum, n) => sum + n, 0)
  let running = 0
  const sections: RulerSection[] = doc.sections.map((s, i) => {
    const words = counts[i] ?? 0
    const startPct = totalWords === 0 ? 0 : round1((running / totalWords) * 100)
    running += words
    const endPct = totalWords === 0 ? 0 : round1((running / totalWords) * 100)
    return { id: s.id, title: s.title, words, startPct, endPct }
  })
  const markers: ActMarker[] = actBreakPercents(acts).map((at, i) => ({
    label: `Act ${i + 2}`,
    at,
    sectionId: sectionAtPercent(sections, at)?.id ?? null,
  }))
  return { acts, totalWords, sections, markers }
}

/* ========================================================================== */
/* 3. The 15-beat sheet — a checklist, stored per document                    */
/* ========================================================================== */

/**
 * One beat: a plain description and where it usually falls.
 *
 * The names are DESCRIPTIONS written for this tool. The published set that goes with
 * this method is trademarked and never appears here (ADR 0004) — the positions are
 * the useful part, and positions are not ownable.
 */
export interface Beat {
  id: string
  name: string
  /** Where it usually falls, as a percentage of the whole. */
  at: number
  /** For a beat that covers a stretch, where that stretch ends. */
  to?: number
  /** One line of help — what the beat is for. */
  note: string
}

export const BEAT_SHEET: readonly Beat[] = [
  { id: 'first-image', name: 'First image', at: 0, note: 'The first thing the reader sees.' },
  {
    id: 'what-its-about',
    name: "What it's about, said early",
    at: 5,
    note: 'Someone says the thing the piece is really about, before it is earned.',
  },
  {
    id: 'world-as-it-is',
    name: 'The world as it is',
    at: 1,
    to: 10,
    note: 'How things stand before anything moves.',
  },
  {
    id: 'the-disturbance',
    name: 'The thing that disturbs it',
    at: 10,
    note: 'The event that makes carrying on as before impossible.',
  },
  {
    id: 'the-hesitation',
    name: 'The hesitation',
    at: 10,
    to: 20,
    note: 'The stretch spent arguing with the decision.',
  },
  {
    id: 'crossing-over',
    name: 'Crossing over',
    at: 20,
    note: 'The decision is made and the new situation begins.',
  },
  {
    id: 'second-thread',
    // "Line", not "thread" — the note below already says it, and the studio now ships a
    // Format called Thread (ADR 0038/0039). The stored id is untouched: a beat a writer
    // has already ticked keeps its identity, exactly as every other rename here does.
    name: 'The second line',
    at: 22,
    note: 'The other line — usually the one carrying the feeling — starts.',
  },
  {
    id: 'the-new-world',
    name: 'Living in the new world',
    at: 20,
    to: 50,
    note: 'The stretch that delivers what the piece promised it was about.',
  },
  {
    id: 'middle-turn',
    name: 'The middle turn',
    at: 50,
    note: 'A win or a loss that changes what is at stake.',
  },
  {
    id: 'the-squeeze',
    name: 'The squeeze',
    at: 50,
    to: 75,
    note: 'Pressure builds and the room gets smaller.',
  },
  {
    id: 'lowest-point',
    name: 'The lowest point',
    at: 75,
    note: 'The worst of it — what looks like the end of the attempt.',
  },
  {
    id: 'dark-stretch',
    name: 'The dark stretch',
    at: 75,
    to: 80,
    note: 'The pause after the loss, before anything is figured out.',
  },
  {
    id: 'last-push',
    name: 'The last push',
    at: 80,
    note: 'What was learned turns into one more attempt.',
  },
  { id: 'the-finish', name: 'The finish', at: 80, to: 99, note: 'The attempt plays out.' },
  {
    id: 'last-image',
    name: 'Last image',
    at: 100,
    note: 'The closing picture — usually answering the first one.',
  },
]

const BEAT_ORDER: readonly string[] = BEAT_SHEET.map((b) => b.id)

/** Is this beat ticked on this document? */
export function beatMarked(doc: StudioDocument, beatId: string): boolean {
  return (doc.beatSheet ?? []).includes(beatId)
}

/** How many of the fifteen are ticked (unknown ids from an older build don't count). */
export function markedBeatCount(doc: StudioDocument): number {
  const marked = new Set(doc.beatSheet ?? [])
  return BEAT_ORDER.filter((id) => marked.has(id)).length
}

/**
 * Tick a beat, or untick it. Stored in sheet order, so the saved list reads the same
 * way whatever order they were ticked in.
 *
 * Unticking the last one REMOVES the field rather than storing an empty array, so a
 * document that has been ticked and unticked is byte-identical to one that never was
 * — the same residue-free posture as `Section.reel`. Returns the SAME doc reference
 * (a no-op) for an id that is not on the sheet, and never mutates the input.
 */
export function toggleBeat(doc: StudioDocument, beatId: string): StudioDocument {
  if (!BEAT_ORDER.includes(beatId)) return doc
  const marked = new Set(doc.beatSheet ?? [])
  if (marked.has(beatId)) marked.delete(beatId)
  else marked.add(beatId)
  if (marked.size === 0) {
    if (doc.beatSheet === undefined) return doc
    const next = { ...doc }
    delete next.beatSheet
    return next
  }
  return { ...doc, beatSheet: BEAT_ORDER.filter((id) => marked.has(id)) }
}

/* ========================================================================== */
/* 4. Scene intention / obstacle card — two optional notes per section        */
/* ========================================================================== */

/** What the card holds. Both are plain writer's notes — never scored, never required. */
export interface SceneCard {
  /** Who wants what. */
  intention: string
  /** What blocks it. */
  obstacle: string
}

/** A section's card, with a missing field read as empty. */
export function sceneCard(section: Section): SceneCard {
  return { intention: section.intention ?? '', obstacle: section.obstacle ?? '' }
}

/** True when the writer has actually written something on this section's card. */
export function hasSceneCard(section: Section): boolean {
  const card = sceneCard(section)
  return card.intention.length > 0 || card.obstacle.length > 0
}

/**
 * Write one or both of a section's card fields. Blanking a field DELETES it rather
 * than storing an empty string (the `Section.reel` posture again), so a card that is
 * filled in and then cleared leaves nothing behind. Returns the SAME doc reference
 * when nothing changed, and never mutates the input.
 */
export function setSceneCard(
  doc: StudioDocument,
  sectionId: string,
  patch: Partial<SceneCard>,
): StudioDocument {
  let changed = false
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    const next: Section = { ...s }
    for (const key of ['intention', 'obstacle'] as const) {
      const value = patch[key]
      if (value === undefined) continue
      const trimmed = value.trim()
      if (trimmed.length === 0) {
        if (next[key] === undefined) continue
        delete next[key]
        changed = true
      } else if (next[key] !== value) {
        next[key] = value
        changed = true
      }
    }
    return changed ? next : s
  })
  return changed ? { ...doc, sections } : doc
}

/* ========================================================================== */
/* 5. The ideation engine — ONE engine, three primitives                      */
/* ========================================================================== */

/**
 * Every idea tool in the catalogue (oblique cards, a morphological grid, the
 * verb-list methods) is one of three moves: DRAW one card, look at what you already
 * wrote through a LENS, or COMBINE two cards. So there is one engine with three
 * primitives rather than a menu of branded exercises.
 *
 * All three are DETERMINISTIC — they take a seed and return the same answer for it —
 * so they are testable, and "show me another" is just a different seed. The content
 * is curated and written for this tool: no published card deck is reproduced, and
 * nothing here calls a model. These are PROMPTS, never judgments about the writing.
 *
 * A fourth move that is NOT a draw — a named, attributed set of questions run over a
 * subject — is section 5b below, with its own reasons.
 */
export interface CraftCard {
  id: string
  text: string
}

/** Pick one, deterministically, from any seed (negative or huge included). */
function pickIndex(length: number, seed: number): number {
  if (length <= 0) return 0
  const n = Math.trunc(seed)
  return ((n % length) + length) % length
}

/** The list rotated to start at the seed's pick — distinct items, stable order. */
function rotate<T>(list: readonly T[], seed: number): T[] {
  const start = pickIndex(list.length, seed)
  return [...list.slice(start), ...list.slice(0, start)]
}

/** PRIMITIVE 1 — random draw: one prompt, pulled from the deck. */
export const IDEA_PROMPTS: readonly CraftCard[] = [
  { id: 'cut-the-opening', text: 'Cut the first paragraph. Does anything actually break?' },
  { id: 'half-the-words', text: 'Say the same thing in half as many words.' },
  { id: 'who-is-missing', text: 'Who is not in the room? Write one line of what they would say.' },
  { id: 'start-at-the-end', text: 'Start at the end and work backwards.' },
  { id: 'the-boring-version', text: 'Write one line of the most boring version of this.' },
  { id: 'weakest-last-word', text: 'Give the last word to whoever has the least power here.' },
  { id: 'letter-to-one', text: 'Rewrite a paragraph as a letter to one particular person.' },
  { id: 'no-adjectives', text: 'Take every adjective out of one page. Read it again.' },
  { id: 'promise-unkept', text: 'What if the thing you promised never arrives?' },
  { id: 'embarrassing-draft', text: 'Write the version you would be embarrassed to show anyone.' },
  { id: 'what-it-smells-like', text: 'What does this place smell like? Put one detail in.' },
  { id: 'where-they-stop', text: 'Where does the reader put this down? Move that moment.' },
  { id: 'order-remembered', text: 'Tell it in the order it was remembered, not the order it happened.' },
  { id: 'the-avoided-fact', text: 'What is the fact you have been avoiding stating plainly?' },
  { id: 'one-line-against', text: 'Give one honest line to someone who disagrees with you.' },
  { id: 'true-tomorrow', text: 'What changes if this were happening tomorrow instead of long ago?' },
  { id: 'last-sentence-first', text: 'Read the last sentence first. Does it still land?' },
  { id: 'room-not-argument', text: 'Describe the room instead of the argument.' },
]

/** PRIMITIVE 2 — a lens over what is already written: generic reframing questions. */
export const IDEA_LENSES: readonly CraftCard[] = [
  { id: 'opposite-pov', text: 'What if this were said by the person it is about?' },
  { id: 'as-the-last-line', text: 'What if this were the last line in the piece?' },
  { id: 'what-is-hidden', text: 'What is this line hiding?' },
  { id: 'read-aloud', text: 'Read it aloud. Which words do you stumble on?' },
  { id: 'what-is-lost', text: 'What would be lost if you cut this entirely?' },
  { id: 'whose-side', text: 'Whose side is this line on?' },
  { id: 'opposite-true', text: 'What if the opposite were true?' },
  { id: 'assumed-knowledge', text: 'What does this ask the reader to already know?' },
  { id: 'as-a-question', text: 'Turn it into a question. Is that a better line?' },
]

/** PRIMITIVE 3 — combinator: two small decks, mashed. A tone, and a way of telling. */
export const COMBINATOR_TONES: readonly string[] = [
  'patient',
  'furious',
  'tender',
  'deadpan',
  'reverent',
  'impatient',
  'bewildered',
  'conspiratorial',
  'plain',
  'elegiac',
  'playful',
  'clinical',
]

export const COMBINATOR_FORMS: readonly string[] = [
  'a list',
  'a confession',
  'an instruction manual',
  'an argument with a friend',
  'a weather report',
  'an apology',
  'a recipe',
  'a court record',
  'a bedtime story',
  'a complaint letter',
  'a eulogy',
  'a field note',
]

/** Draw one prompt. */
export function drawPrompt(seed: number): CraftCard {
  const card = IDEA_PROMPTS[pickIndex(IDEA_PROMPTS.length, seed)]
  // The deck is a non-empty constant; the fallback only satisfies the type checker.
  return card ?? { id: 'none', text: '' }
}

/** Draw `count` DIFFERENT lenses to hold over the selected words. */
export function drawLenses(seed: number, count = 3): CraftCard[] {
  const wanted = Math.max(1, Math.min(count, IDEA_LENSES.length))
  return rotate(IDEA_LENSES, seed).slice(0, wanted)
}

/** Draw one tone and one way of telling — two cards, taken together. */
export function drawCombination(seed: number): { tone: string; form: string } {
  const tone = COMBINATOR_TONES[pickIndex(COMBINATOR_TONES.length, seed)] ?? ''
  // A second, independent index so the two decks don't advance in lockstep.
  const form = COMBINATOR_FORMS[pickIndex(COMBINATOR_FORMS.length, seed * 7 + 3)] ?? ''
  return { tone, form }
}


/* ========================================================================== */
/* 5b. Questions over a subject — the named sets                              */
/* ========================================================================== */

/**
 * The three primitives above are DRAWN — a card comes up, and what it says is a
 * one-off. This is the fourth move and it is not a draw: a NAMED set of questions,
 * in the order its own tradition puts them, run over the subject the writer is
 * writing about. The lens primitive holds a question over WORDS ALREADY WRITTEN;
 * these are held over the SUBJECT, before or beside the words.
 *
 * WHY THESE AND NOT MORE CARDS (`research/ideation-and-thinking-tools.md`, 2026-09-03):
 * §R is a real negative result — no mainstream writing editor ships a non-AI prompt
 * deck at all, so there is no software surface to transcribe here. §E is the other
 * half: rhetoric's first canon, *inventio*, is exactly this panel's subject, and it
 * ships two mechanisms that are procedures rather than vibes — the topics and stasis
 * theory — and the pass found NO tool that ships either as a control. They are public
 * domain, fully documented, and already the shape this file has (an ordered list of
 * questions), which is why they arrive as data here and not as a new engine.
 *
 * THE IP LINE (ADR 0004) is the same as the beat sheet's one section up: the set is
 * named PLAINLY, the credit is a caption, and the question wordings below are plain
 * descriptions written for this tool rather than any published set of words.
 *
 * ONE WORD, ONE THING (ADR 0039), twice over, and both cost a wording:
 *  · This is never called a "method" anywhere a writer reads — the Craft drawer's
 *    first tab is already Method, and that word means a structure template there.
 *  · The five terms below are NOT the published ones. The tradition's first term is
 *    "Act", and the studio already says "Act 2" out loud in the act-structure ruler
 *    one section up, meaning a division of the piece. Two meetings of one word on one
 *    screen is the exact failure the vocabulary guard exists for, so the terms are
 *    said plainly instead: the deed, the setting, the person, the means, the reason.
 */

/** One question in a set: its short name, and the question itself. */
export interface IdeaStep {
  id: string
  /** The short name — what a pairing reads as, and what labels the row. */
  term: string
  /** The question, in the writer's own plain language. */
  question: string
}

/**
 * How a set is meant to be worked. The distinction is not decoration: stasis theory
 * is USELESS out of order (you stop at the first question people would answer
 * differently), the topics are a menu, and the five terms only generate anything once
 * two of them are taken together.
 */
export type IdeaRun = 'in-order' | 'any-order' | 'in-pairs'

export type IdeaQuestionSetId =
  | 'four-questions'
  | 'where-the-disagreement-is'
  | 'five-terms'
  | 'the-reporters-six'
  | 'already-failed'
  | 'nine-alterations'
  | 'old-figures'
  | 'four-analogies'
  | 'what-it-is-made-of'
  | 'five-steps'
  | 'the-one-claim'

/**
 * What a set DOES, which is how a writer chooses one: put questions to the subject, or
 * do something to it and read what falls out. The two families are the two headings the
 * panel groups the catalogue under (ADR 0176). It is not a rename of anything: every id
 * above is untouched, as ADR 0039 requires of a label change.
 */
export type IdeaSetFamily = 'ask' | 'do'

/** A named set of questions — the `CraftTemplate` shape, for the same reason. */
export interface IdeaQuestionSet {
  id: IdeaQuestionSetId
  /** The plain name. Never a branded title (ADR 0004). */
  name: string
  /** One line: what running this over a subject actually does. */
  summary: string
  /** The credit, shown as a caption under the name. Never part of the name. */
  attribution: string
  /** Whether it asks about the subject or does something to it. */
  family: IdeaSetFamily
  run: IdeaRun
  steps: readonly IdeaStep[]
}

export const IDEA_QUESTION_SETS: readonly IdeaQuestionSet[] = [
  {
    id: 'four-questions',
    name: 'Four questions on a subject',
    summary: 'What it is, what it resembles, what it causes, and who has already spoken.',
    attribution:
      'The classical topics, in the four-question teaching form. Public domain; the wordings here are written for this tool.',
    family: 'ask',
    run: 'any-order',
    steps: [
      { id: 'definition', term: 'What it is', question: 'What is it? What was it before?' },
      { id: 'analogy', term: 'What it is like', question: 'What is it like, and what is it unlike?' },
      { id: 'consequence', term: 'What follows', question: 'What caused it, and what will it cause?' },
      {
        id: 'testimony',
        term: 'Who has spoken',
        question: 'Who with standing has already said something about it, and what?',
      },
    ],
  },
  {
    id: 'where-the-disagreement-is',
    name: 'Where the disagreement really sits',
    summary:
      'Four questions in order. The first one your readers would answer differently is where the piece has work to do.',
    attribution: 'Stasis theory, classical rhetoric. Public domain; the wordings here are written for this tool.',
    family: 'ask',
    run: 'in-order',
    steps: [
      { id: 'conjectural', term: 'Whether', question: 'Did it happen? Is it there at all?' },
      { id: 'definitional', term: 'What', question: 'What is it? What do we call it?' },
      { id: 'qualitative', term: 'How bad', question: 'How good or bad is it, and measured against what?' },
      { id: 'translative', term: 'Whose call', question: 'Whose call is this, and where should it be settled?' },
    ],
  },
  {
    id: 'five-terms',
    name: 'Five terms, taken two at a time',
    summary:
      'Name the deed, the setting, the person, the means and the reason — then take two together and ask how each bears on the other.',
    attribution:
      'After Burke, whose five terms generate through their pairings. The terms and questions here are plain descriptions written for this tool, not the published set.',
    family: 'ask',
    run: 'in-pairs',
    steps: [
      { id: 'deed', term: 'The deed', question: 'What happened?' },
      { id: 'setting', term: 'The setting', question: 'Where, and when?' },
      { id: 'person', term: 'The person', question: 'Who did it?' },
      { id: 'means', term: 'The means', question: 'By what means was it done?' },
      { id: 'reason', term: 'The reason', question: 'Why?' },
    ],
  },
  {
    id: 'the-reporters-six',
    name: "The reporter's six",
    summary: 'The oldest check that a piece has told the reader the things it owes them.',
    attribution: 'The journalistic questions. Public domain.',
    family: 'ask',
    run: 'any-order',
    steps: [
      { id: 'who', term: 'Who', question: 'Who is this about?' },
      { id: 'what', term: 'What', question: 'What happened?' },
      { id: 'when', term: 'When', question: 'When did it happen?' },
      { id: 'where', term: 'Where', question: 'Where did it happen?' },
      { id: 'why', term: 'Why', question: 'Why did it happen?' },
      { id: 'how', term: 'How', question: 'How did it happen?' },
    ],
  },
  {
    id: 'already-failed',
    name: 'It has already failed',
    summary:
      'Assume it is out and nobody finished it, then say why. A different question from what could go wrong.',
    attribution:
      'After Klein’s pre-mortem. The steps here are plain descriptions written for this tool.',
    family: 'ask',
    run: 'in-order',
    steps: [
      {
        id: 'assert',
        term: 'Say it plainly',
        question: 'It is published, and it failed. Nobody finished it. Write that down first.',
      },
      { id: 'why', term: 'Why', question: 'Why did it fail? Write three reasons, fast, without arguing back.' },
      {
        id: 'already',
        term: 'Already true',
        question: 'Which of those is already true of the draft in front of you?',
      },
    ],
  },
  {
    id: 'nine-alterations',
    name: 'Nine ways to alter a thing',
    summary: 'Take one part of the subject and change it: enlarge it, shrink it, swap it, reverse it, leave it out.',
    attribution:
      'After Osborn’s checklist of idea-spurring questions, 1953. Later condensed into a seven-letter mnemonic; the wordings here are written for this tool.',
    family: 'do',
    run: 'any-order',
    steps: [
      { id: 'other-use', term: 'Another use', question: 'What else could this be for? Who else would want it?' },
      { id: 'adapt', term: 'Adapt', question: 'What else is like this? What can you take from it?' },
      { id: 'modify', term: 'Modify', question: 'Change its shape, its sound, its meaning. What is different now?' },
      { id: 'magnify', term: 'Enlarge', question: 'Make it bigger, longer, more frequent. What breaks?' },
      { id: 'minify', term: 'Shrink', question: 'Make it smaller, shorter, quieter. What is left when you do?' },
      { id: 'substitute', term: 'Swap', question: 'Swap one part for another. Someone else, somewhere else, some other time.' },
      { id: 'rearrange', term: 'Rearrange', question: 'Change the order. Put the last part first.' },
      { id: 'reverse', term: 'Turn it around', question: 'State the opposite. Do the reverse of what is expected.' },
      { id: 'combine', term: 'Combine', question: 'Put it together with something that has nothing to do with it.' },
    ],
  },
  {
    id: 'old-figures',
    name: 'Old figures, turned on the subject',
    summary: 'Four devices from classical rhetoric, used to find the idea rather than to decorate it.',
    attribution:
      'Hyperbole, antithesis, metaphor and prosopopoeia, named in Aristotle and in Quintilian. Public domain; the wordings here are written for this tool.',
    family: 'do',
    run: 'any-order',
    steps: [
      {
        id: 'hyperbole',
        term: 'Make it enormous',
        question: 'Exaggerate it past the point of belief. What does the exaggeration show that the plain version hides?',
      },
      {
        id: 'antithesis',
        term: 'Set it against its opposite',
        question: 'Put it beside the thing it is not, in the same shape of sentence.',
      },
      {
        id: 'metaphor',
        term: 'Call it something else',
        question: 'Name it as another thing entirely, then take the comparison seriously and follow it.',
      },
      { id: 'prosopopoeia', term: 'Let it speak', question: 'Give it a voice. What does it say for itself?' },
    ],
  },
  {
    id: 'four-analogies',
    name: 'Make the familiar strange',
    summary: 'Four kinds of analogy, forced on purpose: the nearest thing, being it, two words that fight, and no rules at all.',
    attribution:
      'After Gordon’s four analogies, 1961. The wordings here are written for this tool, and the name of his method is not used.',
    family: 'do',
    run: 'any-order',
    steps: [
      {
        id: 'direct',
        term: 'What else does this',
        question: 'What else in the world behaves like this? Take the closest one and look at how it works.',
      },
      { id: 'personal', term: 'Be the thing', question: 'You are it. What is it like from in there?' },
      {
        id: 'symbolic',
        term: 'Two words that fight',
        question: 'Compress it into two words that contradict each other.',
      },
      {
        id: 'fantasy',
        term: 'If anything were allowed',
        question: 'How would this work if the rules did not apply at all?',
      },
    ],
  },
  {
    id: 'what-it-is-made-of',
    name: 'List what it is made of, then change one',
    summary: 'Write down the parts and qualities, then alter a single one and read what the whole becomes.',
    attribution:
      'After Crawford’s attribute listing, 1954. The wordings here are written for this tool.',
    family: 'do',
    run: 'in-order',
    steps: [
      { id: 'list', term: 'List the parts', question: 'What is it made of? The parts, the qualities, the sizes.' },
      { id: 'state', term: 'Say what each is', question: 'Beside each one, write what it currently is.' },
      { id: 'change-one', term: 'Change one', question: 'Change a single one of them, and only one.' },
      { id: 'read-again', term: 'Read it again', question: 'What is it now? Keep the change or put it back.' },
    ],
  },
  {
    id: 'five-steps',
    name: 'Five steps to an idea',
    summary: 'The oldest written account of where an idea comes from: gather, chew, stop, catch it, then shape it.',
    attribution:
      'After Young’s five steps, an advertising man’s account from 1940. The wordings here are written for this tool.',
    family: 'do',
    run: 'in-order',
    steps: [
      {
        id: 'gather',
        term: 'Gather',
        question: 'Collect the particular: everything about this subject. Then the general: everything else you know.',
      },
      {
        id: 'chew',
        term: 'Chew it over',
        question: 'Turn the pieces over against each other and look for the place where two of them meet.',
      },
      { id: 'drop', term: 'Drop it', question: 'Stop working. Do something else entirely and let it go.' },
      { id: 'catch', term: 'Catch it', question: 'The idea arrives when you are not working. Write it down at once.' },
      {
        id: 'shape',
        term: 'Shape it',
        question: 'Take it out into the conditions it has to survive and fit it to them.',
      },
    ],
  },
  {
    id: 'the-one-claim',
    name: 'The one claim only this can make',
    summary: 'Three questions in order that force a piece down to a single claim nothing else could make.',
    attribution:
      'After Reeves’ three-part test for a single proposition, 1961. The wordings here are written for this tool.',
    family: 'do',
    run: 'in-order',
    steps: [
      {
        id: 'proposition',
        term: 'Say what they get',
        question: 'Write the one thing a reader takes away from this. One sentence.',
      },
      {
        id: 'only-yours',
        term: 'Say what nothing else says',
        question: 'Could anyone else make the same claim? If they could, it is not yours yet.',
      },
      {
        id: 'strong-enough',
        term: 'Say it hard enough to move',
        question: 'Would it move somebody who does not already care?',
      },
    ],
  },
]

/** Look a set up by id. Returns null for anything this build does not have. */
export function ideaQuestionSet(id: string): IdeaQuestionSet | null {
  return IDEA_QUESTION_SETS.find((s) => s.id === id) ?? null
}

/**
 * The sets of one family, in catalogue order. The panel lists the two families under
 * two headings rather than as one run of eleven rows, and this is where that split is
 * decided — so the panel never filters by a literal and the order has one home.
 */
export function ideaSetsIn(family: IdeaSetFamily): IdeaQuestionSet[] {
  return IDEA_QUESTION_SETS.filter((s) => s.family === family)
}

/**
 * PRIMITIVE 4 — every unordered pairing of a set's own steps, in a stable order.
 *
 * This is a combinator whose two decks are the SAME deck, which is a shape
 * `drawCombination` above does not have and cannot be made to have: it draws one
 * card from each of two independent lists. Five terms give ten pairs, which is the
 * count the tradition itself names.
 */
export function stepPairs(steps: readonly IdeaStep[]): Array<[IdeaStep, IdeaStep]> {
  const pairs: Array<[IdeaStep, IdeaStep]> = []
  for (let i = 0; i < steps.length; i += 1) {
    for (let j = i + 1; j < steps.length; j += 1) {
      const a = steps[i]
      const b = steps[j]
      if (a && b) pairs.push([a, b])
    }
  }
  return pairs
}

/** One pairing, deterministically, from any seed — "show me another" is a new seed. */
export function drawPair(steps: readonly IdeaStep[], seed: number): [IdeaStep, IdeaStep] | null {
  const pairs = stepPairs(steps)
  if (pairs.length === 0) return null
  return pairs[pickIndex(pairs.length, seed)] ?? null
}

/* ========================================================================== */
/* 6. Saved lines — the memory, with GENTLE resurfacing                       */
/* ========================================================================== */

/**
 * One line the writer kept, and where it came from. A COPY: the words stay in the
 * document too, so nothing here is the only copy of anything.
 */
export interface SavedLine {
  id: string
  /** The words, verbatim — never truncated on the way in (Charter: nothing is lost). */
  text: string
  docId: string
  /** The document's title AS IT WAS when the line was kept, so the list reads without it. */
  docTitle: string
  sectionId: string | null
  sectionTitle: string
  savedAt: string // ISO
}

/** How many saved lines are kept. Past this, the oldest fall off the end. */
export const MAX_SAVED_LINES = 200

export interface SaveLineInput {
  text: string
  docId: string
  docTitle: string
  sectionId?: string | null
  sectionTitle?: string
}

/** Build a saved line. Mints its own id (like `makeVersion`); the clock is passed in. */
export function makeSavedLine(input: SaveLineInput, savedAt: string): SavedLine {
  return {
    id: crypto.randomUUID(),
    text: input.text.trim(),
    docId: input.docId,
    docTitle: input.docTitle,
    sectionId: input.sectionId ?? null,
    sectionTitle: input.sectionTitle ?? '',
    savedAt,
  }
}

/**
 * Add a line to the memory, newest first. Saving the SAME words from the same
 * document twice is a no-op that returns the list unchanged (so the caller can skip
 * the write) — keeping a line you already kept should not fill the list with copies.
 */
export function addSavedLine(lines: readonly SavedLine[], line: SavedLine): SavedLine[] {
  if (line.text.length === 0) return lines as SavedLine[]
  const already = lines.some((l) => l.docId === line.docId && l.text === line.text)
  if (already) return lines as SavedLine[]
  return [line, ...lines].slice(0, MAX_SAVED_LINES)
}

/** Take a line out of the memory. Returns the SAME list (a no-op) when the id is unknown. */
export function removeSavedLine(lines: readonly SavedLine[], id: string): SavedLine[] {
  if (!lines.some((l) => l.id === id)) return lines as SavedLine[]
  return lines.filter((l) => l.id !== id)
}

/**
 * GENTLE RESURFACING — "wake me when you've forgotten me".
 *
 * One line, from something OTHER than what is open right now (a line from the page in
 * front of you is not a resurfacing, it is a distraction). Deterministic from a seed,
 * so the caller decides when it changes: once when the tab is opened, and again when
 * the writer asks for another.
 *
 * Returns null when there is nothing to show — which is the whole design. There is no
 * badge, no unread count, no queue and no reminder: if the memory has nothing from
 * elsewhere, the drawer simply says nothing.
 */
export function resurfacedLine(
  lines: readonly SavedLine[],
  opts: { seed: number; excludeDocId?: string | null },
): SavedLine | null {
  const exclude = opts.excludeDocId ?? null
  const pool = exclude === null ? [...lines] : lines.filter((l) => l.docId !== exclude)
  if (pool.length === 0) return null
  return pool[pickIndex(pool.length, opts.seed)] ?? null
}
