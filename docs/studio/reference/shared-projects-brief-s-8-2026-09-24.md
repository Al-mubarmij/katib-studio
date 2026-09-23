# S-8 — members: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1, unit S-8 (ADR 0236 §1 point 9, §6; the checkpoint's screen 13). The builder builds from this file, ADR 0236, the S-2 to S-6b briefs in `docs/studio/reference/`, and `reference/shared-projects-grounding-2026-09-23.md` part A §2 and §8, and from nothing else.

## Why

The owner passed screen 13 on 2026-09-23: in the Share dialog, change a role, Remove access, and Transfer ownership, which the new owner has to accept; the owner can Stop sharing, which takes everyone's access away and returns the project to the owner's machine only; anyone else can Leave. The owner: "don't invent shit unneceserily, you're not solving new problems". Precedent: Google Docs' Share dialog and its ownership transfer, which the new owner accepts (part A §2); removal is always explicit and notified (part A §8). S-5 already built changing a role and Remove access, and the roles table already says only the owner transfers, stops sharing and deletes.

ADR 0222 §2, §3; ADR 0222 §8 for every string.

## The form

1. **Transfer ownership.** In the Share dialog, the owner's role menu on another member holds "Transfer ownership". The server records a pending transfer; the new owner gets an email ("[Name] wants to make you the owner of [Project]") and, the next time they open the project or the Share dialog, a plain choice to accept or decline. On acceptance the new person becomes owner and the old owner becomes an editor, in `shared_project.owner_user_id` and `project_member` together, in one database batch (S-2's report named both). Only one transfer is pending at a time; the owner can cancel it.
2. **Leave.** A member who is not the owner can Leave from the Share dialog and from the shared project's row in the library. They lose access at once, their studio closes the project if it is open, and this machine's copy of it goes.
3. **Stop sharing.** The owner, after a confirmation that says everyone else loses access, stops sharing: the studio first brings the latest of every document and record from the server into the owner's own door as an ordinary project of theirs (the inverse S-6a built, `read.ts`), removes `sharedId`, then the server removes every member but the owner, closes their sockets, and deletes the project's server data (the Durable Object's storage, its history in R2, its rows in D1). If any step before the server's deletion fails, nothing is deleted.
4. **Delete.** The owner deletes a shared project for everyone after a confirmation that says so; the owner's copy goes to the owner's Trash like any deleted project, and the server data goes as in Stop sharing. S-6a made Delete unavailable for a shared project in the library; make it the owner's, with the reason on hover for everyone else.
5. **Removal and leaving are told.** A person removed from a project gets an email ("[Name] removed you from [Project]"); the project disappears from their library, and if it is open their studio says so in one sentence and closes it. The owner and editors see who left in the Share dialog's list no longer holding them; no email for a leave.
6. **Deleting an account** (S-2 refused it while the person owns a project others are in): the refusal now names the projects and says to transfer ownership or stop sharing first.
7. **Emails** in English and Arabic, as S-5's are. The request S-6b's "Ask to edit" sends reuses S-5's email, which says "asked for access"; when the requester already has a role, it says "asked to edit" instead.

## The proof

Server tests: a transfer, its acceptance and decline and cancellation, both owner columns changed together; leave; stop sharing deletes the object's storage, the R2 history and the D1 rows, and nothing when the owner's copy could not be written first; delete; the removal email; the account-deletion refusal naming the projects. Studio tests: every control appears only for the role that may use it, with the reason on hover otherwise; accept and decline; leave closes the open project and removes the copy; stop sharing leaves the owner with an ordinary project holding every document and record; a removed person's open project closes with its sentence. The storage door's guard and the size budget stay green.

## How to work

- **Codebase idiom first:** S-5's sharing routes and Share dialog, S-6a's door, the studio's Trash. One targeted check before relying on behaviour you are unsure of. No research expeditions.
- No browser, no dev server, no deploy, no remote command, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s8-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio build`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the routes; each new string; anything you could not confirm; anything left undone; any remote step the main session must run at deploy.
