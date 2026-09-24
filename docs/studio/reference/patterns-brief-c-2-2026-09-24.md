# C-2 — the account setup rebuilt from its pattern records: the pinned brief

Written 2026-09-24 by the main session for ADR 0237 (read it whole first), row T1. The owner found the account setup "totally made up" and ordered it fixed at the root: every screen copies an established pattern, word for word. The builder builds from this file, ADR 0237 and the seven records in `docs/studio/reference/patterns/` (`sign-in-with-an-emailed-code.md`, `sign-in-with-google.md`, `sign-in-when-an-app-works-signed-out.md`, `first-time-name.md`, `account-menu.md`, `account-settings.md`, `notification-settings.md`), and from nothing else. ADR 0222 §2 (the owner's live decisions outrank the record) and §8 (plain words) hold.

## The rule for this build

Every element a window shows is an element of its record, in the record's order, with the record's words, or a row of that record's Differences table. Nothing else. An element no record gives is cut. Where you believe the studio needs a word or an element no record has, do not add it: stop and list it in your report with the reason; the main session decides. You may add a Differences row yourself only for a bracketed value filled with what it names (a name, an address, a project's title, a number of seconds). Write every visible word in the markup where it is shown, never in a variable or constant, so `precedents.test.ts` can read it. Visual form (colours, sizes, the filled primary button, the studio's window frame) stays the studio's own (`app/controls.css`, `shared/StudioWindow.tsx`).

## The windows

1. **Sign in** (`pages/account/SignInWindow.tsx`), a dialog over the work, as `sign-in-when-an-app-works-signed-out.md` places it (tldraw):
   - the email step: the heading "Sign in to Katib Studio" (its Differences row); when Google is offered, "Continue with Google" then the divider "or" (`sign-in-with-google.md`: Google above the email path); the field labelled "Email address" with the placeholder "Enter your email address"; "Continue"; the two errors of rows 7 and 8, under the field; no "Don’t have an account? / Sign up" line, because one flow signs in a known address and makes an account for a new one (tldraw);
   - the code step: "Check your email"; "We’ve sent an email with your code to [address]" with "Edit email address" beside the address, which returns to the email step; the field "Enter the code" (numbers keyboard, one-time-code autofill, digits only as tldraw keeps them); "Continue"; "Didn’t receive a code?" then "Resend", which shows "Resend ([seconds])" counting down 30 seconds while it cannot be pressed; the errors of rows 17 to 21 mapped from the server's answers (empty, not six digits, wrong, expired, too many). On an expired code a new code is sent, as row 20 says;
   - the first-time step (`first-time-name.md`), after the first sign-in that makes the account: "Fill in missing fields", "Please fill in the remaining details to continue.", the field "Full name", "Continue", and the error "Enter your full name";
   - Enter submits each step; focus moves into each step's field, as the first windows fix built.
2. **The account menu** (`features/account/react/AccountCorner.tsx`), per `account-menu.md`: the button's accessible name "Open user menu"; the menu heads with the person's name and email, then "Manage account", then "Sign out". The record's "Add account" and "Sign out of all accounts" are cut (one account per browser). "Notifications…" leaves the menu: notification settings live in the account's settings (`notification-settings.md`'s placement). Keep the library and menu-bar sizes as landed.
3. **Manage account** (`pages/account/AccountWindow.tsx`), per `account-settings.md` and `notification-settings.md`, one window titled "Account":
   - Profile: the name, "Update profile" opening the form ("Update profile", "Full name", "Save", "Cancel"), "Your profile has been updated.", the error "Enter your full name";
   - Email address: the address. The change of address (rows 13 to 22) is built only if Better Auth 1.7.5 on this server can send a code to the new address and change it on that code: one targeted check of `apps/share/node_modules/better-auth` before building on it. If it can, build rows 13 and 15 to 22, server route included; row 14 is cut (it asks for a password the studio does not have). If it cannot, cut rows 13 to 22 and say so;
   - Notifications, as a section: "Notifications", "Comments", the three choices "All comments", "Comments for you", "None" with their lines, row 8 in its Differences words; the server's values stay `all`, `replies`, `none`;
   - Export account data: "Export account data", "Start export", which downloads the file at once as today;
   - Delete account: "Delete account" opening the confirmation: "Delete account", "Are you sure you want to delete your account?", "This action is permanent and irreversible.", "Type "Delete account" below to continue.", the field "Confirmation" with the placeholder "Delete account", then "Delete account" and "Cancel". Row 29's list ("This will permanently delete:") is shown only when the server names shared projects the person owns, each as a bracketed value; the server's refusal while the person owns a project others are in stays as it is until ADR 0236's S-12.
   - `pages/account/NotificationsWindow.tsx` goes, with its size row (ADR 0129: a row leaves with its chunk; say so), its command or menu entry and its tests' intent moved to the account window's section.
4. **Signed-out entry points** (`sign-in-when-an-app-works-signed-out.md`): the editor's Share button, signed out, reads "Sign in to share" and opens Sign in (`features/sharing/react/ShareButton.tsx`); a signed-out person opening a shared project's link sees Sign in; after signing in they reach the project or "You need access" as today.

## The guard

Move each rebuilt surface from `LEGACY` to the list of surfaces that cite a record in `apps/studio/src/app/precedents.test.ts`, lower the ceiling by the rows that leave, and give each file its `Precedent:` line citing its records. `ShareButton.tsx` gets a `Precedent:` line citing `sign-in-when-an-app-works-signed-out.md` if the guard's census reaches it; say whether it does. The guard must pass with every word traced.

## The proof

Tests for every step, error, the countdown, the expired-code resend, focus, Enter, the menu's items, the settings sections, the removed window's intent. `pnpm -r typecheck`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `build`, `run size`, and `pnpm --filter @katib/studio test` alone, each to a log with its exit code read. The main session checks every window in a browser, beside its record, before it lands.

## How to work

- Codebase idiom first. No research expeditions: the records are the research.
- No browser, no dev server, no deploy, no git commit, no package install. Do not edit ADRs, NOW, LOG, roadmap, HANDOFF or the records' Elements; the main session owns them.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/c2-progress.md` current.
- Writes under `apps/studio` trigger a PostToolUse a11y hook; fix what it reports.
- Your report: the first line is the exact model name your system prompt gives you; each window with its elements and the record rows they copy; every element or word you wanted and did not add; the email-change check's answer; the files changed and removed; the guard's lists; the exit codes.
