# Own journeys — every journey a writer takes in a project of their own, end to end, against published precedents

Pass of 2026-09-25. Model: Fable 5.1 (claude-fable-5-1), subagent, read-only on the repository. Brief: `scratchpad/own-journeys-brief-2026-09-25.md`.

Counting method is the journeys pass's own (`docs/studio/reference/research-2026-09-25-journeys.md`): "A step is one thing the person does (press, type, read a screen)." A typed field counts as one step and one typed field. A native OS dialog (file picker, save sheet) counts as one step. Every precedent step is quoted from a published help page with its URL and the date read; the studio's step from code with file:line. `not found` marks what no source gave. **invented** marks an element with no precedent in any studio tool read. **gap** marks a dead end: a file you can add and never remove, a state with no way back, a control that does nothing visible.

Out of this pass: the brief and its files (parallel pass `scratchpad/brief-journey-brief-2026-09-25.md`, writing to `scratchpad/brief-journey/`); materials and research (its own pass, `scratchpad/materials-journey-brief-2026-09-25.md`, on the owner's word of 2026-09-25); the nine sharing journeys the journeys pass walked.

## Part 1 — The inventory, from the code

Every journey below is read from `apps/studio/src/app/commands.ts` (every menu row), `apps/studio/src/app/AppShell.tsx`, the pages under `apps/studio/src/pages/`, `apps/studio/src/features/session/StudioProvider.tsx` (every act and its notice), and `packages/packs/src/` (what each type declares). "Surfaces" names the `LEGACY` rows of `apps/studio/src/app/precedents.test.ts` the journey passes through, plus the surfaces the census does not name.

| # | Journey | Entry | Surfaces |
|---|---|---|---|
| J1 | First launch: a fresh browser to writing | katibstudio.com → Open Studio → `LibraryPage` empty → New project → a type → `EditorPage` on the landing document | LibraryPage, EditorPage, NavigatorDock, PropertiesPanel, FormattingToolbar; ProjectBar, ProjectTree, Shelf, MenuBar (not in LEGACY, covered by EditorPage) |
| J2 | Coming back: open a project you have | Library card "Open [title]" → the project's first document | LibraryPage; ProjectRow |
| J3 | Starting a project, each type | New project ▸ YouTube video / Campaign; Help ▸ Open the tutorial project | LibraryPage, EditorPage, SequenceView (Campaign), BriefView |
| J4 | Importing older writing (.txt, .md, .docx) | Library "Import older writing…" → inline panel → project, format, files → Import files → results | LibraryPage (`BackCatalogueImport`) |
| J5 | Adding a project copy (.ktb) | Library "Add a Project Copy (.ktb)…" → OS picker → notice | LibraryPage |
| J6 | Keeping a copy: Download a copy, Back up now, the backup folder | card ⋯ ▸ Download a copy (.ktb)… / File ▸ Download a copy / File ▸ Back up now / Preferences ▸ Backups | LibraryPage, PreferencesWindow |
| J7 | The brief | Navigator ▸ Brief | BriefView — **walked by the parallel pass** `scratchpad/brief-journey/`; not walked here |
| J8 | Materials and research | Navigator ▸ Materials ▸ Add material → `MaterialReader` (beside or as the page); title, body, sources; link a passage; keywords; used and unused; remove; the pane's layout, resizing and scrolling | NavigatorDock, MaterialReader, CoverageView, InspectorTab (Sources) — **walked by its own pass** `scratchpad/materials-journey-brief-2026-09-25.md`, started on the owner's word of 2026-09-25; not walked here |
| J9 | Writing the script: sections | type; Insert ▸ Add section / Split / Join / Remove; drag in the tree; Cuts | EditorPage, NavigatorDock, ProjectNodeView, CutsTab, FormattingToolbar, AtMenu |
| J10 | Takes | Insert ▸ Add take → Inspector ▸ Takes (Previous/Next, Use this take, Remove) → Cuts | InspectorTab, PropertiesPanel, CutsTab |
| J11 | Held Beats (setup and payoff) | Insert ▸ Add Held Beat; Markers ▸ Mark as a setup / payoff → Inspector ▸ Held beats; Shelf lanes | InspectorTab, RhythmTab, FindingsPanel |
| J12 | Shorts | Markers ▸ Mark as a Short → Navigator "Shorts to cut" → Shorts lens (`ReelsLens`) → Make this a Short document → Deliverables ▸ Shorts export | ReelsLens, NavigatorDock, DeliverablesView |
| J13 | Markers on a passage | Insert ▸ Add comment / on-screen text / quote card / to shot list / Keep as-is / pronunciation guide / breath mark → Deliverables, Inspector | InspectorTab, ScreenNotesView, DeliverablesView, ClipsTab (unmounted) |
| J14 | Find and replace | Edit ▸ Find and replace (⌘F) → bar | EditorPage (`FindReplaceBar`, not in LEGACY) |
| J15 | Focus and the read lenses | View ▸ Focus / Skim / Coverage / Side by side; status-bar rail | SkimView, CoverageView, SideBySideLens, AdCardLens, EditorPage |
| J16 | Packaging | Navigator ▸ [document] ▸ Packaging → fields, options, live preview | PackagingView |
| J17 | Deliverables | Navigator ▸ [document] ▸ Deliverables → overview → a node → its table and downloads | DeliverablesView, HandoffView, ScreenNotesView, TermsView (pronunciation) |
| J18 | Previewing | View ▸ Preview → play/pause, seek, captions, layers, full screen | PreviewLens |
| J19 | The teleprompter | View ▸ Teleprompter → play (countdown), restart, type size, jump section, settings | TeleprompterLens |
| J20 | Hand-off | ProjectBar "Hand off" / File ▸ Hand off… → `PublishView` → language, What's ready, Package for, items → Hand off → the folder downloads | PublishView |
| J21 | Every other download | File ▸ Export ▸ [preset] (PDF, Word…); Deliverables' Download CSV / a readable page / the untimed draft | DeliverablesView, EditorPage |
| J22 | The library: rename, duplicate, delete, Trash, restore | card F2/Rename…, ⋯ Delete… → inline confirm → Trash card → `TrashPage` → Restore / delete forever / Empty; File ▸ Delete "[doc]" → Undo notice; Show deleted documents | LibraryPage, TrashPage; ProjectRow, TrashCard, DeletedDocumentsWindow (FROM_PATTERN) |
| J23 | Versions | File ▸ Save (⌘S); Name this draft…; Properties ▸ Version history → Name / Restore; `VersionLens` "Return to manuscript" | VersionHistoryPanel, VersionLens, PropertiesPanel |
| J24 | Cuts | Navigator ▸ Cuts → search, Put back / Restore; refusals | CutsTab, NavigatorDock |
| J25 | Preferences | File ▸ Preferences… (⌘,) → General, Editor, Appearance, Shortcuts, Backups | PreferencesWindow |
| J26 | Help, the tutorial and About | Help ▸ Studio help → `HelpWindow`; Help ▸ Open the tutorial project; Help ▸ About | HelpWindow, AboutWindow |
| J27 | The keyboard | Help ▸ Command palette (⌘K); the menu bar's keys; every `displayShortcut`; Preferences ▸ Shortcuts | CommandPalette, MenuBar (not in LEGACY) |
| J28 | The phone | app on a compact viewport: the wall (`SmallScreenGate`, flag) or the compact shell (`MobileMenu`, `MobileTabBar`) | SmallScreenGate, MobileMenu, MobileTabBar (none in LEGACY) |
| J29 | Adding and deriving documents | File ▸ Add document ▸ [Format]; Add document from [Script] ▸; Use this one in the hand-off / Set aside / Bring back; Navigator ▸ Sequence | SequenceView, NavigatorDock, ProjectNodeView |
| J30 | Names and terms, Keywords | Edit ▸ Add to names and terms → `TermsView`; the masthead's keyword picker → `KeywordBoardView` | TermsView, KeywordBoardView |
| J31 | Craft and Ideate | Properties ▸ Craft; Shelf ▸ Findings / Rhythm; Ideate | CraftTab, IdeatePanel, FindingsPanel, RhythmTab |
| J32 | Leaving and coming back inside a project | Back control; File ▸ Close; unsaved-work guard; crash-backup restore | EditorPage; ProjectBar |

### The `LEGACY` map (40 rows → journeys)

| LEGACY row | Journeys | Note |
|---|---|---|
| ShareWindow | none of this pass | sharing (S-12..S-16), walked by the journeys pass |
| LibraryPage | J1, J2, J3, J4, J5, J6, J22 | |
| TrashPage | J22 | |
| VersionHistoryPanel | J23 | S-14 planned |
| VersionLens | J23 | S-14 planned |
| CommentReplies | J13 (own comments) | S-15; mostly sharing |
| MentionField | J13 | S-15; mostly sharing |
| EditorPage | J1, J9, J14, J15, J32 | |
| DeliverablesView | J12, J13, J17, J21 | |
| TermsView | J30, J17 (pronunciation reads it) | |
| KeywordBoardView | J30 | |
| MaterialReader | J8 | the materials pass |
| PreviewLens | J18 | |
| TeleprompterLens | J19 | |
| PackagingView | J16 | |
| PublishView | J20 | |
| RhythmTab | J31, J11 | |
| ClipsTab | **none** | mounted by no surface (studio-lens pass U-3); a finding |
| CoverageView | J15 (J8: the materials pass) | |
| CraftTab | J31 | |
| CutsTab | J9, J10, J24 | |
| FindingsPanel | J31, J11 | |
| IdeatePanel | J31 | |
| InspectorTab | J10, J11, J13, J8 | |
| NavigatorDock | J1, J8, J9, J12, J24, J29 | |
| ProjectNodeView | J29 (a view the type does not declare) | |
| PropertiesPanel | J1, J10, J23, J31 | |
| ReelsLens | J12 | |
| SideBySideLens | J15 (Campaign) | |
| AdCardLens | J15 (Campaign) | |
| SkimView | J15 | |
| BriefView | J7 | parallel pass |
| SequenceView | J29 (Campaign) | |
| HandoffView | J17 (the "Editor handoff" node) | |
| ScreenNotesView | J13, J17 | |
| HelpWindow | J26 | |
| PreferencesWindow | J25, J6 | |
| AboutWindow | J26 | |
| FormattingToolbar | J9, J13 | |
| AtMenu | J9 | |

Surfaces in a journey and in neither `FROM_PATTERN` nor `LEGACY`: `ProjectRow`, `TrashCard` (covered by the page citations, census comment), `ProjectBar`, `ProjectTree`, `Shelf`, `MenuBar`, `CommandPalette`, `FindReplaceBar`, `BackCatalogueImport`, `SmallScreenGate`, `MobileMenu`, `MobileTabBar`, `ManuscriptMasthead`, `PromiseStrip`, `TimelineLanes`. The census counts them under `EditorPage` / `LibraryPage` by suffix, so they carry no row of their own; each is named in its journey below.

## Part 2 — The walks

(Each walk is appended as it is finished. Order follows the inventory; the brief's ranking is Part 3.)

### J1 — First launch: a fresh browser to writing

**The precedents' paths.**
- Scrivener (Literature & Latte, "Project and Document Templates", https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates, read 2026-09-25): "When you first open Scrivener, or when you use the 'New Project...' command from the File menu, you will be met with the following Project Templates window", offering templates "such as Novel, Documentary Script, Poem, or even Recipe Collection". The steps after the window (choose a template, press Choose…, name the project and pick where it is saved, Create): not found on that page.
- Final Cut Pro (Apple, "Create a new project", https://support.apple.com/guide/final-cut-pro/create-a-new-project-verdb79783e/mac, corpus read 2026-08-20): first launch is "click Create Library, enter a name, then click Save"; a project is made inside an event ("select the event in which you want to create the project", the "In Event" pop-up). "The first time you open Final Cut Pro, it creates a library file in the Movies folder" (https://support.apple.com/guide/final-cut-pro/what-are-libraries-verfdd5c590e/mac, corpus 2026-08-20).
- DaVinci Resolve (CalArts, "DaVinci Resolve Project Manager", https://2pop.calarts.edu/technicalsupport/davinci-project-manager/, read 2026-09-25; the manual's mirror page cited by the corpus returned 404 on 2026-09-25): "The Project Manager opens automatically each time you launch DaVinci Resolve."; an "Untitled Project" tile is there by default; "click New Project on the bottom-right"; "Double-click a project thumbnail to open it, or select a project and press Open."; back to it "by clicking the Home icon in the lower-right corner of the interface or by selecting File > Project Manager".
- Final Draft (kb.finaldraft.com refused every fetch with 403 on 2026-09-25; wording via the search index of https://kb.finaldraft.com/hc/en-us/articles/27495373454740-What-is-a-template-and-how-do-I-use-one-to-make-a-new-document, treat as reported): "choose File > New from Template and the New Document dialogue appears. Select the desired document type from the list of template categories."; the categories "My Templates", "Structure", "Scripts", "TV", "Graphic Novels", "Text". What Final Draft shows at launch (a blank screenplay): not read.
- Descript ("Create a new project", https://help.descript.com/hc/en-us/articles/16054525968909-Create-a-new-project, read 2026-09-25): "New project in the top-right corner", then "choose the type of project to create"; "New projects save to your personal private workspace by default."; inside a project, "File > New > Project."
- The name at first save (the macOS document convention): Pages, "Save and name a document" (https://support.apple.com/guide/pages/save-and-name-a-document-tan95caaa4ff/mac, corpus 2026-08-20); AppKit's `applicationShouldOpenUntitledFile` (corpus 2026-08-20): an untitled document at launch, the name asked when it is first saved.
- The empty screen's three jobs, NN/g (https://www.nngroup.com/articles/empty-state-interface-design/, corpus 2026-08-20): orient, explain, prompt one action. The chooser's four offers across nine tools (corpus 2026-08-20): "create new · open existing · recents · templates or learning material".

**The studio's path.**
1. katibstudio.com, read (`apps/web/src/pages/en/index.astro:208`).
2. Press "Open Studio" (`apps/web/src/i18n/ui.ts:28,73`) → app.katibstudio.com; `AppShell` boots on the library.
3. Read the library: "Katib Studio" (`LibraryPage.tsx:532`); "Add a Project Copy (.ktb)…" (:555), "Import older writing (.txt, .md, .docx)…" (:562), "New project" (:576); "Projects" (:665); "No projects yet — make your first one above." (:689). No Trash card on a true first run (:748), no search until there is writing (:614), no menu bar on this page (ADR 0138), no Help control (grep "Help" in `LibraryPage.tsx`: only the head comment naming the ⌘K palette as the route).
4. Press "New project" → a `ContextMenu` labelled "New project" (:568-576, :597; `hasTypeChoice` :472) with the offered types' labels "YouTube video", "Campaign" (`packages/packs/src/projectTypes.ts`; the types' `blurb`s are declared and not shown — the menu rows carry labels only).
5. Choose "YouTube video" → `createProjectOfType` (`StudioProvider.tsx:3581`): the project is titled after the type (:3541 falls back to 'Untitled project' only for a type with no seeds); the Script is created last and opens; the editor shows "Documents ▸ Script" with the Script's seeded sections (`formats.ts:56`, the video template; the corpus's seeded-sections entry: "start blank, templates opt-in" is the cross-tool standard); the project bar reads "YouTube video" and drops the type qualifier while it equals the name (`ProjectBar.tsx:227`).
6. Type.
7. ⌘S → the project bar opens the name field (`ProjectBar.tsx:79-98`, `askForName` on the first save of a type-named project; aria-label "Project name", :215).
8. Type the project's name. 9. Return.

**Counts.** To the editor: studio 5 steps, 0 typed (the journeys pass's own count). To a saved, named project: 9 steps, 2 typed. Precedents to an open project: Scrivener 5 (launch, chooser, template, Choose…, name and place, Create — the last three not quoted), 1 typed; Final Cut 3 to a library (Create Library, name, Save), 1 typed, then a project; Resolve 3-4 (launch, New Project, name, Create), 1 typed; Descript 2-3 (New project, type), 0-1 typed.

**The difference.** (i) The name: Scrivener, Final Cut and Resolve ask it at creation; the studio names the project after its type and asks at the first Save — Pages' and AppKit's untitled-document convention, a real precedent, not one of the project-first studio tools'. Not invented. (ii) The chooser: the studio's is two label-only rows; Scrivener's window and Final Draft's dialogue carry categories and a description per template; the studio's blurbs exist as data and are hidden. (iii) The learning door: every chooser surveyed carries one (the corpus's fourth offer; Scrivener's tutorial and Logic's demo projects sit in the chooser, Premiere's Home carries tutorials), the studio's tutorial is Help ▸ Open the tutorial project (`commands.ts:2776`) and Help is reachable from the library only by ⌘K — invisible on a first visit. (iv) The seeded sections: recorded by the corpus already (the standard starts blank); not re-argued here.

**The path the studio should take.** Keep the five steps. Give the empty library the fourth offer: a "Help" corner control (Figma's "?" — corpus G10(e), read 2026-08-27) carrying "Studio help" and "Open the tutorial project", so a first visit can reach the tutorial in 2 presses instead of ⌘K and typing. Show each type's blurb under its label in the New project menu only if the shared `ContextMenu` gains a description row (Scrivener's and Final Draft's choosers describe; the studio's menu component has no slot — an open point, not a rule).

**Counts after.** To the editor 5 (unchanged). To the tutorial from the empty library: 2 (was 3, and only for a writer who knows ⌘K).

**Invented.** None on the path. **Gaps.** G1: no visible way to Help or the tutorial from the library (the state a first-time writer is in).

### J2 — Coming back: open a project you have

**The precedents' paths.** Resolve: "Double-click a project thumbnail to open it, or select a project and press Open." (CalArts, read 2026-09-25) — launch, double-click: 2 steps. Figma: the desktop app "opens into the file browser" and a file opens on a click (Figma Learn, corpus 2026-08-20): 2. Descript's Drive "is where you find and open your projects" (https://help.descript.com/hc/en-us/articles/10163815138061-Drive-view, read 2026-09-25): 2. Where the project reopens (the last document, the last place): not found in any page read.

**The studio's path.** 1. Open app.katibstudio.com → the library with text-only cards: title, type label, "N documents", the last-worked time (`ProjectRow.tsx:315-322`; the corpus G10 verdict, cards without an image slot). 2. Press the card's heading "Open [title]" (:268-270; the whole card is the target, Inclusive Components) → `openProject` (`StudioProvider.tsx:3675`) opens the first document in the project's order. 2 steps, 0 typed.

**The difference.** None in count or form. The studio opens the project's FIRST document, not the one the writer left; no precedent page read states its rule, so this is an open point, not a difference. A project with no documents does not open: the notice "That project has no documents yet. Add one to start writing." (:3679).

**Gaps.** G2: a project emptied by deleting its last document (`deleteDocument`, :3113-3175: "only a project with nothing left in it sends you out") can never be opened again — the notice tells the writer to "Add one", and the only routes that add a document (File ▸ Add document ▸, `commands.ts`) need the project open. The one way back is Import older writing into it (J4). This is the corpus's own rule broken (sub-surfaces entry, 2026-08-20: "an imperative greyed reason must be checked against the predicate it accompanies"): a state with no way back. Resolve's "Untitled Project" tile opens empty; Final Cut opens an empty library. The path to take: open the empty project onto the editor with its type's landing document created (what `createProjectOfType` does at birth), or open it onto an empty Documents branch whose row "No documents yet — File > Add document starts one." (`SequenceView.tsx`'s own sentence, already shipped for the Sequence) actually leads somewhere.

### J3 — Starting a project of each type

**The precedents.** Scrivener's template chooser (J1); Final Draft's New Document dialogue and its categories (J1); Descript "choose the type of project to create" (J1); Logic's Project Chooser with "Demo Projects in the sidebar" (Apple, https://support.apple.com/en-al/guide/logicpro/lgcpce0f09d9/10.7/mac/11.0, corpus 2026-08-20).

**The studio's path.** "YouTube video": J1 steps 4-5, lands on "Script"; the tree carries Brief, Documents, Materials, Names and terms, Keywords, and under the Script its Packaging and Deliverables (`projectTypes.ts`, `rootNodes`/`documentNodes`). "Campaign": the same two presses, lands on "Message"; the tree adds Sequence and no Packaging (`projectTypes.ts`, the campaign's declared absences). The tutorial: Help ▸ Open the tutorial project (`commands.ts:2776`, `openTutorial → createProjectOfType(TUTORIAL_PROJECT_TYPE.id)`, `AppShell.tsx`) → a whole seeded project is made among the writer's own, its acts performed at birth (`StudioProvider.tsx:3618-3660`), and the Script opens: 2 steps from inside a project; from the library, ⌘K, type "tutorial", Enter: 3.

**The difference.** Type choice: 2 presses everywhere (Scrivener, Final Draft, Descript, the studio). The tutorial as a real project in the library: Scrivener's Interactive Tutorial is saved as a project too (not quoted this pass; not found). No difference of substance beyond J1's learning door.

### J4 — Importing older writing (.txt, .md, .docx)

**The precedents' paths.**
- Scrivener (Literature & Latte, "Importing Work into Scrivener", https://scrivener.tenderapp.com/help/kb/features-and-usage/importing-work-into-scrivener, read 2026-09-25): inside the open project, "use the File ▸ Import ▸ Files... menu command to import the document"; the formats "Rich Text Format (RTF), Rich Text Format Directory (RTFD), Microsoft Word Document (DOC & DOCX), OpenDocument Text (ODT), Plain Text (TXT), Final Draft Format (FDX), Fountain Plain Text Screenplay (.fountain), Outline Processor Markup Language (OPML)"; "You can import any non-text file into Scrivener, so long as it is not imported into the Draft/Manuscript folder". A confirmation, and where the caret lands: not found on that page. Steps: File ▸ Import ▸ Files…, pick, Open: 3.
- Final Draft (finaldraft.com, "Tech Tip: Importing from Another Word Processor to Final Draft 11", https://www.finaldraft.com/blog/tech-tip-importing-from-another-word-processor-to-final-draft-11, read 2026-09-25): "go to File > Open; navigate this dialogue box to look on the Desktop (on Windows, change the Files of Type to Text Documents); and double-click on your script file"; "Final Draft will then prompt you to open the file as either a Script or Text; choose script"; "Final Draft will import the text and render it as a feature screenplay". Steps: File > Open, double-click the file, answer Script or Text: 3, and the script is open.
- Google Docs (the corpus's docx-import entry, 2026-09-04): a foreign .docx is reinterpreted, not reported — pageless "you can't have headers or footers", footnotes "will all appear together at the end of your document" (https://support.google.com/docs/answer/86629).

**The studio's path** (from inside a project, where a writer is).
1. File → 2. "Import older writing (.txt, .md, .docx)…" is greyed: "Go back to the Library first." (`commands.ts:1120-1124`, `NEEDS_LIBRARY_VIEW` :404) → 3. press the project bar's "Library" → 4. press "Import older writing (.txt, .md, .docx)…" (`LibraryPage.tsx:562`) → the panel `BackCatalogueImport` ("Import older writing", :50) with "Choose the project and format once. Imported work is marked as having no known source trail." (:57) → 5. choose Project (:64-66) → 6. choose Format (:69-71) → 7. press the browser's file control (`<input type="file" accept=".txt,.md,.markdown,.docx,…" multiple>`, :74-79; the browser draws "Choose Files" / "No file chosen") → 8. pick the files → 9. press "Import files" (:84; "Importing…") → 10. read "{n} imported; {m} not imported." (:90), each file "Imported." or its reason (:94), "Not brought across: …" (:101) → 11. press Close (:60) → 12. open the project's card → 13. find the imported document in the tree (nothing opens it). With no project: "Older writing is imported into a project. Make a project first, then come back." (:56).

**Counts.** Studio 13 steps from a project (10 from the library), 0 typed; Scrivener 3; Final Draft 3, and the imported text is the open document.

**The difference.** The studio imports from OUTSIDE the project into a chosen one, through a form with two selects and a results table, and leaves the writer to find what it made; both precedents import INSIDE the project and land the writer on the result (Final Draft) or beside it in the binder (Scrivener). The Format choice has one precedent shape: Final Draft's one question, "Script or Text". The results table has none: the precedents say nothing (Scrivener) or reinterpret (Docs); the parallel brief pass found the same raw file control on the Brief page.

**The path the studio should take** (Scrivener's route, Final Draft's one question). Inside the open project: File ▸ Import older writing… (never greyed by the view) → the OS picker, several files → if the project's type offers more than one Format for an imported document, one question, "Open as a [Script] or a [Short]?" with the landing Format first (Final Draft's "Script or Text"); otherwise no question → the documents land under Documents and the first opens (Final Draft) → one passing notice, "3 documents imported." with "View" (the `notices-that-pass.md` action), and "Not brought across: …" only when something was, in the same notice. The library keeps no import panel; its "Import older writing…" control goes with it (Scrivener has no import outside a project; a writer with no project makes one first, which is what the panel's own sentence says).

**Counts after.** 3-4 steps, 0 typed.

**Invented.** I1: the inline import panel (`BackCatalogueImport.tsx`) — the Project and Format selects, the raw `<input type="file">` with the browser's "Choose Files / No file chosen", the "Import files" button, the per-file results list. I2: "marked as having no known source trail" — a sentence in the studio's own words, not a precedent's, and jargon by `ai-writing-signs.md`. **Gaps.** G3: the greyed reason sends the writer out of the project to import into it (a round trip of 13 steps for a 3-step act). G4: the results stay on screen until Close; nothing opens what was imported.

### J5 — Adding a project copy (.ktb)

**The precedent's path.** Resolve (the manual's "Importing and Exporting DaVinci Resolve Projects (.drp Files)", corpus read 2026-08-20; the mirror returned 404 on 2026-09-25): "you right-click empty space in the Project Manager and choose Import to pick a `.drp` file, or drag a `.drp` into the window". 3 steps (right-click, Import, pick), or a drag.

**The studio's path.** 1. Library, press "Add a Project Copy (.ktb)…" (`LibraryPage.tsx:555`; also File ▸ Add a Project Copy (.ktb)…, `commands.ts:1093-1098`, enabled everywhere) → 2. the OS picker (`pickAndReadKtb`) → 3. read the notice "Imported N document(s) into M new project(s)." / "That file had no documents to import." / the file's own error or "Sorry, that file could not be imported." (`StudioProvider.tsx:3430-3470`); the card appears, not opened. 3 steps, 0 typed.

**The difference.** None in count. Resolve also takes a dropped `.drp`; the library takes no drop. The words: "Add a Project Copy" against Resolve's "Import" — the corpus's second pass (2026-08-27) found both standard for an additive import. **Invented.** None. **Gaps.** None. Open point: a dropped `.ktb` on the library (Resolve).

### J6 — Keeping a copy: Download a copy, Back up now, the backup folder

**The precedents' paths.**
- Resolve: right-click the project → "Export" (CalArts, read 2026-09-25) → the save dialog: 3 steps. "Export Project Archive" is the separate media-carrying archive (corpus 2026-08-20).
- Scrivener (Literature & Latte, "How to Back Up Your Scrivener Projects", https://www.literatureandlatte.com/blog/how-to-back-up-your-scrivener-projects, read 2026-09-25): "File > Back Up > Back Up To" for a copy elsewhere; the Backup preferences: "Open backup folder", "Choose" a different location, "Only Keep" with "3, 5, 10, or 25", backups "with each manual save", "Compress automatic backups as zip files"; a backup is "a copy of the project", made automatically when projects close. "File ▸ Back Up ▸ Back Up Now" (two secondary sources, corpus 2026-08-26). Back Up Now: 2 steps, the folder preset.
- Excalidraw's "Download as .excalidraw file" (corpus 2026-08-27): the trade's word for a one-click save of a tool's own format.

**The studio's path.** (a) Download a copy: 1. the card's ⋯ ("More actions for [title]", `ProjectRow.tsx:87`) → 2. "Download a copy (.ktb)…" (:225) → 3. Chromium's save sheet, elsewhere a download (`exportProject`, `StudioProvider.tsx:3176`; `saveKtb`); nothing is said on success (open question B4: no download can honestly say "Saved"), a cancelled sheet is a quiet no-op, a failure says "Sorry, your project could not be exported." Inside a project: File ▸ Download a copy (.ktb)… (`commands.ts:1079`). 3 steps. (b) Back up now: 1. File → 2. "Back up now" (`commands.ts:1104-1113`) → `backupNow` (:3383): with no folder yet, 3. the directory picker (`chooseBackupFolder`), then the copy is written and "Backed up to “[folder]”." is said; a paused folder asks its permission again; a browser without the File System Access API (Firefox, Safari — corpus 2026-08-25) gets a download instead (`exportProject`). 2-3 steps. Preferences ▸ Backups states the folder and the last backup (`PreferencesWindow.tsx:93`; ADR 0115 keeps 5, rotating).

**The difference.** Download: none. Back up now: Scrivener never asks for the folder (its default is on disk; a browser has none), and the studio's row keeps its name on a browser where it can only download — the corpus's rule (never a fabricated "backup completed") is kept because the act becomes a download, but the row's label promises the standing mechanism. **Invented.** None. **Gaps.** None. Open point: on Firefox and Safari the row could read what it does ("Download a copy (.ktb)…" already exists two rows up; a greyed "Back up now" with "This browser cannot keep a backup folder" is the studio's own greyed-with-reason law).

### J22 — The library: rename, duplicate, delete, Trash, restore

**The precedents' paths.**
- Rename. VS Code (source at tag 1.108.0, corpus read 2026-09-05): rename is F2 and the Explorer context menu's "Rename..." — never a click gesture, because "the Explorer opens on a single click by default". The Finder (Apple, "Rename files, folders, and disks on Mac", https://support.apple.com/guide/mac-help/rename-files-folders-and-disks-on-mac-mchlp1144/mac, read 2026-09-25 for the C-4 record): "select the items, then Control-click one of them. In the shortcut menu, choose Rename." Descript's Drive (read 2026-09-25): "Right-click a project or click the ⋯ menu to access project actions", "Rename: Change the project name." Resolve: right-click, "Rename" (CalArts, read 2026-09-25). Steps: open the menu, Rename, type, Enter: 4, 1 typed; or F2, type, Enter: 3.
- Duplicate. Figma's file-browser menu, read whole from its own screenshot (https://help.figma.com/hc/en-us/articles/360047512294-Delete-and-restore-files, read 2026-09-25): "Open, Open in new tab ⁄ Create new branch ⁄ Add to your favorites, Pin to project ⁄ Copy link, Share, Duplicate ⁄ Rename, Move file..., Move to trash". Descript (https://help.descript.com/hc/en-us/articles/10612359826061-Duplicate-a-project-composition-selection-or-layer, read 2026-09-25): "Duplicate project", the copy "created in your Drive with the same name, followed by" "(Copy)."; the Drive's row "Duplicate: Create a copy on the same drive." Google Drive: "Click Make a copy" (https://support.google.com/drive/answer/2375091, read 2026-09-25 for the C-4 record). Scrivener's binder: "Duplicate ▸" (the manual, A.9, read 2026-09-25 for the C-4 record). Resolve's list (CalArts) has no Duplicate. Steps: 2.
- Delete. Figma: "From the file browser, right-click on the file and select Move to trash. Select Move file to trash to confirm." (3 steps; no undo on the page). Notion (https://www.notion.com/help/duplicate-delete-and-restore-content, read 2026-09-25): "Hover over the page in your left sidebar, select ••• (or right click) and select Delete from the menu"; "Once you delete a page, it will end up in Trash." (2 steps, no confirm). Google Drive (https://support.google.com/drive/answer/2375102, read 2026-09-25): "Right-click the file and: Click Move to Trash" (2 steps; an undo is not on the page — not found). Descript (https://help.descript.com/hc/en-us/articles/10163756144909-Deleting-a-project, read 2026-09-25): "Delete project", then "Deleted projects cannot be recovered!" and "Delete project permanently" (3 steps; permanent, no trash). Resolve: "Delete" (CalArts; its confirm not read).
- Trash. Figma: "You can access the Trash from the sidebar of the file browser."; "Right-click on the file and select Restore."; "Right-click on the file and select Permanently delete. Click Permanently delete file to confirm the action."; "Figma will keep files in the trash until you, or another team member with access to those files, restores or permanently deletes them." Notion: "You'll see Trash at the bottom of your sidebar"; "Search for a specific page"; "open a deleted page to see its contents. From there, you can restore the page."; "By default, pages will remain in Trash for 30 days before they are permanently deleted from Trash." Drive: "Files you move to the Trash are deleted forever after 30 days."; "At the top right, click Empty trash and then Delete forever". Steps: restore 2; delete forever 3; empty 2.

**The studio's path.**
- Rename: 1. the card's ⋯ ("More actions for [title]", `ProjectRow.tsx:87`; no `onContextMenu` on the card — grep 2026-09-25: only `SharedProjectCard.tsx:97` answers a right-click) → 2. "Rename…" F2 (:215-216) → the field "Project name" (:254) → 3. type → 4. Return. 4 steps, 1 typed; F2 on the focused card: 3. Inside a project: File ▸ Rename… (`commands.ts:881-883`) or a double-click on the name (`ProjectBar.tsx:221`).
- Duplicate: no row on an own card (:210-236: Rename…, Download a copy (.ktb)…, ⁄, Delete…). The shared card has "Duplicate" (`SharedProjectCard.tsx:77`; `a-shared-item-in-the-file-list.md` row 9). Corpus G10(c), 2026-08-27: "no Duplicate exists at the project level; ADR 0135 cut the DOCUMENT-level Duplicate, a different act".
- Delete: 1. ⋯ → 2. "Delete…" (:235) → 3. the card's corner "Delete “[title]”? [Delete] [Cancel]" (:285-288, `useInlineConfirm`) → 4. Delete → `deleteProjectAction` (`StudioProvider.tsx:3780`): the project and its documents go to Trash; the notice "Moved "[title]" and its N documents to Trash" with Undo (:3829-3831). 4 steps. On the default project the row is greyed: "This is where writing with no project of its own lives — it cannot be deleted." (`LibraryPage.tsx:425`).
- Trash: the Trash card ("Trash", "Empty" or "N items", `LibraryPage.tsx:748-754`, :86; hidden on a true first run) → `TrashPage`: "Library" back control ("Back to your projects", `TrashPage.tsx:113-116`), "Trash" (:118), "Nothing in Trash." (:124), rows newest first with when (`TrashCard.tsx:89`), "Restore" (:122) → "Restored from Trash." (`StudioProvider.tsx:3821-3830`); "Delete forever" (:134) → in place, "Cancel" / "Delete forever" (:66, :112) → nothing said after (:3843); "Empty" → the same confirm (:150-155). No retention stated for the writer's own; a shared project's 30 days are stated (`SharedTrashRetention`). Restore 2 steps; delete forever 3; empty 2.
- A document, inside a project: File ▸ Delete "[title]" (`commands.ts:1177`; no ellipsis, no confirm) → the next document opens (:3113-3175) → "Moved "[title]" to Trash" with Undo (:3045-3046). 2 steps. Restoring it after the notice has passed: Library → Trash → Restore → open the project: 4.

**Counts.** Rename 4/3 against 4/3. Duplicate: none against 2. Delete 4 against 2 (Notion, Drive) or 3 (Figma). Trash: 2/3/2 against 2/3/2. A document: 2 against Scrivener's "Move to Trash" 2.

**The difference.** (i) The card's menu opens only from ⋯; Figma, Descript, Notion, VS Code and the studio's own shared card open it on a right-click too. (ii) No Duplicate on an own project, while the shared card and four of five precedents have one. (iii) The delete row says "Delete…" where Figma, Drive, Scrivener, Ulysses, the C-4 record's row 9, the studio's own shared card (`SharedProjectCard.tsx:88`) and File ▸ Move to trash (`commands.ts:1217`) say "Move to trash" — two words for one act (ADR 0039). (iv) The confirm step: the corpus justified it on 2026-08-27 because "this studio's project delete is NOT" reversible; since ADR 0141 it is, and it carries Undo as well. Two shapes exist in the precedents — Figma confirms, Notion and Drive do not — and the studio's own document delete already ships the second (no confirm, an Undo notice, `notices-that-pass.md`'s Undo action). (v) A document deleted inside an own project is restorable only outside it (the Library's Trash), where Scrivener's and Ulysses' Trash is a binder folder inside the project; Notion's is workspace-wide like the studio's. Two precedent shapes; not a gap.

**The path the studio should take.** The own card copies `a-shared-item-in-the-file-list.md` (Figma's order), less the sharing rows: Open ⁄ Duplicate, Download a copy (.ktb)… ⁄ Rename…, Move to trash; opened by the ⋯ and by a right-click (record rows 15-16). Move to trash acts at once and says "Moved "[title]" and its N documents to Trash" with Undo (Notion, Drive, the studio's own document delete); no corner confirm. Delete forever keeps its confirm (Figma "Permanently delete file", Drive "Delete forever").

**Counts after.** Rename unchanged. Duplicate 2. Delete 2 (was 4). Trash unchanged.

**Invented.** I3: the corner confirm "Delete “[title]”? [Delete] [Cancel]" on a reversible act — a studio form (the C-026 hook) kept past its reason. **Gaps.** G5: no Duplicate for an own project (half of a pair: the shared card has it). G6: no right-click on an own card.

### J9 — Writing the script: sections (add, split, join, remove, reorder, Cuts)

**The precedents' paths** (all from `research/splitting-and-joining-text-units.md`, read 2026-09-03, first-party pages named there).
- Scrivener: "Documents ▸ Split ▸ at Selection ⌥⌘K", "Documents ▸ Split ▸ with Selection as Title ⇧⌥⌘K", "Documents ▸ Merge ⇧⌘M" (L&L KB, https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts; L&L's own PDF gives ⌘K / ⌥⌘K — MIXED). On a split, "Any synopsis or notes will remain with the first text, snapshots will remain, and all other metadata will be duplicated in the second text."; merged texts "don't have to be contiguous"; to undo a split "you can simply select the two texts and merge them" (https://www.literatureandlatte.com/blog/merge-and-split-files-in-the-scrivener-binder). Split: caret, one chord: 1 step. Merge: select two rows, ⇧⌘M: 2-3.
- Ulysses (https://help.ulysses.app/567894-sheets-groups): "right-click the sheet right where you want to split it and select Split Here…"; "This will automatically create two glued sheets."; "Merge Sheets or Glue Sheets"; ⇧⌘B splits at the cursor. Split 1-2; merge 3.
- Descript (https://help.descript.com/hc/en-us/articles/10248940561037-Splitting-vs-creating-a-new-scene): "Place your cursor in the script and type / to insert a new scene boundary."; "Right-click the scene thumbnail and select Delete boundary."; a new empty scene by ⌘⇧Enter. Split 1; join 2; new 1.
- Every ProseMirror editor: Enter splits a block, Backspace at its start joins (the engine's own `pcBaseKeymap`).
- The removed unit: Notion's Trash (https://www.notion.com/help/duplicate-delete-and-restore-content, corpus 2026-08-22): a flat, searchable list, "Restore page" per row. 2 steps.
- Reordering by drag in a binder or outline: not quoted in any entry read; not found this pass.

**The studio's path.**
- Add: Insert ▸ "Add section after “[t]”" / "…at end" (`commands.ts:1635`, a label function, no shortcut) or "Insert a section here" (:1709; greyed "Put the cursor where the new section should start."), or the section's tree-row menu "Add section after" (`a-section-in-the-project-tree.md`). 2 steps.
- Split: the caret, then Insert ▸ "Split “[t]” here" ⌥⌘K (:1683, shortcut at :1714; greyed "Put the cursor where the new section should start."). 1 step by the chord, 2 by the menu.
- Join: Insert ▸ "Join with “[next]”" ⌥⇧⌘K (:1725, shortcut :1760). 1-2 steps.
- Remove: Insert ▸ "Remove “[t]”" (:1651) or the tree row's "Remove" → `removeSection` (`StudioProvider.tsx:4682`): the section, its Held Beats and its comments go to the Cuts tray; "Section and its attached records moved to Cuts." (:4762, no action on the notice). 2 steps. Back: Navigator ▸ Cuts (`projectTreeModel.ts:724-730`) → the tray (`CutsTab.tsx`: "Search cuts", "Cut [when]", "Restore" :129; a take row "Put back" :157) → Restore. 2 steps.
- Reorder: drag a section row in the tree (`ProjectTree.tsx:302-319`; only section rows carry `reorder`, `projectTreeModel.ts:660`) or the row's "Move [label] up" / "Move [label] down" (:451-467). Nothing else in the project drags (documents, materials, deliverables — the studio-lens pass §2).

**Counts.** Add 2 against 1 (Descript's typed "/", Scrivener's ⌘N). Split 1-2 against 1-2. Join 1-2 against 2-3. Remove 2 against 2. Restore 2 against 2.

**The difference.** (i) No key adds a section; Descript and Scrivener have one. (ii) The join's chord ⌥⇧⌘K is, in Scrivener's own KB, "Split ▸ with Selection as Title" — the closest tool's chord for another act; the corpus finds "no conventional keyboard chord exists", so this is a note, not a rule. (iii) What a split does to a section's attached records (Held Beats, comments, takes, source links) is published by Scrivener and said nowhere in the studio — not found in the code read this pass; open point. (iv) The tray's two words for one act, "Restore" for a section and "Put back" for a take (ADR 0039; Notion says "Restore"). (v) "Cuts" as the tray's name has no precedent word (Notion, Scrivener, Ulysses say "Trash"); its form does (the corpus). The studio's own document Trash is in the Library, so a second "Trash" inside the project would need the vocabulary table's ruling — open point.

**The path the studio should take.** Keep the acts and their places (Insert menu, the row's menu, the chords). One word in the tray: "Restore" (Notion). State the split rule once, in the split row's help sentence, in Scrivener's shape ("the Held Beats and comments stay with the first half; the takes stay with the section they were filed to"), after reading what the code does. A shortcut for "Add section after" is an open point (no convention).

**Invented.** None of substance. **Gaps.** None; the tray's search field is Notion's.

### J10 — Takes

**The precedent's path** (`research/alternate-versions-and-takes-across-tools.md`, 2026-08-27; Final Draft's own KB "How do I add alternate dialogue?" and its blog, fetched there). Final Draft's Alternate Dialogue: "Previous/Next arrows sit at the LEFT of the dialogue paragraph"; "the 'x of y' counter sits BETWEEN the two arrows"; "Clicking the counter itself opens a menu listing every alternate"; "A plus icon sits at the RIGHT of the paragraph — click to add a new alternate"; "A minus icon, also at the right, deletes the CURRENTLY DISPLAYED alternate". Add 1, switch 1, remove 1. Scrivener's Snapshots: "+" adds (⌘5), "Compare", "Roll Back" with an offer to snapshot first.

**The studio's path.** Add: Insert ▸ "Add take" (`commands.ts:1755`) → the section's words are filed as a version, the section stays. 2 steps. Switch: Properties ▸ Inspector ▸ "Takes" (`InspectorTab.tsx:108-109`): "Previous version" (:125), "Version N of M of [section] — choose which one is in the section" (:139) opening a menu ("In the section now · …" :59, each version :67, "Remove: …" :77, "Say why: …" :91-100), "Next version" (:166). 1 step by an arrow, 2 by the menu. Remove: the menu's "Remove: …" (2) → the Cuts tray, "Put back".

**Counts.** Add 2 against 1; switch 1 against 1; remove 2 against 1.

**The difference.** The add and the remove sit a menu away where Final Draft puts + and − beside the paragraph; the stepper matches. "Say why: …" rows have no precedent in Final Draft's menu (which lists the alternates only) nor in Scrivener's (a title per snapshot) — the studio's own, and the owner's register row 47 rejected "worded menu rows" in this control once already.

**Invented.** I4: the "Say why: [version]" menu rows. **Gaps.** None.

### J11 — Held Beats (setup and payoff)

**The precedent.** None as a tool: "No screenwriting or creator-tooling software was found this pass with a DEDICATED plant/payoff or open-loop tracker as a distinct feature" (`research/promises-open-loops-and-story-craft.md`, 2026-08-27, a confirmed negative). The craft's unit is the segment (a section), one setup to one payoff, in a two-tier shape (one spine loop, several nested). The studio's own instrument (ADR 0239 names it); its form is a marker list (Premiere's Markers panel, `research/marker-panels-and-selects-reels.md`, 2026-08-22).

**The studio's path.** Insert ▸ "Add Held Beat" (`commands.ts:1778`) → the Inspector's "Held beats" card (`InspectorTab.tsx:1810`), its form ends "Add Held Beat" (:1681); Markers ▸ "Mark “[t]” as a setup" (:2038) and "Mark as the payoff for “[setup]”" (:2065); the Shelf's lanes "Promises" and "Held beats" (`TimelineLanes.tsx`). 2 steps a mark.

**The difference.** No precedent to differ from; the flat list against the craft's two tiers is the corpus's own recorded gap. The word "Promise" carries two meanings (open question A17). Not walked further: an instrument with no published path is designed from the craft, and that is ADR 0239's work, not a copy.

### J12 — Shorts

**The precedents' paths** (`research/marker-panels-and-selects-reels.md`, 2026-08-22). Final Cut Pro: a Keyword Collection "contains pointers (aliases) to clips tagged with a specific keyword" (https://support.apple.com/guide/final-cut-pro/add-keywords-ver68416335/mac) — tag a range, the collection lists it: 1-2 steps. Premiere's Markers panel: markers found, moved and deleted from a list (https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/find-move-and-delete-markers.html). The stringout / selects reel: "a sequence that contains lots of clips of a particular type" (https://workflow.frame.io/guide/stringouts); "a curated timeline containing only the best moments" (https://help.editmentor.com/en/articles/5448592-selects-reel).

**The studio's path.** Mark: Markers ▸ "Mark “[t]” as a Short" (`commands.ts:1947`; no shortcut) or the section row's "Short mark" → the tree's "Shorts to cut" branch lists it (`projectTreeModel.ts:694-714`). 2 steps. Read them as one: the rail's "Shorts" (greyed "This format does not use Shorts." where the Format declares none) → `ReelsLens`: "N Shorts marked" (:119), each clip's "Open" (:47) and "Appears at about [stamp] into the video" (:160); empty: "Nothing marked as a Short yet. Mark a moment from the Inspector, and it will read…" (:88). 1 step. Make one its own document: Markers ▸ "Make this a Short document: “[t]”" (:1985) → `promoteShortAction` → a Short under Documents, a sticky notice with "Open it". 2 steps. Its deliverable: Deliverables ▸ Shorts export, "Download CSV" (`DeliverablesView.tsx:1471`). `ClipsTab` — the marker LIST — is mounted by nowhere (the studio-lens pass U-3); the tree branch is the list.

**Counts.** Mark 2 against 1 (Premiere's M, Final Cut's keyword editor). The reel 1. A document 2.

**The difference.** No key for the mark (Premiere M). The reel is the stringout, matched. The empty sentence names "the Inspector" as where a moment is marked; the act's homes are the Markers menu and the section row's menu — verify whether the Inspector carries the mark before ruling (the corpus's own imperative-sentence check). `ClipsTab` is a surface in no journey: a finding for the LEGACY map.

**Invented.** None. **Gaps.** G7 (to verify): the Shorts lens's empty state points at a place that may not hold the act.

### J13 — Markers on a passage (comment, on-screen text, quote card, shot, keep as-is, pronunciation, breath)

**The precedents.** A comment on a selection: the C-3 record `comments-in-a-document.md` (Docs; not re-read here). A production mark on a script passage — the breakdown: `research/shot-lists-av-scripts-and-paper-edits.md` (read for J17 below). The text context menu's rows over a selection: `the-text-context-menu.md` (Microsoft's TextCommandBarFlyout; the studio's rows "Add comment", "Link source passage").

**The studio's path.** Select words, then Insert ▸ "Add comment" (`commands.ts:1798`) → the Inspector's "Comments" card, "Comment on “[quote]”" (`InspectorTab.tsx:632-642`), Resolve / Reopen / Remove (:448-452); "Add on-screen text" (:1814) and "Add quote card" (:1832) → the deliverable page `ScreenNotesView`; "Add to shot list" (:1848) → the shot list's row (`DeliverablesView.tsx:455-596`); "Keep as-is (do not translate)" (:1866) → Translations; "Add pronunciation guide" (:1887) → Pronunciation; "Add breath mark" ⌥⌘R (:1917) → the teleprompter's mark (`TeleprompterLens.tsx:212`). Each: select, menu, row: 3 steps; the toolbar's five action icons (`FormattingToolbar.tsx`) make it 2; the right-click gives 2 for a comment and a source link only. The marks post a sticky notice with the way to what they made (the sub-surfaces entry, 2026-08-20).

**The difference.** Deferred to J17's breakdown precedent (StudioBinder, Celtx) for the production marks and to C-3's record for the comment. Recorded here for the counts: 2-3 steps, matched.

### J14 — Find and replace

**The precedent.** The bar's own head names VS Code's find widget (one row: query, count, previous/next, match case, close; Replace behind a chevron) — VS Code's page (https://code.visualstudio.com/docs/editing/codebasics#_find-and-replace) was not read this pass; no corpus entry covers find. Steps in VS Code: ⌘F, type, Enter: 3; ⌥⌘F opens with Replace shown.

**The studio's path.** Edit ▸ "Find and replace" ⌘F (`commands.ts:1371`) → the bar ("Find and replace", `FindReplaceBar.tsx:93`): "Find in document" (:116-117), "N of M", "Match case" (:132), "Previous match" / "Next match" (:145, :156), "Close find and replace" (:167); "Show replace" / "Hide replace" (:102) → "Replace with" (:182-183), Replace, "Replace all" (:204); Escape closes. Find: 3 steps, 1 typed. Replace all: 6, 2 typed.

**The difference.** No key opens the bar with Replace shown (VS Code ⌥⌘F, Word ⌃H, Docs ⇧⌘H). Open point, no gap. **Invented.** None.

### J15 — Focus and the read lenses (Skim, Coverage, Side by side, Ad card)

**The precedents' paths** (`research/focus-and-distraction-free-modes.md`, 2026-08-20; `research/outline-and-overview-views.md`, 2026-08-22; `research/view-switchers-and-window-chrome.md`, 2026-08-20/27). iA Writer's Focus Mode dims all but the sentence or paragraph (https://ia.net/writer/support/editor/focus-mode). Scrivener: Composition Mode, with "Focus" inside its Control Bar; "To exit Composition Mode, press the Escape key". Word: "To turn off Focus mode, press Esc." VS Code: "Double press Esc to exit Zen mode." Scrivener's Outliner and Corkboard, Docs' Outline: a derived, click-to-jump overview. A view rail's button "always switches" and is never greyed by the current view (Resolve's page bar, Premiere's tabs).

**The studio's path.** The rail (`EditorPage.tsx:5066-5100`) or View: "Focus" ⇧⌘F (`commands.ts:2219`), "Skim" ⇧⌘K (:2242; `SkimView`: "Open [label]" :89, "N words" / "empty" :103-112, "Nothing to skim yet — this page has no sections." :75), "Coverage" (:2276; `CoverageView`: "N of M sections linked to a source" :65-66, "No source linked" :110), "Side by side" (:2339; greyed with `NO_LIVE_DOCUMENT_WHY` outside a Campaign), the Ad card (a Preview frame, ADR 0233). 1 step from the rail, 2 from the menu; the same press turns it off. The rail's Shorts, Teleprompter, Preview and Side by side grey by the Format's declaration, each with its sentence ("This format does not use Shorts.", "This format is not read off a prompter.").

**The difference.** Focus does not leave on Escape where Scrivener, Word and VS Code do (iA Writer's toggles by its key, not Esc — MIXED); ADR 0050 §2 ruled no global Escape for swapped surfaces, and Focus is not a swap. Open point. The rail's format-greyed buttons: a real rail never greys (the corpus); here the grey states a fact of the Format with its reason (ADR 0013's law) — a recorded, reasoned divergence, not new.

**Counts.** 1 against 1. **Invented.** None. **Gaps.** None.


### J16 — Packaging: title options, thumbnail text, description, chapters, tags, pinned comment

**The precedents' paths.**
- YouTube Studio's own form (YouTube Help, "Upload videos", https://support.google.com/youtube/answer/57407, corpus read 2026-08-27): the Details tab asks for Title (100 characters), Description (5,000), Thumbnail, Playlist, Audience, Tags, Language, Category, and more; Cards and End screens sit on a second tab. For a video already up: "clicking a video's title opens the video details surface", and "select the back arrow in the top-left corner" returns to the list (Google, "Navigate YouTube Studio", https://support.google.com/youtube/answer/7548152, corpus read 2026-08-20). 2 steps to the fields.
- Yoast's snippet preview (https://yoast.com/snippet-preview/, corpus read 2026-08-22): "as a writer edits the SEO title, slug and meta description, a live preview pane shows how the page will appear in Google's search results, editable inline from the preview itself, with desktop and mobile variants."
- YouTube's "Test & compare" (https://support.google.com/youtube/answer/16391400, corpus read 2026-08-27): "up to 3 different titles and/or thumbnails" for one video.

**The studio's path.** 1. The Navigator's "Packaging" row under the document (`projectTreeModel.ts:339`; declared by the type, `projectTypes.ts` documentNodes) or View ▸ "Packaging" (`commands.ts:2424`) → the Packaging page (`PackagingView.tsx:247`, h1 "Packaging"): the title candidates, each with "Choose N" / "Chosen" (:783), "Thumbnail text" (:237), "Description" (:272), "Chapters" (:442, each "Chapter at [stamp]" :487), "Tags" (:518), "Pinned comment" (:546), the premiere block (:572), "Arabic rendering check" (:598), "Story spine" (:628), and the "Preview" aside (:654) with one tab per surface. 2. Type. Way back: "Back to “[document]”" (`EditorPage.tsx:4386`).

**Counts.** 1 step to the fields against YouTube Studio's 2; the typing is the same fields.

**The difference.** The fields YouTube's form asks for are here with Yoast's live preview beside them, matched. Candidates: YouTube caps its test at 3; the page states no cap ("Thumbnail text has no cap to cite", :759) — open point, not a gap. "Arabic rendering check" and "Story spine": the file's header says both were "transcribed rather than composed" (ADR 0082, :65); their sources were not re-read this pass — carried as "precedent claimed, not verified here". **Invented.** None found. **Gaps.** None.

### J20 — Handing off: the folder for the next person

**The precedents' paths.**
- Descript (Descript Help, "Publish or export your content", https://help.descript.com/hc/en-us/articles/10119646702093-Publish-or-export-your-content, read 2026-09-25): 1. "Click the Export button at the top-right corner of the editor." 2. "Select Descript (web link) as the export destination." 3. "Click Export to publish to your web link." The button reads "Export", or "Update" once published. 3 steps.
- Premiere (Adobe blog, 2022-04-12, corpus read 2026-08-20): the header's Import · Edit · Export tabs; Export is "a full-screen mode"; Quick Export sits at the right "without leaving the editing workspace". Resolve: the Deliver page on the bottom rail (CalArts, read 2026-09-25).
- Turnover (Evercast; Forte AI, corpus read 2026-08-23): each department gets "a differently-scoped SLICE of the same cut", never a new file type.
- The packet itself: BagIt (RFC 8493) and RO-Crate's preview page beside a manifest (corpus read 2026-08-22); Frame.io's naming and Netflix IMF's date in the folder name (corpus read 2026-08-23); InDesign's Preflight for the readiness list (`PublishView.tsx:82`).

**The studio's path.** 1. The project bar's "Hand off" (`ProjectBar.tsx:246-260`; `commandFacts.ts:83`; File ▸ Hand off, `commands.ts:1008`; greyed with "This kind of project has no hand-off folder to make." `commandFacts.ts:107`) → the Hand off surface (`PublishView.tsx:744`, h1 "Hand off"): "What's ready" (:814-848; Ready / Nothing written yet), what is in scope (:878), the tick-list (:921) with "Package for" presets Editor pack / Translator pack / Captioner pack (:936; `publishRecipes.ts` turnoverPresets; the Campaign's "Copy deck"). 2. Press a preset, or tick and untick. 3. "Make the folder" (:1068; "Making it…" while it runs) → the browser downloads "{Project Title} — YYYY-MM-DD.zip" (ADR 0086), the outcome in the status line (:1073). The folder: 01-script / 02-packaging / 03-deliverables / 04-working-notes with `00-START-HERE.html` naming its own naming rule. Way back: "Back to “[document]”" (`EditorPage.tsx:4386`).

**Counts.** 3 against Descript's 3, 0 typed.

**The difference.** Descript's press opens a window in place; the studio's swaps the surface, and ADR 0050 §4 records that departure with its reason (Hand off is a full surface, ADR 0027). The rest is matched: a one-word control at the right end of the bar (Premiere's header shape), named subsets (turnover), a preview page beside a manifest (BagIt/RO-Crate), a dated root folder (Netflix, Frame.io). The "Not in this folder" section is the studio's own honesty extension, recorded as such (ADR 0027). **Invented.** None new. **Gaps.** None. What happens after the download — sending the folder — is outside the studio; the reader's link is the sharing pass's.

### J21 — Other downloads: File ▸ Export, a deliverable's file

**The precedents' paths.**
- Google Docs (Google Docs Editors Help, "Download a file", https://support.google.com/docs/answer/49114, read 2026-09-25): "At the top, click File and then Download." then "Choose a file type. The file will download onto your computer." 2 steps and the browser's download. The list is one flat level (corpus read 2026-08-28), and Apple's HIG says of submenus "it's generally best to restrict them to a single level" (https://developer.apple.com/design/human-interface-guidelines/menus, corpus read 2026-08-28).
- Every script tool surveyed offers PDF, and Word-compatible output (Final Draft as .rtf, Scrivener as .docx) — "PDF is a universal expectation across every script/writing tool surveyed with no exception found" (corpus read 2026-08-27).

**The studio's path.** File ▸ Export ▸ [one row per preset] (`commands.ts:981-982`; the rows are pack data, `Format.shipPresets` → `EXPORT_PRESETS` in `packages/core/src/export.ts`) → Chromium's save sheet, elsewhere a download (as J6). Export acts on the open document — the Docs model. A deliverable's own file: J17's "Download CSV" / "Download a readable page". 2 steps and the browser's step.

**Counts.** 2 against 2.

**The difference.** One flat level, matched. No PDF and no .docx: every script tool checked ships both; the roadmap carries the row unscheduled (corpus 2026-08-27). Recorded as the one route a writer will look for and not find — a roadmap difference, not an invented element. **Invented.** None. **Gaps.** None on the routes that exist.

### J23 — Versions: the history, naming a draft, going back

**The precedent's path** (Google Docs Editors Help, "See what's changed in a file", https://support.google.com/docs/answer/190843, read 2026-09-25). To see the history: "At the top right, click Last edit". To name one: "Click More" then "Name this version." — "You can add up to 40 named versions per document." To go back: "Choose an earlier version", then "At the top, click Restore this version", then "Restore". To filter: "To only show named versions, turn on Only show named versions." Restoring: 3 steps.

**The studio's path.** 1. Properties ▸ "History" (`PropertiesPanel.tsx:55-61`; also File ▸ "Version history" `commands.ts:1142`, no key; the tree's "Versions" row `projectTreeModel.ts:341`) → the panel (`VersionHistoryPanel.tsx`): entries by day, "Only show named versions" (:406), per entry "Name this version" / "Rename this version" (:260), "Say what changed" / "Edit what changed" (:187), "Restore this version" (:277). 2. The in-place question: "Restore this version? Your current draft stays one Undo (⌘Z) away." (:266). 3. "Restore" (:270). File ▸ "Name this draft…" (:1150-1172) puts the caret in "Name this draft" (:105-111). A version is recorded on every save (Preferences ▸ Backups: "Every save also records a version you can go back to in Properties ▸ History", `PreferencesWindow.tsx:530-534`).

**Counts.** 3 against 3, 0 typed; naming 2 + 1 typed on both.

**The difference.** The words are Docs' own. Docs opens the panel from the save status at the top right ("Last edit"); the studio's status opens no history — in a shared project "Saved" opens a basis card reading "All changes saved" (`SaveStatus.tsx:42-44`), and the three doors to the history are Properties, File and the tree. Open point: Docs' door from the status is missing. "Say what changed" per version is not in Docs; the corpus grounds the graph as a disclosed synthesis of Docs and a Git history (2026-08-22), and this note is the Git half. No cap on named versions where Docs states 40 — a difference with no cost. **Invented.** None. **Gaps.** None.

### J24 — Cuts: what was removed, and putting it back

**The precedent's path** (Notion Help, "Delete & restore content in Notion", https://www.notion.com/help/duplicate-delete-and-restore-content, read 2026-09-25 for J22; corpus 2026-08-22): Trash at the bottom of the sidebar; "search for a specific deleted page"; "Restore page" on the entry. 3 steps.

**The studio's path.** 1. The tree's "Cuts" row (`projectTreeModel.ts:340`, :724-730) → `CutsTab.tsx`. 2. "Search cuts" (:95). 3. "Restore" for a section (:129); "Put back" for a take (:157). Removed takes sit in the same tray — the corpus's disclosed extension (2026-08-22).

**Counts.** 3 against 3. **The difference.** Two words for one act, Restore and Put back (J9's open point); otherwise matched. **Invented.** None. **Gaps.** None.

### J25 — Preferences

**The precedents' paths** (corpus, `research/settings-window-categorization.md`, read 2026-08-22). Premiere: Premiere ▸ Settings (macOS) / Edit ▸ Preferences (Windows) → a sidebar of 16 categories (https://helpx.adobe.com/premiere/desktop/get-started/preferences-and-settings/preferences-overview.html). Scrivener: "a hierarchy starting with a major category along the top of the window... and sometimes into secondary tabs... along the left" (Literature & Latte's manual). VS Code: a category tree beside "a search box that filters settings live"; Keyboard Shortcuts is "ITS OWN dedicated editor". 2 steps: the menu, the category.

**The studio's path.** 1. File ▸ "Preferences…" ⌘, (`commands.ts:1245-1256`) → the window "Preferences" (`PreferencesWindow.tsx:307`). 2. A category, "Preference categories" (:313): General — "Your pace" (:366); Editor — "The writing surface" (:394), the right-click choice "The studio’s menu over a selection" / "Always the browser’s menu" (:429-436); Appearance — "Theme": Paper / Ink / Follow the system (:451-465); Shortcuts — "Keyboard shortcuts" (:479), "Find a shortcut" with "Type an action or a key…" (:485-492), grouped by menu path (:502); Backups — "Saving and backups" (:525): "The studio saves only when you save." and three facts, no control (:527-545).

**Counts.** 2 against 2.

**The difference.** Matched in form. Two things to carry: ⌘, is contested — on macOS, Chrome takes ⌘, for its own settings, and the owner kept the chord (A2d; `shortcuts.test.ts:259`), so on that browser the key may open the browser's page — an advertised key that may not fire, the same class the corpus records for ⌘W (2026-08-20); and Shortcuts shows keys but does not rebind them, where VS Code's editor does ("It shows them; it does not rebind them.", `helpContent.ts:1184`) — a recorded limit, not a gap. **Invented.** None. **Gaps.** None.

### J26 — Help, the tutorial project, About

**The precedents' paths.** Notion's in-app Help & Support panel: "a search box, a filtered list of help articles, article content in place" (corpus, `research/in-app-help-browsing-patterns.md`, 2026-08-22; the entry carries no address). About: Microsoft's rule that About opens a window and takes no key (corpus, `research/menu-ordering-and-command-names.md`, via `commands.ts:2829-2831`). A tutorial project: no source read this pass ("not found" here; Scrivener's Help ▸ Interactive Tutorial is the one the trade knows, unread).

**The studio's path.** Help ▸ "Studio help" (`commands.ts:2804-2808`, no key) → the window "Studio help" (`HelpWindow.tsx:137`): "What are you looking for?" (:146), the "Help pages" list (:150; 26 pages, `helpContent.ts:98-1511`), "Nothing here matches that. Try a plainer word — “chapters”, “save”, …" (:153), the article region (:196). 2 steps. Help ▸ "Open the tutorial project" (:2814-2823) → the tutorial project, one Script on which every feature has been performed at birth (`StudioProvider.tsx:3596-3631`). 1 step. Help ▸ "About Katib Studio" (:2829-2839) → the symbol, "Katib Studio", its Arabic name, "Copyright © 2026 Monzir Zaroug (Monzir Bashir). All Rights Reserved." — no version, on purpose (`AboutWindow.tsx:30-42`). 1 step.

**Counts.** 2, 1, 1. Matched where a precedent exists.

**The difference.** All three live on the Help menu, and the menu bar is not on the library — so from the library a new writer has no door to any of them (G1, J1). **Invented.** None. **Gaps.** G1.

### J29 — Adding a document, and deriving one from the Script

**The precedents' paths.** A new item in a binder: Scrivener's Add — not read this pass (not found here). Ulysses: a new sheet "still resolves to a real container (Inbox)" (corpus read 2026-08-25). A copy that keeps a link to its source: WordPress Synced Patterns' explicit "Detach", Notion's synced blocks, Figma's main component → instance (corpus, `research/derived-content-sync-models.md`, 2026-08-27), and the negative that decides the shape: "nobody combines 'updates automatically' with 'and you can still rewrite it in your own voice'". Menu depth: Apple's HIG, "restrict them to a single level" (corpus read 2026-08-28).

**The studio's path.** (a) File ▸ Add document ▸ "Add a [Format]" (`commands.ts:725-745`; greyed "This project already has its [Format]." :735-737) → the document is made with the Format's own title, made distinct among siblings (`StudioProvider.tsx:2665-2694`), and opens (:2703). 3 steps, 0 typed. (b) File ▸ Add document ▸ "Add document from Script ▸" [Format] (:765-800; the path `derivePath` :497-511) → a copy seeded section by section by role, stamped with the source's version (ADR 0038); its state reads `source-missing` / `unchanged` / `saved-since`, and a compare exists (`compareDerivedSource`, :2889). 4 steps, 0 typed.

**Counts.** 3 and 4; no name asked, the Finder shape (J3).

**The difference.** (b) sits two submenu levels below the menu bar — "Add document ▸ Add document from Script ▸ [Format]" — the depth Apple's HIG says to restrict, and the same shape the corpus's own second pass could find no real precedent for when the owner sketched it for Export (2026-08-28). The registry's own comment (:709-713) avoids a second nested "Add document ▸" for the format list yet keeps this one. The flat form: "Add a Newsletter" and "Add a Newsletter from Script" as sibling rows in one level, or one row opening a small panel that holds both choices (Illustrator's and Scrivener's shape). Recorded as a difference with a fix, not an invented element. **Invented.** None. **Gaps.** None.

### J30 — Names and terms, and keywords

**The precedents' paths.** A copyeditor's style sheet keeps "a proper-noun section beside its decided spellings" (corpus, `research/writers-own-words-dictionaries-and-glossaries.md` §2, §4, 2026-09-04 — no address re-read this pass). Scrivener's Keywords: assigned per document through "a dedicated Keywords panel/HUD", used for "FILTERING and ORGANIZING" (corpus, `research/keyword-and-tag-systems-in-writing-tools.md`, 2026-08-27; the entry names Literature & Latte's documentation without an address). Ulysses: assignment in the sheet's inspector, filtering in the library — "never a single combined dropdown doing both". Dovetail's tags for the board (`KeywordBoardView.tsx:36`).

**The studio's path.** (a) The tree's "Names and terms" row (`projectTreeModel.ts:342`) → the view (`TermsView.tsx:147`) → "Add a word" (:159) → "Word or name" (:187), "What it is (optional)" (:206); per row "Rename in every document" (:225) and "Remove" (:235); empty: "Nothing here yet. Add a name or a term this project spells its own way, and it goes out…" (:164). From the page: select a word, right-click ▸ "Add to Names and terms" (`commandFacts.ts:352`; notices :356, :361). 3 steps + 1-2 typed; from the page 2. (b) Keywords: the Inspector's "Keywords" card (`InspectorTab.tsx:259-261`, chips and a field with the document's own list) — 2 steps + 1 typed; the masthead's "Keywords" control (`ManuscriptMasthead.tsx:74`; "All" :187) dims every section not carrying the chosen one; the tree's "Keywords" row (`projectTreeModel.ts:346`) → the board (`KeywordBoardView.tsx:147`) with every place, "Rename in every document" (:196).

**Counts.** Style sheet: no published path to count. Scrivener: open the panel, drag or type — 2.

**The difference.** Assignment in the inspector and filtering elsewhere is Scrivener's and Ulysses' split, matched. The masthead control is labelled "Keywords", which reads as the place to assign them; the corpus's Option 1 (2026-08-27) is to have it read as a filter — an open point carried, not decided here. **Invented.** None. **Gaps.** None.

### J31 — Craft: Method, Ideate, Memory

**The precedents' paths.** Sudowrite's Brainstorm ("a powerhouse for ideas...") and Story Bible (https://docs.sudowrite.com/…/what-is-story-bible/…, corpus read 2026-08-22): a tabbed, separate assistant beside the manuscript. The deck: Oblique Strategies (https://en.wikipedia.org/wiki/Oblique_Strategies, corpus read 2026-09-03) — "NO mainstream writing editor ships a non-AI prompt deck". The bin: "every tool in area A ships a bin (1of10's Bookmarks with folders)" (https://1of10.com/features, corpus read 2026-09-03). The Worry Ledger: the facilitator's parking lot (corpus read 2026-09-04). Memory's resurfacing: four shipped implementations found (corpus 2026-09-03, correcting its own earlier "ungrounded").

**The studio's path.** 1. Properties ▸ "Craft" (`PropertiesPanel.tsx:59`; loaded when chosen, ADR 0188). 2. Method / Ideate / Memory (`CraftTab.tsx:154-156`). Ideate: the Spark card (:930-946), the Worry ledger — "What is nagging you?" (:1013), "Let this worry go: …" (:1047) — the Obvious list — "Forget this line: …" (:1181) — and "Constraints" (:639-640, :677). 2 steps to any instrument.

**Counts.** 2. Sudowrite: a panel and a tab, 2.

**The difference.** Sudowrite's panels generate text; the studio's hold the writer's own and generate nothing (ADR 0004) — a stated choice, not a gap. **Invented.** None; each instrument's precedent is named in the file's header (:96-122) and the corpus. **Gaps.** None.

### J32 — Leaving: the way back, Close, the tab

**The precedents' paths.** A back control at the top-left with one job — Apple ("the back button always performs a single action — returning to the previous screen"), Microsoft ("place a back button at the top left corner of your app's UI", https://learn.microsoft.com/en-us/windows/apps/design/basics/navigation-history-and-backwards-navigation), Material 3 (the leading slot; "a back arrow should always go back"), YouTube Studio ("select the back arrow in the top-left corner") — corpus read 2026-08-20. A rail-driven surface needs no back: Resolve's Deliver and Premiere's Export are left by the rail itself. Closing a tab with unsaved work: the browser's own warning, "whose words the page cannot set" (`StudioProvider.tsx:2313-2317`).

**The studio's path.** The project bar's leading control: "Library" / "Back to the Library" (`EditorPage.tsx:4370`, `closeDocument`), "Back to Deliverables" (:4375), "Back to “[title]”" (:4386); View ▸ Back carries the same name (`commands.ts:2148-2151`). File ▸ "Close" (:1232-1238) — no key, because ⌘W never reaches a page. Closing the tab with unsaved edits: the browser's dialog, and a crash copy is written first (`StudioProvider.tsx:2318-2328`); reopening offers it back (`PreferencesWindow.tsx:541-545`). 1 step.

**Counts.** 1 against 1. **The difference.** None. **Invented.** None. **Gaps.** G2 (J2) sits on this road: leave a project with no documents and it cannot be entered again.

### J17 — Deliverables: shot list, on-screen text, quote cards, captions, translations, pronunciation, shorts export, teaser post

**The precedents' paths.**
- The shot list: "a numbered table grouped by scene with an optional thumbnail column and drag-to-reorder (StudioBinder, Boords, classic templates)"; "StudioBinder exports a shot list as a labelled PDF for the crew" (corpus, `research/shot-lists-av-scripts-and-paper-edits.md` 2026-08-21 and `research/handoff-packet-naming-conventions.md` 2026-08-23). No numbered StudioBinder help path is carried — "no words given" for the steps.
- Captions and translations: YouTube "supports unlimited caption-language tracks"; the source is "always shown beside/paired with target, per cue" (Amara; Crowdin, Lokalise, Phrase, Weblate; Trados, memoQ, OmegaT — corpus, `research/transcripts-captions-and-translation.md`, 2026-08-20/21). "Add a language" as a curated BCP 47 picker: YouTube Studio, Amara (`DeliverablesView.tsx:39`).
- Pronunciation: "term + respelling with CAPS-for-stress + optional IPA, never IPA-first" (BBC Pronunciation Unit, AP); the trade also puts the pronouncer "INLINE in parentheses at first mention" in copy read aloud (corpus, `research/pronunciation-guides.md`, 2026-08-21).
- A view's header: VS Code's Panel UX guideline — "title plus a toolbar, nothing else"; "no tool prints a standing explanatory paragraph under a title" (corpus, `research/view-headers-and-standing-explainers.md`, 2026-08-21).

**The studio's path.** 1. The Navigator's "Deliverables" row (`projectTreeModel.ts:340`; View ▸ "Deliverables" `commands.ts:2433`) → the overview, one row per node with its blurb (`DeliverablesView.tsx:348`). 2. A row → its page (`Head`: title and a help link, :286-296). 3. The file: "Download CSV" and "Download a readable page" (:455-456, shot list); Captions: the language `<select>` (:679), "Download the untimed draft" (:695-696); Translations: "Add a language…" (:1020-1029), "Nothing here yet. Add a language, then write the script in it, paragraph by paragraph." (:1127), "Mark reviewed" (:1203); Pronunciation "Download CSV" (:1299); Shorts export "Download CSV" (:1471). Way back: "Back to Deliverables" (`EditorPage.tsx:4375`).

**Counts.** 2 to a page, 3 to a file; StudioBinder's export: no steps published to count.

**The difference.** The table, the per-language pane and the pronunciation entry all match their precedents. Two things do not. The Captions page draws its own header and prints `node.blurb` under the title as a standing paragraph (:663) — the class the corpus found no tool ships, and which the shared `Head` (:286-296) already dropped. And the pronouncer lives only in the list: the teleprompter "never reads `deliverables.terms` at all" (corpus 2026-08-21; not re-checked in the prompter this pass) where the trade also reads it inline at first mention. **Invented.** I5: the standing blurb under the Captions title (`DeliverablesView.tsx:663`). **Gaps.** G8 (to verify): no pronouncer where the script is read aloud.

### J18 — The preview

**The precedent's path.** A player's control set: "Play/pause · Mute · Volume control · Progress bar · Skip ahead · Go fullscreen" (MDN, "Cross-browser video player", https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/cross_browser_video_player, corpus read 2026-08-22) plus YouTube's CC toggle and settings gear; every real player swaps an icon and never prints "Play" as text (Plyr `CONTROLS.md`, Video.js `play-toggle.js`, corpus read 2026-08-22). Sizes: YouTube's "Change video player size" names Default / Theater / Full screen / Miniplayer, no pixel numbers (https://support.google.com/youtube/answer/6052392, corpus read 2026-08-22). Speed: 0.25x–2x named steps (https://support.google.com/youtube/answer/7509567, corpus read 2026-08-23). Path: press play; press the gear for a row; press CC; press full screen — 1 step each.

**The studio's path.** The rail's "Preview" (`EditorPage.tsx:5066-5100`; View ▸ Preview, `commands.ts:2219-2339`) → `PreviewLens.tsx`: Play/Pause (:484), the seek bar (:499), Captions (:517), the settings rows (:532; overlays, frame, language, size Small / Medium / Theater / Full), Full screen (:615); the elapsed time carries "~" (ADR 0051).

**Counts.** 1 against 1.

**The difference.** Matched. The gear is one flat level where YouTube's Subtitles row nests (the studio's own no-submenu rule, `ContextMenu.tsx`). "Small" and "Medium" are not YouTube's words — recorded by the corpus's fourth pass, carried on role. **Invented.** None. **Gaps.** None.

### J19 — The teleprompter

**The precedents' paths.** Elgato Prompter's Text Mode panel: Font Size, Scroll Speed, Auto-loop, Reading Position, Highlight, Constant mode / Voice Sync (https://help.elgato.com/hc/en-us/articles/25112273601549-Elgato-Prompter-Text-Mode, corpus read 2026-08-22, search-aggregated; the page refuses a direct read). Teleprompter Pro's settings: a countdown timer "up to 30s", a Cue Indicator, Show Clocks, Hide Controls While Scrolling (https://guide.teleprompterpro.com/teleprompter/settings/, corpus read 2026-08-23). The keys across apps: Space play/pause, arrows for speed, Esc back to top (corpus 2026-08-23). Play/Pause are icons; "Restart" is its own control (Plyr, corpus read 2026-08-27). Mirror exists "SOLELY to compensate for a physical beam-splitter" in all four apps that ship it (corpus 2026-08-23).

**The studio's path.** The rail's "Teleprompter" (`EditorPage.tsx:5066-5100`; greyed for a format not read aloud: "This format is not read off a prompter.") → `TeleprompterLens.tsx`: Play / Pause with the countdown numeral on the face while it runs (:828-841), "Restart" (:845), the type size (:854-870), the settings — Cue line, Countdown before play, Speed as a multiplier (:926-975), the readout (:1058); "Breath mark" from the Markers menu (`commands.ts:1917`; :212).

**Counts.** 1 against 1.

**The difference.** Matched, including the two deliberate refusals the corpus grounds: no mirror; speed as a multiplier over the measured pace rather than a bare dial. The countdown's face is the numeral — the eighth pass's corrected form, now shipped. **Invented.** None. **Gaps.** None.

### J27 — The keyboard: the palette, the keys, the menus

**The precedents' paths.** The APG's menubar, toolbar and dialog contracts (https://www.w3.org/WAI/ARIA/apg/patterns/menubar/, corpus read 2026-08-20/26). VS Code: "Keyboard Shortcuts as ITS OWN dedicated editor (`Preferences: Open Keyboard Shortcuts`)" (corpus read 2026-08-22). Scrivener's published key list (https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts, corpus read 2026-08-20). Browsers reserve accel+W/T/N and never dispatch them (https://bugzilla.mozilla.org/show_bug.cgi?id=1052569, corpus read 2026-08-20). WAI-ARIA 1.2: `aria-keyshortcuts` names keys "that an author has implemented".

**The studio's path.** ⌘K → the palette (`CommandPalette.tsx:209-236`; View ▸ "Command palette" `commands.ts:2774`; the shell behind it is `inert`, :149-150). Preferences ▸ Shortcuts: every key the registry claims, with "Find a shortcut" (J25). Help ▸ "Menus, keys and right-click" (`helpContent.ts:1159-1184`): "Preferences > Shortcuts lists every key the studio claims. It shows them; it does not rebind them." The guards: "one key, one command" (`shortcuts.test.ts:177`) and no browser-reserved chord (:242-259).

**Counts.** 1 to the palette; 2 to the list.

**The difference.** No rebinding, where VS Code and Scrivener (through System Settings) allow it — a recorded limit. ⌘, is kept though contested (J25). **Invented.** None. **Gaps.** None.

### J28 — On a phone

**The precedents' paths.** Descript ships no mobile editor: its "mobile presence is capture/light-review only" (corpus read 2026-08-25). Figma: "It's not possible to edit Figma Design files... using the mobile app" (https://help.figma.com/hc/en-us/articles/1500007537281-Guide-to-the-Figma-mobile-app, corpus read 2026-08-25). Scrivener iOS keeps Binder / Editor / Inspector, the Inspector "summoned by a long-press on a document, or a tap on an 'i' icon" (https://www.literatureandlatte.com/blog/get-to-know-scrivener-for-ipad-and-iphone, corpus read 2026-08-25). Notion mobile: four tabs, Home, Search, Inbox, Create (https://www.notion.com/help/workspaces-on-mobile, corpus read 2026-08-25). Apple: "use between three and five tabs on iPhone" (HIG, Tab Bars, corpus read 2026-08-25). Google Docs mobile: the "⋮" holds the File menu (corpus read 2026-08-25).

**The studio's path.** On app.katibstudio.com, a phone-shaped screen meets one line — "Katib Studio needs a bigger screen." / "استديو الكاتب يحتاج شاشة أكبر." — and one button, "العربية" / "English" (`SmallScreenGate.tsx:60-81`; only a build with `VITE_SMALL_SCREEN_GATE=1` gates, :46; ADR 0150). Under the gate (dev, e2e, the mobile build, ADR 0110): at 600px (`useCompactShell`) the shell becomes a tab bar "Workspace areas" — Write / Navigator / Inspector / Shelf (`MobileTabBar.tsx:32-35, :45`) — and one "Menu" holding File / Edit / Insert / Markers / View / Help (`MobileMenu.tsx:11, :178`).

**Counts.** The wall: 1 screen, 0 routes on. Under it: 1 step to any area.

**The difference.** The wall is Descript's and Figma's posture, by the owner's decision; Figma's page says what the phone can do and the studio's line does not — the owner's ruling is one line, no explanation (ADR 0150 addendum). Under the wall, four tabs sit inside Apple's three-to-five and the menus collapse to one "Menu", the Docs shape. **Invented.** None. **Gaps.** None on the deployed app by decision; the mobile shell is not walked further here (it does not ship).

## Part 3 — The ranking

Distance × how often. Distance: 0 matched · 1 a word or an open point · 2 a step, a control, an invented element or a dead end · 3 a different route. How often: 3 every session · 2 every project or every draft · 1 sometimes or once. Counts are steps, before → after; "same" where the path already matches.

| Rank | Journey | How often | Distance | Score | Counts before → after | What differs |
|---|---|---|---|---|---|---|
| 1 | J22 The library: rename, duplicate, delete, Trash | 3 | 2 | 6 | delete 4 → 2; duplicate none → 2; rename 4/3 same; Trash 2/3/2 same | I3, G5, G6; "Delete…" against "Move to trash" |
| 1 | J2 Coming back | 3 | 2 | 6 | 2 → 2 | G2: an emptied project never opens again |
| 3 | J10 Takes | 2 | 2 | 4 | add 2 → 1; switch 1 same; remove 2 → 1 | I4; + and − a menu away from the stepper |
| 3 | J29 Adding and deriving a document | 2 | 2 | 4 | 4 → 3 | the derive submenu two levels deep (Apple: one) |
| 3 | J17 Deliverables | 2 | 2 | 4 | 2/3 same | I5; G8 (verify) |
| 6 | J4 Importing older writing | 1 | 3 | 3 | 13 (10) → 3-4 | I1, I2, G3, G4 — the largest single distance found |
| 6 | J9 Sections | 3 | 1 | 3 | add 2 → 1 (a key); the rest same | two words in the tray; the split rule unstated; no add key |
| 6 | J14 Find and replace | 3 | 1 | 3 | same | no key opens Replace |
| 6 | J15 Focus and the read lenses | 3 | 1 | 3 | same | Escape; format-greyed rail buttons |
| 6 | J27 The keyboard | 3 | 1 | 3 | same | no rebinding; ⌘, contested |
| 11 | J12 Shorts | 2 | 1 | 2 | mark 2 → 1 (a key) | G7 (verify); ClipsTab in no journey |
| 11 | J16 Packaging | 2 | 1 | 2 | same | candidates' cap; two sections' sources unverified |
| 11 | J20 Hand off | 2 | 1 | 2 | 3 same | a swapped surface, not a panel (recorded, ADR 0050 §4) |
| 11 | J21 Other downloads | 2 | 1 | 2 | 2 same | no PDF, no .docx (roadmap) |
| 11 | J23 Versions | 2 | 1 | 2 | 3 same | no door from the status; "Say what changed" is the Git half |
| 11 | J30 Names and terms, keywords | 2 | 1 | 2 | same | the masthead control reads as assignment |
| 17 | J1 First launch | 1 | 1 | 1 | 5 same; tutorial 3 → 2 | G1 |
| 17 | J3 Each type | 2 | 0-1 | 1 | 2 same | the chooser carries no descriptions |
| 17 | J6 Keeping a copy | 1 | 1 | 1 | 3 / 2-3 same | Back up now on a browser that only downloads |
| 17 | J24 Cuts | 1 | 1 | 1 | 3 same | two words for one act |
| 17 | J25 Preferences | 1 | 1 | 1 | 2 same | ⌘, contested; shows, does not rebind |
| 17 | J26 Help, tutorial, About | 1 | 1 | 1 | 2/1/1 same | G1 |
| 23 | J5 A project copy | 1 | 0 | 0 | 3 same | a drop, open point |
| 23 | J13 Markers | 3 | 0 | 0 | same | deferred to the breakdown and comment records |
| 23 | J18 Preview | 1 | 0 | 0 | 1 same | — |
| 23 | J19 Teleprompter | 2 | 0 | 0 | 1 same | — |
| 23 | J28 A phone | — | 0 | 0 | the wall, by decision | — |
| 23 | J31 Craft | 1 | 0 | 0 | 2 same | — |
| 23 | J32 Leaving | 3 | 0 | 0 | 1 same | G2 lies on this road |
| — | J11 Held Beats | 1 | no precedent | — | — | the corpus's confirmed negative; ADR 0239's work |
| — | J7 The brief · J8 Materials | — | — | — | — | their own passes |

The journey records written (Part 5): the library (J2 and J22, one surface), importing older writing (J4), takes (J10), sections (J9). J29's fix is one menu's shape and needs no journey record; J17's is one header.

## Part 4 — Every invented element and dead end

**Invented (no precedent found for the element itself).**
- I1 — the inline import panel: Project and Format selects, the browser's raw file control ("Choose Files / No file chosen"), "Import files", the per-file results list (`BackCatalogueImport.tsx:50-101`). Precedents import from the OS picker inside the project and land on the result. (J4)
- I2 — "Imported work is marked as having no known source trail." (`BackCatalogueImport.tsx:57`): the studio's own sentence, and jargon by `ai-writing-signs.md`. (J4)
- I3 — the corner confirm "Delete “[title]”? [Delete] [Cancel]" on a reversible move to Trash that already carries Undo (`ProjectRow.tsx:285-288`); the reason recorded for it (permanent delete) ended with ADR 0141. (J22)
- I4 — "Say why: [version]" rows in the Takes stepper's menu (`InspectorTab.tsx:91-100`); Final Draft's menu lists the alternates only. (J10)
- I5 — a standing paragraph under the Captions page's title (`DeliverablesView.tsx:663`, `node.blurb`); no surveyed tool prints one, and the shared `Head` already dropped it (:286-296). (J17)

**A precedent's rule broken, not an invented element.**
- D1 — File ▸ Add document ▸ Add document from Script ▸ [Format]: two submenu levels below the bar, against Apple's "restrict them to a single level"; the corpus refused the same depth for Export on 2026-08-28. Flat siblings, or one row opening a small panel. (J29)
- D2 — two words for one act: "Restore" and "Put back" in the Cuts tray; "Delete…" on the own card and "Move to trash" on the shared card and in File. (J9, J22, J24)
- D3 — no PDF and no .docx where every script tool checked ships both; the roadmap's unscheduled row. (J21)

**Dead ends and missing routes.**
- G1 — no visible door to Help or the tutorial from the library, the state a first-time writer is in; the menu bar is not on that page. (J1, J26)
- G2 — a project emptied by deleting its last document cannot be opened again: "That project has no documents yet. Add one to start writing." names an act whose only routes need the project open (`StudioProvider.tsx:3679`, :3113-3175). (J2, J32)
- G3 — "Import older writing…" is greyed inside a project with "Go back to the Library first." (`commands.ts:1120-1124`): a 13-step round trip for a 3-step act. (J4)
- G4 — after an import, nothing opens what was made; the results stay until Close. (J4)
- G5 — no Duplicate on an own project, while the shared card has one (`SharedProjectCard.tsx:77`); half of a pair. (J22)
- G6 — no right-click on an own card; only the shared card answers one (`SharedProjectCard.tsx:97`). (J22)
- G7 (to verify) — the Shorts lens's empty state, "Mark a moment from the Inspector" (`ReelsLens.tsx:88`), names a place; the act's homes read this pass are the Markers menu and the section row's menu. (J12)
- G8 (to verify) — the pronouncer lives only in the Pronunciation list; the corpus found the prompter "never reads `deliverables.terms`" (2026-08-21), where the trade also reads it inline at first mention. (J17)

**A LEGACY surface in no journey.** `ClipsTab` (the marker list) is mounted by nowhere; the tree's "Shorts to cut" branch is the list (J12). One row of the 40.

**Open points for the main session** (no ruling here).
- Where a project reopens: the first document (today) or the last one worked; no precedent page read states its rule. (J2)
- The rail's format-greyed buttons ("This format does not use Shorts.", "This format is not read off a prompter."): a real rail never greys — hide or grey is a vocabulary ruling. (J15, J12, J19)
- Focus does not leave on Escape (Scrivener, Word and VS Code do; iA Writer does not; ADR 0050 §2's no-global-Escape covered swapped surfaces, not Focus). (J15)
- ⌘, is contested by Chrome on macOS and kept by the owner's A2d call; on that browser the key may not fire. (J25, J27)
- "Cuts" as the tray's name, where Notion, Scrivener and Ulysses say "Trash" and the studio's document Trash already lives in the Library. (J9)
- The masthead's "Keywords" control reads as the place to assign keywords; the corpus's Option 1 makes it read as a filter. (J30)
- Packaging's candidate rows state no cap; YouTube's test takes up to 3. "Arabic rendering check" and "Story spine": precedent claimed in the file (ADR 0082), not verified this pass. (J16)
- What a split does to a section's Held Beats, comments, takes and source links: Scrivener publishes its rule; the studio states none. (J9)
- A key for "Add section after" and for "Mark as a Short" (Descript's "/", Premiere's M): no convention for the first; one for the second. (J9, J12)
- A dropped `.ktb` on the library (Resolve takes a dropped `.drp`). (J5)
- "Back up now" on Firefox and Safari does a download; the row could say so or grey with the reason. (J6)
- Google Docs opens the history from the save status ("Last edit"); the studio's three doors are Properties, File and the tree. (J23)
- Not read this pass, so "not found" stands in the walks: Scrivener's Add and Interactive Tutorial pages; every kb.finaldraft.com page (403); the Notion Help & Support panel's own address; Literature & Latte's Keywords page; the style-sheet sources behind Names and terms.
- The mobile shell under the wall was not walked (it does not ship; ADR 0150).

## Part 5 — The journey records

Written to `journeys/`: `the-library.md` (J2, J22), `importing-older-writing.md` (J4), `takes.md` (J10), `sections.md` (J9). Each lists the screen records it needs; `—` marks a record that does not exist yet, with the name proposed.

---

_2026-09-25, the main session: this pass walked the code only; no agent may open a browser (ADR 0222 §9). The same evening the owner found sections broken on screen: "sections are not smooth at all and they overflow and arabic section title has a padding on the right". J9's rating ("counts same") does not stand; step counts can match while the screen breaks. Sections are walked again, in the browser by the main session and in a grounding pass in both languages (`scratchpad/sections-journey-brief-2026-09-25.md`), and J9's journey record (`journeys/sections.md` in the pass's folder) waits for that pass instead of being filed. Every journey here was walked in English only; a second pass walks an Arabic project end to end._
