# S-7 — version history: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1, unit S-7 (ADR 0236 §1 point 7, §4 "History" and "Offline", §6; the checkpoint's screen 11). The builder builds from this file, ADR 0236, the S-2 to S-6b briefs in `docs/studio/reference/`, and `reference/shared-projects-grounding-2026-09-23.md` part A §7, part C §5 and part D §3, and from nothing else.

## Why

The owner passed screen 11 on 2026-09-23: File ▸ Version history opens a panel on the right; versions are listed by time, each with the colours of who edited; named versions sit at the top; picking one shows the page with each person's changes in their colour; "Restore this version" adds a new version on top and deletes nothing; "Name this version" is there too; today's Versions and History comparison fold into this panel. The owner: "don't invent shit unneceserily, you're not solving new problems". Precedent: Google Docs' version history (its panel, its grouping by time, its named versions, its colours per editor, "Only show named versions", restore), with Figma's and Notion's restore that keeps what it replaces (part A §7). What part A could not confirm (how Docs groups edits into versions) is decided here: a version is each history snapshot the project server already writes (S-3: after ten minutes of change, and when the last person leaves).

ADR 0222 §2, §3; ADR 0222 §8 for every string.

## The form

1. **The server's history, listed.** For a document of a shared project: every snapshot S-3 writes to R2 is a version, with its time and the people whose changes it holds (from the project object's change log between it and the one before); named versions carry their name. Routes, checked against the caller's role (any role reads the history; an editor or the owner names and restores): list a document's versions, newest first, paged; fetch one version (the manuscript and that document's records as they were); name or rename a version; restore a version.
2. **Restore adds, never deletes.** Restoring makes the server set the document's manuscript and records to the version's, as one change by the person who restored it; that change becomes a new version named "Restored from [time]"; everything before stays in the list.
3. **The panel,** in the studio's right-hand panel idiom (find the one the Inspector and its siblings use and copy it; `precedents.test.ts` names its precedent): "Version history", the named versions first, then every version grouped by day (Today, Yesterday, then dates), each with its time and a dot in each editor's colour with their name; "Only show named versions"; picking a version shows the page as it was, read-only, with the changes since the version before highlighted in each person's colour (use `prosemirror-changeset`, ProseMirror's own package for exactly this, over the steps and their authors from the change log; where the steps are no longer kept, show the version without colours and say so in one line); "Restore this version"; "Name this version"; a way back to the current page.
4. **One panel for every project.** A writer's own project lists its versions from the studio's own Versions (made on Save), with their labels as names and without colours; restore and naming work as today. The existing Versions list and the History comparison are replaced by this panel, and every command and entry point that opened them opens it instead. Nothing a writer has saved is lost.
5. **Offline versions.** S-6b keeps "Offline changes, [time]" in a shared project's `versions` collection; they appear here as named versions, and the offline notice's Compare opens this panel on them.
6. **Retention:** the history is kept as long as the project exists; stated in the ADR, and in S-10's privacy page.

## The proof

Server tests: versions listed from snapshots with their editors; fetching one; naming; restore adds a version and deletes nothing; a viewer can list and not restore. Studio tests: the panel's groups, named first, the filter; picking a version shows it read-only with each editor's colour; restore adds "Restored from [time]"; a writer's own project shows its saved versions in the same panel and restores as before; the old entry points open the panel; the offline version appears named. The storage door's guard and the size budget stay green; a new on-demand chunk gets its row.

## How to work

- **Codebase idiom first:** the Versions store and its UI, the History comparison, S-3's history writing, S-6b's versions collection. One targeted check of `prosemirror-changeset`'s README before building on it; it is ProseMirror's own package, installed in `apps/studio` by the main session (2.4.3). No research expeditions.
- No browser, no dev server, no deploy, no remote command, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s7-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio build`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the routes; each new string; the precedent line of the panel; anything you could not confirm; anything left undone; any remote step the main session must run at deploy.
