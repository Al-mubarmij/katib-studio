/**
 * ASK, AND CATCH UP (ADR 0259 point 7): what waits for one person in a project, what that person
 * waits for, and what the others changed since that person last looked.
 *
 * WHAT IS KEPT. A question is a comment that says whom it is for, or by which day (`RangeComment.for`,
 * `.by`, `.holds`). The list itself is worked out here each time from the comments, the answers and the
 * suggestions, and kept nowhere, so what is done leaves it by itself and no two people's lists have to
 * be made to agree.
 *
 * WHOSE TURN IT IS is worked out too. A question waits for the person it is for until that person
 * replies on it, or answers the page it stands on; then it waits for whoever asked, who resolves it or
 * replies, and a reply hands it back (Procore's ball in court). Somebody who is not in the project
 * cannot reply on it, so theirs waits until it is resolved.
 *
 * Fetched on demand (ADR 0129). Pure.
 */
import type { AskedPerson, RangeComment, StudioDocument } from './document'
import type { Moved } from './movedDay'
import { isDay, type Day } from './posts'
import type { PageSuggestion } from './sharedProject/suggestions'

/** Whom it is for, by when, and what cannot be finished without it. Null takes one away. */
export interface QuestionChange {
  for?: AskedPerson | null
  by?: Day | null
  holds?: readonly string[]
}

export const isQuestion = (comment: Pick<RangeComment, 'for' | 'by'>): boolean => Boolean(comment.for || comment.by)

/** Only the parts of these that are whole: a name with something in it, a day there is, pages once each. */
export function questionFields(asked: { for?: unknown; by?: unknown; holds?: unknown }): Pick<RangeComment, 'for' | 'by' | 'holds'> {
  const out: Pick<RangeComment, 'for' | 'by' | 'holds'> = {}
  const { for: person, by, holds } = asked
  if (typeof person === 'object' && person !== null) {
    const { id, name } = person as Partial<AskedPerson>
    if (typeof name === 'string' && name.trim() !== '') out.for = { ...(typeof id === 'string' && id !== '' ? { id } : {}), name: name.trim() }
  }
  if (isDay(by)) out.by = by
  if (Array.isArray(holds)) {
    const pages = [...new Set(holds.filter((id): id is string => typeof id === 'string' && id !== ''))]
    if (pages.length > 0) out.holds = pages
  }
  return out
}

/** A comment asked of somebody else, by another day, or holding other pages. The same page when
 *  nothing changes. */
export function withQuestion(doc: StudioDocument, commentId: string, change: QuestionChange): StudioDocument {
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    if (comment.id !== commentId) return comment
    const { for: _for, by: _by, holds: _holds, ...rest } = comment
    const next = { ...rest, ...questionFields({ for: comment.for, by: comment.by, holds: comment.holds, ...change }) }
    if (JSON.stringify([next.for, next.by, next.holds]) === JSON.stringify([comment.for, comment.by, comment.holds])) return comment
    changed = true
    return next
  })
  return changed ? { ...doc, comments } : doc
}

/** A page as Catch up reads it: its words waiting to be accepted are not in the document. */
export interface PageRead {
  page: StudioDocument
  suggestions: readonly PageSuggestion[]
}

/** Who reads the list. */
export interface Reader {
  /** Their account, or null in a project of the writer's own, where all of it is theirs. */
  id: string | null
  /** They may change the pages, so a suggestion or a request for a change waits for them. */
  edits: boolean
}

/** What somebody said last on a question, or did. */
export interface Said {
  name: string
  text: string
  at: string
  /** An answer to the page: approved, or a change asked for. */
  verdict?: 'approved' | 'change'
}

interface Place {
  /** The one it is, for the list's own use. */
  key: string
  pageId: string
  at: string
}
export type Waiting =
  | (Place & { kind: 'question'; comment: RangeComment; /** What came back, once it has. */ said: Said | null })
  | (Place & { kind: 'mention'; comment: RangeComment; name: string; text: string })
  | (Place & { kind: 'change'; comment: RangeComment })
  | (Place & { kind: 'suggestion'; suggestion: PageSuggestion })
  /** The page goes out on another day (`movedDay.ts`). */
  | (Place & { kind: 'moved'; moved: Moved })

export type Question = Extract<Waiting, { kind: 'question' }>

/** The person a question is for has said something since whoever asked did: what it was, else null. */
export function saidBack(page: StudioDocument, comment: RangeComment): Said | null {
  const asked = comment.for?.id
  if (asked === undefined || asked === comment.author?.id) return null
  let back: Said | null = null
  let last = ''
  for (const { author, body, createdAt } of comment.replies ?? []) {
    if (author?.id === asked && (!back || createdAt > back.at)) back = { name: author.name, text: body, at: createdAt }
    if (author?.id !== undefined && author.id === comment.author?.id && createdAt > last) last = createdAt
  }
  // An answer to the page, or to the part the question stands on, is one to the question.
  for (const { verdict, author, body, createdAt } of page.comments ?? []) {
    if (!verdict || author?.id !== asked || createdAt <= comment.createdAt || (back && createdAt <= back.at)) continue
    if (verdict.whole || verdict.covers.some(({ id }) => id === comment.anchor.sectionId)) back = { name: author.name, text: body, at: createdAt, verdict: verdict.said }
  }
  return back && back.at > last ? back : null
}

/** An answer of the same person's since, to all the request was about. */
const answeredSince = (page: StudioDocument, asked: RangeComment): boolean =>
  (page.comments ?? []).some(
    ({ verdict, author, createdAt }) =>
      verdict && author?.id === asked.author?.id && createdAt > asked.createdAt && (verdict.whole || asked.verdict!.covers.every(({ id }) => verdict.covers.some((one) => one.id === id))),
  )

