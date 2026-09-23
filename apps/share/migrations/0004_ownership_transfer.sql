-- Transferring ownership (S-8, ADR 0236 §1 point 9): the owner asks a member to become the
-- owner, and the transfer waits here until that person accepts or declines it, or the owner
-- cancels it. Google Docs is the precedent: on a personal account the new owner gets an email
-- and must accept (`reference/shared-projects-grounding-2026-09-23.md` part A §2).
--
-- One transfer at a time per project: the project's id is the key, so asking again replaces
-- the one waiting. It goes with its project (ON DELETE CASCADE). Accepting changes
-- `shared_project.owner_user_id` and the two `project_member` rows in one batch
-- (`src/projectsStore.ts`), as `0003_shared_projects.sql` says a transfer does.
--
-- The two references to "user" have no ON DELETE action, as in `0003`: deleting an account
-- first removes every transfer to or from the person (`removePersonFromProjects`).

CREATE TABLE ownership_transfer (
  project_id TEXT PRIMARY KEY REFERENCES shared_project(id) ON DELETE CASCADE,
  from_user_id TEXT NOT NULL REFERENCES "user"(id),
  to_user_id TEXT NOT NULL REFERENCES "user"(id),
  created_at INTEGER NOT NULL
);

CREATE INDEX ownership_transfer_to_idx ON ownership_transfer(to_user_id);
CREATE INDEX ownership_transfer_from_idx ON ownership_transfer(from_user_id);
