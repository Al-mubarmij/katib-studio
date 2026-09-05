/**
 * Katib core — THE PUBLISHED COPY STRUCTURES, and the two ladders that order them
 * (ADR 0192).
 *
 * A copy scaffold is an ordered set of steps a writer ticks while drafting persuasive
 * copy. It is the same instrument the fifteen-step story sheet in `craft.ts` already is
 * — a checklist and nothing else — pointed at a different kind of writing.
 *
 * THE POSTURE (Charter principle 6, and ADR 0004, hard):
 * Nothing here detects a step in a draft, counts coverage as a score, colours anything,
 * or rewrites a word. A scaffold is offered, chosen, and ticked by hand. The one thing
 * the studio does with the writer's two choices below is put the sheets the SOURCE says
 * suit them at the top of the list — an ordering, which is not a judgement about the
 * writing and never becomes one.
 *
 * THE IP LINE, which does real work in this file. Several structures in this trade are
 * live commercial brands, and three were REFUSED here rather than renamed:
 *
 *  · Ray Edwards' six-step framework is marked with a registered-trademark symbol on
 *    his own site and sold as a masterclass. Not shipped, under any name.
 *  · Donald Miller's seven-part framework (2017) is a trademark with a live
 *    certification programme behind it. Not shipped, under any name.
 *  · Joanna Wiebe's teaching brand for the customer's-own-words process, likewise.
 *
 * "Rename the product's method" is exactly what the studio refused for the idea decks
 * (ADR 0180), and it is refused again. What ships is the generic, unowned formulas of
 * the direct-response tradition, named by their own steps, each credited to whoever the
 * record can actually attest — INCLUDING where the record says nobody knows, which is
 * most of them.
 *
 * Two more were refused for a different reason, and the reason is worth keeping:
 *
 *  · One 1975 direct-marketing sequence is real, dated and findable, but its step
 *    wording varies edition to edition and no primary copy was in hand, so shipping a
 *    wording would be inventing one. `research/copy-scaffolds-and-reader-awareness.md`
 *    records it for whoever gets the book.
 *  · Two acronyms circulating in course material could not be traced to any first
 *    publisher at all. A structure with no attributable source is not a structure this
 *    studio can credit, so it does not ship.
 *
 * WHERE EVERY WORD BELOW COMES FROM: `research/copy-scaffolds-and-reader-awareness.md`
 * (2026-09-04), which names its sources, its dates and — per source — how much it could
 * actually verify. The step names are the formulas' own generic words; the notes under
 * them are plain descriptions written for this tool, the same rule the story sheet's
 * beats follow.
 *
 * PURE: strings, two lookups and a stable sort. No clock, no DOM, no I/O.
 */

/* ========================================================================== */
/* 1. The two ladders                                                         */
/* ========================================================================== */

/**
 * How much the reader already knows when the copy reaches them — five rungs, from
 * knowing nothing to wanting the thing already.
 *
 * The five stages, their count and their names are the most stable part of this whole
 * area: every source the research pass checked agrees, with no disagreement on either.
 * They are Eugene Schwartz's, published 1966.
 *
 * The ids are what a brief STORES, so they are never renamed.
 */
export type ReaderAwarenessId =
  | 'unaware'
  | 'problem-aware'
  | 'solution-aware'
  | 'product-aware'
  | 'most-aware'

/**
 * How worn the market's claims already are — five rungs, from a claim nobody has made
 * before to one nobody believes any more.
 *
 * Schwartz did NOT give these five one-word names the way he named the awareness
 * stages; the sources describe each by its situation and the move it asks for. So the
 * ids below name the MOVE, which is the part the record actually attests, rather than
 * inventing a noun and attributing it to him.
 */
export type MarketSophisticationId =
  | 'plain-claim'
  | 'bigger-claim'
  | 'new-mechanism'
  | 'bigger-mechanism'
  | 'identification'

