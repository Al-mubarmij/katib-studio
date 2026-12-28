/**
 * The copy of what R2 holds (G-4; ADR 0240 §3). D1 has Time Travel and each project's object has
 * its own point-in-time recovery, 30 days each; R2 has neither ("GetBucketVersioning" is among
 * R2's "Unimplemented bucket-level operations", developers.cloudflare.com/r2/api/s3/api/, read
 * 2026-09-25). So every history snapshot and every material's file is written to a second bucket
 * as well, `katib-project-history-copy` and `katib-material-files-copy`, made in another of R2's
 * locations than the first (the runbook, `reference/runbook-restore-2026-10-16.md`).
 *
 * - **Writing** goes to both. The first bucket's write must land; the copy's failure is one line
 *   in Workers Logs and never fails the write, since the copy is a copy.
 * - **Reading** asks the first bucket. A key it does not hold, or a first bucket that cannot be
 *   reached, is read from the copy; a key found there is written back to the first bucket, and
 *   the line `history-from-copy` or `files-from-copy` says the first had lost it.
 * - **Deleting** deletes from the first bucket at once and writes the keys down in D1
 *   (`copy_deletion`, `migrations/0010_copy_deletion.sql`) first; the daily purge deletes their
 *   copies 30 days later (`purgeDueCopies`), the window the privacy and terms pages state. A key
 *   that cannot be written down is not deleted, so the copy never outlives that window: the
 *   history merge and a project's purge both try again when they fail.
 * - **A restore** (`restoreRoutes.ts`) brings back from the copy every snapshot the restored
 *   project's history names and every file under its id, and takes their rows away, so a project
 *   deleted forever and then restored keeps its copy (`bringBackFromCopy`).
 *
 * - **No copy bucket yet.** A copy is on only when its binding is (`HISTORY_COPY`,
 *   `MATERIAL_FILES_COPY` in `wrangler.jsonc`), since a deploy that names a bucket not yet made
 *   fails. Without it the server runs exactly as before G-4: the first bucket alone, no row
 *   written for a delete, no delete refused for want of one; one line a bucket an isolate says
 *   the copy is off (`copy-off`). A restore still runs the object's own 30 days, and brings back
 *   nothing from a copy that is not there.
 *
 * Over the core's own seams, `HistoryBucket` and `MaterialFileBucket` (`projectRoom.ts`), so
 * `ProjectRoomCore` knows nothing of it and plain `vitest` runs all of it.
 */

import { logFailure } from './failureLog'
import type { HistoryBucket, MaterialFileBucket } from './projectRoom'

/** How long a deleted key's copy is kept: D1 Time Travel's and the objects' own 30 days. */
export const COPY_KEPT_DAYS = 30
export const COPY_KEPT_MS = COPY_KEPT_DAYS * 24 * 60 * 60 * 1000

/** Keys a page of the daily purge takes, R2's own 1,000 a delete; and pages a run takes at most. */
export const COPY_PURGE_PAGE = 1000
export const COPY_PURGE_PAGES = 20

export type CopiedBucket = 'history' | 'files'

/** The keys waiting for their copy to be deleted: D1's `copy_deletion`. */
export interface CopyDeletions {
  /** Writes `keys` down as deleted from `bucket` at `at`; throws when they could not be. */
  record(bucket: CopiedBucket, keys: readonly string[], at: number): Promise<void>
  /** Up to `limit` keys of `buckets` deleted at `before` or earlier, the oldest first. */
  due(before: number, limit: number, buckets: readonly CopiedBucket[]): Promise<{ bucket: CopiedBucket; key: string }[]>
  /** Takes the rows of `keys` away: their copies stay. */
  forget(bucket: CopiedBucket, keys: readonly string[]): Promise<void>
}

/** The project's id at the head of a key, for the log line. */
function projectOf(key: string): string | null {
  const slash = key.indexOf('/')
  return slash > 0 ? key.slice(0, slash) : null
}

/** What `history-from-copy` and `files-from-copy` log: the first bucket did not hold the key. */
class MissingFromFirstBucket extends Error {
  override name = 'MissingFromFirstBucket'
}

/** The metadata a snapshot written back from the copy carries in place of its own. */
function broughtBackMetadata(at: number): Record<string, string> {
  return { fromCopy: new Date(at).toISOString() }
}

/** At most `size` keys at a time. */
function pagesOf<T>(items: readonly T[], size: number): T[][] {
  const pages: T[][] = []
  for (let index = 0; index < items.length; index += size) pages.push(items.slice(index, index + size))
  return pages
}

async function deleteRecorded(deletions: CopyDeletions, bucket: CopiedBucket, keys: readonly string[], at: number, first: { delete(keys: readonly string[]): Promise<void> }): Promise<void> {
  if (keys.length === 0) return
  await deletions.record(bucket, keys, at)
  await first.delete(keys)
}

/** The buckets an isolate has already said have no copy. */
const copyOffSaid = new Set<CopiedBucket>()

