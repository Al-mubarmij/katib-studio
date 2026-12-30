/**
 * One shared project's own storage (S-3; ADR 0236 §4): the tables inside its Durable
 * Object's SQLite database, and every query the project server runs on them. The same split
 * as `pagesStore.ts`: `PROJECT_ROOM_SQL` is exported once, as data, and runs unchanged on the
 * real `ctx.storage.sql` (through the adapter in `index.ts`) and on `node:sqlite` in the tests
 * (`projectRoom.test.ts`), so the tests prove the query text that ships.
 *
 * What is kept, and why:
 *  - `document`: each manuscript's current version, a CHECKPOINT of it (ProseMirror JSON at
 *    `checkpoint_version`), and the version last written to history. The document itself is
 *    the checkpoint with the steps since it applied, so a batch of typing writes one small
 *    row, not the whole document; a checkpoint is written every `CHECKPOINT_EVERY` steps and at
 *    each history snapshot.
 *  - `step_batch`: one step log per document, a row for each batch a studio sends (COST-1;
 *    ADR 0249 point 2): its first version, how many steps, the steps as one JSON array, and
 *    whose they are. The reference server caps its history at 10,000 steps
 *    (`MAX_STEP_HISTORY`, grounding part C §1); this keeps at least that many, counted in
 *    steps, and never drops a step the checkpoint does not yet hold. An object written before
 *    COST-1 kept a row a step, in `step`; each becomes a batch of one the first time the object
 *    wakes (`batchLegacySteps`), and that table goes.
 *  - `record`: every record, one row each, `properties` NULL once it is deleted (the
 *    tombstone `records.ts`'s rule needs).
 *  - `change`: the change log, one row per accepted change, with who made it and when; for
 *    typed steps nothing more, since the step log holds them (ADR 0249 point 5). Its
 *    `seq` is the sequence number a confirmed record change carries. Trimmed the way `step`
 *    is (the remains brief, ADR 0236 §6 "Stated limits"): never a row `writeHistory` has not
 *    yet read for some document, and beyond that at least `MAX_STEPS_BEHIND` of the most
 *    recent rows, the step log's own floor, so a version's steps are never trimmed here
 *    before they are trimmed from `step` itself (`trimChanges`, called wherever a change is
 *    appended). Whose colours a kept version still needs does not depend on this table at
 *    all — see `person_color` below.
 *  - `client`: the last change frame (`ref`) accepted from each client, so a frame sent
 *    again after a dropped connection is never applied twice, and when that was (`at`), so a
 *    client not seen for `CLIENT_STALE_MS` (comfortably longer than any real reconnect: the
 *    studio's own backoff retries for as long as the tab is open, never that long) is
 *    forgotten at the next history write (`trimStaleClients`).
 *  - `first_change`: the earliest `change.seq` at which each person's name was ever seen —
 *    written once per person, on their first accepted change, and never trimmed or updated
 *    again. `change` itself is trimmed for size; this one small row per person, kept for
 *    good, is the order the history gave out its colours in before `person_color`, which a
 *    project made before it still reads once (`personColors`).
 *  - `person_color` (S-14): each person's colour in this project, given once, the first time
 *    they join it or their changes are shown, and never changed: their caret's colour and the
 *    colour of their changes in every version, one colour per person (ADR 0236 S-14, the audit's
 *    finding 12). The first time a project made before it is read, the people in `first_change`
 *    take their old places first, so a kept version keeps the colours it always showed.
 *  - `meta`: the project's id, when it was created, how far the history has been written,
 *    how far it has read the change log for each document, the name a restore asked for
 *    until its version is written (S-7), and for a day when a question's person was reminded
 *    of it (C9-7, `reminded:<comment> <person>`).
 *  - `history` (S-7): one row per version of a document, the index of what went to R2: the
 *    last change it holds (`seq`, its id), when it was written, which manuscript snapshot
 *    and which records snapshot it is (their R2 keys end in `version` and `records_seq`),
 *    whose changes it holds since the version before (`editors`, user ids in the order of
 *    their first change, JSON), and its name, if someone gave it one. Kept as long as the
 *    project is (ADR 0236 §1 point 7).
 *  - `notice` (S-9): each comment and reply waiting to be emailed (`commentNotices.ts`), with
 *    when it is due and who wrote it; every notice kept while others wait shares the first one's
 *    time (S-15), so half an hour of the project's comments go to each reader in one email.
 *    `author_id` is still written, and nothing reads it now. `key` names the comment or reply,
 *    so the same one is never waiting twice. A row goes once its email is sent.
 *
 *  - `gone_material` (C9-12): each material that was taken out, by its own id, with the page it stood on. A
 *    deleted record keeps its key and not what it held, and that key says the page and not the material. So
 *    Undo can put one back on a page somebody sees, and nobody else opens the words quoted from it by its id.
 *
 *  - `moved_day`: each time a page's day or hour was changed, by whom, from when and to when, for Catch up
 *    to tell the others (ADR 0259 point 7): the last `MOVES_KEPT` of a page, none once it is gone.
 *
 * Durable Objects hold a row, string or BLOB of at most 2 MB ("Maximum string, BLOB or table
 * row size | 2 MB", developers.cloudflare.com/durable-objects/platform/limits/, read
 * 2026-09-23); `MAX_ROW_BYTES` keeps every write under it with room to spare.
 */

