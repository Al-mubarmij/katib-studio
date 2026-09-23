# The reader's link in the studio (L-2) — the pinned brief (2026-09-23)

**Written 2026-09-18 by the main session (Fable 5.1) for the L-2 builder of ADR 0235, and put on
disk on 2026-09-23 so the next session hands it out as it stands.** The builder that took it on
2026-09-18 read for two hours and wrote nothing before the session ended; L-2 is unstarted. The
design below is pinned by ADR 0235 §1, §5 and §6 and by `readers-link-grounding-2026-09-17.md`.
Only the report path changes per session: give the builder the current session's scratchpad.

---

You are a BUILD agent for Katib Studio, working in an isolated git worktree of the repository
(pnpm monorepo: apps/studio, apps/share, packages/core, packages/packs). First line of your
report: your own model name exactly as your system prompt gives it.

HARD RULES: you do ALL reading and searching yourself with Read, Grep and Bash; you spawn NO
agents and NO tasks of any kind (earlier agents that did so hung and lost their runs). Create
your report file within your first ten minutes and append to it after every step. `pnpm install`
first; never `npm install`. No new dependencies. No dev server, no browser, no wrangler, no git
commit, no `git stash`. Write to disk as you go. Report to: `<the session's scratchpad>/build-L-2-report.md`.

## The unit: L-2 of ADR 0235, the reader's link IN THE STUDIO

Read `docs/studio/decisions/0235-the-live-session.md` first. The owner's words: "there's a link
sent for coworking and link for the editor to read and comment, those are different, we don't
want to make users now and levels of auth so we can generate two links". The SERVER side is
built and live (unit L-1, commit 65f23bcb; `apps/share/src/pagesRoutes.ts`, `pagesCore.ts`; the
wire contract and the anchor capture in `packages/core/src/handoffPage.ts`, imported as
`@katib/core/handoffPage`; the public origin `https://share.katibstudio.com`). You build the
writer's side: making a reader's link from the Hand off page, seeing the links made and their
state, taking one back. Getting the comments back onto the page is the NEXT unit (L-3), not
yours; but store what it needs.

## Read, in this order

