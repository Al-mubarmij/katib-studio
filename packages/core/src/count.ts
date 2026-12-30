/**
 * Katib core: A COUNT (ADR 0261): one question, asked of a pile of examples, one at a time.
 *
 * The question is the document's title, and the writer's sentence is its one section, so both are
 * writing like any other. What is kept beside them is two lists. A PILE has a name, and the day its
 * counting started. An EXAMPLE has its words, who it is from, its address, and one answer.
 *
 * TWO PEOPLE, ONE PILE. An answer is one value of one record, so two people who answer two examples
 * both keep theirs, a lost connection included; where both answered the same one, the answer that
 * reaches the server last stands, and it is the one everybody sees.
 *
 * Until counting starts, an example can be left out: a line of the web page the list was copied from,
 * or one the writer took out. It is `aside` and stands where it stood, so it can go back; `startPile`
 * lets go of all of them. How long an answer took is not kept.
 *
 * COUNTED AGAIN. A pile may follow another: the same list a month later, asked the same question. From
 * the moment its counting starts the one it follows is CLOSED: its answers, its joined repeats and its
 * name are read and never changed. That is worked out from `follows` and `day` each time and kept nowhere,
 * so a Start taken back opens the older one again. An answer somebody gave while their device was away and
 * had not heard of it was given to an open count: it arrives, and stands.
 *
 * Fetched with a count, never at the start (ADR 0129). Pure.
 */
import type { StudioDocument } from './document'

/** Yes, no, or not one to be counted at all. */
export type Answer = 'yes' | 'no' | 'out'

export interface Pile {
  id: string
  /** What the writer calls it: "Flats to rent". Empty until they say. */
  name: string
  /** The day its counting started, `2026-12-27`. Absent while the list is still being put right. */
  day?: string
  /** The pile it is a second count of. */
  follows?: string
}

export interface Counted {
  id: string
  /** The pile it is in, by its id. Its place in the list is its place in the pile. */
  pile: string
  text: string
  /** Who it is from, and when, as the list had it: "Khalid, 2 days ago". */
  from?: string
  /** Where it is, `http` or `https` and nothing else. */
  address?: string
  answer?: Answer
  /** Left out of the pile before counting started. */
  aside?: true
  /** The example it is the same thing as. */
  sameAs?: string
  /** The examples it was looked at beside and is not the same as, so the two are not asked about again. */
  apart?: readonly string[]
}

/** How much one count holds (ADR 0261): so many examples in a pile, so many different lists, and so many
 *  piles in all where a list is counted again, which is a year of months. */
export const PILE_LIMIT = 300
export const LISTS_LIMIT = 3
export const PILES_LIMIT = 12
/** What its examples may come to, in bytes as they are sent. A version of a count put back is one change
 *  with every example in it, and the server keeps a change in one row of 1.9 MB (`MAX_ROW_BYTES`,
 *  `apps/share/src/projectRoomStore.ts`); the rest of that is for what goes with them. Twelve piles of a
 *  hundred fit, with addresses as long as Google's for a search in Arabic. Of three hundred, eleven fit
 *  with no address, nine with an ordinary one and four with those (`apps/share/src/fullCount.test.ts`). */
export const COUNT_BYTES = 1_850_000
/** What each example has round it on its way, and is given later: its collection, its document and its
 *  place in the list, its answer, and the one it repeats. */
const ON_ITS_WAY = 300

const ANSWERS: readonly unknown[] = ['yes', 'no', 'out'] satisfies Answer[]
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const words = (value: unknown): value is string => typeof value === 'string' && value !== ''

/** An address somebody can be sent to, or nothing: a pile is other people's text. */
export function safeAddress(value: unknown): string | undefined {
  return typeof value === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(value) ? value : undefined
}

export function pilesOf(doc: { piles?: unknown }): Pile[] {
  if (!Array.isArray(doc.piles)) return []
  return doc.piles.flatMap((raw): Pile[] => {
    if (!isRecord(raw) || !words(raw.id)) return []
    return [{ id: raw.id, name: typeof raw.name === 'string' ? raw.name : '', ...(words(raw.day) && { day: raw.day }), ...(words(raw.follows) && raw.follows !== raw.id && { follows: raw.follows }) }]
  })
}

export function countedOf(doc: { counted?: unknown }): Counted[] {
  if (!Array.isArray(doc.counted)) return []
  return doc.counted.flatMap((raw): Counted[] => {
    if (!isRecord(raw) || !words(raw.id) || !words(raw.pile) || !words(raw.text)) return []
    const address = safeAddress(raw.address)
    return [
      {
        id: raw.id,
        pile: raw.pile,
        text: raw.text,
        ...(words(raw.from) && { from: raw.from }),
        ...(address && { address }),
        ...(ANSWERS.includes(raw.answer) && { answer: raw.answer as Answer }),
        ...(raw.aside === true && { aside: true as const }),
        ...(words(raw.sameAs) && { sameAs: raw.sameAs }),
        ...(Array.isArray(raw.apart) && raw.apart.some(words) && { apart: raw.apart.filter(words) }),
      },
    ]
  })
}