/**
 * What the published doctrine says the copy must DO at one rung. One line, shown in the
 * craft drawer above the sheets when the writer has chosen that rung on the brief.
 *
 * It is a restatement of a source, not a rule the studio invented and not something
 * measured against the writing. `basis` says how well the source is attested, in the
 * words the research pass used, so a writer can weigh it.
 */
export interface LadderRung {
  /** One line: the move the source says this rung asks for. */
  move: string
  /** Where it comes from, and how firmly. Shown as the caption under the line. */
  basis: string
}

/**
 * The publisher's own credit, said once rather than on all ten rungs below.
 *
 * The honest form, and the research pass insisted on it: the 1966 book is in copyright
 * and no primary copy was reachable, so what follows is what independent secondary
 * sources consistently report the book says — reliable in substance, and not a page
 * citation.
 */
const SCHWARTZ = 'After Eugene Schwartz (1966), as consistently reported by secondary sources; the book itself was not in hand.'

/** What the copy must do at each rung of the reader's knowledge. */
export const READER_AWARENESS_MOVES: Readonly<Record<ReaderAwarenessId, LadderRung>> = {
  unaware: {
    move: 'Open on the reader’s own world — a story, a picture, who they are. Naming the product this early loses them, because they have not yet framed anything as a problem it could solve.',
    basis: SCHWARTZ,
  },
  'problem-aware': {
    move: 'Open by naming the problem and staying on it, before any solution is mentioned.',
    basis: SCHWARTZ,
  },
  'solution-aware': {
    move: 'Open on the outcome they already believe is possible, then say what makes this particular way of getting it different.',
    basis: SCHWARTZ,
  },
  'product-aware': {
    move: 'Open on proof and on the difference. They know the thing exists; what is missing is conviction, so answer the doubt they have not said out loud.',
    basis: SCHWARTZ,
  },
  'most-aware': {
    move: 'Open on the offer itself — the terms, the price, the date, the ask. The persuading is done; what is left is friction.',
    basis: SCHWARTZ,
  },
}

/** What the copy must do at each rung of the market's wear. */
export const MARKET_SOPHISTICATION_MOVES: Readonly<
  Record<MarketSophisticationId, LadderRung>
> = {
  'plain-claim': {
    move: 'State the claim plainly and boldly. Nothing needs to be clever: no one has made this claim here before, so the claim alone lands.',
    basis: SCHWARTZ,
  },
  'bigger-claim': {
    move: 'Outbid the claim others are now making — bigger, more specific, or counted.',
    basis: SCHWARTZ,
  },
  'new-mechanism': {
    move: 'Stop leading with the claim and lead with HOW it works. The claim is worn out; a specific way of delivering it is what is fresh.',
    basis:
      'After Eugene Schwartz (1966). The publisher who reprints the book states this rung’s need as “a new mechanism — a new way to making the old promise work”; the phrasing is his site’s, close to the book rather than verified against it.',
  },
  'bigger-mechanism': {
    move: 'Enlarge the mechanism others have copied: easier, quicker, surer, fewer limits, more of the problem solved.',
    basis:
      'After Eugene Schwartz (1966). The clearest instruction the research pass recovered — “Simply elaborate or enlarge upon the successful mechanism. Make it easier, quicker, surer” — quoted by the book’s own reprint publisher, not verified against the book.',
  },
  identification: {
    move: 'Stop competing on what the thing does and write about who the reader is. Nothing about the product is fresh any more; belonging is what is left.',
    basis: SCHWARTZ,
  },
}

/* ========================================================================== */
/* 2. The scaffolds                                                           */
/* ========================================================================== */

/** One step of a scaffold: the formula's own word, and a plain line about it. */
export interface CopyScaffoldStep {
  /** Stable id — what a ticked sheet stores. Never renamed. */
  id: string
  /** The step's own generic name, as the formula publishes it. */
  name: string
  /** One line of help, written for this tool. */
  note: string
}

/**
 * One published structure a writer can draft into. `name` is the plain, generic name —
 * always the structure's own steps rather than an acronym or a brand — and
 * `attribution` is the credit that sits under it as a caption, which is the only place
 * a person's name or a trade acronym ever appears (ADR 0004).
 */
