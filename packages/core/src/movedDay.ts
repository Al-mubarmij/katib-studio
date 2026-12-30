/**
 * A DAY THAT MOVED (ADR 0259 point 7): the page goes out on another day or at another hour than it did
 * when somebody last looked, and somebody else moved it.
 *
 * WHAT IS KEPT is with the project's server alone, a line for each move as it reached the server: which
 * page, who, from when and to when. Nothing of it is in the project, so nothing of it is in a file, a
 * copy or a version, and two people's moves meet as every fact of a page does: the last to arrive
 * stands, and each is a line of its own.
 *
 * WHAT IS TOLD is worked out here for one person: from the day as they last knew it to the day it has
 * now, however many moves lie between. They knew it when they last opened the page, or when they last
 * moved it themselves. Moved back is nothing.
 *
 * WHOM IT CONCERNS: whoever the page names as making it, and whoever has an open question on it to
 * answer. The rest of the project reads it with what else changed.
 *
 * Pure. Fetched with Catch up; the server reads `whenOf` and `sameWhen`.
 */
import { byDay, saidBack, type PageChanged, type Waiting } from './catchUp'
import type { StudioDocument } from './document'
import { foldedText } from './searchNormalization'
import { dayOf, hourOf, makesOf, type Day } from './posts'

/** When a page goes out. */
export interface When {
  day: Day | null
  hour: string | null
}
export const whenOf = (page: { day?: unknown; hour?: unknown }): When => {
  const post = page as Pick<StudioDocument, 'day' | 'hour'>
  return { day: dayOf(post), hour: hourOf(post) }
}
export const sameWhen = (one: When, other: When): boolean => one.day === other.day && one.hour === other.hour

/** One move, as the server keeps it. */
export interface DayMove {
  /** The order it reached the server in. */
  id: number
  pageId: string
  userId: string
  name: string
  /** By the server's clock, in milliseconds. */
  at: number
  from: When
  to: When
}
/** A page's moves since somebody last knew its day, as one. */
export interface Moved {
  pageId: string
  at: number
  from: When
  to: When
  /** Who moved it, the last first. */
  by: string[]
}

/** The one move a person is told of a page, or null for none. `since` is when they last had it open, and
 *  `moves` are in the order they reached the server. */
export function movedSince(page: StudioDocument, readerId: string, since: number, moves: readonly DayMove[]): Moved | null {
  const all = moves.filter(({ pageId, at }) => pageId === page.id && at > since)
  const theirs = all.slice(all.findLastIndex(({ userId }) => userId === readerId) + 1)
  const first = theirs[0]
  const last = theirs.at(-1)
  const to = whenOf(page)
  // A page that stands elsewhere has been moved again since the server was asked.
  if (!first || !last || !sameWhen(last.to, to) || sameWhen(first.from, to)) return null
  return { pageId: page.id, at: last.at, from: first.from, to, by: [...new Set(theirs.map(({ name }) => name).reverse())] }
}

const wordsIn = (text: string): string[] => foldedText(text).match(/[\p{L}\p{N}]+/gu) ?? []
/** «ونورة» is «نورة» after another name. */
const isWord = (word: string, of: string): boolean => word === of || word === `و${of}`

/** Whether the words that say who makes a page name this person: by their whole name, or by its first
 *  word where nobody else in the project has it. */
export function isNamedIn(makes: string, name: string, everybody: readonly string[]): boolean {
  const [said, whole] = [wordsIn(makes), wordsIn(name)]
  const names = (part: readonly string[]) => part.length > 0 && said.some((_, at) => part.every((word, next) => isWord(said[at + next] ?? '', word)))
  return names(whole) || (names(whole.slice(0, 1)) && everybody.filter((one) => wordsIn(one)[0] === whole[0]).length < 2)
}

/** Whether a page's day is this person's to know at once: they make it, or have a question on it to answer. */
export const concerns = (page: StudioDocument, reader: { id: string; name: string }, everybody: readonly string[]): boolean =>
  isNamedIn(makesOf(page), reader.name, everybody) || (page.comments ?? []).some((comment) => comment.state === 'open' && comment.for?.id === reader.id && !saidBack(page, comment))

/** What moved, told: to whom it concerns as a line of their own, and to the rest with what else changed. */
export function withMoved(
  list: { forYou: Waiting[]; changed: PageChanged[] },
  pages: readonly StudioDocument[],
  reader: { id: string; name: string },
  everybody: readonly string[],
  openedAt: (pageId: string) => number | null,
  moves: readonly DayMove[],
): { forYou: Waiting[]; changed: PageChanged[] } {
  if (moves.length === 0) return list
  const forYou = [...list.forYou]
  const changed = new Map(list.changed.map((one) => [one.pageId, one]))
  for (const page of pages) {
    const since = openedAt(page.id)
    const moved = since === null ? null : movedSince(page, reader.id, since, moves)
    if (!moved) continue
    if (concerns(page, reader, everybody)) forYou.push({ kind: 'moved', key: `moved ${page.id}`, pageId: page.id, at: new Date(moved.at).toISOString(), moved })
    else {
      const other = changed.get(page.id)
      changed.set(page.id, other ? { ...other, at: Math.max(other.at, moved.at), moved } : { pageId: page.id, at: moved.at, wrote: [], comments: [], answers: [], moved })
    }
  }
  return { forYou: forYou.sort(byDay), changed: [...changed.values()].sort((a, b) => b.at - a.at) }
}
