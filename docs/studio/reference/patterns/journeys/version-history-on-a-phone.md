# Going back through versions on a phone

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). The desk's record is `docs/studio/reference/patterns/version-history-in-a-document.md`. Section 9 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence. Draft for the main session._

- **Journey:** A writer or an editor on a phone looks back through a document's versions, sees one as it was, and restores it or makes a copy.
- **Who walks it:** the writer and a shared project's editors; now and then, often after something went wrong.
- **Primary product:** Notion mobile, the one editor read that documents version history on a phone and says how it differs from the desk.
- **Cross-checks:** Apple Pages on iPhone and iPad (restore from the document list, with a preview), Google Docs (none on a phone).
- **Sources:** Notion Help, "Delete & restore content", https://www.notion.com/help/duplicate-delete-and-restore-content · Pages for iPhone, "Restore an earlier version of a document", https://support.apple.com/guide/pages-iphone/restore-an-earlier-version-of-a-document-tan7f1de6ec5/ios · Google Docs Editors Help, https://support.google.com/docs/answer/190843 (Android and iPhone & iPad tabs). All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md` Q2).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | taps ••• at the top of the page | the page's menu | Pass A's `the-overflow-menu.md` | "Click the ••• icon at the top of your page." |
| 2 | app | taps Version history | the list of versions | `../patterns/version-history-on-a-phone.md` | "Tap Version history. You'll see a full list of versions organized by time." |
| 3 | app | taps a version | that version | same record | none given; "Detailed version comparison isn't available on mobile." |
| 4 | app | taps Restore | the page, as that version | same record | "Restore" |

**Counts:** 4 taps · 3 screens (the menu, the list, the version) · 0 typed fields.

## Variants

- **Pages on iPhone and iPad:** from the document list, "Select", the document, "Versions", a version, "Preview", then "Save a Copy", "Restore" or "Close", and "Done". 8 taps.
- **Google Docs on a phone:** "To see version history, open a document at docs.google.com on a computer." Not on the phone.
- **The studio, on a phone (proposed):** More ▸ Version history (2 taps) pushes the list, the desk's rows; a version (1) pushes the page as it was, read-only, each person's changes in their colour; "Restore this version" at the top trailing edge, then "Restore" (2). **5 taps, 3 screens.** Back to the list, Back to the page.
- **The studio today, on the phone shell** (re-read 2026-09-26, after C-4 took Version history out of the dock's tabs): the Menu sheet, File, Version history (3 taps) opens the Properties dock on Version history but leaves the phone where it was (`openVersions`, `EditorPage.tsx:2821-2825`), so nothing visible changes; Inspector (1) shows it; a version (1) is drawn in the stage while the phone shows the Inspector area (`:1578, 3215-3220`), so again nothing visible changes. Two dead ends in one path.
- **A viewer or a commenter:** the list and the version, every act greyed with its reason (ADR 0236 §2a).
- **On a tablet:** the desk's panel at regular width.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 3 | the version shows its changes in each person's colour | the desk's comparison is one column and fits a phone; Notion's drop is not followed | the desk's record, row 21 |
| 4 | "Restore this version", then "Restore" | the desk's words (Google's) | the desk's record, rows 25 and 26 |
| after 4 | the page shows | today the picked version is drawn out of sight | the audit |
