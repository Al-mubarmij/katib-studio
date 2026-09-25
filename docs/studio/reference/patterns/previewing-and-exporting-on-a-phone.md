# Previewing and exporting on a phone

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent) for the Hand off page (`apps/studio/src/pages/editor/publish/PublishView.tsx`), each deliverable's own download buttons (`deliverables/DeliverablesView.tsx:275-281`), the Preview lens (`PreviewLens.tsx`) and the one download helper (`shared/download.ts`), on a compact size class or a coarse pointer. The desk is unchanged (ADR 0110, AC-0.1). The share sheet itself is Pass A's record (`reference/patterns/the-share-sheet.md`, expected); this record is what the studio puts before it. Journey: `../journeys/handing-off-on-a-phone.md`. Draft for the main session._

- **Pattern:** Getting finished work off a phone: seeing what will go, choosing what goes, making the file, and sending it to a person, an app or the Files app through the system's share sheet, or saving it to the phone's downloads.
- **Sources:** all read on 2026-09-25. **Apple Pages is the primary product**: Apple's writing app, the same path on iPhone and iPad, with its export options screens and their action at the top right. Google Docs is the cross-check for the two ways out (a plain download and a copy sent), Ulysses and iA Writer for the preview, and the platforms (Apple's HIG, Android, MDN, Chromium's source) for what a web page may do. **Where they differ:** Pages reaches export from More and from Share ("Export and Send"); Docs from More ▸ "Share & export"; Word from File ▸ Export; iA Writer goes straight to the share sheet. The record follows Pages and Docs: the document's More menu, a screen of choices, the action at its top trailing edge, then the share sheet. Ulysses' export screen is the preview; iA Writer says its Preview "determines what Export and Print will look like"; the record takes iA Writer's (the studio already has a Preview lens).
  - Apple, Pages User Guide for iPhone, "Export to Word, PDF, or another file format": https://support.apple.com/guide/pages-iphone/export-to-word-pdf-or-another-file-format-tance1161f26/ios ("tap the More button", "tap Export, then tap a format", "Tap one of the options for sending, saving, or posting"); for iPad the same with "the Actions Menu button"; "Send a document": https://support.apple.com/guide/pages-iphone/send-a-document-tan78c0ddfdb/ios ("tap [the Share button] in the toolbar", "Send Copy", "Export and Send", PDF's "tap Export in the top-right corner of Layout Options", Word's "Tap Continue in the top-right corner of Export Details"). Pass A's copies: Pass A's capture `pages-iphone-export.txt` (not filed), `pages-iphone-send.txt`.
  - Google Docs Editors Help, Android and iPhone & iPad tabs: https://support.google.com/docs/answer/6055139 (More, "Share & export", "Save as Word", "Send a copy", "OK") and https://support.google.com/docs/answer/49114 (More, "Download"; "The file will download onto your phone and you'll see a notification message").
  - Microsoft Support, "Save or convert to PDF", Office for iOS tab: https://support.microsoft.com/en-us/office/save-or-convert-to-pdf-or-xps-in-word-for-mac-or-windows-d85416c5-7d77-4fd6-a216-6f4bf7c7c110 ("tap the File button at the top left, choose Export and then PDF").
  - Ulysses Help, "Export": https://help.ulysses.app/en_US/export-publishing/export ("Tap the circled ellipsis in the editor and select Export"; "tap the specified format at the top"; "tap the controls icon next to the Export button to select the export style and paper format"; "send your writings to friends or coworkers, open them in other apps, save them to Files or print them").
  - iA Writer Support, "Export, Share, Print": https://ia.net/writer/support/preview/export-share-print?platform=iphone ("tap the iOS sharing button"; "Preview determines what Export and Print will look like").
  - Apple HIG, "Activity views": https://developer.apple.com/design/human-interface-guidelines/activity-views ("can appear as a sheet or a popover, depending on the device and orientation"); "Toolbars", Pass A's `hig-toolbars.txt` ("Only specify one primary action, and put it on the trailing side of the toolbar").
  - Android Developers, "Send simple data to other apps": https://developer.android.com/training/sharing/send ("Don't display your app's own list of share targets or create your own Sharesheet variations").
  - MDN, "Navigator: share() method" and "canShare()": https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share, https://developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare (`files`, "An array of File objects"; "requires transient activation, and hence must be triggered off a UI event like a button click"; `NotAllowedError`, `TypeError`, `AbortError`; `canShare()` false when "Files are specified but the implementation does not support file sharing"). WebKit, "New WebKit Features in Safari 15": https://webkit.org/blog/11989/new-webkit-features-in-safari-15/ ("enable sharing files from a web page to an app").
  - Chromium, `third_party/blink/renderer/modules/webshare/FILE_TYPES.md`: https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/modules/webshare/FILE_TYPES.md (permitted: `.pdf`, `.txt`, `.html`, `.csv` and media; not `.docx`, `.md`, `.zip`, `.srt`).
  - Apple, "Find your downloaded files on iPhone": https://support.apple.com/guide/iphone/find-your-downloaded-files-on-iphone-iphc9cd7266c/ios (Files ▸ Browse ▸ Downloads, or iCloud Drive; Safari's Downloads button); Google Chrome Help, Android tab: https://support.google.com/chrome/answer/95759 ("The file will be saved in your default download location"); MDN browser-compat-data for `<a download>`: iOS Safari from 13.
  - MDN browser-compat-data, `Element.requestFullscreen()`: iOS Safari "Only available on iPad, not on iPhone".
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (the More button) | In the document's toolbar; opens the document's menu (Pages: "the More button" on iPhone, "the Actions Menu button" on iPad; Docs "More"; Ulysses "the circled ellipsis"). |
| 2 | menu item | Export | Opens the formats (Pages; Word "File > Export"; Ulysses). |
| 3 | menu item | Share & export | Docs' row for the same, holding rows 8 and 9. |
| 4 | text | [a format] | One row per format: PDF, Word, EPUB, Plain Text, Rich Text Format (Pages); "HTML, ePub, PDF, DOCX, or Plain Text" (Ulysses). |
| 5 | heading | Layout Options · Export Details | A format's own screen of choices before the file is made (Pages, PDF and Word). Ulysses: its export screen, with the format "at the top" and "the export style and paper format". |
| 6 | button | Export · Continue | The screen's one action, "in the top-right corner" (Pages); Ulysses' Export button at the top. |
| 7 | other control | — | The system share sheet, "a sheet or a popover, depending on the device and orientation" (HIG): AirDrop, Messages, Mail, Save to Files, print (Pages; Ulysses). |
| 8 | menu item | Send a copy | Sends a copy through the share sheet (Docs: "Send a copy", then the format, then "OK"; Pages: "Send Copy"). |
| 9 | menu item | Download | Saves the file to the phone: "The file will download onto your phone and you'll see a notification message" (Docs). On iPhone it lands in Files, Downloads (Apple); on Android "in your default download location" (Chrome Help). |
| 10 | other control | — | The preview: iA Writer's Preview, which "determines what Export and Print will look like"; Ulysses' export screen. |

