# Choosing a file on a phone: Files, Photos, the camera

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent) for every place the studio takes a file from the writer: a material (ADR 0244 point 2, MB-1 planned), a file on the Brief page (ADR 0244 point 8, MB-2), the back catalogue (`pages/library/BackCatalogueImport.tsx:77-78`) and today's brief import (`pages/editor/brief/BriefView.tsx:364-365`). Opening a `.ktb` from Files is Pass A's (`a-shape`). The desk's records are `docs/studio/reference/patterns/attaching-a-file.md` and `adding-a-material.md`. Journey: `../journeys/adding-a-material-on-a-phone.md`. Draft for the main session._

- **Pattern:** Picking a file, a photo or a new picture from a phone, to add it to the work: one control, then the phone's own menu of where from, then the phone's own picker or camera.
- **Sources:** all read on 2026-09-25. **The platform's own chooser is primary**: a web page's file control opens it, and no web page can open Photos or the camera any other way. Its words come from WebKit's source, because no Apple page states them. Scrivener for iOS, Ulysses and Apple Notes are the cross-checks for how a writing app words the way in. **Where they differ:** Ulysses names "Attach an image…" and puts the camera beside Photos and Files; its inline image path puts the camera under "More"; Scrivener names "Browse…" and goes straight to Files; Notes adds "Scan Documents", which a web page's chooser does not have. The record follows the platform (its menu is what a web page shows) and takes one word from the studio's desk record ("Choose file", GOV.UK's).
  - WebKit, `Source/WebKit/UIProcess/ios/forms/WKFileUploadPanel.mm` and `Source/WebCore/platform/LocalizedStrings.cpp`, github.com/WebKit/WebKit, fetched raw on 2026-09-25 (Pass A's copy: Pass A's capture `wkfileupload.mm.txt` (not filed)): the menu's rows "Photo Library", "Take Photo or Video" (or "Take Photo", "Take Video" by the accepted types), "Choose File", and "Choose Files" when several may be chosen; with no accepted types given, image and video types are added, so all rows show; an accept list with no image or video type leaves "Choose File" alone; the menu shows "below the anchor", or at the last tap for a hidden input; no scan row. Read by this pass and by `../mobile-instruments-evidence-2026-09-25/choosing-files.md`.
  - MDN, `<input type="file">`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file (`accept`, `multiple`, `capture`).
  - Apple, "Drag and drop on iPad": https://support.apple.com/guide/ipad/drag-and-drop-ipadaa83b207/ipados ("touch and hold the item you want to copy until it lifts up … Drag it to the other app"; "As you drag, the Insert icon appears wherever you can drop the item").
  - Literature & Latte, "Importing Work into Scrivener", its iOS steps: https://scrivener.tenderapp.com/help/kb/features-and-usage/importing-work-into-scrivener (the import icon, "a box with an arrow pointing downward"; "Browse…"; "Open").
  - Ulysses Help, "Images and Sketches": https://help.ulysses.app/en_US/dive-into-editing/images-and-sketches (iPhone: "Attach an image…"; iPad: the paperclip, "Attach an Image", the photo library, Files or the camera; inline: Insert, Image, More).
  - Apple, iPhone User Guide, "Scan text and documents" and "Add photos, video, and more" in Notes: https://support.apple.com/guide/iphone/scan-text-and-documents-iph653f28965/ios, https://support.apple.com/guide/iphone/add-photos-video-and-more-iph23f4d9aa9/ios (the Attachments button; "Scan Documents", saved "as a PDF in the note").
  - MDN, `share_target`: https://developer.mozilla.org/en-US/docs/Web/Manifest/share_target ("Limited availability", "Experimental"); Chrome for Developers, Web Share Target: Android from Chrome 76, for an installed app; iOS: none found.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | [the app's own word for adding] | The one control that opens the chooser (Scrivener's import icon, then "Browse…"; Ulysses' "Attach an image…"; the studio's desk: "Choose file"). |
| 2 | menu item | Photo Library | Opens the photo picker (WebKit). |
| 3 | menu item | Take Photo or Video | Opens the camera; "Take Photo" or "Take Video" when only one kind is taken (WebKit). |
| 4 | menu item | Choose File | Opens the Files picker; "Choose Files" when several may be chosen (WebKit). |
| 5 | other control | — | The menu's place: "below the anchor", or at the last tap when the control is hidden behind a styled button (WebKit). |
| 6 | other control | — | The system's picker or camera; the chosen file comes back to the page. |
| 7 | other control | — | On iPad: a file dragged from another app and dropped on the page; "the Insert icon appears wherever you can drop the item" (Apple). |
| 8 | menu item | Scan Documents | A scan saved as a PDF (Apple Notes). Not in a web page's chooser. |

States: with no accepted types, rows 2 to 4 all show; with only document types accepted, row 4 alone shows, so Photos and the camera are never offered. Android Chrome's chooser for a web page's file control: not found on a first-party page. Receiving a file from another app's share sheet: Android, installed, through Web Share Target; iOS: none.

## Steps

1. The person taps the control. The phone's menu opens under it: Photo Library, Take Photo or Video, Choose File.
2. They tap Photo Library and tap a photo (or Take Photo or Video and take one; or Choose File and pick a file in Files).
3. The picker closes and the file is in the work, named for the file.

On iPad, instead: they drag the file from Files or Photos in the other half of the screen and drop it on the list or the reader.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "+" on the Materials row, then From a file… (a material); Choose file (the Brief page's files) | The desk's words for the two places (ADR 0244; GOV.UK's "Choose file" in `attaching-a-file.md`) | ADR 0244 points 2 and 8 |
| states | a material's and a brief file's control carries no accepted-types list, so Photos and the camera are offered | A material may keep any file, "A PDF or an image is kept and opens in the browser's own viewer"; today's two controls accept text documents only (`BriefView.tsx:365`, `BackCatalogueImport.tsx:78`), which on iPhone hides Photos and the camera | ADR 0244 point 1 |
| states | the back catalogue keeps its text-only list | Importing older writing takes only what the studio reads into a document (`.txt`, `.md`, `.docx`); Photos would offer files it cannot import | ADR 0179 |
| 2 to 4 | the phone's own words, untouched | A web page cannot change the system's menu | WebKit |
| 7 | a file dropped on the Materials row or the reading pane | ADR 0244: "A file can also be dropped on the row or the pane" | ADR 0244 point 2 |
| 8 | not in the studio | A web page's chooser has no scan; the writer scans in Notes or Files and chooses the PDF | not found: whether Files' picker itself offers a scan |
| share into | not in the studio | Android-only and installed-only; it needs a choice of project (Notion's "Add to"), which the studio has nowhere | needs an ADR and the owner's word |
| Arabic | the system's menu and picker mirror with the phone's language; the studio's words stay English until D11 | CHARTER principle 7 | the owner's D11 |
