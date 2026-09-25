# A section's or document's properties on a phone

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The Inspector's content is Pass C's; this record is its place._

- **Journey:** a writer on a phone looks at, or changes, the properties of the section they are in, or of the document, and goes back to writing.
- **Who walks it:** every writer, several times a session.
- **Primary product:** Apple Notes, whose format sheet is nonmodal and keeps the page live above it (HIG Sheets).
- **Cross-checks:** Google Docs for Android (Format opens a panel at the bottom); Pages (Format); Material Supporting pane; Scrivener for iPhone (its Inspector, path not found).
- **Sources:**
  - Apple HIG, Sheets: https://developer.apple.com/design/human-interface-guidelines/sheets ("Notes on iPhone and iPad uses a nonmodal sheet to let people format various text selections")
  - Google Docs for Android, "Use headings" (document outline page): https://support.google.com/docs/answer/116338?hl=en&co=GENIE.Platform%3DAndroid ("On the toolbar, tap Format.")
  - Pages for iPhone, "Get started": https://support.apple.com/guide/pages-iphone/get-started-with-pages-tan239d80198/15.3/ios/1.0 ("tap [the Format button] in the toolbar to view your options")
  - Material 3, Supporting pane: https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane ("Document editing and commenting"; at compact "A bottom sheet can be useful")
  - Literature & Latte, "Get to Know Scrivener for iPad and iPhone", 2022-08-10: https://www.literatureandlatte.com/blog/get-to-know-scrivener-for-ipad-and-iphone ("It offers the three key elements of Scrivener: the Binder, Editor, and Inspector")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | on the page, taps the Inspector button in the top bar | the Inspector as a nonmodal sheet at medium height; the section still in view above | `../a-sheet-and-its-heights.md` | HIG: "a nonmodal sheet to let people format various text selections" |
| 2 | phone | taps a tab at the sheet's head: Inspector, Comments or Craft | that tab | same record; Pass C's content | — |
| 3 | phone | drags the grabber up | the sheet at its large height | same record | — |
| 4 | phone | changes a property | the change, on the page above as it happens | Pass C's records | — |
| 5 | phone | swipes the sheet down | the page, with the caret where it was | same record | — |

**Counts:** open 1 · a tab 1 · close 1 · 0 emails · typed fields as the property needs.

**Before (the built shell):** open 1 ("Inspector" in the bottom bar) to a full-screen dock with the "PROPERTIES" header; close 1 ("Write"); the page is gone while it is open.

## Variants

- **From the tree:** a row's reveal act opens the document with this sheet up, not a full-screen Inspector (`EditorPage.tsx:5333` today).
- **The document's own name, format and language:** the document's More ▸ "Rename…" and its other rows (`every-command-on-a-phone.md`).
- **The project's properties:** the project's title menu (`../a-document-menu-in-the-title.md`).
- **A tablet, 600-839:** the same sheet, centred at its maximum width; from 840, the desk's right dock.
- **The keyboard up:** the sheet sits above the keyboard; Pass B's bar is hidden while the sheet has focus.
- **In Arabic:** the sheet's content follows its own direction; the chrome stays English.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the button's accessible name is "Show properties" (`commands.ts:2194`) | the studio's word for the container | ADR 0039 |
| 2 | the three desk tabs, not Notes' single panel | ADR 0013: Properties holds up to three tabs | ADR 0013 |
