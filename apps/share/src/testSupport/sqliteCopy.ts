/**
 * A whole SQLite database copied into a fresh one (G-4), for the restore tests: what
 * `wrangler d1 export` and `wrangler d1 execute --file` do to D1 in the runbook, and what a
 * Durable Object's point-in-time recovery gives its next session, which plain `vitest` cannot run
 * ("The PITR API is not supported in local development"). Every table's definition, its rows and
 * its indexes, and `sqlite_sequence`, so an AUTOINCREMENT goes on counting where it was.
 *
 * Not a `.test.ts` file: no assertions live here.
 */

import type { DatabaseSync } from 'node:sqlite'

type DatabaseSyncClass = typeof import('node:sqlite').DatabaseSync

/** What a database holds at one moment: each table's and index's definition, and every row. */
export interface SqliteImage {
  tables: { name: string; sql: string; rows: Record<string, unknown>[] }[]
  indexes: string[]
  sequences: { name: string; seq: number }[]
}

export function imageOf(db: DatabaseSync): SqliteImage {
  const tables = (db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid").all() as { name: string; sql: string }[])
    .map(({ name, sql }) => ({ name, sql, rows: db.prepare(`SELECT * FROM "${name}"`).all() as Record<string, unknown>[] }))
  const indexes = (db.prepare("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL ORDER BY rowid").all() as { sql: string }[]).map((row) => row.sql)
  const hasSequence = db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'sqlite_sequence'").all().length > 0
  const sequences = hasSequence ? (db.prepare('SELECT name, seq FROM sqlite_sequence').all() as { name: string; seq: number }[]) : []
  return { tables, indexes, sequences }
}

/** A fresh in-memory database holding exactly what `image` holds. */
export function databaseFrom(DatabaseSyncCtor: DatabaseSyncClass, image: SqliteImage): DatabaseSync {
  const db = new DatabaseSyncCtor(':memory:')
  db.exec('PRAGMA foreign_keys = OFF')
  for (const table of image.tables) {
    db.exec(table.sql)
    for (const row of table.rows) {
      const columns = Object.keys(row)
      const statement = db.prepare(`INSERT INTO "${table.name}" (${columns.map((column) => `"${column}"`).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
      statement.run(...(columns.map((column) => row[column]) as (string | number | null)[]))
    }
  }
  for (const sql of image.indexes) db.exec(sql)
  // The inserts above filled `sqlite_sequence` with each table's largest id; the image's own
  // counts replace them, which can be larger when the last rows were deleted.
  if (image.sequences.length > 0) db.exec('DELETE FROM sqlite_sequence')
  for (const { name, seq } of image.sequences) db.prepare('INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)').run(name, seq)
  db.exec('PRAGMA foreign_keys = ON')
  return db
}
