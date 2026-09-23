-- Shared projects (S-2, ADR 0236 §1): the list of projects on the server, who is in each
-- and with which role, the invitations sent by email, and the requests for access. The
-- project's content lives elsewhere (one Durable Object per project, S-3); these rows are
-- only who may reach it. No route reads or writes them yet: S-3 to S-8 do. Account
-- deletion (`src/projectsStore.ts`) is the one caller in S-2.
--
-- The app's own convention, as in `0001_pages.sql`: snake_case, every time in
-- milliseconds since the epoch (INTEGER), and no secret stored in the clear (an
-- invitation's token is kept only as its SHA-256 hex digest).
--
-- Roles: `owner`, `editor`, `commenter`, `viewer` (`src/projectRoles.ts` holds what each
-- may do). A project has exactly one owner: its `owner_user_id` and its one `owner` row in
-- `project_member` name the same person, and the partial unique index below refuses a
-- second owner row. Transferring ownership (S-8) changes both in one batch.
--
-- References to "user" (Better Auth's table, `0002_accounts.sql`) have no ON DELETE
-- action on purpose: deleting an account first removes the person's memberships and
-- the projects they own alone (`projectsStore.ts`), so a row left behind by mistake makes
-- the deletion fail rather than leave a project without its owner. The one exception is
-- `invitation.invited_by`, which becomes NULL: an invitation outlives the person who sent it.

CREATE TABLE shared_project (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner_user_id TEXT NOT NULL REFERENCES "user"(id),
  -- Anyone who has the project's link and is signed in: `off`, or the role they get.
  general_access TEXT NOT NULL DEFAULT 'off' CHECK (general_access IN ('off', 'editor', 'commenter', 'viewer')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX shared_project_owner_idx ON shared_project(owner_user_id);

CREATE TABLE project_member (
  project_id TEXT NOT NULL REFERENCES shared_project(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id),
  role TEXT NOT NULL CHECK (role IN ('owner', 'editor', 'commenter', 'viewer')),
  added_at INTEGER NOT NULL,
  PRIMARY KEY (project_id, user_id)
);

CREATE UNIQUE INDEX project_member_one_owner ON project_member(project_id) WHERE role = 'owner';
CREATE INDEX project_member_user_idx ON project_member(user_id);

CREATE TABLE invitation (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES shared_project(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  -- Ownership is never given by invitation; it is transferred between members (S-8).
  role TEXT NOT NULL CHECK (role IN ('editor', 'commenter', 'viewer')),
  invited_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  token_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  accepted_at INTEGER
);

CREATE INDEX invitation_project_idx ON invitation(project_id);
CREATE INDEX invitation_email_idx ON invitation(email);

CREATE TABLE access_request (
  project_id TEXT NOT NULL REFERENCES shared_project(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id),
  created_at INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'granted', 'declined')),
  PRIMARY KEY (project_id, user_id)
);

CREATE INDEX access_request_user_idx ON access_request(user_id);
