-- Somebody invited to some pages of a project, or until a day, or both (ADR 0259 point 10).
--
-- They stand in tables of their own, beside `project_member` and `invitation` and never in both. A
-- server that does not know these tables finds no membership for them and lets them in to nothing, so
-- taking the server back a version closes the project to them and never opens the rest of it.
--
-- `pages` is the choice, as JSON (`readChosen`, `@katib/core/sharedProject/reach`), at most about 8 KB;
-- NULL is the whole project, until the day. `until_day` is the day as it was chosen (`YYYY-MM-DD`) and
-- `until_at` the moment it ends in the project's own time, in milliseconds; both or neither. One of
-- the two limits is always there: a person with neither is in `project_member`.
--
-- A row stays after its day, so the owner can give them another day; it lets nobody in.

CREATE TABLE limited_member (
  project_id TEXT NOT NULL REFERENCES shared_project(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id),
  role TEXT NOT NULL CHECK (role IN ('editor', 'commenter', 'viewer')),
  added_at INTEGER NOT NULL,
  pages TEXT,
  until_day TEXT,
  until_at INTEGER,
  PRIMARY KEY (project_id, user_id),
  CHECK (pages IS NOT NULL OR until_at IS NOT NULL),
  CHECK ((until_day IS NULL) = (until_at IS NULL))
);

CREATE INDEX limited_member_user_idx ON limited_member(user_id);

-- The same, for an address nobody has signed in with yet.
CREATE TABLE limited_invitation (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES shared_project(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('editor', 'commenter', 'viewer')),
  invited_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  accepted_at INTEGER,
  pages TEXT,
  until_day TEXT,
  until_at INTEGER,
  CHECK (pages IS NOT NULL OR until_at IS NOT NULL),
  CHECK ((until_day IS NULL) = (until_at IS NULL))
);

CREATE INDEX limited_invitation_project_idx ON limited_invitation(project_id);
CREATE INDEX limited_invitation_email_idx ON limited_invitation(email);

-- When they last opened each page, as `page_opened` has it for a member (0013).
CREATE TABLE limited_page_opened (
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  page_id TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (project_id, user_id, page_id),
  FOREIGN KEY (project_id, user_id) REFERENCES limited_member(project_id, user_id) ON DELETE CASCADE
) WITHOUT ROWID;

-- The number of the last list of the project's people its object was told (`accessTold`). Two lists may
-- arrive in the other order; the object passes over the one with the lower number.
ALTER TABLE shared_project ADD COLUMN access_number INTEGER NOT NULL DEFAULT 0;
