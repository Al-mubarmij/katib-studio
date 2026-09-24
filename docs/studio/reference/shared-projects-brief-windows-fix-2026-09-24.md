# Fix — the windows' controls, and a sign-in window on its precedent: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1 (ADR 0236). The owner opened the live sign-in on 2026-09-24 and said: "the ui is very weird of the sign in, and there's no button after wirting the code, things look highly invented". The builder builds from this file and nothing else.

## What is wrong, found in the live page

The studio's control styles, `.ed-control` (and its `--accent` and other modifiers and states) and `.ed-input` (and `--well`), are defined in `apps/studio/src/pages/editor/editor.css`, which loads only with the editor's chunk. Every window opened from the library (Sign in, Account, Notifications, You need access, and any other window reachable before the editor loads) renders its buttons and fields with no border, no padding and no background: in the live page the code field is invisible and "Sign in", "Send it again" and "Continue" read as plain words. S-4's builder named this risk and it was not checked. This is a class of defect, not one window: fix the class.

## The form

1. **The controls load with the studio, not with the editor.** Move the control primitives every window uses (`.ed-control` with all its modifiers and states, `.ed-input` with all its modifiers and states, and any other shared control rule a window uses: find them by reading the windows' markup) out of `editor.css` into a stylesheet the studio loads at start (beside `app/styles.css`, imported the way it imports its others). The same rules, moved, not copied: the editor looks exactly as before. Keep the CSS budget (`CSS a writer loads` counts both files; a move changes little).
2. **A guard, so it cannot come back:** a test that reads every window component under `pages/account/`, `pages/share/`, `pages/preferences/`, `pages/help/` and `shared/StudioWindow.tsx`, collects the `ed-` and window class names they use, and fails when one is defined only in a stylesheet that loads with the editor. Copy the static-walk idiom of the existing guards in `apps/studio/src/app/`.
3. **The sign-in window, rebuilt on its precedent: Notion's and Figma's sign-in** (a small centred panel):
   - the title "Sign in to Katib Studio";
   - when Google is offered, a full-width "Continue with Google" button, then a thin divider with "or";
   - the "Email" label above a full-width field with a visible border, then a full-width primary button "Continue" (`.ed-control--accent`), disabled until the field holds an address;
   - after it: the heading "Check your email", the line "We sent a 6-digit code to [address].", the "Code" label above one full-width field (`inputmode="numeric"`, `autocomplete="one-time-code"`, six characters, spaced digits), the full-width primary button "Sign in", disabled until six digits are there, and pressing Enter in the field does the same; below, two quiet text links on one line, "Send a new code" and "Use a different email";
   - the first-time step "Your name" with its field and a full-width "Continue";
   - errors under the field they are about, in the studio's error colour.
   Keep every behaviour S-4 built and every test's intent; strings change only where this list says.
4. **The same look in the other account windows:** Account, Notifications and You need access use the same field and button rules (labels above full-width fields, one primary button per window, secondary actions as text links), each still citing its precedent.
5. **The window sits in the centre of the screen** on the library as in the editor; check `studioWindow.css` for anything that depends on the editor's stylesheet or layout and fix it the same way as item 1.

## The proof

The guard of item 2, failing on the old layout (show it failing once, then passing). jsdom tests for the sign-in window's steps, the disabled states, Enter submitting the code. The editor's own tests unchanged. `pnpm -r typecheck`, `pnpm --filter @katib/studio lint`, `build`, `run size`, and `pnpm --filter @katib/studio test` alone, each to a log with its exit code read. The main session checks the result in a real browser before it lands.

## How to work

- **Codebase idiom first.** No research expeditions; the precedent is named above.
- No browser, no dev server, no deploy, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/windows-fix-progress.md` current after each step.
- Writes under `apps/studio` trigger a PostToolUse hook that runs the a11y guards; if it reports a failure, fix it.
- Your report: the first line is the exact model name your system prompt gives you; which rules moved from where to where; the guard; what changed in each window; each string changed; the exit codes.
