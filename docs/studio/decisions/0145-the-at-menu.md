# ADR 0145 — The "@" menu: reaching the project from inside the writing

- **Status:** Accepted. Four addenda follow, and two of them change what this Decision says: `/` ships (addendum 1), and the whole inline layer is addenda 2 and 3. The Decision below is kept current; the addenda are the path.
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  issue 18 — "why don't we have inline commands like notion"), widened by the owner's own
  correction in the follow-up message: "inline commands, not only slash but also there are
  other things maybe @ i don't know what else, you took it literal."
- **Grounding:** three passes, read in full before a line was written —
  [`reference/owner-feedback-grounding-2026-08-27.md`](../reference/owner-feedback-grounding-2026-08-27.md)
  §T6 (the literal `/` discovery) and §T6b (the wider inline-affordance family), and
  [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G8 (the member set and the implementation spec, binding). The corpus entry behind all
  three is [`research/inline-slash-commands.md`](../research/inline-slash-commands.md).
- **Amends:** nothing. It adds a fourth surface that reads the one command registry
  (ADR 0013) and a plugin at the canvas seam (ADR 0014); every command it offers already
  had a menu-bar home before this ADR.

## Context

The owner asked for Notion's inline commands. The first grounding pass answered the
literal question — `/` — and the owner corrected it: `/` and `@` were examples of a
CLASS, not a list. The second pass went wide over that class, and the third turned the
finding into a build spec.

The class splits cleanly. **Type 1** is a trigger character that opens a popup you
navigate and commit (`/`, `@`, `[[`, `:`). **Type 2** is a silent input rule that
rewrites what you just typed (`# ` → heading, `--` → em dash) — a separate, older,
first-party ProseMirror mechanism with no popup and nothing to dismiss. Only Type 1 is
this unit.

## Decision

### 1. `@` ships. `/` does not — and that is the evidence, not a preference.

Every pure prose-writing tool the discovery pass checked — Scrivener, Ulysses, iA Writer,
Final Draft — ships **neither** trigger. §G8 named that "none" set defensible and this
ADR records it as genuinely defensible. What decided it is the one comparator that shares
this studio's own document shape: **Google Docs — a traditional, non-block-editor prose
tool — ships `@` and has never shipped `/`.** That is first-party proof the family's
members are INDEPENDENT choices rather than a package deal, from the tool nearest this
studio's genre.

So:

- **`@` ships**, transcribed from the one prose-tool precedent that exists for it.
- **`/` ships too, from addendum 1 (2026-08-28).** This ADR weighed `/` by document shape
  and refused it. The owner corrected the axis the next day: the comparison is what the
  studio DOES, not what its page looks like, and by that axis `/` is the right trigger for
  command access at the caret. It was built and it is live. The scoped form and the
  literal escape are addendum 2.

  > _The clause as it read on 2026-08-27, kept verbatim (rewritten 2026-09-11, ADR 0221 rule 3):_
  > **`/` is weighed and NOT taken, on the record.** It is a docs-tool/block-editor
  > convention (Notion, Coda, Craft, Confluence) with no prose-tool precedent found
  > anywhere. It stays an open call for the owner — reopening it needs a reason, not a
  > second research pass, because the research is already done and says what it says.
- **`[[` and `:` are OUT under either reading.** `[[` comes from the PKM genre and
  assumes a network of cross-linked notes, which is exactly the model ADR 0029 does not
  have (one project is one video's one Script). `:` is an emoji shortcode with nothing in
  this studio to map onto.
- **Type 2 (input rules) is not built here** and is not refused either — it is a
  different mechanism with a different risk profile, and bundling it would have made this
  unit two units.

### 2. What the menu holds

Both halves are rows that already exist, resolved through the one registry
(`app/contextMenus.ts`, `buildAtMenu`). This ADR adds no command and keeps no second
list:

- **The sources** — one row per research material this document has, taken as the whole
  `Edit ▸ Link to source` menu PATH, the same data-driven form the menu bar already
  draws (add a material, get a row, no code change). This is what makes `@` worth having
  in a prose tool at all: Docs' `@` reaches the things AROUND the document from inside
  the writing, and in this studio the things around the writing are the sources it rests
  on. §T6b flagged that no studio object had a typeable short name for this; it turned out
  none was needed — the registry already emits one row per material, labelled with the
  material's own title, and the filter over labels IS the lookup. That is a simplification
  against §G8's spec, recorded here rather than left as a silent divergence.
- **The marking acts** — literally `TOOLBAR_OVERFLOW_ROWS` (on-screen text, quote card,
  shot list, keep-as-is, pronunciation), spread rather than re-listed, **plus the breath
  mark**. The toolbar carries the five as icons and the right-click menu as rows; `@` is
  the third route to the SAME five, for a writer whose hands are on the keys. The breath
  mark joins them here — and not on the toolbar, where ADR 0136's survey found no
  precedent for it — because it is the one act in the family that works from a plain
  caret, which is exactly the state a writer is in when they type `@`.

**Greyed rows are kept, with their reasons.** A writer who types `@shot` with nothing
selected reads "Select the passage in the script this shot covers first." This is
deliberately NOT the command palette's rule (which drops disabled rows): the palette
searches the whole registry, where a greyed row is noise; this is a bounded menu of nine,
where it is the answer. It is the same reasoning `contextMenus.ts` already writes down
for the right-click menu, and ADR 0047's law.

### 3. The trigger contract

- **Opens** on `@` typed at the START of a word — the character before is the paragraph's
  start or whitespace — and only in body prose. Notion's own documented rule, and the
  same refusal every other structural key in `keymap.ts` makes for the title and section
  headings, which are names rather than writing. Typing `@` mid-word (an email address)
  or over a selection takes the ordinary path and opens nothing.
- **Filters** on everything typed after the `@`, spaces included (a source is called
  "Interview transcript"), by the same ranking the ⌘K palette uses — moved to
  `shared/fuzzyMatch.ts` so both surfaces rank identically rather than drifting.
- **Closes by itself** the moment the document stops supporting it: the `@` deleted, the
  caret behind it or out of the paragraph, a selection made, a line break, or 60
  characters of filter (a writer who typed `@` and kept writing a sentence is left alone).
- **Commits** on Enter or a click: the typed `@` and its filter are deleted — they were a
  way of reaching a command, never words in the script — and only then does the command
  run, against a document that reads as if they had never been typed.
- **Escape closes and changes nothing**, leaving the typed characters exactly where they
  are. That is Notion's confirmed convention and the writer's route to a literal `@`.
- **Tab is deliberately left alone.** Implementer write-ups list Tab beside Enter as a
  commit key; Tab is this canvas's own keyboard way OUT of the manuscript (WCAG 2.1.1,
  `keymap.ts`), and a menu that swallowed it would put a keyboard trap in the middle of
  the writing. Escape closes, and Tab then means what it always did.

### 4. Where it lives

A ProseMirror plugin at the canvas seam — `canvas/atTrigger.ts`, added inside
`canvasPlugins()` (`keymap.ts`) and FIRST in that array, because an open menu owns
ArrowUp/ArrowDown/Enter/Escape and every one of those keys already means something else
here. `@tiptap/suggestion` and `prosemirror-slash-menu` were read as reference
implementations and **neither is installed**: this studio drives ProseMirror directly and
keeps doing so.

The plugin holds a POSITION and a QUERY and nothing else. It never learns what the menu
contains, how many rows there are, or which one is highlighted — the surface answers
navigation keys through one small mutable box, the same idiom `chrome.ts` already uses in
the other direction. That is what lets the caret stay in the writing, which is the whole
point of an inline menu.

### 5. The surface, and why it is a new pattern

`AtMenu.tsx` is a new floating surface, and it is declared as one. Both existing
candidates were weighed and each fails for the same reason:

- `ContextMenu` is the APG **menu** pattern, where focus moves onto the rows — and the
  next keystroke would then go to the menu instead of the document, so filtering as you
  type becomes impossible.
- `CommandPalette` is the right PATTERN (combobox + listbox, options never focused,
  `aria-activedescendant` naming the active one) but the wrong SURFACE: a modal dialog
  with its own input, centred over the screen. §T6 said so directly.

So `app/patterns.test.ts` gains a row naming **two** homes for the APG
combobox-with-listbox contract — the palette's modal shape and this caret-anchored one —
and a third hand-rolled copy fails the build. Placement is NOT re-implemented: a third
hook, `useCaretMenuStyle`, joins `shared/floatingMenu.ts`, the file that already states it
is the one home for "measure a thing and float it beside its anchor".

**The combobox is the manuscript itself.** There is no input box to put `role="combobox"`
on — the writer is typing into the document — so the ARIA goes onto the contenteditable
element for exactly as long as the menu is open and comes straight back off. The corpus
is honest that no slash/at-menu-specific ARIA guidance exists anywhere; the generic APG
combobox pattern is the correct fallback, not a guess.

### 6. The RTL gate — the reason this was allowed to ship

`@` is the one trigger character with a real, dated, primary bug report against it:
**Pachli (a Mastodon client), GitHub issue #870, "@usernames should not determine bidi
direction"** — a Latin `@name` at the start of an RTL-authored line becomes the
paragraph's first strong character and flips the WHOLE paragraph's rendering direction.
This studio has exactly that exposure by construction: every canvas paragraph is drawn
`dir="auto"` (`canvas/schema.ts`). `/` had an absence of evidence; `@` has evidence of a
real failure class.

**The fix is the one that report names.** While the menu is open, the typed `@` and its
filter are wrapped in a real `<bdi>` element (a ProseMirror inline decoration with
`nodeName: 'bdi'`) — and HTML's own "first strong character" walk SKIPS `bdi` descendants.
An Arabic paragraph therefore stays right-to-left while the writer types an English source
name into it, and the token's own bidi run is isolated so the surrounding Arabic does not
reorder around it.

**The proof is a positive control, not a bare assertion.** `e2e/atMenu.spec.ts` types `@`
at the start of a real Arabic paragraph in a real browser and then, in the same page and
the same engine, builds an identical paragraph WITHOUT the fix and measures it. The
unprotected one must flip to `ltr`; the real one must stay `rtl`. A test that only checked
the real paragraph would pass just as happily on an engine that never had the bug and
would prove nothing.

**Results — Chromium, Firefox and WebKit, 14 passed, 1 known-skip:** the hazard reproduced
in all three engines' control paragraphs; the shipped paragraph stayed `rtl` in all three,
both while the menu was open AND after the commit, with the Arabic intact and no trigger
character left behind. The popup's anchoring is asserted geometrically (on screen, below
the line, near it) rather than against a hard-coded coordinate.

