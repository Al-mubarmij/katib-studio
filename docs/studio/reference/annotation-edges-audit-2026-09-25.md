# Annotation edges: the audit

**Provenance:** Opus 5.5 (claude-opus-5-5) · subagent · 2026-09-25. Read-only, against HEAD `3ea9ac0b`. Every file:line is HEAD's; another session's uncommitted edits to `chrome.ts`, `ProseCanvas.tsx`, `FormattingToolbar.tsx` and the comment components were on disk during the pass, so a working-tree read of those files shifts some lines. Nothing was walked in a browser; "checked" means the real core functions were run on the case (`check/grow.ts`, `grow2.ts`, `grow3.ts`).

**Against:** `typing-at-the-edge-of-formatted-text.md`, `typing-at-the-edge-of-an-annotated-range.md`, `stepping-out-of-a-mark.md`, `journeys/writing-around-annotated-words.md`, and the model in `annotation-edges-2026-09-25.md` §4. **Kept** means today matches the records. **Changed** means the records say otherwise. **Gone** means code or a rule that has no place under the records. Every "changed" at an anchored record's edge waits on the owner's choice (§4.6, point 1).

## 1. Formatting: Bold, Italic, Underline, Strikethrough, Emphasis mark, Highlight, Text colour

Kinds: `packages/core/src/textMarks.ts:20-50`. Real ProseMirror marks: `packages/core/src/canvasSchema.ts:219-244`, all `inclusive` by default, with the reason at `:197-217`. Drawing: `apps/studio/src/pages/editor/canvas/marks.css:327` (bold), `330` (italic), `348` (underline), `363` (strikethrough), `384` (emphasis), `418-450` (highlight), `453` on (colour).

| Edge or act | Today | File:line | Record | Verdict |
|---|---|---|---|---|
| End of a run, mid-line or at the paragraph's end | the next letters continue it | `canvasSchema.ts:197-244` (the default; PM1) | continues | kept |
| Start of a run, mid-line | the letter before leads; plain beside plain | ProseMirror `ResolvedPos.marks()` (PM2) | plain | kept |
| Start of a run that opens its paragraph | the run continues backward | PM1 | continues; the pressed button shows it | kept |
| After a space that follows a run | takes the space's formatting | PM2 | same | kept |
| Enter at the end | the new paragraph is plain | `apps/studio/src/shared/canvas/keymap.ts:286` (`baseKeymap`, `splitBlock`; PM4); `enterMovesOn` acts only in a title or heading (`:92-98`) | plain | kept |
| Shift+Enter at the end | a soft break inside the paragraph; the next letters continue (not checked) | `shared/canvas/keymap.ts:170-183` | not covered by any source read | not found |
| Plain paste at the end | takes the caret's formatting; the canvas's paste handler does not claim a plain paste | `apps/studio/src/pages/editor/canvas/useProseCanvas.ts:312-329` (returns false); PM7 | takes it | kept |
| Typing, deleting, replacing inside | the letters keep their marks | ProseMirror | same | kept |
| A body write that carries no canvas marks | spans remapped by prefix and suffix | `textMarks.ts:355-406`; `packages/core/src/document.ts:1951-1958` | not a writer-facing edge | kept |
| Undo | one step with the typing | canvas history; `shared/canvas/keymap.ts:267`; PM6 | same | kept |
| The pressed state at a caret | `storedMarks ?? $cursor.marks()` | `useProseCanvas.ts:1433-1446`; `apps/studio/src/pages/editor/canvas/FormatMarkControls.tsx:241` (`aria-pressed`) | the answer before a letter is typed | kept |
| A press at a caret | writes or removes a stored mark | `useProseCanvas.ts:1358`, `1373-1379` | the way out of one kind | kept |
| The colour halves' preview | the swatch a press will apply | `FormatMarkControls.tsx:254-266` | same | kept |
| Clear text formatting | none (no command in `commands.ts` or `contextMenus.ts`; grepped) | — | ⌘\ on a Mac, Ctrl+\ elsewhere; never a record | changed: added, new ADR |
| No colour | none: the menus hold only swatches; pressing the pressed wide half again is the one way off at a caret | `FormatMarkControls.tsx:301-323`; `apps/studio/src/pages/editor/canvas/swatches.ts:53-66` | a No colour row in both menus | changed: added, same ADR |
| The reason written in the schema | "matches Docs, Word and Pages" for bold | `canvasSchema.ts:197-217`; ADR 0048 ("verified false: Word, Docs and Pages all continue the run") | the corpus's 2026-08-20 negative result: no end-user page says so; the engines and Apple's text system do | kept as behaviour; the comment should cite the engines instead (a records fix; the code stays) |

## 2. Anchored records

