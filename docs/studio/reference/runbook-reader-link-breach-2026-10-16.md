# Runbook: a sent page's link leaks or is misused

_ADR 0235 L-4, roadmap row road-0b. What the owner does when a link from Send a page reaches someone it should not, or a page is not what the studio is for. Only the owner runs these steps: each needs the owner's wrangler login, run from `apps/share`. Checked on 2026-10-16 against `pagesRoutes.ts`, `pagesCore.ts`, `pagesStore.ts`, `index.ts` and `wrangler.jsonc`. The SQL was run on a local D1 with migrations 0001 to 0011 (wrangler 4.133), the wrangler flags were read from `--help`, and nothing was run on the live server. The walk on the live server is open._

## What the server holds

| What | Where | Notes |
|---|---|---|
| The page's file | R2 `katib-share-pages`, key `pages/<id>.html` | No copy, no earlier versions. Deleting the key is final. |
| One row a page | D1 `katib-share`, table `pages` | `for_whom`, dates in milliseconds, `open_count`, `last_opened_at`, `taken_back_at`. |
| Its comments | D1, table `comments` | Text, the name the reader typed, a time. |
| Creation counts | D1, table `creations` | A hash of the sender's IP address for each hour, kept 48 hours. |
| The link and the owner key | nowhere | Only their SHA-256 hashes (`read_hash`, `owner_hash`). The owner key is in the writer's browser. |

You cannot call the take-back or delete routes: they need the writer's owner key. You work in D1 and R2 yourself, and the server reacts as if the writer had pressed the button.

The server does not know who sent a page (no account, no address), who read it (a name typed in a comment is all there is), or when each open was. It keeps the count and the last open.

## 1. One page

If the writer can be reached and the page is theirs, they can press Delete in Send a page. That does steps 2 to 5 with their own key. Use these steps when they cannot, or when you must act first.

1. Find the page. The token is the part of the link after `/p/`.
   `printf '%s' '<token>' | shasum -a 256 | cut -d' ' -f1`
   `npx wrangler d1 execute katib-share --remote --command "SELECT id, for_whom, datetime(created_at/1000,'unixepoch') AS created, datetime(expires_at/1000,'unixepoch') AS expires, datetime(taken_back_at/1000,'unixepoch') AS taken_back, open_count, datetime(last_opened_at/1000,'unixepoch') AS last_opened, (SELECT COUNT(*) FROM comments WHERE page_id = pages.id) AS comments FROM pages WHERE read_hash = '<the hash>'"`
   Write down `id`. Times are UTC. With no link, list the latest: the same select without `WHERE`, ending `ORDER BY created_at DESC LIMIT 20`.
2. Take it back. D1 first, then the file, as the take-back route does.
   `npx wrangler d1 execute katib-share --remote --command "UPDATE pages SET taken_back_at = CAST(strftime('%s','now') AS INTEGER) * 1000 WHERE id = '<id>' AND taken_back_at IS NULL"`
   `npx wrangler r2 object delete katib-share-pages/pages/<id>.html --remote`
3. Check from the reader's side. Both answer 410:
   `curl -s -o /dev/null -w "%{http_code}\n" https://share.katibstudio.com/p/<token>`
   `curl -s -o /dev/null -w "%{http_code}\n" https://share.katibstudio.com/p/<token>/comments`
4. Look at its use. Step 1's answer has the opens and the comment count. For when the comments came:
   `npx wrangler d1 execute katib-share --remote --command "SELECT COUNT(*) AS comments, datetime(MIN(created_at)/1000,'unixepoch') AS first, datetime(MAX(created_at)/1000,'unixepoch') AS last FROM comments WHERE page_id = '<id>'"`
   Leave the comment text alone; it is the writer's. More opens than the writer expects means someone else opened it.
5. Let the writer take the comments first, if they can be reached. The server still gives their key a taken-back page's comments (`getCommentsForOwner` does not look at `taken_back_at`), and the studio brings them in when they open Send a page. Skip this when the page is not a writer's.
6. Delete what is stored. Comments first, as `deletePageAndComments` does:
   `npx wrangler d1 execute katib-share --remote --command "DELETE FROM comments WHERE page_id = '<id>'; DELETE FROM pages WHERE id = '<id>'"`
   The link now answers 404 in place of 410. The row leaves the writer's list the next time they open Send a page.
7. Check part 4.

A page the studio did not make (someone using the open create route to host a file): the same steps, with no writer to tell. Pages carry no sender, so find its neighbours by time or `for_whom`: `… FROM pages WHERE created_at >= <ms> ORDER BY created_at`, with `node -e "console.log(Date.parse('2026-10-16T09:30:00Z'))"` for the milliseconds. One address can make 20 pages an hour. More than a handful: part 2.

## 2. Many pages, or the server reached

1. Stop every page being served, at once:
   `npx wrangler d1 execute katib-share --remote --command "UPDATE pages SET taken_back_at = CAST(strftime('%s','now') AS INTEGER) * 1000 WHERE taken_back_at IS NULL"`
   Every `/p/` link and its comments now answer 410. Add `AND created_at >= <ms>` to take back only the pages made since a time. Check one link as in part 1, step 3.
2. New pages cannot be stopped without a deploy (gap 1). Until then each address can make 20 an hour, and a new page is served.
3. Rotate secrets. The pages routes read none: a link's secrets are its own token and owner key, and the only way to change one is to take the page down and have the writer send it again. The server's own secrets, which a reached server has shown, are:
   - `npx wrangler secret put ADMIN_KEY`
   - `npx wrangler secret put HEALTH_KEY`, then the same value in `cd apps/monitor && npx wrangler secret put HEALTH_KEY`, or the monitor's check fails
   - `npx wrangler secret put BETTER_AUTH_SECRET`: every signed-in writer is signed out and signs in again with a code
   - `GOOGLE_CLIENT_SECRET`: rotate it in Google's console first, then `npx wrangler secret put GOOGLE_CLIENT_SECRET`
   Each takes a long random value kept in the password manager. If the way in was a bad deploy, roll back first (restore runbook, part 6). If the Cloudflare account itself was reached, change its password and end its sessions in the dashboard; that is outside this runbook.
