# Sections, end to end: the idea, every act, the layout, both languages

_A grounding pass (ADR 0222 §5, ADR 0237), read-only, from the pinned brief `scratchpad/sections-journey-brief-2026-09-25.md`. Provenance: Fable 5.1 (`claude-fable-5-1`) · subagent · 2026-09-25. Code read at HEAD `70733db2` in the worktree `agent-a2c1ab51e7aaed192`; every file:line is from that tree. Web pages were read on 2026-09-25 unless a line says otherwise; the corpus entries carry their own dates. Anything the main session did not see on screen and this pass worked out from the CSS and the DOM is marked "from the code, not seen". Nothing in the repository was changed._

The owner's words that set the bar, 2026-09-25: "sections are not smooth at all and they overflow and arabic section title has a padding on the right and looks very bad and rearranging sections or working with them in general or splitting a section etc … the user should have a smooth experience and be augmented not punished".

## Sources, named once

Web, read 2026-09-25:

- [N1] Notion Help, "Writing & editing basics", https://www.notion.com/help/writing-and-editing-basics
- [N2] Notion Help, "Keyboard shortcuts", https://www.notion.com/help/keyboard-shortcuts
- [N3] Notion Help, "Change your language", https://www.notion.com/help/change-your-language
- [W1] Microsoft Support, "Use the Navigation pane in Word", https://support.microsoft.com/en-us/office/use-the-navigation-pane-in-word-394787be-bca7-459b-894e-3f8511515e55
- [W2] Microsoft Support, "Collapse or expand parts of a document", https://support.microsoft.com/en-us/office/collapse-or-expand-parts-of-a-document-701786e0-95e2-40bf-bfe5-f0233cd3520c
- [G1] Google Docs Editors Help, "See the document outline", https://support.google.com/docs/answer/6367684
- [G2] Google Docs Editors Help, "Add a title, heading, or table of contents in a document", https://support.google.com/docs/answer/116338
- [S1] Literature & Latte, Scrivener keyboard shortcuts (macOS), https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts
- [S2] Literature & Latte blog, "5 Ways to Move and Rearrange Files and Folders in the Scrivener Binder", https://www.literatureandlatte.com/blog/5-ways-to-move-and-rearrange-files-and-folders-in-the-scrivener-binder
- [U1] Ulysses Help, "Sheets & Groups", https://help.ulysses.app/567894-sheets-groups
- [F1] Fade In, "Features", https://www.fadeinpro.com/page.pl?content=features
- [F2] WriterDuet Knowledgebase, "Move & Rearrange Scenes", https://www.writerduet.com/article/125-move-rearrange-scenes
- [F3] Highland Pro, "Screenwriters", https://quoteunquoteapps.com/highland-2/screenwriters.php (one sentence on the Navigator; nothing else on the page)
- [O1] Obsidian Help, "Outline", https://obsidian.md/help/plugins/outline
- [C1] Craft Help, "Documents, Pages and Blocks", https://support.craft.do/hc/en-us/articles/360019555537-Documents-Pages-and-Blocks
- [V1] Apple Support, "Cut clips in two in Final Cut Pro for Mac", https://support.apple.com/guide/final-cut-pro/cut-clips-in-two-ver4e30479/mac
- [A1] W3C WAI-ARIA APG, "Tree View Pattern", https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- [A2] W3C WAI-ARIA APG, "Example Listboxes with Rearrangeable Options", https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/
- [M1] Microsoft Learn, "Drag and drop" (Windows apps), https://learn.microsoft.com/en-us/windows/apps/develop/data/drag-and-drop
- [M2] Microsoft Learn, "ListView and GridView", https://learn.microsoft.com/en-us/windows/apps/design/controls/listview-and-gridview

Not read (marked "not found" wherever they would have been the source):

- Final Draft Knowledge Base, "Can I rearrange scenes in the Navigator?", https://kb.finaldraft.com/hc/en-us/articles/21043735982612-Can-I-rearrange-scenes-in-the-Navigator, and "How do I use the Navigator 2.0 in Final Draft 13", https://kb.finaldraft.com/hc/en-us/articles/27788910080020-How-do-I-use-the-Navigator-2-0-in-Final-Draft-13: HTTP 403 on 2026-09-25. A search summary says Final Draft 13 drags a scene row in the Navigator and earlier versions cannot; a summary is not a source. The Final Draft quotes this pass does use are the ones the existing record `patterns/a-section-in-the-project-tree.md` already carries, read through the KB's JSON API on 2026-09-25.
- Adobe Premiere Pro, "Split clips", https://helpx.adobe.com/uk/premiere-pro/using/split-clips.html: 403.
- DaVinci Resolve 18.6 manual, "Through Edits" (steakunderwater mirror): 404. A search summary says ⌘\ splits and ⌥\ joins; not read.
- Apple Human Interface Guidelines, "Drag and drop", https://developer.apple.com/design/human-interface-guidelines/drag-and-drop: the body did not render.
- Material 3, "Lists" guidelines, https://m3.material.io/components/lists/guidelines: the body did not render.

