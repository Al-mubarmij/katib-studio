# S-6b — people, safety and roles in a shared project: the pinned brief

Written 2026-09-23 by the main session for roadmap row T1, unit S-6b (ADR 0236 §1 points 4, 6 and 8, §4 "Offline" and "Moves"; the checkpoint's screens 8, 10 and 12). S-6a made a shared project open and work live, saving as it changes. This unit adds who is here, what happens offline, the undo rule and the limits of each role, and closes what S-6a left. The builder builds from this file, ADR 0236, the S-2 to S-6a briefs in `docs/studio/reference/`, `reference/shared-projects-grounding-2026-09-23.md` parts A, C and D, and from nothing else.

## Why

The owner passed these screens on 2026-09-23 and said: "don't invent shit unneceserily, you're not solving new problems". Precedents: Google Docs' faces at the top right and named carets; Figma's faces on the page a person is in, used here for the document in the project tree; Notion's offline merge notice; Google Docs' "View only" and "Commenting" with "Ask to edit" (part A §4, §6, §9).

ADR 0222 §2, §3; ADR 0222 §8 for every string.

## The screens, as the owner passed them

8. **Who's here.** The faces of the people in the project at the top right of the editor, just left of Share, with the name on hover; clicking a face goes to the document and place that person is in. Carets with name flags in each person's colour, as the old co-writing drew them (`features/cowriting/carets.ts` and its styles: reuse them; S-10 removes only what is not reused). In the project tree, each document shows the small faces of whoever is in it.
10. **Offline merge notice.** When a device comes back and some of what it did offline could not be merged (the client's dropped-step count, S-3), its work from before the merge is kept as a version named "Offline changes, [time]", and a notice says: "Some of your offline changes couldn't be merged. They're kept in history as 'Offline changes, [time]'." with a Compare button that opens today's comparison of that version with the page. Until S-7 builds the shared history, keep the version with the studio's existing Versions for that document, through the door, so it is shared with the project.
12. **Viewer and commenter.** A pill at the top of the editor says "View only" or "Commenting", with "Ask to edit", which sends S-5's access request for the editor role. A viewer's page cannot be edited; a commenter's text cannot be edited but they can add, reply to and resolve comments. Every command a role cannot use stays in the menus, unavailable, with the reason on hover through `whyDisabled`, from the one roles table (`may()`), never from a list of its own.

## The rules

- **Undo takes back only your own change** (ADR 0236 §4). The text already does, through `prosemirror-history` over collab (S-6a). The edit ledger stores whole snapshots (grounding part D §2); in a shared document an undo of a ledger entry sets back only the properties that entry changed, as they were before it, and leaves every other person's change since in place. Redo the same way.
- **A comment carries its author.** A new comment in a shared project records who wrote it; the server (`ProjectRoom`) lets a commenter change or delete only their own comments, while an editor or the owner may change any, as in Google Docs. This closes the limit S-3 named.
- **Moves:** a section move that the server refuses (the section or its target is gone) leaves the page as it is and says nothing more than the page already shows; a person's keystrokes lost to a concurrent move count as dropped steps and follow the offline rule above.

## What S-6a left, closed here

S-6a's report named five gaps; close each the way the studio already does the same thing for a writer's own project, or, where a shared project cannot do it yet, make the command unavailable with its reason (`whyDisabled`), never a silent failure:

- **Importing older writing (.txt, .md, .docx) into a shared project:** the import's save-and-check rolls it back today. Make it land as a new document of the shared project through the door.
- **Moving a document between a shared project and another project:** make it work through the door (the document leaves one and joins the other), or unavailable with its reason if a move would take a document out of the server without the owner.
- **Library search** opens the local copy of a shared project that is not open: open it through the server, as the library's card does.
- **`updatedAt`** goes out as a record change on every keystroke: send it at most once every few seconds while typing, and always with the last change.
- **A change the server refuses** is taken back by the client without a word: say so with the studio's notice, in one plain sentence, for the refusals a person can cause (a role that cannot do it, a section that is gone).

## The proof

jsdom tests with two studios on the real `ProjectRoom` core, as S-6a's tests connect them: each sees the other's face and caret and the tree's faces; clicking a face goes to that person's place; a device offline edits a section another person deletes, comes back, keeps "Offline changes, [time]" and shows the notice with Compare; undo after someone else's change to the same document takes back only your own; a viewer cannot type and sees "View only"; a commenter cannot type, can comment, cannot change someone else's comment, and sees "Commenting"; "Ask to edit" sends the request; every command a viewer cannot use says why. The storage door's guard stays green; the `size` budget holds.

## How to work

- **Codebase idiom first:** S-6a's code, `carets.ts`, the Versions and comparison code, `commitSnapshot` and the undo stacks (grounding part D §2 gives file and line), `whyDisabled`. One targeted check before relying on behaviour you are unsure of. No research expeditions.
- Do not touch the old co-writing pieces beyond reusing `carets.ts`; S-10 removes the rest.
- No browser, no dev server, no deploy, no remote command, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s6b-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio build`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; each new string; the precedent line of each new surface; anything you could not confirm; anything left undone.