The one skip is the mid-paragraph Arabic case on Firefox, and it is **not an `@` defect**:
ProseMirror + Firefox scatters per-key typing that follows a space in an RTL run — the
already-known OPEN-QUESTIONS §B12, isolated by this suite on 2026-08-26 — and the run
reproduced it exactly (the characters landed in a section heading). The RTL gate above
types the same `@breath` into the same Arabic paragraph with the caret placed directly and
passes on Firefox, which is the isolation. It is `fixme`, not `skip`: the day the upstream
fix lands it starts passing and flags itself.

## Consequences

- **Honest limit, stated rather than implied covered:** after Escape the typed `@name` is
  ordinary text the writer chose to leave, and it then obeys the document's ordinary bidi
  rules — a Latin word at the start of an Arabic paragraph reads left-to-right there,
  exactly as any other Latin word typed in that position would. The `<bdi>` is the
  studio's answer for text the studio put there transiently, not a rewrite of how typed
  text behaves.
- **A second honest limit:** the guards prove the claim exists and points at a real
  entry; only a person looking at the shipped menu beside Google Docs' own proves the
  transcription is faithful. That look is the walkthrough's job.
- Nothing else changed route. Every command the menu offers still has its menu-bar home,
  its shortcut where it had one, and its right-click or toolbar route —
  `contextMenus.test.ts` pins that `@` is an accelerator and never a route of its own, the
  same rule the toolbar overflow already carries.