export interface CopyScaffold {
  id: CopyScaffoldId
  name: string
  /** One line: what drafting into this actually does. */
  summary: string
  /** The credit, and how firmly the record supports it. Never part of the name. */
  attribution: string
  steps: readonly CopyScaffoldStep[]
  /**
   * The rungs whose published move this structure plainly performs — the reorder rule,
   * as data.
   *
   * DELIBERATELY SPARSE. A claim that a structure suits a rung is a claim about two
   * sources at once, and only a few of them can actually be attested; the rest are
   * empty rather than filled in by taste, and a rung nothing is claimed for simply
   * shows the whole catalogue in its published order. That is the honest state, and the
   * drawer says so out loud rather than reordering by a rule nobody published.
   */
  suitsAwareness?: readonly ReaderAwarenessId[]
  suitsSophistication?: readonly MarketSophisticationId[]
}

/** The structures this build ships. Adding one is a row here and a row in a profile. */
export type CopyScaffoldId =
  | 'attention-interest-desire-action'
  | 'problem-agitate-solve'
  | 'before-after-bridge'
  | 'features-advantages-benefits'
  | 'awareness-comprehension-conviction-action'
  | 'promise-picture-prove-push'
  | 'situation-complication-question-answer'
  | 'proposition-conditions'
  | 'headline-questions'
  | 'copy-questions'

/**
 * The catalogue, in published order — the oldest and most widely taught first, then the
 * ones from outside the direct-response line, then the three that are tests of a line
 * rather than a shape for a whole piece.
 */
