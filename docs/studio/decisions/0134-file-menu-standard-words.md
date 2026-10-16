# ADR 0134 — The File menu speaks the standard words: Download, and Name this draft

- **Status:** Accepted. Relabel 2 superseded by ADR 0236 S-14 (2026-10-16): the row is Google Docs' own "Name current version…", under File ▸ Version history.
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  register issues 11–14, with 8–10's naming half), built to the owner's stated rules for
  the pass: roots not patches, no invented implementations, conventional form only.
- **Grounding:** [`reference/owner-feedback-grounding-2026-08-27.md`](../reference/owner-feedback-grounding-2026-08-27.md)
  §T3 and [`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
  second pass, 2026-08-27 (the per-row survey of real apps' words).
- **Amends:** the F6 File-menu naming pass recorded in `commands.ts` and
  `fileMenuNamesAndGroups.test.ts` (extended, not reverted), ADR 0126 (the Name-this-draft
  mechanism it proved working keeps working under the new name). Refines nothing in
  ADR 0012 (the `.ktb` pair's existence) or ADR 0115 (the backup engine).

## Context

The owner's live review could not read the File menu's save/copy/backup/version story:
"Copy this project" should say download (issue 11), "Add a Project Copy" should say copy
(issue 12), "Back up now" is "either redundant or doesn't make sense" (issue 13), and
"Lock draft" is "either not working or not necessary because … why is it not really
locking" (issue 14). The batched grounding pass surveyed real apps per row (§T3). Its
verdict: two labels diverge from the standard word and change; three stand exactly on the
standard and are settled here so they cannot be re-litigated.

## Decision — the two relabels

Both are **label-only** (ADR 0039): ids (`file.exportProject`, `file.lockDraft`), fields
(`exportProject`, `lockDraft`) and stored data never move.

1. **"Copy this project to a file (.ktb)…" → "Download a copy (.ktb)…"**
   (`commands.ts`, `file.exportProject`). The trade's own working rule (Twilio Paste #990;
   Microsoft 365's "Export ▸ Download as PDF"): **Export is for a format choice or a
   conversion; Download is the one-click save of already-in-its-own-format bytes.** `.ktb`
   offers no format choice, and the closest real precedent is a tool downloading its own
   native format — Excalidraw's menu row literally reads **"Download as .excalidraw
   file."** The "(.ktb)" suffix keeps the format named; the "…" stays because the row
   still opens a Save dialog (`saveKtb`) before writing. The noun "a copy" is deliberate:
   the file IS the Project Copy the neighbour row reads back — complementary nouns under
   different verbs, without restoring the one-sentence-with-a-word-swapped rhyme F6
   removed. The same act keeps ONE name everywhere it appears: the Library row's
   per-project button ("Download a copy", `ProjectRow.tsx`), the quota-full and
   no-backup-folder notices (`StudioProvider.tsx`), the unsupported-browser line
   (`backupFolderStore.ts`), Help (`helpContent.ts`, three places) and the long-video
   publish recipe's prose (`publishRecipes.ts`).

2. **"Lock draft…" → "Name current version…"** (`commands.ts`, `file.lockDraft`), under
   File ▸ Version history beside "See version history" (ADR 0236 S-14, from
   `reference/patterns/version-history-in-a-document.md` rows 2 to 5). The survey found three
   real precedents for the act — Google Docs' **"Name current version"**, Scrivener's
   **"Take Snapshot"**, Word's timestamp-only version list — and **none uses "Lock", and none
   locks anything**: the document stays fully editable, exactly as this studio's feature
   always behaved, so "Lock" failed ADR 0047's name-must-be-true test. From 2026-08-27 to
   S-14 the row read "Name this draft…" and focused a field at the top of the versions list;
   S-14 took Docs' words whole: the row opens a window whose box takes the name, with Cancel
   and Save, Save greyed until a name is typed, and the passing notice "Named [name].". The
   bar, its button and the blank-submit fallback name went with it; milestones already named
   keep their stored labels. The mechanism is unchanged (ADR 0126).

## Decision — the three survey-settled keeps

Recorded so the same rows are not re-argued from scratch:

- **"Add a Project Copy (.ktb)…" keeps its label** (issue 12 — the owner proposed
  "copy"). No surveyed app uses "Copy" as the verb for an additive import; every one uses
  **Import** or **Add** (Notion's Import, Obsidian's import plugins, Excalidraw's own
  Open dialog for `.excalidraw`). The shipped "Add" already matches the standard — the
  defect the owner felt was the NEIGHBOUR's word, fixed by relabel 1.
- **"Back up now" keeps its label** (issue 13). It is Time Machine's own menu-bar wording
  for the same act, re-verified, with the Dropbox/Backblaze family shipping the same
  shape. The confusion was three neighbouring rows all reading "save my project
  somewhere"; with Download / Add / Back up as the three verbs, the rows now differ by
  name, which is how every surveyed app keeps them apart.
- **"Duplicate" and "Move to" keep their words** (issues 9–10's naming half).
  "Duplicate" is Notion/Apple's own word (Docs: "Make a copy"); "Move to" is the
  universal verb (Notion's own). Whether the ACTS belong in the one-project model at all
  is an owner product question, not a naming one — moved to OPEN-QUESTIONS §A18 with the
  survey's corroborating evidence (Obsidian ships no built-in cross-vault move).

## Consequences

- `fileMenuNamesAndGroups.test.ts` pins the new export label, and its retired-path sweep
  now refuses "Copy this project to a file" and "Lock draft" in pack prose.
- `keyboard.spec.ts`'s B3 pin (ADR 0126) is renamed with the feature; its locators are
  structural (`form:has(button[type="submit"])`) and unchanged, so what it proves —
  real-Enter implicit submission — is untouched. Updated by exact string mapping; the
  e2e suite was not run in this session (no-browser rule).
- `vocabulary.test.ts` needed no new row: neither "download" nor "lock" carries one, and
  the rename removes writer-facing "Lock" rather than adding a second sense. The
  `backup` row's descriptive text now quotes the new label.
- OPEN-QUESTIONS §A18 carries the owner's open product question (issues 8–10): the
  multi-document model itself, and Duplicate/Move to's place in it.
