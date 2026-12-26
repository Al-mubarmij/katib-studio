# Version history on a phone

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). It is the phone form of the desk's `docs/studio/reference/patterns/version-history-in-a-document.md` (cited as "the desk's record"), for `VersionHistoryPanel.tsx` and the comparison lens `pickVersion` opens (`EditorPage.tsx:3215-3220`, as read 2026-09-26), on a compact size class. The desk is unchanged (ADR 0110, AC-0.1). Journey: `../journeys/version-history-on-a-phone.md`. Draft for the main session._

- **Pattern:** Going back through a document's past on a phone: a list of versions by time on its own screen, a version shown on its own screen, and a restore from there.
- **Sources:** all read on 2026-09-25. **Notion's mobile app is the primary product**: it is the one editor read that documents version history on a phone and says how it differs from the desk. Apple Pages is the cross-check (its restore works from the document list on iPhone and iPad). Google Docs is the negative case. **Where they differ:** Notion drops the comparison on a phone; Pages previews a version before restoring it; Docs has no history on a phone. The record follows Notion for the door and the list, and the desk's record for what a version shows (the studio keeps its comparison, see Differences).
  - Notion Help, "Delete & restore content": https://www.notion.com/help/duplicate-delete-and-restore-content ("Version history works a bit differently on mobile"; "Click the ••• icon at the top of your page."; "Tap Version history. You'll see a full list of versions organized by time."; "Detailed version comparison isn't available on mobile."; tap a version to view it; Restore).
  - Apple, Pages User Guide for iPhone, "Restore an earlier version of a document": https://support.apple.com/guide/pages-iphone/restore-an-earlier-version-of-a-document-tan7f1de6ec5/ios, and the iPad page at the same slug ("Select", the document, "Versions", a version, "Preview", "Save a Copy", "Restore", "Close", "Done"). Pass A's copy: Pass A's capture `pages-iphone-restore.txt` (not filed).
  - Google Docs Editors Help, "Find what's changed in a file", Android and iPhone & iPad tabs: https://support.google.com/docs/answer/190843 ("To see version history, open a document at docs.google.com on a computer.").
  - Apple HIG, "Toolbars", Pass A's `hig-toolbars.txt` ("Only specify one primary action, and put it on the trailing side of the toolbar").
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | ••• | The page's menu at the top (Notion). |
| 2 | menu item | Version history | Opens the list (Notion). Pages: "Versions", from the document list. |
| 3 | text | [time] | One row per version, "organized by time" (Notion), newest first (the desk's record). |
| 4 | other control | — | A tap on a row shows that version (Notion; Pages: then "Preview"). |
| 5 | button | Restore | Makes the shown version current (Notion; Pages "Restore"). |
| 6 | button | Save a Copy | Makes a new document from the version (Pages). |
| 7 | button | Close | Leaves without a change (Pages). |

States: on a phone Notion shows no comparison ("Detailed version comparison isn't available on mobile"). Retention by plan, "7 days (Free), 30 days (Plus), 90 days (Business), unlimited (Enterprise)" (Notion).

## Steps

1. The person taps •••, then Version history. The list of versions shows, newest first.
2. They tap a version. It shows.
3. They tap Restore. The page is that version; they are back on the page.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 2 | Version history, in the document's More menu on a phone; the desk's doors (the File menu row, the project bar's Last edit) stay | The desk's words; the phone's menu is Pass A's overflow record | the desk's record, rows 1 and 2 |
| 3 | the desk's rows: [version name], [time], [name] with a dot in their colour; "Only show named versions" at the top | One list, one set of words | the desk's record, rows 7 to 11 |
| list | a pushed screen with Back | Material list-detail at compact: one pane, Back in the detail; Pass A's navigation stack | ADR 0110 |
| 4 | the version's page as it was, read-only, with each person's changes in their colour, on its own pushed screen | The desk's comparison is one column of text and fits a phone; Notion's drop is not followed, because the studio's desk already shows it in one column | the desk's record, row 21 |
| 4 | Compared with [version name]. | Two versions the desk shows beside each other are read one at a time: the offline notice's Review opens the page before the changes, Older and Newer go to the other of the two and back, and the line says which version the highlighted words are not in | ADR 0259 point 1; C9-1 |
| 5 | Restore this version, the version screen's trailing action, then Restore | The desk's words (Google's); HIG Toolbars | the desk's record, rows 25 and 26 |
| 6 | Make a copy, in the version's More | The desk's word (Google's) for Pages' "Save a Copy" | the desk's record, row 17 |
| 7 | Back | The pushed screen's own way out (Pass A); the desk's "Back" at the top left | the desk's record, row 27 |
| restore | after a restore the page shows (`versionRestored`) | Today File ▸ Version history opens a dock the phone does not show (`openVersions`, `EditorPage.tsx:2821-2825`), and picking a version draws it in the stage while the phone shows the Inspector area (`:1578, 3215-3220`): two dead ends | the audit |
| roles | the same greyed rows and reasons for a viewer or a commenter (`roleLimits.ts`) | ADR 0236 §2a | ADR 0236 |
| Arabic | the times follow the interface's numerals; Back points right in an Arabic interface | the HIG, "Right to left" | the owner's D11 |
