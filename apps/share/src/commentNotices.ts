/**
 * Comment emails (S-9, S-15; ADR 0236 §1 point 10) — who is emailed when a comment or a reply is
 * added in a shared project, and how they are grouped. The records are
 * `reference/patterns/comment-notification-emails.md` (who is emailed, the email, Figma's
 * grouping) and `reference/patterns/notification-settings.md` (the three choices).
 *
 * THE PATH. The project's object (`projectRoom.ts`) sees each comment and reply as it accepts
 * the change that adds it (`commentNoticesFor`, below): a new comment in its author's own name,
 * or a new reply, `reply:<id>` on a comment's record (`@katib/core/sharedProject`'s
 * `commentToRecord`). It keeps a `CommentNotice` for each in its own storage and, after
 * `NOTICE_WAIT_MS`, hands them to `CommentNoticeMailer` (`commentNoticeMailer.ts`), which reads
 * the project's people and their choices from D1, works out who gets what (`recipientsOf`), puts
 * everything for one reader in one email (`emailsFor`), and sends each through S-2's
 * `EmailSender`. The wait is Figma's: "Notifications from comments are grouped and sent every 30
 * minutes." The project's first notice sets the time, and every notice kept before it comes goes
 * with it, whoever wrote it (`projectRoom.ts`, `keepNotice`).
 *
 * WHO IS EMAILED, for each comment or reply, among the people who have access to the project now:
 *  - the person a new question is for (C9-7), as one it mentions;
 *  - a person it mentions;
 *  - for a reply, whoever wrote the comment and everyone who replied to it before;
 *  - for a new comment, everyone in the project who chose "All comments", whatever their role:
 *    Docs' "You'll be notified about all new comments" (S-15; the invention audit's finding 15);
 *  - for a new suggestion (S-17), the owner, as Docs emails the owner, and everyone who chose
 *    "All comments".
 * Never the person who wrote it. "None" gets nothing; "Comments for you", the default, gets only
 * the first two, and the owner their suggestions.
 *
 * Pure: the object imports this file, and nothing here reaches the database or the network
 * (the studio's tests run the object too).
 */

import type { Node as PMNode } from 'prosemirror-model'
import {
  commentAuthorId,
  isReplyProperty,
  type GeneralAccess,
  type RecordOp,
  type RecordProperties,
  type RecordState,
} from '@katib/core/sharedProject'
import { accessNow, readPlace, type Chosen, type Place } from '@katib/core/sharedProject/reach'
import { isDay } from '@katib/core/posts'
import { pageSuggestions } from '@katib/core/sharedProject/suggestions'
import type { CommentEmailReason } from './sharingEmails'
import type { NoticeSetting } from './noticeSettings'

/** How long a comment's email waits: everything in the project for one reader in this time is
 *  one email, Figma's "grouped and sent every 30 minutes". */
export const NOTICE_WAIT_MS = 30 * 60 * 1000

/** One comment, reply or suggestion added, as the project's object keeps it until it is sent. */
export interface CommentNotice {
  kind: 'comment' | 'reply' | 'suggestion'
  /** The comment's own id (`RangeComment.id`): the link names it, and the studio opens on it. */
  commentId: string
  replyId: string | null
  /** The page it is on (C9-12); `null` for a question about a fact, and for a notice kept before. */
  page: string | null
  authorId: string
  authorName: string
  /** The passage the comment is on. */
  quote: string
  /** What was written: the comment's text, or the reply's. */
  text: string
  /** The people it mentions, by account id. */
  mentions: string[]
  /** For a question (C9-7): whom it is for, by account id, and the day it is wanted by. A notice kept
   *  before it has neither. */
  asked: string | null
  by: string | null
  /** For a reply: who wrote the comment and each reply before it, by account id. */
  participants: string[]
  /** For a reply: the comment it answers, shown above the reply as Google's email shows the
   *  thread; `null` for a new comment, and for a notice kept before S-15. */
  thread: { authorName: string; text: string } | null
  at: number
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function readThread(value: unknown): CommentNotice['thread'] {
  if (!isPlainObject(value) || typeof value.authorName !== 'string' || typeof value.text !== 'string') return null
  return { authorName: value.authorName, text: value.text }
}

/** A notice read back from the object's storage, checked whole; `null` for anything else. A
 *  notice kept before S-15 has no `thread`, and reads with none. */
export function readCommentNotice(value: unknown): CommentNotice | null {
  if (!isPlainObject(value)) return null
  const { kind, commentId, replyId, authorId, authorName, quote, text, mentions, participants, at } = value
  if (kind !== 'comment' && kind !== 'reply' && kind !== 'suggestion') return null
  if (typeof commentId !== 'string' || (replyId !== null && typeof replyId !== 'string')) return null
  if (typeof authorId !== 'string' || typeof authorName !== 'string' || typeof quote !== 'string' || typeof text !== 'string') return null
  if (!isStringList(mentions) || !isStringList(participants) || typeof at !== 'number') return null
  const asked = typeof value.asked === 'string' ? value.asked : null
  return { kind, commentId, replyId, page: typeof value.page === 'string' ? value.page : null, authorId, authorName, quote, text, mentions, asked, by: isDay(value.by) ? value.by : null, participants, thread: readThread(value.thread), at }
}

/** The account ids of the people a comment or a reply names in `mentions`. */
function mentionIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const ids: string[] = []
  for (const person of value) {
    if (isPlainObject(person) && typeof person.id === 'string' && !ids.includes(person.id)) ids.push(person.id)
  }
  return ids
}

