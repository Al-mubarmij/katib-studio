# Handing off from a phone

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). Section 3 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence in full. Draft for the main session._

- **Journey:** A writer finishes a piece on a phone, checks what is ready, chooses what goes, makes the folder and sends it to the next person or saves it to Files; or sends one deliverable's file.
- **Who walks it:** the writer, once per piece, often more than once as the piece changes.
- **Primary product:** Apple Pages on iPhone and iPad: the export path of Apple's own writing app, with a screen of choices whose action sits at its top right, then the system share sheet.
- **Cross-checks:** Google Docs (the plain Download beside "Send a copy"), Ulysses (the export screen is the preview), iA Writer (one tap to the share sheet; its Preview "determines what Export and Print will look like"), Word for iPhone (File, Export, PDF).
- **Sources:** Pages for iPhone, "Export to Word, PDF, or another file format", https://support.apple.com/guide/pages-iphone/export-to-word-pdf-or-another-file-format-tance1161f26/ios, and "Send a document", https://support.apple.com/guide/pages-iphone/send-a-document-tan78c0ddfdb/ios · Google Docs Editors Help, https://support.google.com/docs/answer/6055139 and https://support.google.com/docs/answer/49114 (Android and iPhone & iPad tabs) · Ulysses Help, "Export", https://help.ulysses.app/en_US/export-publishing/export · iA Writer Support, "Export, Share, Print", https://ia.net/writer/support/preview/export-share-print · MDN, `Navigator.share()` and `canShare()` · Chromium, `FILE_TYPES.md` · Apple, "Find your downloaded files on iPhone". All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/export-and-share.md`).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | taps the More button in the document's toolbar | the document's menu | `reference/patterns/the-overflow-menu.md` (Pass A) | "tap the More button" |
| 2 | app | taps Export | the formats | `../patterns/previewing-and-exporting-on-a-phone.md` | "tap Export, then tap a format" |
| 3 | app | taps a format | its options screen | same record | "Layout Options"; "Export Details" |
| 4 | app | sets the options and taps Export at the top right | the share sheet | same record; `reference/patterns/the-share-sheet.md` (Pass A) | "tap Export in the top-right corner of Layout Options" |
| 5 | phone | taps a destination: Save to Files, AirDrop, Mail, Messages | the destination's own screen | `reference/patterns/the-share-sheet.md` | "Tap one of the options for sending, saving, or posting" |
| 6 | app | is back in the document | the document | — | none given |

**Counts:** 4 taps in the app and 1 in the share sheet · 4 screens (the menu, the formats, the options, the share sheet) · 0 emails · 0 typed fields.

## Variants

- **Docs, a plain download:** More, "Download"; "The file will download onto your phone and you'll see a notification message." 2 taps, 1 menu.
- **Docs, a copy sent:** More, "Share & export", "Send a copy", the format, "OK", then the share sheet. 5 taps, 2 menus and the share sheet.
- **iA Writer:** the sharing button, then the share sheet. 1 tap.
- **On a tablet:** the same path; the share sheet is a popover on iPad ("a sheet or a popover, depending on the device and orientation", HIG).
- **The studio, the whole folder (proposed):** the project's name, "Hand off…" (Pass A's `a-document-menu-in-the-title.md`), the Hand off page pushed; the writer reads "Before you hand off" and "What's ready", sets "What goes in", taps "Make the folder" at the top trailing edge; the share sheet opens where `canShare` takes the `.zip`, otherwise the folder downloads and the outcome line says so. **4 taps, 3 screens** (the menu, the page, the share sheet), 0 typed fields.
- **The studio, one deliverable (proposed):** the deliverable's page (from "What's ready" or the project's list), "Download CSV" or "Send a copy". 2 to 3 taps.
- **The studio today, on the phone shell:** "Hand off" (1 tap) opens the page with "Write" still lit, under three bars and the recovery banner, with the pinned bar taking the bottom 20%; "Make the folder" (1) downloads a `.zip`; the writer leaves the studio for Files to send it (`reference/first-hand-phone-walk-2026-09-25.md`). 2 taps in the studio, then outside it with no word of where.
- **Android Chrome:** the `.zip`, a `.docx` and a `.md` cannot reach the share sheet from a web page (Chromium's list); they download. A `.csv`, `.html`, `.txt` or `.pdf` can.
- **A home-screen web app on iOS:** where a download lands: not found.
- **Offline:** the folder is made on the device; sending it waits for the destination's own network.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1, 2 | the project's name, then "Hand off…"; the Hand off page is pushed with Back and no tab lit | The studio hands off a folder of a type's deliverables, not a document in one format; Pass A puts project-wide commands in the title's menu | ADR 0021; Pass A's record |
| 3 | the Hand off page's sections in the desk's order and words: "Before you hand off", "What's ready", "Which documents", "What goes in", "Never in the folder" | The desk's page is the check and the choice in one place, as Pages' options screen is for one format | ADR 0088; ADR 0195 |
| 4 | "Make the folder" at the top bar's trailing edge; the folder's facts as the last line of "What goes in" | Pages' action "in the top-right corner"; HIG Toolbars; the pinned bar's 20% of the screen | the first-hand walk; ADR 0110 |
| 4, 5 | the share sheet opens in the same press where `canShare` accepts the `.zip`; otherwise a download and today's sentence | The platform decides which files may go; a press is needed ("transient activation") | open point: a large folder may outlast the press (real-device check) |
| after 5 | "Send a copy" on the outcome line, greyed with its reason where the browser cannot send the file | "Share" is the studio's word for people (ADR 0236); greyed with a reason, never hidden | ADR 0039; ADR 0047 |
| "What's ready" | each row opens its deliverable's page | On a phone the tree's Deliverables row is below the Navigator's cut; Material's list-detail | open point for the main session (asked for on the desk too) |
| Preview | the Preview lens full screen on a phone, drawn over the chrome on iPhone | iA Writer's Preview; no Fullscreen API on iPhone, where today's "Full screen" does nothing | ADR 0110 |
