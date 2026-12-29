# Runbook: restoring the server

_ADR 0240 §3 (G-4). How the owner gets the studio's server data back, and the rehearsals that prove each way works. The design and its sources are in `service-gaps-design-2026-09-25.md`, RS-2. Only the owner runs these steps: each needs the owner's wrangler login, and the project steps need `ADMIN_KEY`._

## What is kept, and for how long

| What | Where | Kept back | How it comes back |
|---|---|---|---|
| Accounts, sessions, members, invitations, the list of projects | D1 `katib-share` | 30 days, D1 Time Travel, always on | the whole database, in place (part 4) |
| Each project's writing, records, change log and list of versions | the project's Durable Object | 30 days, the object's own recovery, always on | one project, in place, by the restore route (part 5) |
| Version history snapshots | R2 `katib-project-history` | a copy in `katib-project-history-copy` | read from the copy by themselves; a deleted one's copy stays 30 days |
| Materials' files | R2 `katib-material-files` | a copy in `katib-material-files-copy` | the same |
| Reader's-link pages | R2 `katib-share-pages` | nothing: the writer sends the page again | none |

Every signed-in project lives in its own Durable Object, so part 5 covers a writer's own projects and shared ones alike. Each device the writer signs in on also keeps every project's writing (ADR 0248 point 1).

The copies cost the same bytes again at R2's $0.015 a GB-month, and one more write for each snapshot and file. The sizing pass (`server-cost-sizing-2026-09-26.md`) puts the history copy at about $0, $0.15 and $14 a month at 100, 1,000 and 10,000 writers who write an hour every day. The files copy costs what the files cost: at most $1.35, $15 and $150 a month if every writer filled their 1 GB with files. D1's rows for deleted keys are inside the plan.

## 1. Setting up, once

The server runs without its copies until they exist: a deploy that names a bucket not yet made fails, so `apps/share/wrangler.jsonc` keeps the two copy bindings in a comment. Until step 5, version history and files are kept in their first buckets only, and the restore route uses the projects' own 30 days alone. Run from `apps/share`:

1. The first deploy, with no copy: `pnpm exec wrangler d1 migrations apply katib-share --remote` (migration 0010), `npx wrangler secret put ADMIN_KEY` with a long random value kept in the password manager with the other secrets, then `npx wrangler deploy` and both smoke runs named in `apps/share/wrangler.jsonc`. The logs say `{ copy: 'off' }` once for each bucket.
2. Find each first bucket's location: `npx wrangler r2 bucket info katib-project-history` and `npx wrangler r2 bucket info katib-material-files`. Each prints `location`.
3. Make each copy in another location (`weur`, `eeur`, `apac`, `wnam`, `enam` or `oc`), so one location's failure cannot take both:
   `npx wrangler r2 bucket create katib-project-history-copy --location <another>`
   `npx wrangler r2 bucket create katib-material-files-copy --location <another>`
4. In `apps/share/wrangler.jsonc`, move the two bindings out of the comment under `r2_buckets` into the list, and commit.
5. `npx wrangler deploy` again, then both smoke runs. From now on every snapshot and file is written to both buckets, and `{ copy: 'off' }` no longer shows in the logs.
6. Optional: fill the copies with what was written before step 5. Dashboard ▸ R2 ▸ Data migration (Super Slurper), from `katib-project-history` to `katib-project-history-copy` with "Skip", and the same for the files. Without it, the copies hold only what is written after step 5.

When a deploy raises the protocol (ADR 0240 §1), the server deploys first and the app second.

