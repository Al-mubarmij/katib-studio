/**
 * Shared in-memory fakes for `PagesCore`'s three small interfaces — one home, used
 * by `pagesCore.test.ts`, `pagesRoutes.test.ts`, and `index.test.ts`'s scheduled-
 * purge test, so the fakes' behaviour cannot drift between suites. Not a `.test.ts`
 * file itself: no assertions live here, only fakes.
 */

import type { AnswerRecord, Clock, CommentRecord, NewCommentRecord, NewPageRecord, ObjectStore, PageRecord, PageStore, RandomSource } from '../pagesCore'

export class FakeClock implements Clock {
  ms: number
  constructor(startMs = Date.parse('2026-09-17T00:00:00.000Z')) {
    this.ms = startMs
  }
  nowMs(): number {
    return this.ms
  }
  advanceDays(days: number): void {
    this.ms += days * 86_400_000
  }
}

export class SequentialRandom implements RandomSource {
  private counter = 0
  token(byteLength: number): string {
    this.counter += 1
    return `token-${byteLength}-${this.counter}`
  }
  id(): string {
    this.counter += 1
    return `id-${this.counter}`
  }
}

export class InMemoryObjectStore implements ObjectStore {
  readonly objects = new Map<string, string>()
  readonly times = new Map<string, number>()
  constructor(private readonly clock?: Clock) {}
  async put(key: string, html: string): Promise<void> {
    this.objects.set(key, html)
    this.times.set(key, this.clock?.nowMs() ?? 0)
  }
  async writtenAt(key: string): Promise<number | null> {
    return this.times.get(key) ?? null
  }
  async get(key: string): Promise<string | null> {
    return this.objects.get(key) ?? null
  }
  /** How many requests to delete were made. */
  deletes = 0
  async delete(keys: readonly string[]): Promise<void> {
    this.deletes += 1
    for (const key of keys) for (const held of [this.objects, this.pictures, this.times]) held.delete(key)
  }
  readonly pictures = new Map<string, ArrayBuffer>()
  async putPicture(key: string, bytes: ArrayBuffer): Promise<void> {
    this.pictures.set(key, bytes)
    this.times.set(key, this.clock?.nowMs() ?? 0)
  }
  async getPicture(key: string): Promise<ArrayBuffer | null> {
    return this.pictures.get(key) ?? null
  }
  async listUnder(prefix: string): Promise<{ key: string; size: number; putAt: number }[]> {
    return [...this.pictures].flatMap(([key, bytes]) => (key.startsWith(prefix) ? [{ key, size: bytes.byteLength, putAt: this.times.get(key)! }] : []))
  }
}

export class InMemoryPageStore implements PageStore {
  readonly pages = new Map<string, PageRecord>()
  readonly comments = new Map<string, CommentRecord[]>()
  readonly answers = new Map<string, AnswerRecord[]>()
  readonly creations = new Map<string, number>()

  async insertPage(page: NewPageRecord): Promise<void> {
    this.pages.set(page.id, { ...page, takenBackAt: null, openCount: 0, lastOpenedAt: null })
  }
  async getPageById(id: string): Promise<PageRecord | null> {
    return this.pages.get(id) ?? null
  }
  async getPageByReadHash(readHash: string): Promise<PageRecord | null> {
    for (const page of this.pages.values()) if (page.readHash === readHash) return page
    return null
  }
  async recordOpen(id: string, openedAtMs: number): Promise<void> {
    const page = this.pages.get(id)
    if (page) this.pages.set(id, { ...page, openCount: page.openCount + 1, lastOpenedAt: openedAtMs })
  }
  async markTakenBack(id: string, takenBackAtMs: number): Promise<void> {
    const page = this.pages.get(id)
    if (page) this.pages.set(id, { ...page, takenBackAt: takenBackAtMs })
  }
  async deletePageAndComments(id: string): Promise<void> {
    this.pages.delete(id)
    this.comments.delete(id)
    this.answers.delete(id)
  }
  async insertComment(comment: NewCommentRecord): Promise<void> {
    const list = this.comments.get(comment.pageId) ?? []
    list.push(comment)
    this.comments.set(comment.pageId, list)
  }
  async listComments(pageId: string): Promise<CommentRecord[]> {
    return [...(this.comments.get(pageId) ?? [])]
  }
  async countComments(pageId: string): Promise<number> {
    return (this.comments.get(pageId) ?? []).length
  }
  async insertAnswer(answer: AnswerRecord): Promise<void> {
    const there = this.answers.get(answer.pageId) ?? []
    if (!there.some(({ id }) => id === answer.id)) this.answers.set(answer.pageId, [...there, answer])
  }
  async listAnswers(pageId: string): Promise<AnswerRecord[]> {
    return [...(this.answers.get(pageId) ?? [])]
  }
  async countAnswers(pageId: string): Promise<number> {
    return (this.answers.get(pageId) ?? []).length
  }
  private creationKey(ipHash: string, hour: number): string {
    return `${ipHash}:${hour}`
  }
  async countCreationsThisHour(ipHash: string, hour: number): Promise<number> {
    return this.creations.get(this.creationKey(ipHash, hour)) ?? 0
  }
  async recordCreation(ipHash: string, hour: number): Promise<void> {
    const key = this.creationKey(ipHash, hour)
    this.creations.set(key, (this.creations.get(key) ?? 0) + 1)
  }
  async listPagesPastExpiry(nowMs: number): Promise<PageRecord[]> {
    return [...this.pages.values()].filter((page) => page.expiresAt < nowMs)
  }
  async listPagesEndedBefore(cutoffMs: number): Promise<PageRecord[]> {
    return [...this.pages.values()].filter((page) => (page.takenBackAt ?? page.expiresAt) < cutoffMs)
  }
  async trimCreationsBefore(hour: number): Promise<void> {
    for (const key of this.creations.keys()) {
      const bucketHour = Number(key.split(':')[1])
      if (bucketHour < hour) this.creations.delete(key)
    }
  }
}
