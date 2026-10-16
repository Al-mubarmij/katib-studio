-- The note with a request for access (S-16, ADR 0236 §6; `reference/patterns/a-waiting-access-request.md`
-- rows 3 and 11): what the person asking wrote to the owner, kept with the request so the Share
-- dialog shows it to whoever answers, as Docs' review shows "the message you add". Empty for a
-- request with no note, and for every request made before this column. Asking again replaces it.
-- It goes with the request: answered, it stays with the row as the row's state changes; the row
-- goes when the project or the person goes (`0003_shared_projects.sql`).

ALTER TABLE access_request ADD COLUMN note TEXT NOT NULL DEFAULT '';