Corpus (`docs/studio/research/`), read whole or by grep before any web search, as `INDEX.md` requires: `splitting-and-joining-text-units.md` (2026-09-03; Scrivener's split rule, Ulysses' Split Here…, Descript's "/" and "Delete boundary", memoQ, the no-chord finding §11), `seeded-section-templates-and-roles.md`, `arabic-section-role-words.md`, `outline-and-overview-views.md`, `rtl-and-localization.md`, `rtl-chrome-hardening-and-logical-css.md` (checked 2026-08-26; the ellipsis-at-the-wrong-end risk, §49), `arabic-writing-software.md` (checked 2026-09-03), `arabic-script-standards-and-typography.md`, `tracking-position-in-long-documents.md`, `interaction-craft-and-polish.md` (F5), `inline-slash-commands.md` §7, `mobile-text-editing-and-rtl.md`, `reference/research-2026-09-25-studio-lens.md` row 156.

First-hand: the brief's items 1–8 and `scratchpad/first-hand-arabic-walk-2026-09-25.md` S1–S9, A1–A3 (main session, local build, 1052 × 837, dark).

A note on the brief: it cites "ADR 0022 (roles)". ADR 0022 is the retired rooms layer. The roles ADR is 0097 (the neutral Section role, the `structureTemplate` slots) and the split ADR is 0166; both were read whole in their place.

---

## 1. The idea: what a section is, and what a writer does with one

### 1.1 In the tools a writer knows

Every tool surveyed has a unit between the paragraph and the piece, and every one of them shows it twice: on the page as a heading, and beside the page as a row in a list. The list is where the unit is moved; the page is where it is written.

| Tool | The unit | Where it is listed | Moved by | Made by | Divided / joined | Removed to |
|---|---|---|---|---|---|---|
| Scrivener | a document in the binder | the binder | drag ("you will see a horizontal line") or ⌃⌘↑/↓ [S1, S2] | ⌘N [S1] | Split ▸ at Selection ⌥⌘K · Merge ⇧⌘M [S1] | Move to Trash ⌘⌫ [S1] |
| Ulysses | a sheet | the sheet list | "simply drag and drop the group, subgroup or sheet"; only when the sort is "Manually" [U1] | ⌘N [U1] | Split Here… · Merge Sheets · Glue Sheets [U1; corpus] | "Move to Trash. The sheet will be moved to your trash folder, where it will remain until you manually empty the folder." [U1] |
| Final Draft | a scene | the Navigator, the Index Cards | a row in FD13 (search summary; page not read) | Insert New Scene, "after the currently selected scene. If no scene is selected, the new scene is inserted at the end of the script." (KB, as the tree record carries it) | not found | not found |
| Fade In | a scene | the Navigator: "Use the Navigator to quickly move around your script, reorder scenes, and create nested sequences." [F1] | drag (same sentence) | not on page | not on page | not on page |
| WriterDuet | a scene | the Cards | "Drag the card (scene) into the desired location." "The scene will move to its new location in the script, which you can see in Page view." [F2] | not on page | not on page | not on page |
| Highland | a scene | "A road map of your sections, scenes, synopses and notes." [F3] | not on page | not on page | not on page | not on page |
| Descript | a scene | the script | not found | "/" on an empty line (corpus §8) | "/" mid-script divides; "Delete boundary" joins (corpus §8) | not found |
| Notion | a block; a heading block | the page only (no outline) | "Click and drag to move a block." "Hover over any block and use the ⋮⋮ icon that appears as a handle to drag it around." "Blue guides will appear to show you where it will go." [N1]; "Hold cmd/ctrl + shift + arrow keys to move a selected block around." [N2] | Enter | none (blocks); "Turn into" changes the kind [N1] | "Delete: Deletes the block." [N1] |
| Google Docs | a heading and what follows it | the outline: "The outline detects and lists headings from your text" [G1] | not on page | Format ▸ Paragraph styles ▸ Heading 1–6 [G2] | none | "Remove from outline" [G1] (the heading stays) |
| Word | a heading and what follows it | the Navigation pane | "To move part of the document, select the heading and drag it to a new location." [W1] | "right-click the heading, and then choose the action you want" (add a heading, change its level) [W1] | none | not on page |
| Craft | a block; a page | the page | "Open two Craft windows within the same Space and drag blocks between them." [C1] | Enter | Group ⌘G makes a page of blocks [C1] | not on page |
| Obsidian | a heading | the Outline: "lists the headings in the active note" [O1] | "To rearrange sections in the note, click and drag the heading within the outline." [O1] | Markdown `#` | none | none |
| Final Cut Pro | a clip | the timeline | drag | — | Blade (B) or ⌘B: "An edit point appears as a dotted line where you clicked, and the clip is divided into two clips."; Trim ▸ Join Clips, or Delete on the through edit [V1] | — |

Two shapes, and the studio is the second:

- **The block editors** (Notion, Craft) put the handle on the page beside every block and drag there. They have no outline to drag in. A heading is one block among many; "the section" is not a thing the tool holds.
- **The manuscript tools** (Scrivener, Ulysses, Final Draft, Fade In, WriterDuet, Word, Docs, Obsidian) hold the unit as a real thing and move it in the list beside the page. Not one of them documents dragging a section on the page itself; Word's own sentence is "select the heading and drag it" in the Navigation pane [W1].

What the writer does with the unit, across all of them: goes to it (a click on its row; Docs: "You'll move to that place in the document." [G1]); sees where they are (Word: "If you scroll through your document, Word highlights the heading in the Navigation pane to show you where you are." [W1]); moves it (drag with a line or guide; a keyboard pair in Scrivener and Notion); makes one; divides one and joins two (Scrivener, Ulysses, Descript, the NLEs); removes one to a place it can come back from (Scrivener, Ulysses; Notion's Trash as J9 read it); folds it (Word's triangle, Docs' "Expand heading" / "Collapse heading", Notion's toggle headings); duplicates it (Scrivener ⌘D [S1]; Notion "Duplicate: Makes an exact copy of the content block." [N1]); selects it whole (Notion: "press Esc to select the entire block." [N1]); and undoes any of it (Scrivener: "you can always undo the drag by pressing Command-Z" [S2]).

### 1.2 What the studio's section is today

From the code:

- One node of the one page: `section {id, role} → heading, paragraph+` (`packages/core/src/canvasSchema.ts`; ADR 0014). The heading is the title, typed in place. The section is `isolating`, so Enter never makes one and Backspace never swallows one (`apps/studio/src/shared/canvas/keymap.ts:17-44`).
- A row in the tree's Sections branch, a locator: a click jumps the page, the highlight follows the scroll (`projectTreeModel.ts:616-656`, `EditorPage.tsx:2200-2209`; ADR 0023).
- A role from the Format's `structureTemplate` slots (`packages/packs/src/formats.ts:56-84`; ADR 0097), shown as a small-caps English marker before the title when the title differs from the role's label (`ProseCanvas.tsx:443-450`, `canvasSchema.ts:126-143`), and set in the Inspector's Role select (`InspectorTab.tsx:1690-1722`).
- Divided at the caret and joined with the next, one undo step each, records carried by a stated rule (`packages/core/src/sectionSplit.ts:1-96`; ADR 0166).
- Removed to Cuts with its records, restored from there (`StudioProvider.tsx:4691-4826`, `CutsTab.tsx`).
- Reordered by dragging its row in the tree or by the row's Move up / Move down pair (`ProjectTree.tsx:280-320, 445-471`; ADR 0023 §4).

### 1.3 What the studio's section should be

The evidence keeps the manuscript shape the studio already has: a named unit, written on the page, listed and moved beside it. Every act the precedents document exists in the studio except four: fold, duplicate, select whole, and a move to another document (§2.11–2.14). What the evidence does not keep:

- **A role as a seeded English title.** `seeded-section-templates-and-roles.md`: starting blank is the standard and roles are near-inert in the tools that have them. The studio seeds four English titles into every new script (`packages/core/src/document.ts:840-863`, `title: slot.label` for every slot with `seed !== false`), so an Arabic writer's first page is English (A1). The Arabic pass owns the language of the seeds; this pass records that no precedent seeds a script with role names as titles, and that the role's one visible home on the page, the marker, disappears exactly when the title is the role (§2.5).
- **A reserved gutter for hover tools.** No precedent reserves 160px of the heading line for controls that are invisible at rest; Notion's handle lives "in the left margin" [N1] and Docs' fold control sits "To the left of the heading" [G2], both outside the text's own measure. §3.1.
- **A section that cannot be moved on the page and cannot be moved with a key.** The precedents split on the page handle (block editors yes, manuscript tools no), but every one that lists the unit gives the move a key or a documented drag with a visible line, and undo. The studio's drag has the line; its keyboard pair is a hover-revealed overlay with no shortcut, and the canvas refuses the base keymap's Alt-Arrow moves with the note that "reordering already has an honest home: dragging a row in the binder" (`keymap.ts:47-48`). §2.10.

The rest of this document walks each act.

---

## 2. Every act, end to end

Each act: the precedent's path, the studio's path today with file:line, the difference (every dead end and every invented element named), and the path the studio should take, with counts. "Caret", "scrolls", "selected" and "undone" are answered for every act; "not seen" means worked out from the code. "The row" means the section's row in the tree's Sections branch; "the tool row" means the hover chips at the heading's corner (`sectionTools.ts:398-454`).

Two facts every act shares:

- **What "this section" means.** Every command aims at `selectedSectionId = pickedSectionId ?? visibleSectionId` (`EditorPage.tsx:1482-1484`): the section the caret is in or the row last clicked, falling back to the one on screen. A right-click on a row picks that row first (`a-section-in-the-project-tree.md`).
- **The reveal.** `revealSection(id)` (`EditorPage.tsx:2226-2246`) leaves any read lens, picks the section, waits for it to exist on the page, then `focusSection` (caret at the heading's start, `useProseCanvas.ts:651-668`, `TextSelection.near(at + 1)`) with `scrollIntoView({behavior: 'smooth', block: 'start'})`, then the pulse (`pulse.ts`, 1.4 s, tint plus an inset bar; held flat under reduced motion). Add and Split use it. Join, Remove, Restore and Reorder do not.

### 2.1 Add a section at the end

**Precedent.** Scrivener: Project ▸ New Text ⌘N [S1]. Ulysses: "you can create a new sheet with the shortcut ⌘N" [U1]. Final Draft: Insert New Scene, "If no scene is selected, the new scene is inserted at the end of the script." (KB, as the tree record carries it). Notion: Enter at the end of the page makes a block [N1]. One step, a key or a row.

**Studio today.**
1. The dashed "+ Add section" row under the last section (`ProseCanvas.tsx:1171-1176`, `.ed-add-section`, `editor.css:1364-1404`), or, on an empty page, the line "This page has no sections yet. Add one to start writing." above it (`ProseCanvas.tsx:1150`).
2. `addSectionAndReveal()` → `addSection(undefined)` inserts `blankSection()` at the end (`StudioProvider.tsx:4617-4631`; `document.ts:3080-3082`: `{ id, title: '', body: '' }`, no role) → the reveal.
- Also: Insert ▸ "Add section at end", but only when the selected section has no title (`commands.ts:1655-1659`), and then `run` still passes `selectedSection.id` (`:1662`), so it adds AFTER the untitled section, not at the end (S9). The palette carries the same row.
- Caret: the new heading's start. Scrolls: to the new section, top of the view. Selected: the caret only. Undone: one step in the studio's stack (`applyEdit`); the canvas's own ⌘Z history holds keystrokes, not this (ADR 0014 stage 3) — whether ⌘Z on the page reaches the studio's stack was not traced.
- The new heading: an empty line after the rule mark. The placeholder plugin marks paragraphs only (`shared/canvas/keymap.ts:227-240`, `PLACEHOLDER = 'Write…'`), so an empty heading has no words in it. Not seen.

**Difference.** Counts match (1). Three findings: no key makes a section (⌘N is the browser's; the corpus found no shared chord, J9); the Insert row's words and its act disagree on an untitled section; an empty heading is an unmarked blank, while every empty paragraph says "Write…" (C-015). No precedent page read shows a placeholder in an empty heading; the studio's own paragraph idiom is the source.

**Path to take.** The button and the menu row, 1 step. The Insert row says what it does: "Add section after "[title]"" when a section is selected, whatever its title, and names an untitled one by its place ("Add section after this one"); "Add section at end" only when nothing is selected, as the comment in `commands.ts:1652-1654` already intends. The empty heading carries a placeholder, the fallback word the studio already uses ("Untitled section"); its language is the Arabic pass's.

### 2.2 Add a section after this one

**Precedent.** Final Draft: "The new scene is inserted after the currently selected scene." (KB, as the tree record carries it); Scrivener ⌘N adds below the selection [S1]; Notion: Enter at a block's end [N1].

**Studio today.** The tool row's "+" (`Add section after [title]`, `sectionTools.ts:439-443`) → `onAddAfter` → `addSectionHere` (`ProseCanvas.tsx:529-532`) → `addSectionAndReveal(id)`; or Insert ▸ Add section after "[title]"; or the row's right-click, first row; or the palette; or the "/" menu in the canvas (`useProseCanvas.ts:184`, `contextMenus.ts:470-490`), which lists the five section rows. Caret, scroll, undo: as 2.1.

**Difference.** Counts match (1 from the tool row; 2 from a menu). The "+" is invisible at rest and pinned at the section's inline-end corner (`.ed-section-tools`, `editor.css:1300-1320`, `inset-inline-end: 0` of an LTR section), which for an Arabic title is where the title begins (S3). §3.1.

**Path to take.** Keep every route. Move the tool row out of the title's way (§3.1).

### 2.3 Add a section here, between the words

**Precedent.** Descript: typing "/" on an empty line opens an empty scene; mid-script it divides (corpus §8). No other precedent has the act; the manuscript tools split and then add.

**Studio today.** Insert ▸ "Insert a section here" (`commands.ts:1697-1710`) or the "/" menu → `startInsertSectionHere` → `startSplitSection(true)` (`EditorPage.tsx:3867-3883`) → `splitSection(…, { blankBetween: true })` (`StudioProvider.tsx:4649-4674`): the split of 2.6, then a blank section between the halves; the blank is revealed. Greyed with "Put the cursor where the new section should start." when there is no caret. Caret: the blank's heading. Scrolls: to the blank. Undone: one step.

**Difference.** One row where Descript has one keystroke; the studio's "/" opens a menu with this row in it, so the count is 2 ("/", the row). The row is not in the tree's menu, rightly: it needs the caret. Everything in 2.6 about the scroll applies.

### 2.4 Name a section, rename it

**Precedent.** Word, Docs, Obsidian: the heading's words on the page are its name; the outline lists "headings from your text" [G1]. Scrivener: the binder title (rename in the binder: not on the pages read, not found). Ulysses: not on the page [U1]. Notion: the heading block's text [N1].

**Studio today.** Type in the heading on the page; the reveal puts the caret there. The tree has no rename (existing record, open point 5); the Inspector shows the title read-only (`InspectorTab.tsx:2147`). Caret: where the writer clicked. Undone: the canvas's own history, keystroke by keystroke.

**Difference.** Matches Word and Docs. Two findings: the moment a title stops matching its role's label, the small-caps English role appears before it (`ProseCanvas.tsx:443-450`), and the title's start moves (S6; §3.1); an untitled section is "Untitled section" in the tree, the Inspector, Cuts, Skim, the chips' spoken names and the notices (34 sites, `grep "Untitled section"`), and blank on the page.

**Path to take.** On the page, as today. No tree rename: the record follows Word and Docs, where the outline is a locator (ADR 0023 §5), not Scrivener. The fallback word appears on the page too, as the heading's placeholder (2.1).

### 2.5 Give a section a role, change it

**Precedent.** Scrivener: Section Type from the binder's contextual menu (manual, as the tree record carries it). Notion: "Turn into: Transforms the block into another type of block" from the handle's menu [N1]; ⌘⌥0–9 [N2]. Word: "To change the heading's level … right-click the heading" in the Navigation pane [W1]. `seeded-section-templates-and-roles.md`: roles are near-inert in the tools that have them.

**Studio today.**
1. The marker button before the title (`.pc-marker`, `canvasSchema.ts:126-143`; `title`/`aria-label` "[Role] — change this section's role"; `tabindex="-1"`), drawn only when the title differs from the role's label (`ProseCanvas.tsx:443-450`).
2. Its mousedown → `onEditRole` (`chrome.ts:426-431`) → `editSectionRole` → `revealInProperties({ kind: 'role' })` → the Properties dock opens on the Inspector and focuses `#ed-insp-role-[id]` (`EditorPage.tsx:2416-2419, 2358-2359`).
3. The Inspector's Role row: label "Role", a `<select>` with "No role" and each slot's English `label` (`InspectorTab.tsx:1690-1722`); `setSectionRole` (`document.ts:2346`). One step, undone as one.
- The row's right-click has no role row; the palette and the "/" menu have none.
- Caret: unchanged (the mousedown is prevented). Scrolls: nothing on the page; the dock opens. Selected: the select gains focus.

**Difference.** Dead end: a section whose title IS its role has no marker, so the page offers no way to its role; the Inspector is the only route, and a keyboard user always goes that way. The role words are English on every surface (A3, S6): `roleLabel` reads `slot.label` (`InspectorTab.tsx:213`); the Arabic `labels` overlay exists for `section` and `cta` in the long video and for none of hook, context, payoff (`formats.ts:57-59, 66, 84`), and its one consumer is the hand-off (`publishChrome.ts:351-364`). The `hook` slot says `max: 1` (`formats.ts:57`), and a split copies the role (2.6), so two Hooks stand with no word said; whether `SectionCapRow` shows it was not seen.

**Path to take.** The role stays one fact with one home (ADR 0013), and the marker stays the way in; the way in must exist for every section. Two routes that the precedents give: a row in the section's right-click menu ("Turn into", "Section Type", "change the heading's level" are all in a menu on the unit) and the marker on every heading. Which: an open point for the main session, since a marker on a section titled "Hook" would read "HOOK Hook", the reason it was suppressed (`canvas.css:84-96`). The words are the Arabic pass's.

### 2.6 Split a section at the caret

**Precedent.** Scrivener: Documents ▸ Split ▸ at Selection ⌥⌘K [S1]; the rule: "Any synopsis or notes will remain with the first text, snapshots will remain, and all other metadata will be duplicated in the second text" (corpus §2). Ulysses: "right-click the sheet right where you want to split it and select Split Here…" (corpus; the tree record). Descript: "/" mid-script (corpus §8). Final Cut Pro: Blade (B) or ⌘B; "An edit point appears as a dotted line where you clicked, and the clip is divided into two clips." [V1]. Where the caret or playhead lands after: not documented in any of them (corpus; [V1] does not say). One step.

**Studio today.**
1. ⌥⌘K, or Insert ▸ Split "[title]" here, or the "/" menu's row (`commands.ts:1670-1696`; greyed "Put the cursor where the new section should start." without a caret).
2. `startSplitSection()` (`EditorPage.tsx:3867-3872`): `readCaret()` → `splitSection(sectionId, position)` → `splitSectionAtPure` (`sectionSplit.ts`) → `revealSection(created)`.
- What goes where (`sectionSplit.ts:1-96`, header): the first half keeps the id, the title, the Held Beats, the promise marks, the Short mark and its plan, the intention and obstacle, the translations (now stale on purpose), the takes (filed by section id in the provider's store, `takes.ts:143`). The second half gets a new id, an empty title, a COPY of the role, the lanes and the Material links; range anchors go by their words (ending before the cut stay, starting after it move and shift, straddling it stay and go `detached`); breath marks by offset; formatting marks are clamped to each half. Nothing goes to Cuts.
- Caret: the new half's empty heading. Scrolls: the new half to the top of the view, so the first half's heading leaves it (S4). Selected: the caret. Undone: one step, and `join(split(doc))` is byte-identical.
- What the writer sees (S4): the new heading is blank, so the small-caps English role stands where the title should be, with the pulse's tint around it; the Inspector says "Untitled section", Role "Hook"; the Promise strip now reads the first half's words (A2), correct by its rule. The "CONTEXT" marker S4 saw on the next heading came from that section's earlier rename (walk, line 3), not from the split.

**Difference.** The chord and the rule are Scrivener's, transcribed; the Short-mark departure is stated in the code. Three findings against the owner's bar: a scroll the writer did not ask for (the caret was on screen; Final Cut leaves the view where the cut was made); a blank heading with no words in it, so the role's English label reads as the title; two Hooks against a `max: 1` slot with nothing said. And J9's open point stands: nothing on screen states the rule Scrivener publishes.

**Path to take.** 1 step (the chord), 2 (a menu or "/"). Reveal without a scroll when the caret is already in view (`block: 'nearest'`, or no `scrollIntoView` at all); the caret in the new heading as today, since the next thing is to name it (the studio's own reason, `EditorPage.tsx:3863-3866`; no precedent says where the caret goes). The heading's placeholder (2.1). The rule stated once, in the row's help, in Scrivener's shape: which records stay with the first part, which are copied, which follow their words. The cap: when a split makes a second section of a `max: 1` role, the copy is the thing to question; the Inspector's cap row is the home for the fact (open point: copy the role, or leave the second half with no role, which is what `blankSection()` gives Add).

### 2.7 Join a section with the next

**Precedent.** Scrivener: Documents ▸ Merge ⇧⌘M [S1]; "the next text uses the data of the topmost item" (corpus §2, as `sectionSplit.ts:370-374` quotes it). Ulysses: "select the sheets in question, right-click them, and choose Merge Sheets or Glue Sheets" [U1]. Descript: "Delete boundary" on the scene thumbnail (corpus §8). Final Cut Pro: select the through edit, Trim ▸ Join Clips, or Delete [V1]. memoQ: with nothing selected, joins with the next (corpus §4, as `commands.ts:1678-1682` quotes it). One step.

**Studio today.**
1. ⌥⇧⌘K, or Insert ▸ Join with "[next title]" (an untitled next: "Join with the next section"), or the row's right-click, third row, or the "/" menu (`commands.ts:1711-1748`; greyed on the last section: "This is the last section — there is nothing after it to join.").
2. `startJoinWithNext` (`EditorPage.tsx:3884-3886`) → `joinSectionWithNext(selectedSectionId)` (`StudioProvider.tsx:4681-4686`) → the pure join (`sectionSplit.ts:375-…`).
- What goes where: `body = first + second`, "with NOTHING between them" (header, so `join(split(…))` is exact); title `firstWritten(first, second)`; role `firstWritten(first.role, second.role)`; intention and obstacle the same; Short mark OR'd; lanes unioned; marks shifted; comments, passage links, shot rows, on-screen text and do-not-translate marks carried and shifted, detached ones re-matched; breath marks shifted; the second's Held Beats re-filed under the first; a setup or payoff on the second moved to the first. The second's takes: filed under the second's id, which no longer exists after the join (`anchorForSection`, `takes.ts:143-145`; neither `joinSectionWithNext` nor the pure join touches the takes store), so they are no longer shown and are not in Cuts. From the code, not seen; verify.
- Caret: not moved by the code; the editor maps it through the patch. Scrolls: nothing in the code, yet S5 saw the page scroll ("from the code, not explained"). Selected: the caret. Undone: one step.
- What the writer saw (S5): the untitled half from 2.6 joined with "السياق…": the result carries the SECOND's title (the first's was blank) and the FIRST's role (Hook); Context's role is gone with nothing said.

**Difference.** The chord follows the studio's own inverse rule (⌘Z/⇧⌘Z), the corpus finding no shared chord (§11). The collision rule is half Scrivener's: the role follows the topmost, the title follows whichever is written. S5 is exactly that mix. Two more, from the code: two sections written separately join with no blank line between their bodies, so the first's last paragraph and the second's first may become one paragraph (Scrivener's Merge and its separator: not on the pages read, not found; verify on screen); the second's takes are stranded. And the row names what it absorbs, never what it drops.

**Path to take.** 1 step (the chord), 2 (a menu). One rule for every field, stated once in the row's help. The record follows Scrivener's, which the code already cites: the first section's title and role stand, the second's are dropped; a blank first title is the split's leftover, which the heading placeholder makes visible before the writer joins. The second's takes go with the join (re-filed under the first, as Held Beats are) or to Cuts as "Removed takes"; never stranded. The caret at the join, the place the two met (Final Cut's join happens at the through edit; Descript's at the boundary; the studio's own split leaves the caret at the cut), with no scroll. A paragraph break between two separately written bodies unless the join is the exact undo of a split (open point: the byte-identity rule and the writer's blank line pull different ways; the main session decides).

### 2.8 Remove a section

**Precedent.** Scrivener: Move to Trash ⌘⌫ [S1]. Ulysses: "right-click it in the sheet list and select Move to Trash. The sheet will be moved to your trash folder, where it will remain until you manually empty the folder." [U1]. Notion: "Delete: Deletes the block." [N1]; "Press backspace or delete to delete selected blocks." [N2]. One step, then a place to get it back.

**Studio today.**
1. The tool row's "×" (`Remove [title]`, `sectionTools.ts:445-451`), or Insert ▸ Remove "[title]" (greyed "Put the cursor in a section first." with nothing selected, `commands.ts:1663-1675`; "Remove section" on an untitled one), or the row's right-click, last row, or the palette, or the "/" menu.
2. `removeSection` (`StudioProvider.tsx:4692-4772`): the section leaves with its Held Beats, comments, links, passage links, deliverable rows, breath marks and filed takes captured into a Cut; the notice "Section and its attached records moved to Cuts." with Undo → `restoreSection(removed, atIndex)`; on failure, "This Section was not removed because its Cut records could not be preserved."
- Backspace at a section's start and Delete at its end refuse (`keymap.ts:24-44`); no key removes a section.
- Caret: mapped by the editor to the nearest place; not seen. Scrolls: nothing. Selected: the caret. Undone: the notice's Undo, or the stack.

**Difference.** Matches; the notice with Undo is the studio's precedented shape (`notices-that-pass.md`). No key (Scrivener ⌘⌫, Notion on a selected block): the studio has no "select a whole section" (2.14), so no key could be safe, and the keymap says why. Kept.

### 2.9 Put a section back

**Precedent.** Notion's Trash: "Restore page" (Notion Help, "Duplicate, delete & restore content", as J9 read it 2026-09-25). Ulysses: the trash folder [U1]. Scrivener: the Trash [S1].

**Studio today.**
1. The tree's "Cuts" row opens the Cuts panel (`CutsTab.tsx`): "Search cuts"; each cut's title (`autoDir`), a preview, "Cut [when]", a "Restore" button; "No cuts yet. Removed sections are kept here so nothing is lost."; below, "Removed takes" with "Put back".
2. Restore → `restoreCut` (`StudioProvider.tsx:5996`): `insertSectionAt(doc, cut.section, cut.atIndex ?? doc.sections.length)`; the notice "Section and its attached records restored from Cuts."
- Caret: unchanged. Scrolls: nothing. Selected: nothing. Undone: the stack.

**Difference.** 2 steps, as J9 counted. Two words for one act (Restore, Put back; J9). After Restore the section is back at its old index and nothing shows it: no scroll, no pulse, no caret, while Add and Split reveal (the studio's own QA 11: a writer who got "no scroll, no focus and no confirmation … clicked again"). Notion's page on where a restored page lands: not read this pass, not found.

**Path to take.** One word, "Restore" (ADR 0039; J9). Restore reveals, as Add does: the section pulsed in its place, scrolled into view.

### 2.10 Reorder a section

**Precedent.** Every tool that lists the unit moves it in the list, with a line and an undo:
- Scrivener: "Click an item, drag it, and you will see a horizontal line; move that line between the items where you want to situate the document or folder you're dragging, then release the mouse button." "If you drag an item into the wrong location, you can always undo the drag by pressing Command-Z" [S2]. Keyboard: Edit ▸ Move ▸ Move Up ⌃⌘↑, Move Down ⌃⌘↓ [S1, S2].
- Notion: "Hover over any block and use the ⋮⋮ icon that appears as a handle to drag it around." "Blue guides will appear to show you where it will go." [N1]; "Hold cmd/ctrl + shift + arrow keys to move a selected block around." [N2].
- Word: "To move part of the document, select the heading and drag it to a new location." [W1]. Obsidian: "click and drag the heading within the outline." [O1]. Fade In: "reorder scenes" in the Navigator [F1]. WriterDuet: "Drag the card (scene) into the desired location." "The scene will move to its new location in the script, which you can see in Page view." [F2]. Ulysses: drag, and "you can only rearrange the sheets within a group if the sort setting is set to Manually." [U1].
- The platform patterns: WinUI, "ListViews support drag-based reordering out of the box … At minimum, you add the AllowDrop and CanReorderItems properties." [M1]; Fluent, "ListView and GridView controls support dragging and dropping items within their own controls" [M2]; the APG's rearrangeable listbox moves an option with "Up" and "Down" buttons and Alt+↑/↓ [A2]; the APG treeview does not mention drag and drop at all [A1].
- An animation of the move: not on any page read; not found. Apple's and Material's guidance: not read.

**Studio today.**
- **Drag, in the tree** (`ProjectTree.tsx:280-320`): only a row with `reorder` (the Sections branch, `projectTreeModel.ts:645`) is `draggable`; the whole row is the handle (`cursor: grab`, `projectTree.css:333`; a grip was weighed and refused, ADR 0146). `dragstart` marks the row `.is-dragging` (opacity 0.5); `dragover` on a sibling paints `.drop-before` or `.drop-after`, a 2 px accent line inset at the row's top or bottom (`projectTree.css:345-350`), chosen so "the indicator line matches where the row will land" (`:290-293`); `drop` → `onReorder(fromId, toId)` → `reorderSections` (`StudioProvider.tsx:4591-4607`; a shared project sends `live.moveSection` first) → a splice (`document.ts:1140-1150`). After the drop: nothing. No pulse, no scroll, the page stays where it was, the row's focus is wherever the browser left it. Native HTML5 drag: mouse only, invisible to the keyboard and to automation (S8).
- **Keyboard, in the tree** (`ProjectTree.tsx:445-471`): Move up / Move down, two icon buttons with `aria-label` "Move [title] up/down", disabled at the ends, revealed on hover or `:focus-within` as an overlay at the row's inline end, over the label (`projectTree.css:365-390`; S7). No shortcut. The canvas refuses Alt-Arrow and Mod-[: "reordering already has an honest home: dragging a row in the binder" (`keymap.ts:47-48`).
- **On the page:** nothing drags a section (S8). The rule mark is not a handle; the tool row has no grip.
- Undone: the studio's stack (`applyEdit`), from Edit ▸ Undo; whether ⌘Z on the page reaches it, not traced.

**Difference.**
- The drop line and the dimmed row are Scrivener's line and the platform's default; kept.
- No key moves a section, where Scrivener, Notion and the APG each give one. The glyphs disagree (⌃⌘, ⌘⇧, Alt), so there is no chord to transcribe; the act is standard, the chord is the studio's to choose.
- After a move nothing shows the section in its new place. WriterDuet's sentence is the only one that says the page reflects the move; the studio's own idiom for "look here" is the pulse (ADR 0023: "what a locator row leaves behind").
- The overlay pair covers the row's own title on hover (S7). Its stated precedent is VS Code's explorer (`projectTree.css:369-371`), not read this pass.
- Dragging on the page is Notion's, not the manuscript tools'; its absence is not a gap against the studio's own shape (ADR 0014, one page with an outline beside it). The studio-lens row 156 counts it half done for that reason.

**Path to take.** Drag in the tree, 1 step, as today. The keyboard pair gets a chord, shown in the Edit menu beside the two buttons' act (open point: which chord; ⌥⌘↑/↓ is free of the canvas's refusal, which is about the base keymap's join and lift, but no precedent gives it). After a move by either route, the moved section pulses on the page in its new place and its row keeps focus (APG: focus stays with the moved item, [A2] moves focus with the option). The pair's overlay makes room instead of covering: the label truncates by the pair's width while the pair shows (the row already truncates, `projectTree.css:292-296`). A handle on the page: not required by the evidence; an open point if the owner wants Notion's shape.

### 2.11 Move a section to another document

**Precedent.** Scrivener: drag anywhere in the binder, "If you drag an item onto another item, Scrivener places the first item inside the second item." [S2]. Ulysses: drag "the group, subgroup or sheet" [U1]. Craft: "drag blocks between them" across windows [C1].

**Studio today.** None. No row, no command (`contextMenus.ts`, `commands.ts`); ADR 0135 cut the document-level "Move to". A Campaign holds several documents; a video holds one.

**Difference.** A gap against the manuscript tools; not against the video type. Open point for the Campaign, out of this pass's scope.

### 2.12 Duplicate a section

**Precedent.** Scrivener: Documents ▸ Duplicate ⌘D [S1]. Notion: "Duplicate: Makes an exact copy of the content block." [N1]; ⌘D [N2].

**Studio today.** None. The studio's alternative version of a section is a take, written beside it and compared (ADR 0013; `Add take to "[title]"`).

**Difference.** A gap in name only: a take is the studio's second copy, kept with the section rather than after it. Not a row to add; an open point to record.

### 2.13 Fold a section

**Precedent.** Word: "you'll see a small triangle when you move your cursor over the heading." "Select the triangle to collapse the body text and subheadings below it"; touch: "tap to place your cursor in the heading to see the triangle." [W2]. Docs, pageless only: "Hover over the heading you want to expand or collapse. To the left of the heading, click Expand heading or Collapse heading." [G2]. Notion: toggles, ⌘⌥T [N2].

**Studio today.** None per section. The Skim lens folds the whole page to a title, an opening line and a count per section (`SkimView.tsx`), and a row there opens the section.

**Difference.** The studio has a whole-page fold, not a per-section one; ADR 0014's one continuous page and ADR 0003 weigh against hiding writing in place. Not required; an open point.

### 2.14 Select a whole section; copy and paste it

**Precedent.** Notion: "press Esc to select the entire block." [N1]; "Hold down shift + up/down arrow keys to expand your selection" [N2]; then ⌘D or Backspace act on it. Scrivener: select in the binder, then ⌘D or ⌘⌫ [S1].

**Studio today.** None. A row click picks a section for the commands but selects no text; ⌘A selects the whole page (`AllSelection`, `keymap.ts`). What a copy across a section boundary carries, and what `handlePaste` (`useProseCanvas.ts:899`) makes of it: not traced.

**Difference.** A gap against Notion; the manuscript tools select the unit in the list, which the studio's pick already is. Open point: whether a pick should also select, and what a pasted section keeps (ADR 0166's records question again).

### 2.15 Go to a section

**Precedent.** Docs: "Click the heading you want to go to in the document. You'll move to that place in the document." [G1]. Word: "If you scroll through your document, Word highlights the heading in the Navigation pane to show you where you are." [W1]. Obsidian: "To navigate to that section in the note, click on the heading in the outline." [O1]. Fade In: "quickly move around your script" [F1]. The APG treeview's keys: Down/Up move focus, Enter activates, Home/End, type-ahead [A1].

**Studio today.** A row click → `locateSection` (`EditorPage.tsx:2200-2209`): leave any lens, `scrollToSection` (smooth, `block: 'start'`, `:2122-2126`), `focusSection`, the pulse. The tree's keys follow the APG (`ProjectTree.tsx`). The scroll-spy sets `visibleSectionId`, drawn as `.is-current` (`projectTree.css:204-214`). Skim rows "Open [title]"; the Inspector's "Appears at". No "go to section" in the palette; no next/previous-section key on the page (ArrowDown from a heading enters its first paragraph, `keymap.ts:101`).

**Difference.** Matches. The current-row bar is `box-shadow: inset 2px 0 0` (`projectTree.css:208, 213`), a physical left edge; the chrome is LTR by ruling (FR-U216), so it is a note for the Arabic pass, not a defect today.

### 2.16 The counts and the runtime

**Studio today.** The Inspector's card: "Section", the title, Role, the stage row, "Words", the cap row, "Runtime ≈ [n] min" on spoken surfaces, "Short" (`InspectorTab.tsx:2141-2166`). The tree's branch "Sections" with a count; Skim's "[n] words" or "empty"; the tool row's chips "Short", "[n] sources", "[n] takes" (`sectionTools.ts:405-436`); the badges "Setup", "Payoff", "Held Beat" / "Held Beats · [n]" at the heading's start (`chrome.ts:638-710`, `dir="ltr"`, the page's `lang`).

**Precedent.** A per-section count beside the outline: Highland lists "synopses and notes" [F3]; Final Draft's scene length and Scrivener's outliner columns: not read; not found. Kept as the studio's own instruments; their words are English (the Arabic pass).

### 2.17 A section at the hand-off

**Studio today.** `deliverySectionTitle` (`publishChrome.ts:351-364`): the section's title; when the delivery language is not the default and the title still equals the slot's English label, the slot's `labels[code]`; otherwise the title, "an untranslated label is honest, an invented one is not" (ADR 0219 §4). The walk (H1): "Delivery language Arabic" was set from the writing.

**Difference.** The hand-off is the one place a seeded English title becomes Arabic; the page never does. For the Arabic pass. Precedent (Scrivener's Compile, Final Draft's export): not read; not found.

### 2.18 The counts, before and after

| Act | Precedent | Studio today | After | Caret / scroll / undo after |
|---|---|---|---|---|
| Add at end | 1 (⌘N; the end) | 1 (button) · 2 (menu, but the row's words disagree with its act) | 1 · 2 | new heading (with a placeholder) / into view / 1 step |
| Add after this | 1 | 1 (tool row) · 2 (menu, right-click) · 2 ("/") | same | same |
| Add here | 1 (Descript "/") | 2 (menu) · 2 ("/") | same | same |
| Rename | type on the page | type on the page | same | keystrokes |
| Role | 1–2 (a menu row) | 2 (marker, select) or 3 (dock, card, select); none from the page when the title is the role | 2 from every section | unchanged / dock opens / 1 step |
| Split | 1 (⌥⌘K) | 1 · 2 | 1 · 2 | new heading / NO scroll when in view / 1 step; the rule stated once |
| Join | 1 (⇧⌘M) | 1 · 2 | 1 · 2 | the join point / no scroll / 1 step; one rule for title and role; takes kept |
| Remove | 1 (⌘⌫) | 1 (×) + notice · 2 | same | nearest / none / the notice's Undo |
| Restore | 1–2 | 2 + notice; nothing revealed | 2 + notice, revealed | the section / into view, pulsed / stack |
| Reorder, drag | 1 + a line | 1 + a line; nothing after | 1 + a line, pulsed | row keeps focus / page pulses / stack |
| Reorder, keys | 1 (a chord) | 2+ (reach the overlay, press) | 1 (a chord) or 2 | same |
| Reorder, page | Notion only | none | none required | — |
| Move to document | 1 (drag) | none | open (Campaign) | — |
| Duplicate | 1 (⌘D) | none (a take) | open | — |
| Fold | 1 (a click) | none (Skim) | open | — |
| Select whole | 1 (Esc) | none | open | — |
| Go to | 1 (click) | 1 (click), keys as the APG | same | heading / into view, pulsed / — |

---

## 3. The layout and the feel

### 3.1 The heading row

**What the page draws** (`canvasSchema.ts:126-143`, `chrome.ts:617-710`, `sectionTools.ts:398-454`, `canvas.css:61-141, 249-257`, `editor.css:1300-1350`, `marks.css:303-307`):

```
div.pc-section[data-section-id]            position: relative; no dir (inherits the page's ltr)
  div.ed-section-tools  (widget, contenteditable=false)   position: absolute; inset-block-start: 0;
      [Short] [n sources] [n takes] [+] [×]                inset-inline-end: 0; opacity 0 → 1 on :hover / .is-caret
  h2.pc-heading                              display: flex; align-items: baseline; flex-wrap: wrap;
                                             gap: 12px; padding-inline-end: 10rem; NO dir
    ::before                                 20px × 1px rule; accent when a marker is present
    button.pc-marker "HOOK"                  uppercase, letter-spaced, English; only when title ≠ role label;
                                             tabindex=-1; mousedown → the Inspector's Role select
    span.pc-heading-text[dir=auto]           flex: 1; min-inline-size: 0
      [Setup] [Payoff] [Held Beats · n]      widgets at the span's start, dir=ltr, lang = the page's
      the title
  p.pc-para[dir=auto] …                      max-inline-size: the measure; "Write…" when empty, at inset-inline-start: 0
```

**Left to right (an English title).** Rule, marker, title, left to right; the title wraps inside the width left after the 160 px gutter; the tool row sits in the gutter's corner. Designed so, and it reads as designed.

**Right to left (an Arabic title), from the code, and seen (S1–S3, S6).** The `h2` has no `dir`, so it is a left-to-right flex row: the rule and the marker are its first items, at the far left; the text span is last. The span's `dir="auto"` resolves right-to-left from the title's first strong character, so the title aligns to the span's right edge, and that edge is the `h2`'s content edge: 160 px in from the section's right, because `padding-inline-end` on a left-to-right box is its right. The paragraph under it, its own `dir="auto"`, aligns to the column's right edge. So:

- the title stands 160 px in from the right, not level with its paragraph (S1, the owner's "padding on the right");
- the rule mark and the English marker sit at the far left, a whole line away from the title they belong to (S2, S6);
- the tool row is pinned at the top-right corner, the end an Arabic reader starts from, beside or over the title's first word (S3);
- a long title wraps inside `423 − 160 − 20 − 12 − (marker + 12)` ≈ 160–230 px, "about half the column" (S1) and three lines with a marker (S4, S5);
- the badges, `dir="ltr"` isolates at the span's logical start, sit at the title's right end; they read as one line;
- an empty heading has no strong character, so it resolves left to right, as does an empty paragraph, whose "Write…" therefore sits at the left of an otherwise Arabic section (`canvas.css:280-287`, `inset-inline-start` of a left-to-right box). From the code, not seen.

The class, in one sentence: **the heading line is laid out in the page's direction while its title is laid out in its own.** Every symptom the owner named is this one fact; the gutter and the pinned tool row are its two accomplices. There is no physical `left`/`right` property in `canvas.css` or `marks.css` (grep); ADR 0125's logical law is kept, and it is not enough, because a logical property resolves against the element's own direction, and the element has none.

**The direction model the precedents use.** Notion: "Notion supports auto-detection of language direction in most text-based blocks, except for simple tables." "You can manually set text direction at the block level. To do this, hover over a block, then select ⋮⋮. In the menu that appears, hover over Text direction and select your desired direction." "The Notion interface will be mirrored for those languages in your desktop and mobile app." [N3]. Word: two Home ▸ Paragraph buttons, Left-to-right and Right-to-left, per paragraph (corpus, `arabic-writing-software.md:86`). Docs: typing right-to-left content turns on the direction controls; the interface mirrors only with the account's language (corpus, `rtl-and-localization.md:11`). The studio's paragraphs already match: `dir="auto"` each, and a direction the writer sets by the toolbar's pair (ADR 0175), stored as spans over `body` (`document.ts:229-236`). The heading has only the inner span's auto, and ADR 0175's spans never reach it, because a title is not in `body`.

**The path.**
1. The heading line takes the title's direction. Either the `h2` carries `dir` computed from the title's text at `toDOM` time (`node.textContent`, the rule `languageOfText` already gives `autoDir`), or the `h2` carries `dir="auto"` and the marker button carries `dir="ltr"` so the auto rule reads past it to the title (HTML's auto rule skips descendants that set their own `dir`). Then the rule, the marker and the padding follow the title with no further CSS, because the flex row and the logical padding resolve against the `h2`'s own direction. An empty title has no direction of its own: that is where sections meet the Arabic pass, which owns the project's language; the heading's fallback direction is the project's.
2. The 160 px gutter goes. The tool row gets a place no title can reach. Two shapes the precedents give: outside the text, in the margin (Notion's handle "in the left margin" [N1]; Docs' fold control "To the left of the heading" [G2]), or in flow at the line's own end. The record takes the second: the row becomes the heading line's last flex item (`margin-inline-start: auto`, revealed by opacity as now, `pointer-events` gated as now), so it never overlaps, never reserves more than its own width, never jumps (the box is always there, only its paint changes; the comment at `canvas.css:76-82` wanted exactly that), and follows the heading's direction for free. The margin route depends on the column's free space, which a narrow window has none of.
3. The marker and the badges stay isolates in the page's language (`lang`, `dir="ltr"`) at the heading's logical start; what they say is the Arabic pass's.
4. The empty heading shows the fallback word as a placeholder, in the paragraph placeholder's own idiom (C-015), so a split or an added section never shows a bare rule mark or an English role standing in for a title (S4).
5. A title that begins with a number or a Latin name resolves left to right by the first-strong rule (`rtl-and-localization.md`, the corpus's un-isolated-run hazard). Notion gives the writer a per-block "Text direction" for this; ADR 0175 gives the studio's paragraphs the same pair. Open point: extend the pair to the heading (a section-level direction beside `paragraphDirections`), which is a field the studio does not have today and this pass does not invent.

### 3.2 The tree row

**What the tree draws** (`ProjectTree.tsx:296-480`, `projectTree.css:158-215, 285-311, 325-395`):

```
div.pt-row[role=treeitem][draggable=true]   flex; nowrap; gap 4px; padding-inline-end 8px; cursor: grab
  span.pt-twisty-hit                         (an end node: the hit box only)
  span.pt-label > bdi.isolate-auto[lang]     the title; min-inline-size 0; overflow hidden; text-overflow: ellipsis
  span.pt-note                               the role's English label when it differs from the title; flex: 0 100 auto; ellipsis
  span.pt-count · span.pt-people             (a branch's count; who is here)
  span.pt-move  [↑] [↓]                      absolute; inset-inline-end 8px; opacity 0; pointer-events none → shown on :hover / :focus-within, over the label
.is-current: box-shadow: inset 2px 0 0 accent   .drop-before / .drop-after: box-shadow: inset 0 ±2px 0 accent   .is-dragging: opacity .5
```

**Seen (S7) and from the code.**
- The title is an isolate (`<bdi>`), so an Arabic title reads right to left inside the left-to-right row, and the row's own order (title, then role) holds: "المقدمة Hook".
- The ellipsis is applied by `.pt-label`, a left-to-right box, at ITS end, the right; for the Arabic text inside, the right is the logical START. So a long Arabic title loses its beginning and keeps its tail, "المصب عبر سبع قرى …" (S7). This is the risk `rtl-chrome-hardening-and-logical-css.md` §49 named and asked to be verified "with an actual long Arabic title under real ellipsis clipping"; it is a live defect, confirmed on 2026-09-25.
- Nothing shows the whole title: the CSS comment says "the title attribute carries the whole label" (`projectTree.css:170-171`), and no row carries a `title` attribute (`ProjectTree.tsx`, grep). A promise the code stopped keeping.
- The Move pair is drawn over the label's end while the row is hovered or focused (S7: "Untitled secti ^ H∨"). Its own comment names VS Code's explorer as the precedent (not read this pass).
- The drop line is a full-width 2 px inset at the target row's top or bottom, chosen by list index, so it is right in either direction; the dragged row dims to half. Scrivener's "horizontal line" [S2] and Notion's "Blue guides" [N1] are the same signal.
- The chevrons are vertical and need no mirroring; the twisty "Closed points along the reading direction" by a 90° rotation (`projectTree.css:285`); the current-row bar is a physical left inset (`:208, :213`). The chrome is left-to-right by ruling (FR-U216), so these are notes for the Arabic pass.

**The path.**
1. The truncating element carries the text's direction: `autoDir(row.label)` on `.pt-label` itself (the `<bdi>` inside is not the box that clips). Then the ellipsis lands at the logical end and a long Arabic title keeps its beginning. This is the corpus's own recommendation (§49: "the truncating element itself to carry (or inherit) the correct resolved `dir`").
2. The whole title on hover, as the stylesheet already promises: a `title` attribute on the row, or the tooltip the studio uses elsewhere (the owner's rule: icons are named on hover, never worded rows; a cut title is not an icon, but the mechanism is the same one).
3. The Move pair makes room: while it shows, the label's box ends before it (`padding-inline-end` equal to the pair's width on `:hover`/`:focus-within`, or the pair in flow at the row's end with the count). The row already truncates, so the cost is a few characters for the hover's duration, never the title under two buttons.
4. The pair gets a chord (2.10), so a keyboard writer never has to find the overlay.

### 3.3 The motion

**Today.** Going to a section: a smooth scroll to the top of the view and the pulse (1.4 s; Chrome DevTools' `dom-update-highlight` shape: held, then released; one flash, WCAG 2.3.1; the tint and an inset bar together, 1.4.1). Add and Split: the same reveal. Join, Remove, Restore, Reorder: nothing moves except the DOM. The tool row and the Move pair fade by `--w-motion-overlay`. Under reduced motion the scroll is off and the pulse is held flat (`projectTree.css:425-449`, `pulse.ts`).

**Precedent.** No page read documents an animation for a moved section or block; Notion's guides and Scrivener's line are static marks during the drag. Apple's and Material's guidance on drop feedback: not read. Not found.

**The path.** Keep the pulse as the one "look here" (ADR 0023) and use it after every act that changes where a section is: a drop, a Move up/down, a Restore, a Join (on the joined section). No scroll after a Split at a visible caret, or after a Join or a drop; the writer is already looking. Nothing new is invented: it is the studio's own idiom applied to the acts that lack it.

### 3.4 Narrow widths

- The heading's 160 px gutter is fixed, so the title's width shrinks with the column while the gutter does not: at a 320 px column the title would have about 100 px. After §3.1 the tool row costs its own width only (about 90 px with three chips; 56 px with the two buttons), and only at the heading line's end.
- The tree at the dock's width: the label truncates, the role note yields first (`.pt-note`, `flex: 0 100 auto`, after the 2026-08-16 walk that saw a title at 0 px); the pair covers the end on hover (§3.2).
- The phone: the wall (ADR 0150); out of scope here.

### 3.5 Against the published patterns

| Pattern | The published shape | The studio | Reads |
|---|---|---|---|
| Notion's block handle and drop line [N1, N2] | a ⋮⋮ handle in the margin; "Blue guides" where the block will go; ⌘⇧↑/↓; Esc selects; Turn into; Duplicate; Delete | no handle on the page; the tree's line; no chord; no whole-section select; Turn into = the marker / Role; no Duplicate (a take); Remove | a manuscript with an outline, not a block page: the line and the acts match in the tree; the chord and the select are the gaps |
| APG treeview [A1] | Down/Up/Right/Left/Home/End/Enter/type-ahead; no drag and drop in the pattern | the same keys (`ProjectTree.tsx`); drag added on top; a Move pair for the keyboard (WCAG 2.1.1) | matches; the pair follows the APG's rearrangeable listbox [A2], which gives its buttons a chord |
| Word's Navigation pane [W1] | click to go; drag a heading to move its part; right-click to add or change level; the current heading highlighted as you scroll | click to go; drag the row; right-click adds, joins, removes, marks; the current row highlighted | matches |
| Docs' outline [G1, G2] | click to go; "Remove from outline"; fold "To the left of the heading" in pageless | click to go; no per-section fold | matches on the outline; fold is open |
| Word's collapse [W2] | a triangle on hover at the heading; right-click Expand/Collapse all | none | open |
| Fluent / WinUI [M1, M2] | reorder within a list by drag, `CanReorderItems`; a drag caption | native HTML5 drag with the row as the ghost | matches the default |
| HIG drag and drop; Material lists | not read | — | not found |
| Notion's right-to-left [N3] | the interface mirrors with the display language; each block detects its direction; a per-block Text direction | the chrome stays left-to-right by ruling; each paragraph detects; a per-paragraph direction (ADR 0175); the heading line does not follow its title, and cannot be set | the heading is the gap (§3.1) |
| `rtl-chrome-hardening-and-logical-css.md` §49 | the ellipsis at the wrong logical end when the truncating element lacks the resolved `dir` | live in the tree (S7) | confirmed, fix in §3.2 |

---

## 4. Both languages

### 4.1 A section's title and role in an Arabic project

- **The seeds.** `createDocument` writes `title: slot.label` for every slot with `seed !== false` (`document.ts:840-863`): "Hook", "Context", "Payoff beat", "CTA" (`formats.ts:57-59, 84`). An Arabic writer's first page is four English headings and "Write…" (A1; `keymap.ts`, `PLACEHOLDER`). `seeded-section-templates-and-roles.md`: starting blank is the standard, and the seeds are English in every tool that has them.
- **The role words.** `roleLabel` reads `slot.label` (`InspectorTab.tsx:213`) on the marker, the Inspector's select, the tree's note, Skim's marker and the tool row's spoken names. The Arabic overlay `labels.ar` exists for `section` ("القسم") and `cta` ("دعوة لاتخاذ إجراء") in the long video and for none of `hook`, `context`, `payoff`; `arabic-section-role-words.md` found Hook mixed (الخطاف / الهوك / جملة الجذب), Section "قسم", CTA "دعوة لاتخاذ إجراء", Context and Payoff only inside compositions, and Cold open, Point, Proof and Dek with no attested form. The overlay's gaps follow that evidence (ADR 0219 §4: "an untranslated label is honest, an invented one is not"). Its one consumer is the hand-off (`publishChrome.ts:351-364`).
- **The fallback word.** "Untitled section", English, at 34 sites (`grep`), one word with many homes.

### 4.2 What decides the language of the seeded words, and how sections meet it

The Arabic pass owns the project's language and the chrome. Sections meet it at five seams:

1. **The seeds' titles and the placeholder** come from the project's language: one home (`createDocument`, `PLACEHOLDER`), one change.
2. **The heading's direction is the section's own**, from its title, never the project's (§3.1). The one case with no title, an empty heading or an empty paragraph, has no direction of its own and takes the project's: that fallback is the Arabic pass's rule, read here.
3. **The role words** are one string in one home per slot (`label`, `labels`); whichever rule the Arabic pass sets for the seeds sets the marker, the select, the tree note, Skim and the hand-off together. This pass adds only: the marker's placement follows the heading's direction, and the role must be reachable from every heading (2.5).
4. **The fallback word** should have one home the 34 sites read, so the Arabic pass can change it once.
5. **The chrome around a section** (the chips, the badges, the notices, the tree's branch names, the Inspector's labels) is English by ruling (FR-U216) and stays so until the owner's word; it already carries the page's `lang` so a screen reader does not read it with Arabic rules (`sectionTools.ts:16-27`).

### 4.3 A mixed project

- **An English heading over Arabic text.** Each block resolves its own direction (Notion's rule [N3]; the studio's `dir="auto"` per paragraph). The heading line is left to right, rule and marker at the left, the tool row at the right; the paragraphs are right to left. That is the standard and needs nothing.
- **An Arabic heading over English text.** The reverse, once §3.1 lands: the heading line right to left, its rule, marker and tool row on the right; the paragraphs left to right.
- **An Arabic title with an English role marker.** The marker is a `dir="ltr"` isolate at the heading's logical start, so it stands at the right, before the title in reading order, "HOOK المقدمة" read right to left. The word is the Arabic pass's; its place is right.
- **The tree.** Left-to-right chrome holding a right-to-left title in an isolate: "المقدمة Hook" reads title then role, the row's order, in both cases; the ellipsis fix (§3.2) makes a long title keep its beginning.
- **The Promise strip** (A2, P3): the label "PROMISE" and an Arabic sentence in an isolate; the Arabic pass.
- **A title that begins with a number or a Latin word** resolves left to right; Notion's per-block direction is the precedent for letting the writer say otherwise; the studio has it for paragraphs (ADR 0175) and not for headings (§3.1, point 5).
