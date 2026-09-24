-- Comment emails (S-9, ADR 0236 §1 point 10): which emails about comments each person chose in
-- the studio's Notifications window, as Google Docs' "All comments", "Only yours" and "None"
-- (`reference/shared-projects-grounding-2026-09-23.md` part A §10):
--
--  - `all`: a new comment in a project they own or edit, and every reply and mention below;
--  - `replies`: a reply to a comment of theirs or one they replied to, and a mention of them
--    (Docs' "Only yours"); the choice of anyone with no row here;
--  - `none`: no email about comments.
--
-- `lang` is the language the emails come in (`en` or `ar`), the one the studio sent with the
-- choice. One row per person; the project's object reads it when it sends a comment's email
-- (`src/commentNotices.ts`).
--
-- The reference to "user" has no ON DELETE action, as in `0003`: deleting an account first
-- removes the person's choice with their memberships (`removePersonFromProjects`).

CREATE TABLE notification_choice (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id),
  comments TEXT NOT NULL CHECK (comments IN ('all', 'replies', 'none')),
  lang TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'ar')),
  updated_at INTEGER NOT NULL
);