- The registry filter moved to `shared/fuzzyMatch.ts` because `pages/` may not import from
  `app/` (the layering law, ADR 0002). `CommandPalette.tsx` re-exports it, so its own
  tests and its own documented history stay where they are.
- Studio tests 1956, core 1179. Entry JS 178.32 kB of 195; all JS a writer loads
  360.93 kB of 385; CSS 28.76 kB of 30.
- **Deliberately open, for the owner:** whether `/` should join `@` (the evidence says no
  for a prose tool; the owner may still want it), and whether Type 2 input rules —
  `**bold**` while typing, `--` → em dash — are worth their own unit. Both are recorded on
  register issue 18 rather than left in chat.

## Addendum (2026-08-28) — "/" joins "@": the axis corrected, the command registry at the caret (register row 51)

This ADR weighed "/" by DOCUMENT shape — a continuous prose page, so Google Docs is
the comparator, and Docs ships "@" and has never shipped "/". The owner corrected the
axis (register row 51, decided 2026-08-27): weigh the FEATURE shape. On features this
studio does not sit with a plain prose doc — a large command registry, six views,
multiple linked documents, inline acts — it sits with Notion, which is where "/"
comes from. "/" serves command access, the thing Docs lacks and this studio has in
abundance. The "deliberately open" item above is closed: **"/" builds**, on §B14's
own scope, and the axis correction is the record here so it is never re-litigated.

