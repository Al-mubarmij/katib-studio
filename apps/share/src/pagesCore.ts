/**
 * The reader's link (L-1) — a page's whole lifecycle, as a plain class with no
 * Cloudflare type anywhere in it. `src/pagesStore.ts` is the only file that knows
 * this runs over D1 and R2; everything here talks to small interfaces instead
 * (`PageStore`, `ObjectStore`, `Clock`, `RandomSource`), the same split
 * `projectRoom.ts` keeps for a shared project's object — so this class is constructed
 * over the real bindings OR fakes in a test with identical behaviour either way.
 *
 * What this file does NOT do: build or rewrite HTML (`pageRewrite.ts`), decide HTTP
 * status codes or headers (`pagesRoutes.ts`), or touch a Cloudflare binding directly
 * (`pagesStore.ts`). It only knows the RULES: who may see what, when a page is gone,
 * and the numbers in `@katib/core/handoffPage`'s `HANDOFF_PAGE_LIMITS`.
 *
 * Two ids never appear in cleartext once stored: the read token (the `/p/<token>`
 * a reader holds) and the owner key (shown to the writer once, at creation). Both
 * are hashed with SHA-256 before they ever reach `PageStore` — `pagesStore.ts`'s
 * D1 rows hold `readHash`/`ownerHash` only, never the secrets themselves.
 */

import { HANDOFF_PAGE_LIMITS, isPressed, type CreatePageRequest, type CreatePageResponse, type NewAnswerRequest, type NewCommentRequest, type PageAnswer, type PageComment, type PageState, type ShownAnswer } from '@katib/core/handoffPage'

// ---------------------------------------------------------------------------
// The small interfaces this class is built from
// ---------------------------------------------------------------------------

export interface PageRecord {
  id: string
  readHash: string
  ownerHash: string
  objectKey: string
  forWhom: string
  lang: string
  dir: 'ltr' | 'rtl'
  createdAt: number
  expiresAt: number
  takenBackAt: number | null
  openCount: number
  lastOpenedAt: number | null
}

export interface CommentRecord {
  id: string
  pageId: string
  sectionId: string
  quote: string
  prefix: string
  suffix: string
  start: number
  end: number
  body: string
  authorName: string
  authorDir: 'ltr' | 'rtl'
  createdAt: number
}

/** An answer to one thing of a page (ADR 0259 point 3). */
export interface AnswerRecord extends Omit<NewAnswerRequest, 'key'> {
  id: string
  pageId: string
  createdAt: number
}

export type NewPageRecord = Omit<PageRecord, 'takenBackAt' | 'openCount' | 'lastOpenedAt'>
export type NewCommentRecord = Omit<CommentRecord, 'id' | 'createdAt'> & { id: string; createdAt: number }

/** The durable record — D1 in production, an in-memory map in a test. */
export interface PageStore {
  insertPage(page: NewPageRecord): Promise<void>
  getPageById(id: string): Promise<PageRecord | null>
  getPageByReadHash(readHash: string): Promise<PageRecord | null>
  recordOpen(id: string, openedAtMs: number): Promise<void>
  markTakenBack(id: string, takenBackAtMs: number): Promise<void>
  /** Deletes the page row and every one of its comments and answers. */
  deletePageAndComments(id: string): Promise<void>
  insertComment(comment: NewCommentRecord): Promise<void>
  listComments(pageId: string): Promise<CommentRecord[]>
  countComments(pageId: string): Promise<number>
  /** Keeps nothing where there is one by this id already. */
  insertAnswer(answer: AnswerRecord): Promise<void>
  listAnswers(pageId: string): Promise<AnswerRecord[]>
  countAnswers(pageId: string): Promise<number>
  countCreationsThisHour(ipHash: string, hour: number): Promise<number>
  recordCreation(ipHash: string, hour: number): Promise<void>
  /** Pages whose `expiresAt` has already passed, as of `nowMs`. */
  listPagesPastExpiry(nowMs: number): Promise<PageRecord[]>
  /** Pages whose end (take-back, or else expiry) fell before `cutoffMs`. */
  listPagesEndedBefore(cutoffMs: number): Promise<PageRecord[]>
  trimCreationsBefore(hour: number): Promise<void>
}

