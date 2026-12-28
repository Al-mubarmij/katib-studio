/**
 * Katib core — the reader's link (L-1): a writer sends a second person a plain page
 * that renders their hand-off, and that person leaves comments on exact words. This
 * module is the whole wire contract between a browser (the writer's studio, and the
 * reader's page) and the relay that stores and serves the bytes — it holds no
 * network code and no storage of its own, only:
 *
 *  1. LIMITS — every number this feature is built to, in one place.
 *  2. TYPES + STRICT PARSERS — every shape that crosses the wire, and a parser that
 *     fails closed (`null`) on anything that is not exactly that shape.
 *  3. `captureCommentAnchor` — turns a plain `(start, end)` selection in a section's
 *     text into the same `{ quote, prefix, suffix }` shape the studio's own comments
 *     use, so `reanchorDurableTextRange` (`textRange.ts`) can re-attach an incoming
 *     comment to the writer's live document without knowing it came from outside.
 *
 * SELF-CONTAINMENT: this file imports nothing else from `packages/core` except
 * `captureDurableTextRange` and `TEXT_RANGE_CONTEXT` from `./textRange` — checked
 * first-hand to import nothing itself (no other module in this package), so pulling
 * it in here never drags in the rest of core. That is why this module is exported
 * ONLY as the subpath `@katib/core/handoffPage`: a Cloudflare Worker (`apps/share`)
 * depends on it directly and on nothing more of core.
 *
 * VOCABULARY: `apps/studio/src/app/vocabulary.test.ts` parses every string literal in
 * `packages/core/src` and already reserves "message" for the Campaign's own Format
 * (ADR 0158); "note", "reader", "link" and "session" each already carry a load-bearing
 * meaning elsewhere in the studio's chrome (ADR 0235's stated limits) even though no
 * guard row exists for them yet. No string literal in this file uses any of those five
 * words — the word for what a second person leaves on the page is **comment** (ADR
 * 0019 already calls these comments), the stored bytes are a **page**, and the two
 * parties never need a name here at all.
 */

import { captureDurableTextRange, TEXT_RANGE_CONTEXT } from './textRange'

// ---------------------------------------------------------------------------
// 1. Limits
// ---------------------------------------------------------------------------

/** The whole feature's shape, in one place, so no number is repeated or guessed. */
export const HANDOFF_PAGE_LIMITS = {
  /** A stored page's ceiling, in bytes of UTF-8 HTML. */
  htmlBytes: 1_000_000,
  /** One picture a page is sent with (ADR 0258 point 4), all of one page's, and how many. They are kept
   *  beside the page and not in it, so its words open at once and `htmlBytes` stays what it is. A month of 28 posts with 48 photographs
   *  is 2 MB for a client and 57 MB for whoever posts, at their own size. */
  pictureBytes: 5_000_000,
  picturesBytes: 60_000_000,
  picturesPerPage: 300,
  /** A comment's body, in user-perceived characters (graphemes). */
  commentChars: 2_000,
  /** How many comments one page ever holds at once. */
  commentsPerPage: 200,
  /** How many answers one page ever holds at once. */
  answersPerPage: 500,
  /** How many times Published can be pressed, or taken back, on one page: a row with no words in it. */
  pressesPerPage: 1_000,
  /** What an answer's own key may be, which a phone gives it (`NewAnswerRequest`). */
  answerKeyChars: [16, 64],
  /** What an answer is on, as the page marks it. */
  answerOnChars: 80,
  /** "Who it is for" — user-perceived characters. */
  labelChars: 80,
  /** A comment's typed name — user-perceived characters. */
  nameChars: 80,
  /** The only lifetimes a writer may choose, in days. */
  expiryDays: [7, 14, 30, 90],
  /** Pre-ticked when a writer has not chosen. */
  defaultExpiryDays: 14,
  /** How long a page's row and comments survive past its end (expiry or take-back). */
  keepAfterEndDays: 30,
} as const

const EXPIRY_DAYS_SET = new Set<number>(HANDOFF_PAGE_LIMITS.expiryDays)