**What shipped.** The SAME caret plugin (`canvas/atTrigger.ts`) carries a second
trigger character: the live-trigger state now says WHICH character opened it, and
everything else — word-start only (a fraction "1/2", a URL path, an email never
opens anything), Escape keeps the literal character, Tab never swallowed, the
`<bdi>` isolate while open — is shared, one contract for both. The contents come
from a new `buildSlashMenu` in `app/contextMenus.ts`: **the whole command registry
the current context can see, in the menu bar's own order, separated between its
top-level menus, rendered by the same `toAction` rows the menu bar draws** — so a
label, a ✓, an accelerator or a greyed reason can never differ between the two
surfaces. The menu surface (`AtMenu.tsx`) is unchanged apart from its empty-state
naming the character that was typed; the listbox is labelled "Commands".

**Greyed rows are KEPT, with their reasons** — the row-51 spec's own words
("greyed-with-reason intact"), and deliberately not the palette's drop-disabled
rule: typed at the caret, "why this one is off right now" is an answer, not noise.
The tension with the palette's recorded reasoning is noted here rather than smoothed
over: the palette searches; a trigger menu is asked by name.

**Proven red first.** The trigger tests were written against the shipped
single-trigger plugin and run: 4 failures, exactly the right ones — typing "/"
opened nothing, and the trigger state carried no character. Green after
(`atTrigger.test.ts`, 23 tests). `contextMenus.test.ts` pins the "/" contents: every
resolvable command is a row in registry order, separators exactly where the
top-level menu changes, greyed rows keeping the registry's own reasons. In three
real engines (`e2e/atMenu.spec.ts`): "/" opens the registry at the caret, filtering
to "breath" highlights the real command and Enter runs it (the marker appears, the
typed characters vanish); Escape keeps a literal "/", and "1/2" mid-word types
normally. 20 passed / 1 skipped (the standing B12 fixme).

**Unchanged and still open:** the silent input-rule half (`**bold**`, `--` → em
dash) stays §B14 item 2, its own unit if the owner wants it.

## Addendum 2 (2026-08-28) — the inline layer, unit 1: the selection survives its trigger, a double-tap literal, a scoped "/" (register row 67)

**Authority:** the owner's live review (register row 67, 2026-08-28) said both triggers
as shipped were unusable, and named why: "@" destroys the very selection it should act
on, and "/" is "all the commands" rather than something usable from where you are. The
answer is the owner-read design
[`reference/inline-syntax-design-2026-08-28.md`](../reference/inline-syntax-design-2026-08-28.md),
grounded in [`research/inline-syntax-and-ghosted-markers.md`](../research/inline-syntax-and-ghosted-markers.md).
This addendum records its UNIT 1. Units 2 (the inline annotation entry flow) and 3 (the
silent input rules) are not built here and are not refused.

### 1. The wrap rule — a trigger over a selection HOLDS it

ADR 0145 §3 said "typing `@` … over a selection takes the ordinary path and opens
nothing", and that is what made the keyboard route worthless: the acts in the menu need
words, and reaching the menu destroyed them. The precedent that overturns it is decades
old and first-party: **VS Code's `editor.autoSurround` — a meaningful character typed
over a selection SURROUNDS the selected content instead of replacing it.**

So the plugin gained a second mode. In HELD mode nothing is inserted and nothing is
deleted: the range is held in plugin state, **the editor's selection stays exactly as the
writer made it** (which is what arms the selection-gated rows — they read the live
selection through the same registry the toolbar does), and the filter the writer types
lives in the plugin rather than in the script. Committing a held menu **deletes nothing**
— `commitTransaction` branches on it — because there is nothing to take back out; the
chosen row then runs against those exact words. Escape leaves the writing untouched, and
there is no stray character to clean up, which is why the menu's empty-state promises
"keep your words" in held mode and "keep the `@`" at a caret.

