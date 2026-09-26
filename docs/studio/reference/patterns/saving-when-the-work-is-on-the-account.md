# Saving when the work is on the account

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0248's unit ACCT-0, for ACCT-5 (saving and the safety surfaces, by where the project lives). Every quotation is copied from the page named in Sources, as `research/projects-kept-on-the-account.md` holds it, read on the date below._

- **Pattern:** Where the work is kept decides how it is saved. Work on the account saves as it changes, with no Save to press and a way to take a copy; work kept only on the computer is saved by the person, and after a crash the app offers what it recovered.
- **Sources:** five, read on the date below. Word is the one product that keeps both rules in one app, chosen by where the file lives: AutoSave for a file on OneDrive, and Save, with Document Recovery after a crash, for a file on the computer. Google Docs and Figma keep everything on the account and have no Save to press; Pages saves by itself wherever the file is. The record follows Word, whose split is the studio's (a signed-in writer's projects on the account, a signed-out desk's in the browser), with Docs' and Figma's words for work on the account.
  - Microsoft Support, "What is AutoSave?": https://support.microsoft.com/en-us/office/what-is-autosave-6d6bd723-ebfd-4e40-b5f6-ae6e8088f7a5 ("AutoSave is enabled by default in Microsoft 365 when a file is stored on OneDrive, OneDrive for Business, or SharePoint Online."; for a file on "a local path like C:\\", "AutoSave is disabled."; "Save As isn't on the File menu when you open a document from OneDrive, OneDrive for Business or SharePoint Online. In these cases, the Save a Copy command appears on the File menu instead.")
  - Microsoft Support, "Recover your Microsoft 365 files": https://support.microsoft.com/en-us/office/recover-your-microsoft-365-files-dc901de2-acae-47f2-9175-fb5a91e9b3c8 ("When a Microsoft 365 app closes unexpectedly before you save your most recent changes, the next time you open the app, Document Recovery automatically opens to help you get your file back."; "the safest way to work is to store your files on OneDrive or SharePoint and use AutoSave.")
  - Google Docs Editors Help, "Switch from Microsoft Word to Google Docs": https://support.google.com/docs/answer/9310150 ("Your document saves automatically in Drive as you work, so you don't need to click Save.")
  - Figma Help, "What can I do offline in Figma?": https://help.figma.com/hc/en-us/articles/360040328553 ("Working in the cloud means you don't have to worry about regularly saving or backing up your files. Figma does that for you."; a copy on the computer with the File menu's "Save local copy")
  - Apple Support, "Save and name a document" in Pages for Mac: https://support.apple.com/guide/pages/save-and-name-a-document-tan95caaa4ff/mac ("After that, Pages automatically saves your document as you work.")
- **Date:** 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | toggle | AutoSave | Saves the file every few seconds as the person works; on for a file on the account, off for a file on the computer (Word). |
| 2 | menu item | Save a Copy | Makes a copy of a file on the account; shown on the File menu where Save As was (Word). |
| 3 | menu item | Save local copy | Makes a copy of the file on the computer (Figma). |
| 4 | heading | Document Recovery | Opens by itself after a crash, for a file saved by hand, with what the app recovered (Word). |

## Steps

1. The work is on the account. There is no Save to press (Docs, Figma); Word turns AutoSave on (row 1) and puts Save a Copy (row 2) where Save As was. The status by the work's name says it is saved (`working-offline-on-a-shared-item.md` rows 1 and 16 to 19).
2. The person wants a copy outside the account: Save a Copy (Word, row 2), Save local copy (Figma, row 3), or Download (Docs).
3. The work is kept only on the computer. The person saves it; Word's AutoSave is off. After a crash, Word opens Document Recovery (row 4) with what it kept.
4. Nothing warns about backups while the person works on the account: Figma's help says the opposite ("you don't have to worry about regularly saving or backing up your files"), and Word calls the account "the safest way to work".

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | — | Not shown: the studio has no switch. A project on the account always saves as it changes, and a signed-out writer's desk always saves when the writer saves, as ADR 0011 | ADR 0248 point 6 |
| 2, 3 | Download a copy (.ktb)… | The studio's File menu row that already makes a copy of the project; one act, one name | ADR 0039, one word one thing; ADR 0248 point 7 |
| 4 | — | Not shown for a project on the account, as step 3 is only for a file saved by hand. A signed-out writer's desk keeps the studio's crash strip, which it has already | ADR 0248 point 7 |
| Step 1 | File ▸ Save stays, greyed, with its reason: "This project saves as it changes." | A control that cannot act stays in place, greyed, and says why; Word removes Save As instead | ADR 0047; the owner, 2026-09-24; ADR 0248 point 6 |
| Step 1 | File ▸ Back up now is not on the File menu for a project on the account | The row has no job when every change is on the server a moment after it is made; Word takes Save As off the menu for a file on the account, the precedent for taking a row away | ADR 0248 point 7 |