function quoteOf(properties: RecordProperties): string {
  const anchor = properties.anchor
  return isPlainObject(anchor) && typeof anchor.quote === 'string' ? anchor.quote : ''
}

const pageOf = (properties: RecordProperties): string | null => (typeof properties.documentId === 'string' ? properties.documentId : null)

/** The name a comment carries, `''` for none. */
function authorNameOf(properties: RecordProperties): string {
  const author = properties.author
  return isPlainObject(author) && typeof author.name === 'string' ? author.name : ''
}

/**
 * The comments and replies one accepted change adds, by the person who sent it. `current` is
 * the record as it stood before this change. A comment counts when it is created in its
 * sender's own name: a comment that comes back with a document (an import, a document moved in,
 * Undo) names someone else or nobody, or was there before, and is not new. A reply counts when
 * its property was empty before and it names its sender.
 */
export function commentNoticesFor(
  op: RecordOp,
  current: RecordState | undefined,
  sender: { userId: string; name: string },
  at: number,
): CommentNotice[] {
  if (op.collection !== 'comments' || op.op === 'delete') return []
  const before = current && !current.deleted ? current.properties : undefined
  const notices: CommentNotice[] = []
  if (before === undefined) {
    if (op.op !== 'create' || current?.deleted || commentAuthorId(op.properties) !== sender.userId) return []
    const { id, body, for: person, by } = op.properties
    if (typeof id !== 'string' || typeof body !== 'string') return []
    notices.push({
      kind: 'comment',
      commentId: id,
      replyId: null,
      page: pageOf(op.properties),
      authorId: sender.userId,
      authorName: sender.name,
      quote: quoteOf(op.properties),
      text: body,
      mentions: mentionIds(op.properties.mentions),
      asked: isPlainObject(person) && typeof person.id === 'string' ? person.id : null,
      by: isDay(by) ? by : null,
      participants: [],
      thread: null,
      at,
    })
    return notices
  }
  const commentId = typeof before.id === 'string' ? before.id : null
  if (commentId === null) return []
  for (const [key, value] of Object.entries(op.properties)) {
    if (!isReplyProperty(key) || !isPlainObject(value)) continue
    const earlier = before[key]
    if (earlier !== undefined && earlier !== null) continue
    if (commentAuthorId(value) !== sender.userId || typeof value.body !== 'string') continue
    // Whoever wrote the comment, then whoever replied before, each once.
    const participants: string[] = []
    const add = (id: string | null) => {
      if (id !== null && !participants.includes(id)) participants.push(id)
    }
    add(commentAuthorId(before))
    for (const [otherKey, other] of Object.entries(before)) {
      if (isReplyProperty(otherKey) && isPlainObject(other)) add(commentAuthorId(other))
    }
    notices.push({
      kind: 'reply',
      commentId,
      replyId: typeof value.id === 'string' ? value.id : key.slice('reply:'.length),
      page: pageOf(before),
      authorId: sender.userId,
      authorName: sender.name,
      quote: quoteOf(before),
      text: value.body,
      mentions: mentionIds(value.mentions),
      asked: null,
      by: null,
      participants,
      thread: { authorName: authorNameOf(before), text: typeof before.body === 'string' ? before.body : '' },
      at,
    })
  }
  return notices
}

