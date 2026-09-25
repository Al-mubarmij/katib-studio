# The public pages say what is true today, and the gate keeps them so: the pinned brief

Written 2026-09-24 by the main session, part of ADR 0237's unit C-2 (the account setup, which the privacy page describes). The site's own evidence gate (`apps/web/scripts/evidence-gate.mjs`, run by `pnpm --filter @katib/web run gate`) now fails: `apps/web/src/pages/en/privacy.astro` and `terms.astro` quote passages of `docs/studio/decisions/0236-shared-projects-on-the-server.md` that were rewritten today, and some of their public sentences are no longer true (they name "Stop sharing", removed today; "Account…" and "Download your data", renamed today). The studio's own gate does not run the site's gate, so nothing caught it.

## The form

1. **Every public sentence on the two pages is true of the live service today.** What is true today, and where it is written:
   - "Stop sharing" is gone; sharing ends by Remove access on each person and General access set to Restricted; the owner may delete a shared project; a person who owns a project others are in is asked to transfer ownership or delete it before deleting their account (`decisions/0236-shared-projects-on-the-server.md` §1 point 9 and the S-8 row; `apps/share/src/projectsStore.ts`'s refusal words).
   - The account windows: the menu under the person's initial holds "Manage account" and "Sign out"; the Account window holds Profile, Email address, Notifications, Export account data and Delete account; the email address can be changed with a code sent to the new address (`decisions/0237-surfaces-copy-an-established-pattern.md`, the C-2 row).
   - Sharing as it works today: sharing moves the project to the server and this computer keeps its copy (the S-5 row of ADR 0236, and `apps/studio/src/pages/share/moveProjectToServer.ts`). ADR 0236 §1 now describes where sharing is going (S-12, not built yet); the pages describe what the service does now, never the plan.
   - Comment emails: comments, replies and mentions (the S-9 row).
   Read the code where a record is unclear; the code is what the service does. Change only sentences that are false or name a renamed control; keep the pages' voice, sections and plain words (`docs/studio/reference/ai-writing-signs.md`). Move each page's last-updated date to 2026-09-24 if it is not already.
2. **Every `Evidence:` quote matches its source word for word,** re-pointed at the passage that now says it (a §6 row of ADR 0236, the C-2 row of ADR 0237, or a reference file), in the pages' own idiom.
3. **The studio's gate runs the site's evidence check.** Add `apps/studio/src/app/siteEvidence.test.ts`, in the idiom of the other record guards in that folder, that runs the site's evidence check and fails with its output when it fails, so a record edit that breaks a public page's quote fails the gate that every commit runs. If the script cannot be called from a test as it stands, import its logic the least invasive way and say how.
4. `pnpm --filter @katib/web run gate` green.

## How to work

- No browser, no dev server, no deploy, no git commit, no package install. Touch only `apps/web/src/pages/en/privacy.astro`, `apps/web/src/pages/en/terms.astro`, `apps/studio/src/app/siteEvidence.test.ts` and, only if point 3 needs it, `apps/web/scripts/evidence-gate.mjs`. Another builder is editing other files under `apps/studio`; leave them alone. Do not edit anything under `docs/`.
- Run `pnpm --filter @katib/web run gate` and the new test alone, each to a log with its exit code read.
- Your report: the first line is the exact model name your system prompt gives you; every public sentence changed, before and after; every Evidence line changed; how the new test calls the check; the exit codes.