States: a web page may open the share sheet only from a press ("transient activation"), and only for files the browser accepts (`canShare()`); on Chromium a `.docx`, `.md`, `.zip` or `.srt` cannot be sent this way and is downloaded instead. A phone web page has no save dialog (`showSaveFilePicker` exists on no mobile browser). Where a download lands from a home-screen web app on iOS: not found.

Not in the record, because no source has it: a preflight list of findings before an export on a phone (the desk's "Before you hand off" is InDesign's Preflight, a desk precedent, and stays); a paper-size choice for PDF on a phone apart from Ulysses' and iA Writer's own settings.

## Steps

1. The person taps More, then Export. The formats list opens.
2. They tap a format. Its options screen opens, with Export (or Continue) at the top right.
3. They tap Export. The share sheet opens.
4. They tap a destination (a person, an app, Save to Files). The file goes; the document shows again.

Docs' second way: More, Download. The file downloads and a notification says so.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 2 | "Hand off…" in the project's title menu on a phone (Pass A's `a-document-menu-in-the-title.md`, row 6), the desk's File menu words; today the project bar's trailing button (`ProjectBar.tsx:246-260`); the Hand off page is pushed with Back | The studio's word for making the folder for the next person, chosen by the owner over "Publish"; it is a place (`aria-current="page"`), not a menu row | ADR 0021; the owner's word (`PublishView.tsx:54`) |
| 4, 5 | the Hand off page's sections, in the desk's order and words: "Before you hand off", "What's ready", "Which documents", "What goes in", "Never in the folder", with the "Package for" presets | The studio hands off a folder of a type's deliverables, chosen by a recipe, not one file in one format | ADR 0021; ADR 0088; ADR 0195 |
| 6 | Make the folder, on the top bar's trailing edge on a phone; the desk's pinned bar stays at regular width | Pages' "Export in the top-right corner", HIG Toolbars; the first-hand walk measured the pinned bar at 20% of a 375 by 812 screen | ADR 0110; the first-hand walk |
| 6 | the folder's facts ("[n] document · [n] files · about [size]") as the last line of "What goes in" on a phone | The ticks that change them are there; the bar's line wraps at 375px | the first-hand walk |
| 7, 8 | Send a copy, on a phone and a tablet (coarse pointer), opening the share sheet when `canShare` accepts the file; greyed with its reason when it does not ("This browser can't send a .zip. Find it in Files, in Downloads.") | "Share" is the studio's word for people (ADR 0236); Pages and Docs use "Send Copy"/"Send a copy" for the file; greyed with a reason, never hidden | ADR 0039; ADR 0047; ADR 0236 |
| 6, 7 | Make the folder opens the share sheet in the same press where `canShare` accepts the `.zip`; otherwise it downloads, as today | Chromium never accepts a `.zip`; Safari's list was not found, so the build asks `canShare`, never the browser's name | open point: whether a large folder outlasts the press's activation (a real-device check) |
| 9 | Download CSV · Download a readable page · Download the untimed draft, as on the desk | Docs keeps a plain Download on the phone; the desk's words stay | the desk's buttons (`DeliverablesView.tsx`) |
| 9 | the outcome line, as today: "Your browser has it — [n] files, [size]. Where it lands is your browser's own download setting." | Honest where the studio cannot know the place (a home-screen web app on iOS: not found) | `shared/download.ts:40-45` |
| 10 | the Preview lens, full screen on a phone: the page covers the chrome on iPhone, the Fullscreen API on iPad and Android | iA Writer's Preview; MDN: no Fullscreen API on iPhone, so today's "Full screen" does nothing there (`PreviewLens.tsx:344-351`) | ADR 0110 |
| "What's ready" rows | each row opens its deliverable's page | On a phone the tree's Deliverables row is below the Navigator's cut (first-hand walk); Material's list-detail opens a row's detail. Asked for on the desk too | open point for the main session |
| Arabic | the recipe's folder names stay ASCII; the project's title keeps its direction (`<Bidi>`); an Arabic interface would put Back on the right and Make the folder on the left | the Help page; CHARTER principle 7 | the owner's D11 |
