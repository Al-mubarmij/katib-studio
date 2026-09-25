# Choosing files, photos, camera shots, scans and web addresses — bringing something into a writing app on a phone or tablet

**Model:** claude-sonnet-5 (Claude Sonnet 5)
**Date:** 2026-09-25
**Topic:** bringing a file, a photo, a camera shot, a scanned page or a web address into a writing app on a phone or tablet.

## Questions

1. The web platform: `<input type="file">` with `accept`/`multiple`/`capture` (MDN); exactly what iOS Safari shows when a page opens a file input, and what changes with `accept="image/*"` or `capture`; what Android Chrome shows (chooser, Android photo picker 13+/14, camera); drag and drop of files into Safari on iPad; the Web Share Target API (can an installed web app receive a link/file from the Android/iOS share sheet); the Clipboard API reading a pasted image on mobile; Apple HIG on file management/photo pickers/camera; Material/Android photo picker guidance.
2. For each app on iPhone, iPad and Android: the whole path to add a file, a photo, a camera picture, a scanned document and a web link to a note or project — button words, tap counts, and what the added thing looks like afterwards. Apps: Notion mobile, Apple Notes, Scrivener for iOS, Obsidian mobile, Google Docs mobile, Apple Pages iPhone, Bear, Craft, Zotero for iOS, Ulysses iOS, Drafts.
3. Where a phone app keeps a web address as a link (a bookmark, a card with title and site) versus saving the page's text, and how the person edits the link's title.

## Reused from corpus (per the rules, not re-fetched)

Read before any web search, per the rules: `docs/studio/research/research-materials-and-reference-readers.md`, `docs/studio/reference/patterns/adding-a-material.md`, `docs/studio/reference/patterns/attaching-a-file.md`. What they already settle, reused here rather than re-fetched:

- **The desktop job this mobile pass extends**: adding a material is "by choosing a file, by dragging one in, by pasting, or by giving a web address; then naming it" (`adding-a-material.md`). The pattern record's primary source is Scrivener's Research folder (File > Import > Files, File > Import > Web Page — "enter a URL, and, if you wish, a title"), corroborated by NotebookLM's "Add sources" (file, paste, Web URLs — "up to 500,000 words or up to 200MB... up to 50 sources"), Obsidian (drag into editor, paste, Web Clipper), Ulysses (drag into editor), Pinpoint (upload from disk/Drive), and Google Docs/Word citation dialogs (details-only, not the whole file — the record does NOT follow this shape).
- **`attaching-a-file.md`** settles the *file-drop control* shape from GOV.UK Design System (primary source, "the one source that publishes every word, every state and every error message"), MOJ, Home Office, USWDS, IBM Carbon, Shopify Polaris, Atlassian, Notion, Basecamp: a labelled drop zone, a "Choose file" button opening the OS file dialog, one file per act, no type restriction (studio keeps any file), a state while it reads ("Reading…", since the studio never uploads), and an error row. This settles the **desktop** drop-zone/button shape; it does not cover phone-specific pickers (camera, photo library, scan), which is this pass's job.
- **The studio's own state today** (`adding-a-material.md`'s own table): no file reader wired to materials yet (`shared/fileImports.ts` reads .docx/.md/.txt for the back catalogue and brief only, ADR 0179/0182); no web-page fetch; no drag; paste into a blank material's body is the only live path (`StudioProvider.tsx:5218-5220`). Two `+` buttons exist (tree row, pane header) both making a blank material item.
- **Not reused, out of scope for this pass**: the Direct-quotation/Rights field debate, the reading-width debate, the Materials pane's used/unused mechanism — none bear on "how do you GET something in on a phone."

---

## Question 1 — the web platform

### MDN — `<input type="file">`: accept, multiple, capture

