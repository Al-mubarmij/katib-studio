# ADR 0240 — Running the service: told when it fails, a restore that has been tried, a version on the wire, limits on use, and every passage in its language

- **Status:** Accepted (2026-09-25). The owner's go, "continue do all of what you said", on fixing the unmapped pass's first five findings as one unit before S-11's walk. The three numbers the design leaves to the owner (point 4) are decided as recommended, under ADR 0223 §3: the owner overturns any by a line. Amended by ADR 0248 (2026-09-26): the hourly cap on sharing counts a project when someone else is first added, never the move at sign-in. Amended by ADR 0249 (2026-09-26): point 4's limits are re-sized to products of the studio's own size (1 GB, 25 MB a file, 20 people, 50 invitations a day, versions 30 days then the named ones).
- **Date:** 2026-09-25
- **Numbering:** 0240, claimed on the `adr-numbers` ledger from the branch `unit/running-the-service` before this ADR was written (ADR 0185).
- **Builds on:** ADR 0236 (shared projects on the server; §5 sign-in open to everyone), ADR 0235 (the relay and its L-1 pages), ADR 0113 (the update prompt), ADR 0164 (the hand-off page's `lang`), ADR 0237 (every surface copies a pattern record), ADR 0046 (one pattern, one guard).
- **Answers:** the unmapped pass's RS-1, RS-2, D-1, RS-3 and J-3 (`reference/research-2026-09-25-unmapped-untapped.md`).
- **Evidence:** `reference/service-gaps-design-2026-09-25.md`, a grounding pass on the five, with every number and word from a named source and what it could not settle marked "not found"; its brief beside it.

## Context

Since 2026-09-24 anyone can sign in, and the server holds other people's writing. The unmapped pass found five things a running service needs and nothing records. Nobody is told when the server fails. Nothing is backed up by the studio, and no restore has been tried. The shared-project wire and its stored checkpoints carry no version, so the first change to the document model would break open projects. Nothing limits how many invitations one person sends from the studio's address, or how much a person stores. And the page never says an Arabic passage is Arabic, a WCAG Level A miss that ADR 0164 fixed on the hand-off page only.

## Decision

1. **D-1, a version on the wire and on what is stored.** `CANVAS_SCHEMA_VERSION` and `SHARED_PROJECT_PROTOCOL` in core, guarded by a snapshot test. The socket address carries `?protocol=`. The server closes a tab that is too old with code 4426, and that code runs the service worker's update and the existing "A new version of Katib Studio is ready." notice (ADR 0113). A tab newer than the server gets 4503. Stored checkpoints, history snapshots and device copies carry the schema version and are upgraded as they are read. The server deploys before the app. The refusal `storage-full` joins `REFUSAL_REASONS` in this step, so the limits of point 4 need no second raise.
2. **RS-1, told when it fails.** Workers Logs on for `apps/share` and `apps/web`, kept 7 days on the Workers Paid plan. `/health` behind a key checks a D1 read and write, one Durable Object round trip and both R2 buckets. A new `apps/monitor` Worker runs every 5 minutes on a Cron Trigger and emails `hello@katibstudio.com` once when the server goes down and once when it comes back, through the Email Service binding `apps/share` already uses. The owner adds Cloudflare's Incident Alerts in the dashboard. No status page now.
3. **RS-2, a restore that has been tried.** D1 Time Travel and the Durable Objects' point-in-time recovery, 30 days each, stay the backups of those stores. Every signed-in project is one object (ADR 0248), so the recovery covers a writer's own projects and shared ones alike. R2 has no point-in-time recovery, so the history snapshots and the materials' files each gain a copy bucket in another R2 location. A copy is on once the owner has made its bucket and its binding is added back (A30); until then the server writes the first bucket alone, as before. A key deleted from the first bucket keeps its copy for 30 days (`copy_deletion`, migration 0010), then the daily purge deletes it. An owner-only route, `POST /admin/projects/:id/restore` behind `ADMIN_KEY`, takes one project's object back to a time in the last 30 days, or to the bookmark an earlier answer gave, and brings back from the copies what the restored project names. The runbook, `reference/runbook-restore-2026-10-16.md`, holds two rehearsals, a D1 restore into a scratch copy and one project restored, and the steps for a writer's request, a bad deploy and a lost bucket. S-11's stop line gains the rehearsal. A material deleted for good (ADR 0259 point 2) is held by the same recovery, and by the copy bucket once it is on, for up to 30 days more, and its window says so; a project restored to a time before that act has the material again, and it is deleted again by hand. The privacy and terms pages say backups can keep a deleted project or account for up to 30 days. The D1 export holds Google sign-in tokens, so the runbook deletes it after the rehearsal.
4. **RS-3, limits on use, never on who may sign up.**
   - **Invitations:** a person may send 50 in any 24 hours (ADR 0249). An access request and an ownership offer each count as one. There are 50 addresses per Send.
   - **Projects:** a project holds up to 20 people and 20 waiting invitations, Obsidian's shared-vault figure (ADR 0249). A person may share 20 projects in an hour, counted when someone else is first added, the studio's own cap for the reader's link.
   - **Storage:** 1 GB across the projects a person owns, writing, versions and files together, Obsidian Sync's and Craft's figure; a file is at most 25 MB (ADR 0249).
   - **Version history:** every version is kept for 30 days, then only the named ones, which count toward the 1 GB (Obsidian Sync's month; ADR 0249).
   - **When a limit is reached,** the words come from Drive and Notion through a pattern record, `reference/patterns/a-limit-on-use.md`. The terms page gains a Limits section. Typing in an existing document is never refused for storage.
   - **Not counted:** comment emails go only to people already in a project, who can turn them off.
5. **J-3, every passage in its language.** ADR 0164's script rule moves into core as `languageOfText`. The canvas marks each paragraph, the title and each heading's text with `lang` through ProseMirror decorations, so nothing is stored and nothing crosses the wire. `<Bidi>` and a new `autoDir()` bring the same rule to every other surface that shows the writer's words, and say its direction with it (ADR 0243 point 6); a field takes `fieldDir()`. A translation's cells use its own language code. A guard fails on any bare `dir="auto"` on writer text. An element that reads its own direction holds the words itself, with no `<Bidi>` around them (2026-12-23): `dir="auto"` does not read inside a `<bdi>`, so the two together set an Arabic paragraph from the left. The same guard fails on that pair.

## Units

| # | Unit | State |
|---|---|---|
| G-1 | D-1, with `storage-full` in the refusals | landed 2026-09-25 |
| G-2 | RS-3, the limits, the record for their words, the terms page; the cap on sharing counts a project when someone else is first added (ADR 0248) | landed 2026-09-26 |
| G-3 | RS-1, the logs, the deep `/health`, `apps/monitor` | landed 2026-09-25 |
| G-4 | RS-2, the history copy, the restore route, the runbook, the two page sentences; the materials' files copied too (ADR 0249) | landed 2026-10-16 |
| G-5 | J-3, `lang` on every passage | landed 2026-09-25 |

Each unit is built in its own worktree and checked before it lands. The deploy steps (migrations `--remote`, the two copy buckets, the secrets `HEALTH_KEY` and `ADMIN_KEY`, the monitor's namespace and deploy) are the main session's. The dashboard's Incident Alerts and the rehearsal's sign-off are the owner's.

## Stated limits

- No test opens a real screen reader; the evidence for J-3 is the attribute in the page, which is what WCAG 3.1.2 asks. Spell check follows `lang` in Firefox for a text field. Inside the canvas's one editing host, and in Chrome and Safari, that is not confirmed.
- Whether a Durable Object's storage stays recoverable for 30 days after it is deleted is not documented by Cloudflare. The rehearsal settles it for this account.
- The objects' recovery cannot run in local development, so the tests run the restore route against a stand-in that keeps the object's database at each moment. The live rehearsal is the first run of Cloudflare's own calls.
- Email Service's daily quota for this account is not published.
- The alert reaches `hello@` only if that mailbox receives mail. The first forced alert proves it.

## Consequences

The server can be watched, restored and changed without breaking an open project, and nobody can use the studio's address to send spam. The terms and privacy pages say what the server keeps and for how long. S-11's walk gains the restore rehearsal. The history merge changes S-7's promise; S-14 carries it into version history's own words.
