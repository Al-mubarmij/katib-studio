# ADR 0145 — The "@" menu: reaching the project from inside the writing

- **Status:** Accepted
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
- **`/` is weighed and NOT taken, on the record.** It is a docs-tool/block-editor
  convention (Notion, Coda, Craft, Confluence) with no prose-tool precedent found
  anywhere. It stays an open call for the owner — reopening it needs a reason, not a
  second research pass, because the research is already done and says what it says.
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
