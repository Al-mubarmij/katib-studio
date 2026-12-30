# Every menu command on a phone

_2026-09-26: New project now opens a window on the desk, or a full-height sheet on a phone, with the project types, a Language dropdown (one row on a phone) and Create (ADR 0243 §1; `a-create-button-and-its-menu.md`). Where a row below describes New project as a menu of types, or says no language is asked at creation, it predates that._

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. It places each entry of `apps/studio/src/app/commands.ts` (read 2026-09-25; line numbers as read) on the phone, by the screen the command acts on._

- **Journey:** a writer on a phone reaches any command the desk's menu bar holds.
- **Who walks it:** every writer, for every act that is not a tap on the page.
- **Primary product:** Apple Pages for iPhone, which splits a document's commands between its toolbar and its More menu's groups ("Document Options", "View Options", Export), and keeps the document manager's commands on its own screen.
- **Cross-checks:** Notion's page ••• menu; Notes' Note Actions and Folder Actions; Google Drive's More; the HIG on menus, pull-down buttons, context menus and layout.
- **Sources:**
  - Pages for iPhone, "Save and name a document": https://support.apple.com/guide/pages-iphone/save-and-name-a-document-tan95caaa4ff/15.3/ios/1.0 ("Tap [the More button] in the toolbar, tap Document Options, then tap Rename."); "Show word count": https://support.apple.com/guide/pages-iphone/show-word-count-and-other-statistics-tand47165437/15.3/ios/1.0 (More ▸ View Options); "Export": https://support.apple.com/guide/pages-iphone/export-to-word-pdf-or-another-file-format-tance1161f26/15.3/ios/1.0 ("Tap [the More button] in the toolbar, tap Export"); "Undo or redo changes": https://support.apple.com/guide/pages-iphone/undo-or-redo-changes-tana7e101d4c/15.3/ios/1.0 ("Touch and hold [the Undo button], then tap Redo.")
  - Notion Help: https://www.notion.com/help/workspaces-on-mobile ("The ••• menu contains additional options")
  - Apple HIG, Pull-down buttons: https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons ("Avoid putting all of a view's actions in one pull-down button."); Layout: https://developer.apple.com/design/human-interface-guidelines/layout ("you can change the amount of functionality that's visible onscreen"); Menus: https://developer.apple.com/design/human-interface-guidelines/menus ("Prefer using a submenu to indenting menu items.")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | on the screen the command acts on, taps its top-bar button, or More | the button acts, or the screen's menu opens | `../the-overflow-menu.md`, `../a-document-menu-in-the-title.md` | Pages: "Tap [the More button] in the toolbar" |
| 2 | phone | taps the row, or a group row and then its row | the command runs | same records | Pages: "tap Document Options, then tap Rename." |
| 3 | phone | for a command on selected text, selects the text | the selection menu, or the bar above the keyboard | Pass B's records | — |
| 4 | phone | for any command at all, More ▸ "Command palette", then types | the palette, filtered | ADR 0110 AC-3.4 | — |

**Counts:** a top-bar command 1 · a More command 2 · a command in a group 3 · any command through the palette 2 and typing · 0 emails.

**Before (the built shell):** Menu (1) → scroll through up to 118 rows (108 greyed in the library, 25 with desk shortcuts) → the row (2).

## Where each command goes

Key: **Library** (its New project menu, its More, its top bar); **Project** (the title menu, the Add document button, the list's own rows, the top bar); **Document** (the top bar, the More, More ▸ View); **Selection** (the text's selection menu and the bar above the keyboard: Pass B); **Desk only** (no meaning at phone width; kept on the desk and at 600 and up). Words are the desk's, unchanged.

### File