// ---------------------------------------------------------------------------
// 2. Small, local helpers — deliberately not imported from elsewhere in core
//    (see the file header), so this module's contract stands on its own.
// ---------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** True only when `record`'s own keys are exactly `keys` — no more, no fewer. */
function hasExactlyKeys(record: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(record)
  return actual.length === keys.length && keys.every((key) => actual.includes(key))
}

/** A valid ISO timestamp must parse and round-trip through `Date` without throwing.
 *  The same rule `document.ts`'s `isValidIsoTimestamp` keeps — restated here rather
 *  than imported, because `document.ts` is the rest of core this file must not pull in. */
function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0) return false
  const match = value.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/)
  if (!match) return false
  const time = Date.parse(value)
  if (!Number.isFinite(time)) return false
  const canonicalInput = `${match[1]}.${(match[2] ?? '').padEnd(3, '0')}Z`
  return new Date(time).toISOString() === canonicalInput
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function graphemeLength(text: string): number {
  let count = 0
  for (const _char of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) count += 1
  return count
}

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length
}

function isValidUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value === '') return false
  try {
    // eslint-disable-next-line no-new
    new URL(value)
    return true
  } catch {
    return false
  }
}

const TEXT_DIRECTIONS = new Set(['ltr', 'rtl'])
function isTextDirection(value: unknown): value is 'ltr' | 'rtl' {
  return typeof value === 'string' && TEXT_DIRECTIONS.has(value)
}

// ---------------------------------------------------------------------------
// 3. Creating a page
// ---------------------------------------------------------------------------

export interface CreatePageRequest {
  /** The writer's rendered hand-off page, whole. */
  html: string
  /** Who the writer is sending it to — shown back to the writer only. */
  forWhom: string
  /** One of `HANDOFF_PAGE_LIMITS.expiryDays`. */
  expiresInDays: number
  /** A BCP-47-shaped language tag for the page's own `lang`. */
  lang: string
  dir: 'ltr' | 'rtl'
}

export function parseCreatePageRequest(value: unknown): CreatePageRequest | null {
  if (!isPlainObject(value)) return null
  if (!hasExactlyKeys(value, ['html', 'forWhom', 'expiresInDays', 'lang', 'dir'])) return null
  if (typeof value.html !== 'string' || value.html.trim() === '') return null
  if (utf8ByteLength(value.html) > HANDOFF_PAGE_LIMITS.htmlBytes) return null
  if (!isNonEmptyString(value.forWhom) || graphemeLength(value.forWhom) > HANDOFF_PAGE_LIMITS.labelChars) return null
  if (typeof value.expiresInDays !== 'number' || !EXPIRY_DAYS_SET.has(value.expiresInDays)) return null
  if (!isNonEmptyString(value.lang) || value.lang.length > 35) return null
  if (!isTextDirection(value.dir)) return null
  return {
    html: value.html,
    forWhom: value.forWhom,
    expiresInDays: value.expiresInDays,
    lang: value.lang,
    dir: value.dir,
  }
}

export interface CreatePageResponse {
  id: string
  url: string
  /** Shown to the writer exactly once, at creation — the relay stores only its hash. */
  ownerKey: string
  createdAt: string
  expiresAt: string
}

export function parseCreatePageResponse(value: unknown): CreatePageResponse | null {
  if (!isPlainObject(value)) return null
  if (!hasExactlyKeys(value, ['id', 'url', 'ownerKey', 'createdAt', 'expiresAt'])) return null
  if (!isNonEmptyString(value.id)) return null
  if (!isValidUrl(value.url)) return null
  if (!isNonEmptyString(value.ownerKey)) return null
  if (!isValidIsoTimestamp(value.createdAt) || !isValidIsoTimestamp(value.expiresAt)) return null
  return {
    id: value.id,
    url: value.url,
    ownerKey: value.ownerKey,
    createdAt: value.createdAt,
    expiresAt: value.expiresAt,
  }
}

