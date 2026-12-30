/**
 * Katib core: A FACT, KEPT ONCE (ADR 0259 point 5): how it is said in Arabic and in English, when
 * only it is true, what proves it, who settled it and why, and who answered about it.
 *
 * WHAT IS STORED is flat, a property to each thing, because two people change different parts of one
 * fact at once and a shared project keeps the last value of each property (`sharedProject/records.ts`).
 *
 * EACH WAY IT WAS SAID IS A PROPERTY OF ITS OWN (`wording:<id>`) with its language and its moment. The
 * last in a language is how it is said now, and the ones before it are how it was. So nothing is moved
 * when the words change, and two people who change them at once, or one who was away, each leave what
 * they wrote: the later one stands and the other is among the earlier ones.
 *
 * WHERE IT STANDS is never stored (`factPlaces.ts`): its words are looked for, and beside them are the
 * passages the writer linked to it, each a pin on its section (`FactLink`, `pins.ts`).
 *
 * A YES is the record there is for a page (`RangeComment.verdict`, `answers.ts`), kept with the fact.
 * It covers the words it was given for, and so does a question put to somebody about it (`catchUp.ts`).
 *
 * Pure. Fetched with a project of a type that keeps facts (ADR 0129).
 */
import type { CommentAuthor, MaterialRangeAnchor, RangeComment, Section, StudioDocument } from './document'
import { isPin, type Pin } from './pins'
import type { Searched, Text } from './projectPlaces'
import { languageOfWords } from './passageLanguage'
import { captureDurableTextRange } from './textRange'

export type FactLanguage = 'ar' | 'en'
export const FACT_LANGUAGES: readonly FactLanguage[] = ['en', 'ar']

/** One way it was said, from this moment. No words is a language taken off it. */
export interface FactWording {
  language: FactLanguage
  words: string
  at: string
}

export interface Fact {
  id: string
  createdAt: string
  /** What it is called; its words where the writer gave it no name. */
  name?: string
  /** When only it is true, one line to a language. */
  condition?: string
  /** Who said it, or where it came from. */
  source?: string
  /** Absent while it is open. */
  state?: 'settled' | 'overruled'
  /** Who settled or overruled it, the day (`YYYY-MM-DD`) and why. */
  settledBy?: string
  on?: string
  /** The moment it was, by which its words are the ones that were ruled on or later ones. */
  ruledAt?: string
  why?: string
  /** A passage of a material that proves it. */
  proof?: MaterialRangeAnchor
  /** The answers and the questions about it. */
  comments?: RangeComment[]
  [wording: `wording:${string}`]: FactWording
  /** A number that is another thing's, by itself (`factNumbers.ts`): it is no slip for this one. */
  [other: `other:${string}`]: NumberBeside
}
/** Such a number as the page writes it, with what it counts, and when the writer said so. */
export interface NumberBeside {
  words: string
  at: string
}

/** Words of a page the writer says rest on a fact, though they write it another way. */
export interface FactLink extends Pin {
  fact: string
  /** When it was linked, or last found to be right. */
  at: string
}

const isWording = (value: unknown): value is FactWording => {
  const one = value as FactWording | null | undefined
  return typeof one?.words === 'string' && typeof one.at === 'string' && (one.language === 'ar' || one.language === 'en')
}
/** Is a stored value a fact? Nothing is read of a damaged one. */
export const isFact = (value: unknown): value is Fact => {
  const fact = value as Fact | null | undefined
  return typeof fact === 'object' && fact !== null && typeof fact.id === 'string' && fact.id !== '' && typeof fact.createdAt === 'string'
}
/** A fact read from a file, without what in it cannot be read. */
export function readFact(value: unknown): Fact | null {
  if (!isFact(value)) return null
  const { proof, comments, ...fact } = value
  const kept = (Array.isArray(comments) ? comments : []).filter((one) => typeof one?.id === 'string' && typeof one.body === 'string' && typeof one.createdAt === 'string' && typeof one.anchor === 'object' && one.anchor !== null)
  return { ...(fact as Fact), ...(typeof proof?.materialId === 'string' && { proof }), ...(kept.length > 0 && { comments: kept }) }
}
export const factsOf = (project: { facts?: readonly Fact[] } | null | undefined): readonly Fact[] => project?.facts ?? []


/* ---- How it is said ------------------------------------------------------------------------- */

export interface HeldWording extends FactWording {
  id: string
  /** It is how the fact is said now. */
  now: boolean
  /** Until when it was, where another took its place. */
  until?: string
}

