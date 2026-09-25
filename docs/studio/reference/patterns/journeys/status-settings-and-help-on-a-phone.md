# Status, settings and help on a phone

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Journey:** a writer on a phone checks how long the piece is and whether it is saved, saves it, changes a preference, and opens the help.
- **Who walks it:** every writer; the status many times a session, the rest now and then.
- **Primary product:** Apple Pages for iPhone, for the word counter near the bottom and the statistics behind it; iOS Settings' hierarchy of lists, for Preferences and Help.
- **Cross-checks:** Notion's mobile settings; Scrivener's tutorial in its Help; the HIG on file management and lists.
- **Sources:**
  - Pages for iPhone, "Show word count and other statistics": https://support.apple.com/guide/pages-iphone/show-word-count-and-other-statistics-tand47165437/15.3/ios/1.0 ("The word count appears near the bottom of the screen"; "To see other statistics, tap the word counter.")
  - Pages for iPhone, "Save and name a document": https://support.apple.com/guide/pages-iphone/save-and-name-a-document-tan95caaa4ff/15.3/ios/1.0 ("Pages automatically saves your document as you work")
  - Apple HIG, File management: https://developer.apple.com/design/human-interface-guidelines/file-management ("In general, avoid making people take an explicit action to save their work.")
  - Apple HIG, Lists and tables: https://developer.apple.com/design/human-interface-guidelines/lists-and-tables ("iOS Settings uses a hierarchy of lists to help people choose options")
  - Notion Help: https://www.notion.com/help/workspaces-on-mobile ("Many more Notion settings are available on desktop. We've slimmed these down for mobile")
  - Literature & Latte, 2022-08-10: https://www.literatureandlatte.com/blog/get-to-know-scrivener-for-ipad-and-iphone ("tapping Tutorial in the Help section of the main screen")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | looks at the page, not typing | the readout near the bottom: the length or the reading time | `../a-status-readout.md` | Pages: "The word count appears near the bottom of the screen" |
| 2 | phone | taps the readout | a short sheet: the format, the save state, "Reading ≈ [minutes]", the length, "Runtime target" | same record | Pages: "To see other statistics, tap the word counter." |
| 3 | phone | with unsaved changes, taps "Save" in the top bar | the button leaves; the state reads "Saved [time]" | same record | — |
| 4 | phone | in the library, taps More ▸ "Preferences…" | a full-height sheet listing the categories | `../a-window-on-a-phone.md` | HIG: "a hierarchy of lists" |
| 5 | phone | taps a category | its settings, pushed within the sheet | same record | — |
| 6 | phone | taps More ▸ "Studio help" | the help pages as a list, then a page | same record | Scrivener: "Tutorial in the Help section" |

**Counts:** the main figure 0 · every status fact 1 · save 1 · a preference 3 · a help page 3 · 0 emails · 0 typed fields.

**Before (the built shell):** the status bar is hidden (`editor.css:506`): no path to the save state, reading time, length or runtime target · save 2 and a scroll (Menu ▸ File ▸ "Save", showing "Ctrl+S") · Preferences 2 and a scroll, to a desk card with a tab rail · help 2 and a scroll, to a desk card with a page rail.

## Variants

- **A shared project:** it saves as it changes (ADR 0236); no Save button; the sheet shows "Saved", "Syncing", "Offline" or "Saved to this device" (`SaveStatus.tsx:42-63`).
- **The keyboard up:** the readout hides; Pass B's bar holds the bottom edge.
- **A tablet, 600-839:** the same readout and sheets; from 840, the desk's status bar and windows.
- **In Arabic:** the figures follow the studio's number rules; the chrome stays English.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 3 | an explicit Save | ADR 0011: no autosave in a writer's own project; no phone precedent saves this way | for the owner (the journey file, §9) |
| 1 | the figure is length or time, not words | the studio's readouts (`EditorPage.tsx`, status bar) | ADR 0039 |
| 4 | Preferences keeps every setting on a phone | Notion cuts its settings on mobile; the HIG keeps functionality the same across sizes | HIG Layout |
