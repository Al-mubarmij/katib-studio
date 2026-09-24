Opus 5.5

# Surface audit: the LEGACY list against established patterns

Read-only audit, 2026-09-24 to 2026-09-25, at HEAD `35b23019` on `main`. It checks the 41 rows of `LEGACY` in `apps/studio/src/app/precedents.test.ts`, and the writer-facing surfaces that list misses, against ADR 0237: a screen copies an established pattern, its layout and its words taken from published UI and UX sources. Paths are under `apps/studio/src` unless they start with `apps/`.

No file in the repository was changed. While it ran, another session was writing new pattern records under `docs/studio/reference/patterns/` (untracked) and changing `packages/core/src/export.ts` and `docs/studio/reference/INDEX.md`; this audit did not touch them, and some of those records (sharing) may already answer rows below.

## How it was done

- Ten auditors (Opus 5.5, each reporting its model name) took disjoint groups of files. Each read the code, including the whole render path, plus a dump of every string the file shows in its markup, and followed the words into the constants they come from (`app/commands.ts`, `app/contextMenus.ts`, `pages/help/helpContent.ts`, the packs). The main session wrote Part 11 (surfaces outside `apps/studio`) and checked a sample of the findings against the code (listed below).
- Sources are design systems' pattern pages (Apple HIG, GOV.UK, WAI-ARIA APG, Carbon, PatternFly, Material, Microsoft's Win32 guide, Polaris), products' own help pages that show the screen (Google Docs and Drive, Figma, Notion, Scrivener, Descript, YouTube, Kit, memoQ, Frame.io and others), and UX research (NN/g). Each source is marked "fetched" (the page was read) or "search summary only", with its date.
- Limits. The session's web-search allowance (200 searches, shared by all auditors) ran out partway through, so later sources were reached by fetching known addresses. Adobe's help pages refused every fetch (Premiere's Markers panel and Effect Controls, InDesign's Preflight panel rest on the research corpus's leads only). Mobbin and Page Flows need an account and were not reached. Material's pages did not render text. Where a section says "no source found", nothing was within reach; it does not mean no source exists. Nothing was checked in a browser.

## Severity

- **High:** most writers meet it in a normal session, or it is on a main path, and its layout, words or steps differ from the pattern in ways a writer would notice.
- **Medium:** widely seen with moderate departures, or rarely seen with large ones.
- **Low:** rarely seen, or close to the pattern with word differences only.

The table is ranked by severity, then by how many writers meet the surface and how early in a session.

## What holds across the surfaces

1. **No claimed precedent is a pattern.** Every one of the 41 LEGACY files cites a research entry, an ADR or another studio file. Most research entries were built from help pages that say what a feature does, not what its screen shows; some are search summaries; two (`research/inspector-and-properties-panels.md`, `research/empty-states-and-honest-absence.md`) carry no web address at all; `research/view-switchers-and-window-chrome.md` answers a different question. Several head comments are wrong on the facts they cite: VS Code's Problems panel does show a Quick Fix on a row (FindingsPanel says it does not); Google Docs' spelling suggestion says "Change" and "Ignore", not "Accept"; VS Code puts its layout toggles in the title bar, not the status bar (EditorPage `:5860`); the toolbar's colour order is Word's, not Docs'.
2. **The video type's chrome shows on every project type.** The "Promise" strip in every project's title row, with a sentence sending non-video writers to a Packaging page they do not have (`PromiseStrip.tsx:46-85`, rendered unconditionally from `ProjectBar.tsx:221`; confirmed in the code). The runtime line on every Brief. The toolbar's on-screen text, quote card, shot list and pronunciation buttons, greyed on other types with a reason that is false there. "The script" in a type-neutral studio (MaterialReader, Captions, Brief). This breaks ADR 0002 and ADR 0222 §7 (availability is data per type).
3. **Greyed, never hidden, where the published patterns hide.** Apple HIG and Microsoft's menu guide both say a context menu leaves out unavailable items and shortcuts; the studio shows both (ADR 0033, ADR 0047, which cite no source for this). Greyed reasons are full sentences inside tooltips, where every source puts a short label. The tooltip has `pointer-events: none` (`shared/tooltip.css:32`), so it vanishes when the pointer moves onto it, which fails WCAG 1.4.13 (confirmed in the CSS).
4. **Standing sentences where patterns state a fact.** Explainers and reassurances sit under fields and over pages: "Every time here is an estimate (~)…" under the Preview, "a rough proxy", "Nothing here changes unless you change it.", "Local to … never change your script.", a note under nearly every Packaging field, a paragraph on every Deliverables row. None of the fetched sources prints lines like these; the studio's own `research/view-headers-and-standing-explainers.md` argues against them.
5. **Standard acts under the studio's own words.** "Remove" for Delete (comments), "Erase" for Delete forever (Trash), "Delete…" for Move to trash (library), "Decline" for Deny (share requests), "Paper" and "Ink" for Light and Dark, "Restore" and "Put back" for one act (Cuts), five labels for drawing again in Ideate, six ways to say download on the deliverables pages, "Set aside", "Park a worry", "Add a Project Copy (.ktb)…".
6. **Standard pieces missing.** No Cut, Copy, Paste or Select all anywhere in the menus (confirmed: none in `app/commands.ts`). No keyboard control in the Preview (Space, K, J, L, F, C). No full screen in the Teleprompter. No sort or grid/list view in the library, no "Empty trash" or search in Trash. No whole-word search in Find, and Arabic typed without harakat misses the same word written with them. No "Add Email" or reordering in Sequence.
7. **Things placed where the patterns do not put them.** Panels opened from buttons in the status bar; the Trash as a card under the project grid; Help and Preferences as modal windows that hide the work; the Preview and the Teleprompter replacing the page; the prompter's speed and mirror inside a settings gear; a research material's keywords and links never drawn on its words (its body is a plain text box).
8. **The guard cannot see most of this.** Its suffix net walks `pages/` for files ending in View, Lens, Window, Page, Panel, Dock, Reader or Tab. It misses `MenuBar.tsx`, `ContextMenu.tsx`, `FindReplaceBar.tsx`, `MobileMenu.tsx`, `MobileTabBar.tsx` (it ends in "Bar"), `ProjectBar.tsx`, `ProjectTree.tsx`, `PromiseStrip.tsx`, `TimelineLanes.tsx`, everything in `app/`, `shared/` and `features/sharing/`, and all of `apps/share` (the emails and the reader's link). Its word check cannot read constants, so the whole command vocabulary (six menus, four context menus, the palette, the phone menu, Help's text) is outside it: listed today, `MenuBar.tsx` would be checked for three strings, "✓", "▸" and "Main menu".

## Found in passing (not pattern questions; each from reading the code)

- The Teleprompter's control bar hides while playing with `pointer-events: none` and relies on `:hover` to return (`pages/editor/teleprompter.css:341-352`); an element that ignores the pointer takes no hover, so a mouse user likely cannot bring back Pause. Not checked in a browser.
- The Editor handoff page prints the script words a quote card sits on (`deliverables/HandoffView.tsx:204`, `note.anchor.quote`), while the exported file prints the card's own quote. The page does not match the file it previews.
- The readiness report can print internal ids: "Format “{format.id}” does not declare Deliverable Set “{recipe.id}”." (`packages/core/src/publish.ts:2349-2353`).
- "Restore saved layout" is greyed with a reason naming "Save this layout"; the row is called "Save current layout". "Import older writing…" in the editor's menu bar can never run there.
- `KeywordField.tsx` uses the native `disabled` attribute, so its greyed reason can never show. The back control on Trash reads "Library" but is named "Back to your projects" (WCAG 2.5.3). `shared/PathSeparator.tsx` reads its "›" aloud as "and then".
- `pages/editor/Binder.tsx` and `pages/editor/ClipsTab.tsx` are not mounted anywhere (ClipsTab since commit `fcf55648`, 2026-08-16); ClipsTab still sits in the guard's lists.
- Help still carries an entry for "Stop sharing", which ADR 0236 removed.

Checked by the main session against the code: the library's three strings, the Promise strip's unconditional render, the tooltip's `pointer-events: none`, the teleprompter bar's hover rule, the missing clipboard commands, the context menu's greyed rows and shortcuts, Findings' Run button, the Editor handoff's quote, and the internal-id refusal (found at `publish.ts:2349-2353`, a few lines from where Part 9 places it). Line numbers elsewhere may drift by a few lines.

## Ranked table

| # | Surface | Pattern | Severity | Gap |
|---|---|---|---|---|
| 1 | `pages/library/LibraryPage.tsx` (with SearchResults, BackCatalogueImport): the library | A document app's home (Figma file browser, Word's Open, Docs home; PatternFly card view; NN/g empty states) | High | The product name as the heading, two import buttons with file extensions in them, a Trash card under the grid, an empty state with no button, no sort or view controls. |
| 2 | `pages/editor/EditorPage.tsx`: the writing workspace | Scrivener's three-pane window; Apple split view with an inspector; VS Code's panel | High | The docks match Scrivener, but the buttons that open them and switch views sit in the status bar, and the middle can be swapped for nine other pages. |
| 3 | `pages/editor/MenuBar.tsx` (words in `app/commands.ts`): the menu bar | The standard document menu bar (Apple HIG, Microsoft's menu guide, Google Docs) | High | No Cut, Copy, Paste or Select all; formatting under Edit; Insert and Markers before View; a third of the rows in words no product uses. |
| 4 | `EditorPage.tsx` status bar | Word's status bar; Scrivener's footer; VS Code's status bar | High | Two clocks, the save state and 13 unlabelled buttons, four of which open panels every source opens from the top. |
| 5 | `pages/editor/ProjectBar.tsx`: the title row | Apple toolbar; Docs' title with its save status | High | A type label and the video's Promise strip on every project type; "Hand off" leaves for another page. |
| 6 | `pages/editor/PromiseStrip.tsx`: "Promise" | None; nearest a plain title bar | High | An invented line with an instruction sentence on every project, pointing non-video types at a Packaging page they do not have. |
| 7 | `pages/editor/canvas/FormattingToolbar.tsx` | Google Docs' toolbar with an overflow (Win32, Fluent, PatternFly) | High | Docs' shape in front, then five invented video buttons and a chain link that is not a hyperlink, greyed on other types with a false reason. |
| 8 | `pages/editor/ProjectTree.tsx`: the project tree | Scrivener's Binder, VS Code's Explorer, Word's Navigation pane | High | Pages, documents, outline, comments and panel-opening rows mixed four levels deep; almost nothing can be renamed, added or removed there. |
| 9 | `pages/editor/InspectorTab.tsx`: the Inspector, whole | Scrivener's Inspector; Figma's Design panel | High | Ten cards about two things (the section, the whole document) in one scroll; two of them fold. |
| 10 | `pages/editor/ContextMenu.tsx` (words in `app/contextMenus.ts`) | Context menu (Apple HIG, Microsoft's menu guide) | High | Greyed rows and shortcuts that both sources leave out, 16 rows, no Cut, Copy or Paste. |
| 11 | `pages/library/ProjectRow.tsx`: a project card and its menu | A file tile with a ⋯ menu; delete to Trash with Undo (Figma, Drive) | High | "Delete…" and "Leave…" where Figma and Drive say "Move to trash" and "Remove", and a "Delete?" question before an Undo that already covers it. |
| 12 | `pages/editor/FindingsPanel.tsx`: Findings | Word's Editor pane, Grammarly's sidebar, VS Code's Problems | High | Comments, promises and broken links mixed with check results, plus a query form and a Run button. |
| 13 | `InspectorTab.tsx` Comments card | Google Docs' comments; Scrivener's Comments & Footnotes | High | Invented "Attached"/"Detached" lines and an always-open field; no time, "Remove" for Delete, this section's comments only. |
| 14 | `pages/editor/publish/PublishView.tsx`: Hand off | Scrivener's Compile; Premiere's Project Manager; Docs' Download | High | A long page of the studio's own words ending in "Make the folder", where export tools show one window with contents, a format and one button. |
| 15 | `PublishView.tsx`: "Before you hand off" and "What's ready" | InDesign's Preflight panel; GOV.UK task list | High | Sentences that name a problem but cannot take the writer to it, doubled by a second list of the same facts. |
| 16 | `pages/share/ShareWindow.tsx`: Share | Google Docs' share dialog (Figma's request list) | High | Docs' frame, but the first-share note, the always-open Requests block, Leave and five sentences are the studio's own. |
| 17 | `pages/editor/VersionHistoryPanel.tsx`: Version history | Docs' version history panel | High | Docs' words in the studio's layout: a naming bar on top, named versions pulled out, actions in the row instead of a menu and Restore at the top. |
| 18 | `pages/editor/packaging/PackagingView.tsx`: Packaging | YouTube Studio's upload Details page with Yoast's preview | High | YouTube's fields in the studio's order, with "Chosen"/"Choose 2" option lists and a note under nearly every field. |
| 19 | `pages/editor/materials/MaterialReader.tsx`: the research page | Scrivener's Research with its Inspector; Ulysses' material sheet; Readwise Reader | High | A form with a plain text box and lists stacked below; marked and linked words are never shown in the text. |
| 20 | `MaterialReader.tsx`: the Materials pane | Scrivener's Copyholder and Project Bookmarks | High | A stack of editable accordions with an All/Used/Unused filter, where the pattern pins one reference beside the draft. |
| 21 | `MaterialReader.tsx`: keywords on a passage | Highlight and tag at the selection (Dovetail, Readwise, Zotero's reader) | High | Keywords added from a bar under the whole text, never shown on the words, listed A to Z. |
| 22 | `InspectorTab.tsx` Takes card | Final Draft's Alternate Dialogue; Scrivener's Snapshots | High | The "x of y" switcher moved from the text into the dock, with invented extras: "Say why", "Removed", "Lost their place", "Use here". |
| 23 | `pages/editor/Shelf.tsx`: the bottom shelf | VS Code's Panel | Medium | The panel's frame without Maximize, holding checks and a sentence strip no writing tool puts at the bottom. |
| 24 | `EditorPage.tsx` project stage | Scrivener's editor header history; VS Code's editor tabs | Medium | Brief, Packaging and the rest hide the writing, with one back button and no tabs or history. |
| 25 | `shared/Tooltip.tsx` | APG, Carbon and Win32 tooltip; WCAG 1.4.13 | Medium | Vanishes when the pointer moves onto it (fails 1.4.13) and carries full greyed-state sentences. |
| 26 | `shared/StudioWindow.tsx`: every window's frame | APG modal dialog; Apple HIG modality | Medium | Meets the APG dialog, but makes every window modal, Help and Preferences included. |
| 27 | `pages/editor/NavigatorDock.tsx`: the left dock | VS Code's side bar; Scrivener's Binder | Medium | An invented "×" on Cuts, a section that appears only when a row opens it, no header actions. |
| 28 | `pages/editor/PropertiesPanel.tsx`: the right dock | A macOS inspector (Scrivener, Final Cut, Figma) | Medium | The dock is "Properties" and its first tab "Inspector"; the Craft tab says nothing about the selection. |
| 29 | `pages/editor/canvas/FormatMarkControls.tsx` | Word's Font group, split-button colour pickers | Medium | No "No Color" row, an "E" emphasis button no editor has, tooltips "Bold — ⌘B". |
| 30 | `pages/editor/canvas/ProseCanvas.tsx`: the page | A word processor's page; Notion's "+"; NN/g empty states | Medium | A standing "Add section" button at the foot of every page; an empty document cannot be typed into. |
| 31 | `pages/editor/FindReplaceBar.tsx`: Find and replace | VS Code's find widget; Docs' and Word's dialogs | Medium | Match case only: no whole word, no pattern, no Ctrl+H; Arabic without harakat misses the word with them. |
| 32 | `app/CommandPalette.tsx` | VS Code's Command Palette; Figma's actions | Medium | Scores matches but never sorts by the score; nothing on the library shows it exists. |
| 33 | `InspectorTab.tsx` Document card | Scrivener's Metadata; Ulysses' Goals | Medium | A metadata block plus a runtime-target calculator and four standing explanations. |
| 34 | `InspectorTab.tsx` Section card | Scrivener's Metadata pane | Medium | Close, except the Short mark is a pair of worded buttons. |
| 35 | `InspectorTab.tsx` Sources card | None; nearest Scrivener's Bookmarks | Medium | Invented link-state words and four worded buttons on every row. |
| 36 | `InspectorTab.tsx` Promises card | None; nearest an open/resolved list | Medium | Five invented sub-lists. |
| 37 | `pages/editor/KeywordField.tsx` | A tag input (Material chips, Carbon tags) | Medium | Press "+ keyword" before typing; its greyed reason can never show. |
| 38 | `pages/editor/ManuscriptMasthead.tsx`: the keyword filter over the page | None; nearest a filter count | Medium | A keyword filter over prose with its count, which no source shows. |
| 39 | `pages/help/HelpWindow.tsx`: Help | An app's help book (Apple Help menu, Figma's Help and resources) | Medium | A modal "Studio help" that hides the page; its first page points to a File menu the library lacks; an entry for the removed "Stop sharing". |
| 40 | `pages/preferences/PreferencesWindow.tsx` | A settings window (Apple HIG, VS Code) | Medium | Panes headed differently from their tabs; "Paper" and "Ink" for Light and Dark; a sentence on every choice. |
| 41 | `pages/library/TrashPage.tsx` with `TrashCard.tsx`: Trash | A file browser's Trash (Drive, Figma, Notion) | Medium | "Erase" for Delete forever; no search and no Empty trash; its notice names "Saved Lines" and "Library memory". |
| 42 | `pages/editor/CutsTab.tsx`: Cuts | Notion's and Scrivener's Trash | Medium | A trash for one document, reached from a row inside it, with "Restore" and "Put back" for one act. |
| 43 | `EditorPage.tsx` "Added under Deliverables" notices | Material snackbar | Medium | Two- and three-sentence notices where a snackbar says a few words. |
| 44 | `app/AppShell.tsx` | A launch screen with its own header (Figma) | Medium | The library reaches Preferences and Help only by ⌘K. |
| 45 | `pages/editor/MobileMenu.tsx`: the phone menu | Top bar with an overflow sheet (Material 3, Apple) | Medium | The whole desktop menu, about a hundred rows with ⌘ keys and greyed rows, in one sheet; no actions in the bar. |
| 46 | `app/SmallScreenGate.tsx`: the phone wall | None; nearest GOV.UK's service unavailable page | Medium | Says the studio "needs a bigger screen" and stops, even for someone who tapped a share invite on a phone. |
| 47 | `pages/editor/VersionLens.tsx`: the page as it was | Docs' version preview | Medium | No Restore at the top, no way to hide the marks, own words "Read-only" and "Return to manuscript". |
| 48 | `pages/editor/CommentReplies.tsx` | Docs' comment thread | Medium | "Remove" for Delete, every reply an open field, no action items. |
| 49 | `pages/editor/MentionField.tsx`: @ in a comment | @mention in a comment (Docs, Word, Notion) | Medium | An outsider's address shares the whole project at once, which none of the three does. |
| 50 | `pages/editor/canvas/AtMenu.tsx`: @ in the page | Docs' @ smart-chips menu | Medium | Docs' @ behaviour, listing the studio's own acts instead of things to insert. |
| 51 | `features/sharing/react/PeopleHere.tsx`: the faces | Faces and follow (Figma) | Medium | A press jumps once where Figma follows; idle people and link visitors look like everyone else. |
| 52 | `apps/share/src/sharingEmails.ts`: sharing and comment emails | Drive's share and request emails; Home Office email pattern | Medium | "Removed you" and "deleted" emails have no precedent; a request cannot be answered from the email; no help line. |
| 53 | `apps/share/src/pageBanner.ts`, `client/comments.ts`: the reader's link | A review link (Frame.io); Hypothesis; Docs' comments | Medium | Comments pile under each section instead of in a side list; no email asked, no reply. |
| 54 | `pages/editor/PreviewLens.tsx`: Preview | A web player (Plyr, YouTube) in a script-and-preview editor (Descript) | Medium | A real player's bar, but its settings, sizes, missing shortcuts and chapters are the studio's own, and it hides the script. |
| 55 | `pages/editor/TeleprompterLens.tsx`: Teleprompter | A screen teleprompter (Descript, Teleprompter Pro, Elgato) | Medium | Real controls in an invented layout; speed and mirror hidden in a gear; no full screen. |
| 56 | `pages/editor/packaging/PackagingPreview.tsx` | YouTube's preview (TubeBuddy); Yoast's snippet | Medium | A sentence on every tab and safe zone; grey bars where the tools show the channel. |
| 57 | `pages/editor/AdCardLens.tsx`: an ad's preview | An ad platform's live preview (Google Ads, Meta) | Medium | Hides the fields, fixes one placement, and its note shows a repository path. |
| 58 | `pages/editor/SideBySideLens.tsx`: Side by side | A comparison table (NN/g); a CAT grid (memoQ) | Medium | The choice in the column heads, "Why this one" and full-width banners are invented; the heads scroll away. |
| 59 | `pages/editor/deliverables/DeliverablesView.tsx`: overview | GOV.UK task list; Docs' Download; Scrivener's Compile | Medium | A list of outputs with a paragraph each and no status; two rows named differently elsewhere. |
| 60 | `DeliverablesView.tsx`: Shot list | Boords, StudioBinder; Celtx's AV script | Medium | Rows made only from the script; no add, reorder, columns or print. |
| 61 | `DeliverablesView.tsx`: Captions | YouTube's untimed upload; Amara | Medium | Read-only cues under a standing paragraph and a block of norms. |
| 62 | `DeliverablesView.tsx`: Translations | memoQ's grid; YouTube's Add language | Medium | No row numbers or segment status; adds note, staleness and keep-verbatim controls. |
| 63 | `DeliverablesView.tsx`: Pronunciation | Crowdin's glossary; NN/g on placeholder labels | Medium | Five boxes per term, labelled only by placeholders. |
| 64 | `pages/editor/deliverables/HandoffView.tsx`: Editor handoff | Celtx's two-column AV script | Medium | One column where the AV script puts picture beside words; its quote-card line shows the wrong words. |
| 65 | `pages/editor/brief/BriefView.tsx`: Brief | GOV.UK radios; NN/g on labels | Medium | Radios pre-set to "Not decided yet", long hints, a script runtime line on every brief. |
| 66 | `pages/editor/sequence/SequenceView.tsx`: Sequence | Kit's email sequence editor | Medium | No Add Email, reorder or subject lines; a "Why this one is here" field no tool has. |
| 67 | `pages/editor/RhythmTab.tsx`: Rhythm | ProWritingAid's Sentence Length report | Medium | A graph per section, bars that cannot be pressed, the studio's own words. |
| 68 | `pages/editor/SkimView.tsx`: Skim | Docs' outline; Scrivener's Outliner | Medium | A read-only list that takes over the page under its own name. |
| 69 | `pages/editor/CoverageView.tsx`: Coverage | None; nearest a column in Scrivener's Outliner | Medium | A whole page for one fact per section, also shown in Findings and Materials. |
| 70 | `pages/editor/keywords/KeywordBoardView.tsx`: Keywords | A tag list (WordPress Tags, Obsidian Tags) | Medium | Every keyword an open rename field with its places listed; merge by typing one name over another. |
| 71 | `pages/editor/terms/TermsView.tsx`: Names and terms | A custom dictionary (Docs, Word) | Medium | Rows of live fields, a "What it is" field, and a project-wide rename no dictionary has. |
| 72 | `pages/editor/TimelineLanes.tsx`: the lanes | A video editor's timeline (Final Cut) | Medium | Rows packed from the left with no shared clock, ruler or playhead. |
| 73 | `pages/editor/TensionStrip.tsx` | None; nearest a per-item bar report | Medium | An invented "likeness to the opening" percentage, "a rough proxy". |
| 74 | `pages/editor/LineageLine.tsx`: "Made from …" | GitHub's fork sync bar; Notion's synced block | Medium | Invented wording, a count of saves, two reassurance lines. |
| 75 | `shared/BasisCard.tsx`: "how this is counted" | Carbon's toggletip; Word's word count | Medium | The trigger looks like plain text; no Escape or click-outside close. |
| 76 | `pages/editor/CraftTab.tsx`: the Craft drawer | Inspector panes (Scrivener); HIG tab views | Medium | A second tab strip inside a dock tab, with invented names. |
| 77 | `CraftTab.tsx`: Constraints and wording rules | A checkbox settings list (HIG); Vale's substitution rule | Medium | Rules, fields and words from no product screen. |
| 78 | `MaterialReader.tsx`: linking draft words to source words | None; nearest Zotero's Add to Note and Show on Page | Medium | The two-step link with its banner and attached/detached states is the studio's own. |
| 79 | `pages/share/NoAccessWindow.tsx`: You need access | Docs' "You need access" | Low | Docs' page paraphrased, without the optional message to the owner. |
| 80 | `features/sharing/react/RolePill.tsx` | Docs' "View only"; Figma's "Ask to edit" | Low | Two products' words side by side; no note to the owner. |
| 81 | `features/sharing/react/ShareButton.tsx` | Share button (Docs' dot, Figma's badge) | Low | Never shows a waiting request. |
| 82 | `pages/about/AboutWindow.tsx`: About | The standard About panel (Apple, Electron) | Low | No version line or credits, in a heavier modal frame. |
| 83 | `app/StudioErrorBoundary.tsx`: the crash screen | GOV.UK "problem with the service" | Low | "Something went wrong", which GOV.UK says not to use; nothing past reloading. |
| 84 | `shared/NoticeToast.tsx` | Material snackbar | Low | Standard; the texts passed to it depart, and the editor stacks several. |
| 85 | `EditorPage.tsx` recovery banner | Word's Document Recovery | Low | Restore or Dismiss without showing the recovered text. |
| 86 | `EditorPage.tsx` "Section removed · Undo" toasts | Material snackbar with Undo | Low | Up to three stack with a count; Material shows one. |
| 87 | `EditorPage.tsx` "Marks" chooser | None; nearest a context menu | Low | A menu on a plain click. |
| 88 | `EditorPage.tsx` "Opening…" | Apple's progress indicator | Low | A word without a spinner. |
| 89 | `EditorPage.tsx` saved layout | Scrivener's layouts; Final Cut's workspaces | Low | One unnamed slot; its greyed reason names a row that does not exist. |
| 90 | `pages/editor/TabStrip.tsx` | WAI-ARIA tabs | Low | Up and Down switch tabs on a horizontal row. |
| 91 | `pages/editor/Resizer.tsx` | APG window splitter | Low | No Enter to collapse; does not name its pane. |
| 92 | `pages/editor/MobileTabBar.tsx` | Tab bar (Apple, Material) | Low | Its "Inspector" tab opens the panel the desktop calls "Properties". |
| 93 | `InspectorTab.tsx` Keywords card | Scrivener's and Ulysses' keywords | Low | A standard list plus a menu of sections sharing a keyword. |
| 94 | `InspectorTab.tsx` "Carried in" | None; nearest a where-used list | Low | A small invented list with a studio heading. |
| 95 | `InspectorTab.tsx` hand-off note | Scrivener's Synopsis and Notes | Low | A notes field with an explainer and a count. |
| 96 | `InspectorTab.tsx` Held beats | Nearest a markers list | Low | Invented words and mixed capitals. |
| 97 | `pages/editor/ProjectNodeView.tsx` | An empty state (NN/g) | Low | Builder words ("declares"), no link onward. |
| 98 | `pages/editor/BoundedList.tsx` | PatternFly's expandable section | Low | "Show fewer" where PatternFly says "Show less". |
| 99 | `pages/editor/ChipRadioGroup.tsx` | Segmented control (Apple HIG) | Low | A segmented control under another name. |
| 100 | `pages/editor/Binder.tsx` | None (not mounted) | Low | Dead code. |
| 101 | `pages/editor/ClipsTab.tsx` | Final Cut's Timeline Index | Low | Not shown anywhere since 2026-08-16. |
| 102 | `pages/editor/ReelsLens.tsx`: Shorts | Scrivener's Scrivenings; the stringout | Low | Read-only parts with stamps and buttons, where Scrivenings is one editable text. |
| 103 | `pages/editor/packaging/CharacterCount.tsx` | GOV.UK character count | Low | "12 characters left of 100." for "You have 12 characters remaining", plus bytes and a source line. |
| 104 | `pages/editor/deliverables/ShortFrame.tsx` | YouTube's Short tile and post | Low | The post follows YouTube's help; no source for the Short frame's layout. |
| 105 | `DeliverablesView.tsx`: Shorts export | YouTube Studio's Details | Low | Help hidden in hover titles; "Opening line" and "Cover line" have no counterpart. |
| 106 | `DeliverablesView.tsx`: Teaser post | YouTube's post composer | Low | Close; the picture is a line of words by design. |
| 107 | `pages/editor/deliverables/ScreenNotesView.tsx`: On-screen text | Final Cut's Basic Lower Third | Low | The list of cards, the hold field and its sentence have no source. |
| 108 | `ScreenNotesView.tsx`: Quote cards | A Final Cut title in the inspector | Low | Three source sentences and a hold sentence have no source. |
| 109 | `pages/editor/RuntimeTargetPointer.tsx` | Win32 supplemental text | Low | A standing note pointing elsewhere, on every Brief. |
| 110 | `shared/WriteBackHint.tsx` | None; nearest Notion's synced block | Low | A reassurance note; its three default sentences go unused. |
| 111 | `shared/BackControl.tsx` | Microsoft's and Apple's back control | Low | A typed "←"; "Library" on screen, "Back to your projects" read aloud. |
| 112 | `shared/helpLink.tsx`: "How this works" | Win32 help links; Polaris FooterHelp | Low | Never names its topic; sits in the header. |
| 113 | `MaterialReader.tsx`: sources list | MoJ "Add another"; Zotero's Creator rows | Low | Move buttons always show; remove is an icon. |
| 114 | `CraftTab.tsx`: Method list | HIG list then detail | Low | Three-line rows with credits, no chevron. |
| 115 | `CraftTab.tsx`: act-structure ruler | None; chips follow HIG segmented controls | Low | No product shows it. |
| 116 | `CraftTab.tsx`: 15-beat sheet | Final Draft's Beat Board | Low | Beats ticked, not written. |
| 117 | `CraftTab.tsx`: scene intention and obstacle | Scrivener's Inspector notes | Low | Two fixed questions kept in Craft. |
| 118 | `CraftTab.tsx`: copy formula checklist | None; nearest HIG's checklist | Low | A checklist for a use no product shows. |
| 119 | `CraftTab.tsx`: "Why you started" | Scrivener's Notes | Low | A notes box narrowed to one purpose. |
| 120 | `CraftTab.tsx`: "Parked worries" | A to-do list (TodoMVC) | Low | Its own verbs ("Park it", "Let it go"), no count. |
| 121 | `CraftTab.tsx`: saved lines | Readwise's Daily Review; Obsidian's Random note | Low | Two headings for the same lines; no way to open where a line was written. |
| 122 | `pages/editor/IdeatePanel.tsx`: "The obvious takes" | No source found | Low | Five numbered fields no product shows. |
| 123 | `IdeatePanel.tsx`: "Draw a prompt" | Oblique Strategies | Low | Matches; the button's words differ. |
| 124 | `IdeatePanel.tsx`: "A lens over your words" | No source found | Low | No product shows it. |
| 125 | `IdeatePanel.tsx`: "Two cards together" | No source found | Low | No product; "Shuffle" is a fifth word for drawing again. |
| 126 | `IdeatePanel.tsx`: "Ways into a subject" | HIG list then detail | Low | The list and its detail inside one card. |
| 127 | `pages/editor/CraftCardBox.tsx` | HIG Boxes | Low | Matches; the drift is in the panels around it. |
| 128 | `apps/share/src/signInCodeEmail.ts`: the code email | The code email (Really Good Emails; Home Office email pattern) | Low | No line for someone who did not ask for the code, and no help line. |

Not rated: `apps/web` (the public site), outside the studio and with its own gate; noted in Part 11. Not audited: `shared/KbdChip.tsx`, `shared/MarkedText.tsx`, `shared/icons.tsx` (no words of their own).

## The sections

One section per surface follows, grouped as the auditors worked. Each gives what the surface is for, what it shows in order with file and line, whether its claimed precedent holds, the pattern with its sources, what the studio has that the pattern does not, what the pattern has that the studio lacks, the severity and the one-line gap. Headings are one level down from the auditors' files.


## Part 1: the sharing and collaboration surfaces, checked against published patterns

This was a read-only audit, done 2026-09-24 to 2026-09-25 at HEAD 35b23019. I read all ten files in full. I also read the places their words come from: the comment card (`pages/editor/InspectorTab.tsx:375-457`), the `@` rows (`app/contextMenus.ts:357-406`, labels in `app/commands.ts`), `pages/editor/versionHistoryModel.ts` and `features/sharing/roleLimits.ts`. I take the earlier audit (`reference/shared-projects-invention-audit-2026-09-24.md`) as read and do not repeat it. This part adds what published sources show. "Fetched" means I read the page on 2026-09-25. "Search summary only" means I saw only a search result's text.

**Limits of this pass.** The session's web-search budget ran out partway through, because parallel agents share it. So I reached only the pages I already had addresses for:
- Word's share and version history pages: no source found. Only Word's @mention page was reached.
- Screen galleries (Mobbin, Page Flows): not reachable without an account.
- A design-system page for a share dialog or a comment thread: none found. The one search hit (uxpatterns.dev) is about social sharing, not inviting people.

So the patterns below rest on the products' own help pages that show the screens, plus one secondary walkthrough (Zapier).

---

#### pages/share/ShareWindow.tsx: the Share dialog

- **For:** The owner or an editor adds people by email with a role, changes or removes access, sets what the link gives, and copies the link. Everyone else sees who has access, and a member can leave.
- **What it shows, in order:**
  - The title "Share “[project]”" (:363), with Close.
  - Before the first share only: "Sharing moves this project to the Katib server. This computer keeps a copy." (:368).
  - If ownership is offered to you: "[Owner] wants to make you the owner of this project." (or "You are asked to become the owner of this project."), then Accept and Decline (:375-387).
  - For the owner and editors only: "Add people by email" and its field (:395-407).
  - "Requests" (:462). Each request shows the name, the email, a role menu, Approve and Decline (:466-487).
  - "People with access" (:498). Each person shows their name, with "(you)" on your own row (:512), their email, and "Pending owner" while ownership waits for them (:515). Then either the plain role word or a role menu: Editor, Commenter and Viewer, then "Transfer ownership" or "Cancel ownership transfer" (owner only), then "Remove access" (:520-534). An address that has not signed in yet is marked "Invited" (:542). While loading: "Loading…"; on failure: "The people with access could not be loaded." (:502-505).
  - "General access" (:566): "Restricted" or "Anyone with the link", plus a role menu for the link. Under it: "Only people with access can open it." or "Anyone signed in who has the link can open it." (:576-594).
  - After Transfer ownership is chosen: "Make [name] the owner?", then "They get an email and must accept. When they do, you become an editor.", then Transfer and Cancel (:602-611).
  - For a member who is not the owner: "Leave". Pressing it shows "You lose access to this project, and it is removed from this computer." with Leave and Cancel (:616-637).
  - The footer: "Copy link" at the start and "Done" at the end (:640-647). The notices are "Link copied." and "The link could not be copied." (:356-359).
  - **The invite view.** From the first character typed until the field is empty: the field, a "Role" menu set to Editor, "Notify people" (:423), "Add a note" (:428), any error, then Cancel and "Send" ("Sending…" while it runs) (:445-452). Everything else hides.
- **Claimed precedent:** Google Docs' share dialog, its roles, "Remove access", the ownership transfer and the request flow, through the grounding (part A §1, §2, §3, §8, §9) and the owner's checkpoint.
  - It holds for the skeleton. Docs' own steps (fetched) name the address field, Viewer, Commenter and Editor, the optional message, the notify box, Send, "General access", "Anyone with the link", "Copy link" and "Done".
  - Under ADR 0237 it is still a citation of a research note built from help pages, not a pattern record. No record exists.
  - The two views and the Requests block had no source when they were built (earlier audit, part 2).
- **Established pattern:** A share dialog: invite by email with a role, the people with access, general access, and copy link.
  - Google Docs, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 (fetched). Its steps: "Enter the email address you want to share with." "Select one: Viewer, Commenter, or Editor." "Optional: Add a message to your notification email. If you don't want to notify people, uncheck the box." "Click Send or Share." "Under 'General access,' click the Down arrow." "Click Copy link." "Click Done." It also says: "there's a dot next to 'Share,' it means you have a share request."
  - Google Docs, "Make someone else the owner of your file": https://support.google.com/docs/answer/2494892 (fetched). The owner picks "Transfer ownership". The recipient clicks Share, then "Accept ownership?", then Accept or Decline. "Cancel ownership transfer" takes it back. "If the pending owner accepts, you're downgraded to Editor."
  - Google Workspace Updates, "Respond to access requests for Google Workspace files more efficiently" (2023): https://workspaceupdates.googleblog.com/2023/06/respond-to-access-requests-for-google-workspace-files-efficiently.html (fetched). Approvers see "a notification dot on the 'Share' button" and "a new banner at the top of the sharing dialog" with a "Review" button.
  - Figma, "Request to edit a file": https://help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file (fetched). "a red badge will appear on the share button in the toolbar". The share modal has "the option to deny or approve the requests", with buttons "Approve" and "Deny".
- **The studio has, the pattern does not:**
  - The first-share note (:368). None of the sources has it; S-12 removes it.
  - Requests as a block that is always open above the people, with a role per request and "Approve" and "Decline" (:460-494). Docs has a dot on Share and a banner with "Review". Figma lists requests in the modal but says "Deny", so "Decline" is neither product's word here.
  - "Leave" and "You lose access to this project, and it is removed from this computer." (:620-633). No fetched page has a leave act.
  - "Anyone signed in who has the link can open it." (:594). Docs says "Anyone who has the link can use your file".
  - "Add people by email" (:395). No source found. Docs' steps give no label ("Enter the email address"). The grounding's Docs field is "Enter a recipient", and Figma's is "Enter email addresses or user group names".
  - "Add a note" (:428). Docs says "Add a message to your notification email". The studio's vocabulary reserves "message" (ADR 0158).
  - "[Owner] wants to make you the owner of this project." with Accept and Decline, shown at the top of the dialog (:375-387). In Docs the recipient opens Share and meets "Accept ownership?".
  - "Make [name] the owner?" with "Transfer" (:602-607). The Docs page names no confirmation step after "Transfer ownership".
  - The sentence "When they do, you become an editor." is backed now, by Docs' "you're downgraded to Editor". That corrects the earlier audit's part 2 row.
  - "Invited" for an address without an account (:542). No source found.
  - "Pending owner" (:515). Docs' prose says "the pending owner" and uses the search `pendingowner:me`. No source found for it as a label in the list.
  - A viewer or commenter sees the list and the link's access, greyed (:517-518, :573). In Docs, a commenter who clicks Share gets a request: "Enter your email address and click Send request" (https://support.google.com/docs/answer/6239515, fetched).
- **The pattern has, the studio lacks:**
  - Docs' dot and "Review" banner, or Figma's red badge, while a request waits.
  - Docs' settings gear. Owners can stop "Editors from changing permissions or sharing files" and stop "Viewers and commenters from downloading, printing, or copying files" (2494822).
  - The requester's own message, shown to the approver. Docs' request email carries "Your message" (https://support.google.com/drive/answer/16722399, fetched).
  - A choice to tell the requester the decision ("Notify" when responding, Workspace Updates 2023).
  - Docs' "Public" option. It is fair to leave out; noted only.
- **Severity:** High. Every writer who shares meets it. The first-share note, the always-open Requests block, the Leave block, the link sentence, and the read-only dialog for viewers and commenters are all things a writer would notice that Docs' dialog does not show.
- **One-line gap:** The frame is Docs' (field, role, Notify, people, general access, Copy link, Done), but the first-share note, the Requests block, Leave, and five sentences are the studio's own.

---

#### pages/share/NoAccessWindow.tsx: You need access

- **For:** Someone opens a shared project's link without access. They ask for access or switch to another account.
- **What it shows, in order:**
  - The title "You need access" (:87), with Close.
  - "Ask for access, or sign in with an account that has it." (:95).
  - "You are signed in as [email]." (:96).
  - Any error (:97-101).
  - The button "Request access" ("Sending…" while it runs) (:102-110).
  - The link "Switch account" (:113-117). It signs out and opens Sign in.
  - Once sent, the text and the button give way to "Request sent. You will get an email if it is approved." (:91). "Switch account" stays.
- **Claimed precedent:** Docs' "You need access" page, with "Request access" and "Switch account" beside the signed-in address, and Notion's "No access" (grounding A §3, §9). When it was built, the grounding had no switch or signed-in line (earlier audit, part 2). The screen's own text, as Google's community thread titles quote it, does have both, so the claim holds better than the grounding showed. It was still not grounded when built.
- **Established pattern:** The "You need access" page.
  - Google, "Learn more about access to Google files": https://support.google.com/drive/answer/16722399 (fetched). A "You need access" message, then: "click Request access", "Optionally add an explanation", "Click Send request". The owner's email carries "Your message" and "An option to notify you of their decision". You are told when you are approved or denied, if the owner chooses to tell you.
  - Google community threads whose titles quote the screen: "You need access Request access, or switch to an account with access. Learn more You're signed in as" (https://support.google.com/docs/thread/203080621, search summary only; the fetch did not render the post).
  - Notion, https://www.notion.com/help/sharing-and-permissions (fetched): "you can select No access on the page to send a request."
- **The studio has, the pattern does not:**
  - "Ask for access, or sign in with an account that has it." (:95). Docs says "Request access, or switch to an account with access." (search summary).
  - "You are signed in as" (:96). Docs says "You're signed in as" (search summary).
  - The request goes on one press (:59-71). Docs puts an optional message, then "Send request".
  - "You will get an email if it is approved." (:91). Docs tells you on approval or denial, if the owner chooses.
  - A window over the studio. Docs shows this as the page itself (earlier audit, part 3).
- **The pattern has, the studio lacks:**
  - The optional message to the owner.
  - "Learn more".
  - A role choice for the request (Viewer, Commenter, Editor) on Docs' newer page. Search summary only: a CliffsNotes page title that pastes the screen text, "…Learn more Viewer Commenter Editor…". The page itself was not reachable (403).
- **Severity:** Low. Only someone who opens a link without access meets it. The shape matches Docs; the words are paraphrased and one field is missing.
- **One-line gap:** Docs' page in the studio's paraphrase, without the optional message to the owner.

---

#### pages/editor/VersionHistoryPanel.tsx: Version history

- **For:** Look through every version of the open document, name one, restore one. In a writer's own project, also name the current draft and say what changed.
- **What it shows, in order:** It is the "Version history" tab of the Properties dock (`PropertiesPanel.tsx:50`).
  - For anyone who may edit: a "Name this draft" field and a "Name this draft" button (:101-112). A blank name becomes "Untitled draft" (:65).
  - "Only show named versions" (:405-408).
  - The problems: "Older versions could not be loaded. Try again." (:312); "The version history could not be loaded." with "Try again" (:411-415).
  - "Named versions" (:421) and its list.
  - Then one heading per day: "Today", "Yesterday", or the date (`versionHistoryModel.ts:88-98`).
  - Each row shows the name if there is one, and the time (:230-237). A shared version adds each editor with a colour dot and their name, or "A deleted account" (:239-247; model :74). A saved version adds "[N] words" (:250) and its note (:252-256).
  - The picked row adds "Name this version" or "Rename this version" (:260), and "Restore this version" (:277). A saved version also gets "Say what changed" or "Edit what changed" (:187), which opens the field "What changed in this version" with Save and Cancel (:161-177).
  - Restore asks "Restore this version? Your current draft stays one Undo (⌘Z) away." for a saved version, or "Restore this version? The page as it is now stays in the history." for a shared one, with Restore and Cancel (:263-275). A restored shared version is named "Restored from [time]" (model :112).
  - "Opening…" (:434).
  - When empty: "No named versions yet." or "No saved versions yet. Each time you save, a version is kept here — or name this draft above." (:437).
  - "Show older versions" (:441-443).
  - For a viewer or commenter, Name and Restore are greyed, with "You can view this project but not change it." or "You can comment on this project but not change it." (`roleLimits.ts:17-19`).
- **Claimed precedent:** Docs' panel (its list by time, "Only show named versions", "Name this version", "Restore this version" and each editor's colour), Figma's and Notion's restore, and After Effects' Properties panel for the dock.
  - It holds for the four Docs labels. Docs' page (fetched) has all four.
  - It does not hold for the rest: the named group pulled to the top, the name-this-draft bar, word counts, notes, and two restore sentences.
  - Docs' page does not say the list itself is coloured by editor. The secondary walkthrough colours the edits in the document, not the list.
- **Established pattern:** A version history side panel next to the version's page, with one timeline, a menu per version, and Restore at the top.
  - Google Docs, "Find what's changed in a file": https://support.google.com/docs/answer/190843 (fetched). "At the top right, click Last edit." "Choose the latest version. You can find who updated the file and their changes." "If you want to find grouped versions, in the right panel, click Expand. To return to the original current version, at the top left, click Back." "At the top, click Restore this version and then Restore." "Next to the version you want to copy, click More and then Make a copy." "Click More and then Name this version." "Only show named versions."
  - Zapier, "How to use Google Docs version history": https://zapier.com/blog/google-docs-revision-history/ (fetched, secondary). Versions are grouped "into arbitrary blocks of time" behind a down arrow. It names the "Show changes" checkbox.
  - Figma, "View a file's version history": https://help.figma.com/hc/en-us/articles/360038006754-View-a-file-s-version-history (fetched). The history is "in the right sidebar". Autosaves are grouped, "click to expand". "Click Show older". Each entry shows "Name of the version, Description of the changes made, The time and date the version was created, The name and avatar of the main contributor". The per-version menu holds "Name This Version, Restore This Version, Duplicate, or Copy link". "Save to Version History" is in the file menu, with ⌘⌥S.
  - Notion, https://www.notion.com/help/duplicate-delete-and-restore-content (fetched): "Version history" from `•••`; "open the desired version and click Restore".
- **The studio has, the pattern does not:**
  - The "Name this draft" bar at the top (:101-112). Docs names the current state from File ▸ Version history ▸ "Name current version" (search summary only, Zapier and Android Police). Figma uses "Save to Version History" in the menu (fetched). Neither has a field in the panel.
  - "Named versions" as its own group first (:418-425). Docs has one list with a filter, and Figma one timeline.
  - The day headings "Today", "Yesterday" and dates. No source found. Docs groups by "blocks of time".
  - "[N] words" on saved rows (:250).
  - "Say what changed" (:187). The nearest source is Figma's "Description of the changes made" on a named version; Docs has none.
  - Name and Restore as buttons inside the picked row (:257-281). Docs puts "More" ▸ "Name this version" beside the version and "Restore this version" at the top. Figma puts both in a menu beside the version.
  - Two restore sentences (:265-267), and the empty line (:437), which is untrue in a shared project (earlier audit #4).
- **The pattern has, the studio lacks:**
  - The "Show changes" checkbox (Docs).
  - Expanding a group of versions ("Expand" in Docs; Figma's grouped autosaves).
  - "Make a copy" (Docs), and "Duplicate" and "Copy link" (Figma).
  - A "More" menu per version.
  - Opening from "Last edit" at the top right (Docs).
  - "Show older versions" does match Figma's "Show older".
- **Severity:** High. It is the one version surface for every project, on the main path. The naming bar on top, the named group pulled out and the actions inside the row differ from Docs and Figma at first sight.
- **One-line gap:** Docs' words in a layout of the studio's own: a naming bar on top, named versions pulled out, and actions inside the row instead of a per-version menu and Restore at the top.

---

#### pages/editor/VersionLens.tsx: the page as it was

- **For:** See the page as it was at the picked version, with what changed marked, then go back.
- **What it shows, in order:** It is a region labelled "Past version" (:171).
  - The kicker "Read-only" (:174).
  - The version's name or date and time as the heading (:175). Under a name, its time (:176).
  - The button "Return to manuscript" (:178-180).
  - The editors, with colour dots and names (:182-191).
  - "Opening…" (:192), or "This version could not be opened. Try again." (:193).
  - "Compared with the page as it is now." or "Changes since [name or time]." (:198).
  - "Who made each change is no longer kept for this version." (:202).
  - The page, read-only. Added words are highlighted, in each person's colour where known. Removed words are struck through (:139-160).
- **Claimed precedent:** Docs shows the picked version in place of the document, each editor's changes in their colour. Figma previews a version in the viewport. It holds:
  - Zapier (fetched, secondary): Docs "automatically highlights any changes made between the selected version and the previous one", and edits by several people are "color-coded".
  - Figma's page (fetched) shows the version in the canvas.
- **Established pattern:** A version preview in place of the document.
  - Docs (190843, fetched): "At the top, click Restore this version"; "at the top left, click Back".
  - Notion (fetched): "click on any past version to see what the page looked like", with "highlights of what changed", then "open the desired version and click Restore".
  - Figma (360038006754, fetched).
- **The studio has, the pattern does not:**
  - "Read-only" (:174).
  - "Return to manuscript" (:179), where Docs says "Back".
  - The sentences at :198 and :202. No source found.
  - The editor list repeated above the page (:182-191).
- **The pattern has, the studio lacks:**
  - Restore at the top of the version view. Docs and Notion put it there. The studio keeps restoring in the side panel only (head comment :21).
  - Docs' "Show changes" to turn the marks off.
- **Severity:** Medium. Every writer who picks a version sees it. The shape is Docs', but Restore is not where Docs and Notion put it, and the words differ.
- **One-line gap:** Close to Docs' version view, but with no Restore at the top, no way to hide the marks, and its own words ("Read-only", "Return to manuscript").

---

#### pages/editor/CommentReplies.tsx: a comment's replies

- **For:** Read and write replies under a comment, and edit or remove your own.
- **What it shows, in order:** It sits inside the comment card in the Inspector's per-section Comments card in the right dock. The card itself shows "Attached" (or "Detached — the original words no longer have one clear place"), the author, the quoted words, the comment in an editable field, "Resolve" or "Reopen", and "Remove" (`InspectorTab.tsx:427-452`).
  - The list "Replies to [comment]" (:117).
  - Each reply shows "[Name] · [date, time]" (:71-78), its text in a field edited in place and saved on leaving it (:79-88), and "Remove" (:90). Remove is greyed with "You can change only your own comments." or the role sentence.
  - While the comment is open and you may comment: a reply field ("Reply to …", with @) and "Reply" (:123-139).
  - A resolved comment keeps its replies but has no field.
- **Claimed precedent:** Docs' comment thread (replies in order with author and time, a Reply field at the foot, resolve closing it), "grounded in part A §10".
  - The citation does not hold: part A §10 is notification settings, not the thread.
  - The shape does hold, from Docs' own page (fetched today).
- **Established pattern:** A comment thread.
  - Google Docs, "Use comments, action items & emoji reactions": https://support.google.com/docs/answer/65129 (fetched). "Click the comment. Click Reply and type your reply. To save, click Reply." "In the top corner of the comment, click Resolve." "click Re-open". "On the comment you want to edit or delete, click More. Click Edit or Delete." Comments sit "in a panel on the right side". An action item is assigned by an @ and "Assign to [name]".
  - Notion, "Comments, mentions & reminders": https://www.notion.com/help/comments-mentions-and-reminders (fetched). Comments sit "to the right of the corresponding text", and threads can be replied to, edited, resolved and deleted.
- **The studio has, the pattern does not:**
  - "Remove" (:90). Docs and Notion say "Delete".
  - Every reply is an open text field, edited by clicking into it (:79-88). Docs edits through "More" ▸ "Edit".
  - The reply field is always shown under an open comment (:123-139). Docs shows it after you click the comment.
  - The thread lives in a per-section card in the dock, not beside the words. Docs and Notion put it at the right of the text.
  - Greyed controls with a hover reason for a viewer (earlier audit #2).
- **The pattern has, the studio lacks:**
  - The "More" menu holding Edit and Delete.
  - A Cancel on a reply.
  - Pictures by the names.
  - Action items ("Assign to [name]").
- **Severity:** Medium. Every writer who comments meets it. The order is Docs', but the words ("Remove"), the always-open fields and the per-section dock placement differ.
- **One-line gap:** Docs' thread order, but with "Remove" for Delete, every reply an open field instead of Edit behind a menu, and no action items.

---

#### pages/editor/MentionField.tsx: the comment field with @

- **For:** In a shared project, type @ in a comment or reply to name a member so they get an email, or to share with a new address.
- **What it shows, in order:**
  - A plain field.
  - In a shared project, an "@" at the start or after a space opens a list labelled "People" (:219) under the field. It lists the project's other members by name (:112) and filters as you type.
  - An address typed after @ that is not a member adds the row "Share with [address]" (:117). For a viewer or commenter that row is greyed, with "Only an editor or the owner can share this project." (:119).
  - Choosing a name puts "@Name" in the text (:175).
  - Choosing "Share with" shares the project at once, as Commenter, with an email (:146). Then comes "Shared with [name]. They can comment." (:157) or "Shared with [address]. They can comment once they sign in." (:162).
  - No match: "No match — press Escape to keep the “@”." (`AtMenu.tsx:301`).
- **Claimed precedent:** Docs' @ in a comment (a list that filters, the name in the text, and an offer to share with someone who has no access), "checked in the grounding's part A §10". Part A §10 has no mention flow (earlier audit #16). Docs' own page, fetched today, contradicts the sharing half: "If you add someone who doesn't have permission to access the file, they can ask you to share the file." The claim does not hold.
- **Established pattern:** An @mention in a comment.
  - Google Docs, https://support.google.com/docs/answer/65129 (fetched): "@" or "+" with a name or email; "They will receive an email notification with your comment"; with no access, "they can ask you to share the file".
  - Microsoft, "Use @mention in comments to tag someone for feedback": https://support.microsoft.com/en-us/office/use-mention-in-comments-to-tag-someone-for-feedback-644bf689-31a0-4977-a4fb-afe01820c1fd (fetched): "Type @ and the first few letters of the person's first or last name and then pick the name you want"; "If they don't already have permission to open the document, you'll be asked to provide that".
  - Notion, https://www.notion.com/help/comments-mentions-and-reminders (fetched): "Type @ followed by the person or group's name. A pop up menu will search for them in real-time." A person without access "will not be notified."
- **The studio has, the pattern does not:**
  - "Share with [address]", which shares the whole project at once, fixed at Commenter, before the comment is even posted (:113-121, :143-163). No source does this. Docs lets the person ask, Word asks the author, and Notion sends nothing.
  - The two "Shared with…" notices (:157, :162). No source found.
- **The pattern has, the studio lacks:**
  - "+" as a second trigger (Docs).
  - Action items (Docs).
  - Word's step of asking the author to give access, where the author can choose.
- **Severity:** Medium. The list of members matches all three products. The "Share with" row is a large departure, met only when an outsider's address is typed.
- **One-line gap:** The @ list is the standard one, but typing an outsider's address shares the whole project at once, which Docs, Word and Notion do not do.

---

#### pages/editor/canvas/AtMenu.tsx: the @ menu in the manuscript

- **For:** In the manuscript, type @ at the start of a word, or over selected words, to link the section to a source or to run an annotating act. The same list component serves the comment field above.
- **What it shows, in order:** A small list at the caret, labelled "Sources and actions" (`contextMenus.ts:405`).
  - One row per material, by title (it links the section to that material). With no materials, "No materials yet" is greyed, with "Add a material in the Navigator first." (`commands.ts:1323-1324`).
  - A rule, then "Add comment", "Add on-screen text", "Add quote card" and "Add to shot list".
  - A rule, then "Keep as-is (do not translate)" and "Add pronunciation guide".
  - A rule, then "Add breath mark" (`commands.ts:1593-1701`).
  - A greyed row prints its reason inside the row (:285-287), and shortcuts sit at the right (:288-290).
  - The list filters as you type. Arrows, Home, End, Enter, Tab and Escape work (:150-186). On a comment, on-screen text or pronunciation row, Tab opens a typed entry in the line (:176-178).
  - No match: "No match — press Escape to keep the “@”." or, over selected words, "No match — press Escape to keep your words." (:299-301).
- **Claimed precedent:** Docs' own @ menu, a caret list that filters as you type with the caret staying in the text, from `research/inline-slash-commands.md`, with the keyboard contract from the APG combobox pattern.
  - The behaviour holds. Docs' page (fetched): "Type "@" anywhere in your document", "To narrow your suggestions, select from the list of suggestions or enter letters, numbers, or symbols."
  - The contents do not hold. Docs' @ inserts smart chips, things placed in the text. The studio's rows are commands, most of them for the video type.
- **Established pattern:** The @ menu in the text (Docs' smart chips).
  - Google Docs, "Insert smart chips in your Google Docs": https://support.google.com/docs/answer/10710316 (fetched). The menu offers people, files, dates and calendar events, places, placeholder chips, building blocks and dropdowns, and inserts "a smart chip". "When you mention another user in a smart chip, they don't automatically get access to your document."
  - The APG combobox pattern is named in the corpus; it was not fetched this pass.
- **The studio has, the pattern does not:**
  - Acts where Docs lists things to insert: "Add quote card", "Add to shot list", "Add breath mark", "Keep as-is (do not translate)".
  - The label "Sources and actions".
  - Greyed rows with their reasons inside the list.
  - The mode over selected words. No source found; the studio's own rule is VS Code's auto-surround.
  - Tab opening an entry in the line.
  - The two empty-state sentences (:299-301). No source found.
- **The pattern has, the studio lacks:**
  - People, dates and files placed in the text as references. The material rows are the nearest thing to Docs' file chips, but they link the section instead of putting anything in the text.
  - Docs' "@" button on a blank line.
  - Insert ▸ Smart chips as the menu route.
- **Severity:** Medium. Any writer who types @ at the start of a word meets it: a handle or an address in a social post, for example. What it holds differs entirely from Docs.
- **One-line gap:** Docs' @ behaviour carrying a list of the studio's own acts instead of Docs' things to insert.

---

#### features/sharing/react/PeopleHere.tsx: the faces

- **For:** See who else is in the shared project now, and press a face to go where that person is.
- **What it shows, in order:** The list "People here" (:20) at the top right, just before Share.
  - Each other person is an initial in a circle, ringed in their caret colour (:24-31). The name shows on hover and is the face's label.
  - A press opens that person's document at their caret, once (:29).
  - Nothing shows in a writer's own project, or while nobody else is there.
- **Claimed precedent:** Docs' and Figma's faces at the top right, and Figma's press-a-face-to-go-there (A §4). It holds in part:
  - Figma's faces at the top right hold.
  - A row of faces in Docs was "not found" in the grounding, and I found no source today.
  - Figma's press follows the person; it is not a jump.
- **Established pattern:** Faces of the people present, and following one of them.
  - Figma, "Present to collaborators using spotlight": https://help.figma.com/hc/en-us/articles/360040322673 (fetched). "Find the person's avatar in the toolbar." "Click on the user's avatar in the menu bar to automatically follow them." "We will display a border around your canvas, in the color of the person's avatar." "To stop following the user, click Stop following at the top of your canvas."
  - Notion, https://www.notion.com/help/sharing-and-permissions (fetched): "An avatar appears faded out if that person is not currently looking at the page."
  - Google Docs, "Anonymous or unknown people in a file": https://support.google.com/docs/answer/2494888 (fetched): "People you didn't invite individually will show as anonymous animals when they're in the file."
- **The studio has, the pattern does not:**
  - A one-time jump on press (:29), where Figma follows.
  - Initials in place of pictures.
- **The pattern has, the studio lacks:**
  - Following, with the coloured border and "Stop following" (Figma).
  - A faded face for someone not looking (Notion).
  - Anonymous animals for link visitors (Docs; S-13).
  - Profile pictures (Figma, Notion).
- **Severity:** Medium. Everyone in a shared project with others present sees it, and the press does something no source describes.
- **One-line gap:** The faces are standard, but a press jumps once where Figma follows, and idle people and link visitors look like everyone else.

---

#### features/sharing/react/RolePill.tsx: View only / Commenting, and Ask to edit

- **For:** A viewer or commenter sees their limit and asks to edit.
- **What it shows, in order:** At the top of the editor:
  - "View only" or "Commenting" (:27).
  - Then "Ask to edit" (:28-30), which sends the request at once.
  - Then the notice "Your request to edit was sent." (:23), or the error.
- **Claimed precedent:** Docs' "View only" and "Commenting" with its request for edit access, and Figma's "Ask to edit" (A §9, search summary then). It holds in part:
  - Docs has "View only" and "Request edit access".
  - Figma has "Ask to edit".
  - "Commenting" as a Docs label: no source found. Docs' page says "Comment" or "Suggest" only.
- **Established pattern:** A role notice with a request control.
  - Google Docs, "Can't edit a file": https://support.google.com/docs/answer/6239515 (fetched). If you can "View only": "Click Request edit access. If you want, add a note to the owner of the file. Click Send request." If you can "Comment" or "Suggest" only: "At the top right, click Share. Enter your email address and click Send request."
  - Figma, https://help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file (fetched): "Ask to edit" in the toolbar, with no note. The owner is told "via email and in-app notifications".
- **The studio has, the pattern does not:**
  - Docs' "View only" beside Figma's "Ask to edit": two products' words side by side.
  - "Commenting". No source found.
  - The notice's words. No source found.
- **The pattern has, the studio lacks:**
  - Docs' optional note to the owner and its "Send request" step.
  - Docs' route for a commenter, through Share.
- **Severity:** Low. Only viewers and commenters meet it. The shape matches Figma's; the words are mixed and Docs' note is missing.
- **One-line gap:** Two products' words side by side, and no note to the owner as Docs has.

---

#### features/sharing/react/ShareButton.tsx: the Share button

- **For:** Open the Share dialog, or sign in first.
- **What it shows, in order:**
  - "Share" (:22) at the top right, before the account corner.
  - Signed out, "Sign in to share" (:22), which opens Sign in.
  - Nothing when accounts are off (:19).
- **Claimed precedent:** Docs' Share at the top right, and, signed out, tldraw's "Sign in to share", from `reference/patterns/sign-in-when-an-app-works-signed-out.md` row 1. Both hold. Docs' page names Share, and the record exists, cites tldraw's source code and carries row 1's words.
- **Established pattern:** A Share button at the top right.
  - Google Docs, https://support.google.com/docs/answer/2494822 (fetched): "If you open a document and there's a dot next to 'Share,' it means you have a share request."
  - Figma, https://help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file (fetched): "a red badge will appear on the share button in the toolbar".
  - tldraw, through the pattern record.
- **The studio has, the pattern does not:** Nothing.
- **The pattern has, the studio lacks:** The dot or badge while a request waits (planned in S-16).
- **Severity:** Low. It is close to the pattern, with one signal missing.
- **One-line gap:** Standard, but it never shows that a request is waiting.

---

### What the published sources add to the earlier audit

1. **Transfer.** Docs' own page backs "When they do, you become an editor." ("If the pending owner accepts, you're downgraded to Editor"). "Cancel ownership transfer" is Docs' exact label. The recipient's words in Docs are "Accept ownership?", which the studio does not use. This corrects the earlier audit's part 2 row.
2. **Switch account and the signed-in line.** They are on Docs' "You need access" screen (search summary, from community thread titles that quote it). The earlier audit's part 2 row said the grounding lacked them, which was true of the grounding, not of Docs. Docs' screen also has an optional message, which the studio lacks.
3. **Requests inside the Share dialog.** This follows Figma's shape: approve or deny in the share modal, a red badge on Share. But Figma's word is "Deny". Docs uses a dot on Share and a banner with "Review".
4. **"Share with…" in the @ list** has no source. Docs lets the person ask, Word asks the author, and Notion sends nothing. Earlier audit #16 is now answered from the sources, not only from the grounding.
5. **Figma's follow** is confirmed on Figma's own help page: a border in the person's colour and "Stop following". That settles earlier audit #9's fix.
6. **Docs' version view** puts "Restore this version" at the top, "Back" at the top left, and "Name this version" and "Make a copy" under "More" beside each version. Figma adds "Duplicate" and "Copy link", and a description on a named version, the one source for the studio's "Say what changed".
7. **A commenter who opens Share in Docs** gets a request form ("Enter your email address and click Send request"), not a read-only list of people.
8. **The @ menu in the manuscript** copies Docs' behaviour but not its contents. Docs' @ inserts smart chips; the studio's lists acts.

---

## Part 2 — the library, the Trash, and the app's own windows

_Read-only audit against established UI patterns (ADR 0237). Files under `apps/studio/src`. Sources marked "fetched" (page read) or "search summary only", each with its date (the pass ran across 2026-09-24 and 2026-09-25)._

#### pages/library/LibraryPage.tsx — the Library (the front door), with SearchResults.tsx and BackCatalogueImport.tsx

- **For:** the first screen with no project open. The writer starts a project, opens one, brings in a copy or older writing, searches everything they have written, and reaches the Trash.
- **What it shows, in order:**
  1. Header, left: the name "Katib Studio" as the page's h1, the symbol under it (LibraryPage.tsx:438-439). No other heading; the old "Your projects" h1 was cut (comment at :432-435).
  2. Header, right, three buttons in a row: "Add a Project Copy (.ktb)…" (:461), "Import older writing (.txt, .md, .docx)…" (:468), "+ New project" (:482); then the account corner (:493). With two project types "New project" opens a menu labelled "New project" listing the types (:500-508); today it creates the one type directly (:397-401).
  3. A search field, shown only once there is writing (:374, :511): placeholder "Search all your writing…" (:521), a clear "×" named "Clear search" (:535).
  4. Import panel, inline on the page when opened (BackCatalogueImport.tsx, placed at :544-552): label "Import older writing" (:53); line "Choose the project and format once. Imported work is marked as having no known source trail." or, with no project, "Older writing is imported into a project. Make a project first, then come back." (:55-57); a "Close" button top right (:60); three fields "Project" (select), "Format" (select), "Files" (the browser's own file input, several allowed) (:64-81); button "Import files" / "Importing…" (:84); results "N imported; M not imported." (:90), one line per file "name — Imported." or the reason (:94), and "Not brought across: …" (:101).
  5. Section label "Projects" with a count (:571-574) and, for a signed-in writer, a toggle button "Shared with me" (:584).
  6. The body: "Loading your projects…" (:590); or "Nothing is shared with you yet." (:592); or "No projects yet — make your first one above." (:595); or a grid of project cards, auto-fill, 16rem minimum (library.css:492-499; the card is its own section below).
  7. While a search of 2+ characters is active, the Projects section and the Trash card give way to a section "Search results" (:557): "Searching…" (SearchResults.tsx:35), "No matches for [query]" (:43), or "N matches for [query]" (:51) over rows of: document title, its project's name (only when there is more than one project), the section's title as an accent stamp, and a snippet (:57-68).
  8. Under the grid, one full-width button card: bin glyph, "Trash", and "Empty" or "N items" (:655-670, :79-82). Hidden only when there are no projects and nothing in Trash (:654).
  9. The one-line notice at the bottom (:676). One notice is this page's own: "“[title]” is no longer shared. It is on this computer only." (:234).
- **Claimed precedent:** three blocks (:5-33). (a) DaVinci Resolve's Project Manager as "the structural match", from `research/startup-and-project-models.md`; that entry's own Resolve quote "reached this pass through the search index of the mirror page, not a rendered read", and the grid/list toggle is "widely reported … not vendor-quoted". It is an analogy about how the app starts (chooser first), not a record of what Resolve's screen shows; Resolve's own screen as the corpus describes it (a grid or list of projects, an "Untitled Project" tile beside New Project) is not what the studio built. (b) The card form: Craft from "multiple current Craft reviews" (search summary level), Heydon Pickering's "Cards" (fetched, holds for the press-anywhere mechanism only), Figma's file browser for "no menu bar" (holds). (c) Trash entry: `trash-and-version-history-patterns.md` Part C fetched Notion, Figma and Drive help pages, and all three put Trash in a sidebar; the studio's "card under the grid" is the entry's own translation, not something any of them shows. Under ADR 0237 none of these is a pattern record; the page is on the frozen list. Verdict: holds for "chooser first, workspace hidden" and for the card's click mechanism; does not hold for the header, the three buttons, the import panel or the Trash card's form.
- **Established pattern:** a document app's home / file browser: a list of places beside the files (Recents or Recent, Shared with me, Trash); a "new" control; the files as tiles or a list, with search, filter and sort above them; an empty state that carries its own create button.
  - Figma Learn, "Guide to the file browser" (sidebar: Account, Search, Recents, Community, Team, Drafts, Browse, Trash…; "The Recents page helps you quickly revisit any files you've opened, as well as files and folders people have recently shared with you"): https://help.figma.com/hc/en-us/articles/14381406380183-Guide-to-the-file-browser — fetched 2026-09-24.
  - Microsoft Support, "Open files from the File menu" (Word's Open screen: "Recent", "Shared with Me", "Browse"; right-click "Remove from list"): https://support.microsoft.com/en-us/office/open-files-from-the-file-menu-97f087d8-3136-4485-8e86-c5b12a8c4176 — fetched 2026-09-24. Google Docs Help, "How to use Google Docs" ("In the top left, under 'Start a new document,' click Blank"): https://support.google.com/docs/answer/7068618 — fetched 2026-09-24.
  - PatternFly, "Card view" (toolbar with search/filter/sort above a gallery of cards, kebab at the card header's top right, click to drill in, empty-state action card): https://www.patternfly.org/patterns/card-view/design-guidelines — fetched 2026-09-24. NN/g, "Designing Empty States in Complex Applications: 3 Guidelines" (status, learning cue, "Provide Direct Pathways for Key Tasks"): https://www.nngroup.com/articles/empty-state-interface-design/ — fetched 2026-09-24.
  - For the import panel: Notion Help, "Import data into Notion" (Settings > Import lists sources by type — "Text & Markdown", "Word", "HTML"… — then a file upload; the pages land in Private and are moved afterwards): https://www.notion.com/help/import-data-into-notion — fetched 2026-09-25; GOV.UK Design System, "File upload" ("Choose file", "No file chosen", error "Select a [file type]", drag and drop): https://design-system.service.gov.uk/components/file-upload/ — fetched 2026-09-25.
  - For search: NN/g, "Search 'No Results' pages" ("Make It Obvious That There Are No Results", "Offer a Path Forward"): https://www.nngroup.com/articles/search-no-results-serp/ — fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - The product name as the page's h1, large, with the symbol under it (:438-439). No source read makes the product's name the page heading; the sources head the list itself (Word "Recent", Figma "Recents", Docs "Start a new document").
  - File extensions inside button labels: "Add a Project Copy (.ktb)…" (:461), "Import older writing (.txt, .md, .docx)…" (:468). No source read puts extensions in a button; Notion's entry is one "Import" (Figma's file-browser import button: no source found).
  - Two separate import buttons beside "New project" (:460-469); the sources have one import entry. "Add a Project Copy" is the studio's own phrase (Resolve's is a right-click "Import", per the corpus).
  - The search field hidden until there is writing (:374, :511); Figma's sidebar carries "Search" at all times (Word's and Docs' search bar: no source read this pass).
  - The empty state points away from itself: "No projects yet — make your first one above." (:595), with no button in it.
  - "Shared with me" as a toggle button in the section head (:578-585); Word's Open screen has "Shared with Me" as a place of its own, and Figma folds shared files into Recents; neither is a toggle chip.
  - The Trash as a card under the grid with a count "Empty" / "N items" (:655-670); Figma, Drive ("On the left, click Trash", https://support.google.com/drive/answer/2405957, fetched 2026-09-24) and Ulysses put Trash in the sidebar, and no source read shows a count on it.
  - The import panel's own steps: choose a project and a "Format" first, then files (BackCatalogueImport.tsx:63-86). Notion asks the type of source, not a studio format, and lets pages be moved afterwards. The line "Imported work is marked as having no known source trail." (:57) is studio jargon. "Import files" is live with no file chosen and does nothing (:41, :83), where GOV.UK shows "Select a file". The panel sits inline on the page with a "Close" button (:60), not a dialog or a page of its own.
  - Search results carry the section title as an accent stamp (SearchResults.tsx:65); the sources have no such element (low).
- **The pattern has, the studio lacks:**
  - A sort control and a grid/list switch (PatternFly's toolbar, fetched; Figma's "Show as grid", search summary only, 2026-09-25); the order is fixed "most recently worked on" (LibraryPage.tsx:194-203).
  - A "Recent" / "Recents" heading or a list by last opened (Word, Figma).
  - A button inside the empty state (NN/g guideline 3; PatternFly's empty-state action card).
  - A drag-and-drop area for import (GOV.UK) and an error when no file is chosen (GOV.UK "Select a file").
  - A way forward on "No matches" (NN/g: edit the query, suggestions); the studio says only "No matches for [query]" (SearchResults.tsx:43).
  - A start row: Docs' "Start a new document" with "Blank" (fetched); Scrivener's Project Templates window, which pairs templates with an "Open Recent" button (search summary only, 2026-09-24; https://scrivenerclasses.com/lesson/starting-scrivener-yep-the-absolute-basics/ was fetched and its text does not name the buttons).
- **Severity:** High. Every writer lands here every session; the header, the three buttons, the pointing empty state and the Trash card differ from every source in ways a writer sees at once.
- **One-line gap:** The front door is a home screen of the studio's own design: a big name for a heading, two import buttons with file extensions in them, a Trash card under the grid, and an empty state with no button, where the file browsers it cites have a top bar, one import, a sidebar Trash, sort and view controls.


#### pages/library/ProjectRow.tsx — a project card and its ⋯ menu (and the shared project's card)

- **For:** one project on the front door. Press it to open the project; use its ⋯ menu to rename, download a copy, leave or delete it.
- **What it shows, in order:**
  1. The project's name as an h2 whose button opens the project; the whole card is the click target (ProjectRow.tsx:377-399, name "Open [title]" :388). F2 on it starts a rename (:391-395).
  2. At the card's top corner, a "⋯" button, tooltip "More actions", name "More actions for [title]" (:84-89). Its menu, labelled "Project" (:112): "Rename…" with "F2" (:341-343), "Download a copy (.ktb)…" with a download glyph (:351-352), a divider (:355), then, for a shared project, "Leave…" (:160), then "Delete…" (:170). Greyed rows keep a reason: "This is where writing with no project of its own lives — it cannot be deleted." (LibraryPage.tsx:336), "Only the owner can delete a shared project.", "Sign in to delete a shared project.", "The owner cannot leave. Transfer ownership or delete it first.", "You are not a member of this project." (LibraryPage.tsx:327-332).
  3. A line of facts: the project type as an accent stamp (:444), a people glyph named "Shared" (:184-187), "Owned by [name]" (:197), "N documents" / "No documents" (:447, projectsView.ts:25-28), "·", and "2 hours ago" / "yesterday" / "just now" (:453, library-format.ts:18-48), the time left out when the project is empty (:448).
  4. Rename: the name turns into a field named "Project name" in place; Enter keeps, Escape puts back (:365-375). A new project opens with this field already live (:328, LibraryPage.tsx:616).
  5. Delete… and Leave… do not open a dialog: the card's corner swaps to a line and two buttons: "Delete [title]? [Delete] [Cancel]" (:402-418); for a shared project "Delete [title] for everyone? Its named versions and its most recent versions go to your Trash with it, and older ones are deleted. [Delete] [Cancel]" (:145, :406-410); "Leave [title]? [Leave] [Cancel]" (:420). After Delete the notice says "Moved "[title]" to Trash" with "Undo" (features/session/StudioProvider.tsx:3743-3745).
  6. `SharedProjectRow` (:210-261), a project shared with the writer that is not on this machine: the same card with the shared glyph, "Owned by [name]", the time, and a menu of only "Leave…" and "Delete…".
- **Claimed precedent:** the head comment (:263-313) cites `research/startup-and-project-models.md` G10 (Craft by reviews; Heydon Pickering's "Cards", fetched there), "Material 3's card-overflow rule plus the house destructive-last-fenced rule" (no Material page is quoted in the entry's cited text read here: no source found), ADR 0134 for "Download a copy (.ktb)…", and `research/rename-on-a-single-click-opens-surface.md` (VS Code's Explorer source at a tag — a real, read source for F2 and "Rename..." on a list where one click opens). The shared rows cite Google Docs via `reference/shared-projects-grounding-2026-09-23.md`. Holds for the click mechanism and for F2/Rename; the menu's words, the inline confirm and the facts line are not taken from a screen.
- **Established pattern:** a file tile in a document app's file browser, with its right-click / ⋯ menu; delete moves to Trash with an undo notice, and a confirmation is kept for what cannot be undone.
  - Figma Learn, "Delete and restore files" (menu item "Move to trash", confirmed by "Move file to trash"): https://help.figma.com/hc/en-us/articles/360047512294-Delete-and-restore-files — fetched 2026-09-24.
  - Google Drive Help, "Delete files in Google Drive" ("Right-click a file you own and select Move to Trash. If you don't own the file, click Remove instead."): https://support.google.com/drive/answer/2375102 — fetched 2026-09-24. Drive's undo notice after moving to Trash: search summary only, 2026-09-25.
  - PatternFly, "Card view" (title, description, a kebab "in the top-right corner of the card header", the card drills in on click): https://www.patternfly.org/patterns/card-view/design-guidelines — fetched 2026-09-24. NN/g, "Confirmation Dialogs Can Prevent User Errors (If Not Overused)" ("Do not use confirmation dialogs for routine actions"; "do try your best to offer undo"): https://www.nngroup.com/articles/confirmation-dialog/ — fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - Two guards on one reversible act: an inline "Delete [title]? [Delete] [Cancel]" (:402-418) and then an Undo notice (StudioProvider.tsx:3743-3745). Drive uses undo alone; Figma a dialog; NN/g says not to confirm what undo covers.
  - The confirm drawn inside the card's corner (:127-142), not a dialog. The shared version packs a long sentence into that corner (:145).
  - "Delete…" for what is a move to Trash (:170); Figma and Drive say "Move to trash".
  - "Leave…" for a project someone else owns (:160); Drive's word is "Remove".
  - "Download a copy (.ktb)…" (:351), the file extension in a menu row.
  - The project type as a coloured stamp on every card (:444).
- **The pattern has, the studio lacks:**
  - A preview on the tile (Figma's thumbnail: search summary only, 2026-09-25). Cut on purpose (no invented image); the studio shows no text preview either.
  - The full row list of Drive's and Figma's file menus: no source read this pass beyond "Move to trash", "Remove" and Word's "Remove from list", so the studio's other rows cannot be checked one by one.
  - A right-click on the card opening the same menu (Figma and Drive both say "right-click"); the card has only the ⋯ button.
- **Severity:** High. Every writer meets the card and its menu in a normal session; the menu words and the in-card confirm differ from Drive and Figma.
- **One-line gap:** The card's menu says "Delete…" and "Leave…" where the file browsers say "Move to trash" and "Remove", and it asks "Delete?" inside the card before an Undo that already covers the act.


#### pages/library/TrashPage.tsx, with TrashCard.tsx — the Trash

- **For:** see everything deleted, put a project or document back, or remove it for good.
- **What it shows, in order:**
  1. A back button "← Library", tooltip and name "Back to your projects" (TrashPage.tsx:112-118; shared/BackControl.tsx).
  2. The heading "Trash" (h1, :119).
  3. Either "Nothing in Trash." (:125) or one flat list, newest deleted first (:100-102). A document that went with its project is folded into the project's row (:88-89).
  4. Each row (TrashCard.tsx:76-139): the title; a facts line, for a project its type stamp and "N documents" / "No documents" (:82-83), for a document "from [project]" (:89); then "·" and "3 days ago" (:99); on the right two buttons, "Restore" (:127, name "Restore [title]") and "Erase permanently" (:135, name "Erase [title] permanently").
  5. "Erase permanently" swaps the row's buttons for "Erase [title] forever?" or "Erase [title] and N documents forever?" with "Erase" and "Cancel" (:104-118).
  6. The notice: "Restored from Trash." / "Erased "[title]" permanently. Saved Lines copied to Library memory remain." / "Sorry, that project could not be erased. It remains in Trash." (features/session/StudioProvider.tsx:3014, :3029, :3763, :3791, :3795).
  No retention sentence, on purpose: nothing is purged (TrashPage.tsx:19-22).
- **Claimed precedent:** `research/trash-and-version-history-patterns.md` Part C, which fetched Notion's, Figma's and Drive's help pages on 2026-08-27. The four points it takes (one fixed entry, a flat list, Restore and a permanent delete per row with a confirm, retention stated only where one exists) hold against those pages. The back button cites `research/sub-surfaces-and-the-way-back.md`. The claim holds for the structure; the words ("Erase", "forever", the notice) and the missing controls are not from those pages.
- **Established pattern:** the Trash page of a file browser or writing library.
  - Google Drive Help, "Delete files in Google Drive" ("Empty trash", "Delete forever", "Files you move to the Trash are deleted forever after 30 days."): https://support.google.com/drive/answer/2375102 — fetched 2026-09-24; "Recover a deleted file" ("On the left, click Trash", right-click "Restore", sort by "Trashed date"): https://support.google.com/drive/answer/2405957 — fetched 2026-09-24.
  - Figma Learn, "Delete and restore files" (tabs "Files" and "Folders"; right-click "Restore", "Duplicate to drafts", "Permanently delete"; confirm "Permanently delete file"; no "Empty trash"): https://help.figma.com/hc/en-us/articles/360047512294-Delete-and-restore-files — fetched 2026-09-24.
  - Notion Help, "Duplicate, delete, and restore content" (Trash at the bottom of the sidebar; "Search for a specific page"; filters "Last edited by", "In", "Teamspace"; restore or permanently delete; no empty-all): https://www.notion.com/help/duplicate-delete-and-restore-content — fetched 2026-09-25. Ulysses Help, "Ulysses' Library" (Trash in the library sidebar; right-click "Empty Trash"; "Always Show Trash"): https://help.ulysses.app/en_US/the-library/ulysses-library — fetched 2026-09-24.
- **The studio has, the pattern does not:**
  - The verb "Erase": "Erase permanently" (TrashCard.tsx:135), "Erase [title] forever?" (:107-110), "Erase" (:113). Drive says "Delete forever", Figma "Permanently delete".
  - The notice "Saved Lines copied to Library memory remain." (StudioProvider.tsx:3029, :3791): two studio terms no writer is taught on this screen.
  - The back button's visible word "Library" (TrashPage.tsx:117) against its name "Back to your projects" (:114): two names for one place.
  - The confirm drawn inside the row (TrashCard.tsx:104-118) rather than Figma's "Permanently delete file" dialog; close to Drive's own words otherwise.
- **The pattern has, the studio lacks:**
  - "Empty trash" (Drive, Ulysses). Figma and Notion have none, so this is a split, not a rule.
  - Search in Trash (Notion) and a sort (Drive's "Trashed date"); the studio's order is fixed.
  - A sidebar entry that stays put while in Trash (all four); the studio's Trash replaces the whole page (LibraryPage.tsx:418).
  - A right-click menu on a row (Drive, Figma); the studio shows the two buttons on every row instead, which matches Notion's per-row icons as recorded in the corpus.
- **Severity:** Medium. Seen only when a writer goes looking; structure matches, but the permanent act is named with a word no source uses and the erase notice speaks studio jargon.
- **One-line gap:** The Trash has the right shape but says "Erase" where Drive and Figma say "Delete forever" and "Permanently delete", has no search or "Empty trash", and its erase notice talks about "Saved Lines" and "Library memory".


#### pages/help/HelpWindow.tsx — Help (words from pages/help/helpContent.ts)

- **For:** look something up about the studio: search, pick a page, read it; from Getting started, open the tutorial project.
- **What it shows, in order:** a modal window over the page with a dimmed backdrop (shared/StudioWindow.tsx:117-135).
  1. Title bar: "Studio help" (HelpWindow.tsx:137) and a "Close" text button (StudioWindow.tsx:143-145). The Help menu row carries the same words, "Studio help" (app/commands.ts:2531).
  2. Left rail: a label "Search help" over a field whose placeholder is "What are you looking for?" (:140-147).
  3. Under it, the pages grouped by section headings (:157-181): "Start here", "Writing", "The pipeline", "Deliverables", "Keeping your work", "Working with others" (helpContent.ts:101-1512); over 30 pages, for example "Getting started", "The project tree", "From an idea to a hand off", "The "@" and "/" menus", "Saving, history and backups", "Sharing a project".
  4. No match: "Nothing here matches that. Try a plainer word — “chapters”, “save”, “sources”." (:152-155).
  5. Right pane: the page's title (h3), a one-line summary, then paragraphs, lists, term-and-note pairs (some with a colour chip) and quoted sources (:43-88, :196-205).
  6. On "Getting started" only: a button "Open the tutorial project" and the line "It makes an ordinary project you can change, break and delete. Scrivener has taught its writers this way for years, and it works better than reading about a studio: using one that is already filled in." (:206-221).
  Typing a search that no longer holds the open page swaps the page to the first match (:118-125).
- **Claimed precedent:** `research/in-app-help-browsing-patterns.md`: "Notion's Help & Support panel and the Intercom/Zendesk embeddable-widget convention". The entry gives no address for any of them and no quote of any screen; its verdict is "MIXED". It does not hold as a pattern: nothing in it shows what Notion's panel looks like.
- **Established pattern:** an app's help book: the Help menu carries a search field and "[App name] Help", which opens a separate help viewer with a table of contents and a search field; web apps put help behind a "?" in a corner.
  - Apple HIG, "The menu bar", Help menu: a search field at the top and "YourAppName Help" which "opens the content in the built-in Help Viewer"; "Keep the total the number of items you list in the Help menu small" (read through the HIG's JSON feed): https://developer.apple.com/design/human-interface-guidelines/the-menu-bar — fetched 2026-09-25.
  - Apple, Mac User Guide, a help book as shipped: "Table of Contents" at the top, a field "Search this guide", article on the page: https://support.apple.com/guide/mac-help/welcome/mac — fetched 2026-09-25.
  - Figma Learn, "Use Figma products with a keyboard": help sits behind "Help and resources in the bottom-right": https://help.figma.com/hc/en-us/articles/360040328653-Use-Figma-products-with-a-keyboard — fetched 2026-09-25. (Google Docs' Help panel and Notion's Help & support panel: no source found; the search budget ran out before a page showing either was reached.)
- **The studio has, the pattern does not:**
  - A modal help window that dims and blocks the work (StudioWindow.tsx:117-135). Apple's Help Viewer is its own window beside the app, so a writer can read and work at once.
  - The title "Studio help" (:137; commands.ts:2531) where the HIG's pattern is "[App name] Help", here "Katib Studio Help".
  - The placeholder "What are you looking for?" (:146) under a label that already says "Search help"; Apple's is "Search this guide".
  - The no-match line's advice with an em dash and three sample words (:153-154), and the tutorial note's claim about Scrivener (:216-218), which reads as the studio praising its own choice.
  - Help pages that describe a path the front door lacks: "The shortest way in: File > New project > YouTube video." and "use Help > Open the tutorial project" (helpContent.ts:110-114), while the Library has no menu bar (LibraryPage.tsx:103-110). A term "Stop sharing" (helpContent.ts:1571) names a control ADR 0236 removed.
  - Studio terms used as headings a new writer has not met: "Nothing is a form", "Ink, by default" (helpContent.ts:128, :136).
- **The pattern has, the studio lacks:**
  - A help window of its own that is not modal (Apple's Help Viewer), so the page stays usable while help is open.
  - Links from one help page to another (the Mac User Guide's pages link onward); the studio's blocks have no link kind (helpContent.ts:46-57).
  - A short Help menu (HIG); the studio's holds "Command palette", "Studio help", "Open the tutorial project" and "About Katib Studio" (commands.ts:2521-2562). About sits in Help as in VS Code (per the corpus); the HIG puts it in the app menu, which a web app does not have.
- **Severity:** Medium. A writer opens it when stuck, not every session; the modal form and the stale first steps are the parts a writer would notice.
- **One-line gap:** Help is a modal window called "Studio help" that hides the page while you read, where a help book opens beside the work, and its first page tells a new writer to use a File menu the front door does not have.


#### pages/preferences/PreferencesWindow.tsx — Preferences (Settings)

- **For:** the writer's own settings: reading and speaking pace, line width, text size, right-click, theme, a list of shortcuts, and backups.
- **What it shows, in order:** the modal studio window (shared/StudioWindow.tsx), title "Preferences" (PreferencesWindow.tsx:306) and "Close". Opened by "Preferences…" in the File menu, ⌘, (app/commands.ts:1129-1132).
  1. Left rail of five tabs: "General", "Editor", "Appearance", "Shortcuts", "Backups" (:87-93, :314-353).
  2. General, headed "Your pace" (:365): a paragraph (:366-370); "Speaking" and "Reading" number fields with the placeholder as the default and "words a minute" (:186-203), each with a long hint and a source line (:376-385), e.g. "Used for the speaking clock, a runtime target’s word budget, a marked Short’s estimated length, the chapter times and the files you hand off, all at this one number." (:376).
  3. Editor, headed "The writing surface" (:393): radios "How wide the writing runs" — "Standard", "Wide", "Full", each with a line such as "Fewer, longer lines — Butterick’s upper bound, for a big screen." (features/preferences/preferences.ts:99-116); "The same setting as View > Editor width." (:405-407); radios "Text size" — "Standard", "Large", "Largest" (preferences.ts:155-166); "The same setting as View > Text size." (:419-421); radios "Right-click in the writing" — "The studio’s menu over a selection" / "Always the browser’s menu", each with a sentence (:422-441); "Panels, tree rows and the project bar always show the studio’s menu." (:443).
  4. Appearance, headed "Theme" (:450): radios "How the studio looks" — "Paper" ("Warm light."), "Ink" ("The dark palette, the studio’s own default."), "Follow the system" ("Paper or Ink, whichever this computer is set to, changing with it.") (:451-469); "Text size and the writing width are under Editor." (:470-472).
  5. Shortcuts, headed "Keyboard shortcuts" (:478): a paragraph (:479-483); a field "Find a shortcut", placeholder "Type an action or a key…" (:484-493); "No shortcut matches that." (:495); tables grouped by menu path, action and keys (:497-517). Read only.
  6. Backups, headed "Saving and backups" (:524): "The studio saves only when you save." (:526); seven term-and-note pairs: "You save", "The studio backs up in between", "If the studio closes unexpectedly", "What is not here", "This browser’s storage", "Storage used", "Automatic backups" (:529-581); buttons "Choose a backup folder…" or "Change…", "Reconnect…", "Stop backing up" (:583-620).
  7. On every pane, a footer link "Put everything back to the studio’s defaults" (:625-629).
- **Claimed precedent:** `research/settings-window-categorization.md` (Scrivener, Ulysses, VS Code, Premiere; "confirmed"). It confirms that settings live in a window with categories and that Shortcuts is its own category. It records no layout or words of any pane. Holds for "a window with categories"; nothing more.
- **Established pattern:** a settings window: panes named by category, the title showing the pane's name, one plain label per setting with its control, changes applied at once, the last pane restored.
  - Apple HIG, "Settings" (macOS): "Update the window's title to reflect the currently visible pane"; a toolbar of panes that "always indicates the active toolbar button"; "Restore the most recently viewed pane"; Command–Comma (read through the HIG's JSON feed): https://developer.apple.com/design/human-interface-guidelines/settings — fetched 2026-09-25.
  - VS Code, "User and workspace settings": a "Search settings" bar, a table of contents on the left, each setting as name, description, control; "VS Code applies changes to settings directly as you change them"; a gear per setting to reset it: https://code.visualstudio.com/docs/configure/settings — fetched 2026-09-25.
  - Apple, Mac User Guide, appearance: the choices are "Light", "Dark" and "Auto": https://support.apple.com/guide/mac-help/mchl52e1c2d2/mac — fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - Pane headings that differ from their tab names: "General" → "Your pace", "Editor" → "The writing surface", "Appearance" → "Theme", "Backups" → "Saving and backups" (:365, :393, :450, :524). HIG: the title is the pane's name.
  - Own names for the themes, "Paper", "Ink", "Follow the system" (:458-465); the platform's words are "Light", "Dark", "Auto".
  - Question-style legends and a sentence under every option: "How wide the writing runs", "How the studio looks", "The studied default — about 70 characters to the line, over a 64-character measure." (preferences.ts:102), "Butterick’s upper bound" (:109). Citations and type jargon inside a setting.
  - Cross-reference lines that say where else a setting lives: "The same setting as View > Editor width.", "The same setting as View > Text size.", "Text size and the writing width are under Editor." (:405-407, :419-421, :470-472).
  - A Backups pane that is mostly explanation, seven facts in prose, before its buttons (:525-582); and "What is not here" as a term (:551).
  - A modal window with a dimmed backdrop (StudioWindow.tsx:117-135) where the macOS settings window is an ordinary window.
- **The pattern has, the studio lacks:**
  - A title that changes with the pane (HIG).
  - A search over all settings (VS Code); the only search is inside Shortcuts.
  - A reset per setting (VS Code's gear); the studio has one reset for everything, with no confirm, on every pane (:626).
  - Editable shortcuts (VS Code's Keyboard Shortcuts editor); the studio lists them read-only, which is a smaller, honest subset.
  - A macOS-style Backup pane's usual controls (how often, how many to keep, open the folder): no source read this pass for Scrivener's or Ulysses' Backup pane.
- **Severity:** Medium. Opened now and then, not every session; the layout is conventional, but the headings, theme names and paragraph-per-option read as the studio's own.
- **One-line gap:** Preferences has the usual window of five panes, but each pane is retitled, the themes are "Paper" and "Ink" instead of Light and Dark, and every choice carries a sentence of explanation the pattern does not.


#### pages/about/AboutWindow.tsx — About Katib Studio

- **For:** see what the app is and who holds its rights.
- **What it shows, in order:** the modal studio window titled "About Katib Studio" with "Close" (AboutWindow.tsx:39; StudioWindow.tsx:141-146); the symbol (:41); "Katib Studio" (:44); "استديو الكاتب" (:47-49); "Copyright © 2026 Monzir Zaroug (Monzir Bashir). All Rights Reserved." (:51). Opened by "About Katib Studio" in the Help menu (app/commands.ts:2562).
- **Claimed precedent:** `research/in-app-identity-placement.md` §1: macOS's standard About panel (`orderFrontStandardAboutPanel`) and Electron's `setAboutPanelOptions` (name, version, credits, icon), reached as Help ▸ About in VS Code. Holds: these are the right sources, and the Apple and Electron pages below confirm the list.
- **Established pattern:** the standard About panel: icon, name, version, credits, copyright.
  - Apple, `orderFrontStandardAboutPanel(options:)`: keys for application name, icon, version, credits and copyright; blank where a value is missing (read through Apple's JSON feed): https://developer.apple.com/documentation/appkit/nsapplication/orderfrontstandardaboutpanel(options:) — fetched 2026-09-25.
  - Electron, `app.setAboutPanelOptions`: `applicationName`, `applicationVersion`, `copyright`, `version`, `credits`, `authors`, `website`, `iconPath`: https://www.electronjs.org/docs/latest/api/app — fetched 2026-09-25.
  - Apple HIG, "The menu bar": "About YourAppName — Displays the About window for your app, which includes copyright and version information.": https://developer.apple.com/design/human-interface-guidelines/the-menu-bar — fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - A title bar that repeats the name ("About Katib Studio" over "Katib Studio") and a "Close" text button (StudioWindow.tsx:142-145), and a dimmed backdrop behind a panel this small (StudioWindow.tsx:117-124). Whether the macOS panel has a title: no source read.
  - The name twice, English and Arabic, at the same size (:44-49): a studio rule (the two languages are equals), not in the pattern. A named ruling, fine to keep as a recorded difference.
- **The pattern has, the studio lacks:**
  - A version line. Left out on purpose (no real version exists yet; head comment :23-26), but the HIG names version as one of the two things About holds.
  - Credits: the open-source parts the app is built on and their licences (Electron's and Apple's `credits`). No source read on whether web apps list them here.
- **Severity:** Low. Rarely opened; close to the standard, missing the version.
- **One-line gap:** About is the standard panel minus its version line and credits, inside the studio's heavier modal frame.

#### shared/StudioWindow.tsx — the window frame (Help, Preferences, About, Sign in, Account, Share, No access)

- **For:** the frame every studio window opens in.
- **What it shows, in order:** a dimmed backdrop over the whole app (:117-124); a centred panel, `role="dialog"`, `aria-modal="true"`, named by its title (:128-135); a header with the title as an h2 and a text button "Close" at the end (:141-146); the body (:147). Escape closes (:102-107); a press on the backdrop closes (:119-123); Tab is trapped (:100, :108); on open the keyboard goes to the first control in the body, not to Close (:65-73); on close it returns to what opened the window (:81-93). Variants: preferences, help, about, sign-in, account, notifications, share, no-access (:44).
- **Claimed precedent:** the command palette's own shape (the studio's own), and `reference/menus-terminology-research-2026-08-17.md` Task 4 for "a windowed, categorised surface"; the WAI-ARIA dialog pattern for focus return (:79-80). The APG part holds (checked below). The rest is the studio citing itself.
- **Established pattern:** the modal dialog.
  - WAI-ARIA APG, "Dialog (Modal) Pattern": windows under it are inert and "typically visually obscured or dimmed"; Tab and Shift+Tab wrap; Escape closes; focus moves inside on open and returns to the invoking element on close; `aria-labelledby` to a visible title or `aria-label`: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — fetched 2026-09-25.
  - Apple HIG, "Modality": "Present content modally only when there's a clear benefit"; "Aim to keep modal tasks simple, short, and streamlined"; "Always give people an obvious way to dismiss a modal view": https://developer.apple.com/design/human-interface-guidelines/modality — fetched 2026-09-25 (JSON feed).
- **The studio has, the pattern does not:**
  - One modal frame for every window, including Help and Preferences, which on the desktop platforms the studio copies are ordinary windows (HIG "Settings" above; Apple's Help Viewer). HIG: modal "only when there's a clear benefit".
  - The word "Close" as the dismiss control; no source read on the ✕-versus-word choice for web dialogs (Material, Carbon: not reached this pass).
- **The pattern has, the studio lacks:**
  - Nothing the APG requires is missing: inert background, focus in, trap, Escape, focus back.
  - A non-modal form for windows meant to sit beside the work (Help, Preferences).
- **Severity:** Medium. Every window rides on it, so the choice to make all of them modal reaches Help and Preferences; its accessibility is to the APG.
- **One-line gap:** The frame meets the APG modal dialog to the letter, but it makes every window modal, including Help and Preferences, which the desktop pattern keeps as ordinary windows beside the work.


#### app/SmallScreenGate.tsx — the phone wall

- **For:** on a phone-sized screen, the published app shows this instead of the studio. There is nothing to do on it but switch its language.
- **What it shows, in order:** a full-screen `main`, centred (smallScreenGate.css:8); one h1: the symbol, "Katib Studio" and "needs a bigger screen." (SmallScreenGate.tsx:84-90), or in Arabic "استديو الكاتب" "يحتاج شاشة أكبر."; one button naming the other language in itself, "العربية" or "English" (:91-101). The first language follows the browser (:56); the choice is remembered (:59-61). It replaces everything, including a shared project's link opened on a phone (main.tsx:56-58 wraps the whole app).
- **Claimed precedent:** the posture from `research/mobile-app-shell-and-navigation.md` (Descript's desktop-only editor, Figma's view-only mobile app, from Figma's help page, fetched 2026-08-25 there); the form is the studio's own crash screen and breakpoint (:14-22), and the owner's rulings "one line, no explanation the reader never asked for" (:10-12). The posture holds as a fact about those products; no source there shows a screen like this one, so the form is the studio's own.
- **Established pattern:** no published pattern for "this app does not run on this screen" was found. The nearest is GOV.UK's "Service unavailable pages": heading "Sorry, the service is unavailable", then when it can be used ("You will be able to use the service later"), and other ways to do the task: https://design-system.service.gov.uk/patterns/service-unavailable-pages/ — fetched 2026-09-25. Figma, "Guide to the Figma mobile app" (the corpus's source; its scoping is a help page, not a wall screen): https://help.figma.com/hc/en-us/articles/1500007537281-Guide-to-the-Figma-mobile-app — not re-fetched this pass.
- **The studio has, the pattern does not:**
  - A heading that makes the app the subject, "Katib Studio needs a bigger screen." (:89), with the symbol inside the heading (:85-87).
  - A language switch as the only control (:91-101). A deliberate owner ruling (ADR 0150); keep it recorded as a difference.
- **The pattern has, the studio lacks:**
  - What the person can do instead: open it on a computer or tablet, or keep the link for later (GOV.UK's "other ways" and "when"). Cut by the owner's "one line" ruling; the gap is real for a person who tapped a share invite on a phone.
  - A link out (to the site, to Help): none.
- **Severity:** Medium. Rare for the desktop writer, but it is the whole app for anyone who opens a link on a phone, and it tells them nothing they can do.
- **One-line gap:** The phone wall says the studio "needs a bigger screen" and stops, where the nearest pattern also says when and how the person can carry on.

#### app/StudioErrorBoundary.tsx — the crash screen

- **For:** when the app itself fails to draw, this replaces it; the writer reloads.
- **What it shows, in order:** a centred panel (:117-118); heading "Something went wrong" or, after a failed code load, "Part of the studio could not load" (:119-121); for the second, "The studio may have been updated since this page opened." (:122-126); then "Your last save is safe on this device. Reload the page — if you had typed anything since, the studio will offer to bring it back." (:127-130); one button "Reload" (:131-137).
- **Claimed precedent:** `research/error-boundaries-and-recovery-ui.md`, which read Excalidraw's `TopErrorBoundary.tsx` and tldraw's error page in source (fetched 2026-08-26). Holds for the mechanism (one top-level boundary, a reload action, no data dump). The heading "Something went wrong" is not Excalidraw's; Excalidraw's is "Encountered an error. Try <button>reloading the page</button>." (below).
- **Established pattern:** a "problem with the service" page.
  - GOV.UK Design System, "Problem with the service pages": heading "Sorry, there is a problem with the service"; "Try again later."; say whether the person's answers were saved ("We saved your answers…" / "We have not saved your answers…"); contact or other help; avoid "Something went wrong", codes such as "500", "We are experiencing technical difficulties", and red text: https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/ — fetched 2026-09-25. The repository already holds this as a pattern record, `docs/studio/reference/patterns/a-problem-with-the-service.md` (ADR 0237 C-2).
  - Excalidraw's own English strings, `errorSplash`: "Encountered an error. Try <button>reloading the page</button>.", "If reloading doesn't work, try <button>clearing the canvas</button>.", " This will result in loss of work ": https://raw.githubusercontent.com/excalidraw/excalidraw/master/packages/excalidraw/locales/en.json — fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - The heading "Something went wrong" (:120), a phrase GOV.UK names to avoid, while the studio's own record `a-problem-with-the-service.md` gives "Sorry, there is a problem with the service".
  - An em dash inside the key sentence (:128-129).
- **The pattern has, the studio lacks:**
  - A next step when reloading does not help: Excalidraw's second line ("If reloading doesn't work, try clearing the canvas", with its warning), GOV.UK's contact or other help. The studio's escape is left as an open question (head comment :30-34).
- **Severity:** Low. Rarely seen; the shape is right (its saved-work sentence matches GOV.UK's "what happened to your answers", :127-130), but the heading is the one phrase the pattern says not to use.
- **One-line gap:** The crash screen is the right shape but its heading is "Something went wrong", the words GOV.UK tells services not to use and the studio's own pattern record replaces, and it offers nothing when Reload fails.

#### shared/NoticeToast.tsx — the one-line notice (toast)

- **For:** a short line at the bottom after an act: what happened, and, where there is one, a way back (Undo).
- **What it shows, in order:** one strip fixed at the bottom centre (noticeToast.css:7-10), `role="status"`, `aria-live="polite"` (NoticeToast.tsx:55); the text (:62); an optional button with the notice's own label, e.g. "Undo" (:65-69); a "✕" button named "Dismiss" with a tooltip (:70-74). An "info" notice goes after 10 seconds (:32, :46-50); an "error" one, or one marked sticky, stays until dismissed (:45). The editor stacks extra Undo rows under it (:38-41, :77). About 135 notice calls in `features/session/StudioProvider.tsx` feed it, for example "Moved "[title]" to Trash" + "Undo" (:2987-2988), "Sorry, that document could not be moved to Trash. Your work was kept." (:2992), "This Cut was not restored because its Held Beat identities conflict." (:4707).
- **Claimed precedent:** no "Precedent:" line; the head comment (:7-21) names only the studio's own units (C-027, F2 wave 2). No source is cited.
- **Established pattern:** the snackbar.
  - Material Components for Android, "Snackbar": "Snackbars inform users of a process that an app has performed or will perform. They appear temporarily, towards the bottom of the screen."; "Snackbars can also offer the ability to perform an action, such as undoing an action that was just taken, or retrying an action that had failed."; they can have "a close button to the end of the snackbar"; `LENGTH_INDEFINITE` keeps one until dismissed: https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/Snackbar.md — fetched 2026-09-25.
  - Google Drive's undo notice after "Move to trash": search summary only, 2026-09-25. Material's own design page (m2.material.io/components/snackbars) and Carbon's notification page did not render for the fetcher: no source read.
- **The studio has, the pattern does not:**
  - Several rows at once in the editor (:38-41, :77); the Material page describes one snackbar at a time (its "one at a time" rule was not read word for word this pass).
  - Studio jargon in notice text written elsewhere: "Held Beat identities" (StudioProvider.tsx:4707), "Saved Lines copied to Library memory remain." (:3029). A snackbar's text is meant to be read in a glance.
- **The pattern has, the studio lacks:**
  - Nothing structural. It matches the snackbar: bottom, short text, one action, a close button, a timeout.
- **Severity:** Low. Seen often, but the strip itself follows the snackbar; the problems are in words other files hand it.
- **One-line gap:** The notice is a standard snackbar with an Undo and a close button; what departs is some of the text other files pass it, and the editor's stack of more than one.

---

## Part 3 — the editor workspace shell, audited against established patterns

_Auditor: Opus 5.5, 2026-09-25 (brief dated 2026-09-24). Read-only; no browser, no dev server, no tests. Every finding is from reading the code. Group: `pages/editor/EditorPage.tsx` (render path, lines 5132–6142, and the handlers that change what the writer sees), `ProjectBar.tsx`, `TabStrip.tsx`, `Shelf.tsx`, `Resizer.tsx`, `ManuscriptMasthead.tsx`. Paths below are under `apps/studio/src/`._

_Research corpus read first (`docs/studio/research/INDEX.md`); used as leads: `view-switchers-and-window-chrome.md`, `bottom-panels-across-studios.md`, `sub-surfaces-and-the-way-back.md`, `keyword-filtering-presentation.md`, `reference/p11-grounding-2026-08-23.md`. None of them is a pattern record under ADR 0237: they are help-page research on where features live, not records of what a screen shows. No pattern record exists yet for any surface in this group (`docs/studio/reference/patterns/` holds only the account-setup records)._

_Web budget note: the shared web-search allowance ran out part-way through this pass (200 of 200). Sources below are the pages fetched directly; where a claim rests on a search summary or on the corpus alone, it says so._

### Sources used across this part (all checked 2026-09-25)

| Key | Source | Address | How read |
|---|---|---|---|
| VSC-UI | VS Code docs, "User interface" | https://code.visualstudio.com/docs/getstarted/userinterface | fetched |
| VSC-UX | VS Code UX guidelines, "Overview" | https://code.visualstudio.com/api/ux-guidelines/overview | fetched |
| VSC-SB | VS Code UX guidelines, "Status Bar" | https://code.visualstudio.com/api/ux-guidelines/status-bar | fetched |
| VSC-LAY | VS Code docs, "Custom Layout" | https://code.visualstudio.com/docs/configure/custom-layout | fetched |
| VSC-SRC | VS Code source, panel command labels | https://raw.githubusercontent.com/microsoft/vscode/main/src/vs/workbench/browser/parts/panel/panelActions.ts | fetched |
| HIG-TB | Apple HIG, "Toolbars" | https://developer.apple.com/design/human-interface-guidelines/toolbars (read through its JSON: https://developer.apple.com/tutorials/data/design/human-interface-guidelines/toolbars.json) | fetched |
| HIG-WIN | Apple HIG, "Windows" | https://developer.apple.com/design/human-interface-guidelines/windows (JSON as above) | fetched |
| HIG-SB | Apple HIG, "Sidebars" | https://developer.apple.com/design/human-interface-guidelines/sidebars (JSON) | fetched |
| HIG-SV | Apple HIG, "Split views" | https://developer.apple.com/design/human-interface-guidelines/split-views (JSON) | fetched |
| HIG-FM | Apple HIG, "File management" | https://developer.apple.com/design/human-interface-guidelines/file-management (JSON) | fetched |
| HIG-PI | Apple HIG, "Progress indicators" | https://developer.apple.com/design/human-interface-guidelines/progress-indicators (JSON) | fetched |
| MS-BACK | Microsoft, "Navigation history and backwards navigation" | https://learn.microsoft.com/en-us/windows/apps/design/basics/navigation-history-and-backwards-navigation | fetched |
| JH-SB | Jensen Harris (Office UI lead), "Status Bar Update" | https://learn.microsoft.com/en-us/archive/blogs/jensenh/status-bar-update | fetched |
| MS-WC | Microsoft Support, "Show word count" | https://support.microsoft.com/en-us/office/show-word-count-3c9e6a11-a04d-43b4-977c-563a0e0d5da3 | fetched |
| MS-AS | Microsoft Support, "What is AutoSave?" | https://support.microsoft.com/en-us/office/what-is-autosave-6d6bd723-ebfd-4e40-b5f6-ae6e8088f7a5 | fetched |
| MS-REC | Microsoft Support, "Recover your Word files and documents" | https://support.microsoft.com/en-us/word/recover-your-word-files-and-documents | fetched |
| GD-WC | Google Docs Editors Help, "Count the words in a document" | https://support.google.com/docs/answer/39003 | fetched |
| GD-ST | 9to5Google, "Google Docs get new 'document status' indicator" (describes the screen) | https://9to5google.com/2020/05/27/google-docs-document-status/ | fetched |
| GD-OS | OpenStax, *Workplace Software and Skills* §3.6 "Navigating Google Docs" | https://openstax.org/books/workplace-software-skills/pages/3-6-navigating-google-docs | fetched |
| SCR-WIN | Literature & Latte, "Tame the Scrivener Window" | https://www.literatureandlatte.com/blog/tame-the-scrivener-window | fetched |
| SCR-LAY | Literature & Latte, "How to Create and Switch Window Layouts in Scrivener" | https://www.literatureandlatte.com/blog/how-to-create-and-switch-window-layouts-in-scrivener | fetched |
| SCR-FOOT | Lee DeLacy, "The Scrivener editor layout" (tutorial with screenshots) | https://www.leedelacy.com/learning-scrivener-basics/the-basic-series-the-scrivener-editor-layout | fetched (third party) |
| ULY | Ulysses Help, "First Steps – Library & Editor" | https://help.ulysses.app/en_US/getting-started/first-steps-library-editor | fetched |
| FCP | Apple, Final Cut Pro User Guide, "Arrange the main window" | https://support.apple.com/guide/final-cut-pro/arrange-the-main-window-ver2a27194eb/mac | fetched |
| PR-HDR | Adobe, Premiere Pro header bar FAQ | https://helpx.adobe.com/in/premiere-pro/using/premiere-pro-faq-import-export-header.html | search summary only (the page returned 403 to a direct fetch) |
| FIG-NAV | Figma Learn, "Explore the navigation bar and left sidebar" | https://help.figma.com/hc/en-us/articles/360039831974 | fetched |
| FIG-MIN | Figma Learn, "Hide or minimize the UI" | https://help.figma.com/hc/en-us/articles/41414918021271-Hide-or-minimize-the-UI | fetched |
| APG-TABS | W3C WAI-ARIA APG, "Tabs pattern" | https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ | fetched |
| APG-SPLIT | W3C WAI-ARIA APG, "Window Splitter pattern" | https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/ | fetched |
| M-SNACK | Material Components, "Snackbar" (docs in the official repo) | https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/Snackbar.md | fetched (the m3.material.io page renders client-side and could not be read) |
| GOV-NB | GOV.UK Design System, "Notification banner" | https://design-system.service.gov.uk/components/notification-banner/ | fetched |

---

#### pages/editor/EditorPage.tsx — the writing workspace (the whole window once a project is open)

- **For:** everything the writer does inside a project: write in the page, open the side docks, switch views, see the length and save state, get back to the Library.
- **What it shows, in order:** (the menu bar row above it is drawn by `app/AppShell.tsx:727`, not this file)
  1. The project bar (`ProjectBar`, `:5142`): "← Library", project name, type, the "Promise" strip, "Hand off". Own section below.
  2. The body grid (`:5173`; `editor.css:340-349`, areas `'nav stage props' / 'nav shelf shelf'`): Navigator dock on the left (232px, 180–360, shown by default, `:1442`), the stage in the middle, Properties dock on the right (322px, 260–460, shown by default, `:1443`), the Shelf along the bottom under the stage and the right dock (200px, 120–420, hidden by default, `:1444`). The docks' own contents are other files (`NavigatorDock.tsx`, `PropertiesPanel.tsx`, `Shelf.tsx`).
  3. The stage: the page (`ProseCanvas`, `:5254`) with the Materials pane beside it when open (`ReadBesidePane`, `:5320`); or, in its place, one "project view" (`:5382-5602`): Names and terms, Keywords, Brief, Packaging, Deliverables, Sequence, a Material's page, Hand off, or the empty placeholder (`ProjectNodeView`, `:5600`). The page stays mounted but hidden while a project view shows (`:5232`).
  4. Inline, over or inside the stage: the recovery banner (`:5096-5110`), the loading line "Opening…" (`:5295`, `:5405`), toasts (`:5776-5800`), the right-click menu (`:5806-5820`), the "Marks" chooser (`:5827-5836`), the phone tab bar (`:5840`).
  5. The status bar (`:5919-6139`): a Navigator toggle, format name, save state, "Reading ≈ N min", the length ("1,234 words · 9 min run"), the runtime target, then up to 13 icon toggles in three runs and a "More actions" overflow button. Own section below.
  6. Not drawn but owned here: the saved layout (View ▸ "Default layout", "Hide panels", "Save current layout", "Restore saved layout", state at `:1890-1975`) and the first-save name ask (`askForProjectName`, `:1181`, handed to `ProjectBar`).
- **Claimed precedent:** "ADR 0013 (workspace law) — see reference/p11-grounding-2026-08-23.md", plus the mobile acceptance criteria and two research entries (`:6-18`). It does not hold under ADR 0237. ADR 0013 is the session's own ruling, and the grounding file is a table that cites ADR 0013 and the corpus; it says itself that the file "houses dozens of individually-invented-risk sub-widgets … no mechanical guard can see past" (`p11-grounding-2026-08-23.md:83-87`). The research entries are help-page research on where controls live, not records of a screen.
- **Established pattern:** the docked writing workspace: Scrivener's main window (binder left, editor centre, inspector right, toolbar and format bar above, footer per editor; SCR-WIN, fetched), which is the same three-pane split as Apple's split view with an inspector on the trailing side (HIG-SV, HIG-WIN, fetched), and VS Code's workbench for the bottom panel (VSC-UI, VSC-UX, fetched: "Panel — An additional space for views below the editor region"). Google Docs and Word are the pattern for the title, menus and the word count (GD-OS, GD-ST, GD-WC, MS-WC, fetched).
- **The studio has, the pattern does not:**
  - The panel toggles live in the bottom bar (`:5926-5937`, `:4913-4964`). Every source puts panel toggles at the top: VS Code's layout controls are "in the VS Code title bar" (VSC-LAY); Scrivener's are "the View button" and "the Inspector button" in the toolbar (SCR-WIN); Final Cut's are "in the toolbar" and "the top-left corner" (FCP); HIG puts "show or hide a sidebar" at the toolbar's leading edge and "buttons that open nearby inspectors" at its trailing edge (HIG-TB).
  - A fifth main area that replaces the page: nine "project views" swap into the middle (`:5382-5602`). See its own section.
  - A "Promise" strip in the title row on every project type (see ProjectBar).
  - Up to three stacked undo toasts plus an "N more sections removed" line (`:5783-5799`).
- **The pattern has, the studio lacks:**
  - A toolbar row of its own for the docks' show/hide buttons (Scrivener, Final Cut, HIG).
  - Zoom in the footer (Word: JH-SB "view switching, window switching, and zoom control"; Scrivener's footer zoom, SCR-FOOT). The studio's text size is only in View and Preferences.
  - More than one named saved layout (Scrivener "Window > Layouts > Manage Layouts", SCR-LAY). See the saved-layout section.
- **Severity:** High. Every writer sees this window in every session. The three-pane core matches Scrivener, but the bottom bar carries the window's controls, and the middle swaps to other surfaces in a way no writing tool does.
- **One-line gap:** The three docks match Scrivener, but the controls that open them and switch views sit in the status bar instead of a toolbar at the top, and the middle can be swapped for nine other pages.

---

#### pages/editor/EditorPage.tsx (status bar, `:5919-6139`) — the status bar

- **For:** see how long the piece is, whether it is saved, and switch views or panels.
- **What it shows, in order:** a Navigator icon button (tooltip and name "Navigator", `:5926-5937`) · the format name, e.g. "Video script" (`:5938`, `formatLabel` `:5031`, fallback "Document") · the save state: "Saving…", "Unsaved changes", "Saved 3:41 PM" (`:5039-5047`), or for a shared project "Saving…", "Saved", "Offline. Changes will sync when you're back" (`:470-474`) · "Reading ≈ 12 min" with the method in a hover title (`:5960-5971`) · the length, e.g. "1,234 words · 9 min run" or "· 8 min read", "· 3 posts", "· 40 characters" (`:5979-5988`; `packages/core/src/runtime.ts:255-309`) · the runtime target "Target 8 min · 1,000 / 1,200 words · 34 over" as a card that opens upward, named "Runtime target" (`:5064-5071`, `:5996-6006`) · then the icon cluster, each with a tooltip (`:4913-4964`): "Focus", "Skim", "Shorts", "Coverage", "Teleprompter", "Preview", "Side by side" | "Brief", "Packaging", "Deliverables" | "Materials", "Shelf" ("Show or hide the shelf (⌘J)"), "Properties" · a "More actions" overflow button when the bar runs out of room (`:6100-6134`). Greyed buttons carry reasons such as "This format does not use Shorts." and "This kind of project has no brief to fill in." (`shared/commandFacts.ts:45-72`).
- **Claimed precedent:** `research/view-switchers-and-window-chrome.md` (Word's view buttons in the status bar, VS Code, Resolve's page bar, Premiere's header tabs). Partly holds: Word does put view buttons and zoom at the right of its status bar (JH-SB, fetched). It does not hold for the rest. The code comment's claim that "VS Code keeps a permanent panel toggle in its status bar at all times" (`EditorPage.tsx:5860-5861`) is not what VS Code's docs say: the layout controls are in the title bar (VSC-LAY), and the status bar guideline never mentions view or panel buttons (VSC-SB). Premiere puts its mode switch in a header bar of its own (PR-HDR, search summary only); Resolve's page bar is a corpus lead only, not re-checked. The entry is help-page research, not a record of the screen.
- **Established pattern:** Word's status bar: page count, word count, language on the left; view buttons and the zoom slider on the right; the word count opens the Word Count dialog on click; right-click to customise (JH-SB, MS-WC, fetched). Scrivener's editor footer: zoom, word and character count, the target (SCR-FOOT, fetched third-party). VS Code: "Items that relate to the entire workspace … go on the left and items that are secondary or contextual … go on the right"; "Use short text labels"; "Use icons only when necessary" (VSC-SB, fetched). Apple: a bottom bar is "only to display a small amount of information directly related to a window's contents"; "Avoid putting critical information or actions in a bottom bar" (HIG-WIN, fetched).
- **The studio has, the pattern does not:**
  - 13 icon-only toggles plus the Navigator toggle and an overflow menu (`:4913-4964`, `:6100-6134`). Word has a few view buttons (Read Mode, Print Layout, Web Layout, by search summaries); VS Code asks for text labels and few icons (VSC-SB); Apple warns against actions in a bottom bar (HIG-WIN).
  - Four panel toggles ("Navigator", "Materials", "Shelf", "Properties"). No source puts panel toggles in the status bar (see the overall section).
  - Three destinations ("Brief", "Packaging", "Deliverables") that swap the middle. That is navigation, which VS Code keeps in the Activity Bar ("Lets you switch between views", VSC-UI).
  - Two time readouts side by side: "Reading ≈ 12 min" and "… 9 min run" (`:5969`, `:5987`). The words "≈" and "run" come from no source. Word shows words only; reading time is not a status-bar item in Word, Docs or Scrivener.
  - The save state is here. Google Docs shows it "to the right of document name after 'Star' and 'Move'", with "Saving…" then "All changes saved to Drive" (GD-ST, fetched); Word's AutoSave "appears in the upper-left corner, on the title bar" (MS-AS).
  - The format name as the first readout ("Video script"). Nearest is VS Code's language mode, which VS Code puts on the right as contextual (VSC-SB).
- **The pattern has, the studio lacks:** zoom in the bar (Word, Scrivener); a count you can click to see more (Word opens Word Count, MS-WC; Google Docs' box shows "Pages", "Words", "Characters", "Characters without spaces", GD-WC); a count for the selection (Word, MS-WC: "The status bar shows the word count for that selection and for the entire document"); right-click to choose what the bar shows (JH-SB).
- **Severity:** High. It is on screen in every session, and its crowded row of unlabelled icons is the part of the window least like Word or Scrivener.
- **One-line gap:** Word's status bar holds counts, a few view buttons and zoom; the studio's holds two clocks, the save state and 13 unlabelled buttons, four of which open panels that every source opens from the top.

#### pages/editor/EditorPage.tsx (project stage, `:5382-5602`) — the middle swapped for Brief, Packaging, Deliverables and the rest

- **For:** open a project-level page (the brief, the packaging, a deliverable, Hand off, a source) in the space where the writing was.
- **What it shows, in order:** the recovery banner if any (`:5400`), "Opening…" while the page loads (`:5405`), then one of: Names and terms, Keywords, Brief, Packaging, Deliverables, Sequence, a material's page, Hand off, or the placeholder (`:5407-5601`). The region is named for a screen reader as e.g. "Deliverables > Quote cards" (`projectStageLabel`, `:946-958`). The page is hidden, not closed (`:5232`); the Shelf and the Materials pane stand down (`:5679`, `:4276`, `:5320`). The way back is the project bar's leading button, named after the document ("← Script", `:4384-4396`).
- **Claimed precedent:** `research/sub-surfaces-and-the-way-back.md` (back control top-left; Microsoft's title-bar rule; one `main` landmark). The back placement holds (MS-BACK, fetched: "place the back button in the upper left corner of your app. If you customize the title bar, place the back button in the title bar"). The swap itself has no claimed precedent beyond ADR 0023 and ADR 0027.
- **Established pattern:** Scrivener: the binder gives "an overview of your projects" and the one editor is where "you compose your texts" (SCR-WIN, fetched), with "History" carets and next/previous document controls in the editor's header bar (SCR-FOOT, fetched third-party); that a selected binder item opens in that editor is not stated on the fetched pages. VS Code opens every such thing as an editor tab in the editor area ("Open files in each editor are displayed with tabbed headers (Tabs)", VSC-UI, fetched). Premiere's header switches whole modes, Import · Edit · Export (PR-HDR, search summary only).
- **The studio has, the pattern does not:** a page that is hidden while another surface takes its place, with no tab or history to show it is still open (`:5232`); a back button that names one level up, where Microsoft's shows an icon with the tooltip "Back" (MS-BACK); the Shelf disappearing while a project view shows (`:4276`, `:5679`).
- **The pattern has, the studio lacks:** tabs, so the writer can see what is open and move between the page and Packaging side by side (VS Code); back and forward history (Scrivener's header, MS-BACK's back stack).
- **Severity:** Medium. Video-type writers meet it on a main path (Brief, Packaging, Deliverables, Hand off); the swap is close to Scrivener's "select an item, the editor shows it", but with no tabs and no history.
- **One-line gap:** Scrivener and VS Code show the other page in the editor with a way to see what is open; the studio hides the writing and offers one back button.

#### pages/editor/EditorPage.tsx (`:5096-5110`) — the "unsaved changes were found" banner

- **For:** get back the work that was typed before the tab or browser closed.
- **What it shows, in order:** a strip under the formatting toolbar (and again at the top of a project view, `:5400`): "Unsaved changes from a previous session were found (backed up [date and time in the browser's own format])." · "Restore" · "Dismiss" (`:5098-5107`).
- **Claimed precedent:** a code comment names Word's Document Recovery pane, Word/Excel's AutoRecover bar and VS Code's session restore (`:5392-5394`), and ADR 0041. Word's pane is real, but its screen is a list, not a banner (below); VS Code's docs describe hot exit as a setting and say nothing about a prompt (VS Code "Basic Editing", https://code.visualstudio.com/docs/editing/codebasics, fetched).
- **Established pattern:** Word's "Document Recovery" pane: an "Available Files" list, each with "the date and creation time of any automatically saved document … under the document name"; open one to review it, or "Delete" from its arrow (MS-REC, fetched). For the banner form: GOV.UK's notification banner, placed "immediately before the page h1", one per page, with a title such as "Important" (GOV-NB, fetched).
- **The studio has, the pattern does not:** the passive "were found"; a full date-and-time in the browser's own format (`toLocaleString()`, `:5099`); "Dismiss" without saying what happens to the backup.
- **The pattern has, the studio lacks:** a way to look at the recovered text before choosing (Word opens it to review); a title or heading on the banner (GOV.UK); a "Delete" that says the copy goes (Word).
- **Severity:** Low. Rarely seen; the shape is close to a notification banner, and the gaps are words and the missing preview.
- **One-line gap:** Word lets the writer open and look at a recovered file before keeping it; the studio asks Restore or Dismiss blind.

#### pages/editor/EditorPage.tsx (`:3632-3775`) — the "Added under Deliverables" notices

- **For:** tell the writer where a quote card, shot, pronunciation, breath mark or keep-as-is phrase went, without moving them.
- **What it shows, in order:** a dark pill at the bottom centre (`shared/noticeToast.css:6-26`) that stays until closed (`sticky: true`): "Added under Deliverables > Quote cards. You are still where you were in the script." with "Open it" and a "Dismiss" icon (`:3634`, `:3636`; `shared/NoticeToast.tsx:62-71`). Others: "Kept as-is. It is listed under Deliverables > Translations to keep verbatim. You are still where you were in the script." (`:3709`); "Pronunciation added. It stands after the word in the script, and is listed under Deliverables > Pronunciation. You are still where you were in the script." (`:3742`); "Breath mark added. It stands after this point in the script — a reading cue, never a change to the words or the runtime clock." (`:3772`); "Those words have changed since the checks ran. Run them again to see where things stand." (`commandFacts.ts:328-329`); "Added “X” to Names and terms." (`commandFacts.ts:346-348`).
- **Claimed precedent:** none in the file for the words; `research/sub-surfaces-and-the-way-back.md` for "an offer … must not expire while they don't move".
- **Established pattern:** the snackbar: "brief messages about app processes at the bottom of the screen", parts "Supporting text", "Action (optional)", "Close button (optional)", one at a time, with an indefinite length available (M-SNACK, fetched). Gmail's "Conversation moved to Trash" with Undo is the familiar case (search summary only).
- **The studio has, the pattern does not:** long, two- and three-sentence messages; the reassurance "You are still where you were in the script." repeated in four notices; an explanation of what the mark is not ("never a change to the words or the runtime clock"); "Deliverables > Quote cards" with a ">" path inside a sentence.
- **The pattern has, the studio lacks:** brevity: one short line, then the action (M-SNACK "brief messages").
- **Severity:** Medium. Video-type writers see these each time they mark a quote card, shot or pronunciation, and the length and wording read as explanation, not a status line.
- **One-line gap:** A snackbar says what happened in a few words and offers one action; these explain where the writer still is and what the mark does not do.

#### pages/editor/EditorPage.tsx (`:5776-5800`) — the "Section removed · Undo" toasts

- **For:** undo removing a section, for six seconds (`UNDO_WINDOW_MS`, `:275`).
- **What it shows, in order:** one pill per removed section, "Section removed" · "Undo" (`:5791-5797`), up to three at once (`MAX_VISIBLE_TOASTS`, `:286`), then "2 more sections removed" for the rest (`:5784-5787`).
- **Claimed precedent:** the shared toast (C-027); no source for the stacking.
- **Established pattern:** the snackbar with an Undo action; "Only one snackbar displays at a time" (M-SNACK, fetched).
- **The studio has, the pattern does not:** up to three stacked toasts plus a count line.
- **The pattern has, the studio lacks:** one toast that replaces the last; nothing else missing.
- **Severity:** Low. Close to the pattern; the stack shows only when several sections are removed within six seconds.
- **One-line gap:** Material shows one snackbar at a time; the studio stacks up to three and a count.

#### pages/editor/EditorPage.tsx (`:5827-5836`) — the "Marks" chooser

- **For:** pick one record when a click lands on words that carry several marks.
- **What it shows, in order:** a menu at the pointer named "Marks" (`:5829`), one row per record, worded as Findings words it (`anchoredRecords.ts`).
- **Claimed precedent:** ADR 0054 (the session's own).
- **Established pattern:** no source found this pass for a menu that lists stacked annotations under a click. Nearest: a context menu at the pointer (the studio's own `ContextMenu`).
- **The studio has, the pattern does not:** a menu that opens on a plain left click.
- **The pattern has, the studio lacks:** no source found.
- **Severity:** Low. Rarely seen.
- **One-line gap:** No product was found that opens a menu on a plain click to choose between marks; this is the studio's own mechanism.

#### pages/editor/EditorPage.tsx (`:5295`, `:5405`) — the "Opening…" line

- **For:** show that a page is loading.
- **What it shows, in order:** the one line "Opening…" in the space the page will fill.
- **Claimed precedent:** the app shell's same line (`app/AppShell.tsx:753`).
- **Established pattern:** a progress indicator. Apple: "Avoid vague terms like loading or authenticating because they seldom add value"; on macOS "Avoid labeling a spinning progress indicator" (HIG-PI, fetched).
- **The studio has, the pattern does not:** a word with no indicator.
- **The pattern has, the studio lacks:** a spinner or bar.
- **Severity:** Low. It shows for a moment, once per session per page.
- **One-line gap:** Apple uses a spinner with no label; the studio uses a label with no spinner.

#### pages/editor/EditorPage.tsx (`:1890-1975`; menu words in `app/commands.ts:2456-2493`) — saved layout

- **For:** put the panels back the way the writer likes them.
- **What it shows, in order:** four View menu rows: "Default layout", "Hide panels", "Save current layout", "Restore saved layout" (`commands.ts:2458-2484`). Saving shows no message. "Restore saved layout" greys with "Use “Save this layout” first — then this puts the panels back where they were." (`commands.ts:2490`), which names a command that does not exist: the row is "Save current layout".
- **Claimed precedent:** "the After Effects / Premiere 'Workspaces' idea" (`EditorPage.tsx:321`).
- **Established pattern:** Scrivener's "Window > Layouts > Manage Layouts": a list with "+", a "…" menu ("Update Selected Layout", "Export Selected Layout", "Import Layout") and "Use" (SCR-LAY, fetched); Final Cut's predefined and custom workspace layouts (FCP, fetched).
- **The studio has, the pattern does not:** one unnamed slot; a greyed reason naming "Save this layout".
- **The pattern has, the studio lacks:** named layouts, more than one, and built-in ones to choose from (Scrivener, Final Cut).
- **Severity:** Low. Menu-only, rarely used; one word mismatch is a bug to fix now.
- **One-line gap:** Scrivener keeps a list of named layouts; the studio keeps one, and its greyed reason names a command that is not there.

---

#### pages/editor/ProjectBar.tsx — the project bar (title row)

- **For:** see which project is open, rename it, go back to the Library, and go to Hand off.
- **What it shows, in order:** (one row, under the app's menu bar row, `app/AppShell.tsx:727`)
  1. "← Library" (named "Back to the Library"; on a project view "← Script", named "Back to “Script”"; on a deliverable "← Deliverables") (`ProjectBar.tsx:194-196`; words from `EditorPage.tsx:4371-4396`).
  2. A thin divider (`:197`).
  3. The project name; double-click to rename, the field is named "Project name" (`:199-214`). When the writer saves a project that still carries its type's name, the field opens by itself with the name selected, once per save until answered (`:182-187`; `EditorPage.tsx:1177-1191`).
  4. The project type, e.g. "YouTube video", hidden when it equals the name (`:217-219`; `packages/packs/src/projectTypes.ts:398`).
  5. The "Promise" strip: the label "PROMISE" (upper case by CSS, `editor.css:188-195`), then the brief's idea · the aim · the chosen title · the hook's first line, or the placeholder "Write the one idea in the Brief, set the title in Packaging, and write the hook, to pin them here while you work." (`PromiseStrip.tsx:46-86`, rendered at `ProjectBar.tsx:221`).
  6. "Hand off" at the trailing end, tooltip "Hand off — the finished work as one folder to hand over", greyed with "This kind of project has no hand-off folder to make." (`:231-246`; `shared/commandFacts.ts:83-107`). It goes to the Hand off page; it does not open a dialog.
- **Claimed precedent:** `research/sub-surfaces-and-the-way-back.md` (Apple's back button carrying the previous title; Microsoft's back in a custom title bar; Apple's cap of "title + back + one control") and `research/export-destinations-and-primary-actions.md` (Premiere's header; Final Cut, Descript, Docs and Figma's top-right action) (`:50-115`). Partly holds. The back placement holds (MS-BACK, fetched). The cap does not: it is the archived iOS navigation-bar text, a phone rule, and the bar now carries five things, as the file's own comment admits (`:62-64`, `:31-34`). The comment also records that the Hand off control departs from what its own research found: "every surveyed primary action opens a panel IN PLACE and not one of them navigates away" (`:101-104`). Both files are help-page research, not pattern records.
- **Established pattern:** a document window's title area. Apple: "Elements that let people return to the previous document and show or hide a sidebar appear at the far leading edge, followed by the view title. Next to the title, the toolbar can include a document menu … such as Duplicate, Rename, Move, and Export"; the trailing edge holds "a primary action like Done" (HIG-TB, fetched). Google Docs: the save status sits "to the right of document name after 'Star' and 'Move'" (GD-ST, fetched). Figma: "click next to the file name" to open the file menu, which allows "renaming the file" (FIG-NAV, fetched). Naming: "a new document's title is 'Untitled' until people choose a custom name" and "avoid making people take an explicit action to save their work" (HIG-FM, fetched).
- **The studio has, the pattern does not:**
  - The "Promise" strip in the title row (`:221`). No source shows the piece's idea, title and hook pinned beside the document name. From the code it shows on every project type, not only the video: `ProjectBar` always renders it, and `EditorPage.tsx:5153-5160` passes a promise whenever a document is open, because `packagingOf` returns a record for any document (`EditorPage.tsx:1367-1370`). So a blank project's bar reads "PROMISE" and its first line, and an empty one shows the placeholder that points at a Brief and a Packaging the type does not have. This is a per-type availability defect against ADR 0002 and ADR 0222 §7 (not checked in a browser).
  - The type label beside the name ("YouTube video", `:218`). No source shows a type label there.
  - The back button's word names the destination ("Library", "Script"). Microsoft's is an icon with the tooltip "Back" (MS-BACK); the named back button is iOS's.
  - "Hand off" as the trailing action, and it leaves the page. Docs and Figma's trailing action is "Share", which opens a dialog (corpus lead `team-sharing-in-docs-figma-notion.md`; not re-fetched this pass). Premiere's nearest, "Export", is a header mode (PR-HDR, search summary only).
  - The name opens for editing by itself on save while unnamed (`:182-187`). HIG-FM asks for no explicit save step at all; nearest is a first Save dialog asking for a name (no source fetched this pass).
  - Rename by double-click. Figma and Apple put rename in a menu beside the title (FIG-NAV, HIG-TB).
- **The pattern has, the studio lacks:** the save state beside the name (Docs, GD-ST; Word's AutoSave on the title bar, MS-AS); a document menu beside the title with Rename, Duplicate, Move, Export (HIG-TB); "Share" beside the title (here it sits in the menu bar's corner, `AppShell.tsx:727-737`); the sidebar toggle at the leading edge (HIG-TB; here it is in the status bar).
- **Severity:** High. Every writer sees it every session. The skeleton (back, name, one action at the end) matches Apple's toolbar, but the Promise strip shows on every project type with a video-only placeholder, and "Hand off" is an invented word for a button that moves the writer away.
- **One-line gap:** The title row should be back, name with its menu and save state, and the primary action; the studio adds a type label and a video-only Promise strip on every project, and its action button navigates.

#### pages/editor/TabStrip.tsx — the tab row (Shelf, Properties, Craft, Packaging)

- **For:** switch between the tabs of a panel ("Findings", "Rhythm" in the Shelf; "Inspector", "Version history", "Craft" in Properties, `PropertiesPanel.tsx:48-52`).
- **What it shows, in order:** a row of text tabs, the chosen one marked (`TabStrip.tsx:78-101`); the panel below it (`:117-128`). No words of its own; labels come from each caller.
- **Claimed precedent:** the WAI-ARIA tabs pattern with automatic activation (`:47-48`). Holds, with one departure below. The head comment's list of users is out of date: the Navigator no longer uses it (`:6-7`; users are `Shelf.tsx:152`, `PropertiesPanel.tsx:184`, `CraftTab.tsx:1242`, `packaging/PackagingView.tsx:654`).
- **Established pattern:** WAI-ARIA tabs: "It is recommended that tabs activate automatically when they receive focus"; tablist, tab with `aria-selected` and `aria-controls`, tabpanel with `aria-labelledby` and `tabindex="0"` when it has no focusable content (APG-TABS, fetched). The look: VS Code's Panel shows "a single tab at a time" (VSC-UX, fetched).
- **The studio has, the pattern does not:** Up and Down arrows switch tabs on a horizontal row (`:53-59`). APG: "If the tab list is horizontal, it does not listen for Down Arrow or Up Arrow so those keys can provide their normal browser scrolling functions." The tabpanel always takes `tabIndex={0}`, even when it has focusable content (`:124`); APG asks for it only when it has none.
- **The pattern has, the studio lacks:** nothing else.
- **Severity:** Low. Close to the pattern; the difference is two keys and a tab stop.
- **One-line gap:** A horizontal tab row should leave Up and Down to scrolling; this one uses them to switch tabs.

#### pages/editor/Shelf.tsx — the bottom shelf

- **For:** see the writing checks as a list to jump through ("Findings"), and the sentence strip and timeline lanes ("Rhythm").
- **What it shows, in order:** a drag edge on top, "Resize shelf" (`:139-147`) · the header: tabs "Findings" and "Rhythm" (`:152`; `shelfTabs.ts`), then an icon-only chevron-down button "Hide shelf" at the trailing end (`:153-160`) · the panel: `FindingsPanel` (`:164-196`), or `RhythmTab` above `TimelineLanes` (`:197-218`). Hidden by default (`EditorPage.tsx:1444`); opened with View ▸ "Show shelf" ⌘J (`app/commands.ts:1967-1970`), the status bar's Shelf icon, or View ▸ Review writing (`app/commands.ts:1975`). It stands down while a project view shows (`EditorPage.tsx:4276`).
- **Claimed precedent:** "the one every studio tool has: Premiere's timeline, Logic's editors, VS Code's panel" (`:13-16`), and ADR 0013's two-tab budget. Partly holds for the frame (VS Code's panel) and the Rhythm tab's timeline lanes (a timeline at the bottom is the NLE pattern). It does not hold for the contents: the corpus's own entry `bottom-panels-across-studios.md` finds writing tools have "NO bottom panel, only a status BAR (5/5 prose, zero exceptions)", that checks dock on the right in prose tools, and that a checks-plus-sentence-rhythm dock is "unsupported"; "the sentence-length strip has no bottom-panel precedent anywhere".
- **Established pattern:** VS Code's Panel: "An additional space for views below the editor region. By default, it contains output, debug information, errors and warnings, and an integrated terminal" (VSC-UI, fetched); its commands include "Hide Panel", "Maximize Panel", "Restore Panel", "Move Panel Left", "Move Panel Right", and alignment "Center" (default, "The panel spans the width of the editor area only"), "Justify", "Left", "Right" (VSC-SRC, VSC-LAY, fetched). Its default views are "the Terminal, Problems, and Output", "viewed in a single tab at a time" (VSC-UX, fetched). For the Rhythm lanes, the NLE timeline under the viewer (FCP: "the browser, viewer, timeline, sidebar, and inspector", fetched).
- **The studio has, the pattern does not:**
  - The name "Shelf", which no source uses (VS Code "Panel"; Xcode "Debug area" per the corpus).
  - A checks list at the bottom of a writing tool; the writing tools checked put checks on the right (corpus lead: Word's Editor pane, Ulysses' suggestions).
  - A chevron-down icon for Hide, with no tooltip (`:153-160`; no `Tooltip` wrapper, unlike the status bar buttons). VS Code's control is named "Hide Panel" (VSC-SRC).
- **The pattern has, the studio lacks:** Maximize and Restore (VSC-SRC, VSC-LAY); moving the panel to another side (VSC-SRC); a choice of alignment (VSC-LAY). The studio's fixed span, under the page and the right dock (`editor.css:346-348`), is VS Code's "Right" alignment, not its default "Center" ("The panel spans the width of the editor area only").
- **Severity:** Medium. Hidden by default, so many writers never open it; when they do, its frame is VS Code's but its contents follow no writing tool.
- **One-line gap:** The frame copies VS Code's panel but drops Maximize and a named Hide, and it holds checks and a sentence strip that writing tools keep elsewhere or do not have.

#### pages/editor/Resizer.tsx — the drag edge between panes

- **For:** make a dock or the Materials pane wider or narrower, or the Shelf taller.
- **What it shows, in order:** a 7px strip at the pane's edge with a resize cursor; a 1px line lights on hover and focus (`editor.css:834-875`). Named "Resize navigator", "Resize properties", "Resize shelf", "Resize materials pane" (callers: `NavigatorDock.tsx:273`, `PropertiesPanel.tsx:247`, `Shelf.tsx:141`, `materials/MaterialReader.tsx:1503`). Arrows move it 16px; Home and End go to the pane's minimum and maximum (`Resizer.tsx:24`, `:41-50`).
- **Claimed precedent:** the WAI-ARIA Window Splitter (`:11-14`). Holds for most of it.
- **Established pattern:** APG Window Splitter: arrows move it; "Enter: If the primary pane is not collapsed, collapses the pane. If the pane is collapsed, restores the splitter to its previous position"; Home and End optional; the separator "has aria-controls referring to the primary pane" (APG-SPLIT, fetched). Apple: "Set reasonable defaults for minimum and maximum pane sizes … keep the divider visible"; "Prefer the thin divider style" (HIG-SV, fetched). Figma: "Hover your cursor over the right-edge of the sidebar. A bidirectional arrow will appear. Click and drag" (FIG-NAV, fetched).
- **The studio has, the pattern does not:** nothing invented.
- **The pattern has, the studio lacks:** Enter to collapse and restore the pane; `aria-controls` naming the pane it sizes (APG-SPLIT).
- **Severity:** Low. It looks and drags like the pattern; the gaps are for keyboard and screen-reader users.
- **One-line gap:** The splitter lacks Enter to collapse and restore, and does not point at the pane it sizes.

#### pages/editor/ManuscriptMasthead.tsx — the Keywords filter above the page

- **For:** read only the parts of the page about one keyword; the rest fades.
- **What it shows, in order:** only when the document has keywords (`:139`): a button with an icon and "Keywords" (or the chosen keyword) (`:151-162`) · beside it, while a keyword is chosen, "3 of 12 sections" (`:167-171`) · on press, a menu named "Keywords": "All", then one row per keyword, a tick on the chosen one (`:172-209`). Escape or a click outside closes it (`:115-131`).
- **Claimed precedent:** `research/keyword-filtering-presentation.md` (Miro's dimmed search, iA Writer's Focus fade, Excel AutoFilter's "6 of 9 records found") (`:20-27`). Does not hold as a pattern: the entry is help-page research on what features do, and it says itself that "no single real tool combines continuous prose + section grain + tag-driven + dim-not-hide". Excel's count sits in the status bar, not beside the filter control (Contextures and Microsoft community pages, search summary only).
- **Established pattern:** no published pattern shows this screen. Nearest: a filter menu with a single choice and a result count, as in Excel's AutoFilter, whose status bar reads "10 of 37 records found" (search summary only); and iA Writer's Focus fade for the dimming (corpus lead, not re-fetched).
- **The studio has, the pattern does not:** a filter control at the top of the writing, inside the page's scroll area; the count beside the control; "All" as the clear row; the word "sections" in the count.
- **The pattern has, the studio lacks:** no source found for a matching layout.
- **Severity:** Medium. Rarely seen (only once a document carries keywords), but the layout and words have no published source.
- **One-line gap:** No product shows a keyword filter at the top of a prose page; the control and its count are the studio's own assembly of neighbouring features.

---

### Summary

| Surface | Pattern | Severity | One-line gap |
|---|---|---|---|
| pages/editor/EditorPage.tsx (whole window) | Scrivener's three-pane window; Apple split view with trailing inspector; VS Code's panel | High | The docks match Scrivener, but the controls that open them and switch views sit in the status bar, and the middle swaps to nine other pages. |
| EditorPage.tsx status bar | Word's status bar; Scrivener's footer; VS Code status bar guideline; Apple's bottom-bar rule | High | Word holds counts, a few view buttons and zoom; the studio holds two clocks, the save state and 13 unlabelled buttons, four of them panel toggles every source puts at the top. |
| EditorPage.tsx project stage | Scrivener's one editor with header history; VS Code editor tabs | Medium | The writing is hidden behind Brief, Packaging and the rest with one back button and no tabs or history. |
| EditorPage.tsx recovery banner | Word's Document Recovery pane; GOV.UK notification banner | Low | Word lets the writer open a recovered file before keeping it; the studio asks Restore or Dismiss blind. |
| EditorPage.tsx "Added under Deliverables" notices | Material snackbar | Medium | Two- and three-sentence explanations where a snackbar says what happened in a few words. |
| EditorPage.tsx "Section removed · Undo" toasts | Material snackbar with Undo | Low | Up to three stacked toasts and a count, where Material shows one. |
| EditorPage.tsx "Marks" chooser | no source found; nearest a context menu | Low | A menu on a plain click is the studio's own mechanism. |
| EditorPage.tsx "Opening…" line | Apple progress indicator | Low | A label with no spinner, where Apple uses a spinner with no label. |
| EditorPage.tsx saved layout | Scrivener's Manage Layouts; Final Cut workspaces | Low | One unnamed slot, and its greyed reason names "Save this layout", a command that does not exist. |
| pages/editor/ProjectBar.tsx | Apple toolbar (back, title, document menu, primary action); Docs' title with save status | High | Adds a type label and a video-only Promise strip on every project type, and its "Hand off" button navigates away. |
| pages/editor/TabStrip.tsx | WAI-ARIA tabs | Low | Uses Up and Down to switch tabs on a horizontal row, which the pattern leaves to scrolling. |
| pages/editor/Shelf.tsx | VS Code's Panel | Medium | Copies the panel frame without Maximize or a named Hide, and holds checks and a sentence strip no writing tool puts at the bottom. |
| pages/editor/Resizer.tsx | WAI-ARIA window splitter; Apple split view dividers | Low | No Enter to collapse and restore, and no link to the pane it sizes. |
| pages/editor/ManuscriptMasthead.tsx | no published pattern; nearest Excel AutoFilter's count | Medium | A keyword filter at the top of a prose page, with its count beside it, has no published source. |

---

## Part 4 — the menus, commands and small bars

_Audit against ADR 0237 (a surface copies an established pattern). Read-only. Written 2026-09-24._

### The guard gap, first

None of the seven files is in any list in `app/precedents.test.ts`, and the guard cannot reach them as it stands:

- The net is `SURFACE_SUFFIX = /(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$/` (precedents.test.ts:395), walked under `pages/` only (precedents.test.ts:730-742). `MenuBar.tsx`, `ContextMenu.tsx`, `FindReplaceBar.tsx`, `MobileMenu.tsx` and `MobileTabBar.tsx` (it ends in "Bar", not "Tab") miss the suffix; `app/CommandPalette.tsx` and `app/AppShell.tsx` sit outside `pages/` altogether.
- Even listed, the word check would see almost nothing. These files render words handed in as data. Every menu label, every greyed reason and every shortcut lives in constants in `app/commands.ts`, `app/contextMenus.ts` and `shared/commandFacts.ts`, and the guard's own head says "It cannot see text held in a variable or a constant" (precedents.test.ts:70-71). Listed today, `MenuBar.tsx` would be checked for three strings: "✓", "▸" and "Main menu".
- So the studio's whole command vocabulary (the six menus, four context menus, the palette, the phone menu) sits outside ADR 0237's word check. A record for these surfaces needs the check pointed at the registry's labels, not at the renderer files.

Sources used across this part (all read 2026-09-25 unless marked):

- Apple HIG, "The menu bar": https://developer.apple.com/design/human-interface-guidelines/the-menu-bar (fetched, through its data file https://developer.apple.com/tutorials/data/design/human-interface-guidelines/the-menu-bar.json; the page itself returned only its title)
- Apple HIG, "Context menus": https://developer.apple.com/design/human-interface-guidelines/context-menus (fetched, same data-file route)
- Apple HIG, "Tab bars": https://developer.apple.com/design/human-interface-guidelines/tab-bars (fetched, same data-file route)
- Microsoft, Win32 UX guide, "Menus": https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus (fetched; written for Windows 7, which the page says itself)
- Google Docs Editors Help, "Keyboard shortcuts for Google Docs": https://support.google.com/docs/answer/179738 (fetched)
- Google Docs Editors Help, "Find and replace": https://support.google.com/docs/answer/62754 (fetched)
- How-To Geek, "How to Use Find and Replace in Google Docs": https://www.howtogeek.com/781902/how-to-use-find-and-replace-in-google-docs/ (fetched; a third-party walkthrough of the Docs window)
- Microsoft Support, "Find and replace text" (Word): https://support.microsoft.com/en-us/office/find-and-replace-text-c6728c16-469e-43cd-afe4-7708c6c779b7 (fetched; its text names "Match case" and "Use wildcards"; I found no Arabic options on it)
- VS Code, UX guidelines, "Command Palette": https://code.visualstudio.com/api/ux-guidelines/command-palette (fetched)
- VS Code docs, "User interface": https://code.visualstudio.com/docs/getstarted/userinterface and "Tips and tricks": https://code.visualstudio.com/docs/getstarted/tips-and-tricks (fetched)
- VS Code docs, "Basic editing", Find and Replace: https://code.visualstudio.com/docs/editing/codebasics (fetched)
- Figma Help, "Use the actions menu in Figma Design": https://help.figma.com/hc/en-us/articles/23570416033943-Use-the-actions-menu-in-Figma-Design (fetched)
- Figma Help, "Guide to the file browser": https://help.figma.com/hc/en-us/articles/14381406380183-Guide-to-the-file-browser (fetched)
- Material 3 (Navigation bar, Menus, Bottom sheets, Top app bar): the m3.material.io pages render by script and returned only their titles today. The quotes below come from the corpus entry `research/mobile-app-shell-and-navigation.md`, which fetched them through a reader proxy on 2026-08-25 (corpus lead, not re-fetched).

#### pages/editor/MenuBar.tsx (with app/commands.ts) — the menu bar

- **For:** the writer reaches every command of the open project from six menus at the top of the editor, with the key for each shown beside it.
- **What it shows, in order:** one row, `role="menubar"` named "Main menu" (MenuBar.tsx:724-729), six titles, then a corner cluster at the trailing end (MenuBar.tsx:788; filled in AppShell.tsx:727-735 with the role pill "View only" / "Commenting", the people in the project, Share, and the account initial). The desktop bar shows in the editor only (AppShell.tsx:724-737). Each dropped row has a ✓ column for toggles (MenuBar.tsx:638-642), the label, a trailing shortcut column (646-650), "▸" for a submenu (689-691), and a hover tooltip with the reason when greyed (616, 671). Menus appear in the order their first command is declared (commands.ts:2691-2764):
  - **File** (19 rows, 13 groups): New project ▸ (one row per project type, commands.ts:561-564) · Add document ▸ (Add a Short, 645-646; Add document from Script ▸ with Newsletter, Thread, Article, 711-731) ⁄ Save ⌘S (755) ⁄ Share… (780, shown only when accounts are on, 783) ⁄ Rename… (800) · Use this one in the hand-off (836) · Set aside (853) · Bring back (873) ⁄ Export ▸ (the format's presets, 892-894) ⁄ Hand off… (931, `HANDOFF_LABEL` commandFacts.ts:83) ⁄ Download a copy (.ktb)… (996) · Add a Project Copy (.ktb)… (1015) ⁄ Back up now (1030) ⁄ Import older writing (.txt, .md, .docx)… (1038) ⁄ Version history (1054) · Name this draft… (1074) ⁄ Delete "‹title›" (1086) ⁄ Close (1111) ⁄ Preferences… ⌘, (1129).
  - **Edit** (20 items): Undo ⌘Z · Redo ⇧⌘Z (1145, 1156) ⁄ Bold ⌘B · Italic ⌘I · Underline ⌘U · Strikethrough ⇧⌘X · Emphasis mark · Highlight · Text colour (commandFacts.ts:193-225) ⁄ Right-to-left text direction · Left-to-right text direction (commands.ts:1186-1187) ⁄ Find and replace ⌘F (1204) ⁄ Arabic ▸ (Remove diacritics, Remove tatweel, Restore ordinary letters, Use Arabic punctuation, Arabic-Indic digits, Western digits; commandFacts.ts:246-253) ⁄ Add to Names and terms (commandFacts.ts:343) · Link source passage (1291) · Link to source ▸ (one row per material, or "No materials yet", 1307-1323) ⁄ Open "‹material›" · Remove "‹material›" (1342-1358) ⁄ Save this line (1387) · Park a worry ⌥⌘W (1404).
  - **Insert**: Add section after "‹section›" (1435) · Remove "‹section›" (1448) · Split "‹section›" here ⌥⌘K (1483) · Insert a section here (1511) · Join with "‹next›" ⌥⇧⌘K (1525) ⁄ Add take to "‹section›" (1555) · Add Held Beat to "‹section›" (1575) ⁄ Add comment ⌥⌘M (1593) · Add on-screen text (1608) · Add quote card (1621) · Add to shot list (1636) · Keep as-is (do not translate) (1653) · Add pronunciation guide (1673) · Add breath mark ⌥⌘R (1701).
  - **Markers**: Mark "‹section›" as a Short, which becomes Remove Short mark from "‹section›" once marked (1737-1745) · Make this a Short document: "‹section›" (1777) ⁄ Mark "‹section›" as a setup (1819) · Mark as the payoff for "‹setup›" (1847).
  - **View** (25 items): Back to the Library, or the page's own back label (1910; EditorPage.tsx:4373) ⁄ Show navigator ⌥⌘B · Show properties ⌥⌘I · Show shelf ⌘J, each with a ✓ (1947-1968) ⁄ Review writing (1988) ⁄ Focus lens ⇧⌘F · Skim ⇧⌘K · Shorts · Coverage · Teleprompter · Preview · Side by side (2009-2117) ⁄ Brief · Packaging · Deliverables (2171-2190) ⁄ Marks ▸ (All, None, Comments, Source links, Screen-note anchors, Shot list, Kept as-is) · Editor width ▸ (Standard, Wide, Full) · Text size ▸ (Standard, Large, Largest) · Materials beside the script · Read beside ▸ · Read "‹material›" beside the script (2220-2443) ⁄ Default layout · Hide panels · Save current layout · Restore saved layout (2458-2484).
  - **Help**: Command palette ⌘K (2520) ⁄ Studio help (2531) · Open the tutorial project (2546) ⁄ About Katib Studio (2562).
- **Claimed precedent:** MenuBar.tsx has no `Precedent:` line; its head says "modelled on Google Docs / Word" (MenuBar.tsx:21-22). The menu comment in commands.ts:447-480 cites `reference/menus-terminology-research-2026-08-17.md` Task 1 and `research/menu-ordering-and-command-names.md`. It holds only in part. The second entry quotes real rule pages (Microsoft's Win32 menu guide, Apple's menu anatomy) for grouping, separators, Delete's place and the ellipsis, and the bar follows those rules fairly well. Neither entry shows a real product's menu contents row by row: the 2026-08-17 survey takes Google Docs' menu bar from a third-party blog (Adazing) and set Word aside as Ribbon-only. So no source backs the rows themselves, and most of the words ("Set aside", "Bring back", "Park a worry", "Save this line") trace to ADRs, which ADR 0237 no longer counts.
- **Established pattern:** the standard menu bar for a program that makes documents. Apple HIG "The menu bar" (fetched 2026-09-25) lists File (New, Open, Open Recent, Close, Save, Duplicate, Rename…, Move To…, Export As…, Revert To, Page Setup…, Print…), Edit (Undo, Redo, Cut, Copy, Paste, Paste and Match Style, Delete, Select All, Find ▸ with Find, Find and Replace, Find Next, Find Previous, then Spelling and Grammar…), Format, View, and the app's own menus "between the View menu and the Window menu", then Help ("YourAppName Help"). Microsoft's Win32 guide (fetched 2026-09-25) gives the same standard bar: File, Edit (Undo, Redo ⁄ Cut, Copy, Paste ⁄ Select all ⁄ Delete ⁄ Find…, Replace… Ctrl+H), View, Tools (Options), Help ("‹program name› help", "About ‹program name›"). It sets "groups of seven or fewer", "Don't put more than 25 items within a single level", "Use sentence-style capitalization", and "Don't change menu item names dynamically" except for object names. Google's own shortcut page (fetched 2026-09-25) confirms Docs' menus as File, Edit, View, Insert, Format, Tools, Help, each opened from the keyboard (Alt+f / Ctrl+Option+f, and so on), with Find ⌘F, Find and replace ⌘⇧H (Ctrl+H), Word count ⌘⇧C, Version history ⌥⇧⌘H, Show keyboard shortcuts ⌘/, and "Search the menus" ⌥/.
- **The studio has, the pattern does not:**
  - Menu order File · Edit · Insert · Markers · View · Help. Apple puts an app's own menus (Markers) after View; Docs puts View before Insert.
  - Formatting rows in Edit (commandFacts.ts:193-205). Apple and Docs put them in a Format menu. The six-menu cap that forbids one is the studio's own (ADR 0013/0033); Microsoft allows up to 10 menus.
  - Rows no source has, in words no source uses: "Use this one in the hand-off", "Set aside", "Bring back", "Hand off…", "Download a copy (.ktb)…", "Add a Project Copy (.ktb)…" (Title Case, against the sentence case every other row uses and Microsoft asks for), "Back up now", "Import older writing (.txt, .md, .docx)…", "Name this draft…" (Docs' own word, per the corpus, is "Name current version"), "Save this line", "Park a worry", "Keep as-is (do not translate)", "Add Held Beat", "Review writing", "Focus lens", "Materials beside the script".
  - Video words in rows every project type sees: "Materials beside the script" and "Read … beside the script" (commands.ts:2383, 2441), and greyed reasons such as "There is no Arabic in this script yet." (commandFacts.ts:310) and "Select the line of script this belongs to first." (commands.ts:1614, 1627).
  - Remove, Split and Join rows under Insert (commands.ts:1448-1540). They are not things put into the piece, so the menu's name does not predict them (Microsoft: category names "predictable enough so that users aren't surprised").
  - A label whose verb flips with the selection: "Mark … as a Short" becomes "Remove Short mark from …" (commands.ts:1737-1745). Microsoft: "Don't change menu item names dynamically"; use a checkmark for a state.
  - Thirteen separator groups for File's 19 rows, most holding one row. The sources group related rows; none shows a run of one-row groups.
  - A tooltip carrying the greyed reason on each disabled row (MenuBar.tsx:616). No source shows one; it is the studio's own rule (ADR 0047, F4). It belongs in the record's Differences table.
  - "Studio help" (commands.ts:2531), where Apple and Microsoft name the app: "Katib Studio Help".
  - Two defects in the words. "Restore saved layout" is greyed with 'Use “Save this layout” first' (commands.ts:2490), but the row is called "Save current layout" (2476). "Import older writing…" needs the library (commands.ts:376-379, 1041), yet the desktop bar shows only in the editor (AppShell.tsx:726), so on desktop this row is always greyed, reading "Go back to the Library first."
  - "Share…" is hidden, not greyed, when accounts are off (commands.ts:783). It is the one exception to the bar's own greyed-not-hidden rule, which is Apple's ("disable the action instead of hiding it").
- **The pattern has, the studio lacks:** Cut, Copy, Paste, Paste without formatting (Apple "Paste and Match Style"), Select all and Delete in Edit; Find next and Find previous as rows; a separate Find and replace key (Ctrl+H or ⌘⇧H: Docs and Microsoft), since the studio's one row takes ⌘F; Open and Open Recent (a way to another project without going back to the Library); Duplicate or Make a copy; Print; a Format menu; Word count and Spelling and grammar (Docs' Tools; Apple's Edit); Help ▸ Keyboard shortcuts (Docs ⌘/); a key that opens a menu from the keyboard (Docs: Alt+f / Ctrl+Option+f; MenuBar.tsx has no such key, and I found none in app/ or shared/).
- **Severity:** High. Every writer meets this bar in every session. Edit lacks the four rows every editor opens with, the order differs from both Apple and Docs, and about a third of the rows use words no product uses.
- **One-line gap:** The bar follows the published rules for grouping and ellipses, but not the published menus. Edit has no Cut, Copy, Paste or Select all, formatting sits in Edit instead of a Format menu, and many rows use the studio's own words.

#### app/CommandPalette.tsx — the command palette

- **For:** the writer types part of a command's name and runs it from the keyboard, from any screen.
- **What it shows, in order:** a scrim over the screen. On it, a centred panel, `role="dialog"` named "Command palette" (CommandPalette.tsx:192-211). Inside: one field, placeholder "Type a command…" (212-225); "No matching commands" when nothing matches (231); a list named "Commands" (232-238) of groups, each headed by the command's menu path joined with " > ", such as "File", "File > Export", "View > Editor width" (247, 51-53); in each row, the label and its key (268-273). It lists only commands that can run now; greyed ones are left out (67). It opens with ⌘K or Ctrl+K from anywhere unless a window is open (AppShell.tsx:125-130, 651-658), and from Help ▸ Command palette (commands.ts:2520).
- **Claimed precedent:** no `Precedent:` line. The head names "the VS Code / Linear pattern" (CommandPalette.tsx:20) and cites nothing. VS Code does publish its palette (below), so the claim is real, but it was never recorded, and the surface departs from it.
- **Established pattern:** a command palette. VS Code UX guidelines, "Command Palette" (fetched 2026-09-25): "Add keyboard shortcuts where appropriate", "Use clear names for commands", "Group commands together in the same category", and the example shows "commands each displaying a clear `category` prefix". VS Code docs (fetched 2026-09-25): the palette gives "Access all available commands based on your current context", with "the default keyboard shortcut alongside the command", opened by ⇧⌘P. Figma's actions menu (fetched 2026-09-25): "Command K on MacOS or Control K on Windows", and also "Click the icon in the Figma Design toolbar". Google Docs puts the same idea in "Search the menus", ⌥/ (shortcut page, fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - Menu-path headings over groups of rows ("File > Export") where VS Code puts the category on each row. The heading uses ">" while the menus draw "▸", and the file's own comment says "▸" (CommandPalette.tsx:37, 52).
  - The words "Type a command…" and "No matching commands": no source found for either today.
  - A modal scrim (192-199). No source found either way.
- **The pattern has, the studio lacks:**
  - Results ranked by how well they match. The palette works out a score (`fuzzyMatchScore`, shared/fuzzyMatch.ts:20-25: "an exact prefix beats a word-boundary prefix beats a plain substring") but uses it only to drop rows (CommandPalette.tsx:73-74) and never to sort them. Rows stay in menu order, so the best match can sit under a dozen weaker ones. I found no fetched source for ranking; the defect is against the file's own design.
  - A visible way to open it wherever it is the only route. Figma has a toolbar icon. On the desktop library there is no menu bar, so ⌘K is the only way in, and it is also the only way to Preferences and Help there (LibraryPage.tsx:103-110).
  - "Recently used" at the top: no source found today (not confirmed on the VS Code pages read).
- **Severity:** Medium. Keyboard writers use it often, and on the library it is the only road to Preferences and Help. The form is close to VS Code and Figma; the differences are the grouping, the missing ranking and the hidden entry point.
- **One-line gap:** Close to VS Code's and Figma's palette, but results are not ranked by match, and on the library nothing on screen says it exists.

#### pages/editor/ContextMenu.tsx (with app/contextMenus.ts) — the right-click menu

- **For:** the writer right-clicks a selection, a Navigator row, a panel or a deliverable and picks an action for that thing.
- **What it shows, in order:** a menu at the pointer in the menu bar's own row style: ✓ column, an optional icon, the label, the shortcut column, and greyed rows with their reason in a tooltip (ContextMenu.tsx:344-407). It never shows a submenu (363). The rows, from contextMenus.ts:107-176:
  - On a selection in the writing ("Selection"). A caret right-click keeps the browser's own menu (contextMenus.ts:19-26). Bold ⌘B · Italic ⌘I · Underline ⌘U · Strikethrough ⇧⌘X · Emphasis mark · Highlight · Text colour ⁄ Add on-screen text · Add quote card · Add to shot list ⁄ Mark "‹section›" as a Short ⁄ Add comment ⌥⌘M · Link source passage · Keep as-is (do not translate) · Add pronunciation guide · Add breath mark ⌥⌘R. That is 16 rows.
  - On a document in the Navigator ("Document"): the rows of "Add document from Script ▸" standing alone as bare format names, such as "Newsletter", "Thread", "Article" (contextMenus.ts:135; packs/src/formats.ts:141) ⁄ Use this one in the hand-off · Set aside · Bring back.
  - On a section ("Section"): Add section after "…" · Remove "…" · Join with "…" ⁄ Add take to "…" · Add Held Beat to "…" ⁄ Mark "…" as a Short · Make this a Short document: "…" · Mark "…" as a setup · Mark as the payoff for "…".
  - On a material ("Material"): Open "…" · Read "…" beside the script ⁄ Remove "…".
  - On a panel ("Panel"): Show navigator ✓ · Show properties ✓ · Show shelf ✓ ⁄ Default layout · Hide panels.
  - On a deliverable ("Deliverable"): Hand off… ⁄ Add on-screen text · Add quote card · Add to shot list.
- **Claimed precedent:** no `Precedent:` line. ContextMenu.tsx:15 says it is "the SAME menu the bar drops". contextMenus.ts:4-9 cites `reference/ui-depth-and-context-menu-probe-2026-08-16.md` §5 (the studio's own probe) and names Premiere, Resolve, Figma, VS Code, Scrivener and Finder. That shows real apps replace the right-click menu; it shows nothing about what goes in one. The rule "Every context-menu row is greyed, never hidden" is ADR 0033's own (0033:175) and cites no source. The claim does not hold.
- **Established pattern:** the context menu. Apple HIG "Context menus" (fetched 2026-09-25): "Aim for a small number of menu items." "Hide unavailable menu items, don't dim them" (in macOS the exceptions are Cut, Copy and Paste). "Show keyboard shortcuts in your app's main menus, not in context menus." "Always make context menu items available in the main interface, too." Microsoft Win32 guide (fetched 2026-09-25): "Don't put more than 15 items within a context menu"; order: Open (the primary commands) ⁄ Cut, Copy, Paste ⁄ Delete, Rename ⁄ Properties; "Remove rather than disable context menu items that don't apply", except "Always have the relevant standard context menu commands, such as Cut, Copy, Paste, Delete, and Rename"; "Context menus don't display the shortcut key assignments"; "Avoid using submenus"; "Display the default command using bold."
- **The studio has, the pattern does not:**
  - Greyed rows with a reason in every context menu (ContextMenu.tsx:141-145, 366). Both sources say hide them. The studio took Apple's menu-bar rule ("disable instead of hiding") into the one menu where Apple reverses it.
  - A shortcut column in a context menu (398-402). Both sources say leave it out.
  - 16 rows on a selection, over Microsoft's 15, seven of them formatting toggles. Microsoft's standard menu has no formatting rows.
  - Bare format names with no verb ("Newsletter", "Thread", "Article") at the top of the Document menu. In the menu bar they sit under "Add document from Script ▸", which gives them their meaning; here that heading is gone. Microsoft: "Use modifiers as necessary to distinguish between similar commands."
  - Replacing the browser's menu on a selection, which takes away its spelling suggestions and Cut, Copy and Paste. The file says so itself (contextMenus.ts:12-18).
- **The pattern has, the studio lacks:** Cut, Copy and Paste on a selection (both sources); Open, Rename and Delete on a document row (Microsoft's standard set; "Rename…" and "Delete" live only in File); Rename on a section; the default row in bold.
- **Severity:** High. Writers right-click selected words all the time. The menu breaks four published rules (hide unavailable rows, no shortcuts, at most 15 rows, keep Cut, Copy and Paste), and the Document menu opens with rows that read as nouns.
- **One-line gap:** The right-click menu is the menu bar's rows moved to the pointer, greyed rows, shortcuts and all, where Apple and Microsoft ask for a short list with only what applies, led by Cut, Copy and Paste.

#### pages/editor/FindReplaceBar.tsx — Find and replace

- **For:** the writer finds a word in the open document, steps through the matches, and replaces one or all of them.
- **What it shows, in order:** a bar pinned over the manuscript, `role="search"` named "Find and replace" (FindReplaceBar.tsx:93):
  - At the start, a chevron (tooltip "Replace", named "Show replace" / "Hide replace", 96-107).
  - The find field, placeholder "Find in document" (112-122). Inside it, the count: blank, then "No results" or "3 of 12" (79-80, 125-127), and the "Aa" toggle named "Match case" (128-138).
  - Previous (↑ "Previous match"), next (↓ "Next match") and close (× "Close", named "Close find and replace") (140-172).
  - Unfolded by the chevron: a "Replace with" field (179-187), then the buttons "Replace" and "Replace all" (190-205).
  - Enter goes to the next match, Shift+Enter to the previous, and Escape closes the bar from anywhere (69-75, 84-90).
  - It opens from Edit ▸ Find and replace, ⌘F. The search is exact text over section titles and bodies, with case the only option (packages/core/src/findReplace.ts:75-92).
- **Claimed precedent:** no `Precedent:` line. The head names "browser Ctrl+F, VS Code, Google Docs / Word" and "exactly as VS Code does it" (FindReplaceBar.tsx:7-11), and cites nothing. It holds for the layout, which is VS Code's find widget: the chevron for Replace, the count and the toggle inside the field, then previous, next and close. The words mix VS Code's and Docs'.
- **Established pattern:** the find-and-replace bar or dialog. VS Code docs, "Basic editing" (fetched 2026-09-25): ⌘F; "Enter" for the next match and "Shift+Enter" for the previous; toggles "Match Case", "Match Whole Word" and "Regular Expression"; "Preserve case" on replace. Google Docs Editors Help, "Find and replace" (fetched 2026-09-25): Edit ▸ Find and replace; fields "Find" and "Replace with"; "Match case"; "Match using regular expressions"; buttons "Prev", "Next", "Replace", "Replace all". How-To Geek's walkthrough of the same Docs window (fetched 2026-09-25) adds "Ignore Latin Diacritics". Word (Microsoft Support, fetched 2026-09-25): "Find what", "Replace with", "Replace", "Replace All", "Find Next", "More", with "Match case" and "Use wildcards" among the options, and Ctrl+H to open Replace.
- **The studio has, the pattern does not:** one control with two names, tooltip "Replace" and accessible name "Show replace" (96, 102). Otherwise close: "Find in document" and "Replace with" are sourced words (Docs' "Replace with"; I found no fetched source for "Find in document").
- **The pattern has, the studio lacks:**
  - Whole-word matching (VS Code).
  - Regular expressions (VS Code, Docs).
  - Preserve case (VS Code).
  - A Replace key that opens with the replace row showing (Ctrl+H in Word and Docs on PC, ⌘⇧H in Docs on Mac).
  - Search that ignores diacritics (Docs' "Ignore Latin Diacritics"). This matters most in Arabic. Because the search is exact, a query typed without harakat will not find the same word written with them. No source found today for an Arabic-specific option in Docs or Word; the Latin option shows the class.
- **Severity:** Medium. Every writer uses find, and the layout matches VS Code. The missing options are moderate for English and larger for Arabic, which the studio treats as an equal language.
- **One-line gap:** The bar copies VS Code's layout but offers only Match case, with no whole word, no pattern search and no way to ignore diacritics, which Arabic text needs.

#### pages/editor/MobileMenu.tsx — the phone menu

- **For:** on a phone, the writer reaches the commands the desktop keeps in its menu bar.
- **What it shows, in order:** in place of the menu bar, a top row with one text button, "Menu" (MobileMenu.tsx:147-157). Tapping it opens a sheet over a scrim ("Close menu", 162-168), `role="dialog"` named "Menu" (173-180). The sheet holds:
  - A grabber bar (185). The stylesheet says the drag is "not yet wired" (mobileMenu.css:74).
  - The heading "Menu" (186) and a close × named "Close menu" (187-195).
  - Then all six desktop menus in turn, each headed by its title, "File", "Edit" and so on (198-203). Submenus become subheads with their rows inline (125-130). Every row keeps its ✓, its label and its desktop shortcut, such as "⌘S" (103-113). Greyed rows stay, with their reason in a tooltip (92).
  - That comes to about a hundred rows. The sheet grows to 85% of the screen height (mobileMenu.css:56). It shows on the library too (AppShell.tsx:724-725), where every editor row is greyed "Open a project first."
- **Claimed precedent:** `research/mobile-app-shell-and-navigation.md`, Addendum GAP 1 (MobileMenu.tsx:16-20). The entry is sound. It quotes Apple's toolbar page and Material's top app bar, menus and bottom sheets, and reads Google Docs mobile through third-party write-ups (Computerworld, GeeksforGeeks). It holds for "one overflow, grouped by the desktop menus, shown as a sheet". It does not hold for the whole: the entry's own answer is three tiers, "1–2 inline actions, one grouped 'More' overflow, palette supplementary" (mobile-app-shell-and-navigation.md:7, 206-209), and the studio built only the middle tier.
- **Established pattern:** a top app bar with one or two actions and an overflow menu, the overflow shown as a bottom sheet at phone width. Material 3 top app bar: "provide 1–2 essential actions" and "Any remaining actions that don't fit on the app bar can go into an overflow menu". Material 3 menus: "Consider adapting menus into bottom sheets on small screens." Material 3 bottom sheets: "Initial modal sheet height cannot exceed 50% of screen height"; "Selecting the drag handle should toggle through preset heights or close the sheet". Apple toolbars: "Add a More menu to contain additional actions." All of these come through the corpus, quoted from reader-proxy fetches of 2026-08-25, not re-fetched: m3.material.io renders by script. Google Docs mobile reaches its File menu from the ⋮ at the top right and moves formatting to a toolbar (corpus, third-party sources).
- **The studio has, the pattern does not:**
  - A text button, "Menu", where Material and Docs use the overflow icon (⋮).
  - Every desktop command at once, about a hundred rows under six headings. The sources triage by how often a command is used.
  - Desktop keyboard shortcuts shown on a touch phone (MobileMenu.tsx:109-113).
  - A grabber that does nothing (mobileMenu.css:74). Material makes the handle tap through heights.
  - A sheet that opens to 85% of the height, where Material's first height is at most 50%.
  - On the library, a sheet that is mostly greyed rows.
- **The pattern has, the studio lacks:** one or two frequent actions shown in the top bar itself (Material's "1–2 essential actions"); a working drag handle; a way to search the commands. The corpus's third tier is the palette, and a phone has no ⌘K; AppShell.tsx:717-719 says so.
- **Severity:** Medium. Fewer writers use a phone, but those who do meet a large departure: the whole desktop bar poured into one sheet, desktop keys included.
- **One-line gap:** The phone menu is the entire desktop menu bar in one tall sheet, keys and greyed rows included, behind a "Menu" word. The pattern puts one or two actions in the bar and a short overflow behind ⋮.

#### pages/editor/MobileTabBar.tsx — the phone tab bar

- **For:** on a phone, the writer switches between the page and the three side panels, one at a time.
- **What it shows, in order:** a fixed bottom bar, a `<nav>` named "Workspace areas" (MobileTabBar.tsx:45), with four buttons, each an icon over a one-word label: "Write", "Navigator", "Inspector", "Shelf" (31-36). The current one is marked (55). "Write" shows the page and the project views. "Inspector" shows the whole Properties panel with its three tabs, "Inspector", "Version history" and "Craft" (PropertiesPanel.tsx:48-52, 173; EditorPage.tsx:5606).
- **Claimed precedent:** `research/mobile-app-shell-and-navigation.md` (MobileTabBar.tsx:14-16): Apple's tab bars, 3 to 5; Material 3's navigation bar, "three to five destinations"; Notion's four-tab bar. It holds for the form: the count, the one-word labels, the icons, always shown.
- **Established pattern:** the tab bar, or bottom navigation bar. Apple HIG "Tab bars" (fetched 2026-09-25): "Use a tab bar to support navigation, not to provide actions"; "Include tab labels to help with navigation"; "Use single words whenever possible"; "Make sure the tab bar is visible when people navigate to different sections of your app"; "Don't disable or hide tab bar buttons". Material 3 navigation bar: "Navigation bars provide access to three to five destinations", labels required (corpus, reader-proxy fetch of 2026-08-25).
- **The studio has, the pattern does not:**
  - "Inspector" as the tab for the panel the desktop calls "Properties" (View ▸ Show properties, commands.ts:1956; the panel's title, PropertiesPanel.tsx:173). "Inspector" is also the name of one tab inside that panel (PropertiesPanel.tsx:49). One word names two things, and one thing has two names across desktop and phone.
  - Tabs that switch the panels of one open document, where Apple's tabs switch the app's sections (its example is the Clock app's Alarm, Stopwatch and Timer). The corpus's own strongest precedent, Scrivener on iOS, summons its Inspector instead of giving it a tab (mobile-app-shell-and-navigation.md:7).
- **The pattern has, the studio lacks:** little. The icons are the desktop panel glyphs, marked "provisional pending the owner's look-pass" (MobileTabBar.tsx:20). Apple prefers filled symbols.
- **Severity:** Low. It is seen only on phones and is close to the published form; the main difference is one word.
- **One-line gap:** The bar is a correct tab bar, but its "Inspector" tab opens the panel the desktop calls "Properties", which has a tab called "Inspector" inside it.

#### app/AppShell.tsx — what the shell draws around every page

- **For:** it frames every screen: the menu bar in the editor, the phone menu, the palette, and the windows that open over the work.
- **What it shows, in order:**
  - On a desktop in the editor: the menu bar with its corner, meaning the role pill, people, Share and the account initial (AppShell.tsx:726-737).
  - On the desktop library: no bar at all (the comment at 708-723); the library draws its own header.
  - On a phone: the "Menu" row on both screens (724-725).
  - While the editor's code loads: one line, "Opening…" (753).
  - Over everything: the palette (760) and the windows (Preferences, About, Help, Sign in, Account, Share, "You need access"), with the page behind made inert (695-703, 761-820).
  - ⌘K opens the palette everywhere unless a window is open (651-658). Any other key runs its command from the registry, and while a menu, the palette or a window holds the keyboard, the app-wide keys stand aside (660-674).
- **Claimed precedent:** the comment at 708-723 cites ADR 0138 and "Figma's file browser is the checked precedent" for no menu bar on the library. Figma's "Guide to the file browser" (fetched 2026-09-25) describes a sidebar and an account menu and no menu bar, so that half holds. The same page says settings, such as "changing your theme", are reached through the account menu. The studio's library account menu holds only "Manage account" and "Sign out" (features/account/react/AccountCorner.tsx:158, 169), and it is absent when accounts are off. So Preferences and Help are reachable on the desktop library only by ⌘K, which LibraryPage.tsx:103-110 admits.
- **Established pattern:** a launch screen with its own header, where settings and help sit behind the account menu (Figma's file browser, above). For "Opening…": no source found.
- **The studio has, the pattern does not:** nothing a writer sees beyond what is listed under the other surfaces. One stale comment: AppShell.tsx:113-116 says the palette's row "shows up on the View menu", but it is on Help (commands.ts:2521).
- **The pattern has, the studio lacks:** a visible way to Preferences and Help on the desktop library.
- **Severity:** Medium. Every session starts on the library, and a writer who does not know ⌘K cannot find Preferences or Help there.
- **One-line gap:** The shell hides the menu bar on the library, as Figma does, but unlike Figma it leaves no visible way there to Preferences or Help.

### Summary

| Surface | Pattern | Severity | Gap |
|---|---|---|---|
| pages/editor/MenuBar.tsx + app/commands.ts | Standard document menu bar (Apple HIG, Microsoft Win32, Google Docs) | High | Rules followed, menus not: no Cut, Copy, Paste or Select all; formatting in Edit; custom menus before View; many invented rows and words; two wording defects |
| app/CommandPalette.tsx | Command palette (VS Code, Figma actions menu) | Medium | Close in form, but results are never ranked by match and nothing on the library shows it exists |
| pages/editor/ContextMenu.tsx + app/contextMenus.ts | Context menu (Apple HIG, Microsoft Win32) | High | Shows greyed rows and shortcuts, 16 rows, no Cut, Copy or Paste; the Document menu opens with bare format names and lacks Open, Rename and Delete |
| pages/editor/FindReplaceBar.tsx | Find and replace (VS Code widget, Docs and Word dialogs) | Medium | VS Code's layout, but only Match case: no whole word, no pattern search, no diacritic-insensitive search for Arabic, no Ctrl+H |
| pages/editor/MobileMenu.tsx | Top app bar with overflow as a bottom sheet (Material 3, Apple, Docs mobile) | Medium | The whole desktop bar in one tall sheet, desktop keys and greyed rows included, behind a "Menu" word; no inline actions; a dead grabber |
| pages/editor/MobileTabBar.tsx | Tab bar / navigation bar (Apple HIG, Material 3) | Low | Correct form; "Inspector" tab opens the panel the desktop calls "Properties" |
| app/AppShell.tsx | Launch screen with its own header (Figma file browser) | Medium | No visible route to Preferences or Help on the desktop library; ⌘K only |

---

## Part 5: the side docks, the project tree and the Inspector

_Read-only audit under ADR 0237, 2026-09-25. Paths are under `apps/studio/src`. Written as it went._

### Sources used across this part

Each is cited below by its short name. "Fetched" means this pass read the page on 2026-09-25; "search summary only" means only a search result's summary was read; "corpus" means a repository research entry that fetched it earlier and this pass did not re-read the page.

- **Scrivener Inspector** — Literature & Latte, "Get to Know the Scrivener Inspector", https://www.literatureandlatte.com/blog/get-to-know-the-scrivener-inspector (fetched): five panes, switched one at a time by icons at the top (Synopsis & Notes, Bookmarks, Metadata, Snapshots, Comments & Footnotes); a dot on an icon when that pane holds something; Metadata holds created and modified dates, Include in Compile and Section Type. ScrivenerVirgin, "The Inspector (Scrivener 3's revised user interface)", https://www.scrivenervirgin.com/2018/02/inspector-scrivener-3s-revised-user-interface/ (fetched): the selected document's name heads the Inspector; Keywords and Custom Metadata sit in the Metadata pane.
- **Scrivener comments** — Literature & Latte, "Use Annotations, Comments, & Footnotes in Your Scrivener Projects", https://www.literatureandlatte.com/blog/use-annotations-comments-footnotes-in-your-scrivener-projects (fetched): each comment card shows the date and time; click a card to jump to its place; a small x at the card's top right deletes it; the pane shows the comments of the selected document.
- **Scrivener Binder** — Literature & Latte, "The Three Root Folders", https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders (corpus, and search summary only this pass): Draft, Research and Trash root folders; right-click "Move to Trash"; "Empty Trash"; rename by double-clicking a title.
- **Final Cut Pro inspector** — Apple, "inspectors", https://support.apple.com/en-ca/guide/final-cut-pro/ver15f87af2/mac (fetched): the inspector sits on the right; buttons at its top open the Video, Audio, Info and other inspectors; "The inspectors that are available depend on the item that's selected." Apple, "View a clip's information", https://support.apple.com/guide/final-cut-pro/view-a-clips-information-ver64e70f49/mac (fetched): "Double-click the top bar of the inspector to switch between half-height view and full-height view." The header's exact contents (clip name, duration): no source found this pass.
- **Premiere Effect Controls** — no source fetched: helpx.adobe.com returned 403 to this pass, as it did to the corpus's own passes; the web search budget was spent before a second route could be tried.
- **Figma right sidebar** — Figma Learn, "Design, prototype, and explore layer properties in the right sidebar", https://help.figma.com/hc/en-us/articles/360039832014 (fetched): two tabs, Design and Prototype; with nothing selected the Design tab shows the file's styles, the canvas colour and page export; with a layer selected it shows that layer's property sections (position, layout, fill, stroke, effects, export and so on).
- **Figma layers panel** — Figma Learn, "Explore the navigation bar and left sidebar", https://help.figma.com/hc/en-us/articles/360039831974 (fetched): File and Assets tabs; Pages, then Layers; nested layers expand and collapse; each layer type has its own icon; rename by double-click; reorder by drag; hide and lock controls on hover; a "Collapse layers" button.
- **VS Code side bar** — VS Code docs, "User interface", https://code.visualstudio.com/docs/getstarted/userinterface (fetched): stacked views in the Primary Side Bar (Open Editors, the folder, Outline, Timeline); "show or hide sections via the '...' menu, or drag and drop sections to reorder them"; rename with F2. VS Code UX guidelines, "Views", https://code.visualstudio.com/api/ux-guidelines/views (fetched): view toolbar actions, "Be careful not to add too many actions"; a Welcome view for an empty view; "Don't ... Use tree items as single action items (for example, firing a Command on click)."
- **Google Docs outline** — Google Docs Editors Help, "Use a document outline", https://support.google.com/docs/answer/6367684 (fetched): opens on the left; lists headings; click a heading to "move to that place in the document"; "Remove from outline" on hover; "Close document outline".
- **Google Docs comments** — Google Docs Editors Help, "Use comments, action items, & emoji reactions", https://support.google.com/docs/answer/65129 (fetched): "Show all comments" opens the panel; tabs "All" and "For you"; filter "All types" for open or resolved; each comment shows author, time and text, with "Reply" and "Resolve", and "More" for "Edit" and "Delete"; a comment starts by selecting text and pressing "Add comment", then "Comment".
- **Word Navigation pane** — Microsoft Support, "Use the Navigation pane in Word", https://support.microsoft.com/en-us/office/use-the-navigation-pane-in-word-394787be-bca7-459b-894e-3f8511515e55 (fetched): a search box at the top; Headings and Pages tabs; click a heading to go there; "click the arrow next to the heading" to show or hide subheadings; drag a heading to move its part; right-click a heading to change its level or add a heading.
- **Notion Trash** — Notion Help, "Duplicate, delete, and restore content", https://www.notion.com/help/duplicate-delete-and-restore-content (fetched): Trash at the bottom of the sidebar; a search; filters "Last edited by", "In", "Teamspace"; restore, or "permanently delete it from the trash"; 30 days by default.
- **Apple HIG** — "Sidebars", https://developer.apple.com/design/human-interface-guidelines/sidebars (fetched as its JSON): "In general, show no more than two levels of hierarchy in a sidebar"; "Group hierarchy with disclosure controls"; "Consider letting people hide the sidebar." "Panels", https://developer.apple.com/design/human-interface-guidelines/panels (fetched as its JSON): "An inspector displays the details of the currently selected item, automatically updating its contents when the item changes"; "Prefer simple adjustment controls in a panel"; "As much as possible, avoid including controls that require typing text"; "Write a brief title that describes the panel's purpose"; menu wording "Show Inspector". "Split views" (fetched as its JSON): "persistently highlight the current selection"; "Provide multiple ways to reveal hidden panes." "Segmented controls" (fetched as its JSON): "Use nouns or noun phrases for segment labels ... title-style capitalization"; in macOS, "Consider using a segmented control to help people switch views in a toolbar or inspector pane."
- **Carbon tree view** — IBM Carbon, tree view usage, https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/tree-view/usage.mdx (fetched): branch and leaf nodes, a caret to expand; click the caret to expand, click the rest of the node to select; do not use a tree "when information only goes one level deep".
- **PatternFly expandable section** — https://www.patternfly.org/components/expandable-section/design-guidelines (fetched): toggle text "Show more" when collapsed and "Show less" when open.
- **NN/g progressive disclosure** — https://www.nngroup.com/articles/progressive-disclosure/ (fetched): "Initially, show users only a few of the most important options"; "Label the button or link in a way that sets clear expectations".
- **Ulysses attachments** — Ulysses blog, "Manage Your Sheets and Attachments Better With the New Sidebars", https://blog.ulysses.app/manage-your-sheets-and-attachments-better-with-the-new-sidebars/ (fetched: four panels, "Group sidebar, Sheet list, Editor, Attachments"); what the attachments hold (keywords, goals, notes, images) is search summary only.
- **Final Draft Alternate Dialogue** — corpus (`research/alternate-versions-and-takes-across-tools.md` Part 3, `kb.finaldraft.com` and the Final Draft blog, fetched there 2026-08-27): at the dialogue paragraph, an "x of y" between Previous and Next arrows; clicking it opens a menu of every alternate; "+" adds, "-" removes the one showing. Not re-fetched this pass.

---

#### pages/editor/PropertiesPanel.tsx — the right dock ("Properties")

- **For:** the writer sees and changes the facts of what is selected, looks back through saved versions, and opens the craft tools, in one docked pane on the right.
- **What it shows, in order:** a header, "Properties" (`:173`), with a chevron button named "Hide properties" (`:177`); a tab strip, "Inspector" · "Version history" · "Craft" (`:48-52`); the chosen tab's panel (`:186-243`); a drag edge named "Resize properties" (`:247`). A right-click on the header opens a menu: "Show navigator", "Show properties", "Show shelf", "Default layout", "Hide panels" (`app/contextMenus.ts` `panel`, labels in `app/commands.ts:1947-2468`).
- **Claimed precedent:** `research/inspector-and-properties-panels.md` — After Effects' Properties panel and Premiere's Effect Controls, "the docked tab-strip-over-one-panel form". Does not hold under ADR 0237. The entry names the two panels and says what they are ("a persistent, docked panel ... organized as expandable property groups") but gives no page address, no screen and no words; it is the kind of note ADR 0237 says does not count. Neither After Effects' Properties panel nor Premiere's Effect Controls is a tab strip over three unrelated panels.
- **Established pattern:** the macOS inspector (Apple HIG Panels, fetched 2026-09-25), shipped as Scrivener's Inspector (fetched 2026-09-25) and Final Cut Pro's inspector (fetched 2026-09-25), with Figma's right sidebar as the web case (fetched 2026-09-25). Common shape: one right-hand pane named for its job, whose top row switches between views of the SELECTED item (Scrivener: five pane icons; Final Cut: Video, Audio, Info; Figma: Design, Prototype), and which follows the selection.
- **The studio has, the pattern does not:**
  - Two names for one pane: the header says "Properties" (`:173`) and its first tab says "Inspector" (`:49`). Scrivener and Final Cut call the pane itself the Inspector; Figma calls its sidebar the properties panel and names the tabs by job (Design, Prototype). No source nests an "Inspector" tab inside a "Properties" pane.
  - A "Craft" tab (`:51`) that is not about the selection at all: craft prompts and templates. The pattern's tabs are all views of the selected item.
  - A "Version history" tab (`:50`). Scrivener keeps Snapshots as a pane of the Inspector, so this one is close; Google Docs shows version history as a separate full view, not a dock tab.
  - A worded header strip with its own hide chevron above the tabs (`:172-182`). No source checked shows a title row naming the pane above its switcher (Scrivener's top shows the pane icons and the selected item's name); Final Cut hides its inspector from the toolbar's Inspector button or Command-4.
- **The pattern has, the studio lacks:** the selected item's name at the top of the pane (Scrivener shows the document's name; the studio's is inside the first card, `InspectorTab.tsx:2459-2464`); a mark on a pane's switcher when it holds something (Scrivener's dot); the view set changing with what is selected (Final Cut: "The inspectors that are available depend on the item that's selected").
- **Severity:** Medium. Every writer sees this dock in every session, but it is close to the pattern in shape; the departures are the doubled name, the off-topic Craft tab and the extra header row.
- **One-line gap:** the pane is an inspector with a second name on top and one tab that inspects nothing.

---

#### pages/editor/InspectorTab.tsx — the Inspector, as a whole

- **For:** the writer reads the facts of the section they are in and of the whole document, and acts on the section's comments, sources, takes and marks, without leaving the page.
- **What it shows, in order** (the render, `:2456-2532`; each card below gets its own section):
  1. "Section" card (`:2458-2484`): the section's name, then Role, Awareness, Words, Length, Runtime, Short, Appears at; empty: "No section selected. Scroll to or click a section." (`:2482`).
  2. "Keywords" card (`:268-310`), only where the Format has a keywords lane.
  3. "Carried in" card (`:2378-2408`), only on a campaign's lane section.
  4. "Comments" card (`:632-675`).
  5. "Sources" card (`:734-783`), hidden with no section.
  6. The hand-off note card, its title from the pack (`:1353-1377`), only where the recipe declares one.
  7. "Takes" card (`:1011-1198`).
  8. "Promises" card (`:1417-1619`), only where the Format has the lane.
  9. "Held beats" card (`:1804-1933`), only where the Format has the lane.
  10. "Document" card (`:2511-2530`): Format, Status, Length, Imported, Time, Runtime target, Pace, Words, Plays, Created, Updated.
- **Claimed precedent:** `research/inspector-and-properties-panels.md` ("the stacked collapsible selection-driven form"), extended by six more entries (takes, copywriting features, annotated text, icon systems, where-used lists; `:106-133`). The base claim does not hold. The entry has no addresses and no screens (see the right-dock section above). And the code is not what it claims: only two of the ten cards collapse ("Carried in" and "Held beats" are `<details>`, `:1804`, `:2378`); the other eight are fixed `<section>`s with no disclosure (`:268`, `:632`, `:734`, `:1011`, `:1353`, `:1417`, `:2458`, `:2511`). The extensions each ground one card's control, not the Inspector's layout; the Ditto extension (`:110-113`) cites API field names (`variant_name`, `variant_description`), which are not a screen.
- **Established pattern:** Scrivener's Inspector (fetched 2026-09-25): the selected document's name on top, then ONE pane at a time chosen by icons (Synopsis & Notes, Bookmarks, Metadata, Snapshots, Comments & Footnotes). Or Figma's Design tab (fetched 2026-09-25): one stack of property sections, all about the one selected layer. Apple HIG Panels (fetched 2026-09-25): an inspector "displays the details of the currently selected item"; "Prefer simple adjustment controls in a panel"; "avoid including controls that require typing text".
- **The studio has, the pattern does not:**
  - Two subjects in one stack: nine cards about the selected section, then a tenth about the whole document (`:2511`). Scrivener shows the selected item's metadata in its Metadata pane; Figma shows the page's settings only when nothing is selected. Neither puts both on screen at once.
  - Ten cards in one scroll with no way to switch or fold most of them. Scrivener splits the same kinds of thing (notes, metadata, versions, comments) into panes behind icons; Figma's sections are short property rows.
  - Forms and long text fields inside the pane: comment bodies as always-editable text areas (`:436-445`), a comment composer (`:635-657`), a hand-off note text area (`:1358-1366`), a Held Beat form (`:1647-1684`), two naming fields for a take (`:1099-1112`). HIG asks panels to avoid typing controls; Scrivener allows notes and comments here, so this departs from HIG but matches Scrivener in part.
  - The empty selection is said card by card, in three wordings: "No section selected." (`:1161`, `:1374`, `:1439`), "Select a Section to add a Held Beat." (`:1932`) and "No section selected. Scroll to or click a section." (`:2482`). No source checked repeats it per section of an inspector; Figma shows a different Design tab when nothing is selected.
- **The pattern has, the studio lacks:** a pane switcher (Scrivener's five icons; the Inspector has none of its own under the dock's tabs); a dot or count telling the writer which card has something in it; a Synopsis / notes field for the section (Scrivener's first pane); Bookmarks (Scrivener's links to other items).
- **Severity:** High. This is the main right-hand surface every writer meets in every session, and its layout (ten stacked, mostly fixed cards across two subjects) differs from every inspector checked in a way a writer notices.
- **One-line gap:** the Inspector is a long fixed stack of ten cards about two different things, where Scrivener shows one pane at a time about the one selected item.

---

#### pages/editor/InspectorTab.tsx (Section card, `:2458-2484`, with `SectionRoleRow` `:2002`, `SectionStageRow` `:2056`, `SectionCapRow` `:2103`, `ReelRow` `:1253`) — the selected section's facts

- **For:** the writer sees which section is in hand, what it is, how long it is, and marks it as a Short.
- **What it shows, in order:** heading "Section" (`:2459`); the section's title, or "Untitled section" (`:2463`); "Role" with a drop-down whose first option is "No role" (`:2011`, `:2021`); "Awareness" with a drop-down whose first option is "Not marked" (`:2065`, `:2075`), only where the Format has a ladder; "Words" and the count (`:2467`); "Length" with a cap sentence and the cap's source under it (`:2112-2114`), only where the slot has a cap; "Runtime" "≈ N min" (`:2477`), only for a spoken Format; "Short" with a button "Mark as a Short" / "Remove mark" (`:1272`, `:1285`); when marked, "Appears at" and a time with a hover sentence "Estimated position — about … into the video. It adds up the estimated lengths of the sections before it, so the further down the script, the rougher." (`:1291-1297`). Empty: "No section selected. Scroll to or click a section." (`:2482`).
- **Claimed precedent:** the Inspector's base claim (above). `SectionCapRow` names the Inspector's own `Row` and GOV.UK's character count via ADR 0024 (`:2093-2096`), which is a studio file and an ADR, not a pattern record. `ReelRow` names "the way a marker panel works in Premiere" (`:1242`) with no source.
- **Established pattern:** Scrivener's Metadata pane (fetched 2026-09-25): the item's name on top, then its fields: created and modified dates, whether it is included in Compile, its Section Type, with Label, Status, Custom Metadata and Keywords in the same pane. Final Cut Pro's Info inspector (fetched 2026-09-25) for a clip's facts. (The exact control for each Scrivener field, pop-up or checkbox, is not stated on the pages fetched; "Include in Compile" reads as a yes/no field.)
- **The studio has, the pattern does not:**
  - A heading "Section" over the name (`:2459`); Scrivener shows the name alone.
  - An on/off mark done as a worded button in a value column, "Mark as a Short" / "Remove mark" (`:1285`). The pattern's yes/no field is a field named for the fact (Scrivener's "Include in Compile"), not a button that says what it will do.
  - "Awareness" / "Not marked" (`:2065`, `:2075`) and "No role" (`:2021`): studio words with no source (Scrivener's own empty values for Label and Status: no source found this pass).
  - A worded estimate explanation on hover (`:1294`), 30 words long.
- **The pattern has, the studio lacks:** a notes or synopsis field for the section (Scrivener's Synopsis & Notes); the dates the section was made and changed (Scrivener shows them per item; the studio shows them only for the document, `:2528-2529`).
- **Severity:** Medium. Seen on every session's main path; the layout (label, value rows) matches the pattern, and the departures are the heading, the worded toggle and a few invented words.
- **One-line gap:** a close copy of a metadata pane, except the Short mark is a worded action button where the pattern shows a yes/no field.

---

#### pages/editor/InspectorTab.tsx (`ThreadsCard`, `:240-312`, with `KeywordField.tsx`) — keywords on the section

- **For:** the writer tags the section with keywords and jumps to other sections with the same keyword.
- **What it shows, in order:** heading "Keywords" (`:269`); the section's keywords as chips, each with "×" (spoken "Remove keyword … from …"); a field with placeholder "Keyword…" and a "+ keyword" button (`KeywordField.tsx:113-146`); pressing a keyword's name opens a menu titled "Sections tagged “…”" that lists each section (`:294-308`).
- **Claimed precedent:** none of its own; the head comment calls it "the same familiar tag control the writing page used before ADR 0014" (`:217-221`), which is the studio's own earlier screen.
- **Established pattern:** Scrivener's Keywords in the Metadata pane (fetched 2026-09-25, pane placement only) and Ulysses' keyword attachment (search summary only): a per-item list of keywords with add and remove.
- **The studio has, the pattern does not:** a menu of other sections under each keyword's name (`:295-308`); Scrivener finds items by keyword through search or its keywords window, not a menu in the Inspector (no source found for Scrivener's exact route this pass).
- **The pattern has, the studio lacks:** nothing found that matters; Scrivener's keyword colours are a studio no (ADR 0004).
- **Severity:** Low. Close to the pattern; the menu is an addition, not a change of form.
- **One-line gap:** a standard keyword list with one extra: a menu of every section sharing a keyword.

---

#### pages/editor/InspectorTab.tsx (`PillarCarriersGroup`, `:2277-2410`) — "Carried in"

- **For:** on a campaign's lane section, the writer sees which other documents of the job carry that lane as a keyword, and opens one.
- **What it shows, in order:** a folding heading "Carried in" (`:2383`), open by default; a list of document titles as links, each spoken "Open …" (`:2396-2403`), bounded by "Show N more"; empty: "No other document names this [lane] as a keyword." (`:2386`).
- **Claimed precedent:** the Inspector's head comment says a pass found "the PLACEMENT published and the row not" (JetBrains' Find Usages, Sanity's references; `:127-133`) and built the row from studio words. That is an honest statement of a gap, not a pattern; it holds as a disclosure, not as a precedent.
- **Established pattern:** no screen checked shows this card. Nearest: a "where used" or backlinks list docked beside the work (JetBrains Find Usages, named by the corpus; not fetched this pass: no source found).
- **The studio has, the pattern does not:** the heading "Carried in" (`:2383`), a studio phrase; the empty sentence (`:2386`).
- **The pattern has, the studio lacks:** a count and the context line under each hit (a Find Usages list shows where in each file the use is; no source fetched this pass).
- **Severity:** Low. Rarely seen (one project type, one kind of section), and it is short.
- **One-line gap:** a small invented "where used" list with a studio heading.

---

#### pages/editor/InspectorTab.tsx (`CommentsGroup` `:460-676`, `CommentCard` `:375-458`, with `CommentReplies.tsx`) — comments on the section

- **For:** the writer reads, edits, resolves and replies to the comments on the section in hand, and writes a new one on selected words.
- **What it shows, in order:** heading "Comments" (`:633`); when words are selected, a composer: the quoted words in curly quotes (`:636`), a field spoken "Comment on “…”" (`:642`), buttons "Add comment" and "Cancel" (`:644`, `:654`); empty: "No comments in this Section." (`:659`); then up to five comment cards, the rest behind "Show N more" (`:664-673`). Each card: "Attached" or "Detached — the original words no longer have one clear place" (`:431`); the author's name, in a shared project only (`:434`); the quoted words (`:435`); the comment's body as an always-open text field (`:436-445`); "Resolve" or "Reopen", then "Remove" (`:448-452`); its replies and a "Reply" field (`CommentReplies.tsx:117-136`).
- **Claimed precedent:** none on the card itself; the add flow cites `research/comment-review-surfaces-and-add-flow.md` for "selection-first" adding (`:598-609`), which matches Google Docs. The reveal cites "Word's anchor→card emphasis, Scrivener's 'the relevant comment is highlighted'" (`:575-576`) without a page.
- **Established pattern:** Google Docs' comments (fetched 2026-09-25): cards with author, time and text; "Reply" and "Resolve"; "More" holds "Edit" and "Delete"; the panel lists every comment, with "All" / "For you" tabs and an open-or-resolved filter; a comment starts from selected text and "Add comment", and is posted with "Comment". Scrivener's Comments & Footnotes pane (fetched 2026-09-25): per-document cards with date and time, click to jump, x to delete.
- **The studio has, the pattern does not:**
  - An anchor-state line on every card, "Attached" (`:431`), and a 9-word "Detached — …" sentence. Docs and Scrivener show no state on an attached comment.
  - The body as a live text field on every card (`:436-445`); in Docs the text is read, and "Edit" (in "More") opens it.
  - "Remove" (`:452`) for the pattern's "Delete"; "Add comment" as the post button (`:644`) for Docs' "Comment".
  - Only the selected SECTION's comments (`:534-537`, "No comments in this Section."); Docs lists the document's, Scrivener the selected document's.
  - Resolved comments shown in the same list as open ones; Docs shows open ones and puts resolved ones behind its filter.
  - "Section" with a capital S mid-sentence (`:659`), where the studio says "section" elsewhere (`:2482`).
- **The pattern has, the studio lacks:** the time on each comment (Docs and Scrivener both show it; the studio card has none); the author on every card, not only when shared; "All" / "For you" and open / resolved filters; a "More" menu with "Get link" (Docs).
- **Severity:** High. Comments are a main path for any writer who reviews, and the card's words, its always-open field, its missing time and its section-only scope all differ from Google Docs in ways a writer notices at once.
- **One-line gap:** comment cards that show an invented anchor state and an open text field but no time, scoped to one section instead of the document.

---

#### pages/editor/InspectorTab.tsx (`SourcesGroup`, `:678-784`) — source passages linked to the section

- **For:** the writer sees which passages of their materials are linked to words in this section, goes to either end, relinks a lost end, or unlinks.
- **What it shows, in order:** heading "Sources" (`:735`); empty: "No source passages in this Section." (`:736`); per link, bounded at five: the material's name as a link, then "· Source attached / Source detached · Manuscript attached / Manuscript detached" (`:755-758`); "Source: “…”" and "Manuscript: “…”" (`:760-761`); buttons "Go to passage", "Go to source", "Reattach manuscript" (only when detached, greyed until words are selected), "Unlink" (`:763-776`).
- **Claimed precedent:** none on this card beyond the Inspector's base claim; the material-name link cites ADR 0079 (`:749-753`), an ADR.
- **Established pattern:** no published screen checked shows a two-ended passage link in an inspector. Nearest: Scrivener's Bookmarks pane (fetched 2026-09-25, pane only): links from the selected item to other items, listed in the Inspector.
- **The studio has, the pattern does not:** the words "Source attached", "Source detached", "Manuscript attached", "Manuscript detached" (`:758`), "Reattach manuscript" (`:771`), "Unlink" (`:776`); two quoted passages per row; four worded buttons per row.
- **The pattern has, the studio lacks:** Scrivener's Bookmarks list is one row per link with its title, opened by a click; no state line and no button row (pane contents beyond "links to elements in the Binder, as well as files": no source found this pass).
- **Severity:** Medium. Seen by every writer who links materials (a main feature of the video type), and the card is built from invented words with no pattern behind it.
- **One-line gap:** a card of invented link states and four worded buttons per row where Scrivener's nearest pane is a plain list of links.

---

#### pages/editor/InspectorTab.tsx (`HandoffNoteGroup`, `:1340-1378`) — the note that goes out with the section

- **For:** in a copy deck, the writer leaves a note for the designer or developer on the section in hand.
- **What it shows, in order:** the pack's heading, "Notes" in the copy deck (`:1354`; words in `packages/packs/src/publishRecipes.ts:521-525`); its blurb, "What the next person needs to build this. It goes out with the deck." (`:1355`); a text area with the hint "Where this sits, what the link points at, what the picture shows" (`:1358-1366`); when any are written, "N of M sections have one." (`:1368-1370`). Empty: "No section selected." (`:1374`).
- **Claimed precedent:** `research/copywriting-deliverables-and-tools.md` §1, "the deck's per-page entry as the copy plus a notes column" (`:1329-1333`). That entry is about the deck's document, not an inspector screen; for the card it names the studio's own `CraftTab.tsx` card field. It grounds the record, not the surface.
- **Established pattern:** Scrivener's Synopsis & Notes pane (fetched 2026-09-25): a per-item notes field in the Inspector.
- **The studio has, the pattern does not:** a standing explanation line (`:1355`); a running count "N of M sections have one." (`:1369`).
- **The pattern has, the studio lacks:** nothing that matters; Scrivener's pane is the field.
- **Severity:** Low. Seen only in copy-deck projects; close to Scrivener's notes field, with two extra lines.
- **One-line gap:** a notes field, plus an explainer and a count the pattern does not carry.

---

#### pages/editor/InspectorTab.tsx (`TakesGroup` `:904-1200`, `LostTakeRow` `:1203-1238`) — "Takes", other versions of the section

- **For:** the writer keeps the current wording of a section as a take, tries another, steps between them, names them, and gets back removed ones.
- **What it shows, in order:** heading "Takes" (`:1012`); when there are alternates, "‹" ("Previous version"), a button "N of M ▾" ("Choose a version", spoken "Version N of M of … — choose which one is in the section"), "›" ("Next version") (`:1024-1075`); a button "Add take" (`:1085`). The "N of M" menu: "In the section now · …" (ticked), each other version by time and first words, a separator, "Remove: …" per version, a separator, "Say why: the one in the section now" and "Say why: …" per version (`:957-1007`). After "Say why": "Why …", a field "Name it" and a field "Why you wrote it", then "Done" (`:1095-1119`). Under "Removed": each removed take with its time, "Say why" and "Put back" (`:1123-1156`). Under "Lost their place": "The section these belonged to is gone. Their text is kept here. Select a section to put one back into the page." then each with "Use here" and "Remove" (`:1175-1237`). Empty: "No section selected." (`:1161`).
- **Claimed precedent:** Final Draft's Alternate Dialogue for the "x of y" with arrows, and Scrivener's Snapshots for time-first labels (`:114-127`, `:891-900`; `research/alternate-versions-and-takes-across-tools.md`). Holds for the switcher: the corpus fetched Final Draft's own help and blog, which show "x of y" between arrows and a menu of every alternate. Does not hold for placement: Final Draft puts the control AT the dialogue paragraph, in the script, not in a side panel. Ditto's Variants for the name and reason fields (`:1088-1093`) cites API field names, not a screen: does not hold.
- **Established pattern:** Final Draft's Alternate Dialogue (corpus; see sources) for choosing among alternates; Scrivener's Snapshots pane (fetched 2026-09-25, pane only) for kept versions of an item, listed in the Inspector.
- **The studio has, the pattern does not:**
  - The switcher in the dock (`:1024-1075`), not at the text.
  - A worded "Add take" button (`:1085`); Final Draft's is "+", with "-" for removing the alternate showing.
  - Removal and reasons inside the choose menu: "Remove: …", "Say why: …", "Say why: the one in the section now" (`:976-1006`).
  - A second form for a name and a reason: "Why …", "Name it", "Why you wrote it", "Done" (`:1096-1118`).
  - A "Removed" list with "Say why" and "Put back" (`:1125-1152`), and a "Lost their place" list with a 25-word note, "Use here" and "Remove" (`:1177-1234`). Final Draft shows no removed or orphaned alternates.
- **The pattern has, the studio lacks:** the in-text placement (Final Draft); Scrivener's Snapshots have Compare and Roll Back (named in the corpus; not re-fetched).
- **Severity:** High. Takes are the studio's main "try another version" tool, on the main path of drafting, and past the switcher every step, word and list is invented.
- **One-line gap:** a real "x of y" switcher, moved away from the text and wrapped in invented menus, forms and lists.

---

#### pages/editor/InspectorTab.tsx (`PromisesGroup`, `:1380-1620`) — "Promises", setups and payoffs

- **For:** the writer marks a section as setting something up, then marks the section that pays it off, across one document or the whole job.
- **What it shows, in order:** heading "Promises" (`:1418`); a button "Mark as setup" (`:1428`) and, when marked, "This section is marked as a setup." / "…as N setups." (`:1432-1434`); up to five lists, each under its own sub-heading and bounded: "Open" (each with "Set up in …", "Payoff here", "Remove"; `:1444-1476`), "Kept elsewhere" ("Paid off in …", "Remove"; `:1486-1506`), "Open elsewhere" ("Set up in …", "Payoff here"; `:1517-1536`), "Kept here" ("Set up in …, paid off in …", "Reopen"; `:1547-1567`), "Paid off" ("Paid off in …", "Reopen"; `:1578-1598`). Empty: "Nothing marked yet. Mark a section as a setup, then mark the section that pays it off." (`:1614`).
- **Claimed precedent:** "in exactly the shape the Takes group already established" and ADR 0015 (`:1313-1323`): the studio's own card and an ADR. Does not hold under ADR 0237.
- **Established pattern:** no published screen checked tracks setups and payoffs. Nearest shape: an open-or-resolved list, as Google Docs' comments filter them (fetched 2026-09-25): one list, a filter for open or resolved, a "Resolve" per item.
- **The studio has, the pattern does not:** five sub-lists with invented names, "Open", "Kept elsewhere", "Open elsewhere", "Kept here", "Paid off" (`:1444`, `:1486`, `:1517`, `:1547`, `:1578`); the verbs "Mark as setup", "Payoff here" (`:1428`, `:1467`); a status sentence (`:1432`).
- **The pattern has, the studio lacks:** one list with a filter, instead of five headed lists.
- **Severity:** Medium. Seen in video and article work where the lane is declared; no pattern exists and the card's five invented sub-lists are what a writer notices.
- **One-line gap:** a studio-only card with five invented sub-lists where the nearest pattern is one list with an open-or-resolved filter.

---

#### pages/editor/InspectorTab.tsx (`HeldBeatsGroup` `:1689-1935`, `HeldBeatForm` `:1628-1686`) — "Held beats", timed pauses

- **For:** in a spoken script, the writer adds a timed pause to the section (how long, and what it is for), orders the pauses and edits or removes them.
- **What it shows, in order:** a folding heading "Held beats" (`:1810`), open by default; if the data is damaged, "Held Beats data has integrity issues. It is preserved but unavailable for editing." (`:1819`); a numbered list of beats, each its seconds and its intention or "No intention entered." (`:1841-1843`), with icon buttons named on hover "Move earlier", "Move later", "Edit", "Remove" (`:1846-1900`); empty: "No Held Beats in this Section." (`:1908`); a "+" icon, "Add Held Beat" (`:1918-1928`). The form: "Duration in seconds", "Playable intention (optional)", the error "Enter a duration greater than zero.", "Add Held Beat" or "Save changes", "Cancel" (`:1654-1682`). No section: "Select a Section to add a Held Beat." (`:1932`).
- **Claimed precedent:** the Inspector's head comment extends to `research/annotated-text-interaction.md` (the card's use of "Show N more") and `research/icon-systems.md` (worded buttons turned into icons) (`:119-123`). Both ground a control, not the card; no screen of a timed-pause list is cited.
- **Established pattern:** nearest is a markers list with a duration and a comment per marker (Premiere's Markers panel, cited by the corpus `research/marker-panels-and-selects-reels.md` from `helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/find-move-and-delete-markers.html`; not fetched this pass, Adobe refused it).
- **The studio has, the pattern does not:**
  - The name "Held beats" / "Held Beats", in two cases on one card (`:1810` against `:1908`, `:1918`), and "Section" with a capital S mid-sentence (`:1908`, `:1932`).
  - "Playable intention (optional)" (`:1670`), "No intention entered." (`:1843`), and the integrity sentence (`:1819`).
- **The pattern has, the studio lacks:** a time position for each marker (a pause here is tied to the section, not to a point in it, by the studio's design).
- **Severity:** Low. Seen only in spoken formats and only when the writer adds a pause; the list-with-icon-actions form is ordinary; the departures are words.
- **One-line gap:** an ordinary list of timed items with invented words and uneven capitals.

---

#### pages/editor/InspectorTab.tsx (Document card `:2511-2530`, `TwoClocksRow` `:1943`, `TargetGroup` `:2133`, `ImportFactRow` `:2412`, with `ChipRadioGroup.tsx`) — the document's facts and runtime target

- **For:** the writer sees the whole document's format, status, length and dates, sets its status, and sets a runtime target to see how many words that allows.
- **What it shows, in order:** heading "Document" (`:2512`); "Format" (`:2513`); "Status" with chips "Draft", "Revised", "Final" (`:2515-2522`; values `packages/core/src/document.ts:129`); "Length" (`:2524`); "Imported" "[file name] — source trail unknown" (`:2416`), for an imported document; "Time" "Reading ≈ … · Speaking ≈ …" (`:1964-1968`) with a method sentence under it and, when the pace is a guess, a link "Set your own pace" (`:1971-1983`); "Runtime target" with a minutes field (`:2167-2190`); then either "Pace" with a "words a minute" field, "Words" "N of M — N to go" / "— N over", "Plays" "≈ …" and a method sentence ending "a rough guide, not a limit; nothing here stops you writing." (`:2196-2235`; `packages/core/src/targets.ts:270-272`), or "No runtime target yet. Enter the runtime you are aiming at and this says how many words that is — a guide." (`:2239`); "Created" and "Updated" (`:2528-2529`).
- **Claimed precedent:** the Inspector's base claim; `TargetGroup` names "Scrivener's Project Targets, Ulysses' Goals" in prose (`:2122-2126`) with no source.
- **Established pattern:** Scrivener's Metadata pane (fetched 2026-09-25): created and modified dates, and Status among the General fields. Ulysses' Goals attachment (search summary only) for a per-sheet target in the side panel.
- **The studio has, the pattern does not:**
  - "Updated" (`:2529`) where Scrivener says modified.
  - Status as a row of chips (`:2516-2522`) where Scrivener's Status is a pop-up list among its General fields (pop-up form not confirmed on a fetched page this pass).
  - Four long method sentences standing under the numbers (`:1971-1974`, `:2235`, `:2239`, `:2114`); the pattern shows the value and keeps the method in help.
  - "— source trail unknown" (`:2416`), "Plays" (`:2232`).
- **The pattern has, the studio lacks:** the document's own name as the card's subject (the card says "Document" and never names it).
- **Severity:** Medium. Seen in every session at the bottom of the Inspector; the label-and-value rows fit the pattern, but the target block and its standing sentences are the studio's own.
- **One-line gap:** a standard metadata block, weighed down by a target calculator and four standing explanations the pattern does not show.

---

#### pages/editor/NavigatorDock.tsx — the left dock ("Navigator")

- **For:** the writer moves around the project, and opens the tray of cut sections below the tree.
- **What it shows, in order:** a header "Navigator" (`:219`) with a chevron "Hide navigator" (`:223`); a folding section "Project" (`:116`) holding the tree, which can fold but not close; when opened from the tree's "Cuts" row, a second folding section "Cuts" (`:117`) with an "×" named "Close Cuts" (`:172`) holding the cuts tray; a drag edge "Resize navigator" (`:273`). A right-click on the header gives the same panel menu as the right dock.
- **Claimed precedent:** `research/view-switchers-and-window-chrome.md` (`:58-60`). Does not hold. That entry is about WHERE panel toggle buttons sit (one cluster, ordered by panel position), not about a dock of stacked, foldable, closable sections. The head comment also leans on VS Code's view container and the WAI-ARIA Accordion (`:36-52`); the Accordion is an accessibility pattern (how it is marked up), not a published screen.
- **Established pattern:** VS Code's Primary Side Bar (fetched 2026-09-25): a titled container of stacked views, each with a header that folds it, shown or hidden "via the '...' menu", with view toolbar actions on the header. Scrivener's Binder (corpus) for a writing app's left pane, one list.
- **The studio has, the pattern does not:**
  - An "×" on a stacked section's header, "Close Cuts" (`:168-177`). VS Code's docs give the "..." menu as the way to hide a view ("show or hide sections via the '...' menu"); they describe no × on a view's header.
  - A section that only appears when a tree row opens it (`:257-268`, from the "Cuts" row). VS Code's views are fixed members of the container.
  - The container name "Navigator" (`:219`); Scrivener calls this pane the Binder and VS Code the Explorer. (Xcode's "Project navigator" uses the word; not fetched this pass.)
- **The pattern has, the studio lacks:** header actions on the tree's section (VS Code's New File, New Folder, Collapse Folders; Figma's "Collapse layers"); a way to reorder the sections (VS Code: drag); a filter or search over the tree (Word's Navigation pane has a search box at the top).
- **Severity:** Medium. Seen in every session, but the frame (a titled left pane with a folding tree) matches; the departures are the × close, the pop-in Cuts section and the missing header actions.
- **One-line gap:** a VS Code-style side bar with an invented × close and none of the header actions the pattern carries.

---

#### pages/editor/ProjectTree.tsx (rows from `pages/editor/projectTreeModel.ts`) — the project tree

- **For:** the writer sees the project's parts, opens a document or a project page, jumps to a section or a comment, and drags sections into a new order.
- **What it shows, in order** (for a video project, `packages/packs/src/projectTypes.ts:494`): "Brief" (`projectTreeModel.ts:340`); "Documents" with a count (`:341`, `:557-564`); each document by title, with a format word when there are two formats (`:578`, `:601`), a standing word "In the hand-off" or "Set aside" (`EditorPage.tsx:296`), and the faces of people in it (`ProjectTree.tsx:433-440`); under the open document: "Sections" with a count, each section with its role word and a pair of "Move … up" / "Move … down" buttons on hover (`ProjectTree.tsx:446-472`); "Comments" with a count, each comment by its quoted words and "detached · resolved" (`projectTreeModel.ts:678-691`); "Shorts to cut" with a count (`:697-717`); "Packaging"; "Deliverables" with its outputs; "Cuts" with a count; "Versions" with a count (`:726-742`); then "Sequence" (another project type), "Materials" with a count, a "+" "Add material" on hover, and each material with "Used" or "Unused" (`:530-548`, `ProjectTree.tsx:480-494`); "Names and terms"; "Keywords" (`:348-352`). An empty branch opens onto a greyed sentence row: "No documents yet — File > Add document starts one.", "No sections yet — “Add section” at the end of the page starts one.", "No comments yet — select some writing and add one.", "Nothing marked as a Short yet — mark a moment from the Inspector." (`:369-374`). Right-click menus (`app/contextMenus.ts:175-245`): on the open document, the "Add document" derive submenu, then "Use this one in the hand-off", "Set aside", "Bring back"; on a section, add, remove and join section, add take, add Held Beat, Short and promise marks; on a material, open, read beside, remove.
- **Claimed precedent:** the WAI-ARIA APG Tree View (`ProjectTree.tsx:20-40`), VS Code's Enter/Space split (`:31-33`), "Scrivener's binder loads what you click" (`:375-376`), Word's Navigation Pane for the scroll-spy (`:57`, via `research/tracking-position-in-long-documents.md`), Figma's faces per page (`:91-92`), and `research/startup-and-project-models.md` for rooting at the children (`projectTreeModel.ts:9-20`). The APG is how a tree is marked up for keyboards and screen readers, not what a project tree holds; it holds for the keys and ARIA only. The startup entry holds for the root choice (it cites Scrivener, Ulysses, Obsidian, VS Code pages with addresses). The rest are named without a screen.
- **Established pattern:** Scrivener's Binder (corpus: Draft, Research and Trash roots, documents and folders, rename by double-click, "Move to Trash"); VS Code's Explorer (fetched 2026-09-25: rename with F2; New File, New Folder, Collapse Folders); Figma's layers panel (fetched 2026-09-25: an icon per type, rename by double-click, drag to reorder, "Collapse layers"); Word's Navigation pane (fetched 2026-09-25: headings only, arrow to fold, drag to move, right-click to add or change a heading). Apple HIG Sidebars (fetched 2026-09-25): "show no more than two levels of hierarchy in a sidebar". Carbon tree view (fetched 2026-09-25): caret expands, the rest of the node selects.
- **The studio has, the pattern does not:**
  - Four kinds of row in one tree: project pages (Brief, Packaging, Deliverables, Names and terms, Keywords), documents, the open document's outline and comments, and rows that only open another panel ("Cuts" opens the dock's Cuts section, "Versions" opens the right dock's Version history tab; `projectTreeModel.ts:726-742`). Scrivener's Binder holds documents and folders; Word's and Docs' outlines hold headings; comments live in a separate panel in Docs. VS Code's guideline: "Don't ... Use tree items as single action items (for example, firing a Command on click)." "Cuts" and "Versions" are such items.
  - Four levels deep (Documents › Script › Sections › a section; Deliverables › an output at the fourth level). HIG: no more than two in a sidebar.
  - Comments as tree rows, labelled by their quoted words (`:686`), with "detached · resolved" (`:681-689`).
  - Greyed sentences as tree rows for empty branches (`:369-379`), naming a menu path ("File > Add document"). VS Code puts an empty view's help in a Welcome view, not a disabled tree item.
  - The words "Shorts to cut", "Used" / "Unused", "In the hand-off", "Set aside", "Bring back", "Use this one in the hand-off".
  - Keyboard-only move buttons on every section row, shown on hover (`ProjectTree.tsx:446-472`); Word and Figma move by drag, and Word by its right-click menu.
- **The pattern has, the studio lacks:** renaming in the tree (Scrivener and Figma by double-click, VS Code by F2; the studio has no rename on any row or in any row's menu); adding from the tree (VS Code New File; Word "New Heading Before/After"; only Materials has a "+"); removing from the tree (Scrivener "Move to Trash"; the document row's menu has no remove); an icon per kind of item (Scrivener, Figma, VS Code); collapse all (Figma "Collapse layers", VS Code "Collapse Folders"); a Trash at the root (Scrivener) in place of per-document "Cuts"; dragging documents into an order.
- **Severity:** High. This is the main navigation of every session, and its mix of row kinds, its depth, its comment and panel-opener rows and its missing rename, add and remove differ from every tree checked in ways a writer notices.
- **One-line gap:** a tree that mixes pages, files, outline, comments and panel buttons four levels deep, and cannot rename, add or remove what it lists.

---

#### pages/editor/Binder.tsx — the old section list (not shown)

- **For:** nothing today. No file imports it (`grep` for `Binder'` and `<Binder` finds only this file); ADR 0023 moved its section list into the project tree, and `EditorPage.tsx:437` keeps only its old layout key.
- **What it shows, in order:** if it were mounted: a list named "Sections" (`:32`), each row a grip "⠿" (`:86`), the title or "Untitled section" (`:41`), and "Move … up" / "Move … down" (`:93`, `:105`).
- **Claimed precedent:** none; its head comment names no "Precedent:" line.
- **Established pattern:** Word's Navigation pane headings list (fetched 2026-09-25), if it were live.
- **The studio has, the pattern does not:** not reachable, so nothing a writer sees.
- **The pattern has, the studio lacks:** not reachable.
- **Severity:** Low. No writer meets it. It is dead code, and its CSS (`.ed-binder-list`) is still named in `app/scrollbars.css:92`, `:134` and `app/theFoldHasACue.test.ts:103-106`.
- **One-line gap:** dead code, not a surface; delete it or name it in the frozen list.

---

#### pages/editor/CutsTab.tsx — the cuts tray ("Cuts")

- **For:** the writer finds a section or a take they removed from the open document and puts it back.
- **What it shows, in order:** when anything is cut, a search field "Search cuts" (`:90-98`); empty: "No cuts yet. Removed sections are kept here so nothing is lost." (`:103`); no match: "No cuts match your search." (`:109`); each cut section: its title or "Untitled section", a preview of its words, "Cut [time ago]", and "Restore" (`:113-129`); then a sub-heading "Removed takes" (`:137`) and each removed take: its first words, "from “[section]” · Cut [time ago]" or "from a removed section", and "Put back" (`:143-157`). It opens as a section of the left dock from the tree's "Cuts" row under the open document.
- **Claimed precedent:** `research/trash-and-version-history-patterns.md`, Notion's Trash (`:19-20`). Holds in part: the entry cites Notion's help page with its address, and Notion's Trash is a searchable list with a restore per row. The entry itself names the removed-takes group as "this studio's own extension" with no precedent.
- **Established pattern:** Notion's Trash (fetched 2026-09-25): one fixed entry at the bottom of the sidebar; a search; filters by who, where and teamspace; per item, restore or "permanently delete it from the trash"; items kept 30 days. Scrivener's Trash root folder (corpus): one Trash for the whole project, in the Binder.
- **The studio has, the pattern does not:**
  - One tray per document, reached from a row inside that document's subtree (`projectTreeModel.ts:726-732`); Notion and Scrivener keep one Trash for the whole workspace or project, in a fixed place.
  - Two verbs for the same act: "Restore" (`:128`) and "Put back" (`:156`).
  - A standing explanation in the empty state, "Removed sections are kept here so nothing is lost." (`:103`).
  - The name "Cuts"; the pattern's name is Trash.
- **The pattern has, the studio lacks:** a permanent delete (Notion, Scrivener "Empty Trash"; the studio keeps everything by its own rule, charter principle 8, which a pattern record would list as a Difference); a stated keeping period; filters; who removed it, in a shared project (Notion's "Last edited by").
- **Severity:** Medium. Every writer who cuts a section can meet it, and its place (inside one document's subtree), its name and its two verbs differ from every trash checked.
- **One-line gap:** a trash list scoped to one document and hidden inside its subtree, with two verbs for restore.

---

#### pages/editor/ProjectNodeView.tsx — the page for a view this project cannot have

- **For:** the writer opens a project page this kind of project has no data for, and is told why it is empty.
- **What it shows, in order:** a page title (for example "Packaging", "Hand off", "Source"; `:32-90`), a one-sentence blurb of what the view is for (for example "The words around the piece before anyone reads or watches it: title options, thumbnail text, the description and its fold, chapters, tags, and the pinned comment."), then a note of why this project has none (for example "This kind of project declares no destination, so none of those limits or rules exist for it.", `:57`; for a removed source, "That source is no longer in this project. Open another from Materials in the tree.", `:72`). No buttons.
- **Claimed precedent:** `research/empty-states-and-honest-absence.md` (`:17-18`). Does not hold. The entry has no addresses at all; it says NN/g and Material "both publish the same core rule" and calls itself a "quick-confirm". It says what an empty state should do, not what one shows.
- **Established pattern:** the empty state (NN/g, "Designing Empty States in Complex Applications", https://www.nngroup.com/articles/empty-state-interface-design/, fetched 2026-09-25): say the status, explain "what could be displayed, and how to populate the area", and "Provide direct pathways (i.e., links)".
- **The studio has, the pattern does not:** "declares" in writer-facing text ("This kind of project declares no brief fields", `:51`; also `:57`, `:63`, `:78`, `:88`), a builder's word for a pack record.
- **The pattern has, the studio lacks:** a way out or forward: a link or button (NN/g's direct pathway). The removed-source note names one in words ("Open another from Materials in the tree.") without a link.
- **Severity:** Low. Rarely seen: the tree only shows a row when the data exists, so this page is reached by a menu command on a project type that lacks it or by a source removed while open; the "Names and terms" and "Keywords" entries (`:33-46`) are never reached, since `EditorPage.tsx:5406` and `:5426` always draw their own views.
- **One-line gap:** an empty-state page with builder words and no link onward.

---

#### pages/editor/BoundedList.tsx — "Show N more" under a long list

- **For:** in the Inspector's long lists (Comments, Sources, Takes, Promises, Held beats, Carried in; it is imported only by `InspectorTab.tsx:84`), the writer sees the first five rows and opens the rest.
- **What it shows, in order:** the first five rows; a link-style button "Show N more", which becomes "Show fewer" when open (`:103`), spoken "Show N more comments" / "Show fewer comments" (`:100`).
- **Claimed precedent:** `research/alternate-versions-and-takes-across-tools.md`, "Google Docs' comment sidebar, GitHub's collapsed review threads, Notion's 'Show N more'" (`:6-11`), no addresses in the comment.
- **Established pattern:** PatternFly's expandable section (fetched 2026-09-25): "Show more" when collapsed, "Show less" when open. NN/g progressive disclosure (fetched 2026-09-25): show a few of the most important first; label the control so it sets clear expectations.
- **The studio has, the pattern does not:** "Show fewer" (`:103`) for PatternFly's "Show less"; a count in the label ("Show N more"), which the pattern allows but does not require.
- **The pattern has, the studio lacks:** nothing that matters.
- **Severity:** Low. Close to the pattern; one word differs.
- **One-line gap:** the standard show-more control, with "Show fewer" where PatternFly says "Show less".

---

#### pages/editor/ChipRadioGroup.tsx — the status chips (and other one-of-a-few choices)

- **For:** the writer picks one of a few values in place: the document's Status in the Inspector ("Draft", "Revised", "Final"; `InspectorTab.tsx:2516-2522`), and choices in the craft drawer, the prompter, the preview and the materials reader.
- **What it shows, in order:** a row of chips, one per value, the chosen one lit; each is a real radio button underneath (`:47-64`).
- **Claimed precedent:** none; no "Precedent:" line (the comment names the studio's own Packaging list and Preferences' `ChoiceGroup`, `:13-16`).
- **Established pattern:** the segmented control (Apple HIG, fetched 2026-09-25): "Use nouns or noun phrases for segment labels ... title-style capitalization"; "keep segment size consistent"; in macOS, "Consider using a segmented control to help people switch views in a toolbar or inspector pane." For a status field in an inspector, Scrivener's Metadata pane (fetched 2026-09-25, field placement only) is the writing-app case.
- **The studio has, the pattern does not:** the name and look of "chips" for a single choice; HIG's form is one joined control with equal segments (whether the studio's chips are joined and equal is a CSS matter this pass did not check).
- **The pattern has, the studio lacks:** nothing in the markup; the label words ("Draft", "Revised", "Final") fit HIG's rule.
- **Severity:** Low. Seen often (Status is in every Inspector), but it is a known control; the difference is at most its look.
- **One-line gap:** a segmented control under another name; check it looks like one.

---

### Summary

`path | pattern | severity | one-line gap`

- pages/editor/PropertiesPanel.tsx | macOS inspector (Scrivener Inspector, Final Cut inspector, Figma right sidebar) | Medium | the pane is an inspector with a second name on top and one tab that inspects nothing
- pages/editor/InspectorTab.tsx (whole) | Scrivener Inspector / Figma Design tab | High | a long fixed stack of ten cards about two different things, where Scrivener shows one pane at a time about the one selected item
- pages/editor/InspectorTab.tsx Section card | Scrivener Metadata pane | Medium | a close copy of a metadata pane, except the Short mark is a worded action button where the pattern shows a yes/no field
- pages/editor/InspectorTab.tsx Keywords card | Scrivener / Ulysses keywords | Low | a standard keyword list with one extra: a menu of every section sharing a keyword
- pages/editor/InspectorTab.tsx Carried in | none; nearest a where-used list | Low | a small invented "where used" list with a studio heading
- pages/editor/InspectorTab.tsx Comments card | Google Docs comments, Scrivener Comments & Footnotes | High | comment cards that show an invented anchor state and an open text field but no time, scoped to one section instead of the document
- pages/editor/InspectorTab.tsx Sources card | none; nearest Scrivener Bookmarks | Medium | a card of invented link states and four worded buttons per row
- pages/editor/InspectorTab.tsx hand-off note card | Scrivener Synopsis & Notes | Low | a notes field, plus an explainer and a count the pattern does not carry
- pages/editor/InspectorTab.tsx Takes card | Final Draft Alternate Dialogue, Scrivener Snapshots | High | a real "x of y" switcher, moved away from the text and wrapped in invented menus, forms and lists
- pages/editor/InspectorTab.tsx Promises card | none; nearest an open/resolved list | Medium | a studio-only card with five invented sub-lists where the nearest pattern is one list with a filter
- pages/editor/InspectorTab.tsx Held beats card | nearest a markers list | Low | an ordinary list of timed items with invented words and uneven capitals
- pages/editor/InspectorTab.tsx Document card | Scrivener Metadata, Ulysses Goals | Medium | a standard metadata block weighed down by a target calculator and four standing explanations
- pages/editor/NavigatorDock.tsx | VS Code Primary Side Bar, Scrivener Binder | Medium | a VS Code-style side bar with an invented × close and none of the pattern's header actions
- pages/editor/ProjectTree.tsx (+ projectTreeModel.ts) | Scrivener Binder, VS Code Explorer, Figma layers, Word Navigation pane | High | a tree that mixes pages, files, outline, comments and panel buttons four levels deep, and cannot rename, add or remove what it lists
- pages/editor/Binder.tsx | none (not mounted) | Low | dead code, not a surface
- pages/editor/CutsTab.tsx | Notion Trash, Scrivener Trash | Medium | a trash list scoped to one document and hidden inside its subtree, with two verbs for restore
- pages/editor/ProjectNodeView.tsx | empty state (NN/g) | Low | an empty-state page with builder words and no link onward
- pages/editor/BoundedList.tsx | PatternFly expandable section, NN/g progressive disclosure | Low | the standard show-more control, with "Show fewer" where PatternFly says "Show less"
- pages/editor/ChipRadioGroup.tsx | segmented control (Apple HIG) | Low | a segmented control under another name

**What runs through the group.** Every head comment in this group that names a precedent cites a research entry or an ADR, never a screen: `inspector-and-properties-panels.md` and `empty-states-and-honest-absence.md` carry no addresses at all, and `view-switchers-and-window-chrome.md` is about a different question. Only two claims stand on a product's own page showing the screen: Notion's Trash (Cuts) and Final Draft's alternates (the Takes switcher), and in both the studio moved the thing to another place than the pattern puts it. The High rows share one cause: the Inspector and the tree each gathered every new capability as one more card or one more row (ADR 0013's "arrives as a group here"), so their layout was never taken from a pattern at all.

---

## Part 6 — the manuscript page's own chrome

_Audit of writer-facing surfaces against established UI patterns (ADR 0237). Read-only. Paths are under `apps/studio/src`. Written 2026-09-24._

### Sources read this pass

All fetched on 2026-09-24 unless marked. "Corpus lead" means taken from the repository's research file and not re-fetched.

- S1. W3C WAI-ARIA APG, Toolbar pattern — https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/ (fetched). "Use toolbar as a grouping element only if the group contains 3 or more controls"; disabled controls may stay focusable "where discoverability of a function is crucial".
- S2. W3C WAI-ARIA APG, Tooltip pattern — https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/ (fetched). Marked "work in progress". Shows on focus or hover "after a small delay"; for a pointer "it remains open as long as the cursor is over the trigger or the tooltip"; never interactive.
- S3. W3C, Understanding WCAG 2.2 SC 1.4.13 Content on Hover or Focus — https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html (fetched). Hoverable: "the pointer can be moved over the additional content without the additional content disappearing".
- S4. Microsoft Win32 UX guide, Toolbars — https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-toolbars (fetched). Toolbars hold "the most frequently used commands"; "Disable individual toolbar buttons that don't apply to the current context, instead of removing them"; group dividers "only if the commands across groups are weakly coupled"; overflow chevron "only if there isn't sufficient room"; tooltip for an icon button is its label "but include the shortcut key if there is one"; split button for a colour picker whose face shows the last colour.
- S5. Microsoft Win32 UX guide, Tooltips and Infotips — https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-tooltips-and-infotips (fetched). Example tooltip "Print (Ctrl+P)"; shortcuts and default values go "in parentheses"; tooltips are "sentence fragments without ending punctuation"; errors, warnings and status belong in another UI element; timeouts 0.5 s initial, 0.1 s reshow, 5 s removal.
- S6. Microsoft Win32 UX guide, Help — https://learn.microsoft.com/en-us/windows/win32/uxguide/winenv-help (fetched). Help link text is "phrased in terms of the primary question answered"; generic "Learn more" links are ignored; a link for specific controls goes under them, one for the whole window at its bottom left.
- S7. Microsoft Learn, Command bar (WinUI) — https://learn.microsoft.com/en-us/windows/apps/design/controls/command-bar (fetched). A "see more" button "represented by an ellipsis [...]" on the right; "primary commands dynamically move between the command bar and the overflow menu at breakpoints"; add commands "in order of their importance".
- S8. PatternFly, Overflow menu design guidelines — https://www.patternfly.org/components/overflow-menu/design-guidelines (fetched). "a button with a kebab icon (fa-ellipsis-v)".
- S9. Apple Human Interface Guidelines, Toolbars — https://developer.apple.com/design/human-interface-guidelines/toolbars (fetched through its JSON, https://developer.apple.com/tutorials/data/design/human-interface-guidelines/toolbars.json). "Group toolbar items logically by function and frequency of use"; "Minimize the number of groups … aim for a maximum of three"; "Don't make people guess or experiment to figure out what a toolbar item does"; back control at "the far leading edge", "don't use a text label that says Back"; "Make every toolbar item available as a command in the menu bar".
- S10. Pacific Lutheran University KB, "Google Docs: Editing & Formatting Text" — https://kb.plu.edu/page.php?id=107547 (fetched; a help page with the toolbar screenshot, numbered). Docs' toolbar groups in order: undo, redo, print, spell check, paint format · zoom · style, font, size · "Text weight (bold, italic, underline), and color (fill, highlight)" · "Insert a link, comment, or image" · alignment and spacing · lists · indent · remove formatting.
- S11. Google Docs Help, "Edit & view text from right to left" — https://support.google.com/docs/answer/65166 (fetched). The toolbar control is "Paragraph direction"; right-to-left controls "turn on automatically when you open a document … with right-to-left text", or by the setting "Always show right-to-left controls".
- S12. Google Docs Help, links — https://support.google.com/docs/answer/45893 (fetched). Insert link opens "Text" and "Link" fields and "Apply"; clicking a link shows a bubble with "Change" and "Remove"; ⌘K.
- S13. Google Docs Help, comments — https://support.google.com/docs/answer/65129 (fetched). "in the toolbar, click Add comment"; the box posts with "Comment".
- S14. Google Docs Help, colour — https://support.google.com/docs/answer/13267978 (fetched). Names "Text color" and "Highlight color" as toolbar tools; it does NOT list the toolbar's order (the corpus cites it for the order).
- S15. Google Workspace Updates, March 2018 — https://workspaceupdates.googleblog.com/2018/03/menu-and-toolbar-updates-in-google-docs.html (fetched). Text and highlight colour "split into separate controls"; it does NOT give the toolbar's order either.
- S16. Microsoft Support, "Use the Mini toolbar to format text" — https://support.microsoft.com/en-us/office/use-the-mini-toolbar-to-format-text-47012f83-b553-40a9-b7de-f038876f4db3 (fetched). Appears on selection with the mouse; disappears when the mouse moves away; File > Options > General, "Show Mini Toolbar on selection".
- S17. Microsoft Support, "Apply or remove highlighting" — https://support.microsoft.com/en-us/office/apply-or-remove-highlighting-1747d808-6db7-4d49-86ac-1f0c3cc87e2e (fetched). "select the arrow next to Text Highlight Color"; the button "displays the selected color"; remove with "No Color".
- S18. Notion Help, comments — https://www.notion.com/help/comments-mentions-and-reminders (fetched). "Select any text and choose Comment from the menu that pops up."
- S19. Notion Help, writing and editing basics — https://www.notion.com/help/writing-and-editing-basics (fetched). A selection shows an editing toolbar; the "+" in the left margin "whenever you hover over a new line"; "/" commands.
- S20. Carbon Design System, Tooltip usage — https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/tooltip/usage.mdx (fetched raw). Tooltip on hover or focus for "brief, supplemental information that is not interactive"; icon-button tooltips "a concise one- or two-word description"; "The tooltip persists if the mouse remains over the active container or the UI trigger."
- S21. Carbon Design System, Toggletip usage — https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/toggletip/usage.mdx (fetched raw). "triggered on click and are dismissed by clicking again on the trigger or anywhere outside"; "Users can dismiss a toggletip by pressing Escape."
- S22. Carbon Design System, Tag usage — https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/tag/usage.mdx (fetched raw). Dismissible tags as "user-generated labels that are applied to instances and can be removed later".
- S23. Semrush Intergalactic, InputTags — https://developer.semrush.com/intergalactic/components/input-tags/input-tags (fetched). Typed text becomes a tag on blur, Enter, Tab, Shift+Tab or a separator (`,` `;` `|`); Backspace in an empty field edits the last tag; each tag has a Delete button.
- S24. Material Web, Chips — https://github.com/material-components/material-web/blob/main/docs/components/chip.md (fetched raw). "Input chips represent discrete pieces of information entered by a user"; "All input chips are removable".
- S25. Microsoft Learn, Navigation history and backwards navigation — https://learn.microsoft.com/en-us/windows/apps/design/basics/navigation-history-and-backwards-navigation (fetched). "place a back button at the top left corner"; in a custom title bar, in the title bar; the sample's tooltip is "Back".
- S26. Shopify Polaris, FooterHelp — https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/footer-help.mdx (fetched raw). "Learn more about {X}"; "Merchants shouldn't need to guess where they'll end up".
- S27. Nielsen Norman Group, "Designing Empty States in Complex Applications" — https://www.nngroup.com/articles/empty-state-interface-design/ (fetched). Empty states give system status, teach, and give "a direct pathway" to start.
- S28. GitHub Docs, "Syncing a fork" — https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork (fetched). "Above the list of files", a "Sync fork" dropdown with "Update branch".
- S29. Notion Help, synced blocks — https://www.notion.com/help/synced-blocks (fetched). A border round the block, "Editing in ↙ # other pages", "ORIGINAL" beside the source page, "Unsync".
- S30. Microsoft Support, "Show word count" — https://support.microsoft.com/en-us/office/show-word-count-3c9e6a11-a04d-43b4-977c-563a0e0d5da3 (fetched). The status bar shows the count; clicking it opens "the Word Count box".
- S31. Figma Help, branching — https://help.figma.com/hc/en-us/articles/360063144053 (fetched). Says only that Figma "will let you know if there are any updates available in the main file"; the screen's words were not on the page. No source for its banner text.

Web search ran out partway (the session's shared budget); every source above was fetched by address.

---

#### pages/editor/canvas/FormattingToolbar.tsx — the formatting toolbar

- **For:** the one bar above the manuscript where the writer formats text, links a passage to a source, adds a comment, and runs five marking acts on a selection.
- **What it shows, in order:** one row, `role="toolbar"`, named "Formatting" (:311), spanning the pane above the page (ProseCanvas.tsx:966-998). Left to right:
  1. The marks row from `FormatMarkControls` (its own section below): B, I, U, S, E │ Highlight ▾, Text colour ▾.
  2. Divider, then two direction buttons, right-to-left first: "Right-to-left text direction", "Left-to-right text direction" (:153-154), pressed state shown; greyed "Put the cursor in a paragraph first." (commandFacts.ts:319).
  3. Divider, then a chain-link icon "Link source passage" (:361, :365) and a speech-bubble icon "Add comment", tooltip "Add comment — ⌥⌘M" (:380, :387). Greyed: "Select some words inside one section first." (commandFacts.ts:126) or "These need words inside one section — this selection crosses a section break." (commandFacts.ts:142-143).
  4. Divider, then three icon buttons: "Add on-screen text" (captions glyph), "Add quote card" (quote glyph), "Add to shot list" (clapperboard) (commands.ts:1608, :1621, :1636); divider; "Keep as-is (do not translate)" (lock glyph), "Add pronunciation guide" (speaker glyph) (commands.ts:1653, :1673). Their greyed tooltips: "Select the line of script this belongs to first." (commands.ts:1614, :1627), "Select the passage in the script this shot covers first." (:1642), "Select the phrase in the script to keep as-is first." (:1659), "Select the word at its first mention in the script first." or "This format does not use pronunciation guides." (:1682-1683, commandFacts.ts:190).
  5. Only when the bar is too narrow: a kebab "More actions" (:441, :445) opening a menu of the pushed-off rows with their icons.
  - Hidden under a read lens or a project view (ProseCanvas.tsx:966). Arrow keys, Home and End move inside it; one tab stop (:285-305).
- **Claimed precedent:** "Google Docs' single persistent toolbar for the visible set", Lucide glyphs, Fluent CommandBar and PatternFly overflow for the kebab, Word/Docs/LibreOffice for the direction pair (:13-19); "That order is GOOGLE DOCS' arrangement" (:55). **Holds in part.** A single persistent bar above the page with Link and Comment beside the marks is Docs' shape (S10, S13). The kebab-only-when-narrow matches Fluent and PatternFly (S7, S8) and Win32 (S4). But: (a) the two corpus sources cited for Docs' order (S14, S15) do not show any order; the order is only in a university help page the corpus never cited (S10). (b) Docs runs text colour then highlight (S10); the bar runs Highlight then Text colour (textMarks.ts:49-50), Word's order, so "Google Docs' arrangement" is wrong for that pair. (c) Nothing in the cited research puts the five marking acts on a toolbar; its own seventh pass says pronunciation and do-not-translate are "rare enough that even overflow is the wrong home" and keep their menu row (toolbars-and-formatting-controls.md, "The honest tension"), yet both are toolbar buttons here. (d) The head comment's order line "B I U │ Highlight▾ Colour▾" (:9) is stale: the bar now carries S and E too.
- **Established pattern:** a supplemental formatting toolbar (Win32 "Supplemental toolbars", S4) in Google Docs' form (S10): marks, colours, then Insert link and Add comment in one bar; Word's split-button colour picker (S17); a responsive "see more" overflow (S7, S8); WAI-ARIA toolbar keys (S1); Apple's grouping rules (S9).
- **The studio has, the pattern does not:**
  - Five object-creation icons on the bar (commands.ts:1606-1685). No toolbar surveyed carries on-screen text, quote cards, shot rows, a keep-as-is mark or a pronunciation guide; Win32 keeps toolbars to "the most frequently used commands" (S4). Their glyphs (captions, clapperboard, lock, speaker) have no convention for these meanings; a lock reads as "protect", a speaker as "sound". Apple: "Don't make people guess" (S9).
  - Six groups (marks │ colours │ direction │ link, comment │ three screen acts │ two language acts). Apple: "aim for a maximum of three" (S9).
  - These five show on every document type and never hide: none defines `visible` (commands.ts:1606-1685; resolveCommands only drops `visible === false`, commands.ts:2575). On a document with no on-screen-text, shot-list or translations node, the icons stay greyed with a reason that is false: with words selected, the tooltip still says "Select the line of script this belongs to first." (commands.ts:1614), because `canAddScreenNote` is false for the node, not the selection (EditorPage.tsx:4743-4754). Feature availability per type (ADR 0222 §7) is not reaching the bar.
  - "Link" is not a hyperlink. The chain-link icon, Docs' "Insert link" glyph and ⌘K meaning (S12), here opens "Link source passage", which points words at a source material (:64-67). One glyph, two meanings; no hyperlink control exists.
  - Greyed tooltips replace the button's name with a full sentence (e.g. "Put the cursor in the writing first.", commandFacts.ts:158). Win32 tooltips are the label as a fragment, no end punctuation, and status goes elsewhere (S5). This is the studio's greyed-with-reason rule (ADR 0047) and belongs in a Differences table.
  - Tooltip shortcut form "Add comment — ⌥⌘M" (shortcutLabel.ts:64-66) where the pattern is "Add comment (Ctrl+Alt+M)", the shortcut in parentheses (S4, S5).
  - Direction buttons always shown. Docs shows "Paragraph direction" only when the document has right-to-left text or the setting is on (S11). Defensible for a bilingual studio, but a Difference to record.
  - Help's own words for the bar say "Select some words, then reach for the toolbar above the page" (pages/help/helpContent.ts:1333), while a caret alone now arms the marks (ProseCanvas.tsx:831-844).
- **The pattern has, the studio lacks:** Undo and Redo, paragraph style, clear formatting (Docs' first, third and last groups, S10; the block-level ones are excluded by ADR 0035, so only Undo/Redo and clear formatting are true gaps); a hyperlink with its Text / Link / Apply box and its Change / Remove bubble (S12); a way to insert an image is also in Docs' link group (S10), out of scope today.
- **Severity:** High. Every writer sees this bar in every session. The five invented icons, the six groups, the reused link glyph and the false greyed reason on other types are all visible.
- **One-line gap:** the bar is Docs' shape at the front and the studio's own invention at the back: five marking acts with unconventional icons, a link button that is not a link, and greyed reasons that are wrong on types without those features.

#### pages/editor/canvas/FormatMarkControls.tsx — the text-style buttons and colour menus (the toolbar's first two groups)

- **For:** turn bold, italic, underline, strikethrough and the emphasis mark on or off, and apply a highlight or text colour, at a caret or over a selection.
- **What it shows, in order:** a group named "Text style" (:191):
  1. Letter buttons B, I, U, S (struck), E (overlined) (:73-79; canvas.css:459-468). Names and keys: "Bold" ⌘B, "Italic" ⌘I, "Underline" ⌘U, "Strikethrough" ⌘⇧X, "Emphasis mark" no key (commandFacts.ts:193-225). Tooltip "Bold — ⌘B" (:211-222). Pressed state shown with `aria-pressed`.
  2. Divider (:258), then two split buttons. Wide half: a highlighter glyph (or an "A"-style colour glyph) with a colour bar showing the colour a press will apply (:240-252); tooltip "Highlight — Yellow" / "Text colour — Red" (:211-212). Narrow ▾ half: "Choose a highlight colour" / "Choose a text colour" (:91-94).
  3. The ▾ opens a menu named "Highlight" or "Text colour" (:288) of six colour chips, each named on hover: Red, Yellow, Green, Teal, Blue, Purple (textMarks.ts:100-105), the same six for both. The chosen one is checked. Escape returns focus to the ▾ (:175-181).
  - Greyed: "Put the cursor in the writing first." (commandFacts.ts:158); a viewer's "You can view this project but not change it." (features/sharing/roleLimits.ts:18); E alone on a newsletter, thread or article: "This format does not use Emphasis marks." (commandFacts.ts:170).
- **Claimed precedent:** letterforms "the same convention Word and Docs use"; split buttons from "WORD plus Microsoft's Win32 UX guide", "NOT Google Docs"; the chip grid from Word, CKEditor, TinyMCE, Docs (:4-36). **Holds.** Word's highlight button is a split button whose face "displays the selected color" (S17), and Win32 names a colour picker as the split button's case (S4). The letterforms match. The cited research does show these screens, not only features.
- **Established pattern:** Word's Home ▸ Font group with the Text Highlight Color and Font Color split buttons (S17, S4); Docs' "Text color" and "Highlight color" menus (S14).
- **The studio has, the pattern does not:**
  - An "E" button, "Emphasis mark" (:78, commandFacts.ts:202). No editor's toolbar has one; the letter "E" with an overline is the studio's own face. On non-spoken formats it sits greyed rather than absent (ADR 0091), so every newsletter writer sees a dead "E".
  - Highlight before Text colour (textMarks.ts:49-50). This is Word's order; Docs puts text colour first (S10).
  - Tooltip form "Highlight — Yellow", "Bold — ⌘B". Win32 puts the default value or key in parentheses: "Highlight (Yellow)", "Bold (Ctrl+B)" (S5).
  - Greyed buttons show a sentence instead of their name (:222), the same departure as the toolbar (S5).
- **The pattern has, the studio lacks:**
  - A "No Color" row to take a colour off (S17; Docs' menus also carry a reset row, corpus lead, not fetched). Here a colour comes off only by pressing the pressed half or picking the same chip again, with nothing that says so.
  - More than six colours and a custom or "More Colors…" choice (Word; Docs' 10 by 8 grid plus Custom, corpus lead, fourth pass). A small fixed set is a defensible cut (ADR 0087), but it is a Difference.
- **Severity:** Medium. Seen in every session, and close to Word; the departures are the invented E, no "No Color", and the tooltip wording.
- **One-line gap:** Word's pattern, minus a way to remove a colour by name, plus an emphasis button no editor has.

#### pages/editor/canvas/ProseCanvas.tsx — the manuscript page (its writer-facing parts only)

- **For:** the one continuous page the writer types into, with the toolbar above it and a button to add a section below it.
- **What it shows, in order:** a `main` named "Manuscript" (:959):
  1. The formatting toolbar (:966-998), hidden under a read lens or a project view.
  2. A slot for the crash-recovery bar (:1005) and the find bar (:1006), both supplied from elsewhere.
  3. The "@" and "/" menus at the caret (:1011-1029; `AtMenu.tsx`, outside this group).
  4. In the reading column: the lens chips (`ManuscriptMasthead`, outside this group), the lineage line on a derived document (:1049; its own section below), a hidden heading with the title or "Untitled" (:1061), then the page itself.
  5. With no sections: the sentence "This page has no sections yet. Add one to start writing." (:1070).
  6. While a read lens loads: "Opening…" (:1078).
  7. At the foot of every page: a "+" icon and "Add section" (:1112-1119); gone for a viewer or commenter and under a lens.
  - A viewer's or commenter's page cannot be typed into (:752, :772); the toolbar greys with "You can view this project but not change it." or "You can comment on this project but not change it." (roleLimits.ts:18-19).
  - No pop-up appears on a selection (the floating bar was removed, ADR 0055). A click on a marked range hands the record to the page, which opens its home or a chooser (:234-240).
- **Claimed precedent:** no `Precedent:` line. Inline comments cite Scrivener's Format Bar position for the toolbar (:960-965), "what Word and Google Docs do" for a click in the margin placing the caret (:908-915), and Word's AutoRecover bar for the banner slot (:999-1004). None is a pattern record. The Word/Docs click claim: no source found this pass.
- **Established pattern:** a word processor's page: a blank page that takes typing at once, formatting in the toolbar, no pop-up on selection (Docs; S10, S13). The selection pop-up is Word's Mini toolbar and Notion's menu (S16, S18), a minority form. Adding blocks is Notion's hover "+" in the left margin and "/" (S19). Empty states: NN/g (S27).
- **The studio has, the pattern does not:**
  - An "Add section" button at the foot of every page (:1112-1119). Docs and Word have none; Notion's "+" appears only on hover, in the margin, per line (S19).
  - A page with no sections is not a page: the writer reads "This page has no sections yet. Add one to start writing." (:1070) and must press the button. In Docs and Word a new document takes typing at once. NN/g's empty state asks for a direct path (S27); here the path is at the page's foot, below the sentence, and there is nothing to click into.
  - "Opening…" (:1078) for a lens that loads on first press; no product surveyed shows a loading line for a view switch (no source found either way).
- **The pattern has, the studio lacks:**
  - A bubble on a clicked link with "Change" and "Remove" (Docs, S12). A passage link here routes away or opens a chooser (:234-240).
  - Docs' margin "Add comment" beside a selection (corpus lead, fifth pass; S13 names only the toolbar button, so treat as unconfirmed).
- **Severity:** Medium. The foot button is seen in every session and differs from every document editor; the empty page is rarely seen but is a larger departure.
- **One-line gap:** the page adds sections with a standing button and cannot be typed into when empty, where document editors give a blank page and add structure from the text.

#### pages/editor/PromiseStrip.tsx — the "Promise" line in the project bar

- **For:** keeps the piece's one idea, its campaign aim, its chosen title and its opening line in view at the top of the window while the writer drafts.
- **What it shows, in order:** in the project bar, after the project name and type (ProjectBar.tsx:221), taking the rest of the row (editor.css:180-187):
  1. A small upper-case label "Promise" (:46-47).
  2. Filled: the brief's one idea, then the campaign aim, then the chosen title, then the script's first line, each in the writer's words, divided by thin rules, each cut short with an ellipsis (:50-81; editor.css:207-263).
  3. Empty: "Write the one idea in the Brief, set the title in Packaging, and write the hook, to pin them here while you work." (:84-85).
  - Hidden on a phone (editor.css:510-520).
- **Claimed precedent:** none. The head comment cites the studio's own ledger and ADRs 0022-0024 (:17-24). Under ADR 0237 that is no precedent.
- **Established pattern:** no published pattern shows a product pinning a piece's pitch in its title bar. The nearest is the title bar itself: the document or project name, its save state, and the window's commands (Win32 toolbars, S4; Apple toolbars, S9, "Minimize the number of groups"). No source found for a pinned-summary strip.
- **The studio has, the pattern does not:**
  - The whole strip: a label "Promise" and up to four pieces of the writer's text in the title bar (:47-81).
  - An instruction sentence in the title bar (:84-85). It names three places and three acts; a title bar carries no instructions in any source here.
  - It shows for every project type. `packagingOf` returns a record for any document (EditorPage.tsx:1365-1370), and the hook falls back to the first section's first line (packages/core/src/packaging.ts:825-833), so a newsletter's bar reads "Promise" beside its first line. The empty sentence tells a writer to "set the title in Packaging" in types that have no Packaging ("This kind of project has no packaging to prepare.", commandFacts.ts:46). "Promise" and "hook" are the video's words (charter; ADR 0154).
- **The pattern has, the studio lacks:** nothing specific; a title bar's own facts (name, save state) are elsewhere in the studio by design.
- **Severity:** High. It sits in the always-visible bar of every session on a desktop, it has no precedent at all, and on non-video types its words are wrong.
- **One-line gap:** an invented "Promise" strip with an instruction sentence sits in the title bar of every project, including types it does not fit.

#### pages/editor/TensionStrip.tsx — the opening-likeness bars (Rhythm tab, "Curves" lane)

- **For:** shows, section by section, how much of each section's wording it shares with the piece's opening.
- **What it shows, in order:** inside the shelf's Rhythm tab, in the timeline's "Curves" lane (Shelf.tsx:204; TimelineLanes.tsx:26, :342), only on the one Format that declares that lane (packages/packs/src/formats.ts:115):
  1. Caption: "How close each part reads to your opening — a rough proxy." (:46).
  2. One bar per section, left to right; beneath each, "NN%" with " · the opening" on the first, then the section's title or "Untitled section" (:64-80).
  3. Method line: "Counted as shared wording between each part’s first N words and the opening’s (the title plus the first section)." (:86-88).
  - Empty: "Write a little of the opening to compare the rest of the piece with it." (:53-55).
  - Each bar's screen-reader name: "<title> — NN% of its wording is shared with the opening" (:70).
- **Claimed precedent:** none; the head comment cites ADR 0015 and ADR 0004 (:7-26). The file is named "Tension" and the surface is about the opening.
- **Established pattern:** no product found that scores each part's likeness to the opening. The nearest form is a writing tool's per-item bar report (ProWritingAid's Sentence Length report, a corpus lead in `research/bottom-panels-across-studios.md`, not fetched). No published source found for the measure itself.
- **The studio has, the pattern does not:** the measure (a similarity percentage per section), the hedge "a rough proxy" in its caption (:46), and a method sentence under it (:86-88). A percentage per section reads as a score, the kind of number the charter's "no fake metrics" rule guards against; the caption concedes it is only a proxy. The research on standing explainers found that no tool prints a standing paragraph under a view (`research/view-headers-and-standing-explainers.md`).
- **The pattern has, the studio lacks:** no pattern to compare against.
- **Severity:** Medium. Rarely seen (one tab, one lane, one Format), but it is wholly invented and presents a derived percentage.
- **One-line gap:** an invented likeness score with a hedging caption, in a lane few writers open.

#### pages/editor/LineageLine.tsx — "Made from …" at the top of a derived document

- **For:** on a document made from another (a newsletter made from the script), says which document it came from, whether that one has been saved since, and offers to open it or compare its saves.
- **What it shows, in order:** a short band at the top of the reading column, above the writing (ProseCanvas.tsx:1049; EditorPage.tsx:5309), named "Where this document came from" (:95):
  1. One line: "Made from “<name>”, as it was saved on <date and time>." or "…, which had no saved version yet." (:84-85), then one of "It has been saved once since." or "It has been saved N times since.", each followed by "Nothing here changes unless you change it." / "It has not been saved since." / "That document is no longer in this studio. These words are yours and are unaffected." (:89-92).
  2. Buttons: "Open it" (:107), "See what changed there" (:126, only when both saves are still kept), and a "How this works" link (:133).
- **Claimed precedent:** no `Precedent:` line. The comment calls it "Google Docs' linked-object pattern minus even the Update button" (:20-22). No source is cited and none was found this pass for Docs' linked-object screen; the claim is unproved.
- **Established pattern:** a link to an upstream source with a status and actions. GitHub's fork page shows it "Above the list of files", a "Sync fork" menu with "Update branch" (S28). Notion's synced block shows its link on the block: a border, "Editing in ↙ # other pages", "ORIGINAL" beside the source (S29). Figma branches say there are updates from main (S31; its words not found).
- **The studio has, the pattern does not:**
  - A counted-saves sentence, "It has been saved N times since." (:91). The sources state the relation or offer an update; none counts saves.
  - Two reassurance lines: "Nothing here changes unless you change it." (:91) and "These words are yours and are unaffected." (:89). No source says either; they explain rather than state, the pattern the owner's plain-writing rule flags.
  - A generic "Open it" (:107); the target is named only in the sentence before it.
- **The pattern has, the studio lacks:** an update action ("Update branch", S28). Leaving it out is deliberate (:18-22, ADR 0038) and belongs in a Differences table, not a gap to fill.
- **Severity:** Medium. Seen only on derived documents, but every word of it is the studio's own.
- **One-line gap:** a source-link band with invented wording and reassurances, where the patterns state the link and its status in a few words.

#### pages/editor/RuntimeTargetPointer.tsx — the "where the runtime target lives" note in the Brief's header

- **For:** tells a writer who looks for "how long should this run" on the Brief that the number is set in the Inspector, and takes them there.
- **What it shows, in order:** one line of small text under the Brief's title and its "How this works" link (brief/BriefView.tsx:115-128): "How long it should run is set with the script, in Properties > Inspector under Document." (:42-43), then a link-styled button "Show the runtime target" (:46, :65-67), which opens the Inspector at that field.
- **Claimed precedent:** none named as such. The comment cites the studio's own role-marker reveal and "Set your own pace" (:20-25) and Help's wording "Set it in Properties ▸ Inspector" (:27-29). Internal only; no pattern.
- **Established pattern:** a help link or supplemental text beside the control it helps with. Win32: "If the most relevant information can be summarized succinctly, put the summary directly in the UI", and a link for specific controls sits "under them" (S6). The corpus's own finding: no surveyed tool prints a standing explanatory line under a view's title (`research/view-headers-and-standing-explainers.md`). No source found for a pointer to a field on another surface.
- **The studio has, the pattern does not:**
  - A standing sentence under the Brief's title about a field that is not on the Brief (:42-43).
  - It shows on every Brief (BriefView.tsx:128), including the Campaign's (packages/packs/src/briefProfiles.ts:284), while the Inspector hides the runtime target on any non-spoken Format (InspectorTab.tsx:2155). On such a project the line points at a field that is not shown, and the button reveals nothing.
  - A menu path written with ">" in prose (:43), where Help writes "▸" (:29).
- **The pattern has, the studio lacks:** the field where the writer looked. The pattern answer is to put the control or its summary on the surface the writer uses (S6); the studio keeps one home (ADR 0013) and adds a signpost instead.
- **Severity:** Low. One line, on one view, seen when the Brief is opened; but on non-video projects it is wrong.
- **One-line gap:** a standing signpost to a field on another surface, shown even on project types where that field does not exist.

#### pages/editor/KeywordField.tsx — the keyword chips and "+ keyword" field

- **For:** puts keywords on a section (the Inspector's Keywords card) or on a selected passage of a source (the source reader), and removes them.
- **What it shows, in order:** (InspectorTab.tsx:268-292 under the card heading "Keywords"; materials/MaterialReader.tsx:527-540 under a source's text)
  1. One chip per keyword: its name (in the Inspector, a button that opens "Sections tagged “<name>”", InspectorTab.tsx:296) and a "×" remove button named "Remove keyword <name> from <subject>" (:108-111).
  2. A ghost chip "+ keyword" (:146), named "Add a keyword to <subject>" (:142). In the source reader it is greyed until words are selected, with the reason "Select words in this source first." (MaterialReader.tsx:538-539).
  3. Pressing it swaps in a small field, placeholder "Keyword…" (:125), with the browser's own suggestion list of keywords already in use (:131-135). Enter or leaving the field adds; Escape cancels (:77-96).
- **Claimed precedent:** not a `Precedent:` line; the comment cites the WAI-ARIA combobox pattern for Enter and Semrush's `InputTags` for when typed text becomes a tag (:13-19). **Holds in part.** Semrush's page does say text becomes a tag on Enter, Tab or blur (S23). But the same page puts the field inside the tag box, always there, with separators and Backspace; the studio copied the key rule and not the layout.
- **Established pattern:** a tag input with removable chips: Semrush InputTags (S23), Material input chips (S24), Carbon dismissible tags as "user-generated labels" (S22).
- **The studio has, the pattern does not:**
  - A separate "+ keyword" button that must be pressed before typing (:138-148). In InputTags the field is always there after the tags (S23).
  - The native `disabled` attribute on that button (:143) inside a `Tooltip` (:138). A natively disabled button takes no pointer events, so the reason "Select words in this source first." cannot show on hover. The toolbar files avoid exactly this with `aria-disabled` (FormatMarkControls.tsx:229-232, citing ADR 0047); this control breaks the studio's own rule.
  - The word "keyword" in lower case on a button, with a leading "+" as text (:146).
- **The pattern has, the studio lacks:** commas or other separators to add several at once, Tab to add, and Backspace in an empty field to edit the last tag (S23).
- **Severity:** Medium. The Inspector card is seen in normal use; the layout and keys differ from the tag-input pattern, and the greyed reason in the source reader is unreadable.
- **One-line gap:** a two-step "+ keyword" button instead of an always-open tag field, and a disabled state whose reason never shows.

#### shared/Tooltip.tsx — the tooltip on every icon and greyed control

- **For:** names an icon button, adds its shortcut, or says why a control is greyed, on hover or keyboard focus.
- **What it shows, in order:** a small bubble near the control, in the overlay colours with a hairline border and shadow, caption-size text (tooltip.css:11-40), fading in (:36-49). Its words come from the caller: a name ("More actions"), a name and a key or value joined by a dash ("Bold — ⌘B", "Highlight — Yellow"; shortcutLabel.ts:64-66), or a greyed reason as a full sentence ("Put the cursor in the writing first."). Opens after 400 ms, closes 150 ms after the pointer leaves, shows at once on keyboard focus and at once for 300 ms after another tooltip closed (:90-95, :225-266). Escape hides it (:199-208); a press, a scroll or a resize hides it (:214-223, :252-255). Nothing on touch (:79-87).
- **Claimed precedent:** the WAI-ARIA APG Tooltip pattern and NN/g's timing, via two research files (:20-28). **Holds in part.** `role="tooltip"`, `aria-describedby`, show on focus, Escape and no controls inside all match the APG (S2). But the APG also says a pointer-opened tooltip "remains open as long as the cursor is over the trigger or the tooltip" (S2), and this one is `pointer-events: none` (tooltip.css:30-34) and closes 150 ms after the pointer leaves the control (:240-248), so it vanishes when the pointer moves onto it. The claimed source says the opposite of what shipped. The APG page is also marked "work in progress" (S2).
- **Established pattern:** the tooltip as defined by the APG (S2), Carbon (S20) and Win32 (S5), bound by WCAG 1.4.13 (S3).
- **The studio has, the pattern does not:**
  - A bubble the pointer cannot rest on (tooltip.css:30-34; :240-248). This fails WCAG 1.4.13 "Hoverable" (S3) and differs from Carbon, where "The tooltip persists if the mouse remains over the active container or the UI trigger" (S20).
  - Status and error text in tooltips: whole sentences with full stops, often replacing the control's name (e.g. FormatMarkControls.tsx:222). Win32: tooltips are labels, "sentence fragments without ending punctuation", and status belongs in another element (S5); Carbon asks one or two words for an icon button (S20). The studio's greyed-with-reason rule (ADR 0047) is the reason; it needs a Differences entry.
  - Key and value joined by " — " (shortcutLabel.ts:64-66) instead of in parentheses (S5).
- **The pattern has, the studio lacks:** a Win32 5-second removal (S5), which WCAG's "Persistent" rule argues against; not a gap.
- **Severity:** Medium. Every writer sees it on every icon; the look is close, but the hoverable failure is an accessibility defect and the long greyed sentences depart from every source.
- **One-line gap:** a tooltip that disappears when the pointer moves onto it, carrying long greyed-state sentences where the patterns carry a short label.

#### shared/WriteBackHint.tsx — "does editing this change my script?" note

- **For:** a small grey note beside a field saying whether editing it changes the source.
- **What it shows, in order:** one short line of meta text (:38-40). Default sentences: "Writes back to the script.", "Nothing here changes unless you change it.", "A one-time copy; it does not update when the source changes." (:23-27). Used once, at the head of the translation grid, with its own words: "Local to <language> — a translation and a keep-as-is mark here never change your script." (deliverables/DeliverablesView.tsx:1132-1135).
- **Claimed precedent:** "this studio's own `LineageLine`", which the comment calls "the only checked source … internal or external" (:7-12). **Does not hold** under ADR 0237: the precedent is the studio's own surface, and the cited research itself found "no clean OUTSIDE precedent" (`research/derived-value-disclosure-and-command-effects.md` §2).
- **Established pattern:** none found for a note that says a field is local. The nearest is the opposite case, shown only when an edit DOES travel: Notion's synced block, with a border and "Editing in ↙ # other pages" (S29). Everywhere else, a field that changes only itself says nothing.
- **The studio has, the pattern does not:** a standing sentence that an edit stays local (DeliverablesView.tsx:1132-1135), and three default sentences (:23-27) that nothing renders, since the one caller passes its own words.
- **The pattern has, the studio lacks:** where content is shared, Notion marks the shared block itself and names the original ("ORIGINAL", S29); the studio has no equivalent on the script side.
- **Severity:** Low. One line on one grid, rarely seen.
- **One-line gap:** a reassurance note with no outside precedent; the pattern marks shared content, not local content.

#### shared/BasisCard.tsx — "how this is counted" pop-out on a number

- **For:** the writer clicks a counted number (the status bar's runtime target, the Shorts total, the teleprompter's readout) to see how it was counted.
- **What it shows, in order:** the number itself, styled as plain text with no marker (basisCard.css:1-20), named "<label> — how this is counted" (:44), e.g. "Runtime target — how this is counted" (EditorPage.tsx:5997-6004), "Shorts total" (ReelsLens.tsx:120), "Teleprompter readout" (TeleprompterLens.tsx:1000-1008). A click opens a small panel below it (or above, in the status bar) with:
  1. The method: the pace sentence alone, e.g. "at 150 words a minute — your pace." (packages/core/src/document.ts:2991; targets.ts:305). It starts in lower case because every other surface prefixes it with "Counted from your words," (PackagingView.tsx:450; DeliverablesView.tsx:722); here nothing does.
  2. For the runtime target only: "Doesn’t count:" then "Pauses and breaths — 15% of a spoken minute is not counted as words. A rough guide, not a limit; nothing here stops you writing." (:49-53; targets.ts:309-311).
  - A second click on the number closes it (native `<details>`).
- **Claimed precedent:** "the spreadsheet formula bar (Excel/Google Sheets)" (:8-12). **Does not hold for the form.** A formula bar is a standing strip above the grid showing the selected cell's formula; this is a click-open panel under the number. The cited research concedes the formula bar grounds "the MECHANISM", not the screen (`research/derived-value-disclosure-and-command-effects.md` §1), and its sources are two third-party explainers, not the products' pages.
- **Established pattern:** a toggletip, a click-opened bubble of supplemental text (Carbon, S21); for a status-bar count, Word's word count, which opens "the Word Count box" when clicked (S30).
- **The studio has, the pattern does not:**
  - A trigger with no sign it opens anything (basisCard.css:11-20 removes the marker; the number "look[s] exactly like the plain readout it replaces"). Word's status-bar count is at least a known place; nothing here says the number is pressable.
  - A lower-case fragment as the panel's whole first line (see 1 above).
  - "A rough guide, not a limit; nothing here stops you writing." (targets.ts:310): a reassurance, not a count.
- **The pattern has, the studio lacks:** Escape and a click outside to close (Carbon: "dismissed by clicking again on the trigger or anywhere outside"; "Users can dismiss a toggletip by pressing Escape", S21). A native `<details>` does neither, so the panel stays open until the number is pressed again.
- **Severity:** Medium. The status bar's runtime target is seen in a normal session on a video project; the panel is close to a toggletip but will not close the usual ways and opens with a broken sentence.
- **One-line gap:** a toggletip that looks like plain text, will not close on Escape or an outside click, and opens on a lower-case fragment.

#### shared/BackControl.tsx — the "← Library" back control

- **For:** go up one level: from a project to the Library, from a project view to the open document, from a deliverable to Deliverables, from Trash to the Library.
- **What it shows, in order:** at the left end of the project bar (ProjectBar.tsx:194-196) and of the Trash page's header (library/TrashPage.tsx:112-118): a text arrow "←" (hidden from screen readers) and the destination's name: "Library", "Deliverables", or the document's title such as "Script" (EditorPage.tsx:4371-4390). Its tooltip and accessible name are the same sentence: "Back to the Library", "Back to Deliverables", "Back to “<title>”" (:43-49; EditorPage.tsx:4373-4389).
- **Claimed precedent:** no `Precedent:` line; the comment cites Material's and Apple's mirroring rule for RTL (:15-21). The placement rests on `research/sub-surfaces-and-the-way-back.md` (Apple, Microsoft, Material, YouTube Studio), which cites real pattern pages. **Holds** for placement.
- **Established pattern:** a back control at the top-left, or in a custom title bar (Microsoft, S25); at "the far leading edge", using the standard symbol, with no text label that says "Back" (Apple, S9).
- **The studio has, the pattern does not:**
  - A typed "←" character (:46) instead of the platform's back symbol (S9, S25). Small, but visible.
  - The destination's name as the visible label. Apple's current guidance is the symbol alone (S9); the older iOS form with the previous title is what the comment follows (ProjectBar.tsx:54-57). Close enough.
  - A longer tooltip, "Back to the Library", where Microsoft's sample tooltip is "Back" (S25).
  - On Trash, the visible label "Library" with the accessible name "Back to your projects" (TrashPage.tsx:114-117). The visible word is not in the name (WCAG 2.5.3, Label in Name), and the Library is no longer called "your projects" anywhere on screen (LibraryPage.tsx:432-435).
- **The pattern has, the studio lacks:** nothing of note.
- **Severity:** Low. Seen often but close to the pattern; the Trash label mismatch is a small, fixable defect.
- **One-line gap:** a close copy of the top-left back control, with a typed arrow and one mismatched name on Trash.

#### shared/helpLink.tsx — the "How this works" link

- **For:** opens the Help page about the view the writer is on.
- **What it shows, in order:** a link-styled button, "How this works" by default (:57-64), placed in the header or a note of about a dozen views: the Brief (brief/BriefView.tsx:123), Packaging as "Where these numbers come from" and "Where this comes from" (packaging/PackagingView.tsx:251, :600), Deliverables and its pages (deliverables/DeliverablesView.tsx:295, :653; ScreenNotesView.tsx:141), Names and terms (terms/TermsView.tsx:149), Keywords (keywords/KeywordBoardView.tsx:149), Hand off (publish/PublishView.tsx:752), and the lineage line (LineageLine.tsx:133). It opens the in-app Help at that topic.
- **Claimed precedent:** "VS Code's deep-linked walkthrough idea, without the walkthrough" (:13-14). No source is cited in the file; the corpus's own note says VS Code walkthroughs can open a specific page (`research/view-headers-and-standing-explainers.md`), but a walkthrough is not an inline help link. **Does not hold** as a screen precedent.
- **Established pattern:** a contextual help link to one topic. Win32: link to the specific topic, phrase the link as the question it answers ("How do I add exceptions?"), put it under the controls it serves or at the window's bottom left, and avoid generic links (S6). Polaris: "Learn more about {X}", at the bottom, so people "shouldn't need to guess where they'll end up" (S26).
- **The studio has, the pattern does not:**
  - Generic link text, "How this works" (:57), the same on most views. Both sources ask the link to name its topic (S6, S26).
  - Placement in the view's header, next to the title (BriefView.tsx:122-124), not at the foot or under a control (S6, S26).
- **The pattern has, the studio lacks:** the topic's name or question in the link.
- **Severity:** Low. Seen on many views, but it is a small link and the departure is its wording and place.
- **One-line gap:** the right mechanism with generic words; the patterns name the topic in the link.

---

### Across the group: three classes, not thirteen instances

1. **Video-type chrome on every type.** The "Promise" strip (PromiseStrip.tsx:46-85), the runtime-target signpost on every Brief (BriefView.tsx:128), the three screen acts and the pronunciation button on the toolbar (commands.ts:1606-1685), and the greyed "E" (FormatMarkControls.tsx:78) all show on project types they do not serve. Where they grey, several give a reason that is false for that type (commands.ts:1614). Feature availability per type (ADR 0222 §7) does not reach this chrome.
2. **Greyed-state sentences inside tooltips.** The toolbar, the marks, the tooltip component and the keyword field carry full sentences with full stops where every source puts a short label (S5, S20), and in the keyword field the sentence cannot even show (KeywordField.tsx:138-143). ADR 0047's rule is the reason; no pattern record's Differences table records it yet.
3. **Explainers and reassurances where patterns state a fact.** "a rough proxy" (TensionStrip.tsx:46), "Nothing here changes unless you change it." (LineageLine.tsx:91), "These words are yours and are unaffected." (:89), "A rough guide, not a limit; nothing here stops you writing." (targets.ts:310), "Local to … never change your script." (DeliverablesView.tsx:1132-1135), and the Brief's signpost sentence (RuntimeTargetPointer.tsx:43). None of the fetched sources prints lines like these.

### Summary

| Surface | Pattern | Severity | Gap |
|---|---|---|---|
| pages/editor/canvas/FormattingToolbar.tsx | Docs' toolbar + Win32 supplemental toolbar + Fluent/PatternFly overflow | High | Docs' shape at the front, five invented marking icons, a link button that is not a hyperlink, false greyed reasons on other types |
| pages/editor/canvas/FormatMarkControls.tsx | Word's Font group, split-button colour pickers | Medium | No "No Color", an "E" no editor has, tooltip wording |
| pages/editor/canvas/ProseCanvas.tsx | Word processor page; Notion "+" for blocks; NN/g empty state | Medium | Standing "Add section" button; an empty document cannot be typed into |
| pages/editor/PromiseStrip.tsx | none; nearest is a plain title bar | High | Invented "Promise" strip with an instruction sentence in every project's title bar |
| pages/editor/TensionStrip.tsx | none; nearest is a per-item bar report | Medium | Invented likeness score with a hedging caption |
| pages/editor/LineageLine.tsx | GitHub fork sync bar; Notion synced-block label | Medium | Invented wording and reassurances around a source link |
| pages/editor/RuntimeTargetPointer.tsx | Win32 help/supplemental text | Low | Standing signpost, shown even where the field does not exist |
| pages/editor/KeywordField.tsx | Tag input (Semrush InputTags, Material input chips, Carbon tags) | Medium | Two-step "+ keyword"; greyed reason never shows |
| shared/Tooltip.tsx | APG / Carbon / Win32 tooltip, WCAG 1.4.13 | Medium | Not hoverable; long greyed sentences |
| shared/WriteBackHint.tsx | none; nearest is Notion's synced-block label | Low | Self-cited reassurance note |
| shared/BasisCard.tsx | Carbon toggletip; Word's status-bar word count | Medium | No affordance, no Escape or outside-click close, lower-case fragment |
| shared/BackControl.tsx | Microsoft / Apple back control | Low | Close; typed arrow; Trash name mismatch |
| shared/helpLink.tsx | Win32 help links; Polaris FooterHelp | Low | Generic "How this works" in the header |

---

## Part 7 — the panels that read the writing back

_Read-only audit under ADR 0237, 2026-09-25. Paths are under `apps/studio/src`. Each source is marked "fetched" (the page was read) or "search summary only"._

_Limits of this pass: the session's shared web-search budget ran out after two searches, so most sources below were reached by fetching a known address. Adobe's help pages returned 403 and Dovetail's documentation no longer holds its tags pages, so Premiere's Markers panel and Dovetail's board are corpus leads only. `ClipsTab.tsx` is not mounted anywhere (see its section)._

#### pages/editor/FindingsPanel.tsx — Findings (the shelf's first tab)

- **For:** the writer presses Run, reads a list of what the writing checks flagged, filters it by kind, jumps to each place, and accepts, ignores or keeps the flagged word.
- **What it shows, in order:** (reached as the shelf tab "Findings", `shelfTabs.ts:17`, View ▸ Show shelf, ⌘J)
  1. A count and a button: "Not run yet" / "Nothing flagged" / "[N] to look at" (`FindingsPanel.tsx:561-566`); "Run" / "Run again" (568-570).
  2. A query row whenever a document is open: "Role" select ("Any role" + the format's roles) and "Condition" select ("Any condition", "No linked Material", "No translation") (452-483); its results "No sections match." (486) or rows stamped with the role or "Section" (491-495).
  3. Filter chips with counts: "All", then in this order "Comments", "Screen notes", "Shot list", "Source links", "Promises", "Filler", "Echoes", "Clichés", "Filter words", "Numbers", "Weak openings", "Coverage", "Bidi", "Arabic", "Constraints", "Must say", "Must not say", "Superlatives", "Lanes", "Payoff", "Proof", "Both languages", "Ignored" (225-298, 281, 577-597). A chip shows only when it has rows.
  4. Standing notes: "Clichés, Filter words and Superlatives read English word lists, so they find nothing in Arabic. Every other check reads both." (277, 606-610); "The other documents in this project are read as they were last saved." (619).
  5. Empty states: "Run the writing checks to see what to look at." (624); "Nothing flagged. Clean pass." (626).
  6. Rows, each a button to the place: a kind stamp, a message, the quoted words, the section title (697-716). Comments first ("Open comment" / "Detached comment", 631-640), then "[source and manuscript] endpoint detached" + "Link recorded; source not checked" (641-656), "Quote card detached" / "On-screen text detached" + "These words are no longer in the script" (657-666), "Shot-list row detached" (667-676), "Open promise — nothing is marked as its payoff yet." (686), then the check rows. A check message already names the section, e.g. `The filler word "X" appears in "Section".` (`packages/core/src/checks.ts:1181`), and the next cell repeats the section title (713-715).
  7. Beside each check row: the fix, reading the replacement word itself or "Remove" (`shared/commandFacts.ts:382-384`); "Ignore" (168), "Ignore all" (178), "Add to Names and terms" (`commandFacts.ts:343`).
  8. Under the "Ignored" chip only: "Ignored here" / "Ignored everywhere in this document" (190) and "Restore" (765).
- **Claimed precedent:** `research/bottom-panels-across-studios.md` (VS Code, JetBrains and Visual Studio's Problems list), plus `fix-from-a-findings-list.md`, `dismissed-findings-after-the-dismissal.md`, `writers-own-words-dictionaries-and-glossaries.md` §1 and `empty-states-and-honest-absence.md`. It does not hold under ADR 0237. The bottom-panels entry is a survey of where panels sit. It says the Problems list jumps and filters, but it records no row layout and no words, and it finds that prose tools put checks on the right, not at the bottom (its lines 93-94). The fix and dismissal entries rebuilt Word, Docs and Grammarly from search-result text ("[search-aggregated]": the proxy blocked support.microsoft.com and support.google.com). One of the file's claims is wrong: it calls VS Code's Problems panel "on record as showing nothing at all about which rows have a Quick Fix" (719-724). VS Code's own row code draws a Quick Fix action on any row that has code actions (`markersTreeViewer.ts`, below).
- **Established pattern:** a proofing pane for writing checks (Word's Editor pane, Grammarly's sidebar), with VS Code's Problems panel as the list-and-jump form.
  - Microsoft Support, "Use a screen reader to check spelling and grammar in Word": https://support.microsoft.com/en-us/office/use-a-screen-reader-to-check-spelling-and-grammar-in-word-42655b8c-b0d0-4b58-bed0-6690e1cc89db. The pane reads "Editor" and a score, then "Corrections" (Spelling, Grammar) and "Refinements" (e.g. Conciseness), each with its count. A card gives the issue, "Suggestions", "Ignore once", "Ignore all", "Stop checking for this", "Change all". Focus moves to the next issue, and at the end: "You have finished reviewing editor's suggestions". Fetched 2026-09-25.
  - Microsoft Support, "Check grammar, spelling, and more in Word": https://support.microsoft.com/en-us/office/check-grammar-spelling-and-more-in-word-0f43bf32-ccde-40c5-b16a-c6a282c0d251. Home ▸ Editor (F7); "Choose a suggestion to incorporate it into your document"; "Ignore once"; "Stop checking for this"; "Use the arrows near the top of the pane to step through each of that type of issue." Fetched 2026-09-25.
  - VS Code's own strings and row code: https://raw.githubusercontent.com/microsoft/vscode/main/src/vs/workbench/contrib/markers/browser/messages.ts and https://raw.githubusercontent.com/microsoft/vscode/main/src/vs/workbench/contrib/markers/browser/markersTreeViewer.ts. The title is "Problems". The filter box reads "Filter (e.g. text, **/*.ts, !**/node_modules/**, @source:ts)". The filter menu holds "Show Errors", "Show Warnings", "Show Infos", "Show Active File Only". Problems are grouped under the file, with a count badge. A row shows the severity icon, the message, the source and code, and "[Ln {0}, Col {1}]", plus a Quick Fix action. Empty states: "No problems have been detected in the workspace." and "No results found with provided filter criteria." Fetched 2026-09-25. Grammarly Editor user guide: https://support.grammarly.com/hc/en-us/articles/360003474732-Grammarly-Editor-user-guide. Suggestions sit "on the right side of the screen", with "Accept", "Dismiss", "Learn more" and "Add to dictionary". Fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - Records that are not check results in the same list: comments, detached source links, detached screen notes, detached shot-list rows and open promises (631-696, chips at 281). Word's Editor pane holds only proofing issues (the fetched page names "Corrections" and "Refinements"), and VS Code's Problems holds only diagnostics. Neither lists comments or the writer's own marks.
  - A Role × Condition query form inside the findings list (452-500), with "No linked Material" and "No translation". No source puts a form like this in a checks pane. VS Code's pane has one text filter.
  - A manual "Run" / "Run again" (568-570) and the "Not run yet" state. Word's Editor runs when opened, and VS Code and Grammarly check as you type.
  - Invented words: "[N] to look at" (566), "Nothing flagged. Clean pass." (626), "endpoint detached" (650), "Link recorded; source not checked" (652), "Bidi" as a chip a writer is shown (233).
  - The section named twice in one row: once inside the message (`checks.ts:1181`, 1395, 1419) and again in the where cell (713-715).
  - The fix button's label is the bare replacement word, or "Remove" (`commandFacts.ts:382-384`). Word lists the options under "Suggestions", Grammarly says "Accept", and Google Docs' own help says "To use a suggestion, click **Change**. To ignore a suggestion, click **Ignore**." (https://support.google.com/docs/answer/57859, fetched 2026-09-25). So the file's claim of "an **Accept** button on the card (Docs…)" (49-52) is wrong for Docs. The accessible name says "Accept “…”", but the visible label does not.
  - "Add to Names and terms" where every source says "Add to dictionary" (a vocabulary Difference, never recorded).
  - An "Ignored" chip with "Restore" rows (742-771). None of the sources above has one. The corpus leans on GitHub's closed alerts, which belong to a different product family.
- **The pattern has, the studio lacks:** a text filter (VS Code); problems grouped under their place with a count and collapse (VS Code's file rows; here that would be the section); step-through arrows or a next-issue key (Word's arrows, VS Code F8); "Learn more" / "See more" on why something was flagged (Grammarly, Word); a count on the tab itself (VS Code's badge); an end-of-review line (Word).
- **Severity:** High. Findings is one of the shelf's two tabs, on the main path of every review pass. Its content, its query row and its words all differ from the pane a writer knows from Word or Grammarly.
- **One-line gap:** Findings mixes comments, promises and broken links in with the check results and adds a query form and a Run button, where Word, Grammarly and VS Code each show one list of problems grouped by place, filtered by text, stepped through one at a time.

#### pages/editor/RhythmTab.tsx — Rhythm (the sentence-length bars on the shelf)

- **For:** the writer glances at how long each sentence is, section by section, to see whether the lengths vary.
- **What it shows, in order:** (the shelf tab "Rhythm", `shelfTabs.ts:18`. This file is the top row. Below it sit the lanes of `TimelineLanes.tsx`, whose "Curves" lane holds `TensionStrip.tsx`: `Shelf.tsx:197-217`)
  1. Empty: "Write a few sentences to see the rhythm strip." (`RhythmTab.tsx:80`).
  2. One block per section, left to right. Each block has a strip of bars, one per sentence, with height set by the word count (95-111). A bar's hover title reads "[N] words" (107). The bars cannot be focused or pressed (`aria-hidden`, 108).
  3. Under the strip, the section title as a heading (113-115), then "[N] sentences · avg [X] · [a]–[b] words" (118). A section with no sentences reads "No sentences yet." (93).
- **Claimed precedent:** `research/sentence-rhythm-visualization.md` (ProWritingAid's Sentence Length Report). It half holds. That entry's first pass found no precedent. Its second pass cites ProWritingAid's pages and two reviews, but it says the colour and the placement are unconfirmed and that the report is opened on demand, not docked. ProWritingAid's own help article describes the idea, not the screen (fetched below). No pattern record exists.
- **Established pattern:** ProWritingAid's Sentence Length Report, a report over the whole document with one graph and its numbers.
  - ProWritingAid, "How to use... The Sentence Length Report": https://prowritingaid.com/art/346/How-to-use...-The-Sentence-Length-Report.aspx. It shows "a graph depicting a visual representation of the length of your sentences", with a "Sentence Variety" score, an "Average Sentence Length" set against "between 11 and 18 words", and "each sentence length throughout your document". Fetched 2026-09-25. The page does not say whether a bar can be clicked. The corpus says so from a third-party review ("clicking on one reveals the corresponding sentence"), which is search summary only.
  - ProWritingAid Help Center, "How to use the Sentence Length Report": https://help.prowritingaid.com/article/49-how-to-use-the-sentence-length-report. It says the report "creates a visual representation of your sentence lengths so you can pick out areas where you should add more variety", and it does not describe the screen. Fetched 2026-09-25.
  - No design-system page for a strip like this was found. The nearest general pattern is a sparkline or small bar chart. Web search was spent before one could be checked, so no source found.
- **The studio has, the pattern does not:**
  - One strip per section, each with its own heading and stats row (87-121). ProWritingAid draws one graph for the document.
  - A standing strip, always drawn on a docked panel. ProWritingAid's report is pulled from its Reports list, and the corpus's own bottom-panels entry found no precedent anywhere for this strip at the bottom.
  - The words "rhythm strip" (80) and "avg" (118). Neither is the trade's word. ProWritingAid says "Sentence Length" and "Average Sentence Length".
- **The pattern has, the studio lacks:** pressing a bar to go to that sentence (per the corpus); a whole-document view of all sentences at once; the report's own name for itself, "Sentence length"; a way to find the long sentences in the text itself (Hemingway highlights them in the prose, per the corpus entry, search summary only). The variety score and the 11 to 18 word band are left out on purpose, by ADR 0004. That is a Difference to record, not a gap.
- **Severity:** Medium. It is the second shelf tab and easy to open. The bars read like the report's graph, but the bars cannot be pressed, the view is split per section and the words are the studio's own.
- **One-line gap:** Rhythm draws a ProWritingAid-style sentence-length graph split by section, with bars that cannot be pressed and its own words, where the report shows one graph for the document, named "Sentence length", with each bar leading to its sentence (that last point per the corpus only).

#### pages/editor/CoverageView.tsx — Coverage (which sections rest on a source)

- **For:** the writer sees, for every section, which research sources it is linked to and which sections have none, then presses one to go there.
- **What it shows, in order:** (View ▸ "Coverage", `app/commands.ts:2050-2061`. It replaces the page as a lens and is mounted at `canvas/ProseCanvas.tsx:1081`.)
  1. "[linked] of [N] sections linked to a source" (`CoverageView.tsx:64-65`).
  2. A standing caption: "Which parts rest on a source, and which don’t — presence, not a verdict." (69).
  3. With no materials at all: "No sources yet. Keep research in Materials, then paste from one — the link makes itself." (73-74).
  4. One row per section, each a button: the role marker when it differs from the title (83-84, 99), the title (100-102), then the linked sources' titles joined by " · " (106), or "No source linked" in muted ink (109). The accessible name is "Open [title] — linked to …" or "Open [title] — no source linked" (91-95).
  5. With no sections: "Nothing to cover yet — this page has no sections." (55).
- **Claimed precedent:** `research/research-materials-and-reference-readers.md`, "its per-material used/unused finding, extended here to per-section coverage". It does not hold. That entry is about a status on each source in the Materials pane (Zotero's derived citation status, Final Cut's Used/Unused filter). It shows no screen that lists sections with their sources. "Extended here" says in so many words that this layout is the studio's own.
- **Established pattern:** no published pattern shows a whole-piece list of sections, each with the sources it rests on. The nearest is an outline with a column for one fact about each part, which is Scrivener's Outliner.
  - Literature & Latte, "Plan your project with Scrivener's Outliner": https://www.literatureandlatte.com/blog/plan-your-project-with-scriveners-outliner. "View > Outline" (⌘3). It shows document names and synopses, and more than 20 columns can be added ("labels, status, keywords, word count"). Items can be moved and change level. Fetched 2026-09-25.
  - The "[N] of [M] covered" summary is the shape of a code-coverage report (Istanbul), which `research/coverage-and-exposure-views.md` §5 cites as https://istanbul.js.org/. Not fetched in this pass, so it is corpus lead only.
- **The studio has, the pattern does not:**
  - A whole view that replaces the page to show one fact per section (60-114). In Scrivener that fact would be one column of the Outliner.
  - A standing explainer, "— presence, not a verdict." (69). The corpus entry `view-headers-and-standing-explainers.md` records the owner rejecting standing blurbs as noise.
  - Two words for one thing: "source" (65, 109) and "Materials" (73). The caption's "the link makes itself" (74) is also invented.
  - The same fact in three places. Findings' Condition select lists "No linked Material" sections (`FindingsPanel.tsx:416`). The Materials pane has its own "Show sources: All · Used · Unused" filter (per the research entry, `MaterialReader.tsx`). And this lens shows it too.
- **The pattern has, the studio lacks:** the fact as one column beside the others (title, synopsis, status, word count) in one outline; a way to sort or filter to the sections with no source; any way to link a source from the row.
- **Severity:** Medium. It is a View-menu lens that a writer reaches now and then, not on every pass. But its layout and words have no published source, and the same fact lives in two other places.
- **One-line gap:** Coverage is a whole page built for one fact per section, with its own words, where the known pattern would show that fact as one column of an outline beside the others.

#### pages/editor/SkimView.tsx — Skim (the outline of the piece)

- **For:** the writer sees every section at once, its title, its first line and its length, and presses one to go back to it on the page.
- **What it shows, in order:** (View ▸ "Skim", ⌘⇧K, `app/commands.ts:2018-2025`. It replaces the page as a lens, `canvas/ProseCanvas.tsx:1079`.)
  1. With no sections: "Nothing to skim yet — this page has no sections." (`SkimView.tsx:74`).
  2. One row per section, each a button named "Open [title]" (88). Each row shows the role marker (94-96), the title, or "Untitled section" (82, 97-99), then the opening line, which is the first sentence or the first 14 words with "…" (32-40, 103-105), then "[N] words" (110-112). An empty section reads "empty" (107).
- **Claimed precedent:** `research/outline-and-overview-views.md` (Scrivener's Outliner and Corkboard, Google Docs' outline). It does not hold. The entry cites no page address, only "Literature & Latte's own Scrivener manual". And it calls Scrivener's views "DERIVED, read-oriented views", but Scrivener's own blog says Outline mode is where you "move outline items around, and change their levels" (fetched below). Google Docs' outline is a side panel next to the text, not a view in place of it.
- **Established pattern:** the document outline. Google Docs' outline for the list beside the text, and Scrivener's Outliner for the table of parts with a synopsis and counts.
  - Google Docs Editors Help, "Use document outlines in Google Docs": https://support.google.com/docs/answer/6367684. "View > Show outline. The outline opens on the left." It "lists headings from your text". "Click the heading you want to go to in the document." A heading can be taken out with "Remove from outline" and put back with "Add to document outline"; "Close document outline" hides the panel. Fetched 2026-09-25.
  - Literature & Latte, "Plan your project with Scrivener's Outliner": https://www.literatureandlatte.com/blog/plan-your-project-with-scriveners-outliner. "View > Outline" (⌘3), with document names and synopses and columns for "labels, status, keywords, word count". The synopsis is typed by the writer, and items can be moved and change level. Fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - The name "Skim" (`commands.ts:2019`). Both products call it an outline: "Outline" in Scrivener, "Show outline" and "Outline" in Docs.
  - An opening line cut from the body (32-40). Scrivener shows a synopsis the writer writes, and Docs shows headings only.
  - A view that replaces the page (`ProseCanvas.tsx:1079`), where Docs opens its outline on the left beside the text.
  - The lower-case "empty" (107) as a row's state.
- **The pattern has, the studio lacks:** moving parts by drag and changing their level (Scrivener); editing a title or synopsis in place (Scrivener); choosing columns such as status, keywords and target (Scrivener); an outline that stays open while the writer writes (Docs); a close button named "Close document outline" (Docs). The project tree's "Sections" branch already lists the open document's sections with drag to reorder (`projectTreeModel.ts:625-660`), which is the Docs-outline half. So Skim repeats the tree and lacks the Outliner's power.
- **Severity:** Medium. It is on the View menu with a shortcut, and a writer checking the shape of a long piece will reach it. It differs in its name, in taking over the page and in being read-only.
- **One-line gap:** Skim is a read-only list that takes over the page under a name of its own, where Scrivener's Outliner lets the writer reorder and edit the parts, and Google Docs keeps its outline open beside the text.

#### pages/editor/ClipsTab.tsx — Clips (the list of marked Shorts), not shown anywhere

- **For:** listing every section marked as a Short, with its first line and length, one press from the page.
- **What it shows, in order:** nothing. No file imports `ClipsTab`. Its mount, `{activeTab === 'clips' && <ClipsTab …/>}`, was removed on 2026-08-16 in commit `fcf55648` ("a project is a workspace you open, with a project tree"), and only `precedents.test.ts:169, 360` and a comment in `projectTreeModel.ts:366` still name it. If it were mounted, it would show "Nothing marked as a Short yet — mark a moment from the Inspector." (`ClipsTab.tsx:73-75`), "[N] Shorts marked" (82), then rows with the title, the opening line or "empty", "[N] words" and a duration (85-108). Its job is now done by the project tree's "Shorts to cut" branch (`projectTreeModel.ts:331, 694-716`): a count, one row per marked section by title, and the same empty line (373).
- **Claimed precedent:** `research/marker-panels-and-selects-reels.md` Part A (Final Cut's Keyword Collections, Premiere's Markers panel). The entry cites Apple's and Adobe's help pages by address and quotes Apple. It confirms a list of marked material, one press to its source, which is what the feature does, not a row layout. It is not a pattern record.
- **Established pattern:** a list of marks in time order, with a search, which is Final Cut's Timeline Index, Tags pane.
  - Apple, Final Cut Pro User Guide, "View your project in the timeline index": https://support.apple.com/en-mide/guide/final-cut-pro/ver4e30596/mac. Open it with the "Index" button or Shift-Command-2. The Tags pane is "a list of all the tags on clips in the timeline, ordered chronologically": keywords, standard markers, chapter markers and to-do items. The search field searches marker names and more. Selecting an item moves the playhead "to the beginning of the item". Fetched 2026-09-25.
  - Apple, "Add keywords to clips in Final Cut Pro for Mac": https://support.apple.com/guide/final-cut-pro/add-keywords-ver68416335/mac. A Keyword Collection "appears in the Libraries sidebar", and selecting it shows "the clips with that keyword" in the browser. Fetched 2026-09-25.
  - Adobe's Markers panel page (https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/find-move-and-delete-markers.html) returned 403, so it was not fetched.
- **The studio has, the pattern does not:** a whole component kept in the tree and in the guard's frozen list with no screen behind it.
- **The pattern has, the studio lacks:** (for the tree branch that replaced it) a search over the marks, each mark's time position, and marks of other kinds (keywords, to-do items) in the same time-ordered list.
- **Severity:** Low. No writer sees it.
- **One-line gap:** Clips has not been shown anywhere since 2026-08-16, and its job is done by the project tree's "Shorts to cut" branch, so the file should be deleted or recorded as gone rather than audited as a surface.

#### pages/editor/ReelsLens.tsx — Shorts (the marked moments read end to end)

- **For:** the writer reads only the sections marked as Shorts, one after another, with each one's length and where it falls in the video, and can turn one into its own document.
- **What it shows, in order:** (View ▸ "Shorts", `app/commands.ts:2028-2047`, greyed with "This format does not use Shorts." on other formats. It replaces the page, `canvas/ProseCanvas.tsx:1080`.)
  1. Empty: "Nothing marked as a Short yet. Mark a moment from the Inspector, and it will read through here." (`ReelsLens.tsx:86-89`).
  2. A head row: "[N] Shorts marked" (118), and a basis card labelled "Shorts total" holding the words-and-seconds readout (120-122).
  3. For each marked section: the role marker (142-144), the title as a heading (145-147), its length as m:ss (150-154), its estimated position "~mm:ss" with the hover "Estimated position — about [t] into the video. It adds up the estimated lengths of the sections before it, so the further down the script, the rougher." (156-162), an "Open" button (163-170), and "Make this a Short document" (`packages/packs/src/deliverableSpecs.ts:694`), which turns to "Already a document", greyed, with the tooltip "This short already has its own document in this project." (174-192). Then the section's full text with its formatting (194-199), or "Nothing written here yet." (201).
- **Claimed precedent:** `research/marker-panels-and-selects-reels.md` Part B (the stringout or selects reel). The entry quotes Frame.io's workflow guide and EditMentor by address, so the idea holds: only the marked material, in order, end to end. But those sources describe a sequence an editor plays in a timeline, not a screen of text. They give no layout or words for the header, the per-clip row or the buttons. It is not a pattern record.
- **Established pattern:** several chosen parts shown as one continuous text, which is Scrivener's Scrivenings; in video, the stringout.
  - Literature & Latte, "View and edit multiple documents with Scrivenings": https://www.literatureandlatte.com/blog/view-and-edit-multiple-documents-with-scrivenings. It lets you "view different sections of your project sequentially", "sequential or disparate parts", edited "as you would in a standard word processor". Titles are optional ("View > Text Editing > Show Titles in Scrivenings"), and dashed lines divide the documents. Open it with the Scrivenings button or Command-1. Fetched 2026-09-25.
  - Frame.io, "Video Post-Production Workflow Guide: Stringouts": https://workflow.frame.io/guide/stringouts. Quoted in the corpus entry. Not fetched in this pass, so corpus lead only.
- **The studio has, the pattern does not:**
  - Read-only text (194-199). Scrivenings is editable, and the studio's own lens rule is read-only with an "Open" button (163-170) to go back to the page.
  - A per-part row of controls: a length stamp, a "~" position stamp with a long hover sentence, "Open", "Make this a Short document" (145-192). Scrivenings shows a title and a divider only.
  - A header that counts and totals: "[N] Shorts marked" and "Shorts total" (118-121). Neither source shows one on this view.
  - The words "read through here" (88) and "Already a document" (189).
- **The pattern has, the studio lacks:** editing in place (Scrivenings); a way to hide the titles and read it as one text (Scrivenings' "Show Titles" option); in video, playing it through at the pace (a stringout is played, and the studio has a prompter that could, but this lens does not).
- **Severity:** Low. It serves the video type only and sits behind the View menu. The idea matches a real trade object, and the differences are in its row controls and words.
- **One-line gap:** Shorts reads the marked moments end to end, as a stringout would, but as read-only text with a row of stamps and buttons per part, where Scrivenings shows the chosen parts as one editable text with only a title and a divider between them.

#### pages/editor/keywords/KeywordBoardView.tsx — Keywords (every keyword in the project, and where each one is)

- **For:** the writer sees every keyword used across the project's documents and sources, goes to any place that carries one, and renames or merges keywords across every document.
- **What it shows, in order:** (the project tree's "Keywords" node, `projectTreeModel.ts:352`, in all three project types, `packages/packs/src/projectTypes.ts:376, 412, 494`, mounted at `EditorPage.tsx:5427`)
  1. The heading "Keywords" (`KeywordBoardView.tsx:147`) and a "How this works" link (149; `shared/helpLink.tsx`).
  2. While reading: nothing (156). Empty: "Nothing marked yet. Put a keyword on a section from the Inspector’s Keywords card, or on a passage with “+ keyword” under a source’s text, and every one you use turns up here." (158-159).
  3. One group per keyword, in alphabetical order (`packages/core/src/renameKeyword.ts:116`). Each group starts with an always-open text field holding the keyword (180-188) and a "Rename in every document" button, greyed until the text changes (193-201). When the new text is already a keyword: "“[X]” is already a keyword here, so the two become one." (207). Then the count "[N] places in [M] documents" (212; `commandFacts.ts:420`). After a rename, it reports "Changed in [N] documents. Every one but the document you have open is saved, so Undo takes back the open one only." (217; `commandFacts.ts:437-439`).
  4. Under every group, all its places, each a button stamped "Section" or "Passage", reading "[document] · [section]" or "[document] · [source] · “[quote]”" (224-246, 268-274).
- **Claimed precedent:** `research/copywriting-discovery-tools-of-the-trade.md` F25 (Dovetail's tags board), plus the studio's own MaterialReader list and Findings row. It does not hold. F25 was "checked via search". It records what Dovetail's board does ("define groups and color-code related tags, move tags across groups, merge related tags together"), not its screen. The rest of the claim points at the studio's own surfaces, which ADR 0237 does not count. Dovetail's documentation address in F25 (docs.dovetail.com/academy/capture-themes-with-tags) now returns a page with no tag content (fetched 2026-09-25).
- **Established pattern:** a tag-management list: every tag, its count, a link to what carries it, and edit and delete on each.
  - WordPress, "Posts Tags screen": https://wordpress.org/documentation/article/posts-tags-screen/. "Add New Tag", then a "Table of Tags" "displayed alphabetically by Tag Name", with the columns "Name", "Description", "Slug", "Count". "Click on the number in the Count column to be directed to the Posts Screen". Hovering a row shows "Edit", "Quick Edit", "Delete". Quick Edit has "Update Tag" and "Cancel". There is a search box with "Search Tags", and a bulk "Delete" with "Apply". "Deleting a Tag does not delete the posts in that Tag." Fetched 2026-09-25.
  - Obsidian Help, "Tags view": https://obsidian.md/help/plugins/tags. It "lists all tags in your vault and the number of notes for each tag". "Click a tag to search for it using Search". Sort by "Tag name" or "Frequency", with "Show nested tags", "Expand all" and "Collapse all". Fetched 2026-09-25.
  - Apple, Final Cut Pro, "Add keywords to clips": https://support.apple.com/guide/final-cut-pro/add-keywords-ver68416335/mac. Keyword Collections sit in the sidebar, and selecting one shows "the clips with that keyword". Fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - Every keyword's name is a live text field (180-188), not a name with an Edit action followed by "Update" and "Cancel" (WordPress).
  - Merge done by typing an existing name into the rename field, announced by an invented sentence (173, 207). No source found merges this way. Dovetail names merge as its own command.
  - The button "Rename in every document" (200). The pattern's words are "Edit" / "Update Tag".
  - Every place of every keyword listed open at once, down the whole page (224-246). WordPress and Obsidian show a count that opens the list.
  - The Undo sentence after a rename (`commandFacts.ts:439`).
  - The name "board" (file name and ADR 0229) for a page that is a vertical list with no columns and no groups.
- **The pattern has, the studio lacks:** "Delete" on a keyword (every source has it; the file's head refuses it on purpose, 31-34); a search box over the keywords (WordPress); sorting by name or by count (Obsidian); collapsing a keyword's places (Obsidian's expand and collapse); adding a keyword from this page ("Add New Tag"); groups and colour, which are Dovetail's whole board, per F25.
- **Severity:** Medium. It is a project-tree node in every project type, so it is widely seen, and its editing model (an always-open field, merge by typing) and its words depart from every tag list checked.
- **One-line gap:** Keywords lists every keyword as an always-open rename field, with all its places spelled out below, where tag pages list each tag once with its count, a link to its places, and Edit and Delete actions.

#### pages/editor/terms/TermsView.tsx — Names and terms (the project's own dictionary)

- **For:** the writer keeps a list of the names and terms this project spells its own way, so the spelling check stops flagging them and the list goes out with the hand-off. They can also change one word across every document.
- **What it shows, in order:** (the project tree's "Names and terms" node, `projectTreeModel.ts:348`, in all three project types, mounted at `EditorPage.tsx:5407`. A spelling finding's "Add to Names and terms" adds to it too.)
  1. The heading "Names and terms" (`TermsView.tsx:147`) and a "How this works" link (149).
  2. A button, "Add a word" (154-160), which adds an empty row.
  3. Empty: "Nothing here yet. Add a name or a term this project spells its own way, and it goes out with the script when you hand it off." (165-166).
  4. One row per entry. The fields save as they are typed: a field "Word or name" (183-201), a field "What it is (optional)" (202-214), a button "Rename in every document", greyed until the word has been changed (222-230), and "Remove" (232-239).
  5. After a rename, under that row: "“[X]” is not in any document." (244), or "Changed in [N] documents. Every one but the document you have open is saved, so Undo takes back the open one only." (249), then one row per document stamped "one place" / "[N] places" with its title, opening that document (254-270).
- **Claimed precedent:** `research/writers-own-words-dictionaries-and-glossaries.md` §1 to §4 (Word's Edit Word List, Google Docs' personal dictionary, ProWritingAid, the copyeditor's style sheet, termbases), and `copywriting-discovery-reviewers-eye-and-adjacent-trades.md` F7 for the rename. The list half partly holds. §1's Word, Docs, Grammarly and ProWritingAid rows are marked "[search-aggregated]" in the entry itself (lines 76-77, 115-116), so they are search summary, not screens. The rename half does not hold, and the file says so itself: "That entry records the CAPABILITY and not the screen: no vendor's control is described in it, so nothing here is transcribed from one." (65-67).
- **Established pattern:** the personal or custom dictionary word list.
  - Google Docs Editors Help, "Check your spelling & grammar in Google Docs": https://support.google.com/docs/answer/57859. "Tools > Spelling and grammar > Personal dictionary". An "Enter a word" field with "Add", then the list with "Delete" beside each word. From the text: right-click and "Add to personal dictionary". Fetched 2026-09-25.
  - Microsoft Support, "Add or edit words in a spell check dictionary": https://support.microsoft.com/en-us/office/add-or-edit-words-in-a-spell-check-dictionary-56e5c373-29f8-4d11-baf6-87151725c0dc. File ▸ Options ▸ Proofing ▸ "Custom Dictionaries" ▸ "Edit Word List". A "Word(s)" field, "Add", "Delete", "Delete all", and the "Dictionary" list. From a flag: "Add to Dictionary". Fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - "Add a word" adds a blank row to fill in (154-160). Both sources give one entry field and an "Add" button, and the list holds only words already added.
  - Every row is two live text fields (183-214). In both sources the list is a plain list of words with "Delete".
  - A second field, "What it is (optional)" (202-214). No dictionary has one. It comes from the copyeditor's style sheet, which is a document, not a screen.
  - "Rename in every document" on each row, with its result list and Undo sentence (222-275). No dictionary screen has this. It is a project-wide replace attached to a dictionary row, and the file admits no screen stands behind it.
  - "Remove" (238) where both sources say "Delete".
  - The name "Names and terms" (147) where the sources say "Personal dictionary" and "Custom Dictionaries", and "Add a word" where they say "Add". The project-only scope is a studio rule (ADR 0186) and belongs in a Differences table.
- **The pattern has, the studio lacks:** a single "Enter a word" field paired with "Add" (Docs) or "Word(s)" with "Add" (Word); "Delete all" (Word).
- **Severity:** Medium. It is a project-tree node in every project, and Findings sends words to it. The list half is close to the dictionary pattern, but the row shape, the second field and the rename act are all the studio's own.
- **One-line gap:** Names and terms turns a dictionary's plain word list into rows of live fields, with a second "What it is" field and a project-wide rename button, where Word and Google Docs give one "add a word" field and a list of words with "Delete".

#### pages/editor/TimelineLanes.tsx — the lanes under Rhythm (the shelf's "timeline")

- **For:** the writer sees, lane by lane, where the marked things sit in the piece: keywords, promises, held silences, takes, Shorts and footage. They press a card to go to its section.
- **What it shows, in order:** (inside the shelf's "Rhythm" tab, under the sentence bars, `Shelf.tsx:197-217`. The lanes and their order are pack data, `Format.timelineLanes`. The video script declares "Keywords", "Promises", "Held beats", "Curves", "Takes", "Exposure" (`packages/packs/src/formats.ts:115`), and most other formats "Keywords", "Promises", "Takes". The "Sections" and "Shorts" lanes exist in code (`TimelineLanes.tsx:22-42`) but no format declares them.)
  1. Each lane has a title heading from `LANE_LABELS`: "Sections", "Keywords", "Promises", "Curves", "Shorts", "Held beats", "Takes", "Awareness", "Exposure" (22-42, 156).
  2. Each lane is a row of cards packed side by side. A card shows the section title, its opening line or "Nothing written yet.", and a meta line (146-148). Its width runs from 9 to 14 rem with the section's spoken length, capped at 120 seconds (64-73).
  3. Per lane: Keywords cards carry the keyword names (263), or "No keywords yet." (252). Promises show "Setup — [title]" and "Payoff — [title]" cards with the meta "Setup" / "Payoff" / "No payoff marked" / "Payoff section is gone.", or "The setup section is gone." (291-331), or "No promises marked yet." (281). Held beats show "Held in this Section · [n]s" (369), or "No Held Beats added yet." (351). Takes show "[N] takes" (418), or "No takes yet. File a take on a section to keep a version of it." (406). Awareness shows the rung label (467), or "No blocks marked yet. Say who a block is written for in the Inspector." (452). Shorts: "Nothing marked as a Short yet." (523).
  4. Curves holds `TensionStrip.tsx`: "How close each part reads to your opening — a rough proxy." (`TensionStrip.tsx:46`) and one block per section.
  5. Exposure: "Where footage is already marked, across the video’s estimated runtime." (484-485), then one bar with a segment per shot, placed by time, whose hover reads "[shot] — about ~[t] into the video, about [d] of footage" (499), or "No footage marked yet." (480).
- **Claimed precedent:** none. The head comment names no "Precedent:" line (162-166: "The Shelf's deliberately thin Timeline foundation"), and the file is not in either of the guard's lists in `precedents.test.ts`. The Exposure lane's word cites `research/coverage-and-exposure-views.md` (39-40). That entry's own finding is that the standard form is "clips as positioned blocks on a shared clock; gaps are blank track space" (its §1), and only the Exposure lane follows it.
- **Established pattern:** a video editor's timeline: tracks stacked on one shared clock, a time ruler, a playhead, gaps as empty space, zoom.
  - Apple, Final Cut Pro User Guide, "Arrange clips in the timeline": https://support.apple.com/guide/final-cut-pro/arrange-clips-in-the-timeline-verc147f195/mac. The primary storyline, connected clips above and below it, clips arranged horizontally through time, and a "gap clip" to hold vacated space. Fetched 2026-09-25.
  - Apple, "Zoom in to and out of the timeline": https://support.apple.com/guide/final-cut-pro/zoom-in-to-and-out-of-the-timeline-ver4e2edcc/mac. "View > Zoom In" (Command-+), "View > Zoom Out", "View > Zoom to Fit (Shift–Z)", and a Zoom slider under "Clip Appearance". Fetched 2026-09-25.
  - Apple, "View your project in the timeline index": https://support.apple.com/en-mide/guide/final-cut-pro/ver4e30596/mac. The time-ordered list of clips and tags that sits beside the timeline, which the corpus's bottom-panels entry names as the one list idiomatic at the bottom. Fetched 2026-09-25.
- **The studio has, the pattern does not:**
  - Lanes that do not share a clock. Each lane packs only its marked sections side by side (231-240, 254-265), so a card's place across the lane is not its time, and the lanes do not line up with one another. Only Exposure places by time (488-510).
  - A card width squeezed to 9 to 14 rem (64-73). A four-second and a forty-second section differ by well under two times, so width barely reads as length.
  - Lanes that repeat other surfaces: Promises (Findings' "Promises" chip), Keywords (the Keywords page), Takes (the Inspector), Shorts (the Shorts lens and the tree).
  - Invented lane words: "Curves" for one opening-likeness strip, "Exposure", "Held beats" beside "No Held Beats added yet." and "Held in this Section" (two capitalisations of one word, 29, 351, 369).
  - A standing caption on Exposure and on Curves (484-485; `TensionStrip.tsx:46`).
- **The pattern has, the studio lacks:** one time ruler across all lanes; a playhead showing where the caret or the reading is; gaps drawn as empty space, so where nothing is marked is visible; zoom and zoom to fit; lane headers that can be hidden or reordered by the writer (Final Cut's roles lanes).
- **Severity:** Medium. It fills most of the Rhythm tab, so anyone who opens that tab sees it. It is called a timeline but works as rows of card lists, and a writer who knows Final Cut or Premiere would notice that the lanes do not line up in time.
- **One-line gap:** The lanes look like a timeline but are separate rows of cards, each packed from the left with no shared clock, ruler or playhead, where a video editor's timeline stacks every track on one clock with gaps as empty space.

---

## Part 8 — the lenses that show the writing as its destination

_Read-only audit against ADR 0237. Written 2026-09-24 to 2026-09-25. Sources marked fetched (page read) or search summary only._

#### pages/editor/PreviewLens.tsx — the Preview (the script played as a video)

- **For:** the writer presses Preview (rail toggle "Preview", `EditorPage.tsx:4928`) to watch the script play through as a mock video at their speaking pace, with captions, on-screen text, quote cards and camera calls over a drawn frame.
- **What it shows, in order:** the lens replaces the page in the manuscript column (`canvas/ProseCanvas.tsx:1093`), not beside it.
  1. Empty state, when there is no time to play: one paragraph, "Nothing to preview yet. The preview plays the script through as a video mockup — write something and it will read through here, timed at your pace." (`:358`).
  2. The stage, in the Format's aspect ratio (`:387`): by default a dashed placeholder frame with a line drawing of the shot type and its pack label, or "Frame" when there is none (`:202`); with "Script text" on, the script scrolls instead, each section header a button "[header]" that jumps to the page (`:403-406`).
  3. Over the stage: the camera-angle label, lower thirds, quote cards, and captions at the bottom (`:434-469`).
  4. The control bar (`:471-613`): Play/Pause icon (aria "Play" / "Pause", `:477`); a range slider (aria "Seek through the preview", `:492`); the time "~0:00 / ~4:12" (`:502`, `formatFrontTime` adds the `~`); a Captions icon (`:510`); a Settings gear (`:525`) that opens a flat group "Preview settings" (`:531`) with toggle buttons "On-screen text", "Quote cards", "Camera angle" (`:370-372`), "Script text" (`:549`), a divider, then "Frame" select with "Auto (follow script)" (`:556-562`), "Language" select with "Original (the script)" and "Untitled language" (`:574-583`), and "Size" chips "Small / Medium / Theater" (`:151-155`, `:591`); last, a Full screen icon (aria "Full screen" / "Exit full screen", `:608`).
  5. A standing note under the bar: "Every time here is an estimate (~), counted from your words at your pace, plus any held silence." (`:620`).
- **Claimed precedent:** `research/video-player-and-preview-patterns.md`, plus the frame motif from `research/shot-type-depiction-and-prompter-font-size.md` (`:66-80`). It holds for the control bar: the entry quotes MDN's default control list, Plyr's `controls` array and Video.js's code, which are real published player controls. It does not hold for the rest of the screen: the overlay stack, the gear's contents, the size names "Small" and "Medium" (the entry itself says Medium "has no external name match"), the empty state and the standing note are the session's own. It is a research entry, not a pattern record, so under ADR 0237 it does not count.
- **Established pattern:** a web video player's control bar (Plyr / YouTube), inside a script-and-preview editor (Descript).
  - Plyr README, default `controls` `['play-large','play','progress','current-time','mute','volume','captions','settings','pip','airplay','fullscreen']`, settings menu `['captions','quality','speed','loop']`, and its keys (Space/K play, arrows seek, F full screen, C captions): https://github.com/sampotts/plyr (fetched 2026-09-25).
  - YouTube Help, "Change video player size": Theater mode and Miniplayer buttons in the player's corner; the player otherwise adapts to the window: https://support.google.com/youtube/answer/6052392 (fetched 2026-09-25). YouTube Help, "Keyboard shortcuts": Space/K play, J/L 10 seconds, C captions, F full screen, < > speed, Ctrl/Option + arrows for chapters: https://support.google.com/youtube/answer/7631406 (fetched 2026-09-25). YouTube Help, chapters show as segments on the progress bar with the chapter title in the player: https://support.google.com/youtube/answer/12825599 (search summary only, 2026-09-25).
  - Descript Help, "The editor interface": Script editor beside the Scene editor (the preview), Timeline below: https://help.descript.com/hc/en-us/articles/37585546799757-The-editor-interface (fetched 2026-09-25); "Playback and navigation": the playhead "highlights the current word in your script", a speed button up to 3x: https://help.descript.com/hc/en-us/articles/10164534109837-Playback-and-navigation (fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - The preview replaces the page; Descript shows script and preview side by side at once, so the writer can see the words while the frame plays.
  - Size chips "Small / Medium / Theater" inside the gear (`:151-155`, `:591`). YouTube has a Theater button in the bar and a Miniplayer, not a size row in settings; "Small" and "Medium" are nobody's words.
  - Layer toggles "On-screen text", "Quote cards", "Camera angle", "Script text" as pressed buttons in the gear (`:370-372`, `:549`). A player's settings menu holds captions, quality, speed, loop; the per-track "eye" the head comment cites lives in an editor's timeline, not a player menu.
  - "Frame" select with "Auto (follow script)" (`:556-562`): no player has it.
  - The Language row in the gear's top level with "Original (the script)" (`:574-580`). YouTube and Plyr put the language under the captions item of settings ("Subtitles/CC").
  - The standing note under the bar (`:620`) and the long empty-state sentence (`:358`): no player prints either; the `~` in the time already says it.
  - The seek slider's name "Seek through the preview" (`:492`); Plyr and YouTube name it "Seek" / "Progress bar".
- **The pattern has, the studio lacks:**
  - Keyboard control: Space/K play and pause, J/L and arrows to jump, C captions, F full screen. The lens has no key handler; only the focused slider takes arrows.
  - Playback speed in settings (Plyr, YouTube, Descript's 3x). The lens plays at one pace only.
  - Chapters on the seek bar and the chapter's name beside the time (YouTube), though the lens already computes `previewChapters` (`:235`).
  - A large play button over the frame, and a click on the frame to play or pause (Plyr's `play-large`, YouTube).
  - Descript's word highlight in the script as it plays.
- **Severity:** Medium. It is one of the main lenses of the video type and its bar matches the players, but the gear's contents, the size names, the replace-the-page layout and the missing keyboard control are all things a writer who uses YouTube or Descript would notice.
- **One-line gap:** the control bar is a real player's, but its settings, its sizes and its missing shortcuts and chapters are the studio's own, and the preview hides the script where Descript shows both.

#### pages/editor/TeleprompterLens.tsx — the Teleprompter

- **For:** the writer (or presenter) reads the script off the screen as it scrolls at their speaking pace, and sets how the words look while rehearsing.
- **What it shows, in order:** opened by the rail toggle "Teleprompter" (`EditorPage.tsx:4924`, greyed with "This format is not read off a prompter."); it replaces the page (`canvas/ProseCanvas.tsx:1082`).
  1. A head bar (`:750-1019`), which fades out while playing (`teleprompter.css:341`): Play/Pause icon (tooltip and aria "Play" / "Pause", greyed with "Nothing to read yet.", `:764-789`; shows the countdown numeral during 3-2-1); "Restart" icon (`:791`); a type-size stepper "−  48 pt  +" (group "Prompter type size", `:801-823`); section jump "˄ Section 1 of 4 ˅" ("Previous section" / "Next section", `:824-857`); the clock "~0:00 elapsed · ~3:12 left" (`:863`); a Settings gear (`:873`) opening "Teleprompter settings" (`:879`) with pressed-button toggles "Cue line", "Focus current line", "Countdown before play", "Mirror" (`:886-910`), a divider, then chip rows "Speed" 0.75× / 1× / 1.25× / 1.5×, "Line spacing" Standard / Relaxed / Loose, "Column width" Narrow / Standard / Wide, "Reading theme" Dark / Light, "Text alignment" Start / Center, and, only when the script has tashkīl, "Diacritics" Show / Hide (`:916-989`; labels in `teleprompterView.ts:34-158`); then the readout "1,204 words · 150 wpm" inside a basis card ("Teleprompter readout — how this is counted", `:1000-1011`, `shared/BasisCard.tsx:44`); and, for Arabic, a link "Measured Arabic reads slower — set your own pace" (`:1017`).
  2. Empty state: "Nothing to read yet. The prompter shows the script’s own words, one sentence to a line — write something and it will read through here." (`:1027`).
  3. The stage (`:1031-1113`): a cue line at 40% height, the big countdown numeral, then the script one sentence to a line, each section header a button "[header]" that jumps to the page, breath marks as "/" ("Breath mark", `:211`), pronouncers in parentheses after the word.
  - Keys (`:661-707`): Space play/pause, Escape back to top, Home top, Up/Down and +/− speed, [ ] and PageUp/PageDown section jump.
- **Claimed precedent:** `research/teleprompter-apps-and-view-controls.md` and `reference/teleprompter-options-grounding-2026-08-23.md` for the controls, Descript's and SlideModel's in-place prompter for the surface, Teleprompter Pro / VideoMyJob plus Google Docs' font-size box for the stepper (`:85-100`). Partly holds: the corpus lists each control from vendors' help pages and blogs (Speakflow's Elgato guide, Teleprompter Pro's settings guide), so each control exists somewhere; it never records a screen's layout or words, so the bar's order, the gear, the chip rows and the readout are the session's own. A research entry, not a pattern record.
- **Established pattern:** a screen teleprompter's control strip over a full-window scrolling script (Descript's built-in teleprompter; Teleprompter Pro; Elgato Camera Hub's Prompter).
  - Descript Help, "Record with Descript's built-in teleprompter": controls in order "Font size", "Scroll speed" (Variable / Constant), "Restart", "Play", "Import from script", "Flip/Mirror", "Theme" (light/dark), "Settings"; "Focus mode" adds "a soft gradient above and below the center line": https://help.descript.com/hc/en-us/articles/35482375421581-Record-with-Descript-s-built-in-teleprompter (fetched 2026-09-25).
  - Teleprompter Pro, "Settings" guide: groups Font & Size (Font, Size, Line Spacing), Background, Margins, Cue Indicator, Show Clocks, Mirroring (Mirror Vertical, Mirror Horizontal), Scrolling (Tap to Scroll, Hide Controls While Scrolling, Dragging Stops Scrolling, Timed Scrolling, Scroll Mode Continuous/Paging, Countdown Timer); a START button: https://guide.teleprompterpro.com/teleprompter/settings/ (fetched 2026-09-25).
  - Elgato Help, "Elgato Prompter — Text Mode": Appearance settings (font, size, margin, spacing, background, opacity) and Scrolling settings (scroll speed): https://help.elgato.com/hc/en-us/articles/25112273601549-Elgato-Prompter-Text-Mode (search summary only, 2026-09-25; the page returned 403).
- **The studio has, the pattern does not:**
  - The readout "N words · N wpm" on the bar, with a basis card behind it (`:1000-1011`); prompters show clocks, not a word count and a pace.
  - "Measured Arabic reads slower — set your own pace" as a link on the bar (`:1017`): no prompter has it.
  - "Section 1 of 4" with up/down chevrons (`:844`): Teleprompt+ has cue-point jumps, but no source shows this counter.
  - Speed as a narrow multiplier 0.75× to 1.5× in chips, hidden in the gear (`teleprompterView.ts:34-37`); every source puts scroll speed on the main strip, as a wide control (Descript's Scroll speed, Elgato's slider).
  - Mirror and Theme inside the gear as pressed buttons and chips; Descript puts both on the strip.
  - "Column width" Narrow / Standard / Wide and "Text alignment" Start / Center: the sources say "Margins" and left/center.
  - "Diacritics" Show / Hide: no source (studio-only, for Arabic).
  - A fixed 3-second countdown toggle "Countdown before play"; Teleprompter Pro's "Countdown Timer" sets its length.
- **The pattern has, the studio lacks:**
  - Full screen or a detachable prompter window. The lens sits in the centre pane beside the docks (its own comment says so, `:292-297`).
  - Font choice, text and background colour, margins (Descript, Teleprompter Pro, Elgato).
  - Vertical mirror (Teleprompter Pro); the studio flips horizontally only.
  - Scroll mode choice (Descript's Variable / Constant; Teleprompter Pro's Continuous / Paging), click or tap to pause (only the wheel pauses, `:1060`).
  - A reliable way back to the hidden bar with the mouse: the bar sets `pointer-events: none` while playing and relies on `:hover` to return (`teleprompter.css:341-352`), and an element that ignores the pointer does not take hover; a mouse user likely has to press Space or scroll. Not checked in a browser.
- **Severity:** Medium. It is a main lens of the video type and every control exists in some prompter, but the strip's contents, their order and the gear's many chip rows are the studio's own, and the missing full screen is the first thing a presenter would look for.
- **One-line gap:** the controls are real prompter controls, but their layout and words are invented, speed and mirror hide in a gear where prompters show them, and there is no full screen.

#### pages/editor/packaging/PackagingView.tsx — Packaging (title, thumbnail text, description and the rest)

- **For:** the writer writes the words a video is met by before anyone watches it (title options, thumbnail text, description, chapters, tags, pinned comment, premiere time) and sees them drawn in a mock YouTube result beside the fields.
- **What it shows, in order:** reached from the project tree row "Packaging" (`EditorPage.tsx:4937`); it replaces the page.
  1. Heading "Packaging" (`:244`) and a help link "Where these numbers come from" (`:251`).
  2. Left column, top to bottom:
     - "Title" (`:228`): note "About 60 characters usually show — an estimate." (`:751`), the source line "YouTube Help: video titles have a limit of 100 characters. Counted the way you read them: …" (`CapSource`, `:758`); a radio list, each row a radio "Chosen" or "Choose 2" (`:779`) beside an input (aria "Title 2", `:787`) and its count; button "Add another title" (`:230`, `:825`).
     - "Thumbnail text" (`:234`): meta "The words that go on the image. The picture is made elsewhere." (`:236`), note "3–5 words is the convention." (`:752`), the same radio list with "N words", button "Add another thumbnail text".
     - "Description" (`:270`): meta "Plain text: nothing you type here is styled." (`:273`), a textarea, the count, two source lines; then, nested inside it, two more headed fields from pack data, "Who funded or supplied this" and "What they restricted, if anything", each with help and an "e.g. …" placeholder (`:305-330`, `packagingProfiles.ts:352-362`); buttons "Add the chapters", "Add the sources", "Add a sponsorship line" (`:348`, `:364`, `:382`); note "Each button appends text you can then edit, once. A sponsorship line in the description is not enough on its own: the US FTC requires the disclosure in the video itself." (`:393`); a sponsor-read note, "This script marks no sponsor read. If the video is sponsored, give the section that role in the Inspector. …" (`:402-406`); then a fold preview labelled "Before “Show more” — an estimate." with the text and a "… Show more" marker, or "Nothing written yet." (`:411-431`).
     - "Chapters" (`:440`): meta "One chapter per section, derived from your script. Rename any of them; the order follows the script." (`:443`), note "Counted from your words, at N words a minute … Plus any held silence. The times are estimates." with "Set your own pace" (`:450-461`), the runtime-target pointer ("How long it should run is set with the script, in Properties > Inspector under Document.", `RuntimeTargetPointer.tsx:43`), an ordered list of stamp · editable name (aria "Chapter at 00:18") · "Ns" (`:477-495`), or "Your script has no sections yet, so there are no chapters to derive." (`:472`); then findings, each marked "Met" or "Not yet" (`:505`).
     - "Tags" (`:515`): "Separated by commas.", textarea, count, source.
     - "Pinned comment" (`:543`): "You post it yourself after publishing.", textarea.
     - "Premiere time" (`:566-588`, `packagingProfiles.ts:373`): a note, the browser's date-time field, a source line.
     - "Arabic rendering check" (`:595`): meta "The same hidden-character and un-isolated-text check the manuscript already runs, read over your title, thumbnail text, description and tags." and "Where this comes from" (`:598-600`); findings "None found" / "Found" (`:605-614`).
     - "Story spine" (`:625`): "The angle from your Brief, in every place it should show up. Read them against each other." (`:628`); a label/text list, "Nothing written yet." for blanks.
  3. Right column, "Preview" (`:651`), sticky: see `PackagingPreview.tsx` below; under it "Show title 1 2 3" and "Show thumbnail text 1 2" chips (`:678-700`) and "Showing 2 — your chosen one is unchanged." (`:867`).
- **Claimed precedent:** P6's grounding (`reference/p6-grounding-2026-08-22.md`) for the safe area, the Arabic check and the story spine (`:65-73`); the layout's precedent is in `research/packaging-metadata-editor-preview.md` (Yoast). Holds only in part. Yoast's snippet preview is a real published screen for "fields with a live preview"; the corpus entry says itself that YouTube Studio's Details page was not checked. The Arabic check and the story spine rest on the studio's own mechanisms and a PR-trade "message map", not on any product's screen. The many standing notes are nobody's. Research and reference files, not a pattern record.
- **Established pattern:** YouTube Studio's upload Details page for the fields; Yoast's search appearance preview for the live preview.
  - YouTube Help, "Upload videos": steps Details, Video elements, Checks, Visibility; Details holds Title, Description, Thumbnail, Playlist, Audience, Age restriction, then "Show more" with Tags, Automatic chapters, Category, Comments and ratings and more; title limit 100, description 5,000: https://support.google.com/youtube/answer/57407 (fetched 2026-09-25). The in-field "0/100" and "0/5000" counters: search summary only (2026-09-25), no primary source found.
  - YouTube Help, "A/B test titles & thumbnails": "Test & compare" up to 3 titles and thumbnails, reached from the Title box or under Thumbnail: https://support.google.com/youtube/answer/13861714 (search summary only, 2026-09-25).
  - Yoast, "How to use the search appearance preview": the Google preview with a Mobile / Desktop radio, then the fields "SEO title", "Slug", "Meta description", each with a length bar that turns orange or red: https://yoast.com/snippet-preview/ (fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - Nine sections in one long column, with Chapters, Pinned comment, Premiere time, Arabic rendering check and Story spine as peers of Title and Description. YouTube keeps Title, Description, Thumbnail up top and folds the rest under "Show more"; premiere is on its Visibility step; a pinned comment is not in the upload flow at all.
  - Titles as a radio list with "Chosen" / "Choose 2" (`:779`) and "Add another title" with no delete. YouTube's own alternatives live in "Test & compare", up to 3, as a separate step; no source shows "Chosen" / "Choose N".
  - Sponsor fields nested inside the Description section as their own h2 fields (`:305-330`). YouTube has a "Paid promotion" checkbox under Show more.
  - The fold preview "Before “Show more” — an estimate." inside the Description section (`:413`); in Yoast the snippet is drawn in the preview, not under the field.
  - At least eleven standing notes (for example `:273`, `:393`, `:402`, `:443`, `:450`, `:546`, `:598`, `:628`, and `CapSource` under each capped field). Neither YouTube Studio nor Yoast prints a sentence under each field.
  - "Met" / "Not yet" findings under Chapters (`:505`) and "None found" / "Found" under the Arabic check (`:605-614`): no source shows these marks.
  - "Story spine" (`:625`): no source.
- **The pattern has, the studio lacks:**
  - YouTube's order: Title, Description, then Thumbnail, with the rest under "Show more".
  - A Thumbnail slot that takes the image (the studio holds words only, by ADR 0024; that is a declared choice, but nothing on the page says it besides the meta line).
  - Yoast's Mobile / Desktop toggle and its per-field length bar; Yoast's preview sits above its fields, not in a side column.
- **Severity:** High. Packaging is the video type's main hand-off page and is on the project tree for every long-video project; its order, its many notes and its option lists differ from YouTube Studio's Details page in ways any YouTube creator would see.
- **One-line gap:** the fields are YouTube's, but the page's order, its option lists and its note under every field are the studio's own, where YouTube Studio shows Title, Description, Thumbnail and folds the rest.

#### pages/editor/packaging/PackagingPreview.tsx — the Packaging preview (the mock YouTube result)

- **For:** the writer sees their title and thumbnail text drawn where they will appear (a search result, the suggested rail, a phone feed, the home grid, the thumbnail alone), to catch a title that runs out of room.
- **What it shows, in order:** inside the "Preview" column of Packaging:
  1. A tab strip named "Preview surface" with "Search", "Suggested", "Mobile", "Thumbnail only", "Home feed" (`PackagingView.tsx:655`; labels in `packagingProfiles.ts:251-336`).
  2. A one-sentence blurb per tab, for example "A search result: the thumbnail beside the title, with the first line or two of the description." and "A grid of videos, with yours among them. The grey tiles stand for other videos the studio knows nothing about." (`PackagingView.tsx:664`).
  3. The frame: a blank thumbnail plate with the thumbnail text on it, or "No thumbnail text yet" (`:119`); the duration badge in the corner (`:123`); the title, or "No title yet" (`:172`, `PackagingView.tsx:673`); two grey bars in place of the channel name and view count (`:134-141`); on Search, the description snippet or "No description yet" (`:255`); on Home feed, an empty tile each side (`:218`, `:226`).
  4. Safe-area overlays with their labels, "Cropped on mobile", "Duration badge", "Progress bar (once partly watched)", and under the frame one note per zone, for example "Duration badge. Creator-tooling convention (thumbnail-tool guides): … Not a YouTube-published number." (`:70-96`, `packagingProfiles.ts:275-318`).
- **Claimed precedent:** "the pattern vidIQ, TubeBuddy, Buffer, Hootsuite and Yoast all converged on" (`:8-12`), from ADR 0024's line 15; the safe area from `reference/p6-grounding-2026-08-22.md`. Partly holds: TubeBuddy's Thumbnail Preview does preview search results, suggested videos and the channel page on desktop, mobile and TV (fetched below), and Yoast's preview is real; the record never captured either screen, only named them, and an ADR is not a pattern record.
- **Established pattern:** a YouTube thumbnail-and-title preview tool (TubeBuddy Thumbnail Preview), and Yoast's search appearance preview.
  - TubeBuddy, "Thumbnail Preview": "See how your thumbnail looks in search results, suggested videos, and on your channel", across "desktop, mobile, and even TV screens": https://www.tubebuddy.com/thumbnail-preview (fetched 2026-09-25; the page does not show its input fields).
  - Yoast, "How to use the search appearance preview": Mobile / Desktop radio over one drawn result: https://yoast.com/snippet-preview/ (fetched 2026-09-25).
  - vidIQ: no source found (its features page returned 403).
- **The studio has, the pattern does not:**
  - The per-tab blurb sentence (`PackagingView.tsx:664`); neither tool explains each view in a sentence.
  - Grey bars where the channel name and views go (`:134-141`), and empty neighbour tiles on Home feed (`:218`, `:226`). TubeBuddy draws the result with the creator's own channel name.
  - A long sourced sentence under the frame for every safe zone (`:84-95`).
  - "Thumbnail only" as a surface (`packagingProfiles.ts:294`) and the "Show title 1 2 3" flipper with "Showing 2 — your chosen one is unchanged." (`PackagingView.tsx:678-700`, `:867`).
- **The pattern has, the studio lacks:**
  - The channel page as a surface, and TV (TubeBuddy); a Desktop / Mobile switch as one control (Yoast), where the studio makes Mobile a sibling tab of Search.
  - The real thumbnail image (by design, ADR 0024).
- **Severity:** Medium. It is seen on every visit to Packaging; the tabs match the real surfaces, but the blurbs, the grey bars and the zone notes are extra words no tool shows.
- **One-line gap:** the surfaces are the ones preview tools draw, but the studio adds a sentence to every tab and every zone and draws grey bars where the tools draw the channel.

#### pages/editor/packaging/CharacterCount.tsx — the character count under a Packaging field

- **For:** tells the writer how many characters are left under a capped field (title, description, tags), and how many too many.
- **What it shows, in order:** under the field: nothing until 75% of the limit (`:112`); then "12 characters left of 100." or "6 characters too many of 100." (`core/src/caps.ts:178-185`); with two caps, "2,300 UTF-8 bytes left of 5,000." or "6 UTF-8 bytes too many — YouTube’s limit is 5,000." (`:86-95`), and always a second line "2,301 characters · 4,602 UTF-8 bytes" (`:138-143`). A hidden description for screen readers, "You can enter up to 100 characters." (`:116-124`). Beside it, `CapSource` prints the destination's sentence and "Counted the way you read them: a letter carrying a diacritic is one character, and so is an emoji." (`:160-168`, `caps.ts:204-213`).
- **Claimed precedent:** the GOV.UK Design System's character count, with USWDS's correction (`:15-37`). Holds: GOV.UK is a design system's component page, and the placement below the field, the 75% threshold, the count-down and the delayed screen-reader twin match it. `CapSource` claims only the studio's own premiere row (`:150-154`), which is not a pattern.
- **Established pattern:** GOV.UK Design System, "Character count".
  - GOV.UK Design System, "Character count": the message sits below the textarea; a threshold shows it only near the limit (their example is 75); the user may type past the limit and is told: https://design-system.service.gov.uk/components/character-count/ (fetched 2026-09-25).
  - govuk-frontend source, the component's default text: "You have %{count} characters remaining", "You have 0 characters remaining", "You have %{count} characters too many": https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/character-count/character-count.mjs (fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - Different words: "12 characters left of 100." for "You have 12 characters remaining"; "6 characters too many — YouTube’s limit is 5,000." for "You have 6 characters too many" (`:91`, `caps.ts:181-184`).
  - A second always-on line of both running totals, "… characters · … UTF-8 bytes" (`:138-143`): not in GOV.UK (the reason, Arabic bytes, is ADR 0208's).
  - The `CapSource` sentence under every capped field, including the counting-rule sentence (`:160-168`).
- **The pattern has, the studio lacks:** GOV.UK's error message on submit, "[field] must be [number] characters or less"; the studio has no submit, so this is fair to leave out.
- **Severity:** Low. It is close to the design system in placement and behaviour; the gap is words, plus one extra line.
- **One-line gap:** a faithful GOV.UK character count with its own wording and an extra line of bytes and a source sentence under it.

#### pages/editor/AdCardLens.tsx — Preview for an ad (the ad drawn as a search result or a feed post)

- **For:** a writer of ad copy presses Preview to see their headlines, descriptions and other lines drawn as a Google or Bing search ad or a Facebook feed post, and can press any line to go to it on the page.
- **What it shows, in order:** reached by the same "Preview" rail toggle as the video preview; it replaces the page (`canvas/ProseCanvas.tsx:1101`). Which frame is drawn comes from the Format's pack data (`packs/src/previewFrames.ts:64-92`), one frame per Format.
  1. The frame's name, for example "Google search result", "Bing search result" or "Facebook feed" (`:261`).
  2. Search card (`:145-197`): a grey bar for the ad label, a grey favicon and site bar, a grey domain bar then "/path1/path2" (spaces as "_" on Bing), the first three headlines joined by " - " (each a button "Open [section]", `:88`), the first two descriptions as one paragraph; empty states "No headline yet", "No description yet" (`:181`, `:193`).
  3. Feed card (`:200-257`): grey page picture and name bars, the primary text clamped at three lines ("No primary text yet", `:226`), a blank image plate, then a bar with a grey domain, the headline, the description, and a button shape holding the call to action's words or a grey bar.
  4. Two notes under the card (`:271-272`): what it is drawn from and who really chooses (for example "Drawn from your first three headlines and first two descriptions, the way Google says to write them. Google chooses which show …"), then a source line with quotes and dates that ends "(research/ad-card-anatomy.md)" (`packs/src/previewFrames.ts:70-93`), a repository file path shown to the writer.
- **Claimed precedent:** `research/packaging-metadata-editor-preview.md` (Yoast), `research/ad-card-anatomy.md` and the studio's own `PackagingPreview.tsx` (`:39-42`). The ad-card entry holds for the card's lines: a Bing ad seen first-hand and Google's own help page read first-hand; the Meta card's line order is marked in that entry as not first-hand. It does not hold for the lens around the card (the name line, the two notes, a lens that replaces the page) and the studio's own file is not a pattern. Research entries, not a pattern record.
- **Established pattern:** the ad preview in an ad platform's ad editor, beside the fields as they are typed (Google Ads responsive search ad; Meta Ads Manager's preview panel).
  - Google Ads Help, "About responsive search ads": the preview appears "to the right" as the advertiser enters the final URL and paths; "The preview shows potential ads built using your assets. Not all combinations are shown, and some shortening may occur in some formats.": https://support.google.com/google-ads/answer/7684791 (fetched 2026-09-25).
  - Microsoft Advertising, responsive search ads guide: up to 3 headlines and 2 descriptions, fewer on a small screen: https://github.com/MicrosoftDocs/Advertising/blob/main/advertising/bingads-13/guides/responsive-search-ads.md (fetched 2026-09-25; it says nothing about the preview screen).
  - Meta Ads Manager's preview (placement picker, "Advanced preview"): no source found (a guessed Meta help address returned 404, and the corpus records Meta pages as unreachable).
- **The studio has, the pattern does not:**
  - A lens that replaces the page; Google shows the preview beside the fields while typing.
  - One frame fixed per Format: no switch between placements or devices in the lens.
  - The long note and the source line under every card, with dates, quotes and a repository path "(research/ad-card-anatomy.md)" (`packs/src/previewFrames.ts:71-73`, `:83-85`, `:91-93`). Google's editor carries one line, the "Not all combinations are shown" note.
  - Grey bars where the ad label, advertiser name and domain go (`:162-168`); a real ad preview shows "Sponsored" and the advertiser's own URL (the Bing ad in the corpus did).
- **The pattern has, the studio lacks:**
  - The fields beside the preview, so a line is typed and seen at once.
  - A Mobile / Desktop switch and a way to see other combinations of headlines (Google's editor; not confirmed first-hand this pass).
  - The domain and path the advertiser typed, drawn as text.
- **Severity:** Medium. Only ad Formats reach it, but it is their main preview; the card itself is close to the real ad, while the page-replacing layout, the notes and the leaked file path are not.
- **One-line gap:** the card copies a real ad's lines, but it hides the fields, fixes one placement, and prints a long sourced note with a repository file path under it.

#### pages/editor/SideBySideLens.tsx — Side by side (the alternatives, read against each other)

- **For:** a writer who has written several alternatives from one brief (for example two directions for an ad) reads them in columns, part against part, picks the one that goes in the hand-off, and writes one line on why each exists.
- **What it shows, in order:** reached by the rail toggle "Side by side" (`EditorPage.tsx:4932`); it replaces the page (`canvas/ProseCanvas.tsx:1083`).
  1. Column heads (`:201-217`): one radio per alternative, labelled by the document's title ("Untitled" if blank), the chosen one first; the group's name "In the hand-off" is only an aria-label (`:49`, `:201`).
  2. A row of text fields, each labelled "Why this one" (aria "Why this one, [title]", `:228-236`).
  3. For each part of the Format's template, a banner heading with the part's name spanning the columns ("Other sections" for parts the template does not name, `:52`, `:249`), then one cell per column with that document's sections of that part: a section title ("Untitled section") and its paragraphs (`:250-275`). A column with nothing in a part gets an empty cell.
  4. "Set aside: A, B." (`:287`), when some alternatives are set aside.
  5. With one column only: "Only one here so far. Write another from the same brief with File > Add document, and the two stand side by side." (`:298`).
  - Under 40rem wide, every column stacks into one (`sideBySide.css:35-42`).
- **Claimed precedent:** the studio's own translations grid in `deliverables/DeliverablesView.tsx`, "the segment-pair form every CAT and subtitle tool shares", and a research finding (F5) that the head comment itself says "records the practice and NO TOOL" (`:30-45`). Does not hold under ADR 0237: the studio's own grid is not a published pattern, and the finding names no screen.
- **Established pattern:** a comparison table (options as columns, attributes as rows), with the parallel grid of a CAT tool as the nearest writing-tool form.
  - Nielsen Norman Group, "Comparison Tables for Products, Services, and Features": "options as columns, attributes as rows, with row labels on the left and column labels above"; up to 5 items; sticky column headers, since "users will easily forget which column is for which product"; a "Highlight Differences" switch: https://www.nngroup.com/articles/comparison-tables/ (fetched 2026-09-25).
  - memoQ documentation, "Translation editor": "each segment in a separate row", source cell on the left, translation on the right: https://docs.memoq.com/current/en/Places/translation-editor.html (fetched 2026-09-25).
  - Word, Compare: Review > Compare > Compare Documents, "Original document" and "Revised document": https://support.microsoft.com/en-us/office/compare-and-merge-two-versions-of-a-document-f5059749-a797-4db7-a8fb-b3b27eb8b87e (fetched 2026-09-25). Word's "View Side by Side" with "Synchronous Scrolling": no source found this pass (the guessed help address returned 404).
- **The studio has, the pattern does not:**
  - The choice as a radio in each column head with no visible question; "In the hand-off" is heard, not seen (`:201`).
  - A "Why this one" field under every head, its label repeated per column (`:228`): no source (the head comment admits the practice has no tool).
  - Row labels as full-width banners over the cells (`:249`), where the comparison table puts row labels on the left.
  - "Set aside: …" and the one-column sentence naming "File > Add document" (`:287`, `:298`).
- **The pattern has, the studio lacks:**
  - Column heads that stay in view while scrolling (NN/g); the heads here scroll away, and in the narrow stacked layout the cells lose any mark of which alternative they belong to.
  - A limit on columns (NN/g: up to 5); the grid takes any number (`sideBySide.css:26-29`).
  - A way to see differences (NN/g's "Highlight Differences", Word's Compare). The head comment refuses a diff on purpose (`:25-29`); that is a studio ruling with no ADR-backed Differences row yet.
  - Word's synchronous scrolling of two whole documents (not confirmed from a source this pass).
- **Severity:** Medium. It is seen only when a job holds alternatives, but there it is the one place the choice is made, and its heads, its per-column reason field and its banners are all the studio's own.
- **One-line gap:** a comparison grid with no pattern behind it: the choice, the reason field and the banners are invented, and the column heads do not stay in view.

#### pages/editor/deliverables/ShortFrame.tsx — the Short's preview and the teaser post's preview

- **For:** on the Shorts page of Deliverables the writer sees a marked short drawn as a vertical Short with its title, cover line and description; on the teaser page, the announcement post drawn as a YouTube post.
- **What it shows, in order:** both sit in a "Preview" aside owned by `DeliverablesView.tsx` (`:1550`, `:1647`), the Short's with the section's title under the heading.
  1. Short (`:102-133`): a 9:16 grey plate (`deliverableSpecs.ts:676-680`) with the cover line on it or "No cover line yet" (`:109`) and the estimated duration badge in its corner (`:112`); below it the title or "No title yet" (`:121`), two grey bars for channel and counts (`:81-88`), then the description or "No description yet" (`:129`).
  2. Teaser post (`:154-175`): the grey bars first, then the post's words or "No caption yet" (`:164`), then a 1:1 grey plate with the writer's note of which picture goes there, or "No picture chosen yet" (`:171`).
- **Claimed precedent:** the head comment has no "Precedent:" line; it says the frames are "ADR 0024's packaging-preview law applied again" (`:12-13`), and the teaser's order cites `research/episode-teaser-and-announcement-assets.md` §1a (`:146-152`). An ADR is not a pattern. The teaser's order and 1:1 shape do hold against YouTube's own help (below); the Short's frame has no source for its layout.
- **Established pattern:** a YouTube Short as met in the feed or the Shorts player; a YouTube post (formerly Community post) as met in the feed.
  - YouTube Help, "Create posts": text "by itself, or with a video, image, or GIF"; up to 10 images; "1:1 ratio because that's how images are shown in the feed": https://support.google.com/youtube/answer/7124474 (fetched 2026-09-25).
  - YouTube Help, "Upload YouTube Shorts": a title of up to 100 characters; Shorts up to 3 minutes: https://support.google.com/youtube/answer/10059070 (fetched 2026-09-25; the page says nothing about how a Short's tile or player looks).
  - The Shorts shelf tile and the Shorts player's layout: no source found this pass (the session's web-search budget ran out before a gallery could be checked).
- **The studio has, the pattern does not:**
  - A Short frame that stacks a feed tile (plate, then title) with a description line under it (`:115-131`); no source shows a Short's description under its tile. Whether YouTube shows a duration badge on a Short's tile is unconfirmed; the badge (`:112`) has no source.
  - Grey bars where the channel name and counts go (`:81-88`), the same choice as Packaging's preview.
- **The pattern has, the studio lacks:**
  - For the post: the multi-image, poll and video forms YouTube offers (the studio holds one picture slot; a declared scope choice, ADR 0144).
  - For the Short: the vertical player's own layout (title and channel over the bottom of the video), if that is the surface meant; not confirmed from a source.
- **Severity:** Low. It is seen only on two Deliverables pages; the teaser frame follows YouTube's own help, and the Short frame's departures cannot be confirmed either way without a screen source.
- **One-line gap:** the teaser post follows YouTube's post; the Short's frame is a guess at a tile, with a description line and a duration badge no source shows.

### Summary

| Surface | Pattern | Severity | Gap |
|---|---|---|---|
| pages/editor/PreviewLens.tsx | web video player bar (Plyr, YouTube) in a script-and-preview editor (Descript) | Medium | a real player bar, but the gear, the size names, the missing shortcuts and chapters are the studio's own, and the preview hides the script |
| pages/editor/TeleprompterLens.tsx | screen teleprompter (Descript, Teleprompter Pro, Elgato) | Medium | real prompter controls in an invented layout; speed and mirror hide in a gear; no full screen |
| pages/editor/packaging/PackagingView.tsx | YouTube Studio's upload Details page, with Yoast's live preview | High | YouTube's fields in the studio's own order, with option lists and a note under every field |
| pages/editor/packaging/PackagingPreview.tsx | YouTube title-and-thumbnail preview (TubeBuddy), Yoast's snippet preview | Medium | the right surfaces, with a sentence on every tab and zone and grey bars for the channel |
| pages/editor/packaging/CharacterCount.tsx | GOV.UK character count | Low | faithful to GOV.UK apart from its wording and an extra bytes line and source sentence |
| pages/editor/AdCardLens.tsx | ad editor's live preview (Google Ads, Meta Ads Manager) | Medium | a true ad card, but no fields beside it, one fixed placement, and a sourced note with a repository path |
| pages/editor/SideBySideLens.tsx | comparison table (NN/g), CAT grid (memoQ) | Medium | the choice, the reason field and the banners are invented; heads do not stay in view |
| pages/editor/deliverables/ShortFrame.tsx | YouTube Short tile / YouTube post | Low | the post follows YouTube's help; the Short frame has no source for its layout |

One thing found in passing, not a pattern gap: the teleprompter's bar hides with `pointer-events: none` and relies on `:hover` to come back (`teleprompter.css:341-352`), which a pointer cannot trigger on an element that ignores the pointer; worth a browser check.

---

## Part 9 — the deliverables and the hand-off

_Read-only audit against ADR 0237, 2026-09-25. Files under `apps/studio/src`. Words quoted from the code at HEAD `35b23019`; pack words from `packages/packs/src`. Sources marked "fetched" (page read on the date given) or "search summary only"._

Surfaces in this group, in the order below:

1. `pages/editor/deliverables/DeliverablesView.tsx` — Overview (the Deliverables page)
2. same file — Shot list
3. same file — Captions
4. same file — Translations
5. same file — Pronunciation
6. same file — Shorts export
7. same file — Teaser post
8. `pages/editor/deliverables/ScreenNotesView.tsx` — On-screen text (lower thirds)
9. same file — Quote cards
10. `pages/editor/deliverables/HandoffView.tsx` — Editor handoff
11. `pages/editor/publish/PublishView.tsx` — Hand off (the export page)
12. same file — "Before you hand off" and "What's ready" (the readiness report and checklist)
13. `pages/editor/brief/BriefView.tsx` — Brief
14. `pages/editor/sequence/SequenceView.tsx` — Sequence

None of these files cites a pattern record (`docs/studio/reference/patterns/` holds only the seven account-setup records and one error record). Under ADR 0237 every claimed precedent below is therefore a research entry, an ADR or the studio's own shipped code, none of which counts as a pattern.

### Sources used across several sections

Each fetched on 2026-09-25 unless marked. Web search was not available in this pass (the session's search budget was spent before it began), so every source below was reached by a known address; where no address could be reached the section says "no source found".

- S1. Boords, "Shot list template": https://boords.com/shot-list-template — fetched. Columns in order: Scene, Setup, Shot, Description, Equipment, Movement, Angle, Shot size, Audio, Lens, Time estimate, Camera, Cast, "Best take + timecode"; shot ids "1A, 1B, 2A"; "print your shot list or save it as a PDF"; "Copy Template".
- S2. StudioBinder, "Shot lists: complete customization, intuitive interface": https://www.studiobinder.com/blog/shot-lists-complete-customization-intuitive-interface/ — fetched, but the page gives only the column list ("Scene #, Shot #, Subject, Description, Camera, Shot Size, Shot Type, Movement, Equipment, Lens, Special Equipment") and "Filter columns, upload images, … add notes, color-code each shot". The screen itself (add-shot button, scene header) is not described there; the corpus (`research/shot-lists-av-scripts-and-paper-edits.md`, "UI and presentation") quotes StudioBinder's support page for "select a scene and start adding shots" and drag-to-reorder renumbering: search summary only, via the corpus.
- S3. Celtx, "Essential AV script template": https://blog.celtx.com/essential-av-script-template-for-better-video-scripts/ — fetched. Two columns, video left and audio right; "Every row should represent one synchronized moment of the finished video"; the video column holds "graphics, lower thirds, animations … and B-Roll"; optional time markers (MM:SS) in the far left column.
- S4. memoQ Docs, "The Grid": https://docs.memoq.com/current/en/Workspace/the-grid.html — fetched. Left to right: row number, source cell, target cell, status box at the row's right end (Not started, Edited, Pre-translated, "Translator confirmed" with a tick, Reviewer 1/2 confirmed, Locked, Rejected); a comment icon in the status box opens the Notes window; above the grid, "the filtering and sorting bar" with Source and Target boxes and a Sort menu.
- S5. Amara Support, "Create captions and translations": https://support.amara.org/support/solutions/articles/195345-create-captions-and-translations — fetched. Original language in the left panel, editing in the centre, character-count warnings on the right; Scroll Lock; the language picked "from a dropdown list"; "Save", "Publish".
- S6. YouTube Help, "Translate your own video titles & descriptions": https://support.google.com/youtube/answer/6289575 — fetched. Studio ▸ "Subtitles" ▸ a video ▸ "ADD LANGUAGE" ▸ "Title and description" ▸ Add ▸ "PUBLISH".
- S7. YouTube Help, "Add subtitles & captions": https://support.google.com/youtube/answer/2734796 — fetched. "Upload file" then "With timing" or "Without timing", "Continue"; "Auto-sync": "Enter the words in the video or upload a transcript file"; "Type manually".
- S8. YouTube Help, "Create posts": https://support.google.com/youtube/answer/7124474 — fetched. "Create" ▸ "Create post"; one box: "Type a message …" or choose image, video, poll or quiz from the bottom menu; "Post", or the arrow beside it ▸ "Schedule Post"; "We suggest 1:1 ratio because that's how images are shown in the feed."
- S9. YouTube Help, "Upload YouTube Shorts": https://support.google.com/youtube/answer/12779649 — fetched; gives "CREATE" ▸ "Upload videos" and "EDIT DRAFT" but not the detail fields.
- S10. Crowdin Docs, "Glossary": https://support.crowdin.com/glossary/ — fetched. "Add term"; a term's fields: Term, Language, Part of speech, Gender, Type, Status, Description (context), Note, URL; a table view with those as columns; "Upload", "Download", "Download filtered".
- S11. Peachpit, "Preflighting as you work" (Adobe InDesign Classroom in a Book): https://www.peachpit.com/articles/article.aspx?p=3172420&seqNum=8 — fetched. The Preflight panel: a Profile, an error list grouped by category (e.g. "COLOR" ▸ "Color Space Not Allowed" ▸ the object) with page-number links, an "Info" area with the problem and a "Fix"; the panel reads an error count or "No Errors"; the document window's lower-left corner shows the same count, green or red. Adobe's own help (helpx.adobe.com, "View and resolve preflight errors") refused the fetch (403).
- S12. Literature & Latte, "Scrivener 3: redesigning Compile": https://www.literatureandlatte.com/blog/scrivener-3-redesigning-compile, and "How to compile your Scrivener project for print, PDF or Microsoft Word": https://www.literatureandlatte.com/blog/how-to-compile-your-scrivener-project-for-print-pdf-or-microsoft-word — both fetched. A "Compile for" menu at the top (PDF, .docx, Print…); Formats listed on the left; a preview in the middle; on the right the project's contents with a checkbox per item and a menu to choose the folder; one "Compile" button.
- S13. Larry Jordan, "Premiere Pro: archive projects with Project Manager": https://larryjordan.com/articles/premiere-pro-cc-archive-projects-with-project-manager/ — fetched. Sequences with checkboxes; "Collect Files and Copy to New Location"; Options ("Exclude Unused Clips", "Include Preview Files" …); "Destination Path" with Browse; disk space, original and "Resulting Project Size (Estimated)"; "Calculate"; "OK".
- S14. Google Docs Help, "Download a file": https://support.google.com/docs/answer/49114 — fetched; "File" ▸ "Download" ▸ choose a file type; the fetched text did not list the types.
- S15. GOV.UK Design System, "Task list": https://design-system.service.gov.uk/components/task-list/ — fetched. Each row: the task name as a link, optional hint, a status ("Completed", "Incomplete"); "The whole row is linked".
- S16. GOV.UK Design System, "Radios": https://design-system.service.gov.uk/components/radios/ — fetched. "include 'None of the above' or 'I do not know' if they are valid options", shown after an "or" divider below the other options; "Do not pre-select radio options"; "Keep each hint to a single short sentence, without any full stops."
- S17. GOV.UK Design System, "File upload": https://design-system.service.gov.uk/components/file-upload/ — fetched. Label "Upload a file"; "Choose file", "No file chosen", "or drop file"; no separate upload button.
- S18. Nielsen Norman Group, "Placeholders in form fields are harmful" (2014, reviewed 2018): https://www.nngroup.com/articles/form-design-placeholders/ — fetched. "the best solution is to have clear, visible labels that are placed outside empty form fields."
- S19. Nielsen Norman Group, "Designing empty states in complex applications: 3 guidelines": https://www.nngroup.com/articles/empty-state-interface-design/ — fetched. Say what the state is, give a learning cue, give a direct pathway (a button that starts the task).
- S20. Kit Help, "Creating and sending an Email Sequence in Kit": https://help.kit.com/en/articles/2502629-creating-and-sending-an-email-sequence-in-kit — fetched. Sequence name top left; a right sidebar with an "Emails" tab listing every email with its "Send Days", and a "Styles" tab; "Add Email"; a three-dot menu ("Duplicate", "Delete"); drag to reorder, then "Save Order"; per email "Send this email" ("As soon as possible" or "After a delay") and "On days"; a "Published" toggle and "Publish changes"; the subject line and "Edit preview text"; a Settings tab with "Send emails as" and "Email Sequence Schedule".
- S21. GOV.UK Design System, "Summary list": https://design-system.service.gov.uk/components/summary-list/ — fetched. Key, value, optional "Change" action; "Do not use it for tabular data or a simple list of information or tasks".
- S22. YouTube Help, "Add video details": https://support.google.com/youtube/answer/57407 — fetched. The upload Details page, in order: "Title", "Description", "Thumbnail", "Playlist", "Audience", "Age restriction", "Related Video"; more under "SHOW MORE".
- S23. Apple, Final Cut Pro User Guide, "Add titles": https://support.apple.com/guide/final-cut-pro/add-titles-ver4e3251c/mac — fetched. Titles are browsed in the "Titles and Generators" sidebar by category; "Edit > Connect Title > Basic Lower Third" (Control-Shift-T) puts one at the playhead; its text is edited "in the Text inspector or by double-clicking title text in the viewer", with "Previous Text Layer" / "Next Text Layer" to move between its lines. The viewer is the one preview.

---

#### pages/editor/deliverables/DeliverablesView.tsx — Deliverables (the overview)

- **For:** the landing page of the project's Deliverables node: a list of the outputs this project type makes, each opening its own page.
- **What it shows, in order:** heading "Deliverables" (`DeliverablesView.tsx:335`) with the link "How this works" (`shared/helpLink.tsx`, default label); then one button per node, each its label over a sentence (`:337-344`), the words from `packages/packs/src/deliverableSpecs.ts:521-596`: "Shot list", "On-screen text", "Quote cards", "Captions", "Translations", "Pronunciation", "Shorts export", "Teaser post", "Editor handoff", each with a one- to three-sentence blurb (e.g. "The script as caption-sized lines, with no timings. Real WebVTT or SRT needs the recorded audio. Pick a language to see its captions once you have added a translation."). A campaign shows one row, "Translations" (`deliverableSpecs.ts:806-810`).
- **Claimed precedent:** the file head names `research/view-headers-and-standing-explainers.md` for the `Head` (title plus one link). That entry is about headers (VS Code panels, Notion breadcrumb, Premiere header bar); it does not show an index page of deliverables. The list itself names no precedent. Does not hold for this surface.
- **Established pattern:** nearest published row form is the GOV.UK task list (S15): a task name as a link, an optional short hint, and a status. In the product types the studio copies, these outputs have no index page of their own: they are menu items or one export window (Google Docs "File ▸ Download" (S14); Scrivener's one Compile window with a "Compile for" menu (S12)). No product found that shows a page listing a document's derived outputs with a paragraph each: no source found.
- **The studio has, the pattern does not:** a multi-sentence explainer under every row that repeats the node's own page (e.g. the Captions blurb above; the Shot list blurb "What the edit puts on screen over the script, and where it comes from. Mark a passage in the script to add a row — as many or as few as the piece needs." `deliverableSpecs.ts:524`), where GOV.UK asks for one short hint. The same things carry different names on different surfaces: "Shorts export" here, "Shorts to cut" in the Hand off list (`publishRecipes.ts:277`) and on the Editor handoff page (`HandoffView.tsx:251`); "Editor handoff" here, "Hand to my editor" in the Hand off list (`publishRecipes.ts:166`).
- **The pattern has, the studio lacks:** a status per row (GOV.UK's "Completed"/"Incomplete"; here nothing says which pages hold anything, although the Hand off page's "What's ready" computes exactly that); the whole row as one link is matched.
- **Severity:** Medium. Every video project has it in the tree, but it is a hop, not a work surface; the departures are wording and a missing status.
- **One-line gap:** A list of outputs with a paragraph each and no status, a page no document or writing app ships, and two of its rows are named differently elsewhere.

#### pages/editor/deliverables/DeliverablesView.tsx — Shot list

- **For:** the writer lists what goes on screen over each passage of the script, for the editor or the shoot, and downloads it.
- **What it shows, in order:** heading "Shot list" and "How this works" (`:444`); buttons "Download CSV" and "Download a readable page" (`:447-448`); when empty, "Your script has no sections yet." or "Nothing marked yet. Select the words in the script a shot goes over, then add it — from the Insert menu or right-click." (`:458-460`); otherwise a table with column heads "#", "Passage", "Start", "End", "Delivery" (only if the pack has delivery marks), "Visual", "Footage type", "Source", "Notes", "Remove" (`:467-476`, words from `deliverableSpecs.ts:631-661`); one group row per section that has shots, the section title as a jump button, "(removed)" after a deleted section (`:484-493`); each row: a running number across the whole list, the marked words in quotes as a jump button or "(empty passage)", the warning "These words are no longer in the script — check the line before this is used." (`:506-511`), estimated Start and End as "~m:ss" or "—" (`:519-524`), a Delivery select ("—", "To camera", "To camera 1", "To camera 2", "Piece to camera", "Voice-over", "Off camera", "Interview answer"), a Visual text box, a Footage type select ("—" plus ten types, `deliverableSpecs.ts:604-613`), Source and Notes text boxes, and a "Remove" button (`:584-593`).
- **Claimed precedent:** "the trade's numbered, scene-grouped table (research/shot-lists-av-scripts-and-paper-edits.md — StudioBinder, Boords, the film-school templates)". The entry did read StudioBinder's and Boords' pages and does support the table grouped by scene; Boords (S1) confirms the numbered table. But the same entry says those tools' rows are camera shots, while this row is an AV-script moment keyed to marked words (S3), a hybrid neither source shows. Holds for the table shape only; as a research entry it is not a pattern record.
- **Established pattern:** the shot list table (Boords, S1; StudioBinder, S2) for the grid, and the two-column AV script (Celtx, S3) for what one row is. Sources fetched 2026-09-25 as listed.
- **The studio has, the pattern does not:** a "Passage" column of script quotes that jump to the script; a "Delivery" column (in an AV script that is the audio column's content, not a select); estimated "~" Start/End columns (Celtx has an optional time marker only); a text "Remove" button on every row under a column headed "Remove" (Boords and StudioBinder describe no such column); "Download a readable page" (Boords says print or "save it as a PDF"); one running number (Boords numbers per scene: "1A, 1B, 2A"); a row can only be born from the script via Insert or right-click (`:460`).
- **The pattern has, the studio lacks:** adding a shot from the list itself (StudioBinder, via the corpus: "select a scene and start adding shots"); drag to reorder with renumbering (StudioBinder, via the corpus); showing and hiding columns ("Filter columns", S2); an image column (S2); print or PDF (S1). The camera columns (size, angle, movement, lens) are left out on purpose (ADR 0025), which the corpus supports.
- **Severity:** Medium. It is the video type's main production list, but a writer meets it only after marking passages; the table reads as a shot list, while adding, ordering and exporting differ from every source.
- **One-line gap:** A shot-list table whose rows can only be made from the script, with no add, reorder, column or print controls that shot-list tools all show.

#### pages/editor/deliverables/DeliverablesView.tsx — Captions

- **For:** the writer sees the script cut into caption-length lines, with no timings, and downloads that text to have it timed elsewhere.
- **What it shows, in order:** heading "Captions" with the stamp "Untimed draft" (`:648-650`); a line "{n} captions · longest line {n} characters" and "How this works" (`:651-654`); the node's blurb as a standing paragraph, "The script as caption-sized lines, with no timings. Real WebVTT or SRT needs the recorded audio. Pick a language to see its captions once you have added a translation." (`:655`, `deliverableSpecs.ts:549`); once a translation exists, "Language" with a select "Original (the script)" plus each language or "Untitled language" (`:669-683`); the button "Download the untimed draft" (`:688`); a facts block: "Characters a line" 42, "Lines a caption" 2, "Reading speed" "20 characters a second · 160–180 words a minute", "Speaking clock" "{m:ss} Counted from your words, not from audio, {pace sentence}" (`:701-726`); empty states "This language has no translated prose yet — add it on the Translations page." and "There is no prose in the script yet, so there is nothing to caption." (`:731-732`); a numbered list of read-only cues, each one or two lines (`:735-750`).
- **Claimed precedent:** none. The head says "Captions/shorts precedents are per-surface work the feedback pass has not reached yet" (`:50-52`). The header comment cites `view-headers-and-standing-explainers.md` for "no standing blurb", and this header prints one (`:655`), so the view breaks its own cited rule.
- **Established pattern:** a subtitle editor's cue list, and YouTube's untimed-transcript upload. YouTube (S7): "Upload file" ▸ "Without timing", or "Auto-sync": "Enter the words in the video or upload a transcript file"; Amara (S5): the lines in a panel with character-count warnings beside each. Subtitle Edit's own help could not be read (the page renders by script): no source found for its list columns.
- **The studio has, the pattern does not:** the stamp "Untimed draft"; the standing blurb paragraph; a standing facts block of norms ("Characters a line", "Lines a caption", "Reading speed") and a "Speaking clock", where Amara shows a count per line only where a line runs long; "Original (the script)" as the name of the source language (every source names the language itself); "Download the untimed draft" (YouTube's word for what it takes is a transcript "Without timing").
- **The pattern has, the studio lacks:** editing a cue's text or moving a line break (the cues are read-only, derived, `:741-747`), which the BBC guidance the studio's own pack quotes asks to be done by hand (`deliverableSpecs.ts:726`); a per-line character count or over-length warning (Amara); cue start/end/duration columns, absent on purpose.
- **Severity:** Medium. Seen on every spoken project that opens it; the list reads like a caption list, but the standing paragraph and facts block and the lack of any edit are departures a writer notices.
- **One-line gap:** A read-only cue list under a standing paragraph and a block of norms, where caption tools show editable lines with a count only on the ones that run long.

#### pages/editor/deliverables/DeliverablesView.tsx — Translations

- **For:** the writer writes the script (or campaign copy) in another language, paragraph beside paragraph, with notes for the translator.
- **What it shows, in order:** heading "Translations" and "How this works" (`:999`); a select labelled "Add a language" whose first option is "Add a language…", then 25 languages (`:1006-1024`, `deliverableSpecs.ts:459-483`); a list of added languages, each its name as a button that picks it for the grid, for Arabic a "Register" select ("Unspecified", "Modern Standard (Fusha)", "Egyptian", "Levantine", "Gulf", "Moroccan (Maghrebi)") and a "Numerals" select ("Western", "Arabic-Indic", "Extended (Eastern)") with a digit preview, and "Remove" (`:1033-1111`); empty, "Nothing here yet. Add a language, then write the script in it, paragraph by paragraph." (`:1115`); the grid: column heads "Original (the script)" and the language's name with "Local to {language} — a translation and a keep-as-is mark here never change your script." (`:1122-1136`); per section a group row with its title, when the source moved "Source changed — re-check." and "Mark reviewed" (`:1181-1193`), "Add a note" opening "Note for the translator" (`:1195-1218`), "Add a note on the {language}" opening "Note on the {language}" (`:1220-1247`); per paragraph the source text, a "{n} mark(s)" button (`:856-866`), "keep verbatim:" with the kept phrases and a "×" each (`:873-891`), and a target box (`:893-911`); a blank section reads "Nothing written in this section yet." (`:808`).
- **Claimed precedent:** "the segment-pair grid every CAT/subtitle tool shares (research/transcripts-captions-and-translation.md … Crowdin, Lokalise, Trados, the YouTube subtitle editor)". That entry did read memoQ's, Trados' and Weblate's own docs, so source beside target holds (S4 confirms it). But the same entry records YouTube's translation layout as "NOT well documented publicly … an honest gap", so naming YouTube here overstates it. "Add a language" citing YouTube Studio and Amara partly holds: YouTube's is a button, "ADD LANGUAGE" (S6), not a select. The notes, the staleness flag, "keep verbatim" and the marks stamp cite passes in the same entry, which record what formats do (XLIFF `<note>`, gettext `fuzzy`) rather than what a screen shows.
- **Established pattern:** the CAT translation grid (memoQ, S4) and a subtitle tool's language list (YouTube Studio, S6; Amara, S5).
- **The studio has, the pattern does not:** a group row per section holding two "Add a note…" buttons and a staleness line, where memoQ keeps notes behind a comment icon in each row's status box and status in that box; "Source changed — re-check." with "Mark reviewed" (memoQ's words are a status, e.g. "Translator confirmed"); "keep verbatim:" and "{n} marks" inside the source cell; a standing sentence at the column head ("Local to …"); "Original (the script)" for the source column; per-language Register and Numerals selects and a digit preview in the language list; "Add a language…" as a select rather than a button. The campaign's blurb says "section by section" (`deliverableSpecs.ts:809`) while the grid pairs by paragraph.
- **The pattern has, the studio lacks:** a row number per segment; a status per segment (not started, edited, confirmed) and a way to confirm one; a filter and search bar over source and target (S4); per-language progress; sentence-level segments (the studio pairs whole paragraphs; the entry itself records sentence/cue as the CAT grain).
- **Severity:** Medium. The only deliverable a campaign has and the core of the bilingual promise, so bilingual writers meet it often; the two-column grid matches, while the status column is missing and several invented words and controls sit in the grid.
- **One-line gap:** The source-beside-target grid is right, but it drops the row numbers and per-segment status every CAT grid shows and adds note, staleness and "keep verbatim" controls in its own words.

#### pages/editor/deliverables/DeliverablesView.tsx — Pronunciation

- **For:** the writer lists names and terms and how to say them, for whoever reads the script aloud.
- **What it shows, in order:** heading "Pronunciation" and "How this works" (`:1277`); "Add a term" and "Download CSV" (`:1279-1288`); empty, "No terms yet. Add the names this script would be read wrong without." (`:1291`); one row per term of five text boxes whose only visible labels are placeholders, "Term", "Say it like — chur-NOH-bil", "Transliteration (optional)", "IPA (optional)", "Variant (optional)", and "Remove" (`:1296-1377`).
- **Claimed precedent:** the trade's term + respelling (+ IPA) entry (research/pronunciation-guides.md, BBC Pronunciation Unit, AP), extended with transliteration. That entry grounds the fields of a printed guide; its own §A4 says production-tool precedents are "mostly a real negative result". It shows no screen. Does not hold for the layout.
- **Established pattern:** a glossary or termbase list: Crowdin's glossary (S10), "Add term" and a term with labelled fields, shown as a table with column heads, with "Upload" and "Download". Visible labels outside the field: NN/g (S18).
- **The studio has, the pattern does not:** placeholders as the only labels, which vanish once a box is filled, so a filled row is five unnamed boxes (S18 calls this harmful); "Say it like" as a field name; a worked example inside the placeholder.
- **The pattern has, the studio lacks:** column heads or visible labels; a table view; import ("Upload", S10).
- **Severity:** Medium. Few writers open it, but a filled row loses every label, a departure any of them would notice.
- **One-line gap:** Five boxes per term labelled only by placeholders that disappear, where a glossary shows a table with headings.

#### pages/editor/deliverables/DeliverablesView.tsx — Shorts export

- **For:** the writer adds the title, opening line, cover words and description to each passage marked as a Short, sees a mock of it, and downloads the list.
- **What it shows, in order:** heading "Shorts export" and "How this works" (`:1456`); "Download CSV" (`:1459`); "Each duration is counted {pace sentence}" and, with a caution, "Set your own pace" (`:1461-1471`); empty, "Nothing marked yet. Mark a section as a Short in the manuscript and it will show here." (`:1475`); per short: the section title as a jump button and its duration (`:1511-1526`), the section's text or "Nothing written in this section yet." (`:1529-1531`), "Opening line" (`:1410`), then "Title", "Cover line", "Description" (`:1414-1430`), each with its help only as a hover title ("Its first seconds.", "This short’s own title.", "Which moment is the cover, in words. The picture is made elsewhere.", "The line it is posted with. Hashtags go in here."); beside them "Preview", the section title, and a 9:16 mock with "No cover line yet", "No title yet", "No description yet" (`ShortFrame.tsx:108-129`).
- **Claimed precedent:** none ("per-surface work the feedback pass has not reached yet", `:50-52`).
- **Established pattern:** YouTube Studio's Details page for an upload (S22: "Title", "Description", "Thumbnail" …), with the preview card beside the fields; YouTube's Shorts upload (S9) did not list its fields. For a list of clips cut from one long piece: no source found.
- **The studio has, the pattern does not:** "Opening line" as a field of upload details (it is script, not metadata); "Cover line", a words-only stand-in for YouTube's "Thumbnail"; help that exists only as a hover title on the box; the page name "Shorts export" (the same list is "Shorts to cut" on Hand off); a running pace sentence under the download button.
- **The pattern has, the studio lacks:** the field order and labels match YouTube's for Title and Description; YouTube's help text sits under each field as visible text, not on hover; character counts on Title and Description (the studio's Packaging page carries caps; this page carries none).
- **Severity:** Low. Only for writers who mark Shorts; the fields match YouTube's names apart from "Opening line" and "Cover line".
- **One-line gap:** Close to YouTube's details fields, but help hides in hover titles and two fields ("Opening line", "Cover line") have no counterpart there.

#### pages/editor/deliverables/DeliverablesView.tsx — Teaser post

- **For:** the writer drafts the post that announces an episode before it airs: a description of the picture and the caption.
- **What it shows, in order:** heading "Teaser post" and "How this works" (`:1602`); "Picture" (a one-line text box) and "Caption" (a five-line box) (`:1606-1634`); "Premiere time: {date and time}" or "Premiere time: not set" (`:1636-1638`, label from `packagingProfiles.ts:373`); "Preview": a mock post with grey bars for the channel row, the caption or "No caption yet", and a 1:1 plate with the picture's words or "No picture chosen yet" (`ShortFrame.tsx:151-169`).
- **Claimed precedent:** the YouTube community post as the platform ships it, an image plus caption, 1:1 (research/episode-teaser-and-announcement-assets.md §1a, §3, quoting YouTube Help). Holds: YouTube Help (S8) confirms one message box, an image chosen from the bottom menu, and "We suggest 1:1 ratio because that's how images are shown in the feed."
- **Established pattern:** YouTube's post composer (S8).
- **The studio has, the pattern does not:** "Picture" as a text field (by design: the studio makes no images); a read-back line of the premiere time; field labels where YouTube's composer has one box with a placeholder.
- **The pattern has, the studio lacks:** "Post" and "Schedule Post" (out of scope: the studio does not publish); other post kinds (poll, quiz, video), not needed.
- **Severity:** Low. Rarely opened, and close to the platform's own post.
- **One-line gap:** Close to YouTube's post composer; the picture is a line of words by design.

#### pages/editor/deliverables/ScreenNotesView.tsx — On-screen text (lower thirds)

- **For:** the writer writes the name and role that appear over someone speaking, tied to the line of script they go with.
- **What it shows, in order:** heading "On-screen text", then "{n} entry" / "{n} entries" and "How this works" (`ScreenNotesView.tsx:137-143`); "Download CSV" (`:158`); empty, "Nothing here yet. Select the words in the script this should go with, then add it." (`:176`); a list of cards, each: the anchored words in quotes as a jump button (`:208-216`); when detached, "These words are no longer in the script. The quote above is what it said when you marked it. Check it before this is used." (`:218-221`); "Name" and "Role" boxes (`:235-258`, labels from `deliverableSpecs.ts:738-739`); "Hold on screen (seconds)", a number box whose placeholder is the default (`:270-289`), and while blank "How long it stays up. Blank uses the default 5 seconds." (`:293-296`); "Remove" (`:300-307`). Beside the list: "Preview", "For “{anchored words}”", and a 16:9 drawing with "Name" and "Role" standing in until typed (`:316-333`, `:448-459`).
- **Claimed precedent:** research/on-screen-text-and-quote-graphics.md, "the labelled-drawing/slot form … extensively confirmed there". That entry confirms what a lower third is (two lines, name and role, from Wikipedia, NBCU and StudioBinder articles, and Vizrt's stored fields); none of its sources shows an editing screen, and the drawing and slot are the studio's own as-shipped choice recorded in the entry's "As shipped" section. The in-code comment's Subtitle Edit and Premiere list-plus-preview claim (`:179-190`) is not in the cited entry. Does not hold for the screen.
- **Established pattern:** Final Cut Pro's lower third (S23): pick "Basic Lower Third", it lands at the playhead, its lines are edited in the Text inspector with the viewer as the one preview. Name and role as the two lines: the corpus's Vizrt finding (search summary only, via the corpus).
- **The studio has, the pattern does not:** a list of every lower third as a column of cards (Final Cut keeps them as clips on the timeline, one inspector at a time); "Hold on screen (seconds)" with its own explaining sentence (in Final Cut the clip's length on the timeline is the hold); "{n} entries" in the header; "For “…”" above the preview, the generated context sentence the Deliverables `Head` comment says no tool prints (`DeliverablesView.tsx:62-66`).
- **The pattern has, the studio lacks:** a template browser (Final Cut's "Titles and Generators" categories), out of scope by the studio's no-visual-design rule; editing the words on the preview itself (Final Cut: double-click in the viewer).
- **Severity:** Low. Seen by video writers who add lower thirds; the two fields match the trade's name and role, and the departures are the list form and the hold field.
- **One-line gap:** Name and role match the trade, but the list-of-cards page, the hold field and its sentence have no source that shows them.

#### pages/editor/deliverables/ScreenNotesView.tsx — Quote cards

- **For:** the writer writes a quotation to be held on screen, with who said it and where it came from, placed at a line of the script.
- **What it shows, in order:** heading "Quote cards", the entry count and "How this works" (`:137-143`); "Download the text list" (`:158`); the same empty line (`:176`); per card: the anchored words as a jump button and the detached warning (`:208-221`); "The quote", a box with placeholder "The words shown on the card" (`:366-375`); one of three lines: "Pull the source’s exact words from {material}", or "{material} records no direct quotation to pull yet. Open the source", or "Link these words to a source passage to pull its exact words. Link source passage" (`:381-406`); "Speaker" and "Source" boxes, the Source placeholder being the recorded source (`:235-258`); "Leave this blank to use the source the script already records for these words: {source}." or "The script records no source for these words. Link the passage to a material, or write the source here." (`:424-436`); the hold field and its sentence; "Remove". Beside: "Preview", "For “…”", a drawing with "Photo of {speaker}" or "Photo", the quote or "The quote goes here", the speaker and the source (`:497-512`).
- **Claimed precedent:** the same entry as above. It confirms quote + speaker + source as the trade's fields and "one editable quote field plus an optional pull-from-source" as what real tools give; it cites no tool's screen for that. Holds for the fields, not the screen.
- **Established pattern:** a title or graphic edited in an inspector with one viewer preview (Final Cut, S23). For "pull the source's exact words" from a linked reference: no source found.
- **The studio has, the pattern does not:** the three pull lines and "Open the source" / "Link source passage" links inside the card; two explaining sentences about a blank Source box; the hold field and its sentence; the export named "Download the text list", where the sibling pages say "Download CSV", "Download a readable page" and "Download the untimed draft" for the same act (`DeliverablesView.tsx:447-448`, `:688`).
- **The pattern has, the studio lacks:** editing on the preview; nothing else the sources show is missing.
- **Severity:** Low. Rarely used; the fields match the trade; the extra lines are words, not steps.
- **One-line gap:** The fields match the trade, but the card carries three kinds of source-pull sentence and a hold sentence no source shows.

#### pages/editor/deliverables/HandoffView.tsx — Editor handoff

- **For:** the writer reads, in one read-only page, the script with everything that goes over it, as the editor will get it in `editor-handoff.html`.
- **What it shows, in order:** heading "Editor handoff" with the stamp "Read only" and no help link (`HandoffView.tsx:115-119`); "The script, with what goes over it" (`:122`), empty "The script has no sections yet." (`:124`); per section: its title or "Untitled section", its text with the writer's formatting or "Nothing written in this section yet." (`:128-140`); for each shot with anything filled, a list of "Passage" “…” (plus " (detached; check the line)"), "Delivery", "Visual", "Footage type", "Source", "Notes" (`:145-189`); lines "LOWER THIRD: “{name} — {role}”" and "FULLSCREEN: “{words}” — {speaker} ({source})" (`:194-209`); then "Names and terms" (`:223`), "How to say it" ("term — respelling · IPA", `:237-244`), "Shorts to cut" ("{title} · hook: … · caption: …", `:251-259`), and "Captions" with "Untimed draft" and a numbered cue list or "There is no prose to caption yet." (`:264-287`).
- **Claimed precedent:** research/view-headers-and-standing-explainers.md, for having no per-panel help link, "alongside the shot-list and on-screen-text entries covering the views this page gathers". None of these shows a hand-off page. Does not hold.
- **Established pattern:** the two-column AV script (Celtx, S3): picture on the left, sound on the right, one row per synchronized moment, graphics and lower thirds written in the video column, optional time markers at the far left. For a read-only "report" page of a script (Final Draft's reports): no source found (Final Draft's knowledge base refused the fetch).
- **The studio has, the pattern does not:** one column, the section's whole text first and its shot facts and cues stacked under it, where the AV script sets each visual beside the words it covers; the heading "The script, with what goes over it"; lists after the script ("Names and terms", "How to say it", "Shorts to cut"); the old words "hook:" and "caption:" for fields the Shorts page now calls "Opening line" and "Description" (`DeliverablesView.tsx:1410`, `:1427`).
- **The pattern has, the studio lacks:** side-by-side columns; a time marker per row (the exported file prints each graphic's window; this page does not).
- **Found in passing (not a pattern point):** the page says it previews the file and must not disagree with it (`:83-86`, `:132-134`), yet a quote card here prints `note.anchor.quote`, the script words the card is placed at (`:204`), where the file prints the card's own quote, `note.quoteText` (`packages/core/src/deliverableExports.ts:1147-1153`), and `ScreenNotesView.tsx:481-482` says the anchor is "the POSITION, not the text". An empty lower third prints here as "LOWER THIRD: “”"; the file skips it (`deliverableExports.ts:1137`). The pronunciation list drops transliteration and variant.
- **Severity:** Medium. One node, opened to check what the editor gets; the single-column stack departs from the AV script form, and the quote-card line shows the wrong words.
- **One-line gap:** A single-column stack where the trade's AV script puts picture beside words, and its quote-card line shows the script's words, not the card's.

#### pages/editor/publish/PublishView.tsx — Hand off (the export page)

- **For:** the writer picks what goes to the next person and makes one zipped folder of files. Opened from the project bar's trailing button and File ▸ Hand off (`pages/editor/projectTreeModel.ts:425-427`), so it is on the main path.
- **What it shows, in order:** heading "Hand off", the project's title, "How this works" (`PublishView.tsx:743-753`); "Delivery language" with a select, when more than one language is catalogued (`:763-779`); when unsaved, "This document has edits you have not saved. The folder takes it as it is on screen, so those edits are in it." plus " Every other document comes from its last save." (`:798-806`); "Before you hand off" and "What’s ready" (next section); "Which documents" (only with more than one), "The whole job, or one document out of it. Each one gets its own folder inside.", a checkbox per document with its title, the tag "open", and "{Format} · about {size}" or "Still reading this one." (`:876-918`); "What goes in" with "The same choice applies to every document you hand off." or "From the document {title}." (`:921-928`); preset buttons "Editor pack", "Translator pack", "Captioner pack" (campaign: "For the client", "For the designer", "For the developer"), each with the tooltip "Tick: {items}" (`:935-955`, `publishRecipes.ts:351-377`, `:554-557`); per folder its name in code type (`01-script/`, `02-packaging/`, `03-deliverables/`, `04-working-notes/`) and label ("The script", "The packaging", "What the edit needs", "The writer’s own material", `publishRecipes.ts:73-76`); per item a checkbox, its label, the tag "yours — off unless you say so" on the writer's own material, its note or "Nothing in this yet.", and its file names joined by " · " (`:966-1003`); "Never in the folder" with "Cuts — …" and "Versions — …" (`:1009-1022`); a bar pinned to the foot: "{n} documents · {n} files · about {size} · `{folder}/` inside {name}.zip" and the button "Make the folder" ("Making it…" while working; greyed with "Tick at least one document first." or "Tick at least one thing to put in the folder first.") (`:1045-1071`); after, "{file} Your browser has it — {n} files, {size}. Where it lands is your browser's own download setting." and every path (`:1080-1091`, `shared/download.ts:44`); refused, "Nothing was written. The folder is made in one piece or not at all:" and the reasons, or "Sorry, something unexpected stopped it. Try again." (`:1095-1102`, `:721`).
- **Claimed precedent:** "Premiere's Project Manager, Resolve's Media Management, Scrivener's Compile — puts the include/exclude choice as plain checkboxes inside the one packaging surface, with the consequence shown beside them (Premiere shows the size…)" (`:63-69`). Holds for checkboxes and size (S12, S13). But every one of those is a window opened from File with one button at its foot ("Compile", "OK"); the head's own "A VIEW, not a dialog" is the studio's departure, not the sources'. The presets cite `research/film-post-production-turnover-packages.md`, a record of trade practice (each department gets a named subset), not of any screen with preset buttons. The language select cites the studio's own Translations select, which is own code. The word "Hand off" is the owner's ruling (ADR 0027), a valid Difference.
- **Established pattern:** the export or package window: Scrivener's Compile (S12), Premiere's Project Manager (S13), Google Docs' File ▸ Download (S14). InDesign's Package dialog: Adobe's help refused the fetch; no source found.
- **The studio has, the pattern does not:** a full page in the middle of the editor instead of a window; the button "Make the folder" / "Making it…" (Scrivener "Compile", Premiere "OK"); preset buttons with "Tick: …" tooltips; a "Never in the folder" block explaining what is left out; the tag "yours — off unless you say so"; every file name printed under every item; a standing unsaved-edits paragraph under the title; a summary line naming the zip and its root folder; the after-sentence "Your browser has it … Where it lands is your browser's own download setting." (the sources simply write the file); "Nothing was written. The folder is made in one piece or not at all:"; the headings "Which documents" and "What goes in".
- **The pattern has, the studio lacks:** a choice of output format (Scrivener's "Compile for": PDF, .docx, Print; Docs' file types); inside the folder the script goes out only as `teleprompter.txt` and `script.md` (`publishRecipes.ts:91-100`), with no PDF or Word, which the corpus records as a universal expectation (`research/script-export-pdf-word.md`); Word lives in a separate File ▸ Export ▸ Microsoft Word command (`publishRecipes.ts:407`), so the writer has two export places; a preview of the output (Scrivener's middle column); Cancel; Premiere's "Calculate" is replaced by a live size, which is fine.
- **Severity:** High. On the main path for every writer who hands work over; the layout (a page, not a window), the button words, the presets and the result sentences all differ from the sources in ways a writer notices, and there is no format choice.
- **One-line gap:** A long page of the studio's own words ending in "Make the folder", where export tools show one window with contents checkboxes, a format menu and one "Compile" or "OK".

#### pages/editor/publish/PublishView.tsx — "Before you hand off" and "What's ready" (the readiness report and checklist)

- **For:** before making the folder, the writer sees what would stop it, what is empty and what is being kept back, and which deliverables have anything in them.
- **What it shows, in order:** "Before you hand off" (`:814-816`); with nothing to say, "Nothing here would stop the folder being written." (`:818-820`); otherwise "Something here would stop the folder being written." or "The folder can be written. These are worth knowing first." (`:823-827`) and one plain sentence per finding (`:828-834`), the sentences from `packages/core/src/publish.ts:2335-2411`: "This document has edits you have not saved, so the folder holds its last save. Open it, choose Restore, and save.", "Nothing is ticked, so the folder would have no files in it.", "“{item}” is ticked but has nothing written in it, so no file will be made for it.", "“{item}” has something written in it and is being held back. That is the default; tick it to send it.", and the campaign's "“{section}” has nothing written in it.", "There is no “{part}” section.", "The brief’s “{field}” is empty.", "“{setup}” is set up and not paid off."; with several documents each is prefixed "{title} — " (`:515`). One refusal prints internal ids: "Format “{format.id}” does not declare Deliverable Set “{recipe.id}”." (`publish.ts:2365`). Then "What’s ready" (`:848-850`): one row per deliverable, its label and "Ready" or "Nothing written yet" (`:852-868`).
- **Claimed precedent:** "transcribes Adobe InDesign's Preflight panel — a live list of conditions, each with a plain ready/not-ready state, never a score — grounded in `reference/p8-grounding-2026-08-23.md`" (`:82-86`). The grounding quotes one line of what Preflight is for and says it is "cited generically, as before" (`p8-grounding-2026-08-23.md:80-82`); it never describes the panel. The panel (S11) is an error list, not a list of ready/not-ready conditions. Does not hold.
- **Established pattern:** InDesign's Preflight panel (S11) for the report; the GOV.UK task list (S15) for a row with a status.
- **The studio has, the pattern does not:** two lists of the same facts one above the other, and a third wording of the same fact in the checkbox notes below ("Nothing written yet", "Nothing in this yet.", "has nothing written in it"); status words "Ready" / "Nothing written yet" (GOV.UK: "Completed" / "Incomplete"); lead sentences about "the folder being written"; a finding that prints raw ids.
- **The pattern has, the studio lacks:** a count ("9 errors") or "No Errors" as the headline, shown also in the window's chrome while working (S11); findings grouped by kind; each finding linked to where it is (Preflight's page links) and an "Info" area with the problem and a "Fix" (S11); GOV.UK's whole row as a link to the task. Here no finding or row can be clicked to go to the thing it names.
- **Severity:** High. It heads the main-path Hand off page; the two stacked lists, the dead-end sentences and the raw-id refusal differ from Preflight in ways a writer notices.
- **One-line gap:** Plain sentences that name a problem but cannot take the writer to it, doubled by a second list of the same facts, where Preflight gives a count, groups and a link to each problem.

#### pages/editor/brief/BriefView.tsx — Brief

- **For:** the writer records the few lines the job is decided by (the idea, the audience, the ask), or fills them from a brief file they were sent.
- **What it shows, in order:** heading "Brief" (`BriefView.tsx:116`) and "How this works" (`:122-124`); "How long it should run is set with the script, in Properties > Inspector under Document." with "Show the runtime target" (`:128`, `pages/editor/RuntimeTargetPointer.tsx:42-46`), rendered on every brief, the campaign's included; an import row: "A brief you were sent" with the browser's file button, and "Fill the fields it names" ("Reading…" while it runs) (`:344-358`); its result: "Nothing in that file matched a field here.", "Filled {n} fields: {names}.", "Not brought across: …", "These have no field here. They are yours to place:" with " — you have already written this field" (`:359-391`); then one block per field: its label as a heading, a help sentence, and a box with an example placeholder (`:133-188`). Video fields: "The one idea", "Who it’s for", "What they should do", "The angle" (`packages/packs/src/briefProfiles.ts:171-219`), e.g. help "One sentence: the single thing this video promises. Advertising calls it the single-minded proposition." plus " It pins to the promise strip while you write." (`:152`). A choice field is a radio list whose first row is "Not decided yet", checked by default, then each choice with its help (`:279-311`). The campaign's last field carries "Mark confirmed", then "Confirmed on {date}" (`:216-237`).
- **Claimed precedent:** ADR 0026 (an ADR: does not count); the import row "transcribes this studio's own shipped import panel (`pages/library/BackCatalogueImport.tsx`)" (own code: does not count); field names from `research/brief-fields-and-document-to-form-import.md`, which says of its sources "None of these could be read in full" and gives a search composite; the confirm control from `research/scope-confirmation-and-acceptance-blocks.md` (HoneyBook). None shows a brief screen. Does not hold for the screen; the field names are fairly grounded.
- **Established pattern:** a creative brief template (Asana, Notion, Miro): no source found; the fetched pages (Notion's template page, Miro's template page) did not show the template's fields and Asana's addresses returned 404. For the form parts: GOV.UK radios (S16), file upload (S17), NN/g on labels (S18).
- **The studio has, the pattern does not:** "Not decided yet" as the first radio and selected by default, where GOV.UK puts "None of the above" / "I do not know" last after an "or" divider and says "Do not pre-select radio options" (S16); hints of one to two full sentences with "Advertising calls it …" / "The trade calls this …" asides (S16 asks for one short sentence); a runtime pointer about "the script" on every brief; a file control labelled "A brief you were sent" with a second button "Fill the fields it names" (GOV.UK: "Upload a file", "Choose file", no second button, S17); "Mark confirmed" / "Confirmed on …".
- **The pattern has, the studio lacks:** the fields the trade's briefs share beyond the four (deliverables, timing, budget, approval), per the corpus composite (search summary only, via `brief-fields-and-document-to-form-import.md` §A); left out on purpose by ADR 0026.
- **Severity:** Medium. Every project has a brief, but it is optional and short; the departures are the default-checked "Not decided yet", the long hints and the stray runtime line.
- **One-line gap:** A form of optional fields whose radios start pre-set to "Not decided yet", with long hints and a runtime line that does not belong on a brief.

#### pages/editor/sequence/SequenceView.tsx — Sequence

- **For:** in a campaign of emails, the writer sets the order, the gap in days between emails and why each is there.
- **What it shows, in order:** heading "Sequence", no help link (`SequenceView.tsx:60`); empty, "No emails yet — File > Add document starts one." (`:66-68`, noun from `packages/packs/src/sequenceProfiles.ts:53`); an ordered list, each email: its title as a button that opens it (`:76-78`), "Day {n}" when every gap above it is set (`:79-81`), for every email after the first "Days after the one before" (a number box, `:84-103`), and "Why this one is here" (a text box, `:105-117`).
- **Claimed precedent:** research/email-sequence-surfaces.md, Kit's linear list and its field "the number of days between this email and the one before it", first email only at zero. The entry says that page was "search-checked … not a direct read". Kit's own help page, fetched today (S20), shows "Send this email" with "As soon as possible" or "After a delay", and "On days". The list form holds; the field's words do not.
- **Established pattern:** Kit's Email Sequence editor (S20).
- **The studio has, the pattern does not:** "Why this one is here" (no source); "Days after the one before" (Kit: "After a delay"); "Day {n}" beside each email (Kit's list shows "Send Days"); an empty state that sends the writer to File > Add document.
- **The pattern has, the studio lacks:** "Add Email" in the list; drag to reorder and "Save Order"; the subject line and preview text for each email; "As soon as possible" for the first email; "On days"; the email's editor on the same screen; "Published" (out of scope: the studio does not send).
- **Severity:** Medium. Only campaign jobs with emails reach it, but adding and reordering, the two things a sequence list exists for, are missing here and the one invented field has no source.
- **One-line gap:** Kit's list form without Kit's "Add Email", reordering or subject lines, and with a "Why this one is here" field no tool has.

---

### Classes across the group (each shows on more than one surface above)

1. **The same act, a different word on every page.** Download buttons read "Download CSV", "Download a readable page" (Shot list), "Download the untimed draft" (Captions), "Download the text list" (Quote cards), and the folder button "Make the folder". No source uses any of the last four.
2. **One thing, two names.** "Shorts export" (node) and "Shorts to cut" (Hand off item, Editor handoff heading); "Editor handoff" (node) and "Hand to my editor" (Hand off item); "Opening line" and "Description" on the Shorts page, "hook:" and "caption:" on the Editor handoff page; the campaign's Translations blurb says "section by section" while the grid pairs paragraphs.
3. **Standing explanation sentences, although the files cite a rule against them** (`research/view-headers-and-standing-explainers.md`): the Captions blurb paragraph, the hold sentence and two source sentences on quote cards, the "Local to …" line in the Translations grid, the pace sentence on Shorts, the unsaved-edits paragraph and "Never in the folder" on Hand off, the runtime line on every Brief, and "For “…”" over the screen-note preview.
4. **Claimed precedents are research about what a thing is, not a published screen.** The shot list and translations claims rest partly on product docs that do describe a screen (StudioBinder, Boords, memoQ, Trados); the Preflight, on-screen text, pronunciation, brief, editor handoff and hand-off-presets claims do not.
5. **Nothing links to what it names.** The Hand off report, the "What's ready" rows and the Deliverables overview carry no status link to the thing that is empty or wrong, where Preflight and GOV.UK's task list make each row the way there.

---

## Part 10 — research materials and the craft panels

_Read-only audit against ADR 0237, 2026-09-25. Group: `pages/editor/materials/MaterialReader.tsx`, `pages/editor/CraftTab.tsx`, `pages/editor/IdeatePanel.tsx`, `pages/editor/CraftCardBox.tsx` (paths under `apps/studio/src`). All four sit on the frozen list in `app/precedents.test.ts` (lines 354, 362, 365; CraftCardBox is on no list) with the unit "not yet scheduled"._

_Complete: 21 surfaces._

### Claimed precedents, file by file

- **MaterialReader.tsx (lines 1–53)** cites four research entries. (1) `research-materials-and-reference-readers.md` is an audit of the owner's eleven points, built from Literature & Latte blog posts, Ulysses blog posts, third-party Notion guides and Zotero's field list. It settles single controls (the icon-only "+", the icon-only close, the pane title), not the screen. It does not hold as a pattern for the page or the pane. (2) `many-sources-on-one-research-item.md` §1–2 did fetch the MoJ "Add another" page and Zotero's own "Adding items" page, which show the control. That half holds, for the sources list only. (3) Dovetail (F25) and (4) Airstory (F7) in `copywriting-discovery-tools-of-the-trade.md` are both marked "search-summary only", and they say what the feature does ("highlights part of the text and select[s]… a new tag"), not what the screen shows. The entry itself says Airstory's writing app was retired in 2019. Neither holds under ADR 0237.
- **CraftTab.tsx (lines 94–146)** says "Method and Ideate transcribe Sudowrite's Brainstorm/Story Bible panels". The cited `craft-assistant-panels.md` quotes Sudowrite's help on what Brainstorm and Story Bible do (both AI generators) and rates the match "MIXED". The later entry `ideation-and-thinking-tools.md` §R says outright that the prompt deck "should be cited as Oblique Strategies rather than as Sudowrite's Brainstorm, which is a different mechanism wearing a similar name". Sudowrite's own Story Bible page (fetched 2026-09-25) shows a column of AI fields (Braindump, Genre, Style, Synopsis, Characters…) with Generate buttons, not a tabbed drawer. The claim does not hold. The other cited sources (Henry James, Cirillo, Borkovec, FigJam's Parking Lot, the Up-Goer Five editor, Vale, ASD-STE100) ground the craft practice, not a screen; the file says so itself for Memory ("not yet independently checked").
- **IdeatePanel.tsx (line 44)** points back to CraftTab's note and to `ideation-and-thinking-tools.md` §R and §E, which found no software to copy. That is an honest "no precedent", not a pattern.
- **CraftCardBox.tsx (line 12)** cites `craft-assistant-panels.md` for "the Inspector's own card shape". That entry says nothing about cards. The real precedent is the studio's own Inspector card, which is a studio surface, not a published pattern.

### Surfaces

#### pages/editor/materials/MaterialReader.tsx — the research page (one material, full view)

- **For:** the writer pastes a research document in, reads it, marks words in it, and sees what it is linked to.
- **What it shows, in order:** (opened from the material's row in the project tree; no header, back or close of its own)
  1. "Title" label and field, placeholder "e.g. a report or interview" (1011–1021).
  2. While a link is pending, a banner (see the linking section) (355–393).
  3. The body, a plain `<textarea>` that grows to its length; placeholder "Paste the research document here." only when empty; accessible name "[name] — the source’s text" (394–421).
  4. A bar under the whole body: "+ keyword" (`KeywordField.tsx:145`) and "Insert into the writing" (478), both greyed until words are selected, with "Select words in this source first." (539, 546) or "Put the cursor in the section that should receive the words." (`EditorPage.tsx:4005–4007`).
  5. "Sources" and its rows, then "Add another source" (883–912).
  6. "[n] keywords in this source" and the marked passages (601–655).
  7. "[n] linked passages" (684–737).
  8. "Linked to [n] sections", each a name that jumps and a "×" that unlinks (1215–1244).
- **Claimed precedent:** see above; it names controls, not this page. Does not hold.
- **Established pattern:** a research document opened in the editor, with its notes and links in a side inspector.
  - Scrivener: a Research item is an ordinary Binder document; its Inspector shows "a synopsis" and "a pane labeled Notes" under icons "above the Inspector", and Bookmarks list with "an editor directly beneath" (Literature & Latte, https://www.literatureandlatte.com/blog/working-with-notes-in-your-scrivener-projects-literature-and-latte and https://www.literatureandlatte.com/blog/use-scriveners-project-bookmarks-to-easily-access-research-files — fetched 2026-09-25).
  - Ulysses: a material sheet is an ordinary sheet, marked by "a visual marker in the sheet list" and left out of export and statistics (https://help.ulysses.app/567894-sheets-groups?kb_language=en_US — search summary only, 2026-09-25; the corpus fetched the Ulysses blog post in 2026-08-21).
  - Readwise Reader: the document in the centre, a right sidebar with a "Notebook tab", and highlights' notes and tags "in the right margin" (https://docs.readwise.io/reader/docs/faqs/highlights-tags-notes — fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - A labelled "Title" form field above the text (1012), with the invented hint "e.g. a report or interview" (1019). Scrivener and Ulysses name the item in the list, not in a field over the text. The file's own words: "a reading surface wearing a form's clothes" (760).
  - The body is plain text: no headings, no formatting, and no marks. Marked passages and linked passages are never drawn in the text (no highlight rule in `materials.css`); they appear only as lists below the body.
  - The keyword and insert controls sit under the whole body (1042–1052). On a 10,000-word paste they are far from the words selected.
  - Every list stacks below the text on the page itself (1054–1086, 1215) instead of in a side panel or margin.
  - The word "source" means the material in "Select words in this source first." (539) and "keywords in this source" (603), while "Sources" (883) is the citation list inside it. One word, two things.
- **The pattern has, the studio lacks:** highlights shown in the text; the annotations in a side panel or margin, in reading order (Readwise's Notebook tab, Dovetail's highlights tab); a notes field kept beside the document (Scrivener's Notes pane); a way to bring a file in (Scrivener's File ▸ Import, per the corpus entry §1). (The way back is the project tree, as for the other project views; not counted.)
- **Severity:** High. This is where every research document is read and marked, and the page reads as a form with lists under it; a writer who marks a passage cannot see the mark in the text.
- **One-line gap:** the page is a form with a plain text box and lists below it, where the pattern is a document with its marks in the text and its notes in a side panel.

#### pages/editor/materials/MaterialReader.tsx — the Materials pane beside the writing

- **For:** the writer reads (and edits) research beside the draft without leaving it.
- **What it shows, in order:**
  1. A drag edge, "Resize materials pane" (1501–1509).
  2. Header: "Materials" (1511); three chips "All" · "Used" · "Unused", a radio group named "Show sources" (1371–1375, 1516–1522); an icon "+" named "Add material" (1531–1535); an icon chevron named "Close the materials pane" (1544–1551).
  3. While a link is pending: "Linking from the script", the quote, "Select the words in the source that those words rest on, then link them." and "Cancel" (1559–1572). The full page says "in this source" (362); the pane says "in the source" (1566).
  4. Empty project: "No materials yet — research you add appears here to read beside the script." and a "+" (1574–1584). Empty filter: "No sources are used yet." or "Every source is used." (1587).
  5. One row per material: a chevron button (its name is the material's name, 1322), the name as text (double-click to rename; the field is named "Title", placeholder "e.g. a report or interview", 1327–1344), and a stamp "Used" or "Unused" with a hover title "The Materials panel filters to what you have drawn on and what you have not, with a count." (1259–1260, 1345–1347).
  6. Each open row: the whole field stack less the Title (body, keyword bar, Sources, keywords, linked passages; 1603–1630), a "Link selection" button under the body while a link is pending (424–436), then "Open in full" (1636).
- **Claimed precedent:** the corpus audit (Scrivener's Copyholder, Google Docs' comment toggle, VS Code's panel title, Final Cut's filter). It settles the "+", the close icon and the title; it never recorded the pane's layout. Holds for those three controls only.
- **Established pattern:** a reference document pinned beside the draft (Scrivener's Copyholder), or a list of references with one open below it (Scrivener's Inspector Bookmarks).
  - Scrivener Copyholder: one document per copyholder; "x" "at the right of the copyholder's header bar"; an icon to open it in a Quick Reference window; right-click the header for its side and "Recent" (https://www.literatureandlatte.com/blog/use-copyholders-to-extend-the-scrivener-editor — fetched 2026-09-25).
  - Scrivener Project Bookmarks: a list, and a click shows the item "in the pane below the bookmark list"; a "…" menu with "Add Internal Bookmark" (https://www.literatureandlatte.com/blog/use-scriveners-project-bookmarks-to-easily-access-research-files — fetched 2026-09-25).
  - Final Cut Pro: a "Filter pop-up menu" with "All Clips", "Hide Rejected", "Unused" and others, and used clips marked by an orange line under the clip (https://support.apple.com/guide/final-cut-pro/find-clips-and-projects-ver65764b45/mac and https://support.apple.com/guide/final-cut-pro/lines-marking-event-clips-ver3bf664ce4/mac — search summary only, 2026-09-25). For the rows: GOV.UK's accordion, whose "heading button includes… heading text, summary line… 'show' or 'hide'", with "Show all sections" (https://design-system.service.gov.uk/components/accordion/ — fetched 2026-09-25), and the WAI-ARIA accordion, "The title of each accordion header is contained in an element with role button" (https://www.w3.org/WAI/ARIA/apg/patterns/accordion/ — fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - An accordion of every material, any number open at once, each a full editor with its own lists (1590–1639). Scrivener shows one document per copyholder, or one bookmark below its list.
  - The name sits outside the toggle, so clicking the name does nothing and double-click renames (1316–1344). In both accordion sources the title is the button.
  - A "Used" filter (1373). Final Cut offers "All Clips" and "Unused", and shows use as a line on the clip, not a word on every row. The filter is chips, not Final Cut's pop-up menu.
  - The hover title on the stamp (1260) describes a "Materials panel" and "a count"; the dock's Materials section is gone (file comment, 92–96) and the pane shows no count.
  - Materials are called "sources" in "Show sources", "No sources are used yet." and "Every source is used." (1517, 1587), while "Sources" inside each material is the citation list (883).
  - "beside the script" (1500, 1577) and "Linking from the script" (1561): the file's own note says "the script" belongs to the video type and uses "the writing" instead (448–450).
  - "Open in full" as a link at the foot of each open material (1631–1637); Scrivener's equivalent is an icon in the header.
- **The pattern has, the studio lacks:** one reference at a time with a header bar and its own close; "Show all sections" / "Hide all sections"; a choice of side; a recent list.
- **Severity:** High. It is the main way to read research beside the draft, and its shape (a stack of full editors, a filter nobody else has) and its words differ in ways a writer sees at once.
- **One-line gap:** the pane is a stack of editable accordions with a three-way filter, where the pattern pins one reference beside the draft with a header and a close.

#### pages/editor/materials/MaterialReader.tsx — the sources list inside a material

- **For:** the writer records where the material came from, one line per source.
- **What it shows, in order:** "Sources" (883); per row a text field, placeholder "Link or citation", named "Source [n] of [m]" (814–832), then three icon buttons named "Move source [n] of [m] up", "…down" and "Remove source [n] of [m]" (833–860); then "Add another source" (906–912). Shift-Enter in a row adds a row (826–831). With no sources: the heading and the button only.
- **Claimed precedent:** MoJ "Add another" and Zotero's Creator rows, from `many-sources-on-one-research-item.md`. Holds: both pages were fetched and do show this control.
- **Established pattern:** "Add another".
  - MoJ Design Patterns, Add another: a legend per group such as "Participant 1", a button "Remove participant 1" in each group, one "Add another participant" after the last; no reorder; "Do not use… to collect lengthy or complex data" (https://design-patterns.service.justice.gov.uk/components/add-another — fetched 2026-09-25).
  - Zotero, Creator rows: "the plus button at the end of the last creator field", "the minus button at the end of the creator field", reorder "by clicking a creator field label and selecting 'Move Up' or 'Move Down'", and "Shift-Enter/Return" for a new row (https://www.zotero.org/support/adding_items_to_zotero — fetched 2026-09-25).
- **The studio has, the pattern does not:** two always-shown chevron buttons per row for reorder (837–851); MoJ has no reorder and Zotero hides it in a menu on the row's label. Remove is an icon (855–858), where MoJ has the text button "Remove [item] [n]". The placeholder "Link or citation" (819) is not from either source.
- **The pattern has, the studio lacks:** MoJ's visible number on each row (the studio keeps it in the accessible name only; 806–811 explain why); MoJ shows one empty row to start.
- **Severity:** Low. Seen only when adding sources, and close to the pattern; the reorder buttons and icon remove are small departures.
- **One-line gap:** close to "Add another", but with always-shown move buttons and an icon remove where the sources use a menu and a worded button.

#### pages/editor/materials/MaterialReader.tsx — keywords on a passage, and "Insert into the writing"

- **For:** the writer tags words in a source with a keyword, finds them again, and puts them into the draft with their citation.
- **What it shows, in order:**
  1. Under the whole body: "+ keyword" (`KeywordField.tsx:145`), which opens a field "Keyword…" with suggestions (125); if the exact same words were marked before, their keywords as chips with "×" (521–523, `KeywordField.tsx:100–115`); then "Insert into the writing" (478). Greyed: "Select words in this source first." (539, 546).
  2. Below Sources: "[n] keywords in this source" (603); per keyword, sorted A to Z (587), a small heading with the keyword (607–609); per passage the quote in curly quotes (613), a state line "Attached" or "Detached", plus " · Linked to the script" (614–617), and three buttons "Go to the words" (626), "Insert into the writing" (478) and "Remove keyword" (647). Greyed insert on a lost passage: "These words are not in the source any more." (637).
- **Claimed precedent:** Dovetail and Airstory, both search summary only and describing what the feature does. Does not hold.
- **Established pattern:** highlight and tag a selection, then list the highlights beside the text.
  - Dovetail: "select a section of text… and select Highlight from the action menu", then "Tag"; highlights appear in "the highlights tab" of the right sidebar "in the order that they appear on your data", and clicking one "scrolls to that section" (https://docs.dovetail.com/help/highlights — fetched 2026-09-25).
  - Readwise Reader: highlight, then "T to tag the highlight or N to add a note"; on mobile "the annotation bar that appears when the highlight is selected"; notes and tags "in the right margin" (https://docs.readwise.io/reader/docs/faqs/highlights-tags-notes — fetched 2026-09-25).
  - Zotero reader: a colour popup on the selection; "click the annotation and click 'Show on Page'"; "Add to Note" adds "both an annotation and a citation" (https://www.zotero.org/support/pdf_reader — fetched 2026-09-25).
- **The studio has, the pattern does not:**
  - The controls are one fixed bar under the whole text (526–552), not a menu at the selection.
  - The marked words are not shown in the text at all; to see a passage's keywords in place the writer must select exactly the same range again (521–523).
  - The list is grouped by keyword, A to Z (579–587), not in reading order.
  - "Attached" / "Detached" on every row (615) and " · Linked to the script" (616) are invented states; "Go to the words" (626) where Zotero says "Show on Page"; "Insert into the writing" (478) where Zotero says "Add to Note" and also allows a drag.
- **The pattern has, the studio lacks:** the highlight drawn in the text; a highlight without a tag (Dovetail); a note on a highlight (Readwise's N); a selection menu; a sidebar list that follows the text.
- **Severity:** High. Marking passages is a core act of reading research, and a writer marks words and then sees nothing change in the text.
- **One-line gap:** keywords are added from a bar under the text and never shown on the words, where every source highlights in place and lists the highlights beside the text in order.

#### pages/editor/materials/MaterialReader.tsx — linking words in the draft to words in a source

- **For:** the writer ties a phrase in the draft to the exact words in a source it rests on, and follows the link either way.
- **What it shows, in order:**
  1. The writer selects words in the draft and runs "Link source passage" (`app/commands.ts:1291`).
  2. The material shows a banner: "Linking from the script" (357), the draft's words in quotes (359), "Select the words in this source that those words rest on, then link them." (362), "Link selection" (greyed until a selection) and "Cancel" (375, 389). In the pane the banner sits once at the top with only "Cancel" (1559–1572), and each open body gets its own "Link selection" (424–436).
  3. The list: "[n] linked passages" (686); per link "In this source" and its quote, "In the script" and its quote (691–698); "Source attached" / "Source detached" · "Script attached" / "Script detached" (701–704); "Go to the script" (712), "Reattach source" (full page only, when the source end is lost; needs a new selection) (714–724), and "Unlink" (731).
  4. On the full page only, the coarse link: "Linked to [n] sections", each name a jump and "×" to unlink (1215–1244).
- **Claimed precedent:** none beyond ADR 0020 and the corpus audit. Does not hold.
- **Established pattern:** no published screen found for a two-step "select in the draft, then select in the source" link with a pending banner. Nearest: Zotero's annotation with a citation, which goes back with "Show on Page" (https://www.zotero.org/support/pdf_reader — fetched 2026-09-25), and LiquidText's "a single tap can show those relationships and original context" (https://www.liquidtext.net/ — fetched 2026-09-25, a marketing page that does not show the screen).
- **The studio has, the pattern does not:** a pending mode that spans two surfaces with its own banner; the states "attached" / "detached" for both ends; "Reattach source"; the words "rest on", "Linking from the script" and "the script" in a type-neutral studio (see the pane section).
- **The pattern has, the studio lacks:** the link shown on the words at both ends, clickable in the text; a single act (Zotero's drag or "Add to Note") rather than a two-surface mode.
- **Severity:** Medium. Fewer writers link exact passages, but the steps and words are the studio's own from start to end.
- **One-line gap:** no product shows this two-step link; the nearest (Zotero) makes it one act and shows the link on the words.

#### pages/editor/CraftTab.tsx — the Craft drawer and its three tabs

- **For:** the writer opens optional craft tools beside the draft.
- **What it shows, in order:** the right dock's tabs "Inspector" · "Version history" · "Craft" (`PropertiesPanel.tsx:48–52`); inside Craft a second tab strip "Method" · "Ideate" · "Memory" (151–155, 1241–1248); then the open tab's panel (1250–1293). Ideate shows "Opening…" while its code loads (1272). The open tab and open method are remembered (184, 221–245).
- **Claimed precedent:** Sudowrite's Brainstorm and Story Bible. Does not hold (see the top of this file).
- **Established pattern:** an inspector with panes chosen by a row of tabs or icons at its top.
  - Scrivener's Inspector: panes chosen by icons "above the Inspector", "the leftmost" being Notes (https://www.literatureandlatte.com/blog/working-with-notes-in-your-scrivener-projects-literature-and-latte — fetched 2026-09-25).
  - Apple HIG, Tab views: "Use a tab view to present closely related areas of content", "Avoid providing more than six tabs", "use nouns or short noun phrases for tab labels" (https://developer.apple.com/design/human-interface-guidelines/tab-views — fetched 2026-09-25, from its JSON).
- **The studio has, the pattern does not:** tabs inside a tab (dock tab "Craft", then "Method · Ideate · Memory"); "Ideate" is a verb where HIG asks for nouns; the three names are the roadmap's words (73–75), not a product's. The three tabs are not "closely related areas" in HIG's sense: Method holds structure checklists and rules, Ideate prompts, Memory notes and saved lines.
- **The pattern has, the studio lacks:** one level of pane choice.
- **Severity:** Medium. The drawer is optional, but every writer who opens it meets two levels of tabs and three invented names.
- **One-line gap:** a second tab strip inside a dock tab, with invented names, where the pattern is one row of noun-labelled panes.

#### pages/editor/CraftTab.tsx — Method: the list of methods

- **For:** the writer picks a structure, a copy formula or the constraints to lay over the piece.
- **What it shows, in order:**
  1. Only when the brief has a reader-awareness or sophistication rung chosen: one line per rung, the move and its basis, with no heading (319–333).
  2. A list of row buttons, three lines each: the name, one line of what it does, and the credit (398–407). The rows are the project type's (293–308): for a video, "Act-structure ruler", "15-beat sheet", "Scene intention / obstacle card"; for a campaign the copy formulas ("Attention, interest, desire, action", "Problem, agitate, solve" and more; `packages/core/src/copyScaffolds.ts:227–361`).
  3. A last row "Constraints", "Rules you set yourself for this piece. Nothing is blocked; where the writing crosses one, Findings says so." (412–420).
  4. Opened: "‹ All methods" (634–636, 650–652), the name as heading (653), the credit (655), then the instrument.
- **Claimed precedent:** Sudowrite's Story Bible. Does not hold.
- **Established pattern:** a list that leads to a detail view, with a back control at the top.
  - Apple HIG, Lists and tables: "Keep item text succinct so row content is comfortable to read"; a disclosure indicator "reveals the next level in a hierarchy" (https://developer.apple.com/design/human-interface-guidelines/lists-and-tables — fetched 2026-09-25, from its JSON).
  - The back control at top left is already recorded in the corpus (`research/sub-surfaces-and-the-way-back.md`, Apple, Microsoft, Material); not re-fetched.
- **The studio has, the pattern does not:** a third line of credit on every row, often long (for example "After Snyder. The beat names here are plain descriptions written for this tool, not a published set."; `craftCatalogue.ts`); no chevron to show a row opens; an unlabelled ladder note above the list; "‹ All methods" as a link with a typed "‹".
- **The pattern has, the studio lacks:** a disclosure chevron on each row; short rows.
- **Severity:** Low. Optional and close to list-then-detail; the differences are row length and missing chevrons.
- **One-line gap:** a list-then-detail as the pattern has it, but with long three-line rows and no chevron.

#### pages/editor/CraftTab.tsx — the act-structure ruler

- **For:** the writer sees where act breaks fall in the piece by word count.
- **What it shows, in order:** chips "2 acts" to "5 acts" in a group named "Acts" (443–451); if empty, "Nothing written yet. The ruler measures words, so it has nothing to measure." (453–456); a bar of one span per section, hover "[title] — [n] words", with act marks (459–480); rows "Act 1" "starts the piece", then each break "at [n]% — inside [section]" (482–501); "[n] words measured." (505–507).
- **Claimed precedent:** none named beyond Sudowrite. Does not hold.
- **Established pattern:** no published screen found that lays act breaks over a draft by its share of words. The nearest checked, Final Draft's Beat Board, is cards on a board ("virtual index cards or sticky notes") and the page "does not mention… act markers" (https://www.finaldraft.com/blog/how-to-use-final-draft-the-beat-board — fetched 2026-09-25). The chips fit Apple HIG's segmented control, "a single choice from among a set of options", "Use nouns or noun phrases for segment labels" (https://developer.apple.com/design/human-interface-guidelines/segmented-controls — fetched 2026-09-25, from its JSON).
- **The studio has, the pattern does not:** the whole instrument; the words "starts the piece", "inside", "words measured".
- **The pattern has, the studio lacks:** not applicable.
- **Severity:** Low. Video type only, pulled on purpose, read-only.
- **One-line gap:** no product shows this ruler; its chips follow the segmented-control pattern.

#### pages/editor/CraftTab.tsx — the 15-beat sheet

- **For:** the writer ticks the story beats the piece already has.
- **What it shows, in order:** "[n] of 15 ticked" (529–531); fifteen checkbox rows, each the beat's name with where it falls ("at 0%", "1–10%"), then one line of what it is for (532–555). Names such as "First image", "The thing that disturbs it", "The middle turn" (`craftCatalogue.ts`, BEAT_PROSE).
- **Claimed precedent:** none beyond Sudowrite; the beats are credited "After Snyder".
- **Established pattern:** in the one beat tool checked, a beat is a card the writer writes: "double click on the Beat Board" for "a new, blank beat", colour it, join beats with "Flow Lines" (Final Draft, https://www.finaldraft.com/blog/how-to-use-final-draft-the-beat-board — fetched 2026-09-25). No source found for a beat checklist. Apple HIG allows a bare "editable checklist" (https://developer.apple.com/design/human-interface-guidelines/toggles — fetched 2026-09-25, from its JSON).
- **The studio has, the pattern does not:** beats as ticks, with no place to write what the beat is in this piece and no tie to a section; the count "ticked".
- **The pattern has, the studio lacks:** a card per beat that the writer fills and moves.
- **Severity:** Low. Video type only and optional.
- **One-line gap:** beats are ticked, where the beat tools have the writer write each beat on a card.

#### pages/editor/CraftTab.tsx — the scene intention / obstacle card

- **For:** the writer notes, per section, who wants what and what stands in the way.
- **What it shows, in order:** the selected section's title (574–576); "Who wants what", a two-line field, placeholder "She wants the letter back." (577–587); "What blocks it", placeholder "Her brother burned it." (588–598); with no section, "No section selected. Click a section to fill in its card." (601); "[n] of [m] sections have a card." (603–607).
- **Claimed precedent:** none beyond Sudowrite. Does not hold.
- **Established pattern:** notes that follow the selected document, in the inspector. Scrivener's Inspector holds "a synopsis of the file or folder you have selected in the Binder" and Notes that "stay attached to that specific file or folder" (https://www.literatureandlatte.com/blog/working-with-notes-in-your-scrivener-projects-literature-and-latte — fetched 2026-09-25).
- **The studio has, the pattern does not:** two fixed named questions with sample fiction as placeholders; the fields live under Craft ▸ Method rather than with the section's other fields in the Inspector tab; the count line.
- **The pattern has, the studio lacks:** nothing large; the per-selection shape matches.
- **Severity:** Low.
- **One-line gap:** a per-section note as Scrivener has it, but two fixed questions, and in the Craft drawer instead of the Inspector.

#### pages/editor/CraftTab.tsx — a copy formula as a checklist

- **For:** a copywriter ticks the steps of a published formula (for example "Attention, interest, desire, action") as the copy covers them.
- **What it shows, in order:** after the heading and credit, "[n] of [m] ticked" (349–351); one checkbox row per step, the step's name and one line of note (352–369).
- **Claimed precedent:** none beyond Sudowrite; the formulas are credited per row.
- **Established pattern:** no source found for a non-AI tool that shows a copy formula as a checklist. Nearest: Apple HIG's "editable checklist" (https://developer.apple.com/design/human-interface-guidelines/toggles — fetched 2026-09-25).
- **The studio has, the pattern does not:** the instrument itself; the word "ticked".
- **The pattern has, the studio lacks:** not applicable.
- **Severity:** Low. Campaign type only, optional.
- **One-line gap:** a plain checklist, which is a standard control, for a use no product was found to show.

#### pages/editor/CraftTab.tsx — Constraints and wording rules

- **For:** the writer sets rules for the piece (a sentence cap, words to avoid, every sentence a question) or for the whole job (words not to use, what to say instead, and why); crossings show in Findings.
- **What it shows, in order:**
  1. "‹ All methods", "Constraints" (634–637).
  2. Four checkbox rows, each a name, one line and a credit (738–756): "A cap on the sentence", "Words you are avoiding", "Every sentence a question", "Words you say instead" (`craftCatalogue.ts`, CONSTRAINT_PROSE).
  3. When on: a number field labelled "words a sentence" (758–771); or "One word or phrase a line" (773–786); or the wording rules (788–794).
  4. Each wording rule, a boxed group titled "Instead of "[word]"" or "A new rule" (855): "Words you do not use, one a line" (857), "Say instead" (867), "Why" (876), "Changed [date]" (887), and a link "Delete "[word]"" or "Delete this rule" (895); then "Add a rule" (906).
  5. While any is on: "One constraint is on. Where the writing crosses one, it is listed in Findings under Constraints." (802–807).
- **Claimed precedent:** the Up-Goer Five editor for the posture, Vale and ASD-STE100 for the rules. They ground the idea; none shows this screen.
- **Established pattern:** a settings list of checkboxes with dependent fields under them, and a style-rule record that pairs a word with the one to use.
  - Apple HIG, checkboxes: "Use a checkbox instead of a switch if you need to present a hierarchy of settings", with indentation to "show dependencies" (https://developer.apple.com/design/human-interface-guidelines/toggles — fetched 2026-09-25).
  - Vale's substitution rule "associates a string with a preferred form" and reports "Consider using 'plenty' instead of 'abundance'" (https://docs.vale.sh/checks/substitution — fetched 2026-09-25). It is a config file, not a screen.
  - Writer.com's style guide and Grammarly Business's style guide are the product screens for this; the corpus has them only as search summaries (`research/copywriting-deliverables-and-tools.md` §2.4). No published screen was read this pass.
- **The studio has, the pattern does not:** a long credit on every rule (for example Perec's lipogram, Powell's novel of questions); a "Why" field and a "Changed" date on each rule; a delete link that quotes the word; one rule ("Words you say instead") that holds for the whole job while the others hold for this document, told only in its one-line summary.
- **The pattern has, the studio lacks:** no product screen was found to compare against.
- **Severity:** Medium. Few writers open it, but the layout, the steps and the words are almost all the studio's own.
- **One-line gap:** a checkbox settings list is standard, but the rules, their fields and their words come from no product screen.

#### pages/editor/CraftTab.tsx — Memory: "Why you started"

- **For:** the writer writes down why they began, to read later when the draft wanders.
- **What it shows, in order:** a card "Why you started" (935); the credit "After Henry James’s “germ” — …" (936); a three-line field whose placeholder is the summary "The note you write at the beginning and read when the draft has wandered." (937–945); "Written [date]" and " · rewritten [date]" (946–951).
- **Claimed precedent:** Scrivener's Document Notes and Ulysses' material sheets, via the craft-instruments entry. Holds for the shape.
- **Established pattern:** a notes pane kept beside the manuscript. Scrivener: "a pane labeled Notes" in the Inspector (https://www.literatureandlatte.com/blog/working-with-notes-in-your-scrivener-projects-literature-and-latte — fetched 2026-09-25).
- **The studio has, the pattern does not:** one note with one fixed purpose and a literary credit; the written and rewritten dates.
- **The pattern has, the studio lacks:** nothing large.
- **Severity:** Low.
- **One-line gap:** a notes box as Scrivener has it, narrowed to one purpose with a credit.

#### pages/editor/CraftTab.tsx — Memory: "Parked worries"

- **For:** the writer writes a worry down in one line and keeps writing, then deals with it at the end.
- **What it shows, in order:** a card "Parked worries" (1002); the credit about the parking lot, Cirillo and Borkovec (1003); a one-line field named "Parked worries", placeholder "What is nagging you?", Enter adds (1004–1019); "Park it" (1020–1022); a list of rows, each a checkbox (settled) and the worry, and a link "Let it go", named "Let this worry go: [text]" (1024–1053). Edit ▸ "Park a worry" (`app/commands.ts:1404`) opens it with the caret in the field.
- **Claimed precedent:** FigJam's Parking Lot template and Cirillo's sheet. FigJam's template is "a color-coded grid" of notes on a board (https://www.figma.com/templates/parking-lot-ideas/ — fetched 2026-09-25), not this list. Does not hold for the screen.
- **Established pattern:** a to-do list. TodoMVC's spec: "Pressing Enter creates the todo, appends it to the todo list, and clears the input"; "Clicking the checkbox marks the todo as complete"; "Hovering over the todo shows the remove button"; a count "0 items, 1 item, 2 items"; "Clear completed" (https://github.com/tastejs/todomvc/blob/master/app-spec.md — fetched 2026-09-25).
- **The studio has, the pattern does not:** the verbs "Park it" and "Let it go"; a tick that means "settled"; a credit caption.
- **The pattern has, the studio lacks:** the count of open items; "Clear completed".
- **Severity:** Low.
- **One-line gap:** a to-do list in shape, with its own verbs and no count.

#### pages/editor/CraftTab.tsx — Memory: saved lines and the line that comes back

- **For:** the writer keeps lines they like, and the studio shows one back now and then from other work.
- **What it shows, in order:** "Lines you kept" (1113); "Save the selected line", a full-width button (1114–1122); a card "From what you have written for [slot]" (1125) or "From something you wrote before" (1139), each with the line as a quote, where it came from ("Untitled" if none) and "Show another" (1126–1150); "Saved lines" (1153); empty, "Nothing saved yet. Select a line you like and save it — it will come back to you while you are writing something else." (1154–1158); else rows of the line, "[document] · [date]" and "Forget", named "Forget this line: [text]" (1160–1181).
- **Claimed precedent:** a reading-list pattern, "not yet independently checked" (the file's own words, 95–97), and `ideation-and-thinking-tools.md` §C for the scoped pool. §C fetched Readwise and Obsidian, so it holds for the idea of resurfacing, not for this layout.
- **Established pattern:** resurfaced highlights, one card at a time.
  - Readwise Daily Review: one highlight per card with its source; "Discard" and "Keep", plus "Tag", "Favorite", "Edit", "Note", "Share"; arrows to move on (https://docs.readwise.io/readwise/docs/faqs/reviewing-highlights — fetched 2026-09-25).
  - Obsidian Random note: a dice icon in the ribbon, "Open random note" (https://obsidian.md/help/plugins/random-note — fetched 2026-09-25).
- **The studio has, the pattern does not:** two headings for one set of lines ("Lines you kept" and "Saved lines"); the save button in the drawer, not at the selection; "Show another" where Readwise moves on with arrows; "Forget" where Readwise says "Discard".
- **The pattern has, the studio lacks:** a way to open the line where it was written (Readwise reaches "the original source"; the studio's rows do not jump); Keep.
- **Severity:** Low. Optional, and close to Readwise's card in spirit.
- **One-line gap:** the resurfaced card follows Readwise loosely, but the same lines carry two headings and cannot be opened where they came from.

#### pages/editor/IdeatePanel.tsx — Ideate: "The obvious takes"

- **For:** before writing, the writer lists the five obvious angles so as to move past them.
- **What it shows, in order:** a card "The obvious takes" (160); the credit "After Sullivan’s rule for advertising creatives…" (161); five numbered one-line fields "1" to "5", named "Obvious take [n]" (162–178); "[n] of 5 written" (179–181). It is the first card in Ideate (225).
- **Claimed precedent:** the craft-instruments entry, which found the practice (Sullivan, Osborn) and no software form.
- **Established pattern:** no source found for a fixed set of numbered slots for obvious ideas in any product. Nearest: a numbered list of fields, as in MoJ's "Add another" legends "Participant 1" (https://design-patterns.service.justice.gov.uk/components/add-another — fetched 2026-09-25), but fixed at five.
- **The studio has, the pattern does not:** the instrument; "written" as the count word.
- **The pattern has, the studio lacks:** not applicable.
- **Severity:** Low.
- **One-line gap:** no product shows this; it is five plain numbered fields.

#### pages/editor/IdeatePanel.tsx — Ideate: "Draw a prompt"

- **For:** the writer draws one prompt card when stuck.
- **What it shows, in order:** a card "Draw a prompt" (227); the prompt's text (228–230); "Draw another" (231–237).
- **Claimed precedent:** none to transcribe (corpus §R); the corpus names Oblique Strategies as its ancestor.
- **Established pattern:** Oblique Strategies online: one card on the page and "Click here for a new pick" (http://stoney.sb.org/eno/oblique.html — fetched 2026-09-25).
- **The studio has, the pattern does not:** "Draw another" for "a new pick"; nothing else.
- **The pattern has, the studio lacks:** nothing.
- **Severity:** Low.
- **One-line gap:** matches the one-card deck; only the button's words differ.

#### pages/editor/IdeatePanel.tsx — Ideate: "A lens over your words"

- **For:** the writer holds a few angles over a line of their own and looks at it differently.
- **What it shows, in order:** a card "A lens over your words" (240); the selected line as a quote, or the section's first line (241–245), else "Select a line in your page (or click into a section), then take a lens." (246–248); a list of lens texts (250–256); "Other lenses" (257–270).
- **Claimed precedent:** none to transcribe (corpus §R).
- **Established pattern:** no source found. Nearest: the Oblique Strategies card above, which shows one card and is not held over the writer's words.
- **The studio has, the pattern does not:** several lenses at once over a quoted line; "take a lens" and "your page" in the empty text.
- **The pattern has, the studio lacks:** not applicable.
- **Severity:** Low.
- **One-line gap:** no product shows this; the nearest deck shows one card and no quoted line.

#### pages/editor/IdeatePanel.tsx — Ideate: "Two cards together"

- **For:** the writer gets a random tone and form and writes a paragraph that is both.
- **What it shows, in order:** a card "Two cards together" (273); the two words joined by "×" (274–280); "Write one paragraph that is both." (281); "Shuffle" (282–284).
- **Claimed precedent:** the corpus names the morphological box (a method guide, not a screen).
- **Established pattern:** no source found for a software screen. Nearest: the one-card deck above.
- **The studio has, the pattern does not:** the whole card; the verb "Shuffle".
- **The pattern has, the studio lacks:** not applicable.
- **Severity:** Low.
- **One-line gap:** no product shows this; and its redraw button uses a fifth word for the drawer's one "draw again" act (see the class note below).

#### pages/editor/IdeatePanel.tsx — Ideate: "Ways into a subject"

- **For:** the writer picks a named method (questions, a procedure) and works through it against the subject.
- **What it shows, in order:** a card "Ways into a subject" (287); three subheadings, each over a list of row buttons (name, one line, credit): "Questions to put to it", "Something to do with it", "A way of working through it" (296–301). Opened, inside the same card: "‹ All ways in" (101–103), the name (104), the credit (106), the steps as a numbered or plain list of a term and its question (90–97, 110–114); for sets run in pairs, "Two of them together", two terms joined by "×", "How does each of these bear on the other?" and "Another pair" (115–134).
- **Claimed precedent:** none to transcribe (corpus §E, §R: no tool ships these sets). The list reuses the Method picker's shape.
- **Established pattern:** list then detail, as for Method: Apple HIG, a disclosure indicator "reveals the next level in a hierarchy"; "Keep item text succinct" (https://developer.apple.com/design/human-interface-guidelines/lists-and-tables — fetched 2026-09-25).
- **The studio has, the pattern does not:** the list-then-detail runs inside one card, with four other cards above it; nineteen three-line rows (the catalogue's size, IdeatePanel 27–28); a second back label, "‹ All ways in", beside Method's "‹ All methods".
- **The pattern has, the studio lacks:** a disclosure chevron on rows; short rows.
- **Severity:** Low.
- **One-line gap:** a list then a detail, but nested inside a card among other cards, with long rows.

#### pages/editor/CraftCardBox.tsx — the card that holds each craft instrument

- **For:** groups one instrument under its title in the drawer.
- **What it shows, in order:** a section named by its title (for screen readers, `aria-label`) and the same title as a visible heading, then the instrument (15–21).
- **Claimed precedent:** `craft-assistant-panels.md`, "the Inspector's own card shape". The entry does not mention cards. Does not hold; the real source is the studio's Inspector card (`ed-insp-card`).
- **Established pattern:** a titled box. Apple HIG: "A box creates a visually distinct group of logically related information and components", "A box can also include a title"; "Adding nested boxes… can make your interface feel busy" (https://developer.apple.com/design/human-interface-guidelines/boxes — fetched 2026-09-25, from its JSON).
- **The studio has, the pattern does not:** nothing in the component. In use, Memory mixes boxed cards with loose headings and a loose button between them (1106–1153), and Ideate runs a whole list-then-detail inside one box (287–304).
- **The pattern has, the studio lacks:** nothing.
- **Severity:** Low.
- **One-line gap:** a titled box as HIG describes it; the drift is in how the panels mix boxed and unboxed parts.

### Classes that cut across the group

- **Invisible marks.** The research body is a plain textarea (MaterialReader 114–122, 394–421), so neither keyword marks nor passage links are ever drawn on the words. Every reading pattern checked (Readwise, Dovetail, Zotero, Kindle) shows them in the text. This one choice drives the High ratings on the research page and on keywords.
- **"Source" means two things.** The material is "this source" (362, 539, 603, 637, 692), "sources" (1517, 1587) and "Source attached" (702); the citation list inside it is also "Sources" (883, 911).
- **"The script" in a type-neutral studio.** "Linking from the script", "In the script", "Go to the script", "Linked to the script", "beside the script" (357, 616, 696, 712, 1500, 1561, 1577), while the same file says "the script" belongs to the video type and uses "the writing" (448–450, 478).
- **One act, five words.** Drawing again is "Draw another" (IdeatePanel 236), "Other lenses" (269), "Shuffle" (283), "Another pair" (131) and "Show another" (CraftTab 1133, 1148).
- **Credit captions everywhere.** Every method, rule, instrument and set carries a credit line under its name (ADR 0004). No pattern source shows this; it is a studio rule, so under ADR 0237 it belongs in each record's Differences table with ADR 0004 named.
- **Controls far from the selection.** "+ keyword", "Insert into the writing" (under the whole source) and "Save the selected line" (in the drawer) all act on a selection from somewhere else; the patterns put these acts on the selection (Dovetail's action menu, Readwise's annotation bar, Zotero's popup).

### Sources fetched this pass (2026-09-25)

Scrivener Copyholder, Project Bookmarks and Notes (literatureandlatte.com blog); Readwise Reader highlights/tags/notes and Readwise Daily Review (docs.readwise.io); Dovetail Highlights (docs.dovetail.com); Zotero Adding items and PDF reader (zotero.org/support); MoJ Add another (design-patterns.service.justice.gov.uk); GOV.UK Accordion (design-system.service.gov.uk); WAI-ARIA APG Accordion (w3.org); Apple HIG Segmented controls, Boxes, Disclosure controls, Toggles, Tab views, Lists and tables (developer.apple.com, JSON); Sudowrite Story Bible and What is Sudowrite (docs.sudowrite.com); Final Draft Beat Board (finaldraft.com blog); Vale substitution (docs.vale.sh); Up-Goer Five (splasho.com); FigJam Parking Lot (figma.com/templates); TodoMVC app spec (github.com/tastejs); Obsidian Random note (obsidian.md/help); Oblique Strategies (stoney.sb.org); LiquidText home page (liquidtext.net). Search summary only: Final Cut Pro filter and used-media line (support.apple.com), Ulysses Sheets & Groups (help.ulysses.app), Kindle Notebook (third-party pages; not cited above). Not reachable: Material Design pages (m3 and m2, script-rendered), IBM Carbon tabs, a Grammarly style-guide help page (404). The session's web-search allowance ran out early in this pass, so LiquidText's link screen, Final Draft's Story Map, Scrivener's custom metadata and the beat-sheet products (Plottr and others) were not searched: "no source found" above means not found in what could be reached.

---

## Part 11 — Writer-facing and reader-facing surfaces outside `apps/studio`

`precedents.test.ts` walks only `apps/studio/src/pages` (its suffix net) and the files named in its lists. These surfaces are built in `apps/share`, reach writers or their readers, and sit in no list at all.

#### apps/share/src/signInCodeEmail.ts — the sign-in code email

- **For:** the email that carries the six-digit code the Sign in window asks for.
- **What it shows, in order:** sender "Katib Studio"; subject "Your Katib Studio sign-in code is [code]"; "Your Katib Studio sign-in code is"; the code, large; "It expires in 5 minutes." (`signInCodeEmail.ts:30-35`). Arabic twin.
- **Claimed precedent:** none named; the head says only that it was checked against the studio's own `ai-writing-signs.md`. It is outside ADR 0237's guard, so the sign-in pattern records C-1 wrote (`reference/patterns/sign-in-with-an-emailed-code.md`) do not reach it.
- **Established pattern:** the code email. Code in the subject is the common shape in Really Good Emails' verification gallery ("Confirmation Code for Miro: 650050", "650065 – Your Twitch Verification Code", https://reallygoodemails.com/categories/verification, fetched 2026-09-24; bodies are images, not readable). The Home Office design system's email pattern lists, in order: sender, subject with the most important information first, main header, summary, next steps, links, help and support, sign-off, no-reply statement (https://design.homeoffice.gov.uk/design-system/patterns/send-users/email, fetched 2026-09-24). GOV.UK's "Confirm an email address" pattern gives no email wording (https://design-system.service.gov.uk/patterns/confirm-an-email-address/, fetched 2026-09-24).
- **The studio has, the pattern does not:** nothing invented; it is the pattern's bare minimum.
- **The pattern has, the studio lacks:** a line for a person who did not ask for the code, and any help or no-reply line (Home Office pattern). No published source found for the exact "did not ask for this" wording in a product's own help page.
- **Severity:** Low. Every code sign-in meets it, but it is close to the pattern; the gap is one missing line.
- **One-line gap:** says the code and the expiry, but not what to do if you did not ask for it.

#### apps/share/src/sharingEmails.ts — the sharing and comment emails

- **For:** the invitation, the request for access, the ownership offer, "removed you" and "deleted", and the comment emails.
- **What it shows, in order:** subject, a lead line, the project's name large, the sharer's note in a bar, then one dark "Open" button (`sharingEmails.ts:48-104`, `page()`). "To answer, open the project and choose Share." on requests; "To accept or decline, open the project." on ownership.
- **Claimed precedent:** "Google Docs' own share email carries the same four things (the checkpoint's screen 5)" (head comment). The grounding's part A names the Docs dialog's "Notify people" and message, not the email's layout; no published copy of the Docs email's body was found in this pass (search, 2026-09-24).
- **Established pattern:** Google Drive's share notification, as its help describes it: "each email address gets an email" with a link to open the file (https://support.google.com/docs/answer/2494822, search summary only, 2026-09-24). Drive's access-request email carries "your name and email address, the link and name of the file ... any message you add" (https://support.google.com/drive/answer/16722399, search summary only, 2026-09-24), and in Gmail it lets the owner "review the request, choose the access level (e.g. edit, comment, or view), and grant access directly from the email" (https://workspaceupdates.googleblog.com/2020/10/dynamic-emails-google-drive-access-requests-gmail.html, fetched 2026-09-24). The studio sends the owner into the app: "To answer, open the project and choose Share."
- **The studio has, the pattern does not:** "[Name] removed you from [Project]" and "[Name] deleted [Project]" (`sharingEmails.ts:52-57`): the earlier audit found no product that sends these (`reference/shared-projects-invention-audit-2026-09-24.md` finding 14); this pass found none either.
- **The pattern has, the studio lacks:** the Home Office pattern's help and support line and no-reply statement. The request email carries no note from the person asking (the studio's Request access takes none) and no way to answer in place.
- **Severity:** Medium. Every shared project sends them; two of them have no precedent at all.
- **One-line gap:** the invitation copies the common shape, but the "removed you" and "deleted" emails are invented and none says how to get help.

#### apps/share/src/pageBanner.ts and apps/share/src/client/comments.ts — the reader's link (L-1)

- **For:** the page a reader who does not use the studio opens from a hand-off link, and the way they comment on it.
- **What it shows, in order:** a banner at the top: "Sent from Katib Studio, for [whom].", "This link ends on [YYYY-MM-DD].", "Privacy" (`pageBanner.ts:39-45`). The writer's hand-off page. Selecting text shows a small "Comment" button under the selection (`comments.ts:140-160`); pressing it opens a form with "Your name", "Comment", "Send", "Cancel" (`comments.ts:184-197`); errors "Type your name first.", "Write the comment first.", "That did not go through. Try again." Each section's comments are listed at the end of that section: the quoted words, the comment, the name (`commentsLogic.ts:97-108`). A dead link shows only "There is no page here." or "This page is no longer available." (`pageBanner.ts:55-58`).
- **Claimed precedent:** none in these files; the head points at a "reader-link grounding".
- **Established pattern:** a review link that takes comments without an account. Frame.io: a reviewer not signed in is asked for name and email on the first comment, "so other users know who has commented, as well as for you to receive notifications" (https://help.frame.io/en/articles/9105242-share-links-explained-for-clients, search summary only, 2026-09-24). Hypothesis: selecting text shows an "adder" with Annotate and Highlight; the note opens in a side pane (https://web.hypothes.is/help/annotation-basics/, search summary only, 2026-09-24). Google Docs: highlight the text, "click Add comment", type, "Click Comment"; the comments panel opens on the right side, with Reply and Resolve on each (https://support.google.com/docs/answer/65129, fetched 2026-09-24).
- **The studio has, the pattern does not:** comments listed under each section rather than in a side pane or margin; a banner with a raw ISO date ("This link ends on 2026-10-01."); the gone page's bare sentence with no link anywhere.
- **The pattern has, the studio lacks:** an email field (Frame.io asks for one, so a reviewer hears back); a side list of every comment; any reply to a comment; a way for the reviewer to edit or delete their own comment in the session.
- **Severity:** Medium. Every reader of a hand-off link meets it; the layout departs from the known review-link shapes.
- **One-line gap:** the select-then-Comment step is standard, but comments pile up under sections instead of in a side list, and the reviewer gives no email.

#### apps/web — the public site (katibstudio.com)

Out of this audit's scope: it has its own gate (`pnpm --filter @katib/web run gate`) and its own records (`reference/website-*`). Noted only because it is writer-facing and no pattern record covers it; its pages are `apps/web/src/pages/en/{index,about,help,handoff,privacy,terms,licenses}.astro` and a bilingual `404.astro`.