/** One line an isolate for each bucket whose copy binding is not there; no key, no content. */
function sayCopyOff(bucket: CopiedBucket): void {
  if (copyOffSaid.has(bucket)) return
  copyOffSaid.add(bucket)
  console.warn({ copy: 'off', bucket })
}

/** The history snapshots, in the first bucket and its copy; the first alone while `copy` is `null`. */
export function historyWithCopy(first: HistoryBucket, copy: HistoryBucket | null, deletions: CopyDeletions, nowMs: () => number): HistoryBucket {
  if (!copy) {
    sayCopyOff('history')
    return first
  }
  return {
    async put(key, body, customMetadata) {
      await Promise.all([
        first.put(key, body, customMetadata),
        copy.put(key, body, customMetadata).catch((error) => logFailure('history-copy', error, projectOf(key))),
      ])
    },
    // A snapshot written again without what was deleted for good (C9-4): the copy first, so that
    // one it could not reach is found again in the first bucket and tried again.
    async rewrite(key, body, customMetadata) {
      await copy.put(key, body, customMetadata)
      await first.put(key, body, customMetadata)
    },
    async get(key) {
      let found: string | null
      try {
        found = await first.get(key)
      } catch (error) {
        const copied = await copy.get(key).catch(() => null)
        if (copied === null) throw error
        logFailure('history-from-copy', error, projectOf(key))
        return copied
      }
      if (found !== null) return found
      let copied: string | null
      try {
        copied = await copy.get(key)
      } catch (error) {
        logFailure('history-copy', error, projectOf(key))
        return null
      }
      if (copied === null) return null
      logFailure('history-from-copy', new MissingFromFirstBucket(), projectOf(key))
      await first.put(key, copied, broughtBackMetadata(nowMs())).catch((error) => logFailure('history-snapshot', error, projectOf(key)))
      return copied
    },
    list: (prefix, cursor) => first.list(prefix, cursor),
    delete: (keys) => deleteRecorded(deletions, 'history', keys, nowMs(), first),
  }
}

/** A material's kept files, in the first bucket and its copy. `has` asks the first only: a file it
 *  lost is sent again by the device that holds it, and lands in both. */
export function filesWithCopy(first: MaterialFileBucket, copy: MaterialFileBucket | null, deletions: CopyDeletions, nowMs: () => number): MaterialFileBucket {
  if (!copy) {
    sayCopyOff('files')
    return first
  }
  const files: MaterialFileBucket = {
    has: (key) => first.has(key),
    async put(key, bytes, contentType) {
      await Promise.all([
        first.put(key, bytes, contentType),
        copy.put(key, bytes, contentType).catch((error) => logFailure('files-copy', error, projectOf(key))),
      ])
    },
    async get(key) {
      let found: { bytes: ArrayBuffer; contentType: string } | null
      try {
        found = await first.get(key)
      } catch (error) {
        const copied = await copy.get(key).catch(() => null)
        if (copied === null) throw error
        logFailure('files-from-copy', error, projectOf(key))
        return copied
      }
      if (found !== null) return found
      let copied: { bytes: ArrayBuffer; contentType: string } | null
      try {
        copied = await copy.get(key)
      } catch (error) {
        logFailure('files-copy', error, projectOf(key))
        return null
      }
      if (copied === null) return null
      logFailure('files-from-copy', new MissingFromFirstBucket(), projectOf(key))
      await first.put(key, copied.bytes, copied.contentType).catch((error) => logFailure('files-copy', error, projectOf(key)))
      return copied
    },
    // A part the first bucket cannot give is cut from the whole file, which comes back as above.
    async part(key, from, to) {
      const found = await first.part(key, from, to).catch(() => null)
      if (found) return found
      const whole = await files.get(key)
      return whole && { bytes: whole.bytes.slice(from, to + 1), contentType: whole.contentType, size: whole.bytes.byteLength }
    },
    list: (prefix, cursor) => first.list(prefix, cursor),
    delete: (keys) => deleteRecorded(deletions, 'files', keys, nowMs(), first),
  }
  return files
}

// ---------------------------------------------------------------------------
// The daily purge of the copies
// ---------------------------------------------------------------------------

export interface CopyPurgeDeps {
  deletions: CopyDeletions
  /** The copies' own delete, a page of keys at a time; a bucket with no copy is left out, and
   *  its rows, if any, wait for it. */
  copies: Partial<Record<CopiedBucket, { delete(keys: readonly string[]): Promise<void> }>>
  nowMs: () => number
}

/**
 * Deletes the copy of every key deleted 30 days ago or more, then its row, a page at a time; a
 * page whose delete fails keeps its rows, and the next day tries again. Answers how many went.
 */
