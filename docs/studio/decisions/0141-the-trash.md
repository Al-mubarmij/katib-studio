# ADR 0141 — The Trash: one home for everything deleted, and a project that can finally be deleted

- **Status:** Accepted. The Trash card and the Trash page here are live. **ADR 0199** (2026-09-05) declared this superseded, and **ADR 0201** reverted ADR 0199 the same day without the code ever reaching `main`, so this record stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_ Point 5 rewritten 2026-09-25 for ADR 0236's S-12b: a shared project's Trash keeps 30 days.
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  register row 34 — "don't invent things", said of deleted things listed as rows on the
  landing page; the intent stated there: ONE card that looks like the trash, opening its
  own page of deleted-project cards).
- **Grounding:** [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G15 and [`research/trash-and-version-history-patterns.md`](../research/trash-and-version-history-patterns.md)
  Part C (Notion's Trash, Figma's Deleted files, Google Drive's Trash — all fetched
  2026-08-27).
- **Amends:** ADR 0049 §3 (the front door — its inline Trash section goes), ADR 0138 (the
  card grid — the Trash entry joins it), ADR 0046 (one pattern: the Trash row now serves
  two kinds of object). Nothing is reverted: durable Trash for documents, its two-step
  Erase confirm, and the no-orphans invariant all stand exactly as they were.

## Context

Two things were true on the landing page, and only one of them was a presentation
problem.

**Documents already had a real, working soft-delete, presented wrongly.**
`shared/persistence/trashStore.ts` has held a complete working record per trashed
document since Trash shipped — the document, its versions, its cuts, its takes, and when
it went. But `LibraryPage.tsx` rendered every one of them as its own row, in its own
inline section, directly on the front door. That is the form the owner rejected, and no
real trash surface ships it.

**Projects had no soft-delete at all, and the gap had become a dead end.**
`deleteProjectAction` called `projectsRepo.delete(id)` — a permanent removal — so it was
guarded to refuse whenever the project still held live documents OR documents in Trash,
on the reasoning that a project must never take writing with it. The front door greyed
the card's Delete… row with the same two reasons. Both halves were right about the danger
and wrong about the remedy: **a writer who wanted a project with work in it gone had no
gesture that removed it at all**, and the greyed row's "move them out first" named a
chore rather than an act. Found this pass (§G15) and recorded plainly: this was not a
silent no-op — the row greyed with a reason and the provider refused out loud — but the
result was the same dead end, which is worse than either symptom suggests.

Three real trash surfaces were checked (corpus Part C, all fetched 2026-08-27) and they
agree on four things: **ONE fixed, named entry point**, never a card generated per
deletion; it opens a **flat list of the deleted items themselves**; each row carries
**Restore and a permanent-delete action**; and a **retention policy is stated only where
one actually exists** (Notion and Drive purge at 30 days; Figma does not).

## Decision

1. **Project soft-delete, as a real data-model addition** —
   `shared/persistence/projectTrashStore.ts`, mirroring `trashStore.ts`'s own proven
   shape rather than inventing a second one. A `ProjectTrashRecord` holds the project
   itself plus two lists: `documentIds`, the LIVE documents that went to Trash with it,
   which Restore brings back; and `keptInTrashIds`, the documents already in Trash when
   the project went, which Restore leaves exactly where the writer put them. Erase takes
   both. The documents themselves go through `moveToTrash` unchanged — one Trash, not
   two. Ids never move; `.ktb` archives are untouched (an export reads the projects and
   documents stores, and a trashed project is in neither); and every read is tolerant of
   a record written by an older build (a missing `deletedAt` prints no time rather than
   inventing one, ADR 0004; a missing id list reads as empty). `recoverProjectTrash`
   finishes an interrupted delete forward on the next load, the way `recoverTrash`
   already does for documents.

2. **Delete a project by moving it to Trash.** `deleteProjectAction` now takes the
   project and the work inside it to Trash, posts `Moved "X" and its N documents to
   Trash` with an **Undo**, and is refused only for the default project, which has
   nowhere for its contents to go. The two old refusals are gone with the permanence
   that made them necessary. `deleteBlockedReason` on the launcher is down to that one
   reason, so a real project's Delete… row is live.

3. **One Trash card on the launcher.** A fixed control below the project grid, wearing
   the card's own clothes (ADR 0138) — the shipped `TrashIcon`, the word Trash, and a
   plain count that reads "Empty" rather than "0". It is fixed, not generated: it holds
   its place whether the bin is full or empty, and is left off only on the true first
   run, where NN/g's orient-before-you-offer rule governs.

4. **One Trash page.** `pages/library/TrashPage.tsx` — a flat list of everything
   deleted, newest first, with `TrashCard` extended to render a project's row in the
   same shape as a document's (ADR 0046: one pattern, not two rows that look alike). Only
   the line of plain facts differs — a document says which project it came out of, a
   project says its kind and how much is in it. Both keep Restore and Erase permanently,
   unchanged in meaning, with the same `useInlineConfirm` two-step in front of Erase. A
   project's confirm names its cascade ("Erase X and 3 documents forever?") rather than
   letting the writer find out afterwards. The way back is the corpus's own already-
   checked convention: a leading-edge control, one level up, naming its destination.

5. **A writer's own project is never purged; a shared project goes 30 days after it was
   trashed.** What the writer deletes on their own machine stays in the Trash until they
   erase it, so the page prints no expiry for it: a policy the app does not enforce would be
   a false claim on screen (ADR 0004). A shared project lives on the server, and there the
   Trash keeps Drive's and Notion's 30 days: the daily purge deletes it forever 30 days
   after its owner moved it there, and the Trash says so while it holds one (ADR 0236's
   S-12b; `reference/patterns/deleting-a-shared-item.md` step 5 and row 13).

6. **A document that went down with its project is not listed twice.** It is in the
   document Trash — nothing is lost — but its row is folded into its project's, because
   restoring it alone would put it back naming a project that does not exist. That is the
   orphan the front door's old delete guard was written against (ADR 0049), and folding
   is what keeps that invariant true now that the refusal is gone.

7. **"In Trash" was dropped from the row.** On a page whose heading is Trash it repeated
   what the writer could already see. The two facts that tell two same-named rows apart —
   where it came from, when it went — stay, because that is what they were for.

## Consequences

- **The dead end is closed.** A project holding work can be deleted, in one gesture, and
  come back in one. This is the first time that has been true.
- **The no-orphans invariant is held by a better mechanism.** It used to be held by
  refusing; it is now held by taking the whole job to Trash together and folding the
  rows. `StudioProvider.test.tsx`'s own "so Restore always has a home to land in" test
  survives, rewritten around the new mechanism rather than deleted.
- **The front door is quieter.** Deleted things no longer accumulate on the first screen
  a writer sees.
- **Guards answered.** `TrashPage.tsx` joins the precedents census with its `Precedent:`
  line citing the corpus entry; `TrashCard.tsx` and `ProjectRow.tsx` stay outside the
  suffix net, covered by their pages' citations. No `vocabulary.test.ts` row was needed:
  "Trash" carries exactly one writer-facing meaning in the studio — the durable holding
  place — and this pass gives it one more surface, not a second meaning. `CutsTab`'s tray
  is the *Cuts* tray and never uses the word.
- **Stated limits.** The Trash page is local state inside `LibraryPage`, not a third
  `StudioView`: it is a drill-down from the chooser, and keeping it local is what keeps
  exactly one `<main>` landmark live. There is no search on the Trash page — Notion's
  Trash has one, and it will start to matter when a bin holds many items; it is left out
  deliberately rather than by oversight, and named here so it is not rediscovered as a
  defect. Nothing purges, so a bin only ever grows until the writer empties it.