`docs/studio/reference/readers-link-grounding-2026-09-17.md` (sections A, B, C, F: it maps every
file you will touch, with line numbers, and names the words already taken);
`packages/core/src/handoffPage.ts` and its test (the request and response shapes,
`HANDOFF_PAGE_LIMITS`); `apps/share/src/pagesRoutes.ts` (the routes, CORS, the
`Authorization: Bearer <ownerKey>` rule) and `apps/share/scripts/smoke-pages.mjs` (a client's
whole flow, in plain code); `packages/core/src/deliverableExports.ts` (`editorHandoffHtml`) and
`packages/core/src/publish.ts` (how the packet's serializers are wired);
`packages/packs/src/publishRecipes.ts` (`turnoverPresets`);
`apps/studio/src/pages/editor/publish/PublishView.tsx` (the Hand off page: how a preset is
chosen, how Download builds its bytes, the unsaved-document handling); one neighbouring store in
`apps/studio/src/shared/persistence/` named by the grounding as the template, and
`verifiedLocalStore.ts`; `apps/studio/src/app/{vocabulary,patterns,precedents,startupChunks}.test.ts`
and `apps/studio/.size-limit.json`; `apps/studio/src/pages/cowriting/CoWritingWindow.tsx` and
`apps/studio/src/features/cowriting/cowriting.css` (the unit before you: the studio's own idiom
for a small form inside a `StudioWindow`, the notice API, a read-only field with a Copy control,
a list of people; copy its shape and its restraint).

## The design (pinned; flag contradictions in your report, choose the smallest honest fix)

1. **Availability is data** (ADR 0002, 0169, 0222 §7): a publish recipe declares that it can hand
   off by link, naming the ONE item that is the page (`editor-handoff` for the long video). The
   Campaign's hand-off is Markdown only, so its recipe declares nothing and shows nothing. Read
   `PublishRecipe`'s type in core and add the smallest field.
2. **The serializer carries the anchors the reader's comments need**: `editorHandoffHtml` gives
   every `<section>` a `data-section-id="<section id>"`; the body `<pre class="script">` is already
   what the grounding describes. Nothing else changes in the page. Update its tests.
3. **The second destination on the Hand off page**, beside Download, only when the recipe declares
   it: a control that opens a small `StudioWindow` (variant idiom from `CoWritingWindow`). In it:
   `For` (a text field, who the link is for; required), `Ends in` (a select with 7, 14, 30, 90
   days; default 14), and a button `Make the link` (busy state while it uploads: `Making…`). It
   builds the page's bytes exactly as Download does for that one item, `POST`s
   `{ html, forWhom, expiresInDays, lang, dir }` to `${SHARE_ORIGIN}/api/pages`
   (`import.meta.env.VITE_SHARE_ORIGIN ?? 'https://share.katibstudio.com'`), and on success shows
   the address in a read-only field with `Copy the address` beside it (clipboard, the notice API
   for the result: `Address copied.` / `The address could not be copied.`), plus the line
   `Anyone who has this address can read the page and leave comments until {date}.` Failure: the
   studio's inline error idiom, `The link could not be made. Try again.` If the document has
   unsaved changes, do exactly what Download does about it today (read the code; copy it).
4. **The links already made**, in the same window under the form: one row per link for this
   document: who it is for, `Ends {date}` or `Ended {date}` or `Taken back {date}`,
   `Opened {n} times`, `{n} comments` (from the server's state, refreshed when the window opens
   and on a `Refresh` control), and two controls: `Copy the address` and `Take back` (calls
   `POST /api/pages/:id/take-back` with the owner key; the row then reads Taken back). Rows for
   links the server no longer knows (410/404) read `Gone`, and a `Forget` control removes the row.
5. **A device-local store**, `apps/studio/src/shared/persistence/handoffLinksStore.ts`, copying
   the verified-write idiom of the neighbour the grounding names:
   `Record<documentId, HandoffLink[]>` with `{ id, url, ownerKey, forWhom, createdAt, expiresAt,
   takenBackAt?, lastState?: { openCount, lastOpenedAt, commentCount, checkedAt },
   importedCommentIds: string[] }`. NOT part of the `.ktb`; say so in the file's header
   (ADR 0235 §5). The owner key never leaves this store except in the `Authorization` header.
6. **Words** (one word, one thing; the grounding's list of taken words is binding): the studio's
   own word for what the reader leaves is **comment** (ADR 0019). Do not write "note", "reader",
   "share", "session", "live" or "message" in a writer-facing string. "Link" is already taken by
   the passage-to-source link, so the noun the writer sees is **the address** for the URL, and
   "hand off by link" is not used either; call the destination **`Send a page`** (the control
   beside Download reads `Send a page…`, the window's title is `Send a page`). Reserve `address`
   in `vocabulary.test.ts` for this meaning if the guard demands a row.
7. **Precedents** (`precedents.test.ts`): the window's head comment cites Frame.io's Share
   (`docs/studio/research/handing-work-to-a-second-person.md` §3) and the grounding; the store's
   header cites ADR 0012 and the neighbour it copies.
8. Everything of yours loads on demand (ADR 0188): the window is a lazy chunk; the Hand off page's
   own chunk has a 28 kB ceiling with about 1 kB of room, so add a ceiling row for the new chunk
   in `.size-limit.json` in the file's idiom and keep `startupChunks.test.ts` green.

## Tests (vitest + jsdom, beside the code; a fake `fetch`)

The recipe flag shows and hides the control; the serializer's `data-section-id`; the store's
read, write, verified-write failure, residue-free removal, and that `.ktb` export does not carry
it; the window: the form, the busy state, success (row appears, address shown, copy), failure
line, the rows' four states, take back, refresh, forget; the owner key appears only in the
`Authorization` header of owner calls; the guards (`vocabulary`, `patterns`, `precedents`,
`startupChunks`).

## Before you finish

From the worktree root, paste the tail of each into your report: `pnpm -r typecheck`;
`pnpm --filter @katib/core test`;
`pnpm --filter @katib/studio exec vitest run src/pages/editor/publish src/shared/persistence src/app`;
`pnpm --filter @katib/studio lint`; `pnpm --filter @katib/studio build`;
`pnpm --filter @katib/studio run size`. Then `git status --short` and `git diff --stat`. Do not commit.

## Final message

The report's path, your model name, the worktree path, files created and changed, the six
results, every deviation from the pinned design and why, and what L-3 (getting the comments
back) must know. At most 30 lines.

---

**What the main session does with the result (2026-09-18 practice, kept):** read the report and
the whole diff in the worktree, apply it to `main` as a patch, walk it in the browser in a fresh
tab (Hand off page → `Send a page…` → make the address → open it in a second tab → leave a
comment → see the row's count move on Refresh → Take back → the second tab reads taken back),
then the full gate in CLAUDE.md's order, one commit, push. The Sonnet 5 builders of T1 stalled
on long API streams four times; a stalled builder is resumed with one message, and if it stalls
again the main session finishes the diff itself from the worktree rather than starting over.