The funnel, for every family below: every canvas change calls `onChange` (`useProseCanvas.ts:901-943`) → `editSection(record: false)` (`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:466-510`, the call at `506`) → `updateSection` (`apps/studio/src/features/session/StudioProvider.tsx:3915-3942`, the call at `3931`) → `packages/core/src/document.ts:1920-2004`. Five families get the old body (`document.ts:1980-1994`) and go through `reanchorDurableTextRangeAfterEdit` (`packages/core/src/textRange.ts:418-433`): end growth (`316-337`), then the interior remap (`370-406`), then the quote re-match (`249-288`). Paragraphs are joined in the body by `"\n\n"` (`apps/studio/src/pages/editor/canvas/sync.ts:87-105`).

Call sites per family: comments `document.ts:1368-1377`; source-passage links `document.ts:1676-1690`; shot rows `packages/core/src/documentDeliverables.ts:947-953`; do-not-translate `documentDeliverables.ts:1026-1032`; screen notes `documentDeliverables.ts:1180-1186`. Drawing: `apps/studio/src/pages/editor/canvas/chrome.ts:311-332` (comments), `333-340` (source links), `341-348` (screen notes), `349-356` (shots), `357-364` (do-not-translate); `marks.css:62`, `80-85`, `98-103`, `119-124`, `143-148`.

### 2.1 Comment, source-passage link, on-screen text and quote card, shot passage, do-not-translate passage

| Edge or act | Today | File:line | Record | Verdict |
|---|---|---|---|---|
| Typing at the end, key by key | grows over every letter and space ("dives toward the river. Then", checked) | `textRange.ts:316-337` | stays outside | **changed** |
| The same, by the interior path alone | also grows: an insertion exactly at `end` passes every guard ("divesx", checked) | `textRange.ts:396-405` | an insertion at `end` is an edge | **changed** (refuse it, as `397-399` refuses one at `start`) |
| Typing at the start | stays outside | `textRange.ts:397-399` | stays outside | kept |
| Enter at the end, then typing | grows over the break and the new line ("dives\n\nNew line", checked) | `textRange.ts:316-337`; `sync.ts:87-105` | outside | **changed** |
| Enter at the start of the next paragraph | grows by the break, because the new break repeats the old one ("dives\n\n", checked); typing in the new empty line then grows it further | `textRange.ts:329-330` (the two slice checks cannot tell where the break went) | outside (the outside reading) | **changed** |
| Shift+Enter at the end | a soft break is an insertion at the end; grows (inferred, not checked) | `shared/canvas/keymap.ts:170-183` | outside | **changed** |
| Paste at the end | grows ("dives Pasted sentence here.", checked) | `textRange.ts:316-337` | outside | **changed** |
| A combining mark typed at the end (é, an Arabic vowel sign) | joins the last letter and the record | `textRange.ts:213-223` (letter boundaries), `316-337` | joins (the one exception) | kept |
| Typing after a following space, key by key | stays outside ("dives", checked) | `textRange.ts:316-337` (the guards fail) | outside | kept |
| Pasting after a following space in one step, when the paste repeats the space | grows ("dives very", checked) | `textRange.ts:329-330` | outside (the outside reading) | **changed** |
| Typing, deleting, replacing strictly inside | the range follows its words | `textRange.ts:370-406` (ADR 0139 addendum) | follows | kept |
| Backspace on the last letter | the range narrows ("dive", checked) | `textRange.ts:370-406` | follows | kept |
| Enter inside | one range across both paragraphs ("div\n\nes", checked) | `textRange.ts:370-406` | one record (CK5) | kept |
| Paste over the whole run | stays attached when the old and new words share end letters ("plunges", checked); otherwise detaches | `textRange.ts:370-406`, `249-288` | detaches when every word is gone | open: the shared-letters case is a diff artefact; named, not ruled |
| An edit that crosses either edge | detaches (checked, both edges) | `textRange.ts:394-396` | detaches (no source settles it) | kept, open |
| Every word deleted | detaches; the record is kept in its list | `textRange.ts:249-288`; ADR 0019 §5 | same | kept |
| Undo of typing at the end | the words go; the grown range shrinks back on the next write (checked) | canvas history; the funnel | the record never moved | **changed** (follows from the edge rule; nothing to build) |
| Undo of an edit inside | the next write remaps the range back | the funnel | same | kept |
| Undo of adding or deleting a record | the studio's own undo | ADR 0019 §6 | same | kept |
| A plain click on the words | places the caret; on a comment, also lights its card | `chrome.ts:465-492` (the pick at `470-479`) | same | kept |
| ⌘-click or Ctrl+click | opens the records under the caret | `chrome.ts:481-490`, `378` | same | kept |
| The tooltip on the drawing | "⌘-click to open" or "Ctrl+click to open" | `chrome.ts:305` | same | kept |
| A reattach control | "Reattach manuscript" on a detached source link only | `apps/studio/src/pages/editor/InspectorTab.tsx:452-459` | same | kept |
| In a shared project | the typist's device reanchors every comment it sends, so growth reaches everyone (from the code) | `packages/core/src/sharedProject/read.ts:407-450` | every device on the same rule | **changed**; how devices move together is open (ADR 0240) |

### 2.2 Pronunciation first mention (ADR 0073)