/** Every way it was ever said, a language at a time, the last first. */
export function wordingsOf(fact: Fact): HeldWording[] {
  const all = Object.entries(fact).flatMap(([key, value]) => (key.startsWith('wording:') && isWording(value) ? [{ id: key.slice(8), language: value.language, words: value.words, at: value.at }] : []))
  return FACT_LANGUAGES.flatMap((language) =>
    all
      .filter((one) => one.language === language)
      .sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id))
      .map((one, index, list) => ({ ...one, now: index === 0, ...(index > 0 && { until: list[index - 1]!.at }) })),
  )
}
/** How it is said now in a language, or ''. */
export const wordingOf = (fact: Fact, language: FactLanguage): string => wordingsOf(fact).find((one) => one.language === language && one.now)?.words ?? ''
/** The ways it was said before, the last first. The same words said again are not among them. */
export const earlierOf = (fact: Fact): HeldWording[] => {
  const now = new Set(FACT_LANGUAGES.map((language) => wordingOf(fact, language)))
  return wordingsOf(fact).filter((one) => !one.now && one.words !== '' && !now.has(one.words)).sort((a, b) => (b.until ?? '').localeCompare(a.until ?? ''))
}
/** The numbers of other things that were kept beside it, the first said first. */
export const numbersBeside = (fact: Fact): (NumberBeside & { number: string })[] =>
  Object.entries(fact)
    .flatMap(([key, value]) => {
      const one = value as NumberBeside | null | undefined
      return key.startsWith('other:') && typeof one?.words === 'string' && typeof one.at === 'string' ? [{ number: key.slice(6), words: one.words, at: one.at }] : []
    })
    .sort((a, b) => a.at.localeCompare(b.at) || a.number.localeCompare(b.number))
export const keepBeside = (fact: Fact, number: string, words: string, now: string): Fact => ({ ...fact, [`other:${number}`]: { words, at: now } })
export function dropBeside(fact: Fact, number: string): Fact {
  const key = `other:${number}` as const
  if (!(key in fact)) return fact
  const rest = { ...fact }
  delete rest[key]
  return rest
}

/** When it last came to be said as it is. */
export const saidSince = (fact: Fact): string => wordingsOf(fact).reduce((last, { now, at }) => (now && at > last ? at : last), '')

/** Is it said now in other words than those that were settled or overruled? `dayOf` is a moment's day in the project,
 *  for a ruling whose moment nobody kept. A language it was not said in then is another matter. */
export function changedSinceRuled(fact: Fact, dayOf: (at: string) => string): boolean {
  const { state, ruledAt, on } = fact
  if (!state || !(ruledAt ?? on)) return false
  return FACT_LANGUAGES.some((language) => {
    const said = wordingsOf(fact).filter((one) => one.language === language)
    const then = said.find(({ at }) => (ruledAt ? at <= ruledAt : dayOf(at) <= on!))
    return !!then?.words && then.words !== said[0]!.words
  })
}

/** This moment, for somebody who has read it as it is: never before its words, whatever this device's clock says. */
export const readNow = (fact: Fact, now = new Date().toISOString()): string => (saidSince(fact) > now ? saidSince(fact) : now)

/** What it is called: its name, or what it says, in the language it was first said in, so that a second
 *  language changes no name. */
export function nameOfFact(fact: Fact): string {
  const name = fact.name?.trim()
  if (name) return name
  const [first] = wordingsOf(fact).sort((a, b) => a.at.localeCompare(b.at))
  return (first && wordingOf(fact, first.language)) || FACT_LANGUAGES.map((language) => wordingOf(fact, language)).find(Boolean) || ''
}

/** How the facts are said now, when only they are true and why, as Find in project looks in them. They are
 *  found and never replaced there: a fact is changed on its own page. */
export const searchedFacts = (facts: readonly Fact[]): Searched => ({
  id: 'facts',
  texts: facts.flatMap((fact) => {
    const at = (key: string, text: string | undefined): Text[] => (text?.trim() ? [{ kind: 'fact', path: ['facts', { id: fact.id }, key], text, of: nameOfFact(fact), fixed: true }] : [])
    return [...FACT_LANGUAGES.flatMap((language) => at(language, wordingOf(fact, language))), ...at('condition', fact.condition), ...at('why', fact.why)]
  }),
})

export interface FactStamp {
  id: string
  now: string
}