export const COPY_SCAFFOLDS: readonly CopyScaffold[] = [
  {
    id: 'attention-interest-desire-action',
    name: 'Attention, interest, desire, action',
    summary: 'The oldest of the advertising sequences: earn the look, hold it, make them want it, ask.',
    attribution:
      'Known in the trade as AIDA. Commonly credited to E. St. Elmo Lewis in 1898, and advertising historians dispute it: the earliest dated printing, in Printers’ Ink of 9 February 1898, is anonymous, and Lewis did not join the company he is usually said to have coined it at until 1902. Generic; nobody owns it.',
    steps: [
      { id: 'attention', name: 'Attention', note: 'The first line earns the second. Nothing else happens until this does.' },
      { id: 'interest', name: 'Interest', note: 'Give them a reason to keep reading that is about them, not about you.' },
      { id: 'desire', name: 'Desire', note: 'Make the thing wanted, not just understood.' },
      { id: 'action', name: 'Action', note: 'Say plainly what to do next, once.' },
    ],
  },
  {
    id: 'problem-agitate-solve',
    name: 'Problem, agitate, solve',
    summary: 'Name what is wrong, stay with it long enough to be felt, then answer it.',
    attribution:
      'A formula of the direct-response tradition with no documented first publisher; taught by many, Dan Kennedy among them. The sequence is real and everywhere; its origin is not on record.',
    steps: [
      { id: 'problem', name: 'Problem', note: 'The thing that is wrong, in the reader’s own words.' },
      { id: 'agitate', name: 'Agitate', note: 'What it costs them, and what it keeps costing. Do not rush past it.' },
      { id: 'solve', name: 'Solve', note: 'The answer, arriving where the reader now wants one.' },
    ],
    // The one mapping the record states outright: the sources describe this sequence
    // as, in effect, what to do at problem-aware.
    suitsAwareness: ['problem-aware'],
  },
  {
    id: 'before-after-bridge',
    name: 'Before, after, bridge',
    summary: 'Where they are, where they could be, and what gets them across.',
    attribution:
      'A formula of the same direct-response tradition, with no documented first publisher. Widely taught; origin not on record.',
    steps: [
      { id: 'before', name: 'Before', note: 'Their situation as it stands, recognisable enough to be theirs.' },
      { id: 'after', name: 'After', note: 'The same situation with the problem gone.' },
      { id: 'bridge', name: 'Bridge', note: 'What takes them from one to the other.' },
    ],
  },
  {
    id: 'features-advantages-benefits',
    name: 'Features, advantages, benefits',
    summary: 'Turn what a thing is into what it does into what it is worth to this reader.',
    attribution:
      'A sales formula older than modern direct-response teaching, in sales-training literature since at least the mid-twentieth century. No single first publisher is on record.',
    steps: [
      { id: 'features', name: 'Features', note: 'What it is. The facts, plainly.' },
      { id: 'advantages', name: 'Advantages', note: 'What each fact lets it do that another thing does not.' },
      { id: 'benefits', name: 'Benefits', note: 'What that is worth to the one person you are writing to.' },
    ],
    // Schwartz's first rung asks for the plain claim stated boldly, and a plain benefit
    // claim is where this sequence ends.
    suitsSophistication: ['plain-claim'],
  },
  {
    id: 'awareness-comprehension-conviction-action',
    name: 'Awareness, comprehension, conviction, action',
    summary: 'The same arc as the oldest sequence, weighted towards understanding and being convinced rather than wanting.',
    attribution:
      'Known in the trade as ACCA. A direct-response formula with no documented originator or date; it circulates as a named alternative to the older sequence, trading interest and desire for comprehension and conviction.',
    steps: [
      { id: 'awareness', name: 'Awareness', note: 'They learn the thing exists.' },
      { id: 'comprehension', name: 'Comprehension', note: 'They understand what it is and what it does.' },
      { id: 'conviction', name: 'Conviction', note: 'They believe it, which is a step past understanding it.' },
      { id: 'action', name: 'Action', note: 'They are asked, and it is easy.' },
    ],
  },
  {
    id: 'promise-picture-prove-push',
    name: 'Promise, picture, prove, push',
    summary: 'Promise something, let them see it, back it up, ask.',
    attribution:
      'An older direct-mail formula, widely repeated and sometimes attributed to the advertising executive Henry Hoke Sr. or to mid-century direct-mail practice generally. The research pass could not confirm a dated first source, so the attribution is offered as contested rather than settled.',
    steps: [
      { id: 'promise', name: 'Promise', note: 'The one thing you are undertaking to deliver.' },
      { id: 'picture', name: 'Picture', note: 'The promise as something they can see themselves inside.' },
      { id: 'prove', name: 'Prove', note: 'The evidence that it is not just a sentence.' },
      { id: 'push', name: 'Push', note: 'The ask, with a reason it is now.' },
    ],
  },
  {
    id: 'situation-complication-question-answer',
    name: 'Situation, complication, question, answer',
    summary: 'Agree on where things stand and what has changed, so the question the reader is already asking is the one you answer.',
    attribution:
      'After Barbara Minto, The Pyramid Principle (1987), developed while she was at McKinsey in the 1970s. Business-argument structure rather than advertising, and her own rule is to state the answer first rather than build up to it.',
    steps: [
      { id: 'situation', name: 'Situation', note: 'What both of you already agree is true. Nothing new here.' },
      { id: 'complication', name: 'Complication', note: 'What changed, or what is now in the way.' },
      { id: 'question', name: 'Question', note: 'The question the complication puts in their head.' },
      { id: 'answer', name: 'Answer', note: 'Your answer to it — stated, then supported.' },
    ],
  },
  {
    id: 'proposition-conditions',
    name: 'The three conditions of a proposition',
    summary: 'Three questions to hold one proposition against, from the man who named the idea.',
    attribution:
      'After Rosser Reeves, Reality in Advertising (1961), where he set out the three conditions a unique selling proposition has to meet. The words below are plain restatements written for this tool, not his sentences.',
    steps: [
      {
        id: 'a-proposition',
        name: 'It is a proposition, not a phrase',
        note: 'It tells the reader: take this, and you get this specific thing.',
      },
      {
        id: 'unique',
        name: 'The competition does not offer it',
        note: 'Either they cannot make the claim, or they simply have not.',
      },
      {
        id: 'strong-enough',
        name: 'It is strong enough to move people',
        note: 'Strong enough to pull over someone who is not already yours.',
      },
    ],
    // Schwartz's product-aware rung asks for proof and for the difference, which is what
    // these three conditions test.
    suitsAwareness: ['product-aware'],
  },
  {
    id: 'headline-questions',
    name: 'Four questions for a headline',
    summary: 'Hold a drafted headline against four questions and answer them yourself.',
    attribution:
      'Attributed to Michael Masterson and widely taught by Bob Bly. The four words are consistent across the teaching literature; no dated first publication naming all four in this order is on record.',
    steps: [
      { id: 'useful', name: 'Is it useful?', note: 'Does it offer the reader something worth having.' },
      { id: 'urgent', name: 'Is it urgent?', note: 'Is there a reason to read it now rather than later.' },
      { id: 'unique', name: 'Is it unique?', note: 'Could it sit above anyone else’s piece unchanged.' },
      { id: 'specific', name: 'Is it ultra-specific?', note: 'Would a stranger know exactly what is being said.' },
    ],
  },
  {
    id: 'copy-questions',
    name: 'Four questions for the whole piece',
    summary: 'The same kind of check, one level up: hold the finished draft against four questions.',
    attribution:
      'Attributed to Bob Bly, in his business-to-business marketing handbook, which has run to several editions; the edition the four first appeared in is not on record.',
    steps: [
      { id: 'clear', name: 'Is it clear?', note: 'Would it be read the same way twice.' },
      { id: 'concise', name: 'Is it concise?', note: 'Is anything here that is not doing work.' },
      { id: 'compelling', name: 'Is it compelling?', note: 'Is there a reason to keep going after the first line.' },
      { id: 'credible', name: 'Is it credible?', note: 'Would someone who does not trust you believe it.' },
    ],
  },
]