A held menu ends the way a caret menu ends, one rule each: the range is mapped through
every transaction, and it closes the moment a document change collapses it or the
selection stops being it (a click elsewhere, an arrow key, a patch from the studio).

**Both triggers carry it.** Held `@` opens the same sources-and-acts menu — its
selection-gated rows now arm because a selection really is there — and held `/` opens
the scoped command menu. The menu hangs from the range's END rather than from a caret.

### 2. Where the keystroke is claimed, and why it is NOT `handleTextInput`

The design and the build brief both assumed the wrap would branch inside
`handleTextInput`, where the old "refuse on a selection" line lived. **It cannot, and
this is the unit's main divergence, found by measurement rather than by reading.**
ProseMirror consults `handleTextInput` from `readDOMChange` — that is, AFTER the browser
has already replaced the selected text in the DOM and collapsed the DOM selection.
Returning `true` there keeps the DOCUMENT correct (the words came back), but the
writer's highlight was gone: measured in Chromium on 2026-08-28, the words survived and
the selection did not, so the selection-gated rows were greyed — the exact defect the
unit exists to close, in a subtler form.

The fix is to claim the keystroke one step earlier, in `handleKeyDown`: returning true
there makes ProseMirror call `preventDefault`, so the browser never touches the words at
all. `handleTextInput`'s selection branch went back to refusing, with the reason written
beside it. The trade this makes, stated: a trigger character arriving over a selection by
some route that is not a keystroke (an IME commit, a paste) replaces the words as it
always did, rather than holding them. That is today's behaviour, not a regression, and
the keyboard is the route this feature is for.

While a held menu IS open, `handleTextInput` is claimed outright as a belt-and-braces
guard, so no non-keystroke input can land on the held words.

### 3. The double-tap literal

At a caret, with the filter still empty, typing the same trigger character again closes
the menu and inserts **nothing extra** — the character the writer wanted is already
sitting there, and the ghost class drops with the menu. Kin to Fountain's own `\*` escape
and to `{{` in every template language; the owner described it directly. Escape remains
the other route. Once anything has been typed after the trigger it is an ordinary
character in that word, so `@@` only collapses on the empty filter. **In held mode there
is deliberately no double-tap**: no character was typed into the script, so there is
nothing to make literal, and a trigger character there is just another filter character.
Escape is held mode's exit.

### 4. "/" re-scoped — a tool, not a directory

Addendum 1 shipped the whole registry in menu order. The owner's reply supersedes that
contents choice (the trigger plumbing stands). The scoping rule comes from the place the
trigger itself comes from: **Notion's slash menu holds only what you can do at the caret
— never settings, export or navigation.** `buildSlashMenu` is now a curated `SpecRow`
list built from the registry's own rows through the same `buildRows` every other menu
here uses, in the design's four groups:

- **Format** — the seven marks, from core's `TEXT_MARK_KINDS` rather than written out
  seven times, the same reason `FORMAT_COMMANDS` is built that way.
- **Attach** — Add comment, Link source passage, the five toolbar-overflow acts, and
  Save this line.
- **Insert** — Add breath mark, Add Held Beat.
- **This section** — add/remove section, Add take, Mark as a Short, Make this a Short
  document, and the two promise marks.

24 rows against the registry's 82. Everything dropped keeps its menu-bar home and its
place in ⌘K, which searches the WHOLE studio — that is the honest split the design
names: the palette searches, "/" acts. Greyed rows are still kept with their reasons.

### 5. Add comment joined the "@" menu

The design's own held-`@` list is "Comment · On-screen text · Quote card · Link source ·
Keep as-is · Pronunciation". Five of those six already shipped in ADR 0145 §2, and the
sources group IS the link-source half in the data-driven form the menu bar draws. The
comment was simply missing, and held mode makes the omission obvious: a writer who picks
words and types `@` is asking to annotate them. It keeps every existing route (Insert
menu, the toolbar button, the right-click row); this is a fourth one.

### 6. Divergences from the design and the build brief, all of them

1. **The wrap is claimed at `handleKeyDown`, not `handleTextInput`** — §2 above. The
   design's part 4 feasibility note ("one branch in the shipped trigger plugin … where
   `handleTextInput` refuses") was right about the branch and wrong about the prop.
2. **No "role" row in "/"'s This-section group.** The design lists "role, mark as a
   Short, add a take". A section's role is set in the Inspector and is not a registry
   command, and this unit does not invent command wrappers. The other two are there.
