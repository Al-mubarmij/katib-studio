# The studio's instruments on a phone: the audit of today's shell

_Pass C of the mobile grounding (brief: `scratchpad/mobile-grounding-brief-2026-09-25.md`). Written 2026-09-25 and 2026-09-26 by Opus 5.5, a subagent. Read only on the repository. Every element of today's shell in Pass C's part, at the compact size class (`(max-width: 37.5rem)`, `shared/useCompactShell.ts:16`) or a coarse pointer, marked against the records in `patterns/` and the journeys in `journeys/`._

**How to read it.** **Kept**: the element stays on a phone as it is. **Changed**: it stays, in the form the record names. **Gone**: a phone does not show it; its job moves where the record says. Every change is behind the compact or medium size class or a coarse pointer; the desk is unchanged (ADR 0110, AC-0.1). Where a change is asked for on the desk too, the row says "desk too", and that is an open point, not a ruling.

**Sources of the facts.** The code as read on 2026-09-25 and re-read on 2026-09-26, and the main session's walk, `reference/first-hand-phone-walk-2026-09-25.md` (a local build at 375 by 812, Android Chrome user agent, touch, dark theme; cited below as "the walk"). **Line numbers move.** Other sessions landed C-4 (`3ea9ac0b`, `4c9b4f10`) between the two readings and moved `EditorPage.tsx` by about 200 lines; the numbers below are as read on 2026-09-26, with each symbol named so it can be found again. The materials pane is being rebuilt by MB-1 as this is written; its rows describe the code before MB-1.

## 1. The way to the instruments

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 1.1 | The bottom bar: Write, Navigator, Inspector, Shelf | `MobileTabBar.tsx:31-36`; `EditorPage.tsx:6069` | gone | Pass A's `reference/patterns/the-tab-bar.md` | Pass A's navigation stack. For Pass C: no instrument is a tab's place (M3: "Navigation bars shouldn't be used for accessing single tasks") |
| 1.2 | No area for Deliverables or the hand-off | `MobileTabBar.tsx:31-36`; the walk | changed | `patterns/previewing-and-exporting-on-a-phone.md` | ADR 0110 §2 asks for Deliverables in the bar; the evidence puts the hand-off in the project's title menu ("Hand off…", Pass A's `a-document-menu-in-the-title.md` row 6) and each deliverable on the project's list and on "What's ready" |
| 1.3 | "Write" stays lit while the Hand off page shows | `EditorPage.tsx:1578` (`if (isCompact && projectView !== null) setMobileArea('stage')`); the walk | gone | Pass A's navigation stack | the Hand off page is pushed with Back; nothing is lit |
| 1.4 | The Navigator's tree cut at "Packaging": Deliverables, Materials, Names and terms, Keywords below it in a 406px box | `NavigatorDock.tsx`; the walk | changed | Pass A's navigation stack | the project's list edge to edge; every instrument's row in reach |
| 1.5 | Three bars (149px) and the recovery banner (129px) above an instrument | `editor.css:470-522`; the walk | changed | Pass A's records | one top bar with Back and the title; the banner is Pass A's |
| 1.6 | The Menu sheet's rows for the instruments (File ▸ Hand off, View ▸ Lenses, File ▸ Version history, View ▸ Materials beside) with desktop shortcuts | `MobileMenu.tsx:109-113`; `AppShell.tsx:911` | changed | Pass A's `the-overflow-menu.md` | the project's title menu and the document's More, split by what each acts on; no shortcuts |