/** What waits for this person, and what this person waits for. `members` are the accounts in the
 *  project, or null where they are not known: a question somebody left behind is then for whoever
 *  may change the page. */
export function catchUp(pages: readonly PageRead[], reader: Reader, members: ReadonlySet<string> | null = null): { forYou: Waiting[]; fromOthers: Question[] } {
  const forYou: Waiting[] = []
  const fromOthers: Question[] = []
  const isMine = (person: { id?: string } | undefined) => (reader.id === null ? person === undefined : person?.id === reader.id)
  for (const { page, suggestions } of pages) {
    for (const comment of page.comments ?? []) {
      if (comment.state !== 'open') continue
      const place = { key: comment.id, pageId: page.id, at: comment.createdAt }
      const { author } = comment
      if (isQuestion(comment)) {
        const left = author !== undefined && members !== null && !members.has(author.id)
        // In a project of the writer's own there is nobody else to have asked.
        const asker = isMine(author) || (reader.edits && (reader.id === null || author === undefined || left))
        const said = saidBack(page, comment)
        const line: Question = { ...place, kind: 'question', comment, said }
        const forMe = reader.id !== null && comment.for?.id === reader.id && !said
        if (forMe || (asker && (said || !comment.for))) forYou.push(line)
        else if (asker) fromOthers.push(line)
        if (forMe || asker) continue
      }
      if (comment.verdict) {
        if (comment.verdict.said === 'change' && reader.edits && !(reader.id !== null && isMine(author)) && !answeredSince(page, comment)) forYou.push({ ...place, kind: 'change', comment })
        continue
      }
      if (reader.id === null) continue
      const calls = [comment, ...(comment.replies ?? [])].filter((one) => one.author?.id !== reader.id && one.mentions?.some(({ id }) => id === reader.id))
      const call = calls.at(-1)
      if (call && !comment.replies?.some((reply) => reply.author?.id === reader.id && reply.createdAt > call.createdAt))
        forYou.push({ ...place, at: call.createdAt, kind: 'mention', comment, name: call.author?.name ?? '', text: call.body })
    }
    if (reader.edits)
      for (const suggestion of suggestions) if (suggestion.by !== reader.id) forYou.push({ key: suggestion.id, pageId: page.id, at: suggestion.at, kind: 'suggestion', suggestion })
  }
  return { forYou: forYou.sort(byDay), fromOthers: fromOthers.sort(byDay) }
}

/** What has a day first, the earliest of them on top; then the newest. */
export function byDay(a: Waiting, b: Waiting): number {
  const [one, other] = [a, b].map((line) => (line.kind === 'question' ? line.comment.by : undefined))
  if (one !== other) return one === undefined ? 1 : other === undefined ? -1 : one.localeCompare(other)
  return b.at.localeCompare(a.at) || a.key.localeCompare(b.key)
}

/** The questions still open on one page, the earliest day first: what a hand-off names. */
export const openQuestions = (page: StudioDocument): RangeComment[] =>
  (page.comments ?? [])
    .filter((comment) => comment.state === 'open' && isQuestion(comment))
    .sort((a, b) => (a.by ?? '9').localeCompare(b.by ?? '9') || a.createdAt.localeCompare(b.createdAt))

/** How many days from one to the other. */
export const daysBetween = (from: Day, to: Day): number => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

/** What somebody else did on a page since one person last opened it. */
export interface PageChanged {
  pageId: string
  /** The last of it, in milliseconds. */
  at: number
  /** Who wrote on it, by name, the last first. */
  wrote: string[]
  comments: { name: string; count: number }[]
  answers: { name: string; said: 'approved' | 'change' }[]
  /** It goes out on another day, for somebody it does not concern (`movedDay.ts`). */
  moved?: Moved
}

/**
 * The pages somebody else changed since this person last opened each. `openedAt` answers when that
 * was, in milliseconds, or null for a page to leave out; `wrote` is what the server knows of who
 * typed in what, and the comments and the answers are read from the pages.
 */
export function changedSince(
  pages: readonly StudioDocument[],
  readerId: string,
  openedAt: (pageId: string) => number | null,
  wrote: readonly { pageId: string; userId: string; name: string; at: number }[],
): PageChanged[] {
  return pages
    .flatMap((page): PageChanged[] => {
      const since = openedAt(page.id)
      if (since === null) return []
      let last = 0
      const is = (author: { id: string } | undefined, time: number): boolean => {
        if (!author || author.id === readerId || !(time > since)) return false
        last = Math.max(last, time)
        return true
      }
      const writers = wrote.filter(({ pageId, userId, at }) => pageId === page.id && is({ id: userId }, at)).sort((a, b) => b.at - a.at)
      const comments = new Map<string, number>()
      const answers = new Map<string, 'approved' | 'change'>()
      for (const comment of page.comments ?? []) {
        if (is(comment.author, Date.parse(comment.createdAt))) {
          const { name } = comment.author!
          if (comment.verdict) answers.set(name, comment.verdict.said)
          else comments.set(name, (comments.get(name) ?? 0) + 1)
        }
        // The note of a yes is the yes.
        if (!comment.verdict || comment.verdict.said === 'change')
          for (const reply of comment.replies ?? []) if (is(reply.author, Date.parse(reply.createdAt))) comments.set(reply.author!.name, (comments.get(reply.author!.name) ?? 0) + 1)
      }
      if (last === 0) return []
      return [
        {
          pageId: page.id,
          at: last,
          wrote: [...new Set(writers.map(({ name }) => name))],
          comments: [...comments].map(([name, count]) => ({ name, count })),
          answers: [...answers].map(([name, said]) => ({ name, said })),
        },
      ]
    })
    .sort((a, b) => b.at - a.at)
}
