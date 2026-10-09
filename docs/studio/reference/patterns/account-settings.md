# Account settings

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** The person's account settings: their name, their email address, a copy of their data, and deleting the account with a confirmation.
- **Sources:** eight, each read on the date below. The sources agree on putting deletion last (Clerk, Figma, GitHub, Notion) and on sending a copy of one's data as a link by email (GitHub, Google, Notion); Clerk and Notion put the name before the email (Figma lists the address first). Where they differ: the name block follows Clerk, the one source whose words for the whole edit were read, with the single "Full name" field of `first-time-name.md`, so that one source (GOV.UK, which covers both asking for a name and changing it) gives the field its label. The email block follows GOV.UK One Login, the one source whose account is, like the studio's, signed in to by a code sent to that address; Clerk and Notion add a second address and make it primary instead. The copy of one's data follows GitHub, the one source whose export sits on the account settings page itself and is named for the account's data. The deletion follows Clerk, the one source whose words for the whole confirmation were read; Notion and GitHub ask the person to type their email address where Clerk asks for a phrase.
  - Clerk's prebuilt account component, its English text: https://github.com/clerk/javascript/blob/main/packages/localizations/src/en-US.ts (`userProfile.navbar`, `userProfile.start`, `userProfile.profilePage`, `userProfile.deletePage`, `formFieldLabel__confirmDeletion`, `formFieldInputPlaceholder__confirmDeletionUserAccount`)
  - GOV.UK One Login's account pages, their English text: https://github.com/govuk-one-login/di-account-management-frontend/blob/main/src/locales/en/translation.json (`security`, `enterPassword`, `changeEmail`, `updateEmailConfirmation`, `deleteAccount`, `deleteAccountConfirmation`)
  - GOV.UK Design System, "Names": https://design-system.service.gov.uk/patterns/names/ ("Allow users to change their name")
  - GitHub Docs, "Requesting an archive of your personal account's data": https://docs.github.com/en/get-started/archiving-your-github-personal-account-and-public-repositories/requesting-an-archive-of-your-personal-accounts-data, and "Deleting your personal account": https://docs.github.com/en/account-and-profile/how-tos/account-management/deleting-your-personal-account
  - Notion, "Account settings & preferences": https://www.notion.com/help/account-settings, "Delete your account": https://www.notion.com/help/delete-your-account, and "Export your Notion content": https://www.notion.com/help/export-your-content
  - Figma, "View and manage account settings": https://help.figma.com/hc/en-us/articles/1500006061462-View-and-manage-account-settings, and "Delete your Figma account": https://help.figma.com/hc/en-us/articles/360039826814-Delete-your-Figma-account
  - Google Account Help, "Change your Google Account picture, name & other info": https://support.google.com/accounts/answer/14165181, "How to download your Google data": https://support.google.com/accounts/answer/3024190, and "Delete your Google Account": https://support.google.com/accounts/answer/32046
  - Apple Human Interface Guidelines, "Managing accounts", Deleting accounts: https://developer.apple.com/design/human-interface-guidelines/managing-accounts ("Provide a clear way to initiate account deletion within your app or game."; "Tell people when account deletion will complete, and notify them when it’s finished.")
- **Date:** 2026-09-24

## Elements

