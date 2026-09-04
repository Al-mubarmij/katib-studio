# Trash, version history, and diff view — grounding for Cuts, Versions, and the comparison lens

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (CutsTab/VersionsTab/VersionComparisonLens). Notion Trash, Google Docs Version History, Git branch graph, GitHub diff `<ins>`/`<del>`. Checked 2026-08-22. **Part C added 2026-08-27 (G15, build-wave grounding):** a PROJECT-level Trash on the landing page — Notion/Figma/Drive all fix ONE entry point opening a flat restore/delete-forever list, against the studio's own document Trash already leaking as inline rows on the front door (`LibraryPage.tsx:409-427`) and projects having no soft-delete at all today (`deleteProjectAction` refuses rather than trashes a non-empty project) — a real data-model addition, not just a UI move.

**Date checked: 2026-08-22.**

**The question.** P11 needs real precedents for three related "nothing is lost, here is
what changed" surfaces: `CutsTab.tsx` (a searchable tray of removed sections and removed
takes, each restorable), `VersionsTab.tsx` (a save-history GRAPH with named milestones
and branches), and `VersionComparisonLens.tsx` (a two-version diff, additions/deletions
marked inline).

---

## Part A — the cut tray (CutsTab)

- **Notion — Trash.** Trash lives at the bottom of the sidebar; opening it lets a writer
  **search** for a specific deleted page, and each entry offers a **Restore page**
  action. Deleted pages remain searchable and restorable for a retention window (30 days
  on most plans). — [Delete & restore content in
  Notion](https://www.notion.com/help/duplicate-delete-and-restore-content), Notion Help
  Center. Checked 2026-08-22: **confirmed** — a flat, searchable, restorable list of
  removed items, reachable from the app's own navigation, is real shipped behaviour and
  matches CutsTab's shape closely: a flat search field filtering title/preview, a Restore
  button per row.
- **Verdict:** CutsTab.tsx's form is grounded. Its second group (removed TAKES, filed
  beside removed sections in the same tray "so it can be searched by its words and
  restored... nothing is lost, one place to look") is this studio's own extension —
  Notion's Trash holds one kind of object (pages); folding a second, different-shaped
  object (alternate section drafts) into the same tray has no direct external precedent,
  but the underlying principle (one place to look for everything reversible) is not
  invented taste, it is the same "nothing is lost" idea Notion's own Trash exists to
  serve, applied to a second object type the studio itself defines (`Take`). Cite this
  entry; the takes-in-the-same-tray decision is a legitimate, disclosed generalization,
  not composition from nothing.

## Part B — the version graph (VersionsTab)

- **Google Docs — Version History.** A writer can **name a version** ("Name this
  version," up to 40 named versions per document) and **restore** an older version with
  one action ("Restore this version"). — [Find what's changed in a
  file](https://support.google.com/docs/answer/190843), Google Docs Editors Help.
  Checked 2026-08-22: **confirmed** for the naming/restore half of VersionsTab's own
  described behaviour ("shown as the version GRAPH... as in Google Docs" — restore a past
  save, name a milestone with "Lock draft"). Docs' own history is explicitly **LINEAR**;
  the search results found no branching feature in Docs (a live Figma feature request
  thread asking for exactly this — "include branch names in version history" — is itself
  evidence no shipped writing tool does this yet).
- **Git commit graphs.** Branching-on-restore ("saving after restoring an older version
  starts a new branch off that node") is the standard shape of a **version-control commit
  graph** — every branch/merge visualization tool (`git log --graph`, GitKraken, VS
  Code's Git Graph extension) draws exactly this: a node per save, children indented
  under the parent they diverged from. GitHub Desktop notably does NOT ship a built-in
  graph view (a tracked, still-open feature request — [Git tree diagram · Issue
  #18390](https://github.com/desktop/desktop/issues/18390), desktop/desktop), showing the
  convention is real in the tooling category (developer version control) without being
  universal even there.
- **Verdict:** VersionsTab.tsx is a **real synthesis of two independently-attested
  conventions**, not an invented form — Google Docs' naming/restore semantics (source
  above) plus a Git-style branch-on-diverge graph (source above) — but no single SHIPPED
  tool combines both in one surface the way VersionsTab does. This is worth a light
  owner look before the file moves to the census (per the guard's own stated limit: the
  guard proves a real precedent exists for each ingredient, not that the combination has
  been seen assembled exactly this way) — flag, don't block.

## Part C — the diff view (VersionComparisonLens)

- **GitHub's unified diff view.** Removed lines are prefixed `-` and shown in red; added
  lines are prefixed `+` and shown in green; unchanged lines carry no prefix. A red line
  immediately followed by a green line reads as an edit (old removed, new added). —
  general GitHub diff documentation, corroborated across multiple current guides
  (RapidDevelopers' "View Commit Diffs in GitHub," Medium's "A User's Guide to
  Understanding GitHub's Git Diff"). Checked 2026-08-22.
- **The underlying semantic markup.** `<ins>` (inserted text) and `<del>` (deleted text)
  are the HTML Living Standard's own elements for exactly this — VersionComparisonLens
  already uses `<ins className="ed-version-compare-addition">` /
  `<del className="ed-version-compare-deletion">`, the standard's own vocabulary, not an
  invented pair of classes.
- **Verdict:** **confirmed, strong, low-risk match.** The component's existing choice of
  semantic `<ins>`/`<del>` plus addition/deletion styling already follows the real, named
  convention every diff viewer (GitHub, GitLab, Word's Track Changes rendering, Google
  Docs' "Compare documents") converges on. Needs only the formal citation.

## Verdict summary

CutsTab and VersionComparisonLens are solidly grounded (cite this entry). VersionsTab's
two ingredients are each real but their combination is a studio-original synthesis —
flagged for a light owner look, not a reshape.

## Part C — a PROJECT-level Trash on the landing page (extended 2026-08-27, G15,
build-wave grounding)

**The owner:** deleted PROJECTS should live in one card that looks like a trash can,
opening its own page of deleted-project cards — "don't invent things."

### What exists today, confirmed by direct read (2026-08-27)

**Documents already have real soft-delete, and it already leaks onto the landing page —
this is the exact thing the owner is reacting to.** `apps/studio/src/shared/
persistence/trashStore.ts` — a `TrashRecord` (`id`, `deletedAt`, `state: 'prepared' |
'trashed'`, the full `document`, its `versions`/`cuts`/`takes`) keyed in
`katib.trash.v1`, with `listTrash()`/`trashSummaries()` already read by
`StudioProvider.tsx` (`trashedDocuments` state, line 1009; `trashSummaries()` called at
1509/2106). **But `LibraryPage.tsx:409-427` renders every trashed document as its OWN
row, in its OWN inline `<section aria-labelledby="trash-heading">`, directly on the main
landing page** (`TrashCard.tsx`, one row per trashed document, each with its own
Restore/Erase buttons right there) — real, working soft-delete, but presented as rows
leaking onto the front door rather than tucked behind one entry point, which is
precisely the "don't invent things... rows on the landing page" the owner names. This
is Part A's own CutsTab precedent family, one level up — Notion's Trash pattern
(already cited above) is the shipped MODEL for the data, but not yet the shipped FORM
for the landing-page surface.

**Projects do not have the same soft-delete, and today's project-delete gesture does
not actually work when a project has documents.** `deleteProjectAction`
(`apps/studio/src/features/session/StudioProvider.tsx:2581-2607`) calls
`projectsRepo.delete(id)` directly — a real, permanent delete — but is guarded to REFUSE
whenever the project still holds live documents OR still-trashed documents ("Restore or
erase them first"), so pressing Delete on a non-empty project's card
(`ProjectRow.tsx:83`'s inline two-click confirm, `useInlineConfirm`, "Delete “X”?
[Delete] [Cancel]") shows an error notice rather than deleting anything — there is
today no single gesture that removes a non-empty project at all, soft or hard. **This
sharpens the owner's ask rather than contradicting it**: a project-level Trash (with its
own soft-delete) is not just a nicer presentation of an existing capability, it would be
the first way to actually delete a project that still holds work, cascading its
documents into the same Trash rather than refusing outright. This is a real data-model
gap, not a UI-only fix — the spec below needs a `TrashRecord`-shaped store for PROJECTS
(or a project-level soft-delete flag), mirroring the document Trash's own already-proven
shape rather than inventing a second one.

### The launcher-surface form, checked against three real trash surfaces

- **Notion's Trash** (already cited above, Part A): lives at the BOTTOM of the sidebar —
  a fixed, always-present entry, not a card inside the main content grid — opens to a
  flat, searchable list with a restore (curved-arrow icon) and a permanent-delete
  (trash icon) action per row, 30-day default retention before auto-purge (Notion Help,
  `duplicate-delete-and-restore-content`, fetched 2026-08-27).
- **Figma's Trash** (Figma Help, `delete-and-restore-files`, fetched 2026-08-27): reached
  from the file browser; each row offers Restore (to its original location, if the
  folder still exists — full fidelity: permissions, comments, version history) or
  Permanently delete (irreversible, explicit second confirm: "Permanently delete file").
  No fixed retention window found in the fetched source — deleted files stay until
  explicitly purged (a real difference from Notion's own auto-expiring 30 days, named
  rather than assumed the same).
- **Google Drive's Trash** (Google Drive Help, fetched 2026-08-27): a fixed 30-day
  auto-purge (Google's own Workspace blog post dates this policy to 2020-10-13), a
  one-click Restore inside the 30-day window, and a "Delete forever" action that bypasses
  the window.

**Verdict: every real trash surface checked is (a) ONE fixed, named entry point — not a
card generated per deletion — that (b) opens to a flat list of the deleted items
themselves, each carrying (c) a Restore action and a permanent-delete action, and (d)
states its retention policy explicitly where one exists (two of three tools purge
automatically; one does not).** This matches the owner's own description closely: "one
card that looks like the trash" is the FIXED ENTRY POINT (Notion's sidebar row is the
closest single-control precedent; this studio's own card-grid launcher, ADR 0138/G10,
makes a CARD the natural equivalent object on a grid-shaped surface rather than a
sidebar row), and "opening its own page of deleted-project cards" is the flat list every
one of the three tools shows.

### The spec

1. **Data model** — a new `ProjectTrashRecord` (or a soft-delete flag directly on the
   project record read by `projectsRepo`), mirroring `TrashRecord`'s own shape:
   `id`, `deletedAt`, the project's own fields. `deleteProjectAction` moves the project
   into this store instead of calling `projectsRepo.delete(id)` outright; a new
   `restoreProjectAction`/`eraseProjectAction` pair (mirroring the document Trash's own
   `restoreDocument`/`eraseDocument` shape, grepped this pass at
   `StudioProvider.tsx`'s document-Trash call sites) completes the pair. **This is new
   code, not a relabeling** — flagged plainly per the brief, since it is the one part of
   this section that is not just a UI rearrangement.
2. **The card** — ONE FIXED card at a stable position in `LibraryPage.tsx`'s own project
   grid (not generated per deleted item; the trash-can icon this file's own
   `icon-systems.md` entry already supplies via `TrashIcon`, already used on
   `ProjectRow.tsx`'s per-row delete button, reused here as the card's own glyph),
   showing a count (a plain fact, ADR 0004) and opening the Trash page on press —
   matching Notion's fixed-entry-point shape, placed on the card grid because that is
   this studio's own launcher's real surface (ADR 0138), not a sidebar Katib does not
   have. **This one card replaces `LibraryPage.tsx:409-427`'s own existing inline
   `trash-heading` section outright** — the already-working document Trash does not get
   a second UI, it moves behind this same card (its count folds in alongside the new
   project-Trash count, or the page shows both kinds in one list per point 3).
3. **The Trash page** — a flat list/grid, reusing the SAME `TrashCard.tsx`/card
   component `LibraryPage.tsx` already renders for documents (extended to also render a
   deleted PROJECT'S row in the same list, per ADR 0046 — one pattern, one
   implementation, rather than two visually different trash rows for the two object
   kinds), each carrying `deletedAt` (the document Trash's own already-shipped
   `deletedAt` field, `trashStore.ts`'s own comment already names the exact bug this
   avoids: "two documents with the same name sat side by side with nothing to tell them
   apart") and each keeping its own Restore/Delete-forever actions unchanged in meaning
   from today's `TrashCard.tsx`. A back control returns to the main library (this
   corpus's own `sub-surfaces-and-the-way-back.md` entry already covers this convention
   — reuse, not new research).
4. **Retention wording** — the survey splits (Notion/Drive auto-purge at 30 days; Figma
   does not) — **no auto-purge is proposed for this pass**, matching the studio's own
   already-conservative document-Trash behaviour (`trashStore.ts` has no purge timer
   found in this pass's read) and ADR 0004's own honesty rule: stating a 30-day policy
   the app does not enforce would be a false claim on screen. If a retention policy is
   wanted later, it is a separate, explicit decision, not a default to copy silently.

### Guard obligations

- `precedents.test.ts` — the new Trash card and page are new writer-facing surfaces;
  each needs a `Precedent:` line citing this entry (Notion/Figma/Drive, all three named
  above).
- `vocabulary.test.ts` — "Trash" is a candidate reserved word (the document-level
  feature already uses it internally, `TRASH_KEY`/`TrashRecord`, but check whether
  "Trash" reaches writer-facing prose anywhere else with a different sense before this
  ships it as a second visible surface).
- A new data-migration/compat check: existing `.ktb` archives and already-open projects
  predate this store — `deleteProjectAction`'s new soft-delete path must read-forward
  cleanly the same way `trashStore.ts`'s own `deletedAt` comment already documents doing
  for documents.

Checked 2026-08-27.