import { createHash } from 'node:crypto'
import type { DayMove, When } from '@katib/core/movedDay'
import { answerText, SHARED_PROJECT_LIMITS, type RecordProperties, type RecordState } from '@katib/core/sharedProject'

/** Under the 2 MB row ceiling, with room for the row's other columns. */
export const MAX_ROW_BYTES = 1_900_000

/** A checkpoint of a document is written once this many steps have gone by since the last. */
export const CHECKPOINT_EVERY = 100

export type SqlValue = string | number | null

/** The two calls the store needs from SQLite; the Durable Object adapter and the tests each
 *  provide them. `transaction` runs `fn` so that all of its writes land, or none do. */
export interface ProjectSql {
  exec<T = Record<string, SqlValue>>(query: string, ...bindings: SqlValue[]): T[]
  transaction<T>(fn: () => T): T
}

export const PROJECT_ROOM_SCHEMA: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS document (
    id TEXT PRIMARY KEY,
    version INTEGER NOT NULL,
    checkpoint TEXT NOT NULL,
    checkpoint_version INTEGER NOT NULL,
    snapshot_version INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS step_batch (
    document_id TEXT NOT NULL,
    version INTEGER NOT NULL,
    count INTEGER NOT NULL,
    steps TEXT NOT NULL,
    client_id TEXT NOT NULL,
    PRIMARY KEY (document_id, version)
  )`,
  `CREATE TABLE IF NOT EXISTS record (
    collection TEXT NOT NULL,
    id TEXT NOT NULL,
    properties TEXT,
    PRIMARY KEY (collection, id)
  )`,
  `CREATE TABLE IF NOT EXISTS change (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    at INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    document_id TEXT,
    body TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS client (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, last_ref INTEGER NOT NULL, at INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS first_change (user_id TEXT PRIMARY KEY, seq INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS person_color (user_id TEXT PRIMARY KEY, color INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS history (
    document_id TEXT NOT NULL,
    seq INTEGER NOT NULL,
    at INTEGER NOT NULL,
    version INTEGER NOT NULL,
    records_seq INTEGER NOT NULL,
    editors TEXT NOT NULL,
    name TEXT,
    PRIMARY KEY (document_id, seq)
  )`,
  `CREATE TABLE IF NOT EXISTS notice (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    due_at INTEGER NOT NULL,
    author_id TEXT NOT NULL,
    body TEXT NOT NULL
  )`,
  // C9-5: every answer this project has held, by a digest of who gave it, when and to which words
  // (`answerText`). It stays when the answer is deleted, so Undo can bring that one back.
  `CREATE TABLE IF NOT EXISTS answer (digest TEXT PRIMARY KEY)`,
  // C9-12: the files somebody with some pages sent, or took off a page of theirs, until a record of
  // theirs names them (`ProjectRoomCore.fileIsTheirs`).
  `CREATE TABLE IF NOT EXISTS own_file (user_id TEXT NOT NULL, key TEXT NOT NULL, PRIMARY KEY (user_id, key))`,
  // C9-12: the materials taken out, the project's own (`shared`) and a page's.
  `CREATE TABLE IF NOT EXISTS gone_material (id TEXT NOT NULL, shared INTEGER NOT NULL, page TEXT NOT NULL, PRIMARY KEY (id, shared, page))`,
  `CREATE TABLE IF NOT EXISTS moved_day (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id TEXT NOT NULL,
    at INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    from_day TEXT,
    from_hour TEXT,
    to_day TEXT,
    to_hour TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS moved_day_page ON moved_day (document_id, seq)`,
]

/** The moves of a page's day that are kept, and those one answer carries. A move is about 100 bytes and
 *  two rows written: a project that moves a thousand pages a month pays under a hundredth of a dollar
 *  (ADR 0259 point 7). */
export const MOVES_KEPT = 50
export const MOVES_AN_ANSWER = 2_000

/** The files one person with some pages has waiting for a record to name them, the last ones: the owner's
 *  1 GB in files of one megabyte. */
export const MOST_OWN_FILES = 1_000

/** Every table the schema makes, for `clear`. */
export const PROJECT_ROOM_TABLES = ['meta', 'document', 'step_batch', 'record', 'change', 'client', 'first_change', 'person_color', 'history', 'notice', 'answer', 'own_file', 'gone_material', 'moved_day'] as const

export const PROJECT_ROOM_SQL = {
  getMeta: `SELECT value FROM meta WHERE key = ?`,
  setMeta: `INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  deleteMeta: `DELETE FROM meta WHERE key = ?`,
  // C9-7: the questions somebody was reminded of, and when.
  listReminded: `SELECT substr(key, 10) AS id, CAST(value AS INTEGER) AS at FROM meta WHERE key LIKE 'reminded:%' AND CAST(value AS INTEGER) > ?`,
  trimReminded: `DELETE FROM meta WHERE key LIKE 'reminded:%' AND CAST(value AS INTEGER) <= ?`,
  // C9-7: who last wrote in each document after a time, as the change log knows it, and before the
  // log's first change as the versions do. A record's change names a document only for its time.
  lastWritten: `SELECT document_id, user_id, MAX(at) AS at FROM change
    WHERE at > ? AND user_id != ? AND document_id IS NOT NULL AND kind != 'records'
    GROUP BY document_id, user_id`,
  firstChangeAt: `SELECT MIN(at) AS at FROM change`,
  versionsBetween: `SELECT document_id, at, editors FROM history WHERE at > ? AND at < ? ORDER BY at`,
  insertMove: `INSERT INTO moved_day (document_id, at, user_id, from_day, from_hour, to_day, to_hour) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  trimMoves: `DELETE FROM moved_day WHERE document_id = ? AND seq <= COALESCE((SELECT seq FROM moved_day WHERE document_id = ? ORDER BY seq DESC LIMIT 1 OFFSET ?), 0)`,
  deleteMoves: `DELETE FROM moved_day WHERE document_id = ?`,
  listMoves: `SELECT seq, document_id, at, user_id, from_day, from_hour, to_day, to_hour FROM moved_day WHERE at > ? ORDER BY seq DESC LIMIT ?`,
  listDocumentIds: `SELECT id FROM document ORDER BY id`,
  getDocument: `SELECT id, version, checkpoint, checkpoint_version, snapshot_version FROM document WHERE id = ?`,
  insertDocument: `INSERT INTO document (id, version, checkpoint, checkpoint_version, snapshot_version) VALUES (?, ?, ?, ?, -1)`,
  setDocumentVersion: `UPDATE document SET version = ? WHERE id = ?`,
  setCheckpoint: `UPDATE document SET checkpoint = ?, checkpoint_version = ? WHERE id = ?`,
  setSnapshotVersion: `UPDATE document SET snapshot_version = MAX(snapshot_version, ?) WHERE id = ?`,
  insertStepBatch: `INSERT INTO step_batch (document_id, version, count, steps, client_id) VALUES (?, ?, ?, ?, ?)`,
  // The batch holding a version, and every one after it.
  listStepBatchesFrom: `SELECT version, count, steps, client_id FROM step_batch
    WHERE document_id = ? AND version >= COALESCE((SELECT MAX(version) FROM step_batch WHERE document_id = ? AND version <= ?), 0)
    ORDER BY version`,
  oldestStep: `SELECT MIN(version) AS version FROM step_batch WHERE document_id = ?`,
  // A batch goes once every step in it is before the floor.
  trimSteps: `DELETE FROM step_batch WHERE document_id = ? AND version < ? AND version + count <= ?`,
  // Before COST-1 the log kept a row a step, in `step`: each becomes a batch of one.
  legacyStepsFound: `SELECT 1 AS found FROM step LIMIT 1`,
  batchLegacySteps: `INSERT INTO step_batch (document_id, version, count, steps, client_id)
    SELECT document_id, version, 1, '[' || step || ']', client_id FROM step`,
  dropLegacySteps: `DROP TABLE step`,
  getRecord: `SELECT properties FROM record WHERE collection = ? AND id = ?`,
  putRecord: `INSERT INTO record (collection, id, properties) VALUES (?, ?, ?)
    ON CONFLICT(collection, id) DO UPDATE SET properties = excluded.properties`,
  listLiveRecords: `SELECT collection, id, properties FROM record WHERE properties IS NOT NULL ORDER BY collection, id`,
  // C9-4: one collection's records; and the changes whose body holds a word, for what is deleted
  // for good to leave the log too.
  /** Every material by its own id, with its page, those taken out too; the project's own have none (C9-12). */
  listMaterialIds: `SELECT json_extract(properties, '$.id') AS id, CASE collection WHEN 'materials' THEN COALESCE(json_extract(properties, '$.documentId'), '') END AS page, 0 AS gone
    FROM record WHERE collection IN ('materials', 'sharedMaterials') AND properties IS NOT NULL
    UNION ALL SELECT id, CASE shared WHEN 0 THEN page END, 1 FROM gone_material`,
  keepGoneMaterial: `INSERT INTO gone_material (id, shared, page) VALUES (?, ?, ?) ON CONFLICT(id, shared, page) DO NOTHING`,
  recordHolding: `SELECT 1 AS found FROM record WHERE properties IS NOT NULL AND instr(properties, ?) > 0 LIMIT 1`,
  listRecordsOf: `SELECT id, properties FROM record WHERE collection = ? AND properties IS NOT NULL ORDER BY id`,
  changesHolding: `SELECT seq FROM change WHERE kind IN ('records', 'restore') AND instr(body, ?) > 0 ORDER BY seq`,
  changeBody: `SELECT body FROM change WHERE seq = ?`,
  setChangeBody: `UPDATE change SET body = ? WHERE seq = ?`,
  insertChange: `INSERT INTO change (at, user_id, client_id, kind, document_id, body) VALUES (?, ?, ?, ?, ?, ?)`,
  lastChangeSeq: `SELECT COALESCE(MAX(seq), 0) AS seq FROM change`,
  // A change of records that set a document's change time alone names that document (ADR 0249
  // point 6): the records snapshot is not written again for it.
  lastRecordsSeq: `SELECT COALESCE(MAX(seq), 0) AS seq FROM change
    WHERE kind IN ('create', 'restore') OR (kind = 'records' AND document_id IS NULL)`,
  // The bodies the history reads: record changes, the steps a move or a restore made, and the
  // documents the project was shared with. A body of typed steps it never needs from here.
  listChangesAfter: `SELECT seq, user_id, kind, document_id, CASE WHEN kind IN ('records', 'restore', 'move', 'create') THEN body ELSE NULL END AS body
    FROM change WHERE seq > ? AND seq <= ? ORDER BY seq`,
  // Never a row `writeHistory` has not yet read, and never fewer than `step`'s own floor (the
  // remains brief): `keepFrom` is the smaller of the two, worked out in `projectRoom.ts`.
  trimChanges: `DELETE FROM change WHERE seq < ?`,
  // Written once per person, on their first accepted change, and never touched again: the
  // order the colours of a project made before S-14 are first given in (`personColors`).
  insertFirstChange: `INSERT INTO first_change (user_id, seq) VALUES (?, ?) ON CONFLICT(user_id) DO NOTHING`,
  listFirstChange: `SELECT user_id FROM first_change ORDER BY seq, user_id`,
  listPersonColors: `SELECT user_id, color FROM person_color`,
  insertPersonColor: `INSERT INTO person_color (user_id, color) VALUES (?, ?) ON CONFLICT(user_id) DO NOTHING`,
  insertHistory: `INSERT INTO history (document_id, seq, at, version, records_seq, editors, name) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  listHistory: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history
    WHERE document_id = ? AND seq < ? ORDER BY seq DESC LIMIT ?`,
  listNamedHistory: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history
    WHERE document_id = ? AND name IS NOT NULL ORDER BY seq DESC`,
  getHistory: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history WHERE document_id = ? AND seq = ?`,
  previousHistory: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history
    WHERE document_id = ? AND seq < ? ORDER BY seq DESC LIMIT 1`,
  lastHistory: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history
    WHERE document_id = ? ORDER BY seq DESC LIMIT 1`,
  setHistoryName: `UPDATE history SET name = ? WHERE document_id = ? AND seq = ?`,
  // G-2: the history merge (ADR 0240 point 4). A document's unnamed versions written before a
  // time, newest first; the version after one; its editors; taking one out; and whether any
  // version still reads a snapshot.
  listUnnamedHistoryBefore: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history
    WHERE document_id = ? AND name IS NULL AND at < ? ORDER BY seq DESC`,
  nextHistory: `SELECT document_id, seq, at, version, records_seq, editors, name FROM history
    WHERE document_id = ? AND seq > ? ORDER BY seq ASC LIMIT 1`,
  setHistoryEditors: `UPDATE history SET editors = ? WHERE document_id = ? AND seq = ?`,
  deleteHistory: `DELETE FROM history WHERE document_id = ? AND seq = ?`,
  historyUsesVersion: `SELECT COUNT(*) AS n FROM history WHERE document_id = ? AND version = ?`,
  historyUsesRecords: `SELECT COUNT(*) AS n FROM history WHERE records_seq = ?`,
  // G-4: every snapshot the history reads, for a restore to bring back from the copy.
  listHistorySnapshots: `SELECT document_id, version, records_seq FROM history ORDER BY document_id, seq`,
  getClientRef: `SELECT last_ref FROM client WHERE id = ?`,
  putClientRef: `INSERT INTO client (id, user_id, last_ref, at) VALUES (?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET last_ref = MAX(client.last_ref, excluded.last_ref), at = excluded.at`,
  // A client not seen for a long time, longer than any real reconnect (the remains brief).
  trimStaleClients: `DELETE FROM client WHERE at < ?`,
  keepAnswer: `INSERT INTO answer (digest) VALUES (?) ON CONFLICT(digest) DO NOTHING`,
  findAnswer: `SELECT 1 AS found FROM answer WHERE digest = ?`,
  keepOwnFile: `INSERT INTO own_file (user_id, key) VALUES (?, ?) ON CONFLICT(user_id, key) DO NOTHING`,
  findOwnFile: `SELECT 1 AS found FROM own_file WHERE user_id = ? AND key = ?`,
  trimOwnFiles: `DELETE FROM own_file WHERE user_id = ?1 AND rowid NOT IN (SELECT rowid FROM own_file WHERE user_id = ?1 ORDER BY rowid DESC LIMIT ?2)`,
  dropOwnFile: `DELETE FROM own_file WHERE user_id = ? AND key = ?`,
  dropFile: `DELETE FROM own_file WHERE key = ?`,
  ownFilePeople: `SELECT DISTINCT user_id FROM own_file`,
  dropFilesOf: `DELETE FROM own_file WHERE user_id = ?`,
  // S-9: comment emails waiting.
  insertNotice: `INSERT INTO notice (key, due_at, author_id, body) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO NOTHING`,
  nextNoticeDue: `SELECT MIN(due_at) AS due_at FROM notice`,
  dueNotices: `SELECT seq, body FROM notice WHERE due_at <= ? ORDER BY seq`,
  deleteNoticesThrough: `DELETE FROM notice WHERE due_at <= ? AND seq <= ?`,
  postponeNotices: `UPDATE notice SET due_at = ? WHERE due_at <= ?`,
} as const

export interface DocumentRow {
  id: string
  version: number
  checkpoint: string
  checkpoint_version: number
  snapshot_version: number
}

/** One step of the log, read out of its batch. */
export interface StepRow {
  version: number
  /** The step, as `Step.toJSON()` gave it. */
  step: unknown
  client_id: string
}

/** `restore` (S-7): a version restored, its steps and its record changes in one change. */
export type ChangeKind = 'create' | 'steps' | 'move' | 'add-document' | 'records' | 'restore'

/** One change, read back for the history: its body only when it carries record changes or
 *  names the steps it made (a move's and a restore's). */
export interface ChangeRow {
  seq: number
  user_id: string
  kind: ChangeKind
  document_id: string | null
  body: string | null
}

/** One version of one document (the `history` table). */
export interface HistoryRow {
  document_id: string
  seq: number
  at: number
  version: number
  records_seq: number
  editors: string
  name: string | null
}

export interface NewChange {
  at: number
  userId: string
  clientId: string
  kind: ChangeKind
  documentId: string | null
  body: unknown
}

const textEncoder = new TextEncoder()

const digestOf = (text: string): string => createHash('sha256').update(text).digest('hex')

/** Bytes a string takes stored: SQLite keeps TEXT as UTF-8. */
export function storedBytes(text: string): number {
  return textEncoder.encode(text).length
}

export function fitsInARow(text: string): boolean {
  // A character is at most 3 UTF-8 bytes in a JS string's own units; count exactly only
  // when the quick bound does not already settle it.
  return text.length * 3 <= MAX_ROW_BYTES || storedBytes(text) <= MAX_ROW_BYTES
}

/** Every query the project server runs, over `ProjectSql`. */
export class ProjectRoomStore {
  constructor(private readonly sql: ProjectSql) {
    for (const statement of PROJECT_ROOM_SCHEMA) sql.exec(statement)
    this.batchLegacySteps()
  }

  /** An object written before COST-1 keeps a row a step in `step`: each becomes a batch of
   *  one, in one transaction, and the old table goes. Once done, `step` is not there. */
  private batchLegacySteps(): void {
    let found: boolean
    try {
      found = this.sql.exec(PROJECT_ROOM_SQL.legacyStepsFound).length > 0
    } catch {
      return // no such table: an object made since COST-1, or one already moved
    }
    this.sql.transaction(() => {
      if (found) this.sql.exec(PROJECT_ROOM_SQL.batchLegacySteps)
      this.sql.exec(PROJECT_ROOM_SQL.dropLegacySteps)
    })
  }

  transaction<T>(fn: () => T): T {
    return this.sql.transaction(fn)
  }

  /** Every row of every table, in one transaction (S-8: the project left the server). */
  clear(): void {
    this.sql.transaction(() => {
      for (const table of PROJECT_ROOM_TABLES) this.sql.exec(`DELETE FROM ${table}`)
    })
  }

  meta(key: string): string | null {
    return this.sql.exec<{ value: string }>(PROJECT_ROOM_SQL.getMeta, key)[0]?.value ?? null
  }

  setMeta(key: string, value: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.setMeta, key, value)
  }

  deleteMeta(key: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.deleteMeta, key)
  }

  /** Who but this person last wrote in each document since, and when (C9-7). */
  writtenSince(since: number, exceptUserId: string): { documentId: string; userId: string; at: number }[] {
    const last = new Map<string, { documentId: string; userId: string; at: number }>()
    const note = (documentId: string, userId: string, at: number) => {
      const key = JSON.stringify([documentId, userId])
      if (userId !== exceptUserId && at > (last.get(key)?.at ?? 0)) last.set(key, { documentId, userId, at })
    }
    const first = this.sql.exec<{ at: number | null }>(PROJECT_ROOM_SQL.firstChangeAt)[0]?.at ?? Number.MAX_SAFE_INTEGER
    // The log is trimmed for size, and each version keeps whose changes it holds.
    if (first > since)
      for (const row of this.sql.exec<{ document_id: string; at: number; editors: string }>(PROJECT_ROOM_SQL.versionsBetween, since, first))
        for (const userId of JSON.parse(row.editors) as string[]) note(row.document_id, userId, row.at)
    for (const row of this.sql.exec<{ document_id: string; user_id: string; at: number }>(PROJECT_ROOM_SQL.lastWritten, since, exceptUserId)) note(row.document_id, row.user_id, row.at)
    return [...last.values()]
  }

  /** A page's day or hour changed, and by whom (ADR 0259 point 7). */
  keepMove(documentId: string, userId: string, at: number, from: When, to: When): void {
    this.sql.exec(PROJECT_ROOM_SQL.insertMove, documentId, at, userId, from.day, from.hour, to.day, to.hour)
    this.sql.exec(PROJECT_ROOM_SQL.trimMoves, documentId, documentId, MOVES_KEPT)
  }

  forgetMoves(documentId: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.deleteMoves, documentId)
  }

  /** Every move after a time, the reader's own among them: theirs say what day they knew last. */
  movesSince(since: number): Omit<DayMove, 'name'>[] {
    return this.sql
      .exec<{ seq: number; document_id: string; at: number; user_id: string; from_day: string | null; from_hour: string | null; to_day: string | null; to_hour: string | null }>(PROJECT_ROOM_SQL.listMoves, since, MOVES_AN_ANSWER)
      .map((row) => ({ id: row.seq, pageId: row.document_id, userId: row.user_id, at: row.at, from: { day: row.from_day, hour: row.from_hour }, to: { day: row.to_day, hour: row.to_hour } }))
      .reverse()
  }

  /** The questions somebody was reminded of after a time (C9-7), by the comment and the person. */
  remindedSince(time: number): Record<string, number> {
    return Object.fromEntries(this.sql.exec<{ id: string; at: number }>(PROJECT_ROOM_SQL.listReminded, time).map(({ id, at }) => [id, at]))
  }

  forgetReminded(until: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.trimReminded, until)
  }

  documentIds(): string[] {
    return this.sql.exec<{ id: string }>(PROJECT_ROOM_SQL.listDocumentIds).map((row) => row.id)
  }

  document(id: string): DocumentRow | null {
    return this.sql.exec<DocumentRow>(PROJECT_ROOM_SQL.getDocument, id)[0] ?? null
  }

  insertDocument(id: string, version: number, checkpoint: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.insertDocument, id, version, checkpoint, version)
  }

  /** Steps `from`, `from + 1`, … of one document, each with its client id: one row for each
   *  run of one client's steps, split only where a row would pass `MAX_ROW_BYTES`. */
  appendSteps(documentId: string, from: number, steps: readonly { json: string; clientId: string }[]): void {
    let start = 0
    while (start < steps.length) {
      const clientId = steps[start]!.clientId
      let end = start
      let bytes = 2
      while (end < steps.length && steps[end]!.clientId === clientId) {
        const size = storedBytes(steps[end]!.json) + 1
        if (end > start && bytes + size > MAX_ROW_BYTES) break
        bytes += size
        end += 1
      }
      const batch = steps.slice(start, end)
      this.sql.exec(PROJECT_ROOM_SQL.insertStepBatch, documentId, from + start, batch.length, `[${batch.map((step) => step.json).join(',')}]`, clientId)
      start = end
    }
    this.sql.exec(PROJECT_ROOM_SQL.setDocumentVersion, from + steps.length, documentId)
  }

  setCheckpoint(documentId: string, checkpoint: string, version: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.setCheckpoint, checkpoint, version, documentId)
  }

  setSnapshotVersion(documentId: string, version: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.setSnapshotVersion, version, documentId)
  }

  /** Drops the batches wholly before `version`, never a step the checkpoint does not yet hold. */
  trimSteps(documentId: string, keepFrom: number, checkpointVersion: number): void {
    const floor = Math.min(keepFrom, checkpointVersion)
    this.sql.exec(PROJECT_ROOM_SQL.trimSteps, documentId, floor, floor)
  }

  /** Every step from `version` on, in order, each read out of its batch. */
  stepsFrom(documentId: string, version: number): StepRow[] {
    const rows: StepRow[] = []
    const batches = this.sql.exec<{ version: number; count: number; steps: string; client_id: string }>(PROJECT_ROOM_SQL.listStepBatchesFrom, documentId, documentId, version)
    for (const batch of batches) {
      const steps = JSON.parse(batch.steps) as unknown[]
      steps.forEach((step, index) => {
        if (batch.version + index >= version) rows.push({ version: batch.version + index, step, client_id: batch.client_id })
      })
    }
    return rows
  }

  /** The first version the step log still holds, or `null` when it holds none. */
  oldestStep(documentId: string): number | null {
    const version = this.sql.exec<{ version: number | null }>(PROJECT_ROOM_SQL.oldestStep, documentId)[0]?.version
    return typeof version === 'number' ? version : null
  }

  record(collection: string, id: string): RecordState | undefined {
    const row = this.sql.exec<{ properties: string | null }>(PROJECT_ROOM_SQL.getRecord, collection, id)[0]
    if (!row) return undefined
    if (row.properties === null) return { deleted: true }
    return { deleted: false, properties: JSON.parse(row.properties) as RecordProperties }
  }

  /** `properties` is the JSON text already measured by the caller, or `null` for a delete. Every
   *  way in comes through here, so an answer kept is an answer known from then on. */
  putRecord(collection: string, id: string, properties: string | null): void {
    if (collection === 'materials' || collection === 'sharedMaterials') this.keepGoneMaterial(collection, id, properties)
    this.sql.exec(PROJECT_ROOM_SQL.putRecord, collection, id, properties)
    const answer = collection === 'comments' && properties !== null ? answerText(JSON.parse(properties) as RecordProperties) : null
    if (answer !== null) this.sql.exec(PROJECT_ROOM_SQL.keepAnswer, digestOf(answer))
  }

  /** A material that stood here and does no more, by its own id and its page. */
  private keepGoneMaterial(collection: string, id: string, properties: string | null): void {
    const was = this.record(collection, id)
    if (!was || was.deleted) return
    const placeOf = (one: RecordProperties | null) => (typeof one?.id === 'string' ? [one.id, collection === 'sharedMaterials' ? 1 : 0, typeof one.documentId === 'string' ? one.documentId : ''] as const : null)
    const [before, after] = [placeOf(was.properties), placeOf(properties === null ? null : (JSON.parse(properties) as RecordProperties))]
    if (before && JSON.stringify(before) !== JSON.stringify(after)) this.sql.exec(PROJECT_ROOM_SQL.keepGoneMaterial, ...before)
  }

  /** Does something here name this material as what it rests on? */
  namesMaterial(id: string): boolean {
    return this.sql.exec(PROJECT_ROOM_SQL.recordHolding, `"materialId":${JSON.stringify(id)}`).length > 0
  }

  /** Whether this project has held this answer (`answerText`), deleted since or not. */
  heldAnswer(answer: string): boolean {
    return this.sql.exec(PROJECT_ROOM_SQL.findAnswer, digestOf(answer)).length > 0
  }

  liveRecords(): Record<string, Record<string, RecordProperties>> {
    const collections: Record<string, Record<string, RecordProperties>> = {}
    for (const row of this.sql.exec<{ collection: string; id: string; properties: string }>(PROJECT_ROOM_SQL.listLiveRecords)) {
      const collection = (collections[row.collection] ??= {})
      collection[row.id] = JSON.parse(row.properties) as RecordProperties
    }
    return collections
  }

  // C9-12: whose a file is while nothing they see names it.
  keepOwnFile(userId: string, key: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.keepOwnFile, userId, key)
    this.sql.exec(PROJECT_ROOM_SQL.trimOwnFiles, userId, MOST_OWN_FILES)
  }

  hasOwnFile(userId: string, key: string): boolean {
    return this.sql.exec(PROJECT_ROOM_SQL.findOwnFile, userId, key).length > 0
  }

  /** Named again by a record of theirs, or, with no person, deleted for good. */
  dropOwnFile(key: string, userId?: string): void {
    if (userId === undefined) this.sql.exec(PROJECT_ROOM_SQL.dropFile, key)
    else this.sql.exec(PROJECT_ROOM_SQL.dropOwnFile, userId, key)
  }

  /** Everybody's, but of those this says still have some pages. */
  dropOwnFiles(unless: (userId: string) => boolean): void {
    for (const { user_id } of this.sql.exec<{ user_id: string }>(PROJECT_ROOM_SQL.ownFilePeople)) if (!unless(user_id)) this.sql.exec(PROJECT_ROOM_SQL.dropFilesOf, user_id)
  }

  materialIds(): { id: string; page: string | null; gone: boolean }[] {
    return this.sql.exec<{ id: string | null; page: string | null; gone: number }>(PROJECT_ROOM_SQL.listMaterialIds).flatMap(({ id, page, gone }) => (typeof id === 'string' ? [{ id, page, gone: gone === 1 }] : []))
  }

  recordsOf(collection: string): { id: string; properties: RecordProperties }[] {
    return this.sql
      .exec<{ id: string; properties: string }>(PROJECT_ROOM_SQL.listRecordsOf, collection)
      .map(({ id, properties }) => ({ id, properties: JSON.parse(properties) as RecordProperties }))
  }

  /** The record changes whose body holds this text, oldest first (C9-4). */
  changesHolding(text: string): number[] {
    return this.sql.exec<{ seq: number }>(PROJECT_ROOM_SQL.changesHolding, text).map(({ seq }) => seq)
  }

  changeBody(seq: number): string | null {
    return this.sql.exec<{ body: string }>(PROJECT_ROOM_SQL.changeBody, seq)[0]?.body ?? null
  }

  setChangeBody(seq: number, body: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.setChangeBody, body, seq)
  }

  /** Appends one change to the log and answers its sequence number. Also, once per person,
   *  the first `seq` their name is ever seen at (`first_change`, never touched again): a row
   *  `change` itself may lose to trimming, but this one never does (see the file header). */
  appendChange(change: NewChange): number {
    this.sql.exec(
      PROJECT_ROOM_SQL.insertChange,
      change.at,
      change.userId,
      change.clientId,
      change.kind,
      change.documentId,
      JSON.stringify(change.body),
    )
    const seq = this.lastChangeSeq()
    this.sql.exec(PROJECT_ROOM_SQL.insertFirstChange, change.userId, seq)
    return seq
  }

  lastChangeSeq(): number {
    return this.sql.exec<{ seq: number }>(PROJECT_ROOM_SQL.lastChangeSeq)[0]?.seq ?? 0
  }

  /** The last change that touched the records: what a records snapshot must reach. */
  lastRecordsSeq(): number {
    return this.sql.exec<{ seq: number }>(PROJECT_ROOM_SQL.lastRecordsSeq)[0]?.seq ?? 0
  }

  /** Drops change rows before `keepFrom` (the remains brief; see the file header for the
   *  floor `projectRoom.ts` works out before calling this). */
  trimChanges(keepFrom: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.trimChanges, keepFrom)
  }

  clientRef(clientId: string): number {
    return this.sql.exec<{ last_ref: number }>(PROJECT_ROOM_SQL.getClientRef, clientId)[0]?.last_ref ?? 0
  }

  setClientRef(clientId: string, userId: string, ref: number, at: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.putClientRef, clientId, userId, ref, at)
  }

  /** Forgets a client's row once it was last heard from before `before` (the remains brief). */
  trimStaleClients(before: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.trimStaleClients, before)
  }

  // ---- history (S-7) ----------------------------------------------------------------------

  /** The changes after `after`, up to and including `through`, in order. */
  changesAfter(after: number, through: number): ChangeRow[] {
    return this.sql.exec<ChangeRow>(PROJECT_ROOM_SQL.listChangesAfter, after, through)
  }

  /** Everyone who ever changed the project, in the order of their first change, from
   *  `first_change`, which `change` being trimmed never touches (see the file header). */
  peopleInOrder(): string[] {
    return this.sql.exec<{ user_id: string }>(PROJECT_ROOM_SQL.listFirstChange).map((row) => row.user_id)
  }

  /**
   * Each person's colour (`person_color`), with one given now to each of `people` who has none:
   * the people of `first_change` first, in its order, as the history gave colours before S-14,
   * then the others, each the next colour after every colour given.
   */
  personColors(people: Iterable<string>): Map<string, number> {
    const colors = new Map(this.sql.exec<{ user_id: string; color: number }>(PROJECT_ROOM_SQL.listPersonColors).map((row) => [row.user_id, row.color]))
    let next = Math.max(-1, ...colors.values()) + 1
    for (const userId of [...this.peopleInOrder(), ...people]) {
      if (colors.has(userId)) continue
      this.sql.exec(PROJECT_ROOM_SQL.insertPersonColor, userId, next)
      colors.set(userId, next)
      next += 1
    }
    return colors
  }

  insertHistory(row: HistoryRow): void {
    this.sql.exec(PROJECT_ROOM_SQL.insertHistory, row.document_id, row.seq, row.at, row.version, row.records_seq, row.editors, row.name)
  }

  /** A document's versions older than `before`, newest first, at most `limit`. */
  history(documentId: string, before: number, limit: number): HistoryRow[] {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.listHistory, documentId, before, limit)
  }

  namedHistory(documentId: string): HistoryRow[] {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.listNamedHistory, documentId)
  }

  historyRow(documentId: string, seq: number): HistoryRow | null {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.getHistory, documentId, seq)[0] ?? null
  }

  previousHistory(documentId: string, seq: number): HistoryRow | null {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.previousHistory, documentId, seq)[0] ?? null
  }

  lastHistory(documentId: string): HistoryRow | null {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.lastHistory, documentId)[0] ?? null
  }

  setHistoryName(documentId: string, seq: number, name: string | null): void {
    this.sql.exec(PROJECT_ROOM_SQL.setHistoryName, name, documentId, seq)
  }

  // ---- the history merge (G-2) ------------------------------------------------------------

  /** A document's unnamed versions written before `at`, newest first. */
  unnamedHistoryBefore(documentId: string, at: number): HistoryRow[] {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.listUnnamedHistoryBefore, documentId, at)
  }

  /** The version of a document after `seq`, or `null`. */
  nextHistory(documentId: string, seq: number): HistoryRow | null {
    return this.sql.exec<HistoryRow>(PROJECT_ROOM_SQL.nextHistory, documentId, seq)[0] ?? null
  }

  setHistoryEditors(documentId: string, seq: number, editors: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.setHistoryEditors, editors, documentId, seq)
  }

  deleteHistory(documentId: string, seq: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.deleteHistory, documentId, seq)
  }

  /** Some version of this document reads its manuscript snapshot at `version`. */
  historyUsesVersion(documentId: string, version: number): boolean {
    return Number(this.sql.exec<{ n: number }>(PROJECT_ROOM_SQL.historyUsesVersion, documentId, version)[0]?.n ?? 0) > 0
  }

  /** Some version of any document reads the records snapshot at `recordsSeq`. */
  historyUsesRecords(recordsSeq: number): boolean {
    return Number(this.sql.exec<{ n: number }>(PROJECT_ROOM_SQL.historyUsesRecords, recordsSeq)[0]?.n ?? 0) > 0
  }

  /** Every version's document, manuscript snapshot and records snapshot (G-4). */
  historySnapshots(): { document_id: string; version: number; records_seq: number }[] {
    return this.sql.exec<{ document_id: string; version: number; records_seq: number }>(PROJECT_ROOM_SQL.listHistorySnapshots)
  }

  // ---- comment emails (S-9) ---------------------------------------------------------------

  /** Keeps a notice; one already waiting under the same key is left as it is. */
  putNotice(key: string, dueAt: number, authorId: string, body: string): void {
    this.sql.exec(PROJECT_ROOM_SQL.insertNotice, key, dueAt, authorId, body)
  }

  /** When the next notice is due, or `null` when none waits. */
  nextNoticeDue(): number | null {
    const due = this.sql.exec<{ due_at: number | null }>(PROJECT_ROOM_SQL.nextNoticeDue)[0]?.due_at
    return typeof due === 'number' ? due : null
  }

  /** Every notice due by `now`, oldest first. */
  dueNotices(now: number): { seq: number; body: string }[] {
    return this.sql.exec<{ seq: number; body: string }>(PROJECT_ROOM_SQL.dueNotices, now)
  }

  /** The notices due by `now` and kept no later than `seq`: those just sent. */
  deleteNotices(now: number, seq: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.deleteNoticesThrough, now, seq)
  }

  /** The notices due by `now` wait until `until` (their emails could not be worked out yet). */
  postponeNotices(now: number, until: number): void {
    this.sql.exec(PROJECT_ROOM_SQL.postponeNotices, until, now)
  }
}

/** How far behind a client may be and still be sent steps rather than the whole document. */
export const MAX_STEPS_BEHIND = SHARED_PROJECT_LIMITS.maxStepHistory
