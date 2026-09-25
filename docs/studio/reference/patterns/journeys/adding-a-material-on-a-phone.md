# Adding a material from a phone

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). The desk's journey is `docs/studio/reference/patterns/journeys/adding-a-material.md`; the decision ADR 0244 points 1 and 2 (MB-1, planned). Section 4 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence. Draft for the main session._

- **Journey:** A writer on a phone puts something to write from into the project: a photo of a page, a picture taken now, a file from Files, a web address, or pasted text.
- **Who walks it:** the writer; once per material, many times per project.
- **Primary product:** Ulysses on iPhone and iPad: a writing app that attaches an image from the photo library, Files or the camera in one menu. Its words are the app's; the menu a web page gets is the phone's own (WebKit).
- **Cross-checks:** Scrivener for iOS (import through Files, "Browse…"), Apple Notes (the Attachments button; "Scan Documents"), Bear and Craft (a web address as a card whose title is edited apart), the platform's chooser (WebKit's source).
- **Sources:** Ulysses Help, "Images and Sketches", https://help.ulysses.app/en_US/dive-into-editing/images-and-sketches · Literature & Latte, "Importing Work into Scrivener", https://scrivener.tenderapp.com/help/kb/features-and-usage/importing-work-into-scrivener · Apple, iPhone User Guide, Notes pages · Bear FAQ, https://bear.app/faq/insert-attachments/ and https://bear.app/faq/how-to-add-link-previews-to-bear-notes/ · Craft Support, "Files and Links" · WebKit, `WKFileUploadPanel.mm`, github.com/WebKit/WebKit. All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/choosing-files.md`).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | on iPhone taps the dashboard icon; on iPad the paperclip | the attachment choices | `../patterns/choosing-a-file-on-a-phone.md` | "Attach an image…" (iPhone); "Attach an Image" (iPad) |
| 2 | phone | picks the photo library, Files or the camera | the system's picker or camera | same record | "an existing photo library/Files image or take a photo with the camera" |
| 3 | phone | picks or takes the picture | the attachment on the sheet | same record | none given |

**Counts:** 3 taps and the picker · 2 to 3 screens · 0 typed fields.

## Variants

- **Scrivener for iOS, a file:** the folder, the import icon ("a box with an arrow pointing downward"), "Browse…", the file, "Open". 4 taps, 2 screens. No web page import on iOS.
- **A web address, Bear:** the link button, paste the address, "Show Preview", Done; the title edited from the card's pencil. 3 taps, 1 typed field or a paste. **Apple Notes:** "Add Link", the address and an optional name, Done.
- **The studio, on a phone (proposed):** "+" on the Materials row (or Add material in the document's More), then From a file… · From a web address… · Paste text. From a file… opens the phone's menu, "Photo Library", "Take Photo or Video", "Choose File" (no accepted-types list, so all show). A photo: 4 taps, 3 screens; the camera: 3 taps and the camera; a file: 4 taps. From a web address…: a sheet with the address and an optional title, Add top trailing: 3 taps, 1 typed field or a paste. Every added material opens in the reading sheet (`reading-a-material-beside-the-writing-on-a-phone.md`).
- **The studio today, on the phone shell:** "+" makes a blank material and the writer pastes into its body: 1 tap and a paste. A file, a photo, the camera and a web address are dead ends (ADR 0244's finding, on every size).
- **On a tablet:** the same, and a file dragged from Files or Photos in the other half of the screen, dropped on the Materials row or the reader.
- **A scan:** a web page's chooser has no "Scan Documents"; the writer scans in Notes or Files and chooses the PDF.
- **Shared into the studio from another app:** Android only, installed only (Web Share Target); iOS: none. Not in the studio.
- **A PDF or a photo, read beside the writing:** kept and opened in the browser's viewer (ADR 0244 point 1); reading it in the sheet waits on MB-4.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | "+" on the Materials row, then From a file… · From a web address… · Paste text | One "+", three choices, the desk's words | ADR 0244 point 2 |
| 2 | the phone's own menu, untouched; the control carries no accepted-types list | A web page cannot change the menu; an accept list of text types hides Photos and the camera (WebKit), as today's two inputs do | ADR 0244 point 1 |
| 2' | a web address kept as a link with an editable title | "A browser page cannot read another site's text" | ADR 0244 point 2 |
| 3 | the material opens in the reading sheet | "Every added material opens in the pane." | ADR 0244 point 2 |
| share into | not built | Android-only, and it needs a project picker the studio has nowhere | needs an ADR and the owner's word |
| MB-4 | a photo or PDF read in the sheet | On a phone the camera and photos are the common sources, so MB-4 weighs more | open point: MB-4's order |