## 2. The hand-off and the deliverables

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 2.1 | "Hand off", the project bar's trailing button, `aria-current="page"` when open | `ProjectBar.tsx:246-260` | changed | `patterns/previewing-and-exporting-on-a-phone.md` Differences 1, 2 | "Hand off…" in the project's title menu on a phone; the button stays on the desk and a tablet at regular width |
| 2.2 | "Hand off", the page title, and the project's name | `PublishView.tsx:743-747` | changed | Pass A's navigation stack | the pushed screen's title in the top bar; the project's name is the Back label |
| 2.3 | The Help link | `PublishView.tsx:751-753` | kept | the desk | — |
| 2.4 | "Delivery language", a native `<select>` | `PublishView.tsx:762-778` | kept | the desk | the platform's own picker |
| 2.5 | The unsaved-edits note | `PublishView.tsx:798-805` | kept | the desk | — |
| 2.6 | "Before you hand off" and its findings in sentences | `PublishView.tsx:812-838` | kept | the desk (InDesign's Preflight; ADR 0088) | a grouped list's first group |
| 2.7 | "What's ready": each output, "Ready" or "Nothing written yet" | `PublishView.tsx:847-870` | changed | `patterns/previewing-and-exporting-on-a-phone.md` ("What's ready" rows) | each row opens its deliverable's page (Material list-detail); desk too, open point |
| 2.8 | "Which documents" | `PublishView.tsx:876-915` | kept | the desk | — |
| 2.9 | "What goes in", the "Package for" presets, the tick-list, "Never in the folder" | `PublishView.tsx:919-1036` | kept | the desk | the presets wrap; the folder's facts join as the last line |
| 2.10 | The pinned bar: the folder's facts and "Make the folder", 20% of the screen | `PublishView.tsx:1045-1071`; `publish.css:180-188`; the walk | changed | `patterns/previewing-and-exporting-on-a-phone.md` Differences 6 | "Make the folder" at the top bar's trailing edge; the facts inside "What goes in"; the bar stays at regular width |
| 2.11 | "Make the folder" downloads a `.zip` (`downloadBytes`) | `PublishView.tsx:1061-1068`; `shared/download.ts:79-83`; the walk | changed | same record; Pass A's `the-share-sheet.md` | the share sheet in the same press where `canShare({files})` takes the `.zip`; otherwise the download, as today. On Android Chrome always the download (Chromium does not permit `.zip`) |
| 2.12 | The outcome line: "Your browser has it — N files, [size]. Where it lands is your browser's own download setting." | `PublishView.tsx:1073-1092`; `shared/download.ts:40-45` | kept | same record | kept word for word; "Send a copy" added beside it on a coarse pointer, greyed with its reason where the browser cannot send the file |
| 2.13 | The refusal: "Nothing was written. The folder is made in one piece or not at all:" | `PublishView.tsx:1093-1104` | kept | the desk | — |
| 2.14 | Each deliverable's "Download CSV", "Download a readable page", "Download the untimed draft" | `DeliverablesView.tsx:275-281, 455-456, 695-696, 1299, 1471` | kept | same record, Differences 9 | "Send a copy" beside each on a coarse pointer (`.csv`, `.html`, `.txt` are Chromium's permitted types) |
| 2.15 | Nothing calls the Web Share API | no `navigator.share` in `apps/studio/src` | changed | same record | the share sheet, asked with `canShare` first, from a press |
| 2.16 | The deliverables page's sticky head, released under 56rem | `deliverables.css:30-48` | kept | the desk | — |
| 2.17 | The Preview lens's "Full screen" (the Fullscreen API) | `PreviewLens.tsx:325-351, 611-619` | changed | same record, Differences 10 | on iPhone, where the API does not exist and the button does nothing, the lens draws over the chrome; iPad and Android keep the API |

## 3. The teleprompter

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 3.1 | The lens inside the stage, under the shell's bars | `TeleprompterLens.tsx`; `editor.css:470-522` | changed | `patterns/the-prompter-on-a-phone-and-a-tablet.md` | the whole screen, over the chrome |
| 3.2 | Play/Pause | `TeleprompterLens.tsx:816-835` | kept | same record, Differences 3 | a tap on the text also plays and pauses |
| 3.3 | Restart | `TeleprompterLens.tsx:844-846` | kept | same record | — |
| 3.4 | Decrease type size, Increase type size | `TeleprompterLens.tsx:854-875` | kept | same record, Differences 8 | 44px on a coarse pointer |
| 3.5 | Previous section, Next section | `TeleprompterLens.tsx:877-910` | kept | same record | — |
| 3.6 | Settings, a popover (`position: absolute`) | `TeleprompterLens.tsx:920-932`; `teleprompter.css:447-466` | changed | same record, "settings" | a sheet at the medium detent on a phone (HIG: "Avoid displaying popovers in compact views") |
| 3.7 | The settings' rows: Cue line, Focus current line, Countdown before play, Mirror, Speed, Line spacing, Column width, Reading theme, Text alignment, Diacritics | `TeleprompterLens.tsx:935-1040` | kept | same record, Differences 9-13 | the same rows, words and order, in the sheet |
| 3.8 | Mirror, a horizontal flip only | `TeleprompterLens.tsx:963` | changed | same record, Differences 14 | a vertical flip beside it; desk too, open point |
| 3.9 | The controls revealed only on `mousemove` while playing | `TeleprompterLens.tsx:675-690` | changed | same record, Differences 5 | a tap reveals them |
| 3.10 | Only a wheel pauses the scroll; a finger drag is folded into it | `TeleprompterLens.tsx:1113-1116`; `teleprompterView.ts:263-273` | changed | same record, Differences 4 | a drag pauses; desk too, open point |
| 3.11 | The keys: Space, Escape, Home, Up/Down, Page Up/Page Down, [ and ] | `TeleprompterLens.tsx:702-753` | kept | same record, Differences 16 | a Bluetooth remote or keyboard reaches them |
| 3.12 | No wake lock | no `wakeLock` in `apps/studio/src` | changed | same record, "wake lock" | the Screen Wake Lock while the lens is open, taken again on `visibilitychange` |
| 3.13 | No way out drawn on a phone but the lens switch | `TeleprompterLens.tsx` | changed | same record, Differences 15 | Done, top trailing |
| 3.14 | Each line's own direction (`dir={line.dir ?? 'auto'}`) | `TeleprompterLens.tsx:1141` | kept | same record, "Arabic" | — |

