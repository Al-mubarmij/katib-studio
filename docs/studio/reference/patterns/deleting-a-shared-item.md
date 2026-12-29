# Deleting a shared item

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** The owner deletes an item other people can open: it goes to the owner's Trash, can be restored from there, and is gone for everyone only when it is deleted forever.
- **Sources:** eleven, read on the date below. All four makers, Google, Figma, Notion and Dropbox, put a deleted item in a Trash first and let it be restored, with its sharing, before it is deleted for good. They differ on what the others see in between. Google Drive keeps the item open to them until it is deleted forever, in three articles ("Anyone you shared your file with can continue to access it until the file is permanently deleted."); Dropbox's help says the same of a shared folder's owner ("After you permanently delete it, the folder is deleted from the Dropbox accounts of all members"). Figma removes the file for everyone at once and lists it in the Trash of each person who has access. Google's own Docs article says both: "If you're the owner of the file, others can view it until you permanently delete the file", and, a paragraph later, that a deleted shared file is "completely removed from Drive for all collaborators". The record follows the three Drive articles and Dropbox, the form ADR 0236 §1 point 9 describes ("moves it, still shared, to the owner's Trash"). The Trash's words: "Trash", "Restore" and "Delete forever" are Drive's; Dropbox also says "Delete forever"; Figma says "Permanently delete". The one confirmation of a permanent delete read whole is Figma's, so the dialog's words are Figma's; Dropbox pairs its own "Delete forever" with a "Delete permanently" confirmation, so the two different words side by side are attested. Only Figma's help names a confirmation for moving a file to the Trash ("Move file to trash"); Dropbox says "Click Delete again to confirm", and Drive's help names none.
  - Google Drive Help, "Delete files in Google Drive": https://support.google.com/drive/answer/2375102 ("Important: Once you delete the file by moving it to your Trash, remember that: Anyone you shared your file with can continue to access it until the file is permanently deleted."; "If you're the owner of the file, anyone you shared the file with loses access when you permanently delete it."; "When you click Empty trash, the files in your trash are deleted forever."; "Files you move to the Trash are deleted forever after 30 days.")
  - Google Drive Help, "Learn what happens when you delete a file in Google Drive": https://support.google.com/drive/answer/14933051 ("If you're the owner of the file, others can continue to access it until the file is deleted forever.")
  - Google Drive Help, "Stop, limit, or change sharing", Delete a shared file: https://support.google.com/drive/answer/2494893 ("People that can view, comment, or edit can make a copy of the file until you permanently delete it. To permanently delete the file, click the file in your trash, and click Delete forever.")
  - Google Drive Help, "Recover a deleted file in Google Drive": https://support.google.com/drive/answer/1716222 ("On the left, click Trash."; "you can sort files by their 'Trashed date' date."; "Right-click the file. Click Restore."; "Files remain in Trash for 30 days, then they're deleted forever.")
  - Google Docs Editors Help, "Delete a document, spreadsheet, presentation, or video": https://support.google.com/docs/answer/6023494
  - Figma Help, "Delete and restore files": https://help.figma.com/hc/en-us/articles/360047512294-Delete-and-restore-files ("Moving a file to the trash will remove the file for all collaborators, not just yourself."; "Select Move file to trash to confirm."; "Restoring a file moves the file from trash back to its original folder, and restores access for anyone who had permissions on the file, at the time it moved to trash."; "Permanently deleting a file will get rid of the file forever for everyone who has access to it. This action cannot be reversed."), with its screenshots of the file menu, the Trash's menu and the permanent delete dialog
  - Figma Help, "Guide to the file browser": https://help.figma.com/hc/en-us/articles/14381406380183-Guide-to-the-file-browser ("Trash is an archive of any deleted files you have access to. This includes files you moved to the trash, and files that you have access to that someone else moved to the trash.")
  - Notion Help, "Delete & restore content": https://www.notion.com/help/duplicate-delete-and-restore-content ("By default, pages will remain in Trash for 30 days before they are permanently deleted from Trash."; "From there, you can restore the page or permanently delete it from the trash.")
  - Dropbox Help, "Delete a Dropbox file or folder": https://help.dropbox.com/delete-restore/delete-files ("As long as you're the owner, you can delete any file or folder in your Dropbox account, even if it's shared."; "Click Delete again to confirm.")
  - Dropbox Help, "How to restore or recover deleted files or folders in Dropbox": https://help.dropbox.com/delete-restore/recover-deleted-files-folders ("Beside the file or folder, click Delete forever. You'll have the option to Cancel or confirm by selecting Delete permanently.")
  - Dropbox Help, "What happens when I delete a file from my Dropbox account?": https://help.dropbox.com/delete-restore/deleted-files ("If you own the shared folder: After you permanently delete it, the folder is deleted from the Dropbox accounts of all members and their access is permanently removed.")
- **Date:** 2026-09-25

## Elements