/** The stored HTML — R2 in production, an in-memory map in a test. */
export interface ObjectStore {
  put(key: string, html: string): Promise<void>
  get(key: string): Promise<string | null>
  /** When it was last put, or null where there is none. */
  writtenAt(key: string): Promise<number | null>
  /** All at once, at most a thousand. Deleting a key that is already gone is a no-op, never an error (R2's own contract). */
  delete(keys: readonly string[]): Promise<void>
  /** A page's pictures (ADR 0258 point 4), each an object of its own. */
  putPicture(key: string, bytes: ArrayBuffer): Promise<void>
  getPicture(key: string): Promise<ArrayBuffer | null>
  /** Every object whose key starts so, with its size and when it was put. */
  listUnder(prefix: string): Promise<{ key: string; size: number; putAt: number }[]>
}

export interface Clock {
  nowMs(): number
}

export interface RandomSource {
  /** `byteLength` random bytes, base64url-encoded — for read tokens and owner keys. */
  token(byteLength: number): string
  /** A fresh id for a page or a comment. */
  id(): string
}

async function sha256Hex(of: string | ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', typeof of === 'string' ? new TextEncoder().encode(of) : of)
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Constant-time so a wrong owner key never takes measurably longer to refuse than the right one. */
function hexHashesMatch(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let difference = 0
  for (let i = 0; i < a.length; i += 1) difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
const RATE_LIMIT_CREATIONS_PER_HOUR = 20
/** An Update writes a page of the sender's own again: counted apart, and more often than a new one. */
const RATE_LIMIT_UPDATES_PER_HOUR = 60
const RATE_LIMIT_PICTURES_PER_HOUR = 1_000
/** A picture no page names is deleted by the next Update after this long: before it, another device of the
 *  sender's may be sending it for the page it is about to write. */
const PICTURE_UNNAMED_MS = HOUR_MS
/** How many hourly buckets `trimCreationsBefore` keeps — two days' worth, generously. */
const CREATIONS_KEPT_HOURS = 48

function toIso(ms: number): string {
  return new Date(ms).toISOString()
}

function objectKeyFor(pageId: string): string {
  return `pages/${pageId}.html`
}
const picturesOf = (pageId: string): string => `pages/${pageId}/`

/** JPEG and nothing else: what the studio makes of any picture before it is sent. */
const isJpeg = (bytes: ArrayBuffer): boolean => {
  const [a, b, c] = new Uint8Array(bytes.slice(0, 3))
  return a === 0xff && b === 0xd8 && c === 0xff
}

export type CreatePageOutcome =
  | { ok: true; response: CreatePageResponse }
  | { ok: false; reason: 'rate-limited' }

export type OwnerLookupFailure = { ok: false; reason: 'not-found' | 'unauthorized' }
export type PublicLookupFailure = { ok: false; reason: 'unknown' | 'gone' }

export class PagesCore {
  constructor(
    private readonly store: PageStore,
    private readonly objects: ObjectStore,
    private readonly clock: Clock,
    private readonly random: RandomSource,
  ) {}

  // -- Creating a page -------------------------------------------------------

  async createPage(request: CreatePageRequest, ipHash: string, hostOrigin: string): Promise<CreatePageOutcome> {
    const now = this.clock.nowMs()
    const hour = Math.floor(now / HOUR_MS)
    const countThisHour = await this.store.countCreationsThisHour(ipHash, hour)
    if (countThisHour >= RATE_LIMIT_CREATIONS_PER_HOUR) return { ok: false, reason: 'rate-limited' }
    await this.store.recordCreation(ipHash, hour)

    const id = this.random.id()
    const readToken = this.random.token(16)
    const ownerKey = this.random.token(32)
    const [readHash, ownerHash] = await Promise.all([sha256Hex(readToken), sha256Hex(ownerKey)])
    const objectKey = objectKeyFor(id)
    await this.objects.put(objectKey, request.html)

    const expiresAt = now + request.expiresInDays * DAY_MS
    await this.store.insertPage({
      id, readHash, ownerHash, objectKey,
      forWhom: request.forWhom, lang: request.lang, dir: request.dir,
      createdAt: now, expiresAt,
    })

    const url = `${hostOrigin.replace(/\/+$/, '')}/p/${readToken}`
    return { ok: true, response: { id, url, ownerKey, createdAt: toIso(now), expiresAt: toIso(expiresAt) } }
  }

  // -- The owner's own view ---------------------------------------------------

  private async authorizedPage(id: string, ownerKey: string): Promise<PageRecord | OwnerLookupFailure> {
    const page = await this.store.getPageById(id)
    if (!page) return { ok: false, reason: 'not-found' }
    const providedHash = await sha256Hex(ownerKey)
    if (!hexHashesMatch(providedHash, page.ownerHash)) return { ok: false, reason: 'unauthorized' }
    return page
  }

  async getPageState(id: string, ownerKey: string): Promise<{ ok: true; state: PageState } | OwnerLookupFailure> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    const commentCount = await this.store.countComments(page.id)
    return {
      ok: true,
      state: {
        id: page.id,
        createdAt: toIso(page.createdAt),
        expiresAt: toIso(page.expiresAt),
        takenBackAt: page.takenBackAt === null ? null : toIso(page.takenBackAt),
        openCount: page.openCount,
        lastOpenedAt: page.lastOpenedAt === null ? null : toIso(page.lastOpenedAt),
        commentCount,
      },
    }
  }

  async getCommentsForOwner(id: string, ownerKey: string): Promise<{ ok: true; comments: PageComment[] } | OwnerLookupFailure> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    const records = await this.store.listComments(page.id)
    return { ok: true, comments: records.map(toPageComment) }
  }

  async getAnswersForOwner(id: string, ownerKey: string): Promise<{ ok: true; answers: PageAnswer[] } | OwnerLookupFailure> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    return { ok: true, answers: (await this.store.listAnswers(page.id)).map(toPageAnswer) }
  }

  /**
   * The page as it reads now, at the address it has (ADR 0258 point 14): Update. Its end and what was
   * said on it stay. One that is over is not written again. When it was written is the object's own
   * record (`ObjectStore.writtenAt`), so no row changes.
   */
  async updatePage(id: string, ownerKey: string, html: string, ipHash: string): Promise<{ ok: true; writtenAt: string } | OwnerLookupFailure | { ok: false; reason: 'gone' | 'rate-limited' }> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    const now = this.clock.nowMs()
    if (this.isGone(page, now)) return { ok: false, reason: 'gone' }
    const [from, hour] = [`update:${ipHash}`, Math.floor(now / HOUR_MS)]
    if ((await this.store.countCreationsThisHour(from, hour)) >= RATE_LIMIT_UPDATES_PER_HOUR) return { ok: false, reason: 'rate-limited' }
    await this.store.recordCreation(from, hour)
    await this.objects.put(page.objectKey, html)
    const unnamed = (await this.objects.listUnder(picturesOf(page.id))).filter(({ key, putAt }) => now - putAt > PICTURE_UNNAMED_MS && !html.includes(key.slice(picturesOf(page.id).length)))
    if (unnamed.length > 0) await this.objects.delete(unnamed.map(({ key }) => key))
    return { ok: true, writtenAt: toIso((await this.objects.writtenAt(page.objectKey)) ?? now) }
  }

  /** The names of the pictures the page has, so Update sends only the ones it has not. */
  async getPicturesForOwner(id: string, ownerKey: string): Promise<{ ok: true; pictures: string[] } | OwnerLookupFailure> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    const prefix = picturesOf(page.id)
    return { ok: true, pictures: (await this.objects.listUnder(prefix)).map(({ key }) => key.slice(prefix.length)) }
  }

  /** One picture of a page's, under the name its bytes give it. It is there before the words that show it. */
  async putPicture(id: string, ownerKey: string, name: string, bytes: ArrayBuffer, ipHash: string): Promise<{ ok: true } | OwnerLookupFailure | { ok: false; reason: 'gone' | 'rate-limited' | 'invalid-request' | 'too-large' }> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    const now = this.clock.nowMs()
    if (this.isGone(page, now)) return { ok: false, reason: 'gone' }
    if (bytes.byteLength > HANDOFF_PAGE_LIMITS.pictureBytes) return { ok: false, reason: 'too-large' }
    if (!isJpeg(bytes) || (await sha256Hex(bytes)) !== name) return { ok: false, reason: 'invalid-request' }
    const held = await this.objects.listUnder(picturesOf(page.id))
    const key = picturesOf(page.id) + name
    if (held.some((one) => one.key === key)) return { ok: true }
    if (held.length >= HANDOFF_PAGE_LIMITS.picturesPerPage || held.reduce((sum, { size }) => sum + size, bytes.byteLength) > HANDOFF_PAGE_LIMITS.picturesBytes) return { ok: false, reason: 'too-large' }
    const [from, hour] = [`picture:${ipHash}`, Math.floor(now / HOUR_MS)]
    if ((await this.store.countCreationsThisHour(from, hour)) >= RATE_LIMIT_PICTURES_PER_HOUR) return { ok: false, reason: 'rate-limited' }
    await this.store.recordCreation(from, hour)
    await this.objects.putPicture(key, bytes)
    return { ok: true }
  }

  /** The page and its pictures, in one request: a request for each picture would end the night's purge at the number a Worker may make. */
  private async deleteObjects(page: PageRecord): Promise<void> {
    const pictures = await this.objects.listUnder(picturesOf(page.id))
    await this.objects.delete([page.objectKey, ...pictures.map(({ key }) => key)])
  }

  async takeBack(id: string, ownerKey: string): Promise<{ ok: true } | OwnerLookupFailure> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    await this.store.markTakenBack(page.id, this.clock.nowMs())
    await this.deleteObjects(page) // immediate — the rendered page is gone at once
    return { ok: true }
  }

  async deleteEverything(id: string, ownerKey: string): Promise<{ ok: true } | OwnerLookupFailure> {
    const page = await this.authorizedPage(id, ownerKey)
    if ('reason' in page) return page
    await this.deleteObjects(page)
    await this.store.deletePageAndComments(page.id)
    return { ok: true }
  }

  // -- The reader's own view ---------------------------------------------------

  private isGone(page: PageRecord, now: number): boolean {
    return page.takenBackAt !== null || page.expiresAt <= now
  }

  private async publicPage(readToken: string): Promise<PageRecord | PublicLookupFailure> {
    const readHash = await sha256Hex(readToken)
    const page = await this.store.getPageByReadHash(readHash)
    if (!page) return { ok: false, reason: 'unknown' }
    if (this.isGone(page, this.clock.nowMs())) return { ok: false, reason: 'gone' }
    return page
  }

  /** `again` is a page already open that asks for what changed: nobody opened it. */
  async servePage(readToken: string, again = false): Promise<{ ok: true; page: PageRecord; html: string; writtenAt: number } | PublicLookupFailure> {
    const page = await this.publicPage(readToken)
    if ('reason' in page) return page
    // Asked first: a page written again in between is then newer than it says, and is asked for once more.
    const writtenAt = await this.objects.writtenAt(page.objectKey)
    const html = await this.objects.get(page.objectKey)
    if (html === null || writtenAt === null) return { ok: false, reason: 'gone' } // purged out from under an in-flight request
    if (!again) await this.store.recordOpen(page.id, this.clock.nowMs())
    return { ok: true, page, html, writtenAt }
  }

  async servePicture(readToken: string, name: string): Promise<{ ok: true; bytes: ArrayBuffer } | PublicLookupFailure> {
    const page = await this.publicPage(readToken)
    if ('reason' in page) return page
    const bytes = await this.objects.getPicture(picturesOf(page.id) + name)
    return bytes ? { ok: true, bytes } : { ok: false, reason: 'unknown' }
  }

  async listPublicComments(readToken: string): Promise<{ ok: true; comments: PageComment[] } | PublicLookupFailure> {
    const page = await this.publicPage(readToken)
    if ('reason' in page) return page
    const records = await this.store.listComments(page.id)
    return { ok: true, comments: records.map(toPageComment) }
  }

  async addComment(readToken: string, request: NewCommentRequest): Promise<
    { ok: true; comment: PageComment } | PublicLookupFailure | { ok: false; reason: 'too-many' }
  > {
    const page = await this.publicPage(readToken)
    if ('reason' in page) return page
    const existing = await this.store.countComments(page.id)
    if (existing >= HANDOFF_PAGE_LIMITS.commentsPerPage) return { ok: false, reason: 'too-many' }
    const now = this.clock.nowMs()
    const record: NewCommentRecord = {
      id: this.random.id(),
      pageId: page.id,
      sectionId: request.sectionId,
      quote: request.quote,
      prefix: request.prefix,
      suffix: request.suffix,
      start: request.start,
      end: request.end,
      body: request.body,
      authorName: request.authorName,
      authorDir: request.authorDir,
      createdAt: now,
    }
    await this.store.insertComment(record)
    return { ok: true, comment: toPageComment(record) }
  }

  /** What has been answered and when, never by whom or in what words: one address may reach several people. */
  async listShownAnswers(readToken: string): Promise<{ ok: true; answers: ShownAnswer[]; writtenAt: string | null } | PublicLookupFailure> {
    const page = await this.publicPage(readToken)
    if ('reason' in page) return page
    const [answers, writtenAt] = await Promise.all([this.store.listAnswers(page.id), this.objects.writtenAt(page.objectKey)])
    return { ok: true, answers: answers.map(toShownAnswer), writtenAt: writtenAt === null ? null : toIso(writtenAt) }
  }

  async addAnswer(readToken: string, { key, ...request }: NewAnswerRequest): Promise<
    { ok: true; answer: ShownAnswer } | PublicLookupFailure | { ok: false; reason: 'too-many' }
  > {
    const page = await this.publicPage(readToken)
    if ('reason' in page) return page
    const most = isPressed(request.said) ? HANDOFF_PAGE_LIMITS.pressesPerPage : HANDOFF_PAGE_LIMITS.answersPerPage
    // One that a phone sends again is the one it sent before, and takes no more room.
    const id = key === undefined ? this.random.id() : await sha256Hex(`${page.id} ${key}`)
    const before = key === undefined ? undefined : (await this.store.listAnswers(page.id)).find((answer) => answer.id === id)
    if (before) return { ok: true, answer: toShownAnswer(before) }
    if ((await this.store.countAnswers(page.id)) >= most) return { ok: false, reason: 'too-many' }
    const record: AnswerRecord = { id, pageId: page.id, ...request, createdAt: this.clock.nowMs() }
    await this.store.insertAnswer(record)
    return { ok: true, answer: toShownAnswer(record) }
  }

  // -- The daily purge ---------------------------------------------------------

  async runScheduledPurge(): Promise<void> {
    const now = this.clock.nowMs()
    const expired = await this.store.listPagesPastExpiry(now)
    for (const page of expired) await this.deleteObjects(page)

    const cutoff = now - HANDOFF_PAGE_LIMITS.keepAfterEndDays * DAY_MS
    const ended = await this.store.listPagesEndedBefore(cutoff)
    for (const page of ended) await this.store.deletePageAndComments(page.id)

    const currentHour = Math.floor(now / HOUR_MS)
    await this.store.trimCreationsBefore(currentHour - CREATIONS_KEPT_HOURS)
  }
}

function toPageAnswer({ id, on, said, body, authorName, authorDir, createdAt }: AnswerRecord): PageAnswer {
  return { id, on, said, body, authorName, authorDir, createdAt: toIso(createdAt) }
}

function toShownAnswer({ id, on, said, createdAt }: AnswerRecord): ShownAnswer {
  return { id, on, said, createdAt: toIso(createdAt) }
}

function toPageComment(record: CommentRecord | NewCommentRecord): PageComment {
  return {
    id: record.id,
    sectionId: record.sectionId,
    quote: record.quote,
    prefix: record.prefix,
    suffix: record.suffix,
    start: record.start,
    end: record.end,
    body: record.body,
    authorName: record.authorName,
    authorDir: record.authorDir,
    createdAt: toIso(record.createdAt),
  }
}
