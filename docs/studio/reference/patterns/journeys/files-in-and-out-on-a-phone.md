# Files in and out on a phone: the Files app and the share sheet

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The hand-off's files are Pass C's (`../previewing-and-exporting-on-a-phone.md`); this record covers the project file (`.ktb`) and where files go._

- **Journey:** a writer on a phone sends or saves a copy of a project, and brings a project copy received from someone else into the studio.
- **Who walks it:** writers moving work between devices or people; a few times a month.
- **Primary product:** Apple Pages for iPhone, whose Share ▸ Send Copy opens the phone's share sheet.
- **Cross-checks:** Files for iPad; the HIG on activity views; Pass C's evidence on downloads and Web Share.
- **Sources:**
  - Pages for iPhone, "Send a document": https://support.apple.com/guide/pages-iphone/send-a-document-tan78c0ddfdb/15.3/ios/1.0 ("Tap the pop-up menu, then tap Send Copy."; "AirDrop"; "Messages, Mail, or another service")
  - Apple HIG, Activity views: https://developer.apple.com/design/human-interface-guidelines/activity-views ("Use the Share button to display an activity view.")
  - Files for iPad, "Files basics": https://support.apple.com/guide/ipad/files-basics-ipad4aaf0d7f/27/ipados/27 ("touch and hold it, then tap Copy, Move, Share, or Delete.")
  - Pass C, `mobile-instruments-evidence-2026-09-25/export-and-share.md` (MDN, web.dev, WebKit, Apple and Chrome help, read 2026-09-25): `navigator.share` with files from Safari 15; Chromium's allowed types; downloads land in Files ▸ Downloads on iPhone.
  - firt.dev, "PWA iOS notes" (secondary): https://firt.dev/notes/pwa-ios/ ("share_target ❌")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | in a project, taps its name ▸ "Download a copy (.ktb)…" (or a library row's menu) | the studio makes the file | `../a-document-menu-in-the-title.md` | Pages: "tap Send Copy." |
| 2 | phone | — | the phone's share sheet with the file | `../the-share-sheet.md` | HIG: "Use the Share button to display an activity view." |
| 3 | phone | taps Save to Files and a folder, or Mail, Messages, AirDrop | the file goes there | the system's | Pages: "Messages, Mail, or another service" |
| 4 | inbox | receives a `.ktb`, taps it, saves it to Files | the file in Files | the system's | Files: "touch and hold it, then tap… Share" |
| 5 | phone | opens the studio ▸ New project ▸ "Add a Project Copy (.ktb)…" ▸ "Choose File" ▸ the file | the project in the library | `../a-create-button-and-its-menu.md`; `../choosing-a-file-on-a-phone.md` (Pass C) | — |

**Counts:** send a copy 3 · receive one 7 taps and a browse (2 in Mail, 5 in the studio) · 0 typed fields.

**Before (the built shell):** send a copy 2, as a download, no choice of destination; the studio's one sentence says the browser has it · receive one 6 taps and a browse (the library's own button), through a menu that offers the photo library and the camera.

## Variants

- **Where the phone cannot share the file** (`canShare` says no; Chromium does not list a `.ktb`'s type): the download, and the studio's sentence (`shared/download.ts`).
- **A home-screen app on iOS:** whether a download works inside it was not found (Pass C); the share sheet does not depend on it.
- **Opening a `.ktb` straight from Files or Mail:** not possible for a web app on iOS (no file types, no share target); on Android an installed app may register a share target (Chromium only), an addition for the main session.
- **A tablet:** the share sheet shows as a popover (HIG); the same steps.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the row keeps "Download a copy (.ktb)…" though the phone offers a share sheet | one word, one thing | ADR 0039 |
| 5 | seven taps to receive a project, where Pages opens a received file with one | a web app on iOS cannot open a file from Files or Mail | a platform limit; said in the help, not hidden |
