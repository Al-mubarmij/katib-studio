# S-12: what the pattern records hold that S-12 did not build

_The S-12 builder's list, kept verbatim, 2026-09-25 (Opus 5.5, subagent). The unit S-12b in ADR 0236 §6 builds each row as its record gives it, or records it as a Difference with its reason._


Part 1
- Library shared card: the ⋯ trigger keeps the library's one card menu (CardMenu, ADR 0136), whose
  names "More actions" / "More actions for [name]" are not in a-shared-item-in-the-file-list.md
  (the record opens the menu by right click, which the card also does).
- Rename greyed for a viewer/commenter carries roleLimits' existing S-6b sentences ("You can view
  this project but not change it." / "You can comment on this project but not change it."), the
  owner's greyed-with-reason ruling; no Differences row holds them.
- Copy link from the card: no notice ("Link copied." is the Share dialog's own, not the record's).
- Duplicate: the copy keeps the project's own name; no "Copy of" / "(Copy)" words.
- Leave: no notice after leaving ("You left X." removed); no sentence in the confirmation.
- Move to trash confirmation: the one button "Move project to trash"; no heading, sentence or Cancel.
- The rename field on a shared card is named by the project's name (aria-label value), no words.
- "You need access": after Send request the window closes; no "Request sent" words; the
  signed-in address line and "Switch account" were cut (not in access-ended.md).
- The shared card's type shows only when this device has the project's copy (a project never
  opened here shows none): the server's list carries no type.
- Failures of the card acts keep sharingClient's existing error sentences (not in any record).

Part 2
- Trash rows show only the name, the trashed date, Restore and Delete forever: no type, document
  count or "from project" facts; no "Trashed date" column label.
- A document's forever confirmation has no heading or sentence (the record gives them for a
  project only): Cancel and "Permanently delete".
- No notice after Delete forever (the "Erased … Saved Lines copied to Library memory remain."
  notice was dropped); the own Restore keeps its existing "Restored from Trash." notice.
- No Move to trash in the File menu (the record's File menu path) for a shared project.

Part 3
- The status is words only: Docs' status panel that opens from "Saved" (rows 2 to 5) is not
  built; "All changes saved" shows as the status's tooltip.
- Rows 3 to 15 (turning offline on) are not built: the studio keeps a copy by itself, as Figma
  and Linear do.
- Rows 24 to 28 (Figma's sign-out with offline changes: "Sync your offline changes", "Discard &
  Log out") are not built; signing out keeps a copy with unsent work for the next sign-in.
- Rows 29 to 36 (the file list's banner and list of items with unsynced offline changes) are not
  built.
- A change made offline that the server refuses (a moved section someone deleted) is said in
  S-6b's words, and then no "were synced" notice follows (the work did not all sync).
- The conflicts notice shows no Review when the person's role keeps no versions.
- A studio opened offline with no one remembered on this device opens signed out: no words.

Part 4
- The project's Trash window has no search field (row 4), no "Last edited by" or "In" filters
  (rows 5 and 6), no opening a deleted document to read it (row 7's "Opening it shows its
  contents"), no Delete forever, no deleted date, and no words when the list is empty.
- Deleting keeps the studio's existing notice, 'Moved "[name]" to Trash' with Undo (Linear's
  undo in the record's step 2, but not its words).
- Restore for a viewer or commenter is greyed with roleLimits' S-6b sentences; a refused restore
  says the same sentence as a notice.
- Version history (rows 9 to 11) is left as S-6b/S-14 built it; no new way into a deleted
  document's own history.
- Help gained two plain notes ("Deleted documents", "Deleting your account"); Help is not a
  pattern surface.
- Account: the list names only the projects others are in, and [number] counts them; projects
  the person owns alone on the server also go (as S-8 did), not named. No email to the people
  who lose a project when its owner's account goes. Row 1's "Delete my account" and row 2's
  line are not used: C-2's "Delete account" (account-settings.md) stays. The button waits for
  the person's list; a failed read shows a-problem-with-the-service.md's two lines.
