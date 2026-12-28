/**
 * The reader's link (L-1) — proves the real migration and the real SQL text
 * (`PAGES_SQL`, `pagesStore.ts`) against an actual SQLite engine, not a hand-rolled
 * in-memory model of what SQL "should" do. D1 and Node's built-in `node:sqlite`
 * are both SQLite; the only difference is the calling convention (D1's
 * `.prepare(sql).bind(...args).run()`, `node:sqlite`'s `.prepare(sql).run(...args)`
 * directly) — everything after that, this file runs the SAME query strings
 * `D1PageStore` sends in production.
 *
 * `node:sqlite` is still an experimental Node API (confirmed first-hand this pass:
 * importing it prints "SQLite is an experimental feature and might change at any
 * time" under Node 22.23.1, with no flag required). If it is ever unavailable in
 * whatever Node runs this suite, the whole file skips itself rather than failing
 * the gate — see the top-level guard below.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PAGES_SQL, rowToAnswerRecord } from './pagesStore'

let DatabaseSync: typeof import('node:sqlite').DatabaseSync | undefined
try {
  ;({ DatabaseSync } = await import('node:sqlite'))
} catch {
  DatabaseSync = undefined
}

function freshDb() {
  if (!DatabaseSync) throw new Error('node:sqlite unavailable — guarded by describe.skipIf below')
  const db = new DatabaseSync(':memory:')
  for (const name of ['0001_pages.sql', '0012_page_answers.sql']) db.exec(readFileSync(join(import.meta.dirname, '..', 'migrations', name), 'utf8'))
  return db
}

describe.skipIf(!DatabaseSync)('PAGES_SQL against a real SQLite engine (node:sqlite)', () => {
  it('runs the migration and inserts, then reads back a page by id and by read hash', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('p1', 'readhash1', 'ownerhash1', 'pages/p1.html', 'my editor', 'en', 'ltr', 1_000, 2_000)

    const byId = db.prepare(PAGES_SQL.getPageById).get('p1') as Record<string, unknown>
    expect(byId.id).toBe('p1')
    expect(byId.read_hash).toBe('readhash1')
    expect(byId.taken_back_at).toBeNull()
    expect(byId.open_count).toBe(0)

    const byReadHash = db.prepare(PAGES_SQL.getPageByReadHash).get('readhash1') as Record<string, unknown>
    expect(byReadHash.id).toBe('p1')
    expect(db.prepare(PAGES_SQL.getPageByReadHash).get('no-such-hash')).toBeUndefined()
  })

  it('records an open, and marks a page taken back', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('p1', 'rh', 'oh', 'key', 'editor', 'en', 'ltr', 1_000, 2_000)

    db.prepare(PAGES_SQL.recordOpen).run(5_000, 'p1')
    let row = db.prepare(PAGES_SQL.getPageById).get('p1') as Record<string, unknown>
    expect(row.open_count).toBe(1)
    expect(row.last_opened_at).toBe(5_000)

    db.prepare(PAGES_SQL.recordOpen).run(6_000, 'p1')
    row = db.prepare(PAGES_SQL.getPageById).get('p1') as Record<string, unknown>
    expect(row.open_count).toBe(2)

    db.prepare(PAGES_SQL.markTakenBack).run(7_000, 'p1')
    row = db.prepare(PAGES_SQL.getPageById).get('p1') as Record<string, unknown>
    expect(row.taken_back_at).toBe(7_000)
  })

  it('inserts, lists, and counts comments for a page — and deletes both together', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('p1', 'rh', 'oh', 'key', 'editor', 'en', 'ltr', 1_000, 2_000)
    db.prepare(PAGES_SQL.insertComment).run('c1', 'p1', 's1', 'Hello', '', ' there', 0, 5, 'Tighten this', 'Sam', 'ltr', 3_000)
    db.prepare(PAGES_SQL.insertComment).run('c2', 'p1', 's1', 'there', 'Hello ', '', 6, 11, 'Cut this', 'Mo', 'ltr', 4_000)

    expect((db.prepare(PAGES_SQL.countComments).get('p1') as { count: number }).count).toBe(2)
    const listed = db.prepare(PAGES_SQL.listComments).all('p1') as Record<string, unknown>[]
    expect(listed.map((row) => row.id)).toEqual(['c1', 'c2']) // ordered by created_at ASC

    db.prepare(PAGES_SQL.deleteCommentsForPage).run('p1')
    db.prepare(PAGES_SQL.deletePage).run('p1')
    expect(db.prepare(PAGES_SQL.getPageById).get('p1')).toBeUndefined()
    expect((db.prepare(PAGES_SQL.countComments).get('p1') as { count: number }).count).toBe(0)
  })

  it('keeps the answers to a page in order, and deletes them with it (ADR 0259 point 3)', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('p1', 'rh', 'oh', 'key', 'Tareq', 'ar', 'rtl', 1_000, 2_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a2', 'p1', '2', 'change', 'أقصر', 'طارق', 'rtl', 4_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a1', 'p1', '1', 'approved', '', 'طارق', 'rtl', 3_000)
    expect((db.prepare(PAGES_SQL.countAnswers).get('p1') as { count: number }).count).toBe(2)
    const rows = db.prepare(PAGES_SQL.listAnswers).all('p1') as unknown as Parameters<typeof rowToAnswerRecord>[0][]
    expect(rows.map(rowToAnswerRecord)).toEqual([
      { id: 'a1', pageId: 'p1', on: '1', said: 'approved', body: '', authorName: 'طارق', authorDir: 'rtl', createdAt: 3_000 },
      { id: 'a2', pageId: 'p1', on: '2', said: 'change', body: 'أقصر', authorName: 'طارق', authorDir: 'rtl', createdAt: 4_000 },
    ])
    db.prepare(PAGES_SQL.deleteAnswersForPage).run('p1')
    db.prepare(PAGES_SQL.deletePage).run('p1')
    expect((db.prepare(PAGES_SQL.countAnswers).get('p1') as { count: number }).count).toBe(0)
  })

  it('takes an answer once, however often it is sent (ADR 0258 point 15)', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('p1', 'rh', 'oh', 'key', 'Lina', 'ar', 'rtl', 1_000, 2_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a1', 'p1', '4.2', 'approved', '', 'Lina', 'ltr', 3_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a1', 'p1', '4.2', 'approved', '', 'Lina', 'ltr', 9_000)
    const rows = db.prepare(PAGES_SQL.listAnswers).all('p1') as unknown as Parameters<typeof rowToAnswerRecord>[0][]
    expect(rows.map(rowToAnswerRecord)).toMatchObject([{ id: 'a1', on: '4.2', createdAt: 3_000 }])
  })

  it('keeps Published and Published taken back in the same table, as it stands since 0012 (ADR 0258 point 14)', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('p1', 'rh', 'oh', 'key', 'Reem', 'ar', 'rtl', 1_000, 2_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a1', 'p1', 'post-1', 'published', '', '', 'rtl', 3_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a2', 'p1', 'post-1', 'not-published', '', '', 'rtl', 4_000)
    db.prepare(PAGES_SQL.insertAnswer).run('a3', 'p1', '1', 'approved', '', 'Lina', 'ltr', 5_000)
    const listed = (db.prepare(PAGES_SQL.listAnswers).all('p1') as unknown as Parameters<typeof rowToAnswerRecord>[0][]).map(rowToAnswerRecord)
    expect(listed.map(({ said, authorName }) => [said, authorName])).toEqual([['published', ''], ['not-published', ''], ['approved', 'Lina']])
  })

  it('counts and increments the rate-limit bucket, first insert then increment', () => {
    const db = freshDb()
    expect(db.prepare(PAGES_SQL.getCreationCount).get('ip1', 100)).toBeUndefined()

    db.prepare(PAGES_SQL.insertCreation).run('ip1', 100)
    expect((db.prepare(PAGES_SQL.getCreationCount).get('ip1', 100) as { count: number }).count).toBe(1)

    db.prepare(PAGES_SQL.incrementCreation).run('ip1', 100)
    expect((db.prepare(PAGES_SQL.getCreationCount).get('ip1', 100) as { count: number }).count).toBe(2)

    // A different hour is its own bucket.
    expect(db.prepare(PAGES_SQL.getCreationCount).get('ip1', 101)).toBeUndefined()
  })

  it('lists pages past expiry, and pages ended before a cutoff (by take-back or expiry)', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertPage).run('expired', 'rh1', 'oh1', 'k1', 'a', 'en', 'ltr', 0, 1_000)
    db.prepare(PAGES_SQL.insertPage).run('active', 'rh2', 'oh2', 'k2', 'b', 'en', 'ltr', 0, 100_000)
    db.prepare(PAGES_SQL.insertPage).run('taken-back', 'rh3', 'oh3', 'k3', 'c', 'en', 'ltr', 0, 100_000)
    db.prepare(PAGES_SQL.markTakenBack).run(2_000, 'taken-back')

    const pastExpiry = db.prepare(PAGES_SQL.listPagesPastExpiry).all(5_000) as Record<string, unknown>[]
    expect(pastExpiry.map((row) => row.id).sort()).toEqual(['expired'])

    const endedBeforeLate = db.prepare(PAGES_SQL.listPagesEndedBefore).all(1_500) as Record<string, unknown>[]
    expect(endedBeforeLate.map((row) => row.id).sort()).toEqual(['expired'])

    const endedBeforeLater = db.prepare(PAGES_SQL.listPagesEndedBefore).all(3_000) as Record<string, unknown>[]
    expect(endedBeforeLater.map((row) => row.id).sort()).toEqual(['expired', 'taken-back'])
  })

  it('trims creation buckets older than a given hour', () => {
    const db = freshDb()
    db.prepare(PAGES_SQL.insertCreation).run('ip1', 10)
    db.prepare(PAGES_SQL.insertCreation).run('ip1', 20)
    db.prepare(PAGES_SQL.trimCreations).run(15)
    expect(db.prepare(PAGES_SQL.getCreationCount).get('ip1', 10)).toBeUndefined()
    expect(db.prepare(PAGES_SQL.getCreationCount).get('ip1', 20)).toBeDefined()
  })
})