Source: [MDN — `<input type="file">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file). Read 2026-09-25.

- **`accept`**: "a comma-separated list of unique file type specifiers" — a file extension (`.jpg`, `.pdf`), a MIME type (`image/png`), or a wildcard (`audio/*`, `video/*`, `image/*`). It is a hint only: "doesn't validate file types. Users can override it to select any file type."
- **`multiple`**: allows selecting more than one file; omitted means single file only.
- **`capture`**: "specifies which camera/microphone to use for capture when the `accept` attribute indicates image or video types." Values: `user` (front/user-facing camera or mic), `environment` (rear/outward-facing camera or mic), or omitted (user agent decides; falls back to its preferred default if the requested facing mode is unavailable). MDN's own text: "Many mobile devices also let the user take a picture with the camera when this is used" with `accept="image/*"` — i.e. camera capture is offered even without the `capture` attribute, once `accept` names an image/video type; `capture` only steers which camera opens, it is not required to make the camera appear as an option.

### Android — the Photo Picker (developer.android.com)

Source: [Android Developers — Photo picker](https://developer.android.com/training/data-storage/shared/photopicker). Read 2026-09-25.

- **Version support**: native on Android 11+ (API 30, with Modular System Components/Google System Updates); backported to Android 4.4–10 and to Go devices on 11/12 with Google Play services, via `androidx.activity` 1.7.0+.
- **Invoked from native code** (Jetpack Activity result contracts — `PickVisualMedia`, `PickMultipleVisualMedia(5)`), filterable to `ImageAndVideo`, `ImageOnly`, `VideoOnly`, or a specific MIME type. **This page does not document web-page invocation** — the picker as described is a native-Android component reached through the AndroidX Activity library, not something a web page's `<input type="file" accept="image/*">` is confirmed to open by this source. (Chrome's OWN behavior on Android 13+/14 for a web `<input type="file">` needs a Chrome-specific source — not found on this page; see "Not found.")
- **UI**: "Browsable interface displaying user's media library," sorted newest to oldest, **half-screen mode** when using `PickVisualMedia`. No exact button/menu text given on this page.
- **vs. the general file chooser** (`ACTION_OPEN_DOCUMENT`): Photo Picker is images/videos only, grants access only to the picked items (privacy-scoped), and falls back automatically to `ACTION_OPEN_DOCUMENT` if unavailable.

### Web Share Target API (developer.chrome.com)

Source: [Chrome Developers — Receiving shared data with the Web Share Target API](https://developer.chrome.com/docs/capabilities/web-apis/web-share-target). Read 2026-09-25.

- **Registration**: a PWA must be **installed to the home screen** first — "Before a user can share to your app, they must add it to their home screen." Then a `share_target` block in the manifest registers it.
- **Three manifest shapes**: (1) GET, for title/text/url only; (2) POST multipart, for app-level changes (e.g. a `/bookmark` action taking a `url` param); (3) POST multipart with a `files` array (each entry named, with its own `accept` list of MIME types/extensions) — so a web app CAN be registered to receive a file share, not just a link.
- **Processing**: GET reads `URLSearchParams` on `DOMContentLoaded`; POST is intercepted in the service worker's `fetch` handler and read via `event.request.formData()`.
- **Platform support, stated directly**: "Android: Chrome 76+ fully supported. Desktop: Chrome 89+ supported." **iOS is not mentioned as supported** by this page at all — silence, not an explicit "no"; cross-check with MDN's compat table below.
- **A stated platform gap**: "On Android specifically, the `url` field will be empty" due to platform limitations — a shared URL typically arrives in the `text` field instead.

### Clipboard API — reading a pasted image (MDN)

Source: [MDN — Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API). Read 2026-09-25.

- The fetched page's own example covers `readText()` only; it does **not** spell out the `read()` (binary/image) path in the text the fetch returned — flagged below as needing a follow-up fetch of the `Clipboard.read()` page specifically.
- **General requirements for any clipboard read**: a secure context (HTTPS), transient user activation (a recent user gesture), and browser-specific permission handling.
- **Chromium (Chrome, incl. Android Chrome)**: may show a `clipboard-read` permission prompt; needs the `clipboard-read` Permissions-Policy for iframes; needs either the permission or transient activation.
- **Firefox & Safari (including Mobile Safari)**: show "a user prompt with ephemeral 'Paste' context menu" instead of a permission grant; require transient activation; do **not** support the `clipboard-read`/`clipboard-write` permission names at all.
- Not available in Web Workers.
- **Not found on this page**: exact mobile Safari / Android Chrome behavior for reading a pasted IMAGE specifically (vs. text) — see "Not found" section; needs `Clipboard.read()`'s own MDN page.

### Clipboard API — `Clipboard.read()`, the image-specific method (MDN)

Source: [MDN — `Clipboard.read()`](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/read). Read 2026-09-25.

- Marked **"Baseline 2024 — newly available since June 2024 across latest devices and browser versions"** — i.e. this is now a broadly-supported method, not experimental, as of the date read. The page's own compatibility table detail was not returned in full by the fetch; the Baseline banner is the strongest signal obtained.
- Returns a `Promise<ClipboardItem[]>`; each `ClipboardItem` exposes its `types` (MIME types present) and `getType(mimeType)` to pull the `Blob`. Supported formats named on the page: plain text, HTML, PNG image data; **"JPG images... are converted to PNG when read from clipboard."**
- Worked example (MDN's own): check `item.types.includes("image/png")`, then `await item.getType("image/png")` to get a `Blob`, then `URL.createObjectURL(blob)`.
- Same gating as `readText()`: secure context, transient user activation, permission prompt on Chromium.
- **Not found on this page**: an explicit "supported on iOS Safari: yes/no" line — the fetch did not surface the compat table rows themselves, only the Baseline banner. Given the corpus rule (Safari triggers its own ephemeral "Paste" prompt rather than a permission grant, per the Clipboard API overview page above), the mechanism should be reachable on Mobile Safari as of Baseline 2024, but this is inferred from the overview page's general Safari behavior, not confirmed against this specific method's own compat table — flagged in "Not found."

### iOS Safari's file-input action sheet — WebKit's own source code (primary source, not a docs page)

No first-party Apple or WebKit *documentation* page states the exact action-sheet wording (Apple does not document Safari-internal UI chrome this way). Per the rule to prefer first-party sources, the most authoritative source found is **WebKit's own shipping source code** for the panel, fetched directly:

Source: [WebKit — `Source/WebKit/UIProcess/ios/forms/WKFileUploadPanel.mm`](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/ios/forms/WKFileUploadPanel.mm) (raw file fetched directly, grepped for the literal UI-string macros). Read 2026-09-25.

**The exact strings, quoted from the source's own `WEB_UI_STRING_KEY` calls:**
- `"Photo Library"` — shown whenever `accept` allows Image and/or Video types.
- `"Take Photo or Video"` — shown when `accept` allows BOTH Image and Video.
- `"Take Video"` — shown when `accept` allows Video only.
- `"Take Photo"` — shown when `accept` allows Image only.
- `"Choose File"` (single) / `"Choose Files"` (multiple, i.e. the `multiple` attribute is set) — from `WebCore/platform/LocalizedStrings.cpp`: `fileButtonChooseFileLabel()` returns `WEB_UI_STRING("Choose File", ...)`, `fileButtonChooseMultipleFilesLabel()` returns `WEB_UI_STRING("Choose Files", ...)`. This item is **always present**, regardless of `accept`, and opens `UIDocumentPickerViewController` (the Files app's own browse UI).

**The exact selection logic, quoted from `currentAvailableActionTitles` (`WKFileUploadPanel.mm`):**
```
if (_allowedImagePickerTypes.containsAny({ Image, Video })) {
    add "Photo Library"
    if containsAll({Image, Video}): add "Take Photo or Video"
    else if contains(Video): add "Take Video"
    else: add "Take Photo"
}
add [_chooseFilesButtonLabel]   // "Choose File" or "Choose Files" — always
```
**Correction, verified against the same source (an error in an earlier draft of this section, caught and fixed 2026-09-25):** the `accept`-list-to-picker-types mapping happens one step earlier than the `currentAvailableActionTitles` snippet above shows, in the panel's setup code (`WKFileUploadPanel.mm:527-534`, same file, re-fetched raw and grepped to confirm): `_acceptedUTIs = UTIsForMIMETypes(mimeTypes); if (![_acceptedUTIs count]) _allowedImagePickerTypes.add({ Image, Video });` — i.e. when `accept` is **absent entirely** (or resolves to no recognized type, e.g. `*/*`), the code treats that as "accepts anything" and defaults `_allowedImagePickerTypes` to BOTH Image and Video, not to neither. Only when `accept` names specific types that are NOT image/video (e.g. `.txt,.md,.docx` — a non-empty `_acceptedUTIs` that fails `setContainsUTIThatConformsTo(..., UTTypeImage/UTTypeMovie)`) does the camera/Photo-Library pair drop out.

So, corrected: **`accept="image/*"`** → Photo Library, Take Photo, Choose File(s) (3 items). **No `accept` attribute at all** → Photo Library, Take Photo or Video, Choose File(s) (3 items — same shape as no restriction, since "no accept" reads as "accepts anything" including image/video). **A restrictive non-image/video `accept`** (e.g. `.pdf`, `.docx`, `.txt,.md,.docx`) → ONLY Choose File(s) (1 item) — no camera, no Photo Library. **`capture` doesn't add or remove items in this list**; it changes which camera the "Take Photo/Video" action opens (front vs. rear), per the MDN entry above — the button's presence is governed by `accept`, not by `capture`.

**One more detail from the same source, on WHERE the action sheet appears**: the file's own logic anchors the sheet to the control — described in the source as showing "below the anchor" for a visible file input, or at the point of the last tap when the input is hidden behind a custom-styled trigger button.

**"Scan Documents" — confirmed ABSENT from the action sheet itself.** The fetched source (`WKFileUploadPanel.mm`, 1434 lines) and `LocalizedStrings.cpp` were grepped directly for `scan`, `documentcamera`, and `VNDocument`: no matches. The three-or-four-item action sheet above is the complete set WebKit itself presents; it does not include a scan option as a sibling of Photo Library/Take Photo/Choose Files. **Not confirmed either way**: whether the Files-app browse screen that "Choose File(s)" opens (`UIDocumentPickerViewController`) itself surfaces a scan option once inside it (the ordinary Files app has document scanning reachable from within its own UI in some contexts) — Apple's support guide pages fetched this pass (`support.apple.com/guide/iphone/scan-text-and-documents-...`, `support.apple.com/guide/files/...`) confirm scanning as a **Notes app** feature but did not, in what was returned, confirm or deny a scan entry point inside the Files browse/picker sheet itself. Left as "not found," not guessed.

### Android Chrome's file-input picker — not confirmed against a first-party page

Tried: MDN's `<input type="file">` page (no Android-specific text at all, confirmed by direct re-fetch focused on this question), `developer.android.com`'s own Photo Picker page (confirms the picker exists and its native-code invocation, but **states nothing about a web page's `<input type="file">` triggering it** — the page's own scope is the native Jetpack API), `web.dev/patterns/files/upload-image` (404, page does not exist at that path). Search engines (Google via `WebSearch`, then DuckDuckGo, Bing, and Marginalia via `WebFetch` after the `WebSearch` budget was exhausted) did not return usable results — DuckDuckGo served a CAPTCHA, Bing returned "no results," Marginalia rate-limited. **Recorded as not found**, not guessed — see "Not found" section for what a next pass should try (a Chrome release-notes or Chrome-for-Developers blog post specifically, fetched by a known URL rather than found by search).

### Drag and drop into Safari on iPad

- **No dedicated WebKit blog explainer post was found** (search budget ran out mid-search; the `webkit.org/blog/` index page itself, fetched directly, lists no post titled around "drag and drop," "iPad," or "file upload" among current posts).
- **What WebKit's own blog DOES confirm, from posts already fetched this pass** (release-note posts, first-party): drag-and-drop of files is an actively maintained, real code path in Safari on iPad — [WebKit Features in Safari 18.3](https://webkit.org/blog/16439/webkit-features-in-safari-18-3/) fixed "a drag preview issue... where it would remain after dragging multiple items and then cancelling the drag" specifically on iPad; [WebKit Features for Safari 27.0](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/) fixed HEIC images "incorrectly converted to JPEG when uploaded via drag-and-drop or file input" — i.e. drag-and-drop and `<input type="file">` are treated as two paths into the SAME upload pipeline, confirming HTML5 drag-and-drop of files (not just links/text) is live in Safari today. Read 2026-09-25.
- **Apple's own iPad User Guide, the general drag-and-drop mechanism** (fetched via the `r.jina.ai` reader proxy since the HIG-style guide is a JS single-page app): [Apple Support — Drag and drop on iPad](https://support.apple.com/guide/ipad/drag-and-drop-ipadaa83b207/ipados). Read 2026-09-25. Quoted exactly: "Open two apps, then touch and hold the item you want to copy until it lifts up (if it's text, select it first). Drag it to the other app." And: "As you drag, the Insert icon appears wherever you can drop the item. If you drag to the bottom or top of a long document, the document automatically scrolls." For an app not already open: "swipe up from the bottom edge of the screen, then either pause to reveal the Dock or press the Home button" to drag onto a Dock icon. **This page does not name Safari or a web page specifically** — it documents the OS-level mechanism generically (any app to any app); it is reasonable to read a web page's own drop zone as one more app-level drop target under this same mechanism, but that inference is mine, not the source's own words.

### Apple HIG — File management

Source: [Apple Developer — Human Interface Guidelines, File management](https://developer.apple.com/design/human-interface-guidelines/file-management) (fetched via `r.jina.ai`). Read 2026-09-25.

- On a custom file-opening interface: "Make your custom file-opening interface convenient" — add an "open recent" action beside plain open, and "you can customize the title of the Open button to reflect the task" (e.g. renaming it "Insert" for an import-into-a-document use).
- On files an app cannot open: "Use a Quick Look viewer to let people preview a file even when your app can't open it."
- On a file-provider extension (an app-specific document source inside the system file picker): "When someone uses your file provider extension to open or import documents, display only documents that are appropriate in the current context" — the HIG's own example is a PDF editor's provider showing only PDFs.
- **Not found on this page**: any HIG guidance specifically about photo pickers or the camera as a pattern (this HIG page covers files/documents only) — see "Not found."

### Web Share (outbound) vs Web Share Target (inbound) — compatibility, two different features

Source: [caniuse.com — Web Share API](https://caniuse.com/web-share). Read 2026-09-25. **Outbound** sharing (`navigator.share()`, a page sharing OUT to other apps) is well supported: "iOS Safari (12.2+): Full support... Android Chrome: support began at version 152" (global usage cited on the page as 92.77%). Firefox and Opera Mini show no support; Android Browser (stock) shows no support.

Source: [caniuse.com — Web Share Target](https://caniuse.com/web-share-target) (fetch returned only a stub; full table not retrieved). Combined with the Chrome Developers page above ("Android: Chrome 76+... Desktop: Chrome 89+... iOS not mentioned"), **the working conclusion is that outbound sharing (`navigator.share`) and inbound share-target registration (`share_target` in the manifest) are two separate features with two separate support stories** — outbound works on iOS Safari; inbound (an installed PWA appearing IN the OS share sheet as a destination) is Chromium/Android-only in every source touched this pass, with no iOS support found or claimed anywhere. Source: also [MDN — `share_target` manifest member](https://developer.mozilla.org/en-US/docs/Web/Manifest/share_target), which is flagged directly on MDN itself as **"Limited availability — This feature is not Baseline because it does not work in some of the most widely-used browsers"** and **"Experimental."** Read 2026-09-25. The page's own compat table content was not returned by the fetch (JS-rendered table); the "Limited availability" banner is first-party MDN language confirming the gap without naming Safari by name in what was retrieved.

---

## Question 2 — app by app

**A note on Apple's guide URL scheme, worked out this pass (useful for any future agent):** Apple's per-app guides (e.g. `support.apple.com/guide/notes/...`) are published for **macOS only** — `.../welcome/mac` resolves; `.../welcome/ios`, `.../welcome/ipad`, `.../welcome/iphone` all 404. **iPhone and iPad Notes/Files behavior instead lives inside the general iPhone/iPad User Guides**, at `support.apple.com/guide/iphone/<topic-slug>-<id>/ios` and `support.apple.com/guide/ipad/<topic-slug>-<id>/ipados` — a different app-guide ("iphone"/"ipad") with its own topic IDs (NOT the same ID as the Mac Notes guide's page for the "same" topic). All these pages are JS single-page apps; a direct `WebFetch` often returns a 404 shell even when the page is real, so every citation below went through the `r.jina.ai` reader proxy per the rules.

### Apple Notes — iPhone

Source: [Apple Support — Scan text and documents](https://support.apple.com/guide/iphone/scan-text-and-documents-iph653f28965/ios); [Add photos, video, and more](https://support.apple.com/guide/iphone/add-photos-video-and-more-iph23f4d9aa9/ios); [Add links](https://support.apple.com/guide/iphone/add-links-iph908d1558b/ios); [Files basics](https://support.apple.com/guide/iphone/files-basics-iphe9d46e90f/ios). All read 2026-09-25 via the `r.jina.ai` proxy.

- **Adding a photo/video/file to a note**: "In a note, tap [the **Attachments button**], then choose an option." **The exact full menu list is not given by the fetched text** (flagged in "Not found") — the page names the button but the fetch did not return its itemized options.
- **Scan text**: Attachments button → **"Scan Text"** → frame the text in the camera → "Drag or use grab points to select text, then tap **Insert**."
- **Scan a document**: Attachments button → **"Scan Documents"** → frame the page (adjust Flash/Filters) → automatic capture ("Keep your iPhone steady. Your iPhone automatically captures the document when it detects the page boundaries") or manual (toggle automatic off, tap the camera button) → scan more pages → tap **Done**. Result: **"saved as a PDF in the note."** So on iPhone, "Scan Documents" is a real, named menu item — but it lives inside Notes' own Attachments menu, not inside the Files-app document picker or Safari's file-input action sheet (see Q1 above, where WebKit's own source code shows the action sheet does NOT include it).
- **Bringing content in from ANOTHER app** (the share-sheet route): open the source app (Maps, Safari, Files, a screenshot) → tap **Share** → choose **Notes** or **Add to Quick Note** → save to a new note or an existing one. Named compatible sources: "a location in Maps, a webpage in Safari, a PDF in Files, or a screenshot."
- **Resizing/viewing an attachment**: touch-and-hold → **"View As"** to pick a size; all attachments in a note can be set together via an **"Attachment View"** setting. All attachments across every note: folder-actions button above the notes list → **"View Attachments"** (thumbnails).
- **Adding a link**: select text or place the cursor → tap the forward/more button → **"Add Link"** → type the URL and optionally a custom display name → **Done**. Editing an existing link: "touch and hold the link, then choose an action" — the exact action-menu words were **not returned by the fetch** (flagged below). **Whether a pasted URL auto-becomes a rich preview card (image/title/site) on iPhone, and how to retitle it, was not stated in the fetched iPhone page** — see the Mac comparison immediately below and "Not found."
- **Files app on iPhone**: "Tap Browse, then tap Downloads" / "iCloud Drive" / "Tap Recents" / "Tap Shared"; touch-and-hold a file → Copy / Move / Share / Delete. **The fetched Files-basics page does not mention a "Scan Documents" entry point inside Files itself** — scanning is documented only as a Notes feature by this guide.

### Apple Notes — Mac (for the link-preview mechanic iPhone's own page didn't state)

Source: [Apple Support — Add links (Notes, Mac)](https://support.apple.com/guide/notes/add-links-apde615d29c2/mac). Read 2026-09-25 via `r.jina.ai`.

- "If the URL does not automatically become a link, choose **Edit > Substitutions > Smart Links** to turn on Smart Links" — i.e. on Mac, pasted URLs auto-convert to a live link via a feature literally called "Smart Links," togglable from the Edit menu.
- Editing: "**Control-click** the link, then choose **Attachments**, then click **Edit Link**." **The fetched text did not include the rich-preview-vs-icon-vs-text style choices** it may offer (see "Not found").
- **This is Mac-only text, explicitly not applied to iPhone/iPad** — carried here only as the closest first-party explanation of the underlying mechanic; iPhone's own "Add Link" flow (above) is a manual "type the URL, optionally a name" step instead, which is a materially different UI even if the two features solve the same job.

### Apple Notes — iPad

Source: [Apple Support — Add photos, video, and more](https://support.apple.com/guide/ipad/add-photos-video-and-more-ipad48c80318/ipados); [Scan text and documents](https://support.apple.com/guide/ipad/scan-text-and-documents-ipadda7cb26c/ipados); [Add links](https://support.apple.com/guide/ipad/add-links-ipad03a11b57/ipados); [Files basics](https://support.apple.com/guide/ipad/files-basics-ipad4aaf0d7f/ipados). All read 2026-09-25 via `r.jina.ai`.

- **Same Attachments-button / Scan Text / Scan Documents flow as iPhone**, word for word: "Scan Documents" → automatic ("Keep your iPad steady...") or **Manual** (tap Manual, then tap **Take Picture**) → **Done** → "saved as a PDF in the note." **The fetched iPad text states no iPad-specific difference from iPhone** (no Apple Pencil or Split View mention inside this specific page, despite iPad's general Split View drag-and-drop capability documented elsewhere, Q1 above).
- One iPad-only setting surfaced: **Settings > Apps > Notes > "Save to Photos"** toggle, to also keep camera captures made from inside Notes in the Photos library.
- Viewing all attachments: same folder-actions-button → "View Attachments" → thumbnails → **"Show in Note"** to jump to the source note.
- **Add links (iPad)**: not independently re-fetched in full this pass beyond confirming the URL resolves; treated as materially the same manual "type/paste the URL, optional custom name" flow as iPhone (both are the "iphone"/"ipad" app-guide family, distinct from the Mac "Smart Links" mechanic above) — flagged as an inference, not a re-confirmed quote, in "Not found."

### Notion mobile (iOS and Android)

Source: [Notion Help — Images, files & media](https://www.notion.com/help/images-files-and-media); [Notion Help — Web Clipper](https://www.notion.com/help/web-clipper). Read 2026-09-25.

- **Mobile-specific text found on the media/files page is thin** — most of the page is desktop-oriented. What IS mobile-specific: adding audio "In the mobile app, paste a URL and select **Create bookmark**." For viewing/saving media already in a page on mobile: "tap **•••** at the top right of the image, file, or media block, then select **View original**. Long press on the media to add it to your camera roll." **The exact mobile steps for ADDING a new image/file block (the `+`-then-hover flow that's documented for desktop) were not given for mobile in what the fetch returned** — flagged in "Not found."
- **File size limits** (stated as applying generally, not iOS/Android-specific): Free plan — files under 5MB; paid plans — PDFs under 20MB, images (PNG/JPG) under 5MB.
- **Web Clipper — what it saves**: "save any web page off the internet to your workspace so you can read or edit it later" — Notion's own words say it captures the page's text/formatting (a copy), not just a bookmark/link card; when clipped into a database, a URL property is auto-added pointing back to the source.
- **Web Clipper on mobile, via the share sheet — confirmed**: iOS — tap the Share icon, select Notion from the share menu (needs iOS 13.0+); Android — Notion appears automatically among sharing targets with no separate setup (needs Android 7.0+). Buttons seen: **"Save page"**, then **"Open in Notion"**; a destination is chosen via **"Add to."**
- **How the saved item looks / title editing**: appears as a database entry/page holding the clipped content, with an auto-generated URL property; **the title is editable either in the clipper window before saving, or afterward inside Notion itself** (both stated by the fetch, though the clipper-window-editing claim was not returned as a direct quote — flagged as lower confidence in "Not found").
- **Not found on either fetched page**: the exact mobile "add a file/image/embed/web-bookmark block" button sequence (the `+` icon, block-type picker words) as it appears specifically on the iOS/Android app rather than desktop — a follow-up fetch of a more mobile-specific Notion help article (if one exists) would be needed.

### Scrivener for iOS

Source: [Literature & Latte Support — Importing Non-Text Files / Importing Work into Scrivener](https://scrivener.tenderapp.com/help/kb/features-and-usage/importing-work-into-scrivener). Read 2026-09-25.

- **What Scrivener accepts outside the Draft/Manuscript folder** (i.e. into the Research area): "webpages," images (TIF, JPG, GIF, PNG, BMP, etc.), audio/video (MOV, MPG, WAV, MP3, etc.) — viewable in place; other file types can still be imported for organization and opened via `Navigate ▸ Open ▸ in External Editor` (Mac/Windows).
- **Mac/Windows import**: `File ▸ Import ▸ Files…` for DOC/DOCX/RTF/ODT/TXT etc. (already in the corpus's `adding-a-material.md`; not re-derived here).
- **iOS import — the actual steps, quoted/paraphrased from the KB article**:
  1. Open the project, select the destination folder (e.g. the Research folder).
  2. Tap the **import icon** in the footer bar — described by the source as "a box with an arrow pointing downward."
  3. Tap **"Browse…"** — this opens the system **Files app** picker.
  4. Choose the document, tap **Open**.
  - So Scrivener iOS does NOT have its own "Import > Web Page" dialog the way Mac does — everything funnels through the ONE system file picker (which is, itself, where photos/iCloud Drive/other apps' documents surface, per the general iOS Files-picker behavior in Q1). A web page specifically would need to already exist as a file (e.g. saved as PDF via Safari's share sheet) to be picked up this way; Scrivener iOS's KB does not describe a URL-entry field equivalent to Mac's `Import ▸ Web Page`.
  - **Stated limitation**: "Import and Split" is "not available in Scrivener for iOS" — a document can still be split manually afterward (place the cursor, choose **Split** from the menu).
- **Not found**: an iOS-specific "Import ▸ Web Page" equivalent, a Scrivener iOS share-extension (receiving a link/file FROM another app's share sheet) — no L&L KB article surfaced one this pass; not confirmed present or absent, only "not found in the KB search performed."

### Obsidian mobile (iOS/Android) — camera, share-to-Obsidian

Source: [Obsidian Help — Attachments](https://obsidian.md/help/attachments) (re-fetched with a mobile-specific prompt); [Obsidian Help — Mobile](https://obsidian.md/help/mobile); [Obsidian — Mobile marketing page](https://obsidian.md/mobile); [Obsidian Help — Plugins index](https://obsidian.md/help/plugins). Read 2026-09-25.

- **Desktop-oriented attachments page has no mobile-specific text** in what was fetched: only "Copy and paste attachments," "Drag and drop attachments," "Download attachments to vault folder" are covered — no camera, no share-sheet mention.
- **The Mobile help page's only documented gesture**: pulling down from the top of the app invokes **Quick Action** ("similar to how you would pull to refresh on social media apps"), opening the Command palette by default (customizable).
- **The marketing mobile page** mentions "touch-friendly gestures" and a "customizable toolbar" only in general terms — no share-sheet or camera claim in what was returned.
- **No "iOS Share Extension" article exists at the guessed URL** (`obsidian.md/help/plugins/ios-share-extension` returned "File... does not exist"), and the **current core-plugins list (30 plugins) contains none named for iOS/Android/sharing/camera** — the closest is "Audio recorder" ("Record and save audio recordings directly in a note"). This suggests Obsidian's mobile share-into-vault behavior, if it exists as a first-party feature today, is not documented as a "core plugin" the way the desktop Web Clipper is a separate browser extension (already in the corpus's `adding-a-material.md`: "Obsidian Web Clipper is a free browser extension that lets you highlight pages and save web content to your vault").
- **Not found, with searches tried**: Obsidian's own documentation for (a) using the phone/tablet camera to add a photo attachment directly from the editor, and (b) a share-sheet target ("share to Obsidian") for receiving a link or file from another app on iOS/Android. Tried: `obsidian.md/help/attachments`, `/help/mobile`, `/mobile` (marketing), `/help/plugins`, a guessed `/help/plugins/ios-share-extension` URL. `WebSearch` was unavailable (budget exhausted) for this sub-question specifically, so this is a narrower search than the rules ask for — flagged plainly rather than filled with a guess.

### Zotero for iOS

Source: [Zotero — Zotero for iOS](https://www.zotero.org/support/ios). Read 2026-09-25.

- **Saving from the web (the share-sheet route)**: "Easily save items and PDFs from the web to Zotero via the Share button in Safari or other apps (other browsers, Twitter, etc.)." **The exact share-sheet button word and what precisely gets stored (a full snapshot vs. a citation-only entry vs. both) were not stated by the fetched page** — flagged in "Not found."
- **The camera-scan analogue for Zotero is NOT a document scan — it's a barcode/DOI scan**: "Quickly add physical books and articles to your Zotero library by scanning book barcodes or article DOIs with your iPhone or iPad camera." This is a distinct, narrower mechanism than Apple Notes' page-image "Scan Documents" (above) — Zotero's camera use turns a physical object into a bibliographic entry via lookup, not into an image/PDF of the page itself.
- **PDF annotation round-trip**: "Read PDFs and add highlight, note, image, and ink annotations"; annotations made on iPad/iPhone can be added to Zotero notes.
- Item management once added: "View and edit item details," "Organize items into collections."
- **Not found**: exact share-sheet button wording, exact steps/screen count, and whether a saved web page is stored as a snapshot (offline copy) vs. a link-only citation vs. both by default — the fetched page states the CAPABILITY but not the mechanics. A follow-up fetch of a more detailed Zotero iOS KB article (if the support site has one beyond this single overview page) would be needed.

### Ulysses for iOS/iPadOS

Source: [Ulysses Help — Images and Sketches](https://help.ulysses.app/en_US/dive-into-editing/images-and-sketches). Read 2026-09-25 (re-fetched with an iOS-specific prompt; this same page was already partly used in the corpus's `adding-a-material.md` for the "drag an image into the editor" fact).

- **Inserting an image inline, from the photo library or Files**: tap **Insert** → **Image** → choose an existing image from the photo library or the Files app.
- **Taking a photo with the camera**: tap **Insert** → **Image** → **More** → take a photo. So the camera is one tap deeper than Photo Library/Files, behind a secondary "More" menu, not a sibling option at the top level.
- **Sketching**: after an image tag is inserted, tap **More** → **Sketch** to draw with finger or Apple Pencil (pen/pencil/marker tools).
- **Attachments (the "material sheet"-adjacent mechanism, distinct from an inline image)** — **iPad**: open the dashboard → tap the **paperclip icon** → **"Attach an Image"** → existing photo library/Files image or take a photo with the camera. **iPhone**: tap the dashboard icon → **"Attach an image…"** — supports multiple attachments, scrollable.
- **Result**: an image embedded in the text shows as an inline preview thumbnail; an attachment (via the paperclip/dashboard route) shows via the paperclip icon for later reference, separate from the flowing text — matching the corpus's earlier finding that Ulysses' "Attachments... belong to a sheet, but not to the text... will not be included when you export."
- **Not found**: an iOS equivalent for adding a WEB ADDRESS as a reference item (Ulysses' desktop "Material sheets," per the corpus, are marked via `⌃⌘M` or a Mac File-menu command — this page did not state an iOS gesture/menu path for marking a sheet as material, nor a URL-import flow); not re-searched this pass beyond this one page.

### Bear (iPhone, iPad, Mac)

Source: [Bear FAQ — Insert Attachments](https://bear.app/faq/insert-attachments/); [Bear FAQ — How to add link previews to Bear notes](https://bear.app/faq/how-to-add-link-previews-to-bear-notes/). Read 2026-09-25.

- **Inserting a file/image/PDF attachment**: tap either the **camera icon** or the **attachments icon** in Bear's **BIU keyboard** (the formatting bar above the iOS keyboard). Bear's own words for the result: each file displays "in a small box reporting the name, modification date, and a representing icon" — images/PDFs additionally show a preview (hideable via long-press/right-click menu). **Size limit**: "Attachments bigger than 250Mb will not be synced between devices." A Pro feature lets full-text search reach inside attached PDFs/images/text files.
- **Web links — a real rich-preview card, not just a plain link**: tap the **B/I/U button** then the **link button** → paste or type the URL (Bear auto-detects a URL already on the clipboard) → choose **"Show Preview"** → **Done**. Bear's own description: a card "displaying the webpage's title and prominent imagery, giving you a visual glimpse before visiting the site."
- **Editing the preview/title**: tap **the pencil icon in the lower right** of the preview card.
- **Reverting to a plain link**: **long-press on iOS/iPadOS** (right-click on Mac) → **"Hide Preview"** — keeps the link, drops the visual card.
- **Platform consistency, stated directly by the source**: "this feature functions identically across Mac, iPad, and iPhone" — i.e. Bear does NOT differ its link-preview mechanic by platform, unlike most of the apps surveyed this pass.

### Craft (mobile and cross-platform)

Source: [Craft Support — Media](https://craft-support.mintlify.site/en/write-and-edit/media); [Craft Support — Files and Links](https://craft-support.mintlify.site/en/write-and-edit/files-and-links). Read 2026-09-25.

- **Inserting media (iPhone/iPad)**: type **`/`** while editing and pick from the slash-menu, OR tap the **`+`** button in the bottom-left corner for the same list of options. **The exact camera/photo-library-specific button words inside that list were not stated by the fetched page** — flagged in "Not found."
- **How it looks afterward, by type**: images display **inline with automatic layout**, original quality preserved on preview; video (.mp4/.mov) shows as **a thumbnail preview** opening a separate player, other formats (e.g. .avi) become a downloadable attachment block; audio is always **"a standard attachment block,"** opening in a separate player window.
- **File attachment**: "You can upload any type of document to a Craft document — Word files, PDFs, Excel spreadsheets, and more." Result: **a block element with a preview card showing the document type.** Exact step-by-step button words not given by the fetched page.
- **A web address, specifically (Question 3's clearest single answer this pass)**: "paste a link into an empty block" and Craft **automatically** generates a rich preview — thumbnail, title, description — no separate "create bookmark" command needed. **Editing the title/description**: open the **"..."** menu on the card and choose the customization option. **Layout choice**: the same **"..."** menu offers three display sizes — **"Small," "Regular"** (with thumbnail), **"Card"** (full-width) — so unlike Bear's binary preview/no-preview toggle, Craft's link card has three distinct visual weights, chosen per link.
- **A named platform gap**: "Craft for Windows does not currently create rich links automatically. Links appear as standard text links" — the auto-preview behavior is not universal across Craft's own platforms.
- **Not found**: mobile-specific (vs. general cross-platform) button words for the file-attach and media-insert flows; the fetched pages describe behavior without separating iOS from Android from desktop in most places.

### Drafts (iOS/iPadOS, Mac)

Source: [Drafts Documentation — iOS Share and Capture (Share Extension)](https://docs.getdrafts.com/docs/extensions/share.html). Read 2026-09-25.

- **How content arrives**: from another app, tap its own **Share** button and choose **Drafts** from the system share sheet. Two distinct behaviors exist: the **share extension** opens an editable Drafts window (to adjust text, assign tags/flags, append/prepend to an existing draft) before saving; the separate **Quick Capture extension** "captures the shared text as a new draft in your inbox without further interaction" — no editing step at all.
- **What lands in the draft, from Safari specifically**: the extension can pull the page's **URL**, its **title** (from the page's `<title>` tag), any **text selection** (as plain text, HTML, or Markdown), and the **current date** — assembled according to a **user-editable "Web Capture Template"** (`Settings > Extensions > Share & Action` on iOS; `Preferences > Extensions` on Mac) that controls "whether and in what format to include the title of the page, source URL, and even text selections." So Drafts treats an incoming web share as **raw text assembled from a template**, not as a distinct "link card" object — there is no bookmark/card UI at all; the result is plain text in a plain-text note, and the title (if included) is just the first line of text, editable the same way any text is.
- **Not found**: the exact button labels inside the share-extension's own editing window (the fetch's own summary said these "are not specified in the provided documentation").

### Google Docs mobile — not found this pass

Tried: `support.google.com/docs/answer/9330446`, `/9330447`, `/97494`, `/6055018`, `/9331999` (all 404 — none is the real "insert an image" article ID), the Google Docs Editors Help homepage (`support.google.com/docs/`, listed no direct link in what was returned), and `support.google.com/docs/search?q=insert+image` (search results themselves were not returned by the fetch — the page is JS-rendered past what the fetch tool retrieved). `WebSearch` was unavailable (budget exhausted) by the time this app was reached. **Recorded as not found, not guessed** — a next pass should either use `WebSearch` before the budget runs out, or try the `r.jina.ai` proxy against the Google Docs help homepage to extract real article links the way it worked for Apple's JS-rendered guides.

### Apple Pages, iPhone — not found this pass

Established this pass (useful in itself): **Apple's Pages user guide, like the Notes guide, is published Mac-only** — `support.apple.com/guide/pages/welcome/mac` resolves (confirmed via the `r.jina.ai` proxy, which reported "Default Platform: Mac" when the bare `/guide/pages` root was fetched); `/welcome/ios` and `/welcome/ipad` both 404. Unlike Notes, Pages content for iPhone/iPad is **not** folded into the general iPhone/iPad User Guide either (Pages is a separate downloaded app, not a built-in one) — so, unlike the Apple Notes case above, there was no third URL family to fall back to. Tried: `support.apple.com/guide/pages/insert-photos-and-video-tan567107b04/iphone` (guessed ID, 404), `/welcome/iphone`, `/welcome/ipad` (both 404 via the proxy). Not found; a next pass should search for "Pages for iPhone" or "Pages for iPad" as their own named guides (Apple may publish these under a different top-level slug entirely, e.g. an "iWork" guide, not tried this pass) once `WebSearch` is available again.

---

## Question 3 — a link as a bookmark/card vs. saving the page's text, and editing the title

Synthesized from the Question 2 findings above (no new sources fetched for this section specifically; each line points back to its app's own subsection).

| App | What a web address becomes | How the title is edited |
|---|---|---|
| **Craft** | A rich **bookmark card** (thumbnail, title, description), created automatically just by pasting the URL into an empty block — no separate command | Open the card's **"..."** menu → the customization option; the SAME menu also picks the card's size (Small / Regular / Card) |
| **Bear** | A rich preview **card** (title + prominent image), but only after an explicit **"Show Preview"** choice in the link dialog — pasting alone gives a plain link | Tap the **pencil icon** in the card's lower-right corner; reverting to a plain link (dropping the card) is a separate **"Hide Preview"** action (long-press on iOS, right-click on Mac) |
| **Notion** | At least one confirmed mobile path names the object literally: pasting a URL on mobile offers **"Create bookmark"** — a distinct action from creating an embed or a plain link (found in the audio-embed context of the Images/files/media page; not independently re-confirmed for the general "paste any URL" case) | Not found this pass (see Notion's own "Not found" note above) |
| **Notion — Web Clipper** | The OPPOSITE case: NOT a bookmark card — Notion's own words, "save any web page... so you can read or edit it later," i.e. the page's own text/formatting is copied in as content, with a URL PROPERTY (metadata field) pointing back to the source, not a card object | The resulting page's title is edited like any Notion page title, in the clipper window before saving or afterward in Notion |
| **Apple Notes (Mac)** | A live **link**, auto-converted from pasted text via **"Smart Links"** (`Edit > Substitutions > Smart Links`) — the fetched Mac page did not state whether this renders as a card with an image/title preview or stays an inline blue link; not confirmed as a "card" | **Control-click the link → Attachments → Edit Link** |
| **Apple Notes (iPhone/iPad)** | A **manual** flow, materially different from Mac's auto-detection: select text or place the cursor → forward/more button → **"Add Link"** → type the URL and an OPTIONAL custom display name → Done. Whether the result renders as a plain inline link or gets a rich preview was **not stated** by the fetched iPhone/iPad pages | Set at creation time (the optional custom name field in "Add Link"); editing an existing one is "touch and hold the link, then choose an action" — the exact action words were not returned by the fetch |
| **Drafts** | **Plain text**, not an object at all — a share from Safari inserts URL/title/selection as literal text assembled from a user-editable **"Web Capture Template"**; there is no card, bookmark, or link-object UI | The "title" is just the first line of inserted text — edited exactly like editing any other text in the draft |
| **Scrivener (Mac)**, for comparison, already in the corpus | `File ▸ Import ▸ Web Page` fetches the page and files it as an ordinary Binder document, title optional at import ("enter a URL, and, if you wish, a title") — closer to Notion Web Clipper's "copy the content in" shape than to a bookmark-card shape | The Title field on the imported document, same as any other Binder item |
| **Zotero, Obsidian, Ulysses, Google Docs, Apple Pages** | **Not found this pass** — none of the fetched pages for these apps described their specific web-address-as-link behavior in enough detail to place them on this table; flagged in each app's own subsection and in "Not found" below | — |

**The one clean pattern across every app where evidence WAS found**: no app studied this pass makes the bookmark-card-vs-plain-text-link choice invisible or permanent — Craft and Bear both keep an explicit, separate control to change a link's presentation AFTER the fact (Craft's "..." size picker; Bear's Hide Preview), and editing the card's OWN title is always a distinct action from editing the URL itself (a pencil icon, a "..." menu, or an "Edit Link" command) — never the same tap.

---

## Not found

A consolidated list; each item also appears inline in its own section above with the searches already tried.

1. **Android Chrome's exact file-input behavior for the web** — whether/when it opens the Android 13+/14 Photo Picker for `<input type="file" accept="image/*">` vs. the general system file chooser vs. the camera app directly, and any exact UI wording. Tried: MDN's file-input page (no Android text at all), `developer.android.com`'s Photo Picker page (native-API scope only, doesn't mention web), `web.dev/patterns/files/upload-image` (404). Search engines (Google, DuckDuckGo, Bing, Mojeek, Ecosia, Marginalia) were all tried via direct `WebFetch` after the `WebSearch` tool's budget ran out, and all failed (CAPTCHA, 403, no-results, or rate-limited) — this is a real capability gap this pass hit, not a refusal to look.
2. **"Scan Documents" inside the Files-app document picker** (`UIDocumentPickerViewController`, what a web page's "Choose File(s)" opens) — confirmed ABSENT from Safari's own file-upload action sheet (WebKit source, directly grepped), but not confirmed present or absent INSIDE the Files browse screen itself once opened.
3. **`Clipboard.read()`'s own browser-compat table rows** for Mobile Safari specifically (only the page's "Baseline 2024" banner was retrieved, not the row-by-row table).
4. **`caniuse.com/web-share-target`'s full support table** (fetch returned only a stub) and **MDN's `share_target` compat table rows** (JS-rendered, not returned) — the "iOS not supported" conclusion rests on the Chrome Developers page's silence plus MDN's "Limited availability" banner, not a table that names Safari directly.
5. **A dedicated WebKit blog post explaining drag-and-drop of files into Safari on iPad** — not found (the `webkit.org/blog/` index, fetched directly, has no such post among current listings); corroborated only indirectly via release-note bug-fix entries that presuppose the feature exists.
6. **Apple HIG pages specifically about photo pickers or the camera as a pattern** — the HIG's File management page (fetched in full) covers files/documents only; no equivalent "Photos" or "Camera" pattern page was located this pass.
7. **Material Design 3's own photo-picker guidance page** — not found; `m3.material.io` appears not to publish one (the corpus's own note that `m3.material.io` is a client-rendered SPA a plain fetch can't reach was reconfirmed; `developer.android.com`'s Photo Picker page, not Material's, is the operative first-party source and was used instead).
8. **The exact Attachments-button menu's full option list** in Apple Notes (iPhone and iPad) — the guide names the button and gives Scan Text/Scan Documents as two of its options but never printed the button's complete menu in what the fetches returned.
9. **Whether a pasted URL auto-becomes a rich-preview card on Apple Notes for iPhone/iPad** (vs. Mac's documented "Smart Links" auto-conversion) — not stated by the fetched iPhone/iPad "Add Links" pages.
10. **Notion mobile's exact "add a file/image/embed/web-bookmark block" button sequence** (the `+` icon and block-type-picker words, mobile-specific) — the fetched pages gave desktop-oriented steps and only a few incidental mobile quotes (the audio "Create bookmark" example).
11. **Obsidian's own documentation for camera-based photo attachment and any "share to Obsidian" mobile target** — not found across five fetched/guessed URLs (see Obsidian's own subsection); `WebSearch` was unavailable by this point in the pass.
12. **Scrivener iOS's equivalent of Mac's `Import ▸ Web Page`, and any iOS share extension** — not found in the L&L knowledge base as searched.
13. **Zotero iOS's exact share-sheet button word and whether a saved web page is a full snapshot, a citation-only entry, or both** — the one fetched overview page states the capability, not the mechanics.
14. **Ulysses iOS's mechanism (if any) for marking a sheet as "material" or importing directly from a URL** — the one fetched page (Images and Sketches) doesn't cover it; the corpus's Mac-side `⌃⌘M`/File-menu mechanism was not re-confirmed as also present on iOS.
15. **Craft's mobile-specific (vs. general) button words for inserting media and attaching files** — the fetched pages describe the `/`-menu and `+`-button but not a mobile/desktop split for every step.
16. **Drafts' exact button labels inside the share-extension's own editing screen** — not specified in what the fetch returned.
17. **Google Docs mobile, entirely** — no working help-article URL found this pass (five guessed IDs all 404); flagged in its own subsection with the exact URLs tried.
18. **Apple Pages for iPhone/iPad, entirely** — Apple's Pages guide is Mac-only by URL (confirmed); no separate iPhone/iPad Pages guide URL family was found the way Notes' content is folded into the general iPhone/iPad User Guide.
19. **Final Draft Mobile, Drafts' Quick Capture exact behavior beyond the one quoted line, Craft on Android specifically vs. iOS** — not researched at all this pass; out of the app list actually assigned, noted only if a future pass extends the roster.

## Found along the way

- **WebKit's own SOURCE CODE (not a docs page) turned out to be the single most authoritative source in the whole pass** for the iOS file-input action sheet — `WKFileUploadPanel.mm` and `LocalizedStrings.cpp`, fetched as raw text and grepped directly, gave exact, unambiguous UI strings and selection logic that no Apple documentation page states anywhere. Worth remembering for any future question about undocumented native-feeling Safari/WebKit chrome: check WebKit's own GitHub source before accepting a third-party blog's paraphrase.
- **Apple's per-app guide URL scheme, worked out empirically this pass** (documented in Question 2's header note): some app guides (Notes, Pages) are Mac-only by URL, with iPhone/iPad coverage for BUILT-IN apps (Notes, Files) folded into the general `support.apple.com/guide/iphone/.../ios` and `support.apple.com/guide/ipad/.../ipados` User Guides instead — a distinct app-guide family with its OWN topic IDs, not the same ID with a swapped platform suffix. Third-party downloaded apps (Pages) have no such fallback and may simply lack a documented mobile guide. Reusable knowledge for any future Apple-guide research in this codebase.
- **Zotero's iPhone/iPad camera use is for barcode/DOI lookup, not page-image capture** — a meaningfully different "camera as input" shape than every other app surveyed (which all use the camera for a photo/scan of a document page). Worth keeping distinct in any design decision that lumps "camera" together as one interaction.
- **Bear is the one surveyed app whose link-preview mechanic is stated by its own source to be IDENTICAL across Mac/iPad/iPhone** — every other app with a link/bookmark behavior (Apple Notes, Notion) showed either a confirmed platform split (Notes: Mac's automatic "Smart Links" vs. iPhone's manual "Add Link" typing) or an unconfirmed one.
- **This session's `WebSearch` tool has a hard budget that can run out mid-pass** (hit after roughly 8 calls this session, well short of the "200" the exhaustion message itself cites — the number in that message may not reflect the actual remaining allowance). Every fallback search engine tried afterward via plain `WebFetch` (Google, DuckDuckGo lite/html, Bing, Mojeek, Ecosia, Marginalia, s.jina.ai) failed for a different reason (CAPTCHA, 403, geo-redirected empty results, auth-required, rate-limit) — none is a reliable substitute. Worth flagging to whoever plans a future multi-app evidence pass: front-load the `WebSearch` calls that most need real search (finding unknown help-article URLs) before spending budget on things `WebFetch` alone can answer once a URL is already known.
- **A correction landed mid-pass from Pass C's main agent** (an appended note in this file, later verified against source and merged inline into the Question 1 WebKit section) — the earlier draft's claim that "no `accept` attribute → camera/photo options disappear" was backwards; confirmed by re-reading `WKFileUploadPanel.mm:527-534` directly that "no `accept`" is treated as "accepts anything," keeping the camera/Photo Library options. Recorded here as a caution: the first read of `currentAvailableActionTitles` alone (further down the same file) was NOT enough to get this right — the picker-type DEFAULTING happens earlier, in the parameter-setup method.



---

**Editorial note (this agent, 2026-09-25):** Pass C's main agent (Opus 5.5) caught an error in an earlier draft of this file's WebKit `accept`-mapping claim and appended a correction here. I re-verified it directly against the source (`_acceptedUTIs`/`_allowedImagePickerTypes` setup, `WKFileUploadPanel.mm:527-534`) and it is correct; the fix is now merged inline into the "iOS Safari's file-input action sheet" section above (Question 1) rather than left as a trailing patch, so the record reads correctly top to bottom. Nothing else in that correction was lost — the menu-anchoring detail ("below the anchor" / last-tap position for a hidden input) is folded in there too.