/** A picture's name on its page: the SHA-256 of its bytes, so one that is there already is never sent again. */
export const isPictureName = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)

/** What a page holds of pictures, by name. */
export function parsePagePictures(value: unknown): string[] | null {
  return isPlainObject(value) && Array.isArray(value.pictures) && value.pictures.every(isPictureName) ? value.pictures : null
}

/** What Update sends: the same page as it reads now, to the address it has. */
export interface UpdatePageRequest {
  html: string
}

export function parseUpdatePageRequest(value: unknown): UpdatePageRequest | null {
  if (!isPlainObject(value) || !hasExactlyKeys(value, ['html'])) return null
  if (typeof value.html !== 'string' || value.html.trim() === '' || utf8ByteLength(value.html) > HANDOFF_PAGE_LIMITS.htmlBytes) return null
  return { html: value.html }
}

/** When the server kept it, by the server's clock. */
export interface UpdatePageResponse {
  writtenAt: string
}

export function parseUpdatePageResponse(value: unknown): UpdatePageResponse | null {
  if (!isPlainObject(value) || !isValidIsoTimestamp(value.writtenAt)) return null
  return { writtenAt: value.writtenAt }
}

// ---------------------------------------------------------------------------
// 4. A page's state, for its writer
// ---------------------------------------------------------------------------

export interface PageState {
  id: string
  createdAt: string
  expiresAt: string
  /** `null` while the writer has not taken the page back. */
  takenBackAt: string | null
  openCount: number
  /** `null` if nobody has opened it yet. */
  lastOpenedAt: string | null
  commentCount: number
}

export function parsePageState(value: unknown): PageState | null {
  if (!isPlainObject(value)) return null
  if (
    !hasExactlyKeys(value, [
      'id', 'createdAt', 'expiresAt', 'takenBackAt', 'openCount', 'lastOpenedAt', 'commentCount',
    ])
  ) return null
  if (!isNonEmptyString(value.id)) return null
  if (!isValidIsoTimestamp(value.createdAt) || !isValidIsoTimestamp(value.expiresAt)) return null
  if (value.takenBackAt !== null && !isValidIsoTimestamp(value.takenBackAt)) return null
  if (typeof value.openCount !== 'number' || !Number.isInteger(value.openCount) || value.openCount < 0) return null
  if (value.lastOpenedAt !== null && !isValidIsoTimestamp(value.lastOpenedAt)) return null
  if (typeof value.commentCount !== 'number' || !Number.isInteger(value.commentCount) || value.commentCount < 0) return null
  return {
    id: value.id,
    createdAt: value.createdAt,
    expiresAt: value.expiresAt,
    takenBackAt: value.takenBackAt as string | null,
    openCount: value.openCount,
    lastOpenedAt: value.lastOpenedAt as string | null,
    commentCount: value.commentCount,
  }
}

// ---------------------------------------------------------------------------
// 5. Comments — the anchor shape mirrors `textRange.ts`'s `DurableTextRange`
//    exactly (minus `id`/`state`, which the relay never needs to reason about),
//    so the studio's own `reanchorDurableTextRange` re-attaches one unchanged.
// ---------------------------------------------------------------------------

export interface PageComment {
  id: string
  sectionId: string
  quote: string
  prefix: string
  suffix: string
  start: number
  end: number
  body: string
  authorName: string
  authorDir: 'ltr' | 'rtl'
  createdAt: string
}

/** The context the parser checks below share with `captureCommentAnchor`'s own output. */
function isValidAnchorShape(value: Record<string, unknown>): boolean {
  if (!isNonEmptyString(value.sectionId)) return false
  if (typeof value.quote !== 'string' || value.quote === '') return false
  if (typeof value.prefix !== 'string' || graphemeLength(value.prefix) > TEXT_RANGE_CONTEXT) return false
  if (typeof value.suffix !== 'string' || graphemeLength(value.suffix) > TEXT_RANGE_CONTEXT) return false
  if (typeof value.start !== 'number' || !Number.isInteger(value.start) || value.start < 0) return false
  if (typeof value.end !== 'number' || !Number.isInteger(value.end) || value.end <= value.start) return false
  if (value.end - value.start !== value.quote.length) return false
  return true
}