| Edge or act | Today | File:line | Record | Verdict |
|---|---|---|---|---|
| Typing at the end | does not grow; the guide is drawn after the word | `document.ts:1995-1998`; `chrome.ts:563-586` (`side: 1`) | outside | kept |
| Letters typed onto the word's end | land after the guide (inferred from `side: 1`; not seen) | `chrome.ts:563-586` | not covered by any source read | not found |
| Any edit inside | the quote must stay exact, or it detaches | `documentDeliverables.ts:859` | its own narrower rule (it marks one word) | kept |

### 2.3 Point-shaped and paragraph-level

| Kind | Edge or act | Today | File:line | Record | Verdict |
|---|---|---|---|---|---|
| Breath mark (ADR 0091 piece 2) | text typed at its point | the mark stays before the new text | `packages/core/src/breathMarks.ts:78-106` (`104`); drawn `chrome.ts:603-610` (`side: 1`) | a point has no inside; not covered by the records | kept |
| Breath mark | its point inside a changed middle | dropped | `breathMarks.ts:106` | not covered | kept |
| Shot passage's delivery marker | at the passage's start | drawn before the words (`side: -1`) | `chrome.ts:543-550` | a drawing, not a range | kept |
| Paragraph direction (ADR 0175) | Enter, split | carried by the paragraph node | `canvasSchema.ts:146-162` | paragraph-level; not a run | kept (Enter at the end not checked this pass) |

## 3. Rules and tests that pin today's behaviour

| Where | What it pins | Verdict |
|---|---|---|
| ADR 0139 §2 | "text typed at a range's END joins it", all five families | **gone** (overturned; §4.5) |
| ADR 0139 §2 | "No source checked … gives a mark BACKWARD growth" | **gone** as a claim about marks (PM1, AP1 refute it); moot for records |
| ADR 0139 §2 | the edge reading of an ambiguous insertion | **changed** to the outside reading |
| ADR 0139 addendum | the interior remap | kept; narrowed at `end` |
| `textRange.ts:303-309` and `368` doc comments | "The START boundary deliberately does not grow. No engine checked gives a mark backward growth" | **changed**: the reason becomes the record rule |
| `packages/core/src/textRange.test.ts:49-71` | growth at the end, English and Arabic | **invert** |
| `textRange.test.ts:73-91` | a combining mark at the end joins | kept |
| `textRange.test.ts:93-106`, `108-119`, `121-129`, `261-269` | the start stays outside; inside is the remap's; past the edge does not grow; an insertion at the start stays outside | kept |
| `textRange.test.ts:242-249` | the edge insertion takes the growth path | **invert** |
| `packages/core/src/rangeComments.test.ts:203-221` | a comment's end joins, English and Arabic, through `updateSection` | **invert** |
| `rangeComments.test.ts:222-269` | the start stays outside; inside follows; an ambiguous edit detaches | kept |
| `packages/core/src/documentDeliverables.test.ts:1097-1113` | a screen note, a shot row and a do-not-translate mark grow over typed text | **invert** |
| `documentDeliverables.test.ts:1115-1122` | a pronunciation first mention does not grow | kept |
| `apps/studio/e2e/marks.spec.ts:120-166` | "typing at a comment's edge grows the mark; plain click only places the caret (English)" | **invert** the typing-at-the-end check in `:130-136`; keep its plain-click check, the edit away from the edge (`:137-143`), the edits inside (`:144-158`), the tooltip and ⌘-click (`:159-166`) |
| `marks.spec.ts:168-220` | "typing at a comment's edge grows the mark in an RTL Arabic paragraph" | **invert** the typing-at-the-end check in `:179-185`; keep its plain-click check, the edits inside (`:186-216`) and ⌘-click (`:217-220`) |
| `reference/owner-feedback-2026-08-27.md` row 29 | "text typed at a range's END joins the range" | reversed if the owner agrees |
| `research/annotated-text-interaction.md` G9 (ii) | "the evidenced scope is END-boundary growth only" | needs a dated extension citing PM3, CK5, LX1 |
| `canvasSchema.ts:197-217` | formatting stays inclusive | kept |

## 4. Counts

| Part | Kept | Changed | Open | Not found |
|---|---|---|---|---|
| 1. Formatting | 13 | 2 (Clear text formatting, No colour: both additions) | 0 | 1 (Shift+Enter after formatting) |
| 2.1-2.2 Anchored records | 16 (the crossing edit among them, kept as open) | 9 (typing at the end, the interior path at `end`, Enter at the end, Enter at the next paragraph's start, Shift+Enter, paste at the end, a paste after a repeated space, undo, shared projects) | 1 (the shared-letters paste) | 1 (letters typed onto a pronounced word) |
| 2.3 Point-shaped and paragraph-level | 4 | 0 | 0 | 0 |
| 3. Rules and tests | 6 | 12 (2 gone, 2 changed, 6 tests to invert, row 29, the G9 (ii) extension) | 0 | 0 |