4. Delete every page's file. The keys come from D1, so this goes before step 5:
   `npx wrangler d1 execute katib-share --remote --json --command "SELECT object_key FROM pages" 2>/dev/null | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>JSON.parse(s)[0].results.forEach(r=>console.log(r.object_key)))" | xargs -I{} npx wrangler r2 object delete "katib-share-pages/{}" --remote`
   It makes one call a key. Then Dashboard ▸ R2 ▸ `katib-share-pages` ▸ Objects: whatever is still listed has no row (a create that stopped half way); delete it there.
5. Delete the rows. When only a link leaked, you may stop at step 1 and keep the rows: the writers can still bring their comments in for 30 days, and the daily purge deletes the rows then. When the server was reached, delete them now:
   `npx wrangler d1 execute katib-share --remote --command "DELETE FROM comments; DELETE FROM pages; DELETE FROM creations"`
   Comments no writer has brought in are gone. Do not restore D1 to a time before this (restore runbook, part 4): it brings every row back.
6. If you deployed, run both smoke runs named in `apps/share/wrangler.jsonc`. The pages run makes one page and deletes it.
7. Check part 4.

## 3. Telling people

1. You can reach only the person who reported it. The server holds no address for anyone who sent or read a page, and a page is sent without an account, so no page leads to one.
2. The privacy page ("A page you send") promises this, and what you do must keep it:
   - the page is deleted when its link ends;
   - its comments and the record of who it was for and when it was opened are deleted 30 days after that;
   - Delete deletes the page and its comments at once, and the backups can keep its comments and record for up to 30 days;
   - opens are counted, and a hash of the sender's IP address is kept 48 hours;
   - the list of links stays in the browser that made them.
   It promises nothing about telling anyone. Part 1 step 2 ends the link, so the 30 days start then. When a writer asks for it gone, do step 6 as well.
3. The writer, when you know who they are (they may write to hello@katibstudio.com): the page, when it was taken down, how many times it was opened, whether its comments are in their document or went with it, and that Create link in Send a page makes a new one. For example:
   "The link you sent from Katib Studio for <for_whom> was <shared beyond the people you meant / misused>. It was closed on <date>. It had been opened <n> times, last on <date>. Your document is as you left it. Your comments from that page <are in your document / were deleted with it>. To send the page again, open Send a page and choose Create link."
4. Their readers: only the writer can tell them. A reader who follows the old link sees "This page is no longer available.", or "There is no page here." once the row is deleted.
5. The server reached: writers with accounts have an address in D1 (`SELECT email FROM "user"`), and you write to them from hello@katibstudio.com. People who sent a page have none. A notice on katibstudio.com is a change to `apps/web` and a deploy of the site (CLAUDE.md, Deploy).

## 4. Checking afterwards

1. Nothing left in D1. For one page, `SELECT (SELECT COUNT(*) FROM pages WHERE id = '<id>') AS pages, (SELECT COUNT(*) FROM comments WHERE page_id = '<id>') AS comments`. For all: `SELECT (SELECT COUNT(*) FROM pages) AS pages, (SELECT COUNT(*) FROM comments) AS comments, (SELECT COUNT(*) FROM creations) AS creations`. Run either with `npx wrangler d1 execute katib-share --remote --command "…"`. Every count is 0. D1's Time Travel still holds the deleted rows for 30 days (restore runbook); only a restore by someone with your login reaches them.
2. Nothing left in R2. One page: `npx wrangler r2 object get katib-share-pages/pages/<id>.html --remote --pipe` prints no page. All: Dashboard ▸ R2 ▸ `katib-share-pages` ▸ Objects is empty. The bucket is private: `npx wrangler r2 bucket dev-url get katib-share-pages` says disabled and `npx wrangler r2 bucket domain list katib-share-pages` lists none.
3. The logs. Dashboard ▸ Workers ▸ katib-share ▸ Logs. A line holds the place that failed, a project's id, and an error's name and code, never text a writer wrote (G-3, `failureLog.ts`). Request lines are off (`invocation_logs: false`), so nothing says who opened a link. Search the logs for the link's token: no line is expected. Search `scheduled purge`: a line there is a failed daily purge, and none means it ran clean at 03:00 UTC.
4. The server is up: `curl -s "https://share.katibstudio.com/health?key=$HEALTH_KEY"` answers 200 with `"ok":true` and each of `d1`, `object`, `history` and `pages` as `"ok"`, with the key you now hold.

## Gaps

1. **No way to stop every page being created or served without a deploy.** Part 2 step 1 stops existing links at once, but new pages can be made, at 20 an hour an address, until a deploy. Today the stop is a deploy of an early return at the top of `handlePagesRequest` (`apps/share/src/pagesRoutes.ts`). Smallest fix: a secret read on each request, set with `npx wrangler secret put`, that makes `POST /api/pages` and `/p/*` answer 503 while it is set. Not built.
2. **No take-back route for you.** One page is four commands and every page is a loop, because the owner key is the writer's alone. A route behind `ADMIN_KEY`, like the restore route, would shorten it. Build it only if this runbook is used often.
3. **No record of who opened or who sent.** The server keeps a count and the last time, and no sender. That is what the privacy page says it keeps. Nothing to fix.
4. **Wrangler cannot list a bucket,** so leftovers in `katib-share-pages` are found in the dashboard only (part 2, step 4).
