-- The copy of what R2 holds (G-4, ADR 0240 §3): every history snapshot and every material's file
-- is written to a second bucket too (`src/backupCopy.ts`). A key deleted from the first bucket, by
-- the history merge or when a project is deleted forever, is written here, and its copy is deleted
-- 30 days later by the daily purge, the same 30 days D1 Time Travel and the projects' own
-- recovery keep. A restore that brings a key back takes its row away, so its copy stays.
--
-- `bucket` is `history` or `files`; `key` is the object's key, the same in both buckets;
-- `deleted_at` is when it left the first bucket, in milliseconds since the epoch, as every time in
-- `0003_shared_projects.sql`. A key deleted again moves to the later time. It holds keys only:
-- a project's id, a document's id and a version's number, never a writer's words.

CREATE TABLE copy_deletion (
  bucket TEXT NOT NULL CHECK (bucket IN ('history', 'files')),
  key TEXT NOT NULL,
  deleted_at INTEGER NOT NULL,
  PRIMARY KEY (bucket, key)
);

CREATE INDEX copy_deletion_due_idx ON copy_deletion(deleted_at);
