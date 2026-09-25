# Account menu

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** The menu that opens from the person's picture, or their initial, at the top right: who is signed in, the way to their account settings, and signing out.
- **Sources:** ten, each read on the date below. Google and GitHub put the picture at the top right, and Atlassian at the far end of its bar, opposite the product's name; Figma puts it at the top left and tldraw at the foot of its sidebar. Polaris and tldraw show the name on the button itself. The menu's head is the person's name with their email address (Google). For the item that opens account settings, the sources split two and two: Clerk "Manage account" and Google "Manage your Google Account", against Figma and GitHub "Settings". The record takes "Manage account", the form Clerk shares with Google, whose menu Clerk's copies ("the familiar user button UI popularized by Google"). "Sign out" is the word of Google, Clerk, tldraw, Slack and GOV.UK One Login (Figma "Log out"), and it comes last.
  - Google Account Help, "Sign in to multiple accounts at once": https://support.google.com/accounts/answer/1721977 ("On the top right, select your profile image or initial."; "Add account"; "Sign out" or "Sign out of all accounts")
  - Google Account Help, "Change your Google Account email": https://support.google.com/accounts/answer/19870 ("this email address shows up for you next to your name and profile photo"), and "Change your Google Account picture, name & other info": https://support.google.com/accounts/answer/14165181 ("If you haven't added a profile picture yet, you'll see your initials instead.")
  - Gmail Help, "Sign out of or remove your account from Gmail": https://support.google.com/mail/answer/8154 ("Manage your Google Account")
  - Clerk, the `<UserButton />` component: https://clerk.com/docs/nextjs/reference/components/user/user-button, and its English text: https://github.com/clerk/javascript/blob/main/packages/localizations/src/en-US.ts (`userButton`)
  - Figma, "Log in, add accounts, or log out": https://help.figma.com/hc/en-us/articles/360041064554-Log-in-or-add-accounts, and "View and manage account settings": https://help.figma.com/hc/en-us/articles/1500006061462-View-and-manage-account-settings
  - GitHub Docs, "Requesting an archive of your personal account's data": https://docs.github.com/en/get-started/archiving-your-github-personal-account-and-public-repositories/requesting-an-archive-of-your-personal-accounts-data ("In the upper-right corner of any page on GitHub, click your profile picture, then click Settings.")
  - Atlassian Design System, Atlassian navigation, Profile: https://atlassian.design/components/atlassian-navigation/examples (the profile button, tooltip "Your profile and settings")
  - tldraw.com, the app's own source code: https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/TlaSidebar/components/TlaSidebarUserSettingsMenu.tsx and https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/menu-items/menu-items.tsx
  - Shopify Polaris, the top bar's user menu: https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/TopBar/TopBar.stories.tsx (`TopBar.UserMenu`: the initials, the name and a detail line on the button; its actions in groups)
  - Slack, "Sign out of Slack": https://slack.com/help/articles/214613347-Sign-out-of-Slack, and GOV.UK One Login's account pages, their English text: https://github.com/govuk-one-login/di-account-management-frontend/blob/main/src/locales/en/translation.json (`general.header.signOutLink`, `signedOut`)
- **Date:** 2026-09-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Open user menu | The label of the picture at the top right, or of the initial when there is no picture (Google); opens the menu (Clerk; Atlassian's tooltip is "Your profile and settings", tldraw's "User settings"). |
| 2 | text | [name] | Heads the menu (Google). |
| 3 | text | [email address] | Under the name (Google). |
| 4 | text | Account | Shown in place of the name when the account has none (tldraw, on the button that opens its menu). |
| 5 | menu item | Manage account | Opens account settings (Clerk; Google "Manage your Google Account"; Figma and GitHub "Settings"). |
| 6 | menu item | Add account | Signs in to a second account alongside the first (Google, Figma, Clerk). |
| 7 | menu item | Sign out | Signs out of this account at once; Google's help and Clerk show no question after it, and tldraw's code asks none (Slack's phone app asks again). After the other items (Google, Clerk), in a group of its own (tldraw). |
| 8 | menu item | Sign out of all accounts | Shown with more than one account signed in; signs out of every one (Google, Clerk). |

## Steps

1. Signed in, the person sees their picture or initial at the top right (row 1). Signed out, tldraw holds "Sign in to share" in its top corner instead (`sign-in-when-an-app-works-signed-out.md`).
2. The person presses it. The menu opens under it: rows 2 and 3 (or 4), then row 5, then row 6, then row 7, with row 8 after it when more than one account is signed in.
3. The person presses Manage account. Account settings open (`account-settings.md`); Clerk opens them in a dialog over the page or on a page of their own, and Figma in a dialog with tabs "Account", "Community" and "Notifications".
4. The person presses Sign out. They are signed out. tldraw then clears the data it kept on the device for that account; GOV.UK One Login shows a page headed "You have signed out". With offline changes of a shared item still on the device, Figma asks first: `working-offline-on-a-shared-item.md` rows 24 to 28.

tldraw's menu also holds its preferences ("Color theme", language) and a group of help and legal items ("User manual", "Legal summary", "Manage cookies"); no other source puts them in this menu.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
