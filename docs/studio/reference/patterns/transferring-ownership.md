# Transferring ownership

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-16._

- **Pattern:** The owner offers ownership of a file to someone it is already shared with. The offer waits until that person accepts or declines it, and the owner can cancel it while it waits. Until it is accepted the owner stays the owner; once it is, the old owner becomes an editor.
- **Sources:** five, read on the date below. Google Docs, for a personal Google account, asks the new owner to accept; Google's work and school accounts, and Figma, transfer at once after a confirmation that cannot be undone; Notion's help names no way to hand a page to a new owner, and makes someone a workspace owner at once. The record follows Docs' personal-account flow: the studio's accounts are personal, with no organisation above them, which is the case Docs asks acceptance for, and ADR 0236's row S-8 already chose acceptance. None of the sources says whether the owner can ask a second person while one offer waits; the record gives no element for it.
  - Google Drive Help, "Make someone else the owner of your file": https://support.google.com/drive/answer/2494892 ("You can only transfer ownership to someone you shared the file or folder with."; "Next to the recipient's name, click the Down arrow and then Transfer ownership."; "The pending owner is notified by email that if they accept the transfer request, they become the file owner. Until then, you remain the owner."; "The pending owner is upgraded to an Editor, unless they're already an Editor."; "If the pending owner accepts, you're downgraded to Editor. The new owner can remove you."; "If the pending owner declines, you remain the owner."; "Cancel ownership transfer"; "You can't cancel a transfer after the new owner accepts the request."; "Click Share and then Accept ownership? and then Accept or Decline."; for work or school accounts, "The transfer doesn't require the new owner to accept.")
  - Google Drive Help, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 (an Editor can change permissions: "Yes, but an editor can't change the owner.")
  - Figma Learn, "Transfer ownership of files or folders": https://help.figma.com/hc/en-us/articles/360038512093-Transfer-ownership-of-files-or-folders ("Only the current owner can transfer ownership"; "Click the collaborator's current permissions and select Owner."; "Click the Transfer ownership button to confirm the transfer. You can't undo this action."; Figma will not "Adjust your access permissions on the file, or prevent you from viewing it.")
  - Notion Help Center, "Who's who in a workspace": https://www.notion.com/help/whos-who-in-a-workspace ("Every workspace has at least one owner. Members can be turned into workspace owners.")
  - Notion Help Center, "Sharing & permissions": https://www.notion.com/help/sharing-and-permissions (speaks of "a page you own" and names no transfer)
- **Date:** 2026-09-25

## Elements

_Rows 1 to 3 are the owner, in the Share dialog; rows 4 to 6 are the person offered ownership._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Transfer ownership | In the menu next to a person's name in the Share dialog, among the roles, shown to the owner only (Docs; Figma: "Only the current owner can transfer ownership"). Sends the offer; the person gets an email and becomes an Editor if they were not one (Docs). |
| 2 | text | Pending owner | Marks the person while the offer waits. Google's help calls them "the pending owner" throughout; it does not show the label as the dialog writes it. |
| 3 | menu item | Cancel ownership transfer | In the same menu next to the pending owner's name while the offer waits; withdraws it (Docs). |
| 4 | menu item | Accept ownership? | In the Share menu of a file offered to the person, reached in Drive by right-clicking the file (Docs: "Click Share and then Accept ownership?"). Opens rows 5 and 6. |
| 5 | button | Accept | Makes the person the owner; the old owner becomes an Editor (Docs). |
| 6 | button | Decline | Refuses the offer; the owner stays the owner (Docs). |

## Steps

1. The owner opens Share. Next to the name of someone the file is shared with, they open the menu and pick Transfer ownership (row 1). The owner stays the owner; the person is marked as the pending owner (row 2), becomes an Editor if they were not one, and gets an email saying that if they accept, they become the owner (Docs).
2. While the offer waits, the owner can pick Cancel ownership transfer (row 3) in the same menu (Docs).
3. The person offered finds the file in Drive, where the search `pendingowner:me` lists the files waiting for their answer, right-clicks it, opens its Share menu and picks Accept ownership? (row 4), then Accept or Decline (rows 5 and 6) (Docs).
4. Accepted: the person is the owner and the old owner is an Editor (Docs: "The new owner can remove you."). The transfer can no longer be cancelled.
5. Declined: the owner stays the owner (Docs). The owner may cancel, and the person may decline, at any time before an answer (Docs: "You can cancel the request."; "The pending owner can decline the request.").
6. Figma, for comparison: the owner picks Owner in the person's permissions menu and confirms with a Transfer ownership button, and the change is made at once and "You can't undo this action"; the old owner keeps their access.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | — | One transfer waits at a time: while it does, Transfer ownership is greyed on every other row, its reason the "Pending owner" in view on the waiting person's row (a pop-up's option can carry no tooltip, ADR 0142), and the server refuses a second one | ADR 0236 S-16 |
| 1 | — | Sent at once, with no question first: Docs' Transfer ownership sends the offer. The studio's earlier confirmation was its own | ADR 0236 S-16 |
| 4 | — | In the Share dialog, which opens by itself for the pending owner when they open the project; the studio has no file list to right-click (`a-shared-item-in-the-file-list.md`). Pressed, it shows rows 5 and 6 beside it | ADR 0236 S-16 |
