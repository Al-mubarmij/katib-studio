# The share sheet

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25. The files the hand-off makes, and which of them the share sheet can carry, are Pass C's (`../../mobile-instruments-evidence-2026-09-25/export-and-share.md`); this record covers the sheet itself and the project file._

- **Pattern:** when a file or a link leaves the studio on a phone, the phone's own share sheet opens. The person picks where it goes: Save to Files, Mail, Messages, AirDrop, another app. The page does not draw this sheet and cannot change its rows. Where the browser cannot hand the file over, the studio falls back to a download and says where it went.
- **Sources:**
  - Apple HIG, Activity views, https://developer.apple.com/design/human-interface-guidelines/activity-views: "An activity view — often called a share sheet — presents a range of tasks that people can perform in the current context."; "Use the Share button to display an activity view."; "Avoid confusing people by providing an alternative way to do the same thing."; "Avoid creating duplicate versions of common actions that are already available in the activity view."; "you can't reorder system-provided tasks".
  - Apple HIG, Collaboration and sharing, https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing: "Place the Share button in a convenient location, like a toolbar"; the Collaboration button "works well to place it next to the Share button."
  - Pages for iPhone, "Send a document", https://support.apple.com/guide/pages-iphone/send-a-document-tan78c0ddfdb/15.3/ios/1.0: "With the document open, tap [the Share button] in the toolbar."; "Tap the pop-up menu, then tap Send Copy."; then AirDrop, "Messages, Mail, or another service", or Notes.
  - Notion Help, https://www.notion.com/help/workspaces-on-mobile: "Share page link: Tap this button at the top to open your mobile device's share sheet. You can copy the page link or directly share the URL."
  - Web Share, as Pass C read it (`../../mobile-instruments-evidence-2026-09-25/export-and-share.md`, from MDN and web.dev, 2026-09-25): `navigator.share()` takes `title`, `text`, `url` and `files`; it "must be invoked in response to a user action such as a click"; `navigator.canShare()` checks first; Safari shares files from Safari 15 (WebKit blog); Chromium lets through `.pdf`, `.txt`, `.html` and not `.docx`, `.md`, `.zip`; WebKit's own list was not found.
  - Where they differ: Apple and Notion open the share sheet from a Share button; Pages puts "Send Copy" under the same button. They agree. The web adds one constraint the apps do not have: the file must be ready at the moment of the tap.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (the Share glyph, a square with an arrow up; accessible name "Share") | opens the studio's own Share window for people, or the share sheet for a link |
| 2 | menu item | "Download a copy (.ktb)…" | makes the project file and opens the share sheet with it |
| 3 | other control | — (the system's share sheet: its rows are the phone's) | sends or saves the file or link |
| 4 | text | [the fallback's one sentence: the studio's `handoffMessage()`] | says, after a download, that the browser has the file and where downloads land |

## Steps

1. The person taps "Download a copy (.ktb)…" in the project's menu. The studio makes the file.
2. The share sheet opens with the file. The person taps Save to Files and picks a folder, or taps Mail, Messages or AirDrop.
3. If the phone cannot share this kind of file (`canShare` says no), the file downloads instead and the studio's one sentence says so (4).

## Sizes, states and gestures

- The share sheet is the system's: a sheet at medium height on iPhone (HIG Sheets), a popover on iPad.
- The share must start inside the tap's user activation (MDN); the file is made before the call, or the tap is asked again. How long Safari keeps the activation was not found.
- Cancelling the sheet (`AbortError`) is not a failure and says nothing.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | "Download a copy (.ktb)…" on the phone too, though the sheet's first choice there is Save to Files | one word, one thing; the file is the same, only the phone's way of receiving it differs | ADR 0039 |
| 4 | "Your browser has it[ — N files], [size]. Where it lands is your browser's own download setting." (`shared/download.ts`, `handoffMessage`) | the studio's one true sentence for a download | kept for the fallback |
| — | the studio calls no `navigator.share` anywhere; every file leaves through `<a download>` (`shared/download.ts`; `ktbArchive.ts:338`); "Make the folder" downloads a zip with no share sheet (`reference/first-hand-phone-walk-2026-09-25.md`) | the share sheet is how phone apps send a file | this record for the project file; Pass C for the hand-off |