/** The words of a fact as they are kept: one line, with no space at its ends. */
export const factWords = (words: string): string => words.replace(/\s+/gu, ' ').trim()

/** The fact said another way from now on. The same fact where nothing changed. */
export function sayFact(fact: Fact, language: FactLanguage, words: string, stamp: FactStamp): Fact {
  const next = factWords(words)
  if (next === wordingOf(fact, language)) return fact
  // Behind a clock that ran ahead, the change would stand under what it replaces.
  const last = wordingsOf(fact).find((one) => one.language === language)?.at ?? ''
  const at = stamp.now > last ? stamp.now : new Date(Date.parse(last) + 1).toISOString()
  return { ...fact, [`wording:${stamp.id}`]: { language, words: next, at } }
}
/** An earlier way it was said, off the fact: a slip of the hand is nobody's old wording. */
export function forgetWording(fact: Fact, id: string): Fact {
  const key = `wording:${id}` as const
  if (!(key in fact)) return fact
  const rest = { ...fact }
  delete rest[key]
  return rest
}

/** A new fact in these words; `language` is where words with no letters were read. */
export function newFact(words: string, language: FactLanguage, stamp: FactStamp & { wordingId: string }): Fact {
  return sayFact({ id: stamp.id, createdAt: stamp.now }, languageOfWords(words) ?? language, words, { id: stamp.wordingId, now: stamp.now })
}

type FactField = 'name' | 'condition' | 'source' | 'settledBy' | 'on' | 'why'
/** A field of it, taken off where nothing is left. */
export function setFactField(fact: Fact, field: FactField, text: string): Fact {
  if ((fact[field] ?? '') === text) return fact
  const { [field]: _before, ...rest } = fact
  // A day given by hand is that day's ruling, on what is said by its end.
  if (field === 'on') delete rest.ruledAt
  return text.trim() === '' ? (rest as Fact) : { ...(rest as Fact), [field]: text }
}

/** Settled, overruled or open again, by whom and on which day where they were not said yet. What was
 *  asked about it is answered then. */
export function settleFact(fact: Fact, state: Fact['state'] | undefined, stamp: { by?: string; on: string; now: string }): Fact {
  if (fact.state === state) return fact
  const { state: _state, settledBy, on, why, ruledAt: _ruledAt, ...rest } = fact
  if (!state) return rest as Fact
  return {
    ...(rest as Fact),
    state,
    on: stamp.on,
    ruledAt: stamp.now,
    ...(stamp.by?.trim() ? { settledBy: stamp.by.trim() } : settledBy && !fact.state ? { settledBy } : {}),
    // What was said for one ruling is not said for the other.
    ...(why && !fact.state && { why }),
    ...(on && !fact.state && { on }),
    ...(fact.comments && { comments: fact.comments.map((comment) => (isQuestion(comment) && comment.state === 'open' ? { ...comment, state: 'resolved' as const, updatedAt: stamp.now } : comment)) }),
  }
}

/** One fact of a project changed, or the same project. */
export function changeFact<T extends { facts?: Fact[] }>(project: T, id: string, change: (fact: Fact) => Fact): T {
  const facts = project.facts ?? []
  const next = facts.map((fact) => (fact.id === id ? change(fact) : fact))
  return next.some((fact, index) => fact !== facts[index]) ? { ...project, facts: next } : project
}
export const addFact = <T extends { facts?: Fact[] }>(project: T, fact: Fact): T => ({ ...project, facts: [...(project.facts ?? []), fact] })
export function removeFact<T extends { facts?: Fact[] }>(project: T, id: string): T {
  const { facts = [], ...rest } = project
  const left = facts.filter((fact) => fact.id !== id)
  return left.length === facts.length ? project : left.length > 0 ? { ...project, facts: left } : (rest as T)
}

/* ---- The passages linked to it --------------------------------------------------------------- */

const isLink = (value: unknown): value is FactLink => isPin(value) && typeof (value as FactLink).fact === 'string'
/** A section's passages linked to facts whose words are on the page, in reading order. */
export const factLinksOf = (section: Section): FactLink[] =>
  Object.entries(section)
    .flatMap(([key, value]) => (key.startsWith('fact:') && isLink(value) && value.state === 'attached' ? value : []))
    .sort((a, b) => a.start - b.start)

