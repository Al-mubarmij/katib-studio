# The library on a phone: find, open, rename, move to trash, restore

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The desk's journey is `the-library.md`; this is its phone form, with the same words._

- **Journey:** a writer finds a project on a phone, opens it, renames it, moves it to the Trash, and brings it back.
- **Who walks it:** every writer on a phone, every session; the ordering acts a few times a month.
- **Primary product:** Apple Notes and Pages for iPhone, for the long press and the swipe on a row; Google Drive for Android, for the ⋮ menu and the Trash.
- **Cross-checks:** Files for iPad; Material Lists and Gestures.
- **Sources:**
  - Apple Notes for iPhone, "Delete and recover notes": https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/27/ios/27 ("swipe left on the note, then tap Delete. Or touch and hold the note, then tap Delete."; "Recover a note: Swipe left on the note, then tap Move.")
  - Pages for iPhone, "Open a document": https://support.apple.com/guide/pages-iphone/open-a-document-tancdeedb11c/15.3/ios/1.0 ("Tap a thumbnail"); "Delete a document": https://support.apple.com/guide/pages-iphone/delete-a-document-tancfc4d5c02/15.3/ios/1.0 ("Touch and hold the document thumbnail, lift your finger, then tap Delete.")
  - Google Drive for Android, "Organize files": https://support.google.com/drive/answer/2375091?hl=en&co=GENIE.Platform%3DAndroid ("Next to the file's name, tap More"); "Find files": https://support.google.com/drive/answer/2375114?hl=en&co=GENIE.Platform%3DAndroid ("At the top, tap Search in Drive."); "Delete and restore files": https://support.google.com/drive/answer/2375102?hl=en&co=GENIE.Platform%3DAndroid ("In the upper left, tap Menu. Tap Trash."; "Delete forever")
  - Material 3, Lists: https://m3.material.io/components/lists/guidelines ("Swipeable list items should include alternative ways to access hidden actions, such as a more icon.")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens the studio | the library: the search field at the top, the projects as rows, New project at the bottom | `../search-on-a-phone.md`, `../a-create-button-and-its-menu.md` | Drive: "At the top, tap Search in Drive." |
| 2 | phone | taps a row | the project, on its document | `../the-navigation-stack.md` | Pages: "Tap a thumbnail" |
| 3 | phone | touches and holds a row, or taps its ⋮ | the row's menu: the desk card's rows | `../a-long-press-menu-on-a-row.md` | Pages: "Touch and hold the document thumbnail, lift your finger"; Drive: "Next to the file's name, tap More" |
| 4 | phone | taps "Rename…", types, taps Done | the name, changed on the row | same record | — |
| 5 | phone | swipes a row and taps "Move to trash", or swipes fully | the row leaves; a passing notice offers Undo | `../swipe-actions-on-a-row.md`, `../notices-that-pass.md` | Notes: "swipe left on the note, then tap Delete." |
| 6 | phone | taps the Trash, the list's last row | the Trash, pushed | `../the-navigation-stack.md` | Drive: "Tap Trash." |
| 7 | phone | swipes a row and taps "Restore" | the project is back in the library | `../swipe-actions-on-a-row.md` | Notes: "Swipe left on the note, then tap Move." |
| 8 | phone | swipes and taps "Delete forever", then confirms | the row is gone | same record | Drive: "Delete forever" |

**Counts:** open 1 · rename 3 · move to trash 2 (a full swipe: 1) · restore 2 (from the Trash) · delete forever 3 · 0 emails · 1 typed field.

**Before (the built shell):** open 1 scroll + 1 tap · rename 3 · delete 3 (⋮, "Delete…", "Delete") · Trash a scroll to the list's end · no long press, no swipe.

## Variants

- **A shared project:** its row carries the shared card's menu (`../a-shared-item-in-the-file-list.md`); its Trash rows state 30 days, as on the desk.
- **Shared with me:** the "Shared with me" toggle as on the desk (`LibraryPage.tsx:667-676`).
- **A tablet, 600 and up:** the desk's card grid, the same long press and ⋮; Material Lists: "Information displayed in list items on mobile can change to cards on tablet and desktop."
- **With a screen reader:** the ⋮ button holds every row's act; swipe and long press are shortcuts (Material).
- **In Arabic:** titles show right to left inside their rows; an Arabic interface would reveal the swipe's act at the left and put ⋮ at the left (HIG Right to left); with English chrome, as above.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 5 | "Move to trash", not Notes' "Delete" | the studio's word for the reversible act; the desk's journey proposes it (`the-library.md`, Differences row 6) | ADR 0039; as that record rules |
| 3 | the menu adds "Duplicate" | the desk's journey adds it (`the-library.md`, row 5) | as that record rules |
| 6 | the Trash stays a row at the list's end, not a place in a menu | Notes keeps Recently Deleted in its folder list; Drive keeps it in its Menu. The studio's desk already has it at the list's end | this record |