/** Look a scaffold up by id. Returns null for anything this build does not have. */
export function copyScaffold(id: string): CopyScaffold | null {
  return COPY_SCAFFOLDS.find((scaffold) => scaffold.id === id) ?? null
}

/* ========================================================================== */
/* 3. The reorder                                                             */
/* ========================================================================== */

/** What the writer has chosen on the brief. Either may be nothing, and usually is. */
export interface LadderChoice {
  awareness?: string
  sophistication?: string
}

/**
 * Does the source say this sheet suits either of the two rungs the writer chose?
 *
 * The rule lives HERE, once, because it is a claim about two published sources at a
 * time and belongs beside the data that makes it. What a caller does with the answer —
 * the craft drawer brings the sheets it is true of to the front of the picker, keeping
 * every one of them and keeping the published order among equals — is a display
 * decision, and a stable partition is two lines wherever it is needed.
 *
 * False for a rung nothing is claimed for, which is most of them (`suitsAwareness`'s
 * own note says why), and false for an id this build does not know — so a brief written
 * by a later build reorders nothing rather than guessing.
 *
 * It never reads the WRITING. It reads two words on the brief and nothing else.
 */
export function copyScaffoldSuits(scaffold: CopyScaffold, choice: LadderChoice): boolean {
  return (
    (choice.awareness !== undefined &&
      (scaffold.suitsAwareness ?? []).some((id) => id === choice.awareness)) ||
    (choice.sophistication !== undefined &&
      (scaffold.suitsSophistication ?? []).some((id) => id === choice.sophistication))
  )
}

/**
 * The rung the writer chose, when it is one this build knows. Null otherwise — an id
 * from a later build, or a hand-edited file, names nothing here and says nothing rather
 * than guessing.
 */
export function awarenessMove(id: string | undefined): LadderRung | null {
  if (!id) return null
  return READER_AWARENESS_MOVES[id as ReaderAwarenessId] ?? null
}

/** The same, for the market's rung. */
export function sophisticationMove(id: string | undefined): LadderRung | null {
  if (!id) return null
  return MARKET_SOPHISTICATION_MOVES[id as MarketSophisticationId] ?? null
}