/** These words linked to a fact, or the same page where they are none or are linked to it already. */
export function linkToFact(doc: StudioDocument, at: { sectionId: string; start: number; end: number }, factId: string, stamp: FactStamp): StudioDocument {
  const section = doc.sections.find(({ id }) => id === at.sectionId)
  const pin = section && captureDurableTextRange(section.body, at.start, at.end, stamp.id)
  if (!pin || !section || factLinksOf(section).some((link) => link.fact === factId && link.start < at.end && link.end > at.start)) return doc
  const link: FactLink = { ...pin, fact: factId, at: stamp.now }
  return { ...doc, sections: doc.sections.map((each) => (each === section ? { ...each, [`fact:${stamp.id}`]: link } : each)) }
}
const changeLink = (doc: StudioDocument, id: string, change: (link: FactLink) => FactLink | null): StudioDocument => ({
  ...doc,
  sections: doc.sections.map((section) => {
    const key = `fact:${id}` as const
    const link = section[key]
    if (!isLink(link)) return section
    const next = change(link)
    if (next) return { ...section, [key]: next }
    const rest = { ...section }
    delete rest[key]
    return rest
  }),
})
export const unlinkFact = (doc: StudioDocument, id: string): StudioDocument => changeLink(doc, id, () => null)
/** The linked words were read against the fact as it is now, and are right. */
export const linkIsRight = (doc: StudioDocument, id: string, now: string): StudioDocument => changeLink(doc, id, (link) => ({ ...link, at: now }))

/* ---- What was answered, and what was asked ---------------------------------------------------- */

/**
 * A FACT AS THE ANSWERS AND CATCH UP READ A PAGE: each language it is said in and its condition are its
 * parts, and its comments are the page's. So a yes on a fact is given, kept, brought home from a link
 * and worked out by the same code as a yes on a page (`answers.ts`), and a question about it is one of
 * Catch up's (`catchUp.ts`): it covers the words it was given for, and stands while they do.
 */
export function pageOfFact(fact: Fact): StudioDocument {
  const parts = [...FACT_LANGUAGES.map((id) => ({ id: id as string, body: wordingOf(fact, id) })), { id: 'condition', body: fact.condition?.trim() ?? '' }]
    // By its own name on every page, so that a comment left on a list of facts finds the one it is of.
    .map(({ id, body }) => ({ id: `${fact.id}/${id}`, body }))
  return {
    id: fact.id,
    title: nameOfFact(fact),
    formatId: '',
    status: 'draft',
    createdAt: fact.createdAt,
    updatedAt: fact.createdAt,
    sections: parts.flatMap(({ id, body }) => (body ? [{ id, title: '', body }] : [])),
    ...(fact.comments && { comments: fact.comments }),
  }
}
/** The fact with the comments of its page after a change of it. */
export function withCommentsOf(fact: Fact, { comments }: Pick<StudioDocument, 'comments'>): Fact {
  if (comments === fact.comments) return fact
  const { comments: _before, ...rest } = fact
  return comments && comments.length > 0 ? { ...(rest as Fact), comments } : (rest as Fact)
}

const isQuestion = ({ verdict, for: person, by }: RangeComment): boolean => !verdict && (person !== undefined || by !== undefined)
/** The question put to somebody about it that still waits, or null. */
export const askedOfFact = (fact: Fact): RangeComment | null => fact.comments?.findLast((comment) => isQuestion(comment) && comment.state === 'open') ?? null

/** Who is asked about it and by when; nobody and no day takes the question off. */
export function askAboutFact(fact: Fact, asked: Pick<RangeComment, 'for' | 'by'>, stamp: FactStamp & { author?: CommentAuthor }): Fact {
  const now = askedOfFact(fact)
  const others = (fact.comments ?? []).filter((comment) => comment !== now)
  if (!asked.for && !asked.by) return withCommentsOf(fact, { comments: now ? others : fact.comments })
  const quote = nameOfFact(fact)
  const { for: _for, by: _by, ...kept }: Omit<RangeComment, 'updatedAt'> & { updatedAt?: string } = now ?? {
    id: stamp.id,
    // No words of a page: an email and a list quote the fact's name.
    anchor: { id: `${stamp.id}-anchor`, sectionId: '', start: 0, end: quote.length, quote, prefix: '', suffix: '', state: 'detached' as const },
    body: quote,
    state: 'open' as const,
    createdAt: stamp.now,
    ...(stamp.author && { author: { id: stamp.author.id, name: stamp.author.name } }),
  }
  return { ...fact, comments: [...others, { ...kept, updatedAt: stamp.now, ...(asked.for && { for: asked.for }), ...(asked.by && { by: asked.by }) }] }
}