export async function purgeDueCopies(deps: CopyPurgeDeps): Promise<number> {
  const buckets = (['history', 'files'] as const).filter((bucket) => deps.copies[bucket])
  if (buckets.length === 0) return 0
  const before = deps.nowMs() - COPY_KEPT_MS
  let deleted = 0
  for (let page = 0; page < COPY_PURGE_PAGES; page += 1) {
    const due = await deps.deletions.due(before, COPY_PURGE_PAGE, buckets)
    if (due.length === 0) break
    for (const bucket of buckets) {
      const keys = due.filter((row) => row.bucket === bucket).map((row) => row.key)
      if (keys.length === 0) continue
      await deps.copies[bucket]!.delete(keys)
      await deps.deletions.forget(bucket, keys)
      deleted += keys.length
    }
    if (due.length < COPY_PURGE_PAGE) break
  }
  return deleted
}

// ---------------------------------------------------------------------------
// A restore brings back what the project names
// ---------------------------------------------------------------------------

export interface BringBackDeps {
  projectId: string
  /** Every snapshot the restored project's history reads (`ProjectRoomCore.snapshotKeys`). */
  historyKeys: readonly string[]
  /** `copy` is `null` while the bucket has no copy: nothing is brought back from it, and no row is touched. */
  history: { first: HistoryBucket; copy: HistoryBucket | null }
  files: { first: MaterialFileBucket; copy: MaterialFileBucket | null }
  deletions: CopyDeletions
  nowMs: () => number
}

/** How many keys the restored project names in each bucket, and how many came back from the copy. */
export interface BroughtBack {
  history: number
  files: number
  fromCopy: number
}

/**
 * After a restore (`restoreRoutes.ts`): every snapshot the restored history names, and every file
 * the copy holds under the project's id, written back to the first bucket where it is missing,
 * and their rows taken away from `copy_deletion`, so their copies stay. Files are never deleted
 * one by one (`MaterialFileBucket`), so what the copy holds under the id is the project's own.
 * Run again, it does nothing twice.
 */
export async function bringBackFromCopy(deps: BringBackDeps): Promise<BroughtBack> {
  let fromCopy = 0
  const historyCopy = deps.history.copy
  if (historyCopy) {
    for (const key of deps.historyKeys) {
      if ((await deps.history.first.get(key)) !== null) continue
      const body = await historyCopy.get(key)
      if (body === null) continue
      await deps.history.first.put(key, body, broughtBackMetadata(deps.nowMs()))
      fromCopy += 1
    }
    for (const keys of pagesOf(deps.historyKeys, COPY_PURGE_PAGE)) await deps.deletions.forget('history', keys)
  }
  const fileKeys: string[] = []
  const filesCopy = deps.files.copy
  if (filesCopy) {
    let cursor: string | null = null
    do {
      const page: { keys: string[]; cursor: string | null } = await filesCopy.list(`${deps.projectId}/`, cursor)
      fileKeys.push(...page.keys)
      cursor = page.cursor
    } while (cursor !== null)
    for (const key of fileKeys) {
      if (await deps.files.first.has(key)) continue
      const file = await filesCopy.get(key)
      if (file === null) continue
      await deps.files.first.put(key, file.bytes, file.contentType)
      fromCopy += 1
    }
    for (const keys of pagesOf(fileKeys, COPY_PURGE_PAGE)) await deps.deletions.forget('files', keys)
  }
  return { history: deps.historyKeys.length, files: fileKeys.length, fromCopy }
}

// ---------------------------------------------------------------------------
// The rows, in D1
// ---------------------------------------------------------------------------

/** `copy_deletion` in D1: each call one statement, its keys one JSON array (`json_each`), so a
 *  page of 1,000 keys is one query. */
export class D1CopyDeletions implements CopyDeletions {
  constructor(private readonly db: D1Database) {}

  async record(bucket: CopiedBucket, keys: readonly string[], at: number): Promise<void> {
    for (const page of pagesOf(keys, COPY_PURGE_PAGE)) {
      await this.db
        .prepare(
          `INSERT INTO copy_deletion (bucket, key, deleted_at) SELECT ?, value, ? FROM json_each(?) WHERE true
           ON CONFLICT (bucket, key) DO UPDATE SET deleted_at = excluded.deleted_at`,
        )
        .bind(bucket, at, JSON.stringify(page))
        .run()
    }
  }

  async due(before: number, limit: number, buckets: readonly CopiedBucket[]): Promise<{ bucket: CopiedBucket; key: string }[]> {
    const { results } = await this.db
      .prepare(
        'SELECT bucket, key FROM copy_deletion WHERE deleted_at <= ? AND bucket IN (SELECT value FROM json_each(?)) ORDER BY deleted_at, bucket, key LIMIT ?',
      )
      .bind(before, JSON.stringify(buckets), limit)
      .all<{ bucket: CopiedBucket; key: string }>()
    return results
  }

  async forget(bucket: CopiedBucket, keys: readonly string[]): Promise<void> {
    for (const page of pagesOf(keys, COPY_PURGE_PAGE)) {
      await this.db
        .prepare('DELETE FROM copy_deletion WHERE bucket = ? AND key IN (SELECT value FROM json_each(?))')
        .bind(bucket, JSON.stringify(page))
        .run()
    }
  }
}
