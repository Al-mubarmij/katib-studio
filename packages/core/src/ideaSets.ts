/**
 * Katib core — IDEATE's content: the three drawn primitives and the named sets.
 *
 * WHY THIS IS ITS OWN MODULE (ADR 0180). It used to live in `craft.ts` §5 and §5b, and
 * that put it in the app's FIRST chunk: the shell reads `craft.ts` for the saved-lines
 * memory and the beat sheet, so the bundler had to place the whole module where every
 * reader could reach it. The catalogue is the one thing in there that nobody sees until
 * they open a drawer, and it is the part that grows. Split out, its only reader is the
 * Craft tab, so it is loaded with the editor rather than with the first paint. The
 * public surface is unchanged: `index.ts` re-exports this file, so every importer still
 * writes `from '@katib/core'`.
 *
 * THE IP LINE (ADR 0004) and ONE WORD, ONE THING (ADR 0039) govern every string here.
 * The section comments below carry the specifics.
 */
import { pickIndex, rotate } from './pick'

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
  | 'the-fourteen-exercises'
  | 'the-nine-cells'
  | 'one-unrelated-thing'
  | 'say-something-impossible'
  | 'six-stages'
  | 'three-passes'
  | 'eight-in-eight-minutes'
  | 'trade-devices'

/**
 * What a set DOES, which is how a writer chooses one: put questions to the subject, do
 * something to it and read what falls out, or work through it in stages. The three
 * families are the three headings the panel groups the catalogue under (ADR 0180). It is
 * not a rename of anything: every id above is untouched, as ADR 0039 requires of a label
 * change.
 */