3. **Held Beat sits in the design's Insert group** although the command acts on the
   section the caret is in, not on the point. The design names it there by name; the
   grouping follows the design, the behaviour follows the command.
4. **"Save this line" was added to Attach**, which the design does not list. It acts on
   the words in hand like its neighbours, and leaving out one member of a family that
   works from the caret would be a half-drop.
5. **The sources list is NOT duplicated into "/".** The design's Attach bullet says the
   annotate family, "so either trigger gets you there"; the ACTS are there. Repeating the
   per-material rows would make "/" a second source picker and blur the two triggers'
   split.
6. **The design's ghost-look question (part 6) is not answered here** — the held range
   wears the same tint `::selection` already paints, and the trigger keeps the quiet
   `pc-at-trigger` treatment it already had. No new colour was invented.

### 7. Proven red first

Every behavioural claim was written as an assertion against HEAD and run before a line
of it existed.

- **`atTrigger.test.ts` — 8 failed / 24 passed**, and the failures are the right ones:
  the trigger over a selection was not claimed (`expected false to be true`), no trigger
  state existed to commit (`Cannot read properties of null`), no held decoration was
  drawn (`expected null not to be null`), and the double-tap was not claimed for either
  character. Re-run against HEAD after the claim moved from `handleTextInput` to
  `handleKeyDown` — same 8, same reasons. Green after: **32 passed**. Two of the ten new
  cases (a selection change closing a held menu; a trigger typed into a non-empty filter)
  passed vacuously against HEAD because nothing opened at all — they are guards on the
  built behaviour, and this says so rather than counting them as red.
- **`contextMenus.test.ts` — 2 failed**: "/" returned all 82 registry ids where the
  curated spec has 24, and `file.newProject.*` rows sat under a top-level menu the scope
  forbids. Then a third red on its own: the "@" menu had no `edit.addComment`.
- **`AtMenu.test.tsx` — 1 failed**: the empty state promised the typed character in held
  mode, where there is none. (The implementation for that one line was written first and
  reverted to take the red run honestly; recorded here rather than glossed.)

### 8. Results

**Three real engines (`e2e/atMenu.spec.ts`, Chromium / Firefox / WebKit): 32 passed, 1
skipped** — the skip is the standing OPEN-QUESTIONS §B12 Firefox `fixme`, unchanged. The
new cases: double-click a word, type `@`, and the writing is unchanged with the selection
intact and the "Add comment" row armed — then Enter opens the composer against those
words; Escape over held words leaves the script exactly as it was; the double-tap types
one plain character and typing carries straight on; `/` shows 24 rows in four groups with
Undo, Hand off and Find and replace absent; and `/` over a selection holds it the same
way `@` does. The "@" RTL gate and its in-page positive control are untouched and still
pass in all three engines.

**One test-harness fix, recorded because it was a real race and not a product defect.**
`caretAtParagraphStart` set the DOM selection and typed immediately; ProseMirror learns
where the caret is from the browser's `selectionchange` task, so under load the keystroke
could beat it and land at ProseMirror's previous caret. The helper now waits one animation
frame. The same fact bites a writer's own gesture far more slowly than a driver's, and the
new held-mode cases wait for the studio to SEE a pointer selection (about 27ms here) the
way `marks.spec.ts` already does.

**New CSS: one rule** (`.pc-held-range`, the tint `::selection` already uses).

## Addendum 3 (2026-08-28) — the inline layer, unit 2: the annotation is typed in the line (register row 67)

**Authority:** the owner-approved design `reference/inline-syntax-design-2026-08-28.md`
part 1.2, built as its own gated unit exactly as the design's build order proposed;
OPEN-QUESTIONS §B17 item 1 is closed by this addendum. **Precedents, all first-party
and already in the corpus** (`research/inline-syntax-and-ghosted-markers.md`):
Fountain's inline `[[notes]]` — an annotation typed mid-line that never reaches the
printed page; VS Code's snippet tab-stops — Tab enters the slot, Enter or the last Tab
exits back to typing; Obsidian's Live Preview register for syntax that is visible only
at the point of work.

### 1. What ships