## 4. Materials

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 4.1 | "One area at a time": a material shows in place of the writing | `EditorPage.tsx` `mobileArea`; the desk's record, row 8 | changed | `patterns/reading-a-second-document-beside-the-writing.md` | a nonmodal sheet at the medium detent below the writing |
| 4.2 | Under 52rem the pane stacks under the writing at `max-block-size: 60%`, with the resizer hidden | `materials.css:732-764` | changed | same record, Differences "1, Medium" | at 600 to 839dp the same sheet, docked, with a grabber; at 840dp and up the desk's pane |
| 4.3 | The pane's header "Materials", the filter, the `+`, the close chevron | `MaterialReader.tsx:1540-1576` (before MB-1) | changed | ADR 0244 point 3; same record rows 3-5 | the material's title and menu, close, Open in full (MB-1 rebuilds it for every size) |
| 4.4 | The accordion of every material with its text boxes | `MaterialReader.tsx:1466-1669` (before MB-1) | changed | ADR 0244 point 3 | one material, read as a page (MB-1) |
| 4.5 | Adding: "+" makes a blank material for a paste | `ProjectTree.tsx:479-490`; `MaterialReader.tsx:298-448` | changed | `patterns/choosing-a-file-on-a-phone.md`; ADR 0244 point 2 | "+" opens From a file… · From a web address… · Paste text; From a file… carries no accepted-types list |
| 4.6 | No file, no photo, no camera, no web address, no drop | — | changed | same records | the phone's own chooser ("Photo Library", "Take Photo or Video", "Choose File"); a drop on iPad |

## 5. The brief

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 5.1 | A paragraph of help under every field | `BriefView.tsx:162` (`w-note br-field__help`) | gone | the desk's `the-brief-page.md` row 4; ADR 0244 point 8 | the trade's word on the label's help, once |
| 5.2 | Each property as a field with its label | `BriefView.tsx:155-200` | changed | `journeys/the-brief-on-a-phone.md` | a grouped list, label over value, full width |
| 5.3 | A choice as a list of radio buttons, the empty answer first | `BriefView.tsx:279-330` | changed | same journey | a pop-up button on the value, its answers a menu, the chosen one checked, the empty answer first (HIG Pull-down buttons) |
| 5.4 | The raw file control, text types only | `BriefView.tsx:358-371` ("Fill this brief from a file", "Fill the fields it names") | changed | `patterns/choosing-a-file-on-a-phone.md`; ADR 0244 point 8 | "Choose file" with no accepted-types list; each file a row with its acts |
| 5.5 | The fill writes straight into the fields and prints its leftovers | `BriefView.tsx:373-395` | changed | ADR 0244 point 8 | the review in place and "Update" at the top trailing edge while it is open |

## 6. Reviewing a shared project

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 6.1 | The phone wall, which uses up an invite link | `app/SmallScreenGate.tsx`; ADR 0150; `journeys/invited-by-email.md` | changed | Pass A's record on the wall | the link opens the project with its role |
| 6.2 | Greyed acts whose reason is a tooltip | `shared/Tooltip.tsx`; `features/sharing/roleLimits.ts` | changed | `journeys/reviewing-a-shared-project-on-a-phone.md` | the reason on a press |
| 6.3 | The Comments tab of the Properties dock (C-4) | `PropertiesPanel.tsx:56-60` | — | Pass B's records | Pass B's |

## 7. The Campaign's surfaces

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 7.1 | The Ad card lens, the card at 37.5rem and 22.5rem | `AdCardLens.tsx`; `adCards.css:31, 52, 55` | kept | `journeys/a-campaigns-surfaces-on-a-phone.md` | — |
| 7.2 | The web page's and landing page's Skim and Preview | `formats.ts:1298-1590`; `SkimView.tsx`; `PreviewLens.tsx` | kept | same journey | Preview full screen (2.17) |
| 7.3 | The email sequence's two columns, the gap in 11rem beside the reason | `sequence/sequence.css:86-93` | changed | same journey; `patterns/a-table-or-grid-on-a-phone.md` | the gap stacked over the reason at compact width |
| 7.4 | The strings sheet as the Skim list | `formats.ts:1664-1669`; `SkimView.tsx` | kept | same journey | rows wrap to two or three lines |

