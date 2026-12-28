/**
 * The reader's link (L-1) — the D1- and R2-backed `PageStore`/`ObjectStore` from
 * `pagesCore.ts`, plus the raw SQL both this file and `pagesStore.sqlite.test.ts`
 * run: exporting `PAGES_SQL` as data, once, is what lets the sqlite test prove the
 * SAME query text this Worker sends to D1 against a real SQLite engine
 * (`node:sqlite`), rather than a second, hand-copied set of queries that could
 * drift from what actually ships.
 *
 * D1 and `node:sqlite` differ only in their calling convention (`.bind(...).run()`
 * here; positional params to `.run()`/`.get()`/`.all()` there) — both are SQLite,
 * both take `?` placeholders, so one migration file (`migrations/0001_pages.sql`)
 * and one query set serve both.
 */

import { isPressed } from '@katib/core/handoffPage'
import type { AnswerRecord, PageRecord, CommentRecord, NewPageRecord, NewCommentRecord, PageStore, ObjectStore } from './pagesCore'

export const PAGES_SQL = {
  insertPage: `INSERT INTO pages
    (id, read_hash, owner_hash, object_key, for_whom, lang, dir, created_at, expires_at, taken_back_at, open_count, last_opened_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, NULL)`,
  getPageById: `SELECT * FROM pages WHERE id = ?`,
  getPageByReadHash: `SELECT * FROM pages WHERE read_hash = ?`,
  recordOpen: `UPDATE pages SET open_count = open_count + 1, last_opened_at = ? WHERE id = ?`,
  markTakenBack: `UPDATE pages SET taken_back_at = ? WHERE id = ?`,
  deletePage: `DELETE FROM pages WHERE id = ?`,
  deleteCommentsForPage: `DELETE FROM comments WHERE page_id = ?`,
  deleteAnswersForPage: `DELETE FROM answers WHERE page_id = ?`,
  insertAnswer: `INSERT INTO answers
    (id, page_id, answer_on, said, body, author_name, author_dir, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO NOTHING`,
  listAnswers: `SELECT * FROM answers WHERE page_id = ? ORDER BY created_at ASC`,
  countAnswers: `SELECT COUNT(*) AS count FROM answers WHERE page_id = ?`,
  insertComment: `INSERT INTO comments
    (id, page_id, section_id, quote, prefix, suffix, start_at, end_at, body, author_name, author_dir, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  listComments: `SELECT * FROM comments WHERE page_id = ? ORDER BY created_at ASC`,
  countComments: `SELECT COUNT(*) AS count FROM comments WHERE page_id = ?`,
  getCreationCount: `SELECT count FROM creations WHERE ip_hash = ? AND hour = ?`,
  insertCreation: `INSERT INTO creations (ip_hash, hour, count) VALUES (?, ?, 1)`,
  incrementCreation: `UPDATE creations SET count = count + 1 WHERE ip_hash = ? AND hour = ?`,
  listPagesPastExpiry: `SELECT * FROM pages WHERE expires_at < ?`,
  listPagesEndedBefore: `SELECT * FROM pages WHERE COALESCE(taken_back_at, expires_at) < ?`,
  trimCreations: `DELETE FROM creations WHERE hour < ?`,
} as const

/** A D1 row's own column naming (snake_case) to `PageRecord`'s (camelCase). */
interface PageRow {
  id: string
  read_hash: string
  owner_hash: string
  object_key: string
  for_whom: string
  lang: string
  dir: string
  created_at: number
  expires_at: number
  taken_back_at: number | null
  open_count: number
  last_opened_at: number | null
}

interface CommentRow {
  id: string
  page_id: string
  section_id: string
  quote: string
  prefix: string
  suffix: string
  start_at: number
  end_at: number
  body: string
  author_name: string
  author_dir: string
  created_at: number
}

interface AnswerRow {
  id: string
  page_id: string
  answer_on: string
  said: string
  body: string
  author_name: string
  author_dir: string
  created_at: number
}

export function rowToAnswerRecord(row: AnswerRow): AnswerRecord {
  return {
    id: row.id,
    pageId: row.page_id,
    on: row.answer_on,
    said: row.said === 'approved' || isPressed(row.said) ? row.said : 'change',
    body: row.body,
    authorName: row.author_name,
    authorDir: row.author_dir === 'rtl' ? 'rtl' : 'ltr',
    createdAt: row.created_at,
  }
}

export function rowToPageRecord(row: PageRow): PageRecord {
  return {
    id: row.id,
    readHash: row.read_hash,
    ownerHash: row.owner_hash,
    objectKey: row.object_key,
    forWhom: row.for_whom,
    lang: row.lang,
    dir: row.dir === 'rtl' ? 'rtl' : 'ltr',
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    takenBackAt: row.taken_back_at,
    openCount: row.open_count,
    lastOpenedAt: row.last_opened_at,
  }
}

export function rowToCommentRecord(row: CommentRow): CommentRecord {
  return {
    id: row.id,
    pageId: row.page_id,
    sectionId: row.section_id,
    quote: row.quote,
    prefix: row.prefix,
    suffix: row.suffix,
    start: row.start_at,
    end: row.end_at,
    body: row.body,
    authorName: row.author_name,
    authorDir: row.author_dir === 'rtl' ? 'rtl' : 'ltr',
    createdAt: row.created_at,
  }
}

export class D1PageStore implements PageStore {
  constructor(private readonly db: D1Database) {}

  async insertPage(page: NewPageRecord): Promise<void> {
    await this.db.prepare(PAGES_SQL.insertPage).bind(
      page.id, page.readHash, page.ownerHash, page.objectKey,
      page.forWhom, page.lang, page.dir, page.createdAt, page.expiresAt,
    ).run()
  }

  async getPageById(id: string): Promise<PageRecord | null> {
    const row = await this.db.prepare(PAGES_SQL.getPageById).bind(id).first<PageRow>()
    return row ? rowToPageRecord(row) : null
  }

  async getPageByReadHash(readHash: string): Promise<PageRecord | null> {
    const row = await this.db.prepare(PAGES_SQL.getPageByReadHash).bind(readHash).first<PageRow>()
    return row ? rowToPageRecord(row) : null
  }

  async recordOpen(id: string, openedAtMs: number): Promise<void> {
    await this.db.prepare(PAGES_SQL.recordOpen).bind(openedAtMs, id).run()
  }

  async markTakenBack(id: string, takenBackAtMs: number): Promise<void> {
    await this.db.prepare(PAGES_SQL.markTakenBack).bind(takenBackAtMs, id).run()
  }

  async deletePageAndComments(id: string): Promise<void> {
    await this.db.batch([
      this.db.prepare(PAGES_SQL.deleteCommentsForPage).bind(id),
      this.db.prepare(PAGES_SQL.deleteAnswersForPage).bind(id),
      this.db.prepare(PAGES_SQL.deletePage).bind(id),
    ])
  }

  async insertComment(comment: NewCommentRecord): Promise<void> {
    await this.db.prepare(PAGES_SQL.insertComment).bind(
      comment.id, comment.pageId, comment.sectionId, comment.quote, comment.prefix, comment.suffix,
      comment.start, comment.end, comment.body, comment.authorName, comment.authorDir, comment.createdAt,
    ).run()
  }

  async listComments(pageId: string): Promise<CommentRecord[]> {
    const { results } = await this.db.prepare(PAGES_SQL.listComments).bind(pageId).all<CommentRow>()
    return results.map(rowToCommentRecord)
  }

  async countComments(pageId: string): Promise<number> {
    const row = await this.db.prepare(PAGES_SQL.countComments).bind(pageId).first<{ count: number }>()
    return row?.count ?? 0
  }

  async insertAnswer(answer: AnswerRecord): Promise<void> {
    await this.db.prepare(PAGES_SQL.insertAnswer).bind(
      answer.id, answer.pageId, answer.on, answer.said, answer.body, answer.authorName, answer.authorDir, answer.createdAt,
    ).run()
  }

  async listAnswers(pageId: string): Promise<AnswerRecord[]> {
    const { results } = await this.db.prepare(PAGES_SQL.listAnswers).bind(pageId).all<AnswerRow>()
    return results.map(rowToAnswerRecord)
  }

  async countAnswers(pageId: string): Promise<number> {
    const row = await this.db.prepare(PAGES_SQL.countAnswers).bind(pageId).first<{ count: number }>()
    return row?.count ?? 0
  }

  async countCreationsThisHour(ipHash: string, hour: number): Promise<number> {
    const row = await this.db.prepare(PAGES_SQL.getCreationCount).bind(ipHash, hour).first<{ count: number }>()
    return row?.count ?? 0
  }

  async recordCreation(ipHash: string, hour: number): Promise<void> {
    const existing = await this.db.prepare(PAGES_SQL.getCreationCount).bind(ipHash, hour).first<{ count: number }>()
    if (existing) await this.db.prepare(PAGES_SQL.incrementCreation).bind(ipHash, hour).run()
    else await this.db.prepare(PAGES_SQL.insertCreation).bind(ipHash, hour).run()
  }

  async listPagesPastExpiry(nowMs: number): Promise<PageRecord[]> {
    const { results } = await this.db.prepare(PAGES_SQL.listPagesPastExpiry).bind(nowMs).all<PageRow>()
    return results.map(rowToPageRecord)
  }

  async listPagesEndedBefore(cutoffMs: number): Promise<PageRecord[]> {
    const { results } = await this.db.prepare(PAGES_SQL.listPagesEndedBefore).bind(cutoffMs).all<PageRow>()
    return results.map(rowToPageRecord)
  }

  async trimCreationsBefore(hour: number): Promise<void> {
    await this.db.prepare(PAGES_SQL.trimCreations).bind(hour).run()
  }
}

export class R2ObjectStore implements ObjectStore {
  constructor(private readonly bucket: R2Bucket) {}

  async put(key: string, html: string): Promise<void> {
    await this.bucket.put(key, html, { httpMetadata: { contentType: 'text/html; charset=utf-8' } })
  }

  async get(key: string): Promise<string | null> {
    const object = await this.bucket.get(key)
    return object ? object.text() : null
  }

  async writtenAt(key: string): Promise<number | null> {
    return (await this.bucket.head(key))?.uploaded.getTime() ?? null
  }

  async delete(keys: readonly string[]): Promise<void> {
    await this.bucket.delete([...keys])
  }

  async putPicture(key: string, bytes: ArrayBuffer): Promise<void> {
    await this.bucket.put(key, bytes, { httpMetadata: { contentType: 'image/jpeg' } })
  }

  async getPicture(key: string): Promise<ArrayBuffer | null> {
    return (await this.bucket.get(key))?.arrayBuffer() ?? null
  }

  /** One list holds a thousand, and a page has at most `picturesPerPage`. */
  async listUnder(prefix: string): Promise<{ key: string; size: number; putAt: number }[]> {
    return (await this.bucket.list({ prefix })).objects.map(({ key, size, uploaded }) => ({ key, size, putAt: uploaded.getTime() }))
  }
}
