-- When each member last opened each page of a shared project (ADR 0259 point 7): what "Changed
-- since" in Catch up is counted from. A member is only ever told their own (`src/catchUpRoutes.ts`).
--
-- One row for a member and a page, about 120 bytes, at most `PAGES_REMEMBERED` a member in one
-- project. The rows go with the membership they hang on: when the member leaves or is removed, when
-- the project is deleted, and when the account is. Someone in by the link alone is no member and has
-- none.

CREATE TABLE page_opened (
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  page_id TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (project_id, user_id, page_id),
  FOREIGN KEY (project_id, user_id) REFERENCES project_member(project_id, user_id) ON DELETE CASCADE
) WITHOUT ROWID;
