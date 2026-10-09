# Deleting an account that owns shared items

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** A person deletes their account while they own items other people use: what the confirmation says about those items, and what becomes of them.
- **Sources:** seven, read on the date below. The products do three different things with the items. Notion deletes, with the account, every workspace in which the person is the only admin, "for everyone in them", and its confirmation names those workspaces; Google deletes all the account's files, and a file's owner deleting it for good ends everyone's access. Dropbox and Figma leave the items to the others: the files in a Dropbox shared folder stay with its members, and a Figma file the person owned becomes "ownerless" and stays open to those who had access; Figma recommends transferring ownership first. GitHub refuses: the only owner of an organisation must transfer it or delete it before deleting the account. The record follows Notion, the one source whose confirmation was read whole and the one that names the shared items that will go, with Google's account agreeing that what the person owns goes with the account; this is the shape ADR 0236's row S-12 names. Notion's confirmation asks the person to type their email address, as its account settings do; `account-settings.md` follows Clerk there instead, with a typed phrase.
  - Notion Help, "Delete your account": https://www.notion.com/help/delete-your-account ("Any shared workspaces in which you were the only admin will be deleted."; "Any deleted workspaces will be deleted for everyone in them. This means all users who were part of a workspace before it was deleted will no longer have access to that workspace or any content inside that workspace."; "You'll be removed from any shared workspaces in which you were a member or one of multiple admins."; "You'll see a warning about which of your workspaces will be deleted when you try to delete your account."; "A window will pop up to confirm which of your workspaces will be deleted along with your account. To proceed, manually enter your account email. Then, click Permanently delete account and {#} workspaces."; "We may be able to restore your content within 30 days of deletion."), with its screenshots of the account settings and of the confirmation
  - Google Account Help, "Delete your Google Account": https://support.google.com/accounts/answer/32046 ("You'll lose all the data and content in that account, like emails, files, calendars, and photos."; More options, then Delete your Google Account)
  - Google Drive Help, "Delete files in Google Drive": https://support.google.com/drive/answer/2375102 ("If you're the owner of the file, anyone you shared the file with loses access when you permanently delete it."; "Tip: If you want others to have access to the file, you can transfer ownership to someone else.")
  - Dropbox Help, "How to delete your Dropbox account": https://help.dropbox.com/account-access/delete-account ("Your files in shared folders will still be accessible by members in those shared folders, but you'll no longer be able to access or edit those files.")
  - Figma Help, "Delete your Figma account": https://help.figma.com/hc/en-us/articles/360039826814-Delete-your-Figma-account ("If you are the owner of any teams, folders, or files within teams or folders, we recommend that you transfer ownership before deleting your account."; "Files you own in teams or folders: The file becomes ownerless. Ownerless files cannot be claimed but are still accessible by those with file access."; "Click Delete account to start the process.")
  - GitHub Docs, "Personal account reference", Side effects of account deletion: https://docs.github.com/en/account-and-profile/reference/personal-account-reference ("If you're the only owner in the organization, you must transfer ownership to another person or delete your organization.")
  - GitHub Docs, "Deleting your personal account": https://docs.github.com/en/account-and-profile/how-tos/account-management/deleting-your-personal-account ("In the 'Make sure you want to do this' dialog box, complete the steps to confirm you understand what happens when your account is deleted")
- **Date:** 2026-09-25

## Elements

_Rows 1 and 2 are in the account settings, rows 3 to 10 the confirmation._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Delete my account | Opens the confirmation (Notion; Figma "Delete account", GitHub "Delete your account"). |
| 2 | text | Permanently delete the account and remove access from all workspaces. | Under row 1 (Notion). |
| 3 | heading | Delete your entire account permanently? | Heads the confirmation (Notion; GitHub "Make sure you want to do this"). |
| 4 | text | This action cannot be undone. This will permanently delete your entire account. All private workspaces will be deleted, and you will be removed from all shared workspaces. | Says what goes (Notion). |
| 5 | text | [name of each workspace that will be deleted] | The shared items the person is the only admin of, which go with the account for everyone in them (Notion: "A window will pop up to confirm which of your workspaces will be deleted along with your account."). |
| 6 | text | Please type in your email to confirm. | Asks for the address (Notion; GitHub asks for the username or email and a phrase). |
| 7 | field | [email address] | The field, the person's address shown faintly in it (Notion). |
| 8 | button | Permanently delete account and [number] workspaces | Deletes the account and the items row 5 names (Notion). |
| 9 | button | Permanently delete account | The button as Notion's screenshot shows it, with no count. |
| 10 | button | Cancel | Closes the confirmation and keeps the account (Notion). |

## Steps

1. The person presses Delete my account (row 1) in their account settings, the last block there (`account-settings.md`).
2. The confirmation shows rows 3 and 4, names the items that will be deleted with the account (row 5), and ends with rows 6 to 10. Notion's screenshot shows no such list, so no source shows where in the window the names sit.
3. The person types their email address and presses row 8. The account is deleted, and so is each item row 5 named, for everyone in it: they "will no longer have access to that workspace or any content inside that workspace" (Notion). Items the person was only a member of stay with the others; the person is removed from them (Notion).
4. Notion may restore what was deleted within 30 days, on a request to its support.

Before deleting, Figma and Google point the person to transferring ownership, so the others keep the items; GitHub requires it for an organisation the person alone owns. Dropbox and Figma keep the items open to the others without it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 4 | This action cannot be undone. This will permanently delete your entire account. All your projects will be deleted, and you will be removed from all shared projects. | The studio's unit is a project, and every project the person owns is kept on the account and goes with it, so Notion's "All private workspaces" is "All your projects"; the rest of the sentence is the record's | ADR 0039, one word one thing; ADR 0248 point 10 |
| 5 | These will be deleted for everyone in them: | Above the names. Row 4 now says every project goes, so the list needs a line saying which projects it names; the words are Notion's own ("deleted for everyone in them") | ADR 0248 point 10, "after the confirmation names the ones other people are in" |
| 8 | Permanently delete account and [number] projects | The number counts every project the person owns, as Notion's counts every workspace that goes | ADR 0039, one word one thing; ADR 0248 point 10 |
| 8 | Permanently delete account and 1 project | The same button when the person owns one project: the singular | ADR 0039, one word one thing; ADR 0248 point 10 |
| 6 | Type "Delete account" below to continue. | The Account window's deletion already copies `account-settings.md` (Clerk's typed phrase); one confirmation form in one window | ADR 0237 C-2 |
| 1 | Delete account | The Account window's last section already holds the button, from `account-settings.md` (Clerk: "Delete account"), under its own heading; one Delete account in one window | ADR 0237 C-2 |
| 2 | — | Not shown: that section says what goes in its confirmation, not under the button, as `account-settings.md` gives it | ADR 0237 C-2 |
| Step 3 | — | No email tells the people in a project that it went with its owner's account: the studio follows Google Docs, where no email tells someone they lost access | ADR 0236 §1 point 10, "no email tells someone they were removed", and its row S-15 |
