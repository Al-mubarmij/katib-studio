/**
 * A D1-shaped database over Node's built-in SQLite (`node:sqlite`), with every file in
 * `migrations/` applied in order, for the accounts tests. D1 is SQLite; this adapter only
 * translates D1's calling convention (`prepare(sql).bind(...).all()`, `batch`, `exec`)
 * onto `node:sqlite`'s, so Better Auth talks to it through its own D1 dialect, exactly the
 * code path it takes on the real binding, and `D1ProjectStore` runs its real SQL. Like D1
 * it refuses a bound value D1 cannot store (`undefined`, a `Date`, a plain object) instead
 * of quietly converting it, runs a `batch` as one transaction, and enforces foreign keys.
 *
 * Not a `.test.ts` file: no assertions live here. `node:sqlite` is still experimental in
 * Node 22 (see `pagesStore.sqlite.test.ts`), so `loadDatabaseSync()` answers `undefined`
 * where it is missing and the suites that need it skip themselves.
 */

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'

export const MIGRATIONS_DIR = join(import.meta.dirname, '..', '..', 'migrations')

type DatabaseSyncClass = typeof import('node:sqlite').DatabaseSync

export async function loadDatabaseSync(): Promise<DatabaseSyncClass | undefined> {
  try {
    return (await import('node:sqlite')).DatabaseSync
  } catch {
    return undefined
  }
}

export function migrationFiles(): string[] {
  return readdirSync(MIGRATIONS_DIR).filter((name) => name.endsWith('.sql')).sort()
}

/** A fresh in-memory database with every migration applied, in file-name order, as `wrangler d1 migrations apply` does. */
export function migratedSqlite(DatabaseSyncCtor: DatabaseSyncClass): DatabaseSync {
  const db = new DatabaseSyncCtor(':memory:')
  for (const name of migrationFiles()) db.exec(readFileSync(join(MIGRATIONS_DIR, name), 'utf8'))
  return db
}

type SqliteValue = null | number | bigint | string | Uint8Array

function toSqliteValue(value: unknown): SqliteValue {
  if (value === null) return null
  if (typeof value === 'number' || typeof value === 'string') return value
  if (typeof value === 'boolean') return value ? 1 : 0
  if (value instanceof ArrayBuffer) return new Uint8Array(value)
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
  // D1's own refusal, for any other type (undefined, Date, bigint, a plain object).
  throw new Error(`D1_TYPE_ERROR: Type '${typeof value}' not supported for value '${String(value)}'`)
}

interface D1Meta {
  changes: number
  last_row_id: number
  duration: number
  rows_read: number
  rows_written: number
  changed_db: boolean
  size_after: number
}

interface D1ResultShape {
  success: true
  results: Record<string, unknown>[]
  meta: D1Meta
}

class SqlitePreparedStatement {
  constructor(
    private readonly db: DatabaseSync,
    readonly sql: string,
    private readonly values: SqliteValue[] = [],
  ) {}

  bind(...values: unknown[]): SqlitePreparedStatement {
    return new SqlitePreparedStatement(this.db, this.sql, values.map(toSqliteValue))
  }

  execute(): D1ResultShape {
    const totalChanges = () => Number((this.db.prepare('SELECT total_changes() AS c').get() as { c: number }).c)
    const before = totalChanges()
    const rows = this.db.prepare(this.sql).all(...this.values) as Record<string, unknown>[]
    const changes = totalChanges() - before
    const lastRowId = Number((this.db.prepare('SELECT last_insert_rowid() AS id').get() as { id: number }).id)
    return {
      success: true,
      results: rows.map((row) => ({ ...row })),
      meta: {
        changes,
        last_row_id: lastRowId,
        duration: 0,
        rows_read: rows.length,
        rows_written: changes,
        changed_db: changes > 0,
        size_after: 0,
      },
    }
  }

  async all(): Promise<D1ResultShape> {
    return this.execute()
  }

  async run(): Promise<D1ResultShape> {
    return this.execute()
  }

  async first(column?: string): Promise<unknown> {
    const row = this.execute().results[0]
    if (!row) return null
    return column === undefined ? row : (row[column] ?? null)
  }

  async raw(): Promise<unknown[][]> {
    return this.execute().results.map((row) => Object.values(row))
  }
}

/** The D1 binding's calls, over one `node:sqlite` database. */
export function d1OverSqlite(db: DatabaseSync): D1Database {
  const d1 = {
    prepare: (sql: string) => new SqlitePreparedStatement(db, sql),
    async batch(statements: SqlitePreparedStatement[]) {
      db.exec('BEGIN')
      try {
        const results = statements.map((statement) => statement.execute())
        db.exec('COMMIT')
        return results
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
    async exec(sql: string) {
      db.exec(sql)
      return { count: 1, duration: 0 }
    },
  }
  return d1 as unknown as D1Database
}
