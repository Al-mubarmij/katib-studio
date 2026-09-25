# Signing in, sharing, and opening an invitation on a phone

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The desk's journeys are `invited-by-email.md` and the sign-in records; this is the phone's path through the same server and words (ADR 0236)._

- **Journey:** a writer signs in on a phone, shares a project, sees who is in it, and someone else opens the invitation on their phone.
- **Who walks it:** every writer who shares; every invitee, once per device.
- **Primary product:** Apple Pages for iPhone, whose Share button sits in the document's toolbar; Notion mobile, whose share menu sends the page's link through the phone's share sheet.
- **Cross-checks:** the HIG on accounts and collaboration; tldraw's "Sign in to share" (the desk's record); Google Docs' invitation (the desk's `invited-by-email.md`); WebKit and web.dev on links into a home-screen app.
- **Sources:**
  - Apple HIG, Managing accounts: https://developer.apple.com/design/human-interface-guidelines/managing-accounts ("Delay sign-in for as long as possible."; "Always identify the authentication method you offer.")
  - Apple HIG, Collaboration and sharing: https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing ("Place the Share button in a convenient location, like a toolbar"; the Collaboration button "works well to place it next to the Share button.")
  - Pages for iPhone, "Send a document": https://support.apple.com/guide/pages-iphone/send-a-document-tan78c0ddfdb/15.3/ios/1.0 ("With the document open, tap [the Share button] in the toolbar.")
  - Notion Help: https://www.notion.com/help/workspaces-on-mobile ("Share page link: Tap this button at the top to open your mobile device's share sheet.")
  - firt.dev, "PWA iOS notes" (secondary): https://firt.dev/notes/pwa-ios/ ("Link Capturing ❌"; "In-App Browser for out-of-scope links ✅ 12.0")
  - web.dev, "WebAPKs on Android", 2017: https://web.dev/articles/webapks ("When a user clicks on a link that is within the scope of the app, the app will be opened")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | in the library, taps "Sign in" in the top bar | a full-height sheet: "Sign in to Katib Studio", "Continue with Google", the email field | `../a-window-on-a-phone.md`; `../sign-in-with-an-emailed-code.md`, `../sign-in-with-google.md` | HIG: "Always identify the authentication method you offer." |
| 2 | phone | signs in (Google, or the emailed code) | the library, signed in; the initial in the top bar | the same records | — |
| 3 | phone | in a project, taps Share in the top bar | the share window as a sheet: the people, the roles, the link | `../a-window-on-a-phone.md`; the desk's share records | Pages: "tap [the Share button] in the toolbar." |
| 4 | phone | adds an address and sends, or sends the link through the phone's share sheet | the invitation goes; the people's button shows beside Share | `../the-share-sheet.md` | Notion: "Share page link: Tap this button at the top to open your mobile device's share sheet." |
| 5 | inbox | the invitee opens the email on a phone and taps "Open" | the project on its document, signed in | `invited-by-email.md` | Google: "Select Open." |

**Counts:** sign in 1 tap and the sign-in's own steps · share 1 to the sheet · an invitation 3 steps, 1 email, 0 typed (the desk's count) · the account 1 (the initial ▸ "Manage account", "Sign out").

**Before (the built shell):** sign in only from the library's header, not seen on the phone's screen · no Share button, no people, no role and no account inside a project (`AppShell.tsx:910-922`); Share only through Menu ▸ File ▸ "Share…" (2 and a scroll), signed out through the sign-in window, both desk cards · an invitation, deployed: "2 steps, 1 email, 0 typed, and no project" (the wall; `invited-by-email.md`, variant 4).

## Variants

- **Signed out, pressing Share:** "Sign in to share" first (`../sign-in-when-an-app-works-signed-out.md`), then the share sheet, as on the desk.
- **A home-screen app on iOS:** the invitation opens in Safari, not in the app ("Link Capturing ❌"); the project opens there. In the app, the writer signs in once and finds it under "Shared with me".
- **An installed app on Android:** the invitation's link opens the app (web.dev).
- **"Continue with Google" inside an iOS home-screen app:** whether it returns to the app or stays in the in-app browser was not found; verify on a device.
- **A tablet, 840 and up:** the desk's corner: the role pill, the faces, Share, the account.
- **In Arabic:** names show in their own direction; the chrome stays English.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 4 | the share window gains a row that sends the link through the phone's share sheet | Notion's phone path; the desk copies the link to the clipboard | this record; the row's words are open |
| 4 | the faces become one button beside Share | the top bar has no room for a row of faces; the HIG's Collaboration button sits there | this record |
| 5 | the deployed wall must not use up the invitation | today it does (`invited-by-email.md`, variant 4) | for the owner (`the-phone-wall.md`) |
