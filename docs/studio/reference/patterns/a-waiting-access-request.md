# A waiting access request

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-16._

- **Pattern:** Someone who cannot open a file, or can only view it, asks for access with an optional note. While the request waits, the Share button carries a dot for the people who can answer it. They open Share, review the request, and approve or deny it, choosing whether the person is told.
- **Sources:** seven, read on the date below. The asking side is Google Docs': "You need access", "Request access", an optional note, "Send request", and "Request edit access" for someone who can only view, the words Notion also uses. Figma's word for that last control is "Ask to edit"; the record follows Docs and Notion. The mark on Share is a dot in Docs and a red badge in Figma; the record follows Docs, whose help and product blog both name the dot. On who answers, Docs' help names the owner, Figma the owner and those who can edit, Notion "the page's creators or editors"; the record follows Figma and Notion. The answer's words differ in all three and only Figma shows them as buttons: Docs' email offers to "share the file or decline the request", Figma's file requests give "the option to deny or approve", its seat requests show the buttons "Approve" and "Deny", and Notion's requests are accepted or denied, or approved and rejected in its Inbox. The record takes Figma's "Approve" and "Deny", the one pair a source shows as buttons, and "deny" is Notion's word too. The note is in Docs and in Figma's seat requests, and the "Notify" choice when answering is Docs' alone; the record keeps both.
  - Google Docs Editors Help, "Learn more about access to Google files": https://support.google.com/docs/answer/16722399 ('If you receive a "You need access" message'; 'When a message of "You need access" shows, click Request access.'; "Optional: Add an explanation why you need access."; "Click Send request."; what the owner's email holds; what the person gets after an answer)
  - Google Docs Editors Help, "Can't edit a file": https://support.google.com/docs/answer/6239515 ('If you can "View only"'; "Click Request edit access."; "If you want, add a note to the owner of the file."; "To request access, you need to be online.")
  - Google Drive Help, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 ('Tip: If you open a document and there's a dot next to "Share," it means you have a share request.')
  - Google Workspace Updates, "Respond to access requests for Google Workspace files more efficiently" (2023-06-20): https://workspaceupdates.googleblog.com/2023/06/respond-to-access-requests-for-google-workspace-files-efficiently.html ('Approvers will see a notification dot on the "Share" button if they have a pending access request and a new banner at the top of the sharing dialog.'; "select the Review button in the new banner"; 'If the "Notify" checkbox is selected when an approver responds to a request, the user who requested access will receive an email with the status of the request.'; the email's "option to share the file or decline the request")
  - Figma Learn, "Request to edit a file": https://help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file ("clicking Ask to edit in the toolbar"; "The file owner and those with can edit access can view and approve your request to edit."; "If there are pending requests in a file, a red badge will appear on the share button in the toolbar."; "you'll have the option to deny or approve the requests")
  - Figma Learn, "Make a seat request": https://help.figma.com/hc/en-us/articles/360040453433-Make-a-seat-request ("add an optional note with your request, and click Send request"), and "Approve or decline seat upgrade requests": https://help.figma.com/hc/en-us/articles/1500003870721-Approve-or-decline-seat-upgrade-requests ("Select Approve"; "Select Deny to decline the request."; the request's details include the "request reason")
  - Notion Help Center, "Sharing & permissions": https://www.notion.com/help/sharing-and-permissions ("you can select No access on the page to send a request. This will notify the page's creators or editors, who can choose to accept or deny your access request."; "Select Request edit access."; "you'll be able to see, approve, and reject those requests from your Inbox")
- **Date:** 2026-09-25

## Elements

_Rows 1 to 5 are the person asking; rows 6 to 14 are the person answering._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | You need access | Shown in place of a file the person cannot open (Docs). |
| 2 | button | Request access | Under row 1; starts a request (Docs; in Notion the person selects "No access" on the page). |
| 3 | field | — | An optional note to the owner, saying why the person needs access (Docs: "Optional: Add an explanation why you need access."; Figma's seat request: "add an optional note with your request"). The sources give the field no label or hint. |
| 4 | button | Send request | Sends the request with its note; the owner gets an email (Docs; Figma's seat request has the same words). |
| 5 | button | Request edit access | For someone who can open the file but only view it; opens rows 3 and 4 (Docs; Notion, from the person's own level in the Share dialog; Figma's is "Ask to edit" in the toolbar). |
| 6 | other control | — | A dot on the Share button while a request waits (Docs: 'a notification dot on the "Share" button'; Figma's is "a red badge"). Shown to those who can answer. |
| 7 | other control | — | A banner at the top of the Share dialog while a request waits (Docs; its words are not published). |
| 8 | button | Review | In row 7's banner; shows the waiting requests (Docs). |
| 9 | text | [name] | Who is asking, as their account names them (Docs: "The name and email address on the Google Account you're signed in to"). |
| 10 | text | [email address] | Under row 9 (Docs). |
| 11 | text | [note] | The note from row 3, when there is one (Docs: "The message you add."; Figma shows a seat request's "request reason"). |
| 12 | toggle | Notify | When checked, the person who asked gets an email with the answer (Docs). |
| 13 | button | Approve | Gives the person the access they asked for (Figma). |
| 14 | button | Deny | Refuses the request (Figma; Notion "accept or deny"). |

## Steps

1. The person opens a link to a file they cannot open and sees You need access (row 1). They must be signed in and online to ask (Docs). They press Request access (row 2), may write a note (row 3), and press Send request (row 4).
2. Someone who can only view presses Request edit access (row 5) instead (Docs, where the file shows "View only"; Notion, from the Share dialog), adds a note if they want, and sends it.
3. The owner gets an email with the person's name and email address, the file's name and link, the note, and the choice of telling the person the answer (Docs); Figma sends the owner an email and an in-app notice. While the request waits, those who can answer see the dot on Share (row 6).
4. One of them opens Share. A banner at the top (row 7) holds Review (row 8), which shows each waiting request: who asked (rows 9 and 10), their note (row 11), Notify (row 12), Approve and Deny (rows 13 and 14). Docs' email offers the same answer from outside the file.
5. Approved, with Notify checked: the person gets an email with a link to the file (Docs) and "can start editing the file right away" (Figma). Denied, with Notify checked: "You get an email that informs you that the request is denied." (Docs) With Notify unchecked the person hears nothing, and Docs tells them to try opening the file again.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | Request edit access | The note's field, after row 5, is named by the window's title, as it is by row 2's button after Request access | ADR 0046 |
| 5 | Request edit access | A window of its own with the note and Send request, titled with the words that opened it, on the desk and in a phone's document More | ADR 0236 S-16 |
| 6 | Pending access request | The dot, in the accent colour at Share's top corner, is named for a screen reader where the browser reads a drawn mark's text (WCAG 1.1.1); the words are Docs' blog's ("a pending access request"). A phone has no Share button, and no dot | ADR 0236 S-16, named open in the unit's report |
| 7 | Pending access requests | The banner's heading. Docs publishes no words for its banner; these are its blog's ("if they have a pending access request") | ADR 0236 S-16, named open in the unit's report |
| 9 | Role for [name] | A role to give with Approve, beside the request, named for a screen reader (ADR 0046): Docs' share asks the role, and a request does not say which one the person wants | ADR 0236 S-5 |
| 12 | — | Notify governs the approval's email only. Docs' denial email publishes no words, so a denial sends nothing (ADR 0237 point 2); the person can ask again. The email's own answer links (step 3) are left out too | ADR 0236 S-16, named open in the unit's report |