/**
 * The suggestions one batch of steps adds, by the person who sent it (S-17): Google Docs emails
 * the owner about a person's suggestions (`reference/suggesting-mode-grounding-2026-10-16.md`
 * A.9). A suggestion counts once, when its id first appears in its sender's name; one that grows
 * as they type on is the same suggestion. It keeps what it takes away as its `quote` and what it
 * adds as its `text`; the email says them in its reader's language (`sharingEmails.ts`).
 */
export function suggestionNoticesFor(before: PMNode, after: PMNode, sender: { userId: string; name: string }, at: number, page: string): CommentNotice[] {
  const known = new Set(pageSuggestions(before).map((one) => one.id))
  return pageSuggestions(after)
    .filter((one) => !known.has(one.id) && one.by === sender.userId)
    .map((one) => ({
      kind: 'suggestion' as const,
      commentId: one.id,
      replyId: null,
      page,
      authorId: sender.userId,
      authorName: sender.name,
      quote: one.removed,
      text: one.added,
      mentions: [],
      asked: null,
      by: null,
      participants: [],
      thread: null,
      at,
    }))
}

/** Is what this notice is about there for somebody with this choice of pages? Only the project's object
 *  can say (`ProjectRoomCore.sees`). */
export type SeesNotice = (only: Chosen | null, notice: CommentNotice) => boolean

/** Who may be reached, and what each chose. */
export interface NoticeAudience {
  /** Each member of the project and their place in it. */
  members: ReadonlyMap<string, Place>
  generalAccess: GeneralAccess
  /** The time of sending: a last day may have passed since the comment (C9-12). */
  now: number
  sees: SeesNotice
  settingOf(userId: string): NoticeSetting
}

/**
 * Who gets an email about one comment or reply, and why (see the file head): the strongest
 * reason for each reader, a question before a mention before a reply before a new comment.
 */
export function recipientsOf(notice: CommentNotice, audience: NoticeAudience): Map<string, CommentEmailReason> {
  const out = new Map<string, CommentEmailReason>()
  const hasAccess = (userId: string) => {
    const place = readPlace(audience.members.get(userId) ?? null)
    const access = accessNow({ generalAccess: audience.generalAccess, memberRole: place?.role ?? null, only: place?.only ?? null, until: place?.until ?? null }, audience.now)
    return access !== null && audience.sees(access.only, notice)
  }
  const consider = (userId: string, reason: CommentEmailReason) => {
    if (userId === notice.authorId || out.has(userId) || !hasAccess(userId)) return
    const { choice } = audience.settingOf(userId)
    if (choice === 'none') return
    if (reason === 'comment' && choice !== 'all') return
    out.set(userId, reason)
  }
  if (notice.asked !== null) consider(notice.asked, 'question')
  for (const userId of notice.mentions) consider(userId, 'mention')
  if (notice.kind === 'reply') for (const userId of notice.participants) consider(userId, 'reply')
  if (notice.kind === 'comment') for (const userId of audience.members.keys()) consider(userId, 'comment')
  // A suggestion: the owner, whatever they chose but None, as Docs emails the owner; and everyone
  // who chose all comments.
  if (notice.kind === 'suggestion') {
    for (const [userId, role] of audience.members) {
      if (readPlace(role)?.role === 'owner' || audience.settingOf(userId).choice === 'all') consider(userId, 'suggestion')
    }
  }
  return out
}

/** One email to send: to whom, and what it holds. */
export interface PlannedEmail {
  to: string
  items: { reason: CommentEmailReason; notice: CommentNotice }[]
}

/** Everything one reader gets from these notices, in one email, in the order it was written:
 *  one wait's notices in the project, grouped as Figma groups them, whoever wrote each. */
export function emailsFor(notices: readonly CommentNotice[], audience: NoticeAudience): PlannedEmail[] {
  const planned = new Map<string, PlannedEmail>()
  const ordered = [...notices].sort((a, b) => a.at - b.at)
  for (const notice of ordered) {
    for (const [to, reason] of recipientsOf(notice, audience)) {
      const email = planned.get(to) ?? { to, items: [] }
      email.items.push({ reason, notice })
      planned.set(to, email)
    }
  }
  return [...planned.values()]
}

/** What the project's object hands its notices to (`ProjectRoomDeps.notices`). */
export interface CommentNoticeSender {
  /** Sends the emails these notices make. Throws only when it could not read who gets them,
   *  so the object keeps them and tries again; an email that fails is not tried again, as
   *  sharing's are not (`sharingRoutes.ts`, `sendAll`). */
  send(projectId: string, notices: readonly CommentNotice[], sees: SeesNotice): Promise<void>
}
