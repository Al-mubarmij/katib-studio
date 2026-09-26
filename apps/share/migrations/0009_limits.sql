-- Limits on use (G-2, ADR 0240 point 4, as ADR 0248 amends it): what each person causes the
-- studio's address to send, how many of their projects they first share with someone else in
-- an hour, and how much the projects they own hold. Counted in hourly buckets, as `creations`
-- counts the reader's link (`0001_pages.sql`, `pagesCore.ts`), and trimmed by the daily
-- purge after 48 hours (`src/limits.ts`).
--
-- `sent_by_person`: each invitation, access request and ownership offer a person sends, one per
-- address (GitHub's 50 in any 24 hours in an account's first month, 500 after).
-- `shared_by_person`: each project a person owns that someone else is first added to (the
-- studio's own 20 an hour). A project moved to the account at sign-in, with only its owner in
-- it, is never counted (ADR 0248 point 9).
-- `shared_project.first_shared_at`: when someone other than the owner was first added, NULL
-- until then, so a project is counted once.
-- `shared_project.bytes`: what the project holds on the server, its object's storage and its
-- history in R2, written by the object at each history write; the owner's 15 GB is the sum
-- over the projects they own. Every time is milliseconds since the epoch, as in
-- `0003_shared_projects.sql`; an hour is `floor(ms / 3600000)`.

CREATE TABLE sent_by_person (
  user_id TEXT NOT NULL,
  hour INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, hour)
);

CREATE TABLE shared_by_person (
  user_id TEXT NOT NULL,
  hour INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, hour)
);

ALTER TABLE shared_project ADD COLUMN first_shared_at INTEGER;
ALTER TABLE shared_project ADD COLUMN bytes INTEGER NOT NULL DEFAULT 0;

-- A project already shared with someone before this migration was first shared then, and is not
-- counted again.
UPDATE shared_project SET first_shared_at = created_at
  WHERE (SELECT COUNT(*) FROM project_member m WHERE m.project_id = shared_project.id) > 1
     OR EXISTS (SELECT 1 FROM invitation i WHERE i.project_id = shared_project.id);