/** The examples of one pile, in its order. */
export const examplesIn = ({ counted }: { counted?: unknown }, pileId: string): Counted[] =>
  Array.isArray(counted) ? countedOf({ counted: counted.filter((one: unknown) => isRecord(one) && one.pile === pileId) }) : []

/** The piles that have been counted again, and are closed. */
export const closedPiles = (piles: readonly Pile[]): ReadonlySet<string> => new Set(piles.flatMap(({ day, follows }) => (day && follows ? [follows] : [])))
const isClosed = (doc: StudioDocument, pile: string | undefined) => pile !== undefined && closedPiles(pilesOf(doc)).has(pile)

/** The piles as they are read: each list with every time it was counted, the newest first and one still
 *  to start before it, and the different lists in the order they came. */
export function listsOf(piles: readonly Pile[]): Pile[][] {
  const held = new Map(piles.map((pile) => [pile.id, pile]))
  const lists = new Map<string, Pile[]>()
  for (const pile of piles) {
    let first = pile
    // A damaged file can have two that follow each other.
    for (const seen = new Set([pile.id]); ; ) {
      const before = first.follows === undefined ? undefined : held.get(first.follows)
      if (!before || seen.has(before.id)) break
      seen.add(before.id)
      first = before
    }
    lists.set(first.id, [pile, ...(lists.get(first.id) ?? [])])
  }
  const when = ({ day }: Pile) => day ?? '~'
  return [...lists.values()].map((list) => list.sort((a, b) => (when(a) < when(b) ? 1 : when(a) > when(b) ? -1 : 0)))
}

/** What a pile comes to so far: how many are Yes, how many were asked, and how many are still to ask. */
export function tallyOf(examples: readonly Counted[]): { yes: number; of: number; left: number } {
  const said = (answer: Answer) => examples.filter((one) => one.answer === answer).length
  const yes = said('yes')
  return { yes, of: yes + said('no'), left: examples.filter(({ answer }) => answer === undefined).length }
}

/**
 * The examples answered Yes as they are read at the end: each once, in the pile's order, with every one
 * the writer said is the same thing. Two people can join the same two each their own way round, so what is
 * joined is a group and the first of it in the pile stands for it; one whose answer is Yes no longer has
 * left its group.
 */
export function yesOnce(examples: readonly Counted[]): { one: Counted; with: Counted[] }[] {
  const yes = examples.filter(({ answer }) => answer === 'yes')
  const place = new Map(yes.map(({ id }, at) => [id, at]))
  const first = yes.map((_, at) => at)
  const head = (at: number): number => (first[at] === at ? at : head(first[at]!))
  yes.forEach(({ sameAs }, at) => {
    const to = sameAs === undefined ? undefined : place.get(sameAs)
    if (to === undefined) return
    const [a, b] = [head(at), head(to)].sort((x, y) => x - y)
    first[b!] = a!
  })
  return yes.flatMap((one, at) => (first[at] === at ? [{ one, with: yes.filter((_, other) => other !== at && head(other) === at) }] : []))
}

/** The next example to ask: the first with no answer after this one, else the first with none. */
export function nextToAsk(examples: readonly Counted[], after: string | null): string | null {
  const at = examples.findIndex(({ id }) => id === after)
  const open = (one: Counted) => one.answer === undefined
  return (examples.slice(at + 1).find(open) ?? examples.find(open))?.id ?? null
}

/* ---- the acts ---------------------------------------------------------------------------- */

const changed = (doc: StudioDocument, ids: ReadonlySet<string>, change: (one: Counted) => Counted): StudioDocument =>
  ids.size === 0 ? doc : { ...doc, counted: (doc.counted ?? []).map((one) => (ids.has(one.id) ? change(one) : one)) }

/** An example answered, or with its answer taken back. */
export function answerExample(doc: StudioDocument, id: string, answer: Answer | undefined): StudioDocument {
  const one = doc.counted?.find((held) => held.id === id)
  if (!one || one.answer === answer || isClosed(doc, one.pile)) return doc
  return changed(doc, new Set([id]), ({ answer: _, ...rest }) => (answer === undefined ? rest : { ...rest, answer }))
}

/** Lines left out of a pile that is not being counted yet, or put back in it. */
export function setAside(doc: StudioDocument, ids: ReadonlySet<string>, aside: boolean): StudioDocument {
  return changed(doc, ids, ({ aside: _, ...rest }) => (aside ? { ...rest, aside } : rest))
}