Filter the trigger menu to an act that carries TEXT of its own and press **Tab**
instead of Enter. The list closes, a dim `(` opens in the line, and what you type next
is the annotation itself — a comment's words, on-screen text's words, a pronunciation
respelling, a held beat's intention — accumulating in the plugin's own state, **never
in the script**. **Enter (or Tab) lifts it out into the record**: the ghost is taken
out of the writing first, then the act runs with the text, against a document that
reads as if nothing was ever typed — the same run-after-cleanup order every menu
commit here has always kept. **Escape, or Enter on nothing, abandons it** — no record,
and Escape's standing promise holds in both modes (a caret's typed characters stay; a
held range's words simply stay, still selected). Backspace pops the annotation one
character at a time and, on an empty one, closes. It works over HELD words (the
selection survives the whole flow and the act runs on it) and from a caret (`@held` ·
Tab · the intention · Enter — the design's own example).

### 2. Which acts, as data

`ENTRY_ACT_IDS` in `contextMenus.ts` — `edit.addComment`, `edit.addOnScreenText`,
`edit.addPronunciation`, `edit.addHeldBeat`: exactly the four the design's part 1.2
names as carrying text of their own. The quote card is deliberately NOT one: its text
IS the selected words (ADR 0032 — the card is its own composer for everything else it
carries). The guard test pins that each id resolves in the one registry, keeps its
menu-bar home (the never-the-only-route rule), and sits in a menu one of the two
triggers already draws — the entry is a deeper way THROUGH those menus, never a route
of its own.

### 3. The entry runs the same acts everyone else runs

`EditorPage.runEntryAct` reaches the SAME starters and provider calls the composer and
card routes use, with the text carried through: `addRangeComment(range, text)` (the
call the Inspector composer makes); `startScreenNote('lower-third', text)` — the
provider's `addScreenNote` gained an optional `text` that fills the note's PRIMARY
field before its one `commitEdit`, so "make the note and give it its words" is one
undoable step (the same refusal `pullScreenNoteSourceQuote` makes of being two);
`startPronunciation(respelling)` — `addPronunciationAnchor` gained the same optional
tail, writing the term's respelling through core's own `setPronunciationField` before
the same one commit; and the provider's `addHeldBeat(sectionId, 1, intention)`.

**A recorded divergence from the design's example:** the design shows `@held` · Tab ·
"3s — let the line sit", reading the whole string as the intention — and that is
exactly what ships: the typed text is the INTENTION, whole. The beat's DURATION starts
at the Held Beat composer's own initial value (1s, `InspectorTab`) and is the writer's
to adjust there. Parsing a number out of the prose ("3s" →: duration) would be an
invented mini-syntax no precedent covers, and the entry carries words, not numbers.

### 4. Tab, and the rule it refines

Unit 1's own comment said Tab is never swallowed — the keyboard's way OUT of the
manuscript (WCAG 2.1.1). That rule STANDS everywhere it applied: with no trigger live
the plugin never touches Tab, and in the open menu Tab on a row that carries no text —
and on a greyed one — is deliberately not claimed. Tab is claimed in exactly two
places: the keystroke that STARTS an entry (an enabled, entry-capable row is active),
and inside an open entry, where it commits beside Enter — VS Code's snippet
convention, both halves. No trap exists: Escape exits both states, focus never moves,
and the claim is the action itself, never a swallow. The patterns table's focus-trap
row (`patterns.test.ts`) carries the census exception with this reasoning, and what
closing it would take (a focusable entry input — the panel this flow exists to not
open).

### 5. Honest limits

- **The entry is silent to a screen reader while it is typed.** Entering it reports
  the menu CLOSED (the combobox ARIA comes off the manuscript — true: there is no
  list), and the typed annotation lives in plugin state, which no assistive tech can
  read as it grows. Stated plainly: the inline entry is a sighted-keyboard
  accelerator. Every one of the four acts keeps its fully accessible route — the
  menu-bar row, the toolbar button, the right-click row, the composer or card with
  real inputs — and the commit lands the provider's own live-region notice
  ("Comment added to the selected words.", "Added 1s Held Beat…"), so the OUTCOME is
  announced even though the typing is not.
- **IME composition is inherited from §B17 item 2, unproven here.** `handleTextInput`
  appends single-character input that never was a keystroke (the belt-and-braces path
  both held mode and entry mode carry), but a full composition session over an open
  entry has not been driven in a real IME; the keyboard is the route this feature is
  for.
- **The entry text is unbounded, on purpose,** where the filter gives up at sixty
  characters: a runaway filter is a writer who kept WRITING past a forgotten trigger,
  while an entry is a mode chosen with Tab, a comment is legitimately a sentence or
  two, and both exits are one key away.
- **Arrow keys are claimed as no-ops inside an entry.** The entry has no caret of its
  own to move (it is append-and-pop state, not an input), and a document caret that
  walked away mid-entry would tear the ghost off its ground. Enter and Escape are the
  exits; ⌘-chords (undo among them) pass through untouched, and an outside document
  change ends the entry rather than letting it describe a document that no longer
  exists.

### 6. Proven red first — with one honesty note

`atTrigger.test.ts` gained ten entry cases, run against HEAD before the implementation
existed: **10 failed / 32 passed**, each for the right reason (the enterEntry meta was
ignored, typed keys were not claimed, no ghost was drawn, no callback fired, commit
had nothing to close). Green after at 42. `AtMenu.test.tsx` (+3: Tab starts an entry
on a capable row; stays unclaimed on an incapable one and on a greyed one) and
`contextMenus.test.ts` (+2: the entry ids resolve/keep homes/ride the trigger menus;
the list is exactly the design's four) were AUTHORED before their implementation but
first EXECUTED after it — recorded honestly rather than claimed red; the studio suite
lands at 2034. The unit-1 Tab test ("leaves Tab alone") still passes UNCHANGED — its
rows carry no entry act, which is precisely the refined rule.

### 7. Results — three real engines

`e2e/atMenu.spec.ts` gained the real-keyboard proofs, green in Chromium, Firefox and
WebKit — **41 passed, 1 skipped** (the standing §B12 Firefox `fixme`, unchanged): the
whole comment flow (pick words → `@comment` → Tab → type → Enter) with the script
never holding one character of the annotation, the ghost reading
`@comment(check the year here` as it grows, the selection surviving to the commit,
the comment mark and the live-region notice both landing; Escape abandoning with no
record; and the caret-mode held beat (`/held` · Tab · intention · Enter) leaving the
script clean with the provider's own "Added 1 sec Held Beat" notice. Two spec
authoring mistakes were caught by the runs themselves and are recorded honestly: the
held-beat case first reached for the row through "@", whose menu deliberately does
not carry it (it lives in "/"'s Insert group), and then asserted "1s" where
`formatHeldSeconds` prints "1 sec" — both were the TEST wrong, not the studio; the
one contract under test held unchanged across both fixes.

**A standing test-health observation from the same runs, not this unit's defect:**
`tooltip.spec.ts`'s bottom-edge case times out under PARALLEL worker load on this
machine (it failed in both full-suite runs and a two-spec run) while passing alone in
1.6s — measured at clean HEAD and at this commit alike, so it is a timing-fragile
test under contention, not a regression. The full suite otherwise: 181 passed, with
the three one-off load timeouts (pathSeparator-chromium, teleprompter-firefox,
a11y-webkit) each green in isolation or in the sibling run.

## Addendum 4 (2026-08-29) — Tab never leaves an open list (the owner's own catch)

The owner, from the live app: "tab always changes focus." True, and by design that
was wrong: unit 2's rule claimed Tab only when an inline entry started, and left it
unclaimed on every other row so it could stay "the keyboard's way out" — so on any
ordinary row (a source, a quote card, every "/" format row) Tab ejected focus from
the manuscript mid-flow. The rule inverts, on the same precedent family the design
already cites: while a completion list is open it OWNS Tab — VS Code's completion
accepts on Tab, its snippet convention opens the entry when the act carries text of
its own. Shipped: entry-capable active row → the entry opens (unchanged); any other
enabled active row → accepted, exactly as Enter; greyed row or empty list → claimed
no-op. Escape remains the exit, and Tab's standing meaning returns the moment the
list closes — WCAG 2.1.2 requires an exit, not Tab specifically. `AtMenu.test.tsx`
re-pins the whole contract (the old "leaves Tab alone" pin is gone, replaced by the
three claimed cases).

Two more owner rulings recorded with it: **the mouse stays the primary route** —
select with the mouse, act with the mouse (right-click, toolbar); the typed triggers
are the keyboard option and are never pitched as the main path (the owner: "another
slow option", kept, not centered). And **the word for what the entry types is the
annotation's text** — the act is decided first, then its text is written; "note" as a
loose noun is out of the flow's writer-facing copy (Help's fact row reworded; one
word, one thing, ADR 0039's spirit).
