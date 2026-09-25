# Fix, third pass — "Switch account" in You need access: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1 (ADR 0236), after checking the second pass in a real browser. The first two passes are uncommitted in the tree; build on them.

## What the browser showed

"You need access" (`apps/studio/src/pages/share/NoAccessWindow.tsx`) says "Ask for access, or sign in with an account that has it." and "You are signed in as [email]." and offers only "Request access". The second way out it names has no control. Google Docs' own "You need access" page has "Switch account" beside the signed-in address (the window's precedent comment names Docs' page).

## The form

1. Under "Request access", a quiet text link "Switch account" (`.ed-link`, inside `<p className="acct-links">`, the Sign in window's idiom for its two links), shown before and after a request is sent.
2. Pressing it: closes this window (`onClose`), signs out (`account.signOut()` from `useAccountContext`), then opens the Sign in window (`account.openSignIn()`). When the new person signs in, `features/sharing/react/useProjectLink.ts` already checks the held link again for a new person id (`checkedFor`); confirm by reading it, and if it does not, make it do so, with a test.
3. The precedent comment adds "Switch account" to Docs' page.
4. Tests beside the existing ones for this window (find them with grep): the link is there; pressing it signs out and opens Sign in; a new person on the held link is checked again.

The only new string is "Switch account"; check `vocabulary.test.ts`.

## The proof

`pnpm -r typecheck`, `pnpm --filter @katib/studio lint`, and `pnpm --filter @katib/studio test` alone, to a log with its exit code read.

## How to work

- Codebase idiom first. No browser, no dev server (one runs on 5175 for the main session; leave it), no deploy, no git commit, no package install.
- Writes under `apps/studio` trigger a PostToolUse a11y hook; fix what it reports.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the exit codes.
