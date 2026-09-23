# S-2 — accounts on the server: the pinned brief

Written 2026-09-23 by the main session for roadmap row T1, unit S-2 (ADR 0236 §4, §5, §6). The builder builds from this file, from ADR 0236, and from `reference/shared-projects-grounding-2026-09-23.md` part B ("sign-in") and part C §4 and §8 (Durable Objects, the existing `apps/share`), and from nothing else.

## Why

The owner ruled on 2026-09-23 that working together is a shared project on the studio's server with sign-in, members and roles, the way Google Docs, Figma and Notion work, and said: "don't invent shit unneceserily, you're not solving new problems". This unit puts accounts on the server. **Nothing in the studio changes; nothing is visible to anyone.** Sign-in is closed to everyone but an allow-list until S-11 (ADR 0236 §5).

ADR 0222 §2: the owner's live decisions outrank the record; `git blame` first when code and a record disagree. ADR 0222 §3: this serves every writer who works with a team. ADR 0222 §8: the one writer-facing text here is the sign-in code email; check it against `docs/studio/reference/ai-writing-signs.md`.

## Where

In `apps/share`, the Worker on `share.katibstudio.com`, which ADR 0236 §3 grows into the project server beside the reader's link. Read its `src/index.ts`, `src/pagesRoutes.ts`, `src/pagesStore.ts`, their tests, `wrangler.jsonc` and `migrations/` first, and copy their idiom: a core without the platform, a thin adapter for the Worker, strict parsing, tests that run the real SQL against SQLite as `pagesStore.sqlite.test.ts` does. The reader's link routes and the relay's `SessionRoom` stay exactly as they are.

## The form

1. **Better Auth**, the version the main session installed in `apps/share` (read it from `package.json`; do not install anything). Mounted at `/api/auth/*`. Its database is the existing D1 binding `DB` through Better Auth's own built-in support, which part B §1 found needs no wrapper; confirm the exact way from Better Auth's docs for the installed version (one targeted check). Its tables come as a new numbered migration in `apps/share/migrations/`, written from Better Auth's schema for the plugins used, never generated at runtime.
2. **Sign-in methods.** A code sent by email (Better Auth's email OTP plugin; six digits; short expiry as its docs recommend). Google with the scopes for name and email only, enabled only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set; without them Google is simply not offered.
3. **Sessions across the two subdomains.** The studio is on `app.katibstudio.com` and the server on `share.katibstudio.com`. Set Better Auth's cross-subdomain cookies for `katibstudio.com`, its trusted origins from the existing `ALLOWED_ORIGINS` variable, secure cookies, and answer CORS for `/api/*` with credentials for exactly those origins (never a wildcard). Part B §2 names every setting; all must be set together. Localhost origins stay allowed for development.
4. **Rate limits in D1** (`storage: "database"`), never in memory (part B §1: the docs warn memory is unfit for a Worker).
5. **The switch** (ADR 0236 §5). Two variables: `SIGN_IN` is `"allow-list"` or `"open"`, default `"allow-list"`; `SIGN_IN_ALLOW` is a comma-separated list of email addresses. While it is `"allow-list"`, the server refuses to send a code to, or sign in, any address not on the list, with the same response it gives for a wrong code, so the list cannot be probed. `GET /api/switch` answers `{ "signIn": "open" }` or `{ "signIn": "allow-list" }` for the studio to read in S-4.
6. **Email.** One small `EmailSender` interface with two implementations: Cloudflare's Email Service through its Worker binding (confirm the binding's exact shape from Cloudflare's docs; one targeted check), and a fake that records what it would send, for tests and for local development when no binding is configured. The sign-in code email, in English and in Arabic (right-to-left, with `dir="rtl"` and `lang="ar"`), chosen by a `lang` the studio sends with the request, default English; plain text and simple HTML; the subject and body say the code, what it is for and how long it lasts, and nothing else. The Arabic is a first-pass professional MSA translation, marked so in a comment, as every Arabic string in the studio is (HANDOFF constraint 9).
7. **The project tables**, a second migration, for S-3 to S-8 to use; no routes for them in this unit:
   - `shared_project`: id, name, owner user id, created and updated times, general access (`off`, or a role for anyone with the link).
   - `project_member`: project id, user id, role (`owner`, `editor`, `commenter`, `viewer`), added time; one owner per project.
   - `invitation`: id, project id, email, role, invited by, a hash of its token (never the token), created, expires, accepted.
   - `access_request`: project id, user id, created, state.
   - A small module that answers "what role does this user have on this project" and "may this role do this", with the four roles' abilities as data (ADR 0236 §1 point 8: an editor does everything inside the project; a commenter reads and comments; a viewer reads; only the owner shares onward, changes roles and removes people, as part A §2 found in all three products). Tested.
8. **Deleting an account** is enabled in Better Auth; its UI is S-4. Before a user is deleted, their memberships go. A user who owns a shared project with other members is refused with a plain reason until they transfer or stop sharing it (S-8), as Google Docs asks an owner to deal with shared files first; say which product documents this, or say you could not confirm it and choose the refusal as the safe default.
9. **Configuration** in `wrangler.jsonc`: the new variables with safe defaults (`SIGN_IN` = `"allow-list"`, `SIGN_IN_ALLOW` = empty), the email binding, and `BETTER_AUTH_URL` = `https://share.katibstudio.com`. Secrets (`BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) are read from the environment and never written into any file; the main session sets them at deploy.

## The proof

Tests in `apps/share`, in its own style, running the real migrations against SQLite: sign-in by code for an address on the list succeeds and sets a session; an address off the list is refused exactly as a wrong code is; `"open"` lets anyone in; a wrong or expired code fails; the rate limit stops a burst and is stored in the database; CORS answers the studio's origins with credentials and refuses others; the cookie's domain and flags are right; Google is absent without its variables; the roles module answers every role and ability; deleting a user removes their memberships and is refused while they own a project with others; the code email renders in both languages and the fake sender records it. `pnpm --filter @katib/share test` and typecheck green.

## How to work

- **Codebase idiom first,** then Better Auth's and Cloudflare's own docs for the installed versions, one targeted check each. **No research expeditions**; part B already read the docs.
- No browser, no dev server, no `wrangler deploy`, no remote D1 command, no commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s2-progress.md` current after each step.
- At the end run `pnpm --filter @katib/share typecheck` and `pnpm --filter @katib/share test` to a log file and read the exit code; never pipe through `tail`.
- Your report: the first line is the exact model name your system prompt gives you; then the files changed; the routes and their behaviour; the tables; every configuration value and secret the main session must set at deploy, and every remote step (the migrations to apply); anything you could not confirm and how you chose; anything left undone.
