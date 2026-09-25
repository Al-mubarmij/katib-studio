-- A shared project's type in each person's list (S-12b, ADR 0236; the pattern record
-- `docs/studio/reference/patterns/a-shared-item-in-the-file-list.md`, row 5: Drive lists each
-- shared file with "The document type."), so a card in the library shows its type on a device
-- where the project was never open.
--
-- `project_type` is the id of the studio's project type (`metadata.projectTypeId` on the
-- project's own record), read from what the studio sent when it shared the project
-- (`POST /api/projects`, `src/projectRoutes.ts`). The studio turns it into the type's name.
-- NULL is a project whose record named no type, and every row written before this migration;
-- the studio then reads the type from its own copy of the project, as it did before.

ALTER TABLE shared_project ADD COLUMN project_type TEXT;
