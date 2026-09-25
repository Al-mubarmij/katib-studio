# Sections audit, 2026-09-25

_Every element and behaviour of a section today, marked kept, changed or gone against the records in `journeys/` and `patterns/`, with file:line at HEAD `70733db2`. Provenance: Fable 5.1 · subagent · 2026-09-25. Read-only; nothing changed. "Seen" points at the main session's first-hand items (the brief's 1–8, the walk's S1–S9); everything else is from the code._

## 1. Every element and behaviour

| # | Element or behaviour | Where | Today | Record | Mark |
|---|---|---|---|---|---|
| 1 | the section node `section {id, role} → heading, paragraph+`, `isolating` | `packages/core/src/canvasSchema.ts` | one page, sections as nodes | journeys, all | kept |
| 2 | the heading `h2.pc-heading` with `button.pc-marker` and `span.pc-heading-text[dir=auto]` | `canvasSchema.ts:126-143` | the `h2` has no `dir` | `a-section-heading-on-the-page.md`, Differences "all" | **changed**: the `h2` takes the title's direction |
| 3 | the marker, shown only when the title differs from the role's label | `ProseCanvas.tsx:443-450` | suppressed to avoid "— HOOK Hook" | heading record, Difference 3 | kept; the way in from a marker-less heading is an open point |
| 4 | the marker's mousedown opens the Inspector's Role select | `chrome.ts:426-431`, `EditorPage.tsx:2416-2419, 2358-2359` | works | journeys/working-with-sections step 3 | kept |
| 5 | `padding-inline-end: 10rem` on every heading | `canvas.css:70-83` | a 160 px gutter, on the LTR end (seen 2, S1) | heading record, Difference 2 | **gone**; the tool row takes only its own width, in flow |
| 6 | the rule `::before`, 20 px, accent with a marker | `canvas.css:98-109` | a flex item at the LTR start (S2) | heading record, Difference 1 (the rule) | kept as the studio's own; follows the `h2`'s direction once set; open point |
| 7 | `.pc-marker` uppercase, letter-spaced, English | `canvas.css:123-141`, `InspectorTab.tsx:213` (`slot.label`) | English on every surface (A3, S6) | heading record; §4 | kept in place; its words are the Arabic pass's |
| 8 | `.pc-heading-text` `flex: 1; min-inline-size: 0` | `canvas.css:249-257` | the title wraps in what the gutter and marker leave (S1, S4) | heading record | kept; regains its width when 5 goes |
| 9 | the tool row widget at `offset + 1`, side −1 | `chrome.ts:659-669` | a widget before the `h2` | heading record, Difference 2 | **changed**: placed as the heading line's last item, in the heading's direction |
| 10 | `.ed-section-tools` absolute, `inset-inline-end: 0`, opacity-revealed, `pointer-events` gated | `editor.css:1300-1320`, `marks.css:303-307` | pinned to the section's LTR-end corner (S3) | same | **changed** (position); the reveal and the gating kept |
| 11 | the chips "Short", "[n] sources", "[n] takes" with their spoken names | `sectionTools.ts:405-436` | fine | same | kept |
| 12 | "+" `Add section after [title]`, "×" `Remove [title]` | `sectionTools.ts:439-451` | fine | same | kept |
| 13 | the badges "Setup", "Payoff", "Held Beat" / "Held Beats · [n]" at `offset + 2`, `dir="ltr"`, the page's `lang` | `chrome.ts:670-710`, `sectionTools.ts:16-27` | at the span's logical start | heading record | kept |
| 14 | a `lang` on the heading's text only | `passageLanguage.ts` | fine | — | kept |
| 15 | no placeholder in an empty heading | `shared/canvas/keymap.ts:227-240` (paragraphs only) | a blank line, or the role's word standing in (S4) | heading record, Difference 1; journeys | **changed**: the fallback word as a placeholder |
| 16 | "Write…" placeholder at `inset-inline-start: 0` of an empty `dir=auto` paragraph | `canvas.css:280-287`, `keymap.ts:72` | resolves LTR in an Arabic section (from the code) | §4.2 seam 2 | changed by the Arabic pass (the empty block's fallback direction) |
| 17 | `.pc-section { position: relative }` | `canvas.css:61-65` | the tool row's containing block | — | kept |
| 18 | "+ Add section" row; the empty-page line | `ProseCanvas.tsx:1150, 1171-1176`, `editor.css:1364-1404` | fine | journeys step 1 | kept |
| 19 | `addSection` → `blankSection()` at the end or after an id; returns the id | `StudioProvider.tsx:4617-4631`, `document.ts:3080-3082` | no role on a new section | journeys | kept |
| 20 | `addSectionAndReveal` → `revealSection`: lens off, pick, focus, smooth scroll to `block: 'start'`, pulse | `EditorPage.tsx:2226-2255`, `useProseCanvas.ts:651-668`, `pulse.ts` | the reveal | journeys | kept for Add and Go to; **changed** for Split (no scroll when in view) |
| 21 | Insert ▸ "Add section at end" when the selected section has no title, but `run` adds after it | `commands.ts:1655-1662` | the row's words disagree with its act (S9) | journeys Difference; §2.1 | **changed**: the words follow the act |
| 22 | Insert ▸ Remove "[title]" · "Remove section"; greyed "Put the cursor in a section first." | `commands.ts:1663-1675`, `:415` | fine; the untitled case names nothing | §2.8 | kept; the untitled wording follows 21's rule |
| 23 | Split "[title]" here, ⌥⌘K, greyed "Put the cursor where the new section should start." | `commands.ts:1670-1696` | fine | `split-and-join.md` | kept; the help states the rule |
| 24 | Insert a section here | `commands.ts:1697-1710` | fine | same | kept |
| 25 | Join with "[next]", ⌥⇧⌘K, greyed on the last section | `commands.ts:1711-1748` | names what it absorbs, not what it drops (S5) | same, Difference 4 | kept; the help states the rule |
| 26 | the "/" menu with the five section rows | `contextMenus.ts:470-490`, `useProseCanvas.ts:184` | Descript's gesture, present | §2.3 | kept |
| 27 | the row's right-click menu | `contextMenus.ts:229-252` | as the menu record | `a-section-in-the-project-tree.md` | kept |
| 28 | `startSplitSection`: read the caret, split, reveal the new part | `EditorPage.tsx:3867-3872` | scrolls the new heading to the top (S4) | `split-and-join.md`, Difference 3 | **changed**: no scroll when in view |
| 29 | the split's rule: first keeps id, title, Held Beats, promises, Short mark, intention, obstacle, translation, takes; second gets a copy of role, lanes, links; anchors by words; breath marks by offset; marks clamped | `sectionSplit.ts:1-96` | transcribed from Scrivener, the Short mark apart | same, Difference 2 | kept; printed once in the help |
| 30 | the role copied on a split against a `max: 1` slot | `sectionSplit.ts:70-73`, `formats.ts:57` | two Hooks, nothing said (S4) | journeys/splitting variants | open point |
| 31 | `startJoinWithNext`: no reveal, no caret rule | `EditorPage.tsx:3884-3886` | the caret mapped by the patch; a scroll seen (S5) | `split-and-join.md`, Difference "caret" | **changed**: caret at the join, no scroll |
| 32 | the join's rule: title `firstWritten`, role `firstWritten`, reel OR, lanes union, anchors carried, Held Beats and promises re-filed | `sectionSplit.ts:375-…` | a mixed rule (S5) | same, Difference 4 | **changed**: one rule, Scrivener's |
| 33 | the join's bodies meet with nothing between | `sectionSplit.ts` header | may fuse two paragraphs (from the code) | journeys/splitting variants | open point |
| 34 | the second section's takes after a join | `takes.ts:143-145`; neither join touches the takes store | stranded (from the code) | `split-and-join.md`, Difference "takes" | **changed**: re-filed |
| 35 | `removeSection` → Cuts with records; the notice with Undo; the refusal notice | `StudioProvider.tsx:4692-4772` | fine | `the-cuts-tray.md` | kept |
| 36 | Backspace at a start, Delete at an end, Enter: refused; Alt-Arrow, Mod-[ refused | `shared/canvas/keymap.ts:17-48` | fine | `split-and-join.md`, last row | kept |
| 37 | Cuts: "Search cuts", the rows, "Restore", "Put back", the empty lines | `CutsTab.tsx` | two words for one act | `the-cuts-tray.md` | **changed**: "Restore" |
| 38 | `restoreCut` → `insertSectionAt(…, cut.atIndex ?? end)`; the notice; nothing revealed | `StudioProvider.tsx:5996, 6048` | the section back, unseen | same, Difference 4 | **changed**: revealed |
| 39 | the tree's Sections branch: label, count; rows `title || 'Untitled section'`, `note` = role, `location`, `reorder` | `projectTreeModel.ts:616-656` | fine | tree record | kept |
| 40 | `.pt-row` flex, nowrap, `padding-inline-end` 8 px; the stale comment "the title attribute carries the whole label" | `projectTree.css:158-173` | no `title` attribute exists (`ProjectTree.tsx`) | tree record, Difference "ellipsis" | **changed**: the whole title on hover |
| 41 | `.pt-label` ellipsis on a box with no `dir`, the `<bdi>` inside | `projectTree.css:292-296`, `ProjectTree.tsx:414-416` | an Arabic title loses its beginning (S7) | same | **changed**: `autoDir` on the truncating box |
| 42 | `.pt-note` yields first (`flex: 0 100 auto`) | `projectTree.css:306-311` | fine | tree record | kept |
| 43 | `.is-current` `box-shadow: inset 2px 0 0` | `projectTree.css:204-214` | a physical left bar | tree record | kept (LTR chrome by ruling); the Arabic pass's note |
| 44 | `draggable` rows, the row as handle, `cursor: grab`, `.is-dragging` .5 | `ProjectTree.tsx:296-320`, `projectTree.css:333-343` | mouse only (S8) | `reordering-sections-by-drag.md` | kept |
| 45 | `.drop-before` / `.drop-after` 2 px inset lines by list index | `ProjectTree.tsx:290-293`, `projectTree.css:345-350` | fine | same, Difference 2 | kept |
| 46 | drop → `reorderSections` (shared: `live.moveSection`) → splice; nothing after | `StudioProvider.tsx:4591-4607`, `document.ts:1140-1150` | no pulse, no focus rule | same, Difference 3 | **changed**: pulse; row keeps focus |
| 47 | Move up / Move down, `aria-label` with the title, disabled at the ends | `ProjectTree.tsx:445-471` | fine | tree record | kept |
| 48 | `.pt-move` absolute overlay at `inset-inline-end`, over the label on hover/focus | `projectTree.css:365-390` | covers the title (S7) | tree record, Difference 5/6 | **changed**: makes room |
| 49 | no chord for the pair | `commands.ts` (none); `keymap.ts:47-48` | — | `reordering-sections-by-drag.md`, Difference 7 | **changed**: a chord (which one: open) |
| 50 | no live region after a keyboard move | `ProjectTree.tsx` | — | same, Difference 8 | open point |
| 51 | the tree's APG keys; a click → `locateSection`; scroll-spy | `ProjectTree.tsx`, `EditorPage.tsx:2122-2126, 2200-2209, 1482-1484` | fine | tree record | kept |
| 52 | Skim rows "Open [title]", the marker, the opening line, "[n] words" / "empty" | `SkimView.tsx` | fine | §2.13, §2.16 | kept |
| 53 | the Inspector's card: "Section", the title, Role (English `slot.label`, "No role"), stage, "Words", cap, "Runtime ≈", "Short"; "No section selected. Scroll to or click a section." | `InspectorTab.tsx:1690-1722, 2141-2170` | fine; no record | journeys step 3 | kept; a record is an open point |
| 54 | the seeds: `title: slot.label` for `seed !== false` | `document.ts:840-863`, `formats.ts:56-84` | English (A1) | §4.1 | the Arabic pass |
| 55 | `labels.ar` on `section` and `cta` only; consumed by the hand-off only | `formats.ts:66, 84`, `publishChrome.ts:351-364` | the page never uses it | §4.1, §2.17 | the Arabic pass |
| 56 | "Untitled section" at 34 sites | `grep` (`chrome.ts:201`, `projectTreeModel.ts:642`, `InspectorTab.tsx:2147`, `CutsTab.tsx:115`, `SkimView.tsx:83`, …) | one word, many homes | §4.2 seam 4 | kept as one word; one home is an open point |
| 57 | no rename in the tree; no Duplicate; no fold; no whole-section select; no move to another document; no page handle | `contextMenus.ts`, `commands.ts` | — | §2.11–2.14; the records' Differences | kept absent; each an open point, none required by the evidence |
| 58 | `Binder.tsx` | mounted nowhere | dead | — | gone (already unused) |

## 2. Every physical property or missing `dir` that breaks a right-to-left section

Grep of `canvas.css`, `marks.css`, `editor.css` (the section rules) and `projectTree.css` for `left`, `right`, `padding-right`, `margin-left`, `text-align: left`: none in the section rules. The breakage is not physical properties; it is logical properties resolving against elements that have no direction of their own, and boxes that clip text they do not know the direction of.

| # | Where | What | Breaks |
|---|---|---|---|
| R1 | `canvasSchema.ts:126, 129` | `h2.pc-heading` has no `dir`; only the inner span has `dir="auto"` | the whole heading line is laid out in the page's direction: the rule and marker at the left, the padding at the right (S1, S2, S6) |
| R2 | `canvas.css:83` | `padding-inline-end: 10rem` on that `h2` | 160 px at the RIGHT under an Arabic title; the title stands in from its paragraph's edge (seen 2, S1) |
| R3 | `canvas.css:98-104`, `:123-141` | the rule and the marker as the first flex items of an LTR row | both at the far left of a right-to-left title (S2, S6) |
| R4 | `editor.css:1300-1320` | `.ed-section-tools` at `inset-inline-end: 0` of `.pc-section`, which has no `dir` | the tool row at the right corner, where an Arabic title begins (S3) |
| R5 | `canvas.css:280-287` | the paragraph placeholder at `inset-inline-start: 0` of an EMPTY `dir="auto"` paragraph, which resolves LTR | "Write…" at the left of an Arabic section (from the code, not seen) |
| R6 | `document.ts:229-236` (ADR 0175) | a set direction is a span over `body`; a title is not in `body` | a heading that begins with a number or a Latin word cannot be turned right to left by the writer |
| R7 | `projectTree.css:292-296` with `ProjectTree.tsx:414-416` | `text-overflow: ellipsis` on `.pt-label`, an LTR box; the `<bdi>` inside carries the direction, the box does not | an Arabic title is cut at its beginning and keeps its tail (S7); the corpus's §49 risk, live |
| R8 | `projectTree.css:170-171` | the comment promises a `title` attribute that carries the whole label; none exists | a cut title, in either direction, cannot be read whole |
| R9 | `projectTree.css:365-390` | `.pt-move` overlaid at `inset-inline-end` over the label's end | the buttons sit over the title's end; for an Arabic title in the LTR row that end is the title's beginning (S7) |
| R10 | `projectTree.css:204-214` | `.is-current` `box-shadow: inset 2px 0 0` (a physical left inset) | nothing today (LTR chrome by ruling); would sit on the wrong side of a mirrored tree |
| R11 | `projectTree.css:285-287` | the twisty rotates 90° for "open"; closed "points along the reading direction" as drawn, LTR | nothing today; a mirrored tree would need the closed glyph flipped (the file's own line 6 says so) |
| R12 | `sectionTools.ts:16-27`, `chrome.ts:670-710` | the badges and chips carry `dir="ltr"` and the page's `lang` | correct: isolates in the page's language; listed so no one "fixes" them |

Fixes R1–R4 are one change: the heading line takes the title's direction (§3.1 of the journey document), the gutter goes, the tool row joins the line. R5 and R6 are where sections meet the Arabic pass (the empty block's fallback direction; a set direction for a title). R7–R9 are the tree row's three fixes (§3.2). R10–R11 wait on the owner's word for the Arabic chrome (FR-U216).
