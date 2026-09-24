# S-12 — pattern records for "one project on the server": the pinned brief

Written 2026-09-24 by the main session for ADR 0236's unit S-12 (read `docs/studio/decisions/0236-shared-projects-on-the-server.md` §1, §2a and the S-12 row) under ADR 0237 (read it whole: `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md`). The owner: "you don't invent and stand on shoulders of giants". The builder writes from published sources and the files named here, and nothing else.

## What S-12 changes

Today, sharing moves a studio project to the server and leaves a frozen copy on the sharer's computer, so one project shows as two cards with two menus (the audit, `docs/studio/reference/shared-projects-invention-audit-2026-09-24.md`, findings 1, 3, 5, 8 and 13). S-12 makes a shared project one project, as a Google Doc is one file in Drive: one card in every library with the menus of the person's role; each device keeps a synced copy for offline work; the owner's Delete puts it, still shared, in the owner's Trash, restorable; removal only ends access; a document deleted inside a shared project is restorable by an editor; deleting an account deletes the shared projects it owns once the confirmation names them.

## The records

Write each from `docs/studio/reference/patterns/TEMPLATE.md` into `docs/studio/reference/patterns/`, one file each, every part filled, with a row each under the Pattern heading of `docs/studio/reference/INDEX.md` (raise its count):

1. `a-shared-item-in-the-file-list.md`: how a file shared with others, or with you, shows in a product's file list (Google Drive's "Shared with me" and its file rows, Dropbox, Figma's file browser, Notion's sidebar): what marks it as shared, whose it is, its menu items for the owner and for others, and the words of each.
2. `deleting-a-shared-item.md`: the owner deleting a file others can open: the confirmation's words, what the others see after, the Trash, restoring, and deleting forever (Google Drive's Move to trash and its Trash, Dropbox, Figma, Notion).
3. `leaving-a-shared-item.md`: someone who is not the owner taking a shared item out of their list, or giving up access: its words and what it does (Drive's "Remove" from Shared with me, Figma, Notion's "Leave", Slack channels as a cross-check).
4. `access-ended.md`: what a person sees when their access to an open item ends or the item is deleted (Docs, Figma, Notion).
5. `working-offline-on-a-shared-item.md`: a shared document available offline and edited offline: the offline indicator and its words, the changes waiting to sync, a warning before closing with unsynced changes, and what shows on reconnect (Google Docs offline, Figma, Notion, Linear; the browser's own leave-page prompt, whose words the page cannot set).
6. `restoring-a-deleted-page-inside-a-shared-item.md`: an editor restoring a page, sheet or section someone deleted inside a shared file (Notion's trash and page history, Figma's version history, Google Sheets' deleted sheet via version history, Docs' version history).
7. `deleting-an-account-that-owns-shared-items.md`: what a product says and does when a person deletes an account that owns files others use (Google's account deletion, Dropbox, Figma, Notion, GitHub for organisations as a cross-check).

## Sources

- Read `docs/studio/research/INDEX.md` first (ADR 0222 §4), then `docs/studio/reference/shared-projects-grounding-2026-09-23.md` (its part A is already about these products), and use what is there.
- Then published UI and UX sources: products' own help pages that show their screens and quote their words, design systems' pattern pages, galleries of real screens where readable, UX research. Web search and fetch are allowed.
- Every element's words come from a source. Where sources differ, say which the record follows and why (the most common form, or the one closest to the studio's case). An element no source gives is left out; never fill a gap with a guess.
- The Differences table stays empty; the main session adds the studio's reasons.
- If a source teaches how something works underneath rather than what it shows, note it in the record's Steps with its source; do not add research entries (the research index is at its size limit).

## How to work

- No browser, no dev server, no deploy, no git commit, no package install. Touch only `docs/studio/reference/patterns/` and the INDEX rows.
- Write each record as soon as it is ready; keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s12-records-progress.md` current.
- Your report: the first line is the exact model name your system prompt gives you; each record with its sources; each place the sources differed and which way the record went; anything no source settled.