_Rows 1 and 2 are the delete, rows 3 to 7, 12 and 13 the Trash, rows 8 to 11 the permanent delete. Row 13 was added for S-12b from Drive's "Recover a deleted file", saved 2026-09-25 (its Tip, under "Restore a file from Google Drive Trash")._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Move to trash | On the item's menu, the owner's (`a-shared-item-in-the-file-list.md`); also in the File menu with the item open (Docs; Figma's menu on the open file says "Trash"; Drive's help writes "Move to Trash"; Notion and Dropbox "Delete"). |
| 2 | button | Move file to trash | Confirms (Figma). The item leaves the owner's list and goes to the Trash. |
| 3 | link | Trash | In the sidebar; opens the Trash (Drive, Figma, Notion; Dropbox "Deleted files"). |
| 4 | text | [file name] | Each item in the Trash (Drive, Figma, Notion). |
| 5 | text | Trashed date | The column the Trash sorts by, when each item went there (Drive). |
| 6 | menu item | Restore | Puts the item back where it was, shared as it was (Drive, Figma, Notion, Dropbox). |
| 7 | menu item | Delete forever | Starts the permanent delete of one item (Drive, Dropbox; Figma "Permanently delete"). |
| 8 | heading | Permanently delete file | Heads the confirmation (Figma). |
| 9 | text | You're about to delete the file [name] forever. You won't be able to restore it. | Says what the delete does (Figma). |
| 10 | button | Cancel | Closes the confirmation and keeps the item in the Trash (Figma, Dropbox). |
| 11 | button | Permanently delete | Deletes the item for everyone; no one can open it after (Figma; Dropbox "Delete permanently"; Drive "Delete forever"). |
| 12 | button | Empty trash | Deletes everything in the Trash forever, after a confirmation whose button is "Delete forever" (Drive). |
| 13 | text | Files remain in Trash for 30 days, then they’re deleted forever. | Says how long an item stays in the Trash (Drive, "Recover a deleted file": "Tip: Files remain in Trash for 30 days, then they’re deleted forever."; Notion: "pages will remain in Trash for 30 days"). Step 5. |

## Steps

1. The owner presses Move to trash on the item, in the list or in the File menu with it open (row 1), and confirms (row 2). Drive gives this to the owner alone ("If you're not the owner of a file, you won't be able to delete it."), and in Dropbox a member's Delete only leaves the shared folder; Figma gives it to anyone who can edit the file and its folder.
2. The item leaves the owner's list and shows in their Trash (rows 3 to 5). The others can still open it until it is deleted forever (Drive, three articles; Dropbox). In Figma it leaves everyone's list at once and shows in the Trash of each person who has access.
3. The owner presses Restore (row 6). The item goes back where it was, with its permissions, comments and version history (Figma), and everyone who had access has it again (Figma).
4. The owner presses Delete forever (row 7). The confirmation shows rows 8 to 11. Permanently delete (row 11) removes the item for everyone who had access (Drive, Figma, Dropbox); it cannot be undone (Figma).
5. Left in the Trash, an item is deleted forever after 30 days in Drive and Notion, and after 30 days or more in Dropbox, by plan; Figma keeps it until someone restores it or deletes it.

Figma's Trash also offers "Duplicate to drafts", a copy without the original's sharing, comments or history, for someone who cannot restore the file; no other source has it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Move project to trash | The studio's unit is a project, not a file | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 8 | Permanently delete project | The same | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 9 | You're about to delete the project [name] forever. You won't be able to restore it. | The same | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 8 | Permanently delete document | The same confirmation for one document in the Trash, a writer's own: a project's part is a document, not a file | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 9 | You're about to delete the document [name] forever. You won't be able to restore it. | The same, for a document | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 13 | Projects on your account remain in Trash for 30 days, then they’re deleted forever. | Only a project on the account is on the server, shared or not (ADR 0248 point 3), and the server deletes it 30 days after its owner moved it to the Trash, as Drive and Notion do; a project kept in this browser alone, and the writer's documents there, stay until they are deleted, and a policy the studio does not keep is never printed. The line shows while the Trash holds a project on the account | ADR 0039, one word one thing; ADR 0004, no claim on screen the studio does not keep; ADR 0236's row S-12b, how long a trashed project stays "as the record's precedent keeps it" |
| 1 | Move to trash | From the File menu, the confirmation is a studio window, which has a title; it takes the words of the row that opened it. On the card the confirmation is in place and has none | ADR 0034, the studio window every window of the studio shares |
| 3 | Nothing in Trash. | the empty Trash's line, centred where the rows would be: the desk's Trash says it (`TrashPage.tsx`); the sources give no words for it | ADR 0039 |
| 5 | [Project or Document] · trashed [how long ago] | on a phone the Trash is a list, not a table: a row's second line says what the item is and when it went, where Drive has a Trashed date column | the phone design's §4.2, mock 07 |
| 5 | [Project or Document] · trashed [how long ago] [given to somebody] | the same row, of a page somebody was handed | ADR 0259 point 9 |
| 5 | Given to [names] | a page that went out says who has it, on its row in the Trash | ADR 0259 point 9 |
| 5 | · given to [names] | the same, in a phone's row | ADR 0259 point 9 |