When it brings a migration, the migration is first of all: `pnpm exec wrangler d1 migrations apply katib-share --remote`, then the server, then the app. The server that is running does not mind tables it does not know; the new one opens no project without them (C9-12's is 0014).

## 2. Rehearsal: D1 into a scratch copy

Tried on 2026-10-16 with `--local` in place of `--remote` (wrangler 4.133), on a database with migrations 0001 to 0010 applied and one account, one project, one member and one `copy_deletion` row: the scratch copy read back the same counts, and `migrations list` on it had nothing to apply, since the export carries the `d1_migrations` table. Run it on the live database once, at a quiet hour: the export stops other requests while it runs.

1. `npx wrangler d1 time-travel info katib-share`, and write down the bookmark it prints.
2. `npx wrangler d1 export katib-share --remote --output=/tmp/katib-share-<date>.sql`
3. `npx wrangler d1 create katib-share-scratch`, then `npx wrangler d1 execute katib-share-scratch --remote --file=/tmp/katib-share-<date>.sql`
4. Count the rows on both, and compare:
   `npx wrangler d1 execute katib-share --remote --command "SELECT (SELECT COUNT(*) FROM \"user\") AS users, (SELECT COUNT(*) FROM shared_project) AS projects, (SELECT COUNT(*) FROM project_member) AS members, (SELECT COUNT(*) FROM invitation) AS invitations, (SELECT COUNT(*) FROM access_request) AS requests, (SELECT COUNT(*) FROM notification_choice) AS choices"`
   and the same command with `katib-share-scratch`.
5. Try Time Travel on the scratch copy, never on the live one. Note the time (`date -u +%Y-%m-%dT%H:%M:%SZ`), run `npx wrangler d1 execute katib-share-scratch --remote --command "DELETE FROM project_member"`, then `npx wrangler d1 time-travel restore katib-share-scratch --timestamp=<the time noted>`, and count again: the members are back.
6. `npx wrangler d1 delete katib-share-scratch`, and delete the `.sql` file. It holds every account's email address and the Google sign-in tokens.

## 3. Rehearsal: one project restored

The restore runs in place, so the rehearsal uses a project made for it.

1. Signed in with a test account on app.katibstudio.com, make a project named "Restore rehearsal", type "Sentence A.", and close the project, which writes a version. Its id is the `project=` part of its address. Note the time in milliseconds: `node -e "console.log(Date.now())"`.
2. Open it again, type "Sentence B.", and close it.
3. Restore it to the time noted:
   `curl -X POST https://share.katibstudio.com/admin/projects/<id>/restore -H "Authorization: Bearer $ADMIN_KEY" -H "Content-Type: application/json" -d '{"at": <the time noted>}'`
   The answer is `{"undo": "...", "broughtBack": {...}}`. Keep the `undo` bookmark.
4. In a fresh tab, open the project: "Sentence A." is there and "Sentence B." is not, and Version history ends at the time noted.
5. Put it back: the same call with `-d '{"bookmark": "<undo>"}'`. "Sentence B." is back.
6. Check the copy: `npx wrangler r2 object get katib-project-history-copy/<id>/documents/<document id>/<version>.json --remote --pipe` prints the same as the same key in `katib-project-history`. Dashboard ▸ R2 ▸ the bucket ▸ Objects lists the keys under `<id>/`.
7. Delete the project forever from the Trash. The copy still holds `<id>/` for 30 days, then the daily purge removes it.

If the answer is a 500 with `"broughtBack": null`, the project is restored but the copy was not read back. Run the same call again; it does nothing twice.

## 4. When the database itself is wrong

A bad deploy or a mistaken command damaged D1. Restoring D1 is for the whole database and runs in place: every change since the time chosen is lost, for everyone, including new accounts.

1. `npx wrangler d1 time-travel restore katib-share --timestamp=<RFC3339 time before the damage>`
2. Keep the bookmark it prints: `npx wrangler d1 time-travel restore katib-share --bookmark=<it>` undoes the restore.

## 5. When a writer asks for a project back

1. Ask for the project's id (the `project=` part of its address) and the time it was last right. Convert the time: `node -e "console.log(Date.parse('2026-10-16T09:30:00Z'))"`.
2. Run part 3's call with `{"at": ...}`. Everyone in the project is closed out and rejoins it as it was.
3. Tell the writer, and keep the `undo` bookmark until they say it is right.

What it does not roll back: D1, so the project keeps its people as they are now; and R2, where versions written after that time stay as keys nothing names, deleted with the project.

A project deleted forever has also lost its rows in D1, so it cannot be opened after part 3 alone. Bringing it back means part 4 too, to just before it was deleted, with that part's cost for everyone. Do it only when the deletion was minutes ago.

## 6. When a bad deploy damaged projects

1. Roll the server back: `npx wrangler deployments list`, then `npx wrangler rollback <the version before>`. The migration stays.
   - Back past a raised protocol (ADR 0240 §1), put the app back too, by the same two commands run from the repository's root, and push nothing to `main` until it is mended, since a push builds the app again. With only the server back, no studio on the newer protocol can sync, whoever its writer is: it works offline, asks again every minute, and sends what waits when the server is forward again or its app is back. C9-12 raised it to 13; the app before it opens the same data on the device.
   - Back past C9-12, whoever has some pages or a last day is let in to nothing until the server goes forward again; their places are kept.
   - That server cannot delete the account of somebody with a row in `limited_member`: the database refuses it. For that person first: `npx wrangler d1 execute katib-share --remote --command "DELETE FROM limited_member WHERE user_id = '<their id>'"`.
2. If D1 was damaged, part 4.
3. Each damaged project, part 5 with a time before the deploy. The Workers Logs lines `project-restore`, `history-from-copy` and `files-from-copy` (dashboard ▸ Workers ▸ katib-share ▸ Logs) show what the server had to read from the copies.

## 7. When a whole bucket is lost

Version history and files are read from the copy by themselves, one key at a time, and written back as they are read. To fill a lost first bucket at once: make it again with the same name, then Dashboard ▸ R2 ▸ Data migration from the copy to it, with "Skip".
