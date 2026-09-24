# Fix — the account corner in the library, and a tester who stays in: the pinned brief

_What landed differs in two places, both on 2026-09-24: item 2 (a tester stays in) was dropped before it was written, when the owner opened sign-in to everyone; and after the browser check the main session sized the library's avatar with `--w-control-height` (44px), because the builder's `--w-space-12` (48px) stood taller than the buttons beside it._

Written 2026-09-24 by the main session for roadmap row T1 (ADR 0236). The owner, on the live app after the windows fix: "i open the website and the sign in button is not there, plus the sign in button, is just patched, do you get me, fucking invented implementation". The builder builds from this file and nothing else.

## What the live page shows (measured on app.katibstudio.com, 2026-09-24)

1. **Patched on.** In the library's header row the neighbours are 44px tall with 16px text (`.library__import` twice, `.library__new`); "Sign in" (`AccountCorner.tsx`, `ed-control acct-signin`) is 31px tall with 13px text, squeezed in after "New project" inside the same action group (`.library__controls` in `LibraryPage.tsx`). The avatar (`.acct-avatar`, `--w-space-8`) sits the same way. The corner was sized for the editor's menu bar, where it is right, and reused in the library unchanged.
2. **Gone on the next visit.** `useAccountState.ts` shows the corner only when the server's switch is open or the address carries `?preview=shared`, read afresh on every load and never remembered. So the owner, who is on the allow-list, opens app.katibstudio.com and sees no Sign in, and even after signing in, the next visit without `?preview=shared` hides the account and Share again.

## The precedent

The account is the last item at the far edge of an app's top bar, apart from the page's own actions, and drawn at the bar's own size: GitHub's and Vercel's top bars (the create button, then the avatar at the far right, the same height), Google Docs' home (the avatar at the far right of its bar). Signed out, the same place holds a "Sign in" button of the bar's size. In a document's own bar the same place holds Share and the avatar at the bar's smaller size (Google Docs), which the editor's menu bar already does.

## The form

1. **The library's corner at the header's size.** The library mounts the corner with a library size (a prop or a wrapper class, the codebase's idiom; grep how other components vary by host). In the library: "Sign in" takes the header's own outlined control, the `.library__import` look and size (44px, 16px text, the same border, background, hover and focus); the avatar circle is sized to sit centred on that row (use an existing space token near 40px; say which). It stays the last item of the row, at the far inline-end edge, separated from the project actions by the next space token up from the row's gap, so it reads as the account, not a fourth project action. RTL mirrors with logical properties only. The editor's menu bar corner does not change.
2. **A tester stays in.** When the address carries `?preview=shared`, the studio remembers it in this browser (per-viewer convenience storage, wrapped in try/catch, through whatever door the studio's storage guards require: check `storageDoor` and similar guards in `apps/studio/src/app/` before touching `localStorage`). A later visit without the flag behaves as if it had it. Nothing else about the switch changes: the server still refuses anyone not on its allow-list, and a public visitor who never opened the flag still sees nothing.
3. **Tests:** the library corner's size class is present in the library and absent in the menu bar; a remembered flag shows the corner on a later load without `?preview=shared`; storage that throws leaves the studio working and the corner hidden, as today. Keep every existing test's intent.
4. **No new strings.** Keep the corner's precedent comment true: add the top bar precedent above and the library size.

## The proof

`pnpm -r typecheck`, `pnpm --filter @katib/studio lint`, `build`, `run size`, and `pnpm --filter @katib/studio test` alone, each to a log with its exit code read. The main session checks it in a real browser, library and editor, signed out and signed in, before it lands.

## How to work

- Codebase idiom first. No research expeditions.
- No browser, no dev server, no deploy, no git commit, no package install.
- Writes under `apps/studio` trigger a PostToolUse a11y hook; fix what it reports.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the sizes and tokens chosen; the exit codes.