export function parsePageComment(value: unknown): PageComment | null {
  if (!isPlainObject(value)) return null
  if (
    !hasExactlyKeys(value, [
      'id', 'sectionId', 'quote', 'prefix', 'suffix', 'start', 'end', 'body', 'authorName', 'authorDir', 'createdAt',
    ])
  ) return null
  if (!isNonEmptyString(value.id)) return null
  if (!isValidAnchorShape(value)) return null
  if (!isNonEmptyString(value.body) || graphemeLength(value.body as string) > HANDOFF_PAGE_LIMITS.commentChars) return null
  if (!isNonEmptyString(value.authorName) || graphemeLength(value.authorName as string) > HANDOFF_PAGE_LIMITS.nameChars) return null
  if (!isTextDirection(value.authorDir)) return null
  if (!isValidIsoTimestamp(value.createdAt)) return null
  return {
    id: value.id as string,
    sectionId: value.sectionId as string,
    quote: value.quote as string,
    prefix: value.prefix as string,
    suffix: value.suffix as string,
    start: value.start as number,
    end: value.end as number,
    body: value.body as string,
    authorName: value.authorName as string,
    authorDir: value.authorDir as 'ltr' | 'rtl',
    createdAt: value.createdAt as string,
  }
}

/** What a browser posts to leave a comment — `PageComment` minus what the relay mints. */
export type NewCommentRequest = Omit<PageComment, 'id' | 'createdAt'>

export function parseNewCommentRequest(value: unknown): NewCommentRequest | null {
  if (!isPlainObject(value)) return null
  if (
    !hasExactlyKeys(value, [
      'sectionId', 'quote', 'prefix', 'suffix', 'start', 'end', 'body', 'authorName', 'authorDir',
    ])
  ) return null
  if (!isValidAnchorShape(value)) return null
  if (!isNonEmptyString(value.body) || graphemeLength(value.body as string) > HANDOFF_PAGE_LIMITS.commentChars) return null
  if (!isNonEmptyString(value.authorName) || graphemeLength(value.authorName as string) > HANDOFF_PAGE_LIMITS.nameChars) return null
  if (!isTextDirection(value.authorDir)) return null
  return {
    sectionId: value.sectionId as string,
    quote: value.quote as string,
    prefix: value.prefix as string,
    suffix: value.suffix as string,
    start: value.start as number,
    end: value.end as number,
    body: value.body as string,
    authorName: value.authorName as string,
    authorDir: value.authorDir as 'ltr' | 'rtl',
  }
}

// ---------------------------------------------------------------------------
// 6. Answers (ADR 0259 point 3): Approve, or Request a change, on one thing of the page. A page
//    that takes answers marks each thing with `data-answer`, and an answer says which by it; a
//    page made before this has no marks, so it shows no buttons.
//
//    Published, and Published taken back, are said the same way (ADR 0258 point 14), on one post of a
//    sheet to post from. They have no words and no name: who has the link is who posts.
// ---------------------------------------------------------------------------

export const PRESSED = ['published', 'not-published'] as const
export type Pressed = (typeof PRESSED)[number]
export const isPressed = (said: string): said is Pressed => (PRESSED as readonly string[]).includes(said)

export interface PageAnswer {
  id: string
  /** Which thing of the page: its `data-answer`. */
  on: string
  said: 'approved' | 'change' | Pressed
  /** What to change; what they added to a yes, or nothing. */
  body: string
  authorName: string
  authorDir: 'ltr' | 'rtl'
  createdAt: string
}

/** What a browser posts to answer: `PageAnswer` minus what the relay mints. `key` is the phone's own for
 *  it: sent again after a connection that dropped, it is the same answer and is kept once. */
export type NewAnswerRequest = Omit<PageAnswer, 'id' | 'createdAt'> & { key?: string }