const pileOf = (doc: StudioDocument, id: string | undefined) => doc.counted?.find((one) => one.id === id)?.pile

/** Two examples looked at side by side: the later is the same thing as the first, or it is another. */
export function joinRepeat(doc: StudioDocument, id: string, first: string, same: boolean): StudioDocument {
  if (isClosed(doc, pileOf(doc, id))) return doc
  return changed(doc, new Set([id]), (one) => (same ? { ...one, sameAs: first } : { ...one, apart: [...new Set([...(one.apart ?? []), first])] }))
}

/** The joining taken back, for every one of a group. */
export function partRepeats(doc: StudioDocument, ids: ReadonlySet<string>): StudioDocument {
  if (isClosed(doc, pileOf(doc, [...ids][0]))) return doc
  return changed(doc, ids, ({ sameAs: _, ...rest }) => rest)
}

export function namePile(doc: StudioDocument, id: string, name: string): StudioDocument {
  if (isClosed(doc, id)) return doc
  return { ...doc, piles: pilesOf(doc).map((pile) => (pile.id === id ? { ...pile, name } : pile)) }
}

/**
 * What stands after an Undo in a project other people are in, which takes back one person's step among
 * everybody's (`ownChange.ts`): the closed piles as they were before it, theirs or not. An Undo of the
 * Start that closed one opens it, and then there is nothing to keep.
 */
export function keepClosed(was: StudioDocument, now: StudioDocument): StudioDocument {
  const closed = closedPiles(pilesOf(now))
  if (closed.size === 0) return now
  const kept = <T extends { id: string }>(before: readonly T[] = [], after: readonly T[] = [], is: (one: T) => boolean): readonly T[] => {
    const [old, next] = [before.filter(is), after.filter(is)]
    if (old.length === next.length && old.every((one, at) => one === next[at])) return after
    const [left, had] = [new Map(after.map((one) => [one.id, one])), new Set(before.map(({ id }) => id))]
    return [...before.flatMap((one) => (is(one) ? [one] : (left.get(one.id) ?? []))), ...after.filter((one) => !had.has(one.id) && !is(one))]
  }
  const piles = kept(was.piles, now.piles, ({ id }) => closed.has(id))
  const counted = kept(was.counted, now.counted, ({ pile }) => closed.has(pile))
  return piles === now.piles && counted === now.counted ? now : { ...now, piles: [...piles], counted: [...counted] }
}

/** Counting starts, on every list there is: the day is said, and the lines left out are let go, with a
 *  list that has nothing else. */
export function startPiles(doc: StudioDocument, day: string): StudioDocument {
  const lists = new Set(pilesOf(doc).flatMap((pile) => (pile.day ? [] : pile.id)))
  const counted = countedOf(doc).filter((one) => !lists.has(one.pile) || !one.aside)
  return {
    ...doc,
    piles: pilesOf(doc).flatMap((pile) => (!lists.has(pile.id) ? pile : counted.some((one) => one.pile === pile.id) ? { ...pile, day } : [])),
    counted,
  }
}

/** One line of a list as it was brought in (`broughtList.ts`). */
export type BroughtLine = Pick<Counted, 'text' | 'from' | 'address' | 'aside'>

const bytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length + ON_ITS_WAY

/**
 * A list brought in, to a pile that is not being counted yet, or to a new one, which may be another
 * pile counted again (`follows`). The pile takes the first `PILE_LIMIT` lines it has room for, while the
 * count itself has room (`COUNT_BYTES`); the lines that are left out are kept to the same number.
 */
export function addToPile(doc: StudioDocument, pile: { id: string; name?: string; follows?: string }, lines: readonly BroughtLine[], mintId: () => string): StudioDocument {
  const piles = pilesOf(doc)
  const held = piles.find(({ id }) => id === pile.id)
  const room = { in: PILE_LIMIT, aside: PILE_LIMIT }
  for (const one of examplesIn(doc, pile.id)) room[one.aside ? 'aside' : 'in'] -= 1
  let left = COUNT_BYTES - (doc.counted ?? []).reduce((sum, one) => sum + bytes(one), 0)
  const added = lines.flatMap((line): Counted[] => {
    const side = line.aside ? 'aside' : 'in'
    if (room[side] <= 0) return []
    const one = { id: mintId(), pile: pile.id, ...line }
    left -= bytes(one)
    if (left < 0) return []
    room[side] -= 1
    return [one]
  })
  if (added.length === 0) return doc
  return {
    ...doc,
    piles: held ? piles.map((one) => (one === held && one.name === '' && pile.name ? { ...one, name: pile.name } : one)) : [...piles, { id: pile.id, name: pile.name ?? '', ...(pile.follows && { follows: pile.follows }) }],
    counted: [...countedOf(doc), ...added],
  }
}
