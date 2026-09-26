# A new project on a phone, and bringing work in

_2026-09-26: New project now opens a window on the desk, or a full-height sheet on a phone, with the project types, a Language dropdown (one row on a phone) and Create (ADR 0243 §1; `a-create-button-and-its-menu.md`). Where a row below describes New project as a menu of types, or says no language is asked at creation, it predates that._

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The desk's journey for the import is `importing-older-writing.md`._

- **Journey:** a writer makes a new project on a phone, or brings one in from a project copy or from older writing.
- **Who walks it:** every writer, a few times a month; the imports, once or twice.
- **Primary product:** Google Drive for Android, whose one New button holds both making and uploading; Google Docs for Android as the cross-check for making.
- **Cross-checks:** Apple Notes (the create button's place); Pages (Create Document); Material FAB.
- **Sources:**
  - Google Drive for Android, "Organize files": https://support.google.com/drive/answer/2375091?hl=en&co=GENIE.Platform%3DAndroid ("At the bottom right, tap Add."; "Tap Folder."); "Upload files": https://support.google.com/drive/answer/2424368?hl=en&co=GENIE.Platform%3DAndroid ("Tap New Upload."; "Find and tap the files you want to upload.")
  - Google Docs for Android, "Create a document": https://support.google.com/docs/answer/148833?hl=en&co=GENIE.Platform%3DAndroid ("In the bottom corner, tap New."; "Tap Choose template.")
  - Material 3, FAB: https://m3.material.io/components/floating-action-button/guidelines ("Use the FAB menu when there are many kinds of actions relevant to the FAB")
  - WebKit, `WKFileUploadPanel.mm` (fetched raw from github.com/WebKit/WebKit; Pass A's capture `wkfileupload.mm.txt` (not filed), lines 521-535 and 863-867): an `accept` extension with no known MIME type leaves the accepted list empty, so both photo pickers are offered.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | taps New project in the library | its menu | `../a-create-button-and-its-menu.md` | Drive: "At the bottom right, tap Add." |
| 2a | phone | taps the type ("YouTube video") | the new project's first document, pushed | `../the-navigation-stack.md` | Docs: "Tap Choose template." |
| 2b | phone | taps "Add a Project Copy (.ktb)…" | the phone's own menu: "Photo Library", "Take Photo or Video", "Choose File" | `../choosing-a-file-on-a-phone.md` (Pass C) | Drive: "Tap New Upload." |
| 3b | phone | taps "Choose File", finds the `.ktb` in Files, taps it | the project in the library | same record | Drive: "Find and tap the files you want to upload." |
| 2c | phone | taps "Import older writing (.txt, .md, .docx)…" | the import window, as a full-height sheet | `../a-window-on-a-phone.md` | — |
| 3c | phone | picks the files and the project, taps Import | the documents in the project | `importing-older-writing.md`, `../choosing-a-file-on-a-phone.md` | — |

**Counts:** a new project 2 · a project copy 3 taps and a browse · older writing 2 taps to the window, then the desk's own steps · 0 emails · 0 typed fields.

**Before (the built shell):** a new project 1 · a project copy 2 taps and a browse · older writing 1 tap to the window, a desk card.

## Variants

- **More than one project type:** step 2a lists each type by its label; the desk already asks the same (`LibraryPage.tsx`, the type-choice menu).
- **A tablet, 600 and up:** the desk's three buttons in the library's header, as today.
- **Android:** step 2b's menu is Chrome's own; its words were not found (Pass C, `mobile-instruments-evidence-2026-09-25/choosing-files.md`).
- **In Arabic:** the same steps; an Arabic interface would put the button at the bottom left.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | one button holds the desk's three | a phone has room for one create button in the thumb's reach; Drive's New holds Upload | this record |
| 2b | the phone's menu offers the photo library and the camera for a project copy | WebKit finds no type it knows for ".ktb" (`ktbArchive.ts:405`) | open: which `accept` removes them and still lets a `.ktb` through, checked on an iPhone |
