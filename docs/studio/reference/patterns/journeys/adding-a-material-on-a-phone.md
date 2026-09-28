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
- **The studio, on a phone (built, P2G):** the Materials list's create button "Add a material" (or the project screen's Add ▸ Add a material), then From a file… · From a web address… · Paste text. From a file… opens the phone's menu, "Photo Library", "Take Photo or Video", "Choose File" (no accepted-types list, so all show). A photo: 4 taps, 3 screens; the camera: 3 taps and the camera; a file: 4 taps. From a web address… and Paste text open the new material's page with its field focused, the address or the text: 2 taps and a paste. The name is given in the page's bar (More ▸ Rename…). Every added material opens its own page (the phone design's §7.14); "Read beside the script" puts it in the sheet over the writing (`reading-a-material-beside-the-writing-on-a-phone.md`). The built record is `../materials-on-a-phone.md`.
- **On a tablet:** the same, and a file dragged from Files or Photos in the other half of the screen, dropped on the Materials row or the reader.
- **A scan:** a web page's chooser has no "Scan Documents"; the writer scans in Notes or Files and chooses the PDF.
- **Shared into the studio from another app:** Android only, installed only (Web Share Target); iOS: none. Not in the studio.
- **A PDF or a photo, read beside the writing:** kept and opened in the browser's viewer (ADR 0244 point 1); reading it in the sheet waits on MB-4.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the Materials list's "Add a material" (or the project screen's Add ▸ Add a material), then From a file… · From a web address… · Paste text | One create button, three choices, the desk's words | ADR 0244 point 2; the phone design §7.14 (ADR 0247) |
| 2 | the phone's own menu, untouched; the control carries no accepted-types list | A web page cannot change the menu; an accept list of text types hides Photos and the camera (WebKit) | ADR 0244 point 1 |
| 2' | a web address kept as a link, typed in the page's address field; the name renamed in the bar | "A browser page cannot read another site's text" | ADR 0244 point 2; the phone design §7.14 (ADR 0247) |
| 3 | the material opens its own page, its field focused | the phone design §7.14: "each new material opens its page with its field focused"; the sheet beside the writing is a choice, "Read beside the script" | ADR 0247 |
| share into | not built | Android-only, and it needs a project picker the studio has nowhere | needs an ADR and the owner's word |
| MB-4 | a photo or PDF read in the sheet | On a phone the camera and photos are the common sources, so MB-4 weighs more | open point: MB-4's order |
