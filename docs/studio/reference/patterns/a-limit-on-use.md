# A limit on use

_A pattern record (ADR 0237), written on 2026-09-26 for unit G-2 of ADR 0240 (point 4, RS-3), as ADR 0248 and ADR 0249 amend it: what a person reads when the studio's server stops an act because a limit on use is reached. The numbers and why each exists are in ADR 0249 point 1 and `packages/core/src/sharedProject/limits.ts`, the one module both apps read; their sources are in `research/sizing-to-the-studios-own-budget.md`. The terms page's Limits section says the same numbers to everyone._

- **Pattern:** An act the person asked for is stopped because a limit on use is reached: they sent too many invitations in a day, first shared too many projects in an hour, a project has as many people as it can hold, their projects hold all the storage they may, or a file is larger than one may be. The sentence says which limit, once, and nothing is changed.
- **Sources:**
  - Google Drive's sharing-quota message, "Sorry you have exceeded your sharing quota.", as quoted by the University of Michigan's IT page, which says it comes from sharing or transferring ownership of many items in a short time: https://teamdynamix.umich.edu/TDClient/30/Portal/KB/ArticleDet?ID=14773 (Google's own page for the message was not found).
  - GOV.UK Design System, "Problem with the service pages", its line "Try again later.": https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/ (the studio's own `a-problem-with-the-service.md`, row 2).
  - Google Drive Help, its sharing page: "You can share a single file with up to 600 individual email addresses." https://support.google.com/drive/answer/2494822
  - Notion Help, its page of error messages: "Your file is over the 5MB limit of the Free Plan" https://www.notion.com/help/notion-error-messages
  - Google Workspace Admin Help, "Set storage limits for your users": "As they reach their storage limit, an alert at the top of My Drive says either "Storage low" or "Storage full." They can then click a Free up space button" https://support.google.com/a/answer/12002975
  - GitHub Docs, "Inviting users to join your organization", for the number of invitations a day: https://docs.github.com/en/organizations/managing-membership-in-your-organization/inviting-users-to-join-your-organization
  - Obsidian Help, "Collaborate on a shared vault", for the number of people: "The maximum number of collaborators on a shared vault is 20 users." https://obsidian.md/help/sync/collaborate
  - Craft Support, "Storage usage", for the size of a file: "25 MB media upload limit" https://support.craft.do/en/account-and-subscription/storage-and-recovery/storage-usage
- **Date:** 2026-09-25 (Drive, GOV.UK, Notion, GitHub, read for RS-3) and 2026-09-26 (Google Workspace, read for ADR 0248; Obsidian and Craft, read for ADR 0249)

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | Sorry you have exceeded your sharing quota. | Says the person has shared too much in a short time; nothing was shared |
| 2 | text | Try again later. | Says what to do |
| 3 | text | You can share a single file with up to 600 individual email addresses. | Says how many people one item can be shared with |
| 4 | text | Your file is over the 5MB limit of the Free Plan | Says the item is over a storage limit; nothing new was added |
| 5 | text | Storage low | The alert as the person nears their storage limit |
| 6 | text | Storage full | The alert when they reach it |
| 7 | button | Free up space | Takes the person to where they can delete things to make room |

## Steps

1. The person sends invitations, asks for access, offers ownership, or shares a project with someone for the first time. Past a limit, the act stops where it was asked for, with rows 1 and 2; nothing is stored and no email goes.
2. The person adds people to a project that already has as many as it can hold. The act stops with row 3.
3. The person's projects hold all the storage they may. A new project, a new document or a new file stops with row 4; typing in a document already there goes on. A file larger than one may be stops with row 4 too, in the file's own words.
4. As the storage fills, row 5 shows once; when it is full, row 6 shows once, each with row 7 (ADR 0248's unit ACCT-7). In the studio "fills" is nine tenths of the limit (`limits.ts`, `storageLowAt`), each alert is the studio's one-line notice on the projects screen, and row 7 opens the Trash, whose projects still count. Room made and the line crossed again shows its alert again.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 2 | Sorry, you have exceeded your sharing quota. Try again later. | One sentence, with the comma the studio's other apologies take ("Sorry, that project could not be renamed."), and GOV.UK's line saying what to do, since Drive's message says no more | ADR 0240 point 4 |
| 3 | You can share a project with up to [number] people. | The studio's noun ("project", ADR 0039) and its number, Obsidian's 20 collaborators on a shared vault, from the one module of limits (`@katib/core/sharedProject/limits`) | ADR 0240 point 4; ADR 0249 point 1 |
| 4 | Your projects are over the [number] GB limit. | The studio's noun and number, Obsidian's and Craft's 1 GB, from the one module of limits: the limit covers every project the person owns, and the studio has no plans to name | ADR 0240 point 4; ADR 0248 point 9; ADR 0249 point 1 |
| 4 | This file is over the [number] MB limit. | Notion's own sentence for a file, with the studio's number, Craft's 25 MB, from the one module of limits, and no plan to name. Said where a material's file goes to the server (MB-3) | ADR 0249 point 1 |
| 4 | A pile holds up to [number] examples, so [number] were not added. | A count's own limit, 300 in a pile, said when a longer list comes in, with what was left | ADR 0261 |
| 4 | This count is full, so [number] were not added. | A count's own weight, the most one row of the server holds, said the same way | ADR 0261 |

## The studio's messages

| Words | Where the person meets them | Act | Where |
|---|---|---|---|
| Sorry, you have exceeded your sharing quota. Try again later. | stays, where the act was asked for | Send in Share, Request access, Request edit access, transferring ownership, approving a request | `sharingClient.ts`, `limitMessage` |
| You can share a project with up to [number] people. | stays, where the act was asked for | Send in Share, approving a request | `sharingClient.ts`, `limitMessage` |
| Your projects are over the [number] GB limit. | stays, where the act was asked for | A project moved to the account, a new document in a project on the account | `sharingClient.ts`, `limitMessage`; `StudioProvider.tsx`, `refusalText` |
| Storage low | goes by itself | The person's list is read (at sign-in, and each time the studio comes back into view) and their projects hold nine tenths of the limit | `storageAlerts.ts`; `LibraryPage.tsx` |
| Storage full | stays until dismissed | The same, at the limit | `storageAlerts.ts`; `LibraryPage.tsx` |
| Free up space | the button on either alert | Opens the Trash | `storageAlerts.ts`; `LibraryPage.tsx` |
| Storage used: [number] MB of [number] GB | stays, in the Account window | The window opens and the list answers. The label and the shape are the studio's own for the browser's storage (Preferences ▸ Backups, `a-window-on-a-phone.md` row 5), without "about": this limit is exact | `AccountWindow.tsx`, `storageUsedWords`; `PhoneAccountWindow.tsx` |