## 8. The video's production surfaces

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 8.1 | The shot list, a 44rem table of inputs in a sideways scroller | `DeliverablesView.tsx:472-600`; `deliverables.css:190-201` | changed | `patterns/a-table-or-grid-on-a-phone.md` | a list under each section's heading, a row opening the shot's record with Previous shot and Next shot; the table stays at regular width; desk too for the record, open point |
| 8.2 | The pronunciation list, five fields per term, every term open | `DeliverablesView.tsx:1300-1390`; `deliverables.css:318-329` | changed | same record | a list of terms, each opening its five fields with Previous term and Next term |
| 8.3 | Translations, source above target under 40rem | `deliverables.css:864-876` | kept | same record ("comparing") | — |
| 8.4 | Shorts, the list then the frame under 56rem | `deliverables.css:339-347` | kept | `journeys/a-videos-production-surfaces-on-a-phone.md` | — |
| 8.5 | Packaging, the fields then the preview under 56rem | `packaging/packaging.css:41-55, 297-313` | kept | same journey | — |
| 8.6 | Packaging's home-feed frame, three tiles across | `packaging/packaging.css:512-521` | kept | same journey | a phone frame is an open point (YouTube's phone feed not read) |
| 8.7 | The Takes card in the full-screen Inspector | `InspectorTab.tsx:699-700`; `EditorPage.tsx` (the Inspector area); the walk | changed | same journey; Pass A's `a-sheet-and-its-heights.md` | the Inspector as a nonmodal sheet at the medium detent over the section; the stepper at 44px |
| 8.8 | The Sources card in the same place | `InspectorTab.tsx:422-423` | changed | same | the same sheet |
| 8.9 | The Inspector's desk header ("Properties", the collapse chevron) and the cards' uppercase eyebrows | `PropertiesPanel.tsx:189-202`; the walk | changed | Pass A's `a-sheet-and-its-heights.md` | the sheet's own title and grabber |
| 8.10 | Names and terms, a list whose rows wrap | `terms/terms.css:63-84` | kept | the record | — |
| 8.11 | The Shelf's Findings full screen, the Role and Condition filters side by side, a collapse chevron, a 28px strip | `FindingsPanel.tsx:449-470`; the walk | changed | Pass A's `a-sheet-and-its-heights.md` | a sheet; the two filters stacked or behind one filter control (Pass A rules the sheet) |
| 8.12 | The running order (ADR 0239 I-1) and the production board (I-2) | not built | — | `patterns/a-table-or-grid-on-a-phone.md` | proposed forms recorded for their builds |

## 9. Version history and the Cuts tray

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 9.1 | File ▸ Version history opens the Properties dock on it and leaves the phone where it was | `EditorPage.tsx:2821-2825` (`openVersions`) | changed | `patterns/version-history-on-a-phone.md` | a pushed list; a dead end today |
| 9.2 | Picking a version draws it in the stage while the phone shows the Inspector area | `EditorPage.tsx:3215-3220` (`pickVersion`), `:1578` | changed | same record | the version pushed as its own screen; a dead end today |
| 9.3 | The list's rows, names, colours, restore | `VersionHistoryPanel.tsx` | kept | the desk's `version-history-in-a-document.md` | the same rows and words |
| 9.4 | The Cuts panel folded under the tree in the Navigator | `NavigatorDock.tsx:255-267` | changed | `patterns/the-cuts-tray-on-a-phone.md` | a group on the project's list or a pushed list (open point with Pass A) |
| 9.5 | "Search cuts" | `CutsTab.tsx:95-96` | kept | same record | — |
| 9.6 | A section's "Restore" | `CutsTab.tsx:126-129` | kept | same record | — |
| 9.7 | A take's "Put back" | `CutsTab.tsx:154-157` | changed | the desk's `the-cuts-tray.md` row 4 | "Restore" (the desk's ruling) |
| 9.8 | After a restore the phone stays on the Navigator | `EditorPage.tsx:5448` (`onRestoreCut={restoreCut}`) | changed | same record | the page, with the section in view and pulsed |

## 10. Shared across the instruments

| # | Element | Where | Mark | Against | What it becomes |
|---|---|---|---|---|---|
| 10.1 | The 44px touch token under `(pointer: coarse)` | `app/mobile.css:21-35` | kept | Pass A's navigation stack (44 pt) | applied to every instrument's controls |
| 10.2 | The downloads helper, a Blob URL on an `<a download>` | `shared/download.ts:54-83` | kept | `patterns/previewing-and-exporting-on-a-phone.md` | kept as the fallback; iOS Safari from 13 |
| 10.3 | Two file inputs with text-only accepted types | `BriefView.tsx:365`; `BackCatalogueImport.tsx:78` | changed / kept | `patterns/choosing-a-file-on-a-phone.md` | the brief's loses its list; the back catalogue keeps its list |
