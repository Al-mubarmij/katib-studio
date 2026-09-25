# Fix — "Stop sharing" removed; ending access the Google Docs way: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1 (ADR 0236). The owner, on the live Share dialog: "what's this stop sharing and where did you even get this idea from and what derived it". It came from the session, not from any product: because sharing moves a studio project from the writer's machine to the server, the session invented the reverse ("Stop sharing": everyone loses access, the server's copy is deleted, the project comes back to the owner's machine only). S-1's grounding (`reference/shared-projects-grounding-2026-09-23.md` §8) found no such control in Google Docs, Figma or Notion: Docs ends someone's access with "Remove access" on that person, and ends the link's with General access ▸ "Restricted"; the file stays where it is. The builder builds from this file and nothing else.

## The form

1. **Remove "Stop sharing" everywhere in the studio:** the Share dialog's section and its confirm (`pages/share/ShareWindow.tsx`, `features/sharing/sharing.css`), `stopSharing` in `pages/share/useSharedProjectActions.ts` and `features/sharing/sharingClient.ts`, the Help entry (`pages/help/helpContent.ts`, the term "Stop sharing"), and any other entry point grep finds (library card menus, commands, notices such as "is no longer shared. It is on this computer only."). Comments that name it as the model for another path (`studioStorage.ts`, `StudioProvider.tsx`) are rewritten to name what stays (Delete, or the unlinking of a removed person's copy) without it.
2. **Remove the server route** `POST /api/projects/:id/stop-sharing` and its handler in `apps/share` (`sharingRoutes.ts` and whatever it calls only for this), with its tests. Keep what Delete and Remove access share with it.
3. **What stays, unchanged:** Remove access on a person (editors and the owner, never on the owner); General access with Restricted; Leave for anyone but the owner; the owner's Delete…, which sends the project to the owner's Trash with Undo (Docs' own Move to trash); Transfer ownership; Download a copy (.ktb)…. The emails to people who lose access through Remove access or Delete stay.
4. **Help** says, in its own idiom and one short entry, how to stop sharing the Docs way: remove each person with Remove access, and set General access to Restricted. Check the string against `docs/studio/reference/ai-writing-signs.md`: say the one thing, once, plainly.
5. **Tests:** remove the Stop sharing tests; keep every other test's intent; add one that the Share dialog has no "Stop sharing" for the owner. `vocabulary.test.ts` and `precedents.test.ts` stay green.

## The proof

`pnpm -r typecheck`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `build`, `run size`, and `pnpm --filter @katib/studio test` alone, each to a log with its exit code read.

## How to work

- Codebase idiom first. No research expeditions. Do not edit anything under `docs/`; the main session writes the records.
- No browser, no dev server, no deploy, no git commit, no package install.
- Writes under `apps/studio` trigger a PostToolUse a11y hook; fix what it reports.
- Your report: the first line is the exact model name your system prompt gives you; every file changed or removed; every string removed or added; the exit codes.
