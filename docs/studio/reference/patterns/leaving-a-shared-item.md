# Leaving a shared item

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** Someone who is not the owner gives up their access to a shared item, so it leaves their list and they can open it again only if they are invited again.
- **Sources:** six, read on the date below. The sources have two different acts. Google Drive's "Remove" only takes a file out of the person's own Drive: they keep their access, the others keep theirs, and the file's link brings it back (`a-shared-item-in-the-file-list.md`, row 12). Figma's "Leave", Dropbox's "Remove me" and Notion's "Leave workspace" and "Leave teamspace" end the person's own access. The record follows Figma for the act of giving up access: it is one of the three products ADR 0236 names, the one of them that documents leaving a single shared file (Notion documents leaving a workspace or a teamspace, not a page), and its word "Leave" is Notion's too. Figma's help names no confirmation; Dropbox's is the one sourced, with the button "Remove my access", and no source gives a confirmation's heading or sentence. Slack's "Leave channel", named in the brief as a cross-check, was not reached.
  - Figma Help, "Leave a file or prototype": https://help.figma.com/hc/en-us/articles/4420221688343-Leave-a-file-or-prototype ("Has someone shared a file or prototype with you and you no longer want access to it? You can leave the file to remove it from your account."; "If you're the owner of the file, you need to transfer ownership of the file before you can leave it."; "Find your name in the list of collaborators. Click on your current access level and select Leave from the options.")
  - Dropbox Help, "How to leave and remove a shared Dropbox folder": https://help.dropbox.com/share/leave-shared-folder ("Select Remove from Dropbox. Next to the same folder, click the '...' (ellipsis) again and then click Remove me. Confirm by clicking Remove my access in the pop-up window."; "If you leave a folder accidentally, you'll need to ask the owner of the shared folder to invite you again.")
  - Notion Help, "Create, join, & leave workspaces": https://www.notion.com/help/create-delete-and-switch-workspaces ("Once you leave a workspace: You'll lose access to all of the content inside it."; "It'll be removed from your workspace switcher."; "You can ask an admin to re-add you to the workspace if you want to access it again."; "Scroll down to Danger zone and select Leave workspace.")
  - Notion Help, "Navigate with the sidebar": https://www.notion.com/help/navigate-with-the-sidebar ("Hover over the teamspace name and click ••• → Leave teamspace.")
  - Google Drive Help, "Delete files in Google Drive": https://support.google.com/drive/answer/2375102 ("If you're not the owner of a file, you won't be able to delete it. Instead, you will only be able to remove it from your Drive."), and "Stop, limit, or change sharing": https://support.google.com/drive/answer/2494893 ("If you delete a shared file that you don't own: The file will be removed from your Drive, but other collaborators can still access it.")
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [name] | The person's own row in the item's list of people with access, in its Share dialog (Figma). |
| 2 | other control | [access level] | The person's own role on that row; opens its options (Figma). |
| 3 | menu item | Leave | One of those options. The person gives up their access and the item leaves their account (Figma; Notion "Leave workspace" and "Leave teamspace"; Dropbox "Remove from Dropbox", then "Remove me", on the folder's own menu). |
| 4 | button | Remove my access | Confirms, in a pop-up (Dropbox). |

## Steps

1. The person opens the item's Share dialog, from the item's menu in the list or from the open item (Figma). They find their own name (row 1) and press their role (row 2).
2. The person presses Leave (row 3). Figma removes the item from their account; Dropbox first asks, with row 4.
3. The item is gone from the person's list and they cannot open it (Figma, Dropbox, Notion). To have it again, they ask the owner to invite them again (Dropbox; Notion: "You can ask an admin to re-add you").
4. The owner has no Leave: they transfer ownership first (Figma).

Dropbox also lets a member Delete a shared folder to "Temporarily leave the folder (with the option to join back later)", close to Drive's Remove; no other source offers both acts on one item.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
