-- A shared project in its owner's Trash (S-12, ADR 0236 §1 point 9; the pattern record
-- `docs/studio/reference/patterns/deleting-a-shared-item.md`): the owner moves it to the
-- Trash, and everyone else keeps their access until it is deleted forever, as Google Drive
-- keeps a trashed file open to the people it is shared with. Restore puts it back; Delete
-- forever takes it off the server (`src/sharingRoutes.ts`).
--
-- `trashed_at` is when the owner moved it there, in milliseconds since the epoch, as every
-- time in `0003_shared_projects.sql`; NULL is a project not in the Trash, which every row
-- written before this migration is. Nothing else changes: who may reach a project is still
-- its members and its general access.

ALTER TABLE shared_project ADD COLUMN trashed_at INTEGER;
