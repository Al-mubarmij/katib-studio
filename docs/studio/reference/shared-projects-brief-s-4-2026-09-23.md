# S-4 — sign-in in the studio: the pinned brief

Written 2026-09-23 by the main session for roadmap row T1, unit S-4 (ADR 0236 §1 point 1, §5, §6; the checkpoint's screens 1 and 2). The builder builds from this file, ADR 0236, `reference/shared-projects-brief-s-2-2026-09-23.md` (what the server offers) and `reference/shared-projects-grounding-2026-09-23.md` part B and part D §6, and from nothing else.

## Why

A writer signs in only to share or to open what was shared with them; the studio works signed out exactly as before (ADR 0236 §1 point 1). The owner passed these two screens on 2026-09-23 as written below and said: "don't invent shit unneceserily, you're not solving new problems". Precedent: Google Docs' account control at the top right and its sign-in; Notion's and Figma's account settings for the name, data export and deletion.

ADR 0222 §2: the owner's live decisions outrank the record; `git blame` first. ADR 0222 §3: the broad audience. ADR 0222 §8: every string is checked against `docs/studio/reference/ai-writing-signs.md`: say the one thing, once, plainly. The studio's chrome is English today; keep it so.

## The screens, as the owner passed them

1. **Sign in.** At the top right of the library and of the editor: "Sign in" when signed out; the person's initial, in a circle, when signed in. Sign in opens a studio window (the `StudioWindow` idiom, as Preferences and Help open): "Continue with Google" when the server offers Google, or an email field, then a six-digit code field, then the person is signed in and the window closes. A wrong or expired code says so plainly; the code can be sent again.
2. **Account menu.** Clicking the initial opens a menu (the studio's existing menu idiom, `floatingMenu`): the name and email at the head, then Account…, then Sign out. Account… opens a studio window: the name, editable; the email; "Download your data"; "Delete account", which asks the person to type their email to confirm, and shows the server's reason in plain words when it refuses (the person owns a shared project others are in).

The "Notifications" row of the account menu comes with S-9; do not add it now.

## When the studio shows any of this

Only when the server says sign-in is open (`GET /api/switch` answers `{ "signIn": "open" }`), or when the address the studio was opened with carries `?preview=shared`, read once at start and held in memory for the tab. Otherwise the studio shows nothing of accounts at all, exactly as today. No storage: the session is the server's cookie; nothing about the person is written to the browser's storage (the T1-8 door's guard, `storageDoor.test.ts`, must stay green).

## The form

- **Talking to the server.** The server is `https://share.katibstudio.com` (from configuration, as the co-writing relay's address already is; find it and copy its idiom). Call Better Auth's documented endpoints with `fetch` and `credentials: "include"`, no client library (the main session chose this to keep the studio's bundle as it is): send a code (`POST /api/auth/email-otp/send-verification-otp`, the language in the query string, S-2's report), sign in with the code (`POST /api/auth/sign-in/email-otp`), Google (`POST /api/auth/sign-in/social` with a callback back to the studio, then go to the address it returns), the session (`GET /api/auth/get-session`), sign out, update the name, delete the account; read each endpoint's exact body and answer in Better Auth 1.7.5's source under `apps/share/node_modules/better-auth` (one targeted check). Load this code on demand (ADR 0188's idiom, as Write together's window is loaded), so nothing of it reaches a writer who never signs in.
- **The server side, small, in `apps/share`:** `GET /api/switch` also says whether Google is offered (`"google": true|false`); `GET /api/account/export` returns, to a signed-in person, their account and their memberships, invitations and access requests as JSON, which "Download your data" saves through the studio's existing download helper. Tests beside S-2's.
- **One account state** for the studio, in a small provider or hook under `features/`, read by the two corners; it asks the server for the session once at start when accounts are shown, and again after sign-in and sign-out.
- **Where the corners sit:** the right end of the editor's menu bar (`pages/editor/MenuBar.tsx`) and the library's header controls (`pages/library/LibraryPage.tsx`, `library__controls`). Each new surface file carries its `Precedent:` line (`precedents.test.ts`); every new noun is checked against `vocabulary.test.ts`; every control uses the one existing implementation of its pattern (`patterns.test.ts`); a11y at strict.
- **Help:** add one short entry on signing in, in the Help window's own idiom, saying that an account is needed only to share.

## The proof

jsdom tests: nothing of accounts shows when the switch is closed and there is no preview flag; the corners show "Sign in" when open; the code flow signs in (the server faked at `fetch`); a wrong code shows its message; Google shows only when offered; the menu shows the name and email; sign out returns to "Sign in"; delete asks for the email and shows the server's refusal; no storage is touched (the door's guard). The server tests for the two new answers. The `size` budget holds.

## How to work

- **Codebase idiom first:** `StudioWindow`, `floatingMenu`, the co-writing window's on-demand loading and relay address, the download helper. One targeted check of Better Auth's client docs for 1.7.5. No research expeditions.
- No browser, no dev server, no deploy, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s4-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; each new string; the precedent line of each new surface; how the studio learns the server's address; anything you could not confirm; anything left undone.