_Rows 2 to 10 are the name, rows 11 to 22 the email, rows 23 and 24 the copy of one's data, rows 25 to 35 the deletion._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Account | Names the settings (Clerk; Figma's settings tab and the item in GitHub's settings sidebar are named "Account"). |
| 2 | heading | Profile | Heads the name block (Clerk). |
| 3 | text | [name] | The person's name as it shows now. |
| 4 | button | Update profile | Opens the form for the name (Clerk; Google's is "Edit"). |
| 5 | heading | Update profile | Heads the form (Clerk). |
| 6 | field | Full name | The name field (GOV.UK; Clerk has "First name" and "Last name"; Notion's is "Preferred name", Google's "Name"). |
| 7 | button | Save | Saves the name (Clerk, Google). |
| 8 | button | Cancel | Closes the form without saving (Clerk). |
| 9 | text | Your profile has been updated. | Shown once the name is saved (Clerk). |
| 10 | text | Enter your full name | The error when the field is empty (GOV.UK). |
| 11 | text | Email address | Names the row that holds the address, in One Login's list headed "Your sign in details". |
| 12 | text | [email address] | The address the person signs in with. |
| 13 | link | Change email address | Starts the change (One Login). |
| 14 | text | We need to make sure it’s you before you can change your email address. | Shown before the change, where One Login asks for the password again. |
| 15 | heading | Enter your new email address | Heads the change (One Login). |
| 16 | field | Email address | The new address (One Login). |
| 17 | button | Continue | Sends a code to the new address (One Login). |
| 18 | text | Enter your email address | The error when the field is empty (One Login). |
| 19 | text | Enter an email address in the correct format, like name@example.com | The error when the text is not an email address (One Login). |
| 20 | text | You are already using that email address. Enter a different email address. | The error when the new address is the old one (One Login). |
| 21 | heading | You’ve changed your email address | Shown once the code from the new address is right (One Login). |
| 22 | text | Your email address has been changed to [email address] | Under row 21 (One Login). |
| 23 | heading | Export account data | Heads the copy of one's data (GitHub). |
| 24 | button | Start export | Starts the copy; a link to download it comes by email (GitHub; Google "Create export"; Notion "Export all workspace content"). |
| 25 | heading | Delete account | Heads the last block on the page (Clerk, GitHub). |
| 26 | button | Delete account | Opens the confirmation (Clerk, Figma; GitHub "Delete your account"; Notion "Delete my account"). |
| 27 | heading | Delete account | Heads the confirmation (Clerk). |
| 28 | text | Are you sure you want to delete your account? | Asks (Clerk, whose line goes on "Some associated data may be retained. To request full data deletion, please contact support."; One Login asks the same question of its own account). |
| 29 | text | This will permanently delete: | Leads a list of what goes with the account (One Login; Notion lists the workspaces that go, Google what the person will lose). |
| 30 | text | This action is permanent and irreversible. | Says it cannot be undone (Clerk; GitHub "GitHub cannot restore your content", Figma "cannot be reversed"). |
| 31 | text | Type "Delete account" below to continue. | Asks the person to type the phrase (Clerk; Notion asks for the account's email address, GitHub for the username or email and a phrase). |
| 32 | field | Confirmation | The field's label (Clerk). |
| 33 | field | Delete account | The field's placeholder (Clerk). |
| 34 | button | Delete account | Deletes the account (Clerk). |
| 35 | button | Cancel | Closes the confirmation and keeps the account (Clerk). |

## Steps

1. The person presses Manage account (`account-menu.md`). The settings show rows 1 to 4, then rows 11 to 13, then rows 23 and 24, then rows 25 and 26, the deletion last (Clerk, Figma, GitHub).
2. The person presses Update profile. Rows 5 to 8 show; Save shows row 9 and the new name, and an empty field shows row 10. Cancel returns to the settings.
3. The person presses Change email address. One Login first makes sure it is them (row 14, then its password), then shows rows 15 to 17. Continue sends a code to the new address and shows the code step of `sign-in-with-an-emailed-code.md`, rows 9 to 21; the right code shows rows 21 and 22 of this record. The errors are rows 18 to 20.
4. The person presses Start export. GitHub makes the copy and emails a link to download it, which lasts seven days (Notion's lasts seven days too).
5. The person presses Delete account (row 26). The confirmation shows rows 27 to 35. The person types the phrase and presses Delete account (row 34). The account is deleted. One Login first makes sure it is them, as in step 3, and afterwards shows a page headed "You’ve deleted your GOV.UK One Login"; Apple asks for people to be told when the deletion is complete.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| — | Storage used | A line the sources' account pages do not have: what the person's own projects hold on the account, of what they may ("942 MB of 1 GB"). The label and the shape are the studio's own for the browser's storage (Preferences ▸ Backups; `a-window-on-a-phone.md` row 5), without "about", since this limit is exact. Drive and Obsidian show the same fact in their settings (`a-limit-on-use.md`; the grounding's Part 5.2) | ADR 0248 point 9 (ACCT-7) |
| Step 4 | — | The copy downloads at once as one ZIP, `katib-account-data.zip`, made in the browser: `account.json` and a `.ktb` for each project the person owns, which Add a Project Copy reads. No link is emailed: a person holds at most 1 GB, so there is no job to wait for. Google Takeout's archive is a `.zip` of files that open without the service (`sync-mechanisms-grounding-2026-09-28.md` Part 5.3 C) | ADR 0248 point 10 |