/** What the page itself is told: that a thing was answered, and when, never by whom or in what words. */
export type ShownAnswer = Pick<PageAnswer, 'id' | 'on' | 'said' | 'createdAt'>

const ANSWER_KEYS = ['on', 'said', 'body', 'authorName', 'authorDir'] as const

const ANSWER_KEY = /^[\w-]+$/
function isAnswerKey(value: unknown): value is string {
  const [least, most] = HANDOFF_PAGE_LIMITS.answerKeyChars
  return typeof value === 'string' && value.length >= least && value.length <= most && ANSWER_KEY.test(value)
}

export function parseNewAnswerRequest(value: unknown): NewAnswerRequest | null {
  if (!isPlainObject(value)) return null
  const { key, ...given } = value
  if (key !== undefined && !isAnswerKey(key)) return null
  const answer = parseAnswer(given)
  return answer && key !== undefined ? { ...answer, key } : answer
}

function parseAnswer(value: Record<string, unknown>): Omit<PageAnswer, 'id' | 'createdAt'> | null {
  if (!hasExactlyKeys(value, ANSWER_KEYS)) return null
  if (!isNonEmptyString(value.on) || value.on.length > HANDOFF_PAGE_LIMITS.answerOnChars) return null
  if (typeof value.said === 'string' && isPressed(value.said))
    return value.body === '' && value.authorName === '' && isTextDirection(value.authorDir) ? { on: value.on, said: value.said, body: '', authorName: '', authorDir: value.authorDir } : null
  if (value.said !== 'approved' && value.said !== 'change') return null
  if (typeof value.body !== 'string' || graphemeLength(value.body) > HANDOFF_PAGE_LIMITS.commentChars) return null
  if (value.said === 'change' && value.body.trim() === '') return null
  if (!isNonEmptyString(value.authorName) || graphemeLength(value.authorName) > HANDOFF_PAGE_LIMITS.nameChars) return null
  if (!isTextDirection(value.authorDir)) return null
  return { on: value.on, said: value.said, body: value.body, authorName: value.authorName, authorDir: value.authorDir }
}

export function parsePageAnswer(value: unknown): PageAnswer | null {
  if (!isPlainObject(value)) return null
  const { id, createdAt, ...rest } = value
  const request = parseAnswer(rest)
  return request && isNonEmptyString(id) && isValidIsoTimestamp(createdAt) ? { id, ...request, createdAt } : null
}

// ---------------------------------------------------------------------------
// 7. Capturing a comment's anchor from a selection
// ---------------------------------------------------------------------------

export interface CommentAnchor {
  quote: string
  prefix: string
  suffix: string
  start: number
  end: number
}

/**
 * The id `captureDurableTextRange` requires but this feature never keeps: a page's
 * comment has no durable identity of its own the way a writer's in-app comment does
 * (`RangeAnchor.id`, `document.ts`) — it is re-derived fresh from `quote`/`prefix`/
 * `suffix` every time it is pulled back into the studio (L-3). Any fixed string works.
 */
const ANCHOR_SCRATCH_ID = 'handoff-comment-anchor'

/**
 * `(sectionText, start, end)` to `{ quote, prefix, suffix, start, end }`, using the
 * EXACT SAME grapheme-safe boundaries and context width (`TEXT_RANGE_CONTEXT`) the
 * studio's own comments use (`captureDurableTextRange`, `textRange.ts`) — so
 * `reanchorDurableTextRange` can re-attach an incoming comment to the writer's live
 * document with no special case for where the comment came from. `null` for an
 * invalid range (out of bounds, empty, or a boundary that splits a grapheme).
 */
export function captureCommentAnchor(sectionText: string, start: number, end: number): CommentAnchor | null {
  const captured = captureDurableTextRange(sectionText, start, end, ANCHOR_SCRATCH_ID)
  if (!captured) return null
  return {
    quote: captured.quote,
    prefix: captured.prefix,
    suffix: captured.suffix,
    start: captured.start,
    end: captured.end,
  }
}
