# T1 remains — four stated limits closed: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1 (ADR 0236 §6, "Stated limits"). Four limits the units named in ADR 0236 are defects a writer can meet; this unit closes them. The builder builds from this file, ADR 0236's "Stated limits", and the S-3, S-8 and S-9 briefs in `docs/studio/reference/`, and from nothing else. The owner: "don't invent shit unneceserily, you're not solving new problems".

ADR 0222 §2, §3; ADR 0222 §8 for any string.

## The four

1. **A removed person's linked copy.** Someone who shared a project from this machine, then transferred ownership, then was removed, keeps a local project still linked to the server (`sharedId`), which fails to open (S-8). When the studio learns that access to a project ended (the ended-access path S-8 built, and the library's list when it no longer holds a project this machine has linked), a linked local copy is unlinked and kept as the writer's own project, with one plain notice naming it, as Stop sharing leaves the owner's copy. Test it.
2. **The change log and the per-client rows are never trimmed** (S-3). Trim the project object's change log the way its step log is trimmed (keep at least what the step log keeps, and never trim what an existing history version's colours still need beyond what S-7 already shows without colours), and remove per-client rows for clients not seen for a long time (a period with a comment saying why, longer than any reconnect). Test that the log stays bounded and that history still lists and colours what it kept.
3. **A resolved comment takes no reply** on the server as it does in the studio (S-9): the project object refuses a new reply on a resolved comment, as it refuses other changes a person may not make. Test it.
4. **The flaky test.** `apps/studio/src/pages/account/AccountFlow.test.tsx` "shows Sign in once the switch answers open" fails now and then under load, with or without the shared-project code (S-9's report). Find why (a wait too short, or an assumption on timing) and make it deterministic, without raising a global timeout.

## How to work

- **Codebase idiom first.** One targeted check before relying on behaviour you are unsure of. No research expeditions.
- No browser, no dev server, no deploy, no remote command, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/remains-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio build`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code; run `AccountFlow.test.tsx` alone ten times and report how many passed.
- Your report: the first line is the exact model name your system prompt gives you; what changed for each of the four; any new string; anything left undone; any remote step at deploy.