| commands.ts | Desk label | Phone | 600-839 |
|---|---|---|---|
| `file.newProject.${type}` (650) | [type label], under New project | Library ▸ New project menu | the library's header, as the desk |
| `file.importProject` (1099) | "Add a Project Copy (.ktb)…" | Library ▸ New project menu | the library's header |
| `file.importWriting` (1126) | "Import older writing (.txt, .md, .docx)…" | Library ▸ New project menu (greyed inside a project on the desk: "Go back to the Library first.") | the library's header |
| `file.addDocument.${format}` (732) | "Add a [Format]", under Add document | Project ▸ Add document button | the same button in the sidebar |
| `file.newFromScript.*` (800, 816) | [target], under Add document ▸ "Add document from [Format]" | Project ▸ Add document ▸ the same group | the same |
| `file.save` (843) | "Save" | Document ▸ top bar, shown while there are unsaved changes (ADR 0011; for the owner) | the same |
| `file.share` (857) | "Share…" (hidden until accounts show) | Project and Document ▸ top bar, the Share button; Project ▸ title menu | the same |
| `file.rename` (887) | "Rename…" | Document ▸ More | the same |
| `document.useInHandoff` (923) | "Use this one in the hand-off" | Document ▸ More | the same |
| `document.setAside` (940) | "Set aside" | Document ▸ More | the same |
| `document.bringBack` (960) | "Bring back" | Document ▸ More | the same |
| `file.${export}` (981) | [format], under Export | Document ▸ More ▸ Export (Pass C's hand-off and files) | the same |
| `file.publish` (1014) | "Hand off…" | Project ▸ title menu; the tree's Deliverables row | the same |
| `file.exportProject` (1043) | "Download a copy (.ktb)…" | Project ▸ title menu; the library row's menu | the same |
| `file.backupNow` (1110) | "Back up now" | Library ▸ More | the same |
| `file.versionHistory` (1142) | "Version history" | Document ▸ More (Pass C: `../version-history-on-a-phone.md`) | the same |
| `file.lockDraft` (1150) | "Name this draft…" | Document ▸ More | the same |
| `file.showDeletedDocuments` (1175) | "Show deleted documents" | Project ▸ title menu | the same |
| `file.delete` (1183) | "Delete "[title]"" | Document ▸ More, last, red | the same |
| `file.trashProject` (1223) | "Move to trash" (a shared project's owner) | Project ▸ title menu, last, red | the same |
| `file.close` (1232) | "Close" | the system back and Back: no row | Back |
| `file.preferences` (1245) | "Preferences…" | Library ▸ More; Document ▸ More | the same |

### Edit

| commands.ts | Desk label | Phone | 600-839 |
|---|---|---|---|
| `edit.mark.${kind}` (599) | [mark labels] | Selection | Selection |
| `edit.undo` (1270) | "Undo" | Document ▸ top bar | the same |
| `edit.redo` (1281) | "Redo" | Document ▸ top bar: touch and hold Undo (Pages: "Touch and hold [the Undo button], then tap Redo.") | the same |
| `edit.cut`, `edit.copy`, `edit.paste`, `edit.pasteWithoutFormatting`, `edit.delete`, `edit.selectAll` (1307-1363) | "Cut", "Copy", "Paste", "Paste without formatting", "Delete", "Select All" | Selection (the phone's own edit menu holds Cut, Copy, Paste) | Selection |
| `edit.findReplace` (1377) | "Find and replace" | Document ▸ More (Pass B's find bar) | the same |
| `edit.paragraphDirection.${dir}` (1410) | [direction labels] | Selection | Selection |
| `edit.arabic.${op}` (1451) | [Arabic operations], under Arabic | Selection | Selection |
| `edit.addToTerms` (1482) | [the add-to-terms label] | Selection | Selection |
| `edit.linkSourcePassage` (1492), `edit.link.*` (1516, 1532) | "Link source passage"; [materials], under Link to source | Selection | Selection |
| `edit.openMaterial` (1552), `edit.removeMaterial` (1567) | [material labels] | Selection (Pass C for the material's reader) | Selection |
| `edit.saveLine` (1593) | "Save this line" | Selection | Selection |
| `edit.parkWorry` (1614) | "Park a worry" | Selection | Selection |

### Insert and Markers

| commands.ts | Desk label | Phone | 600-839 |
|---|---|---|---|
| `edit.addSection`, `edit.removeSection`, `edit.splitSection`, `edit.insertSectionHere`, `edit.joinSectionWithNext` (1650-1740) | the section acts, "Insert a section here" | Selection and the section heading's own controls (Pass B, ADR 0242) | the same |
| `edit.addTake`, `edit.addHeldBeat` (1770, 1793) | the alternates' acts | Selection (Pass B) | the same |
| `edit.addComment` (1813) | "Add comment" | Selection | the same |
| `edit.addOnScreenText`, `edit.addQuoteCard`, `edit.addShotRow`, `edit.addDoNotTranslate`, `edit.addPronunciation`, `edit.addBreathMark` (1829-1932) | "Add on-screen text", "Add quote card", "Add to shot list", "Keep as-is (do not translate)", "Add pronunciation guide", "Add breath mark" | Selection | the same |
| `edit.toggleReel`, `edit.promoteShort`, `edit.markPromiseSetup`, `edit.markPromisePayoff` (1962-2080) | the markers' acts | Selection | the same |

### View

| commands.ts | Desk label | Phone | 600-839 |
|---|---|---|---|
| `view.back` (2148) | [the back control's name] | Back and the system back: no row | Back |
| `view.toggleSections` (2185) | "Show navigator" | Desk only: the project's list is its own screen | the sidebar button |
| `view.toggleProperties` (2194) | "Show properties" | Document ▸ top bar, the Inspector button | the same |
| `view.toggleShelf` (2203) | "Show shelf" | Document ▸ More ▸ View | the same |
| `tools.review` (2214) | "Review writing" | Document ▸ More | the same |
| `view.lens.*` (2234-2354) | "Focus lens", "Skim", "Shorts", "Coverage", "Teleprompter", "Preview", "Side by side" | Document ▸ More ▸ View (Pass C for each lens) | the same |
| `view.brief`, `view.packaging`, `view.deliverables` (2415-2433) | "Brief", "Packaging", "Deliverables" | Project ▸ the list's rows | the sidebar's rows |
| `view.marks.*` (2464-2534) | "All", "None", "Comments", "Source links", "Screen-note anchors", [shot list], "Kept as-is", under Marks | Document ▸ More ▸ View ▸ Marks | the same |
| `view.width.*` (2558-2574) | "Standard", "Wide", "Full", under Editor width | Desk only: the page is the screen's width | shown |
| `view.textSize.*` (2598-2614) | "Standard", "Large", "Largest", under Text size | Document ▸ More ▸ View ▸ Text size | the same |
| `view.materialsBeside` (2634), `view.readBeside.*` (2659, 2671), `view.readBesideMaterial` (2690) | "Materials beside the [document]"; [materials], under Read beside | Document ▸ More ▸ View (Pass C: `../reading-a-second-document-beside-the-writing.md`) | the same |
| `view.defaultLayout`, `view.hidePanels`, `view.saveLayout`, `view.restoreLayout` (2711-2737) | "Default layout", "Hide panels", "Save current layout", "Restore saved layout" | Desk only: a phone has no docks to lay out | from 840 |

### Help

| commands.ts | Desk label | Phone | 600-839 |
|---|---|---|---|
| `view.commandPalette` (2762) | "Command palette" | Library ▸ More; Document ▸ More | the same |
| `help.home` (2781) | "Studio help" | Library ▸ More; Document ▸ More | the same |
| `help.tutorial`, `help.tutorial.campaign` | "Open the YouTube video tutorial project", "Open the Campaign tutorial project" | Library ▸ More; the empty library | the same |
| `help.about` (2806) | "About Katib Studio" | Library ▸ More | the same |

**Coverage.** Every entry has a home. Four families are desk only on a phone: `view.toggleSections`, `view.width.*`, the four layout commands, and `file.close` / `view.back` (which Back replaces). None is a capability a phone writer loses: each lays out the desk's panels or the page's width, which a phone does not have. The main session records the cut in the unit's ADR (ADR 0008).

## Variants

- **A tablet, 840 and up:** the desk's menu bar, with its shortcuts.
- **A hardware keyboard on a phone or a tablet under 840:** the desk's shortcuts where the browser passes them; the menus show none.
- **Nothing selected:** the Selection commands are unreachable until text is selected, as on the desk's context menu; the palette still reaches them, greyed with their reasons.
- **In Arabic:** the rows keep their English labels until D11.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | a More per screen, holding that screen's commands | ADR 0110 AC-3.2 asked for one overflow for everything; the HIG says not to put all of a view's acts in one button, and one menu for every screen is what greyed 108 rows in the library | this record; conflicts with AC-3.2 |
| 2 | groups by task (the document's, View, Export), not by the desk's six menus | ADR 0110 AC-3.3 and fork 10.2 asked for the desk's grouping; Pages groups by task. The registry stays the one source: the phone reads each command's scope (`NEEDS_PROJECT`, `needs`) as well as its menu | this record; conflicts with AC-3.3 |
| 2 | no shortcuts in any phone row | a phone has no keyboard to press them on | `../the-overflow-menu.md` |
