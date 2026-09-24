# Notification settings

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** Choosing which emails about comments a person gets: all of them, only those about them, or none.
- **Sources:** five, each read on the date below, counted by product. Google Docs and Figma agree on the shape: three choices, from every comment down to none. Figma, Notion and Linear keep the choice in the person's settings, under "Notifications"; Google Docs keeps it per document, and Figma offers a per-file choice as well. The record puts the choice in the person's settings, with most of the products. Where the words differ, the record follows Google Docs, the product the studio's shared projects copy unless another is named (ADR 0236): "Comments" against Figma's "File comments", and "Comments for you" against Figma's "Only mentions and replies" and, per file, "Just mentions and replies". "All comments" is Google's and Notion's word, and "None" Google's and Figma's.
  - Google Docs Editors Help, "Manage your notifications": https://support.google.com/docs/answer/91588 (Tools ▸ Notification settings; under "Comments": "All comments", "Comments for you", "None", each with its line)
  - Figma, "Manage your notification preferences": https://help.figma.com/hc/en-us/articles/360039813234-Manage-your-notification-preferences (Settings ▸ Notifications; "File comments": "All comments on your files and any threads you’re in", "Only mentions and replies", "None"), and "Manage email notifications for comments on files": https://help.figma.com/hc/en-us/articles/360041547813-Adjust-comment-notification-settings (per file: "Everything", "Just mentions and replies", "Nothing")
  - Notion, "Notification settings": https://www.notion.com/help/notification-settings (Settings ▸ Notifications; a page set to "All comments"; "Always send email notifications")
  - Linear, "Notifications": https://linear.app/docs/notifications (Settings ▸ Account ▸ Notifications; a switch per channel, email digests or at once)
  - tldraw.com, the app's own source code: https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/TlaSidebar/components/TlaSidebarNotificationsPanel.tsx (its comment notices are in the app only, with no email choice)
- **Date:** 2026-09-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Notifications | Names the settings (Figma's tab, Notion's and Linear's section). |
| 2 | heading | Comments | Heads the choice (Google; Figma "File comments"). |
| 3 | other control | All comments | One of the three choices: an email about every new comment (Google, Notion). |
| 4 | text | You'll be notified about all new comments. | Under row 3 (Google). |
| 5 | other control | Comments for you | An email about @mentions of the person and threads they are in (Google; Figma "Only mentions and replies"). |
| 6 | text | You'll be notified about @mentions and threads involving you. | Under row 5 (Google). |
| 7 | other control | None | No emails about comments (Google, Figma). |
| 8 | text | Never receive emails about comments for that file. | Under row 7 (Google). |

## Steps

1. The person opens their settings and the Notifications section (Figma, Notion, Linear). Rows 2 to 8 show, with the current choice marked.
2. The person picks a choice. Google also puts a "Notification settings" link in every comment email, which opens the same choice.
3. Figma's per-file "Nothing" still sends an email when someone @mentions the person, and Figma notes that turning emails off leaves "important emails regarding account management, billing, and admin settings", and that comment emails "are grouped and sent every 30 minutes". Notion sends an email only when the person is away from the app, unless "Always send email notifications" is on; Linear sends digests unless the person picks immediate emails.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 8 | Never receive emails about comments. | The studio's choice is one per person across every project, as the record places it (Figma, Notion, Linear), so there is no "that file" | ADR 0237 §2; this record's own placement |
| 6 | You'll be notified about @mentions and comments involving you. | The vocabulary table reserves "thread" for the Thread format, so the record's "threads" becomes "comments", the word the record's own row 2 uses | ADR 0039, one word one thing (`vocabulary.test.ts`) |