export type IdeaSetFamily = 'ask' | 'do' | 'work'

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
    summary: 'Six devices from classical rhetoric, used to find the idea rather than to decorate the sentence.',
    attribution:
      'Hyperbole, antithesis, metaphor and prosopopoeia, named in Aristotle and in Quintilian; amplification and self-questioning from the Rhetorica ad Herennium, around 90 BCE. Public domain; the wordings here are written for this tool.',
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
      {
        id: 'auxesis',
        term: 'Build it up',
        question: 'Raise it in importance one step at a time, until the size of it is the point.',
      },
      {
        id: 'ratiocinatio',
        term: 'Ask and answer',
        question: 'Put a question to yourself, answer it, then ask the next question that answer raises.',
      },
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
    summary: 'Five stages in order, and the third one is to stop: gather, chew it over, drop it, catch it, then shape it.',
    attribution:
      'After Young’s five steps, an advertising man’s account from 1940. The wordings here are written for this tool.',
    family: 'work',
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
    family: 'ask',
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
  {
    id: 'the-fourteen-exercises',
    name: 'The fourteen exercises',
    summary:
      'The classical schoolroom handed a student a subject and named the piece to write about it. Fourteen of them, each producing different material.',
    attribution:
      'The progymnasmata, in the order Aphthonius set them down in the fourth century. Public domain; the wordings here are written for this tool.',
    family: 'do',
    run: 'any-order',
    steps: [
      { id: 'fable', term: 'Invent a fable', question: 'Make up a short story, animals or objects if you like, that carries the point.' },
      { id: 'tale', term: 'Retell what happened', question: 'Tell the event plainly: who, what, when, where, why, how.' },
      {
        id: 'saying',
        term: 'Work a saying',
        question:
          'Start from a line someone is known for, then praise them, restate it, give its cause, its opposite, a likeness, an example, who else said it, and what to do about it.',
      },
      { id: 'proverb', term: 'Work a proverb', question: 'Do the same with a general saying about how things are.' },
      { id: 'against', term: 'Argue it is not so', question: 'Argue the story could not have happened, or should not be told.' },
      { id: 'for', term: 'Argue it is so', question: 'Argue the same story stands up, point by point.' },
      { id: 'type', term: 'Attack the type', question: 'Argue against the kind of person this is, without proving the particular case.' },
      { id: 'praise', term: 'Praise it', question: 'Praise it properly: where it came from, how it grew, what it did, and who it stands above.' },
      { id: 'blame', term: 'Blame it', question: 'The same in reverse, and just as thoroughly.' },
      { id: 'compare', term: 'Set two side by side', question: 'Put it next to one other thing and draw out the likeness and the difference.' },
      { id: 'voice', term: 'Write in their voice', question: 'Write what a particular person, or the thing itself, would say here.' },
      { id: 'describe', term: 'Describe it until it is seen', question: 'Describe a place, a person, an event or an object until the reader can see it.' },
      { id: 'general', term: 'Argue the general question', question: 'Drop the particular case and argue the general one behind it.' },
      { id: 'rule', term: 'Argue for a rule', question: 'Argue for or against a rule that would govern every case like this.' },
    ],
  },
  {
    id: 'the-nine-cells',
    name: 'Nine cells over one subject',
    summary: 'Three ways of looking at it crossed with three questions about each. Nine passes, none of them the same.',
    attribution:
      'After the nine-cell matrix in Young, Becker and Pike, 1970. The wordings here are written for this tool.',
    family: 'ask',
    run: 'any-order',
    steps: [
      { id: 'thing-kind', term: 'A thing, against its kind', question: 'Look at it as one fixed thing. What makes it that and not a near neighbour?' },
      { id: 'thing-limits', term: 'A thing, at its limits', question: 'Still one fixed thing. How much could it change and still be itself?' },
      { id: 'thing-place', term: 'A thing, in its place', question: 'Still one fixed thing. What larger arrangement is it sitting inside?' },
      { id: 'process-kind', term: 'A process, against others', question: 'Now as something happening over time. What makes this happening unlike others?' },
      { id: 'process-limits', term: 'A process, at its limits', question: 'As something happening. How much can the course of it vary?' },
      { id: 'process-place', term: 'A process, in its place', question: 'As something happening. What longer process is this one stretch of?' },
      { id: 'system-kind', term: 'A system, against others', question: 'Now as parts working together. What makes this arrangement unlike other arrangements?' },
      { id: 'system-limits', term: 'A system, at its limits', question: 'As parts working together. How much can the arrangement vary and still work?' },
      { id: 'system-place', term: 'A system, in its place', question: 'As parts working together. What bigger system is it one part of?' },
    ],
  },
  {
    id: 'one-unrelated-thing',
    name: 'One unrelated thing',
    summary: 'Bring in a word that has nothing to do with the subject, then make it connect.',
    attribution: 'After de Bono, 1967. The wordings here are written for this tool.',
    family: 'do',
    run: 'in-order',
    steps: [
      { id: 'find', term: 'Find a word', question: 'Open a book anywhere, or look up from the page. Use the first noun you land on.' },
      { id: 'associate', term: 'Say what it brings', question: 'Write what that word makes you think of, fast, and check none of it.' },
      { id: 'join', term: 'Force the join', question: 'Hold each of those against your subject and keep the first connection that is real.' },
    ],
  },
  {
    id: 'say-something-impossible',
    name: 'Say something impossible',
    summary: 'State something plainly false about the subject and use it as a stepping stone rather than a claim.',
    attribution: 'After de Bono, 1967. The wordings here are written for this tool.',
    family: 'do',
    run: 'in-order',
    steps: [
      { id: 'state', term: 'State the impossible', question: 'Write one plainly false or impossible thing about the subject.' },
      { id: 'leave', term: 'Do not defend it', question: 'It is not a claim and it does not have to survive. Leave it standing.' },
      { id: 'move', term: 'Move off it', question: 'What does it disturb? What real idea sits on the other side of it?' },
    ],
  },
  {
    id: 'six-stages',
    name: 'Six stages, each opened then closed',
    summary: 'Open every stage wide before narrowing it, and never do both at once. The stages run in order.',
    attribution:
      'After the creative problem solving process of Osborn and Parnes, worked out from 1953 onward. Its later eight-step elaboration is the same lineage. The wordings here are written for this tool.',
    family: 'work',
    run: 'in-order',
    steps: [
      { id: 'mess', term: 'Name the mess', question: 'Say what area needs attention, before it is a problem you could state.' },
      { id: 'facts', term: 'Gather the facts', question: 'Collect what is true about the situation without deciding yet what matters.' },
      { id: 'problem', term: 'State the problem', question: 'Turn the mess into one problem you could actually work on.' },
      { id: 'ideas', term: 'Find ideas', question: 'Answer that problem many times over, judging none of the answers yet.' },
      { id: 'choose', term: 'Choose', question: 'Now apply what you care about, and pick the ones worth doing.' },
      { id: 'accepted', term: 'Get it accepted', question: 'Work out what would make somebody else take it.' },
    ],
  },
  {
    id: 'three-passes',
    name: 'Three passes: dream it, build it, break it',
    summary: 'Three ways of thinking that spoil each other in one head, run one at a time instead.',
    attribution: 'After Dilts, 1994, who set the three out as separate passes. The wordings here are written for this tool.',
    family: 'work',
    run: 'in-order',
    steps: [
      { id: 'dream', term: 'Dream it', question: 'Write what it would be with nothing in the way. Nothing practical belongs in this pass.' },
      { id: 'build', term: 'Build it', question: 'Now say how it would actually be made, and what that would take.' },
      { id: 'break', term: 'Break it', question: 'Now find what is wrong with it. Only now.' },
    ],
  },
  {
    id: 'eight-in-eight-minutes',
    name: 'Eight in eight minutes',
    summary: 'Eight quick answers against a clock, read only once all eight are down.',
    attribution: 'After the eight-panel sprint exercise in Knapp, Zeratsky and Kowitz, 2016. The wordings here are written for this tool.',
    family: 'work',
    run: 'in-order',
    steps: [
      { id: 'boxes', term: 'Set out eight', question: 'Fold a page into eight, or write eight numbers down it.' },
      { id: 'fill', term: 'One a minute', question: 'One idea in each, a minute each. Do not stop to judge any of them.' },
      { id: 'read', term: 'Then read them', question: 'Only when all eight are down, read them, and keep whatever is still alive.' },
    ],
  },
  {
    id: 'trade-devices',
    name: 'Devices the advertising trade named',
    summary: 'Four moves the trade named and kept, each one a different way of making a subject land.',
    attribution:
      'Hopkins on demonstration, 1923; Schwartz on the offer, 1966; Cialdini on social proof, 1984; and the classical refutation the last of them rests on. The wordings here are written for this tool.',
    family: 'do',
    run: 'any-order',
    steps: [
      { id: 'demonstrate', term: 'Show it working', question: 'Demonstrate the thing rather than describing it. What would the demonstration be?' },
      { id: 'offer', term: 'Make the offer', question: 'Say what is being offered, which is never the same as what the thing is.' },
      { id: 'others', term: 'Show that others already do', question: 'Who is already doing this, and how would a reader see that for themselves?' },
      { id: 'objection', term: 'Answer the objection first', question: 'Name what the reader is about to object to, and answer it before they say it.' },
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
