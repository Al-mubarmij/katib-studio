# Long-video walkthrough — full-surface stress test (2026-08-16)

**Status:** evidence, not authority — a session record, not a plan. Nothing here is
scheduled or decided; `reference/` is provenance (per `HANDOFF.md`). This document is
written and executed in one sitting, per the owner's instruction: write the plan first,
then run it against one real project, then record what was found.

> **Outcome pass — 2026-08-17. All five findings are closed.** Each one below now
> carries an **Outcome** note at its end; nothing in the original text has been edited
> or deleted, since the record of what was found stands as it was written.
>
> Findings 1, 2, 3 and 5 were bug fixes against already-shipped behaviour, so they added
> no ADR, Feature Register or roadmap entry. Finding 4 was put to the owner as the
> naming decision it is, and their answer — **ask for a name at the first save** — is a
> real behaviour change; so is the Inspector's one-control type sweep the owner asked
> for in the same session. Both are recorded in `NOW.md`, and whether either wants an
> ADR of its own is the owner's call.

**Owner's brief, verbatim intent:** build a real long-video project and use every
feature on it systematically, the way a working writer would across a whole job. Test
every element's *life cycle*, not just whether it fires once. For every element — menu
row, submenu, pane, panel, field, button, list row — ask three separate questions, not
one:

1. **Does it work?** (function — no console errors, no dead ends, no data loss)
2. **Should it be there?** (justifiability — does it earn its place, or is it clutter /
   a duplicate / dead weight against ADR 0013's "one fact, one home")
3. **Is it consistent?** (does its label, position, and behaviour agree with every
   sibling and with the same concept elsewhere in the app)

Coverage is declared explicitly, top-left to bottom-right: menu bar → project bar/promise
strip → project tree (Navigator) → canvas (manuscript + lenses) → Inspector → Shelf →
project-level views (Brief/Packaging/Deliverables/Hand off) → command palette → context
menus → responsive/RTL cross-cuts.

---

## Part A — Method and checklist (written before testing)

### A.1 Ground rules (from `HANDOFF.md` / `NOW.md`, binding on how findings are judged)

- The workspace law is ADR 0013: **Navigator · Canvas/Lenses · Inspector · Shelf ·
  Deliverables**. One fact has one home — if the same fact appears in two containers
  with two different values, that is a defect, not a feature.
- No fake scores, colour verdicts, or trademarked frameworks (ADR 0004). A finding
  panel or count must be a plain labelled fact.
- Non-modal, one continuous canvas (ADR 0003): the manuscript must never unmount when a
  project view or lens shows; it hides and returns intact.
- No autosave (ADR 0011): ⌘S / File ▸ Save is explicit and durable; crash-backup and the
  restore banner are the only exceptions and must be tested as such, not conflated with
  autosave.
- Do not invent missing scope while testing — if a row says "not built" or shows an
  honest empty state, that is correct behaviour, not a bug, unless the row itself is
  internally inconsistent (e.g. claims a count it doesn't have).
- The no-break-space finding (NOW.md, 2026-08-16) is known and deferred — do not
  re-report Arabic line-splitting from U+00A0 characters unless this walkthrough's own
  typed text (not pasted) reproduces it, which would be new.

### A.2 The real project used as the test subject

One **Long video** project, created fresh through `File ▸ New project ▸ Long video`,
written as a real ~900-word English YouTube video script with a genuine structure (Hook
→ 2-3 body sections → a Sponsor read section → CTA), plus:

- at least one Held Beat, one Take, one Thread tag, one reel mark, one promise
  setup→payoff pair, one comment, one on-screen text note, one quote card, one linked
  Material with a direct quotation and rights note, one exact source-passage link;
- a runtime target set in the Inspector;
- an Arabic section added late (to cross-cut RTL/bidi without becoming the whole test);
- a duplicate of the project, a deleted (trashed) document, and a restore, to exercise
  lifecycle transitions;
- a real `File ▸ Hand off` run producing a downloaded `.zip`.

This is one continuous session against one project, reloaded at least once, so
persistence is verified, not assumed.

### A.3 Per-element test template

For every interactive element encountered, the following is checked (abbreviated in the
findings log — not every trivial row gets a full paragraph, but every row is visited):

- **Reachable** — discoverable without prior knowledge (visible affordance, not a
  secret shortcut only).
- **Labelled honestly** — the words match what happens; a qualifier is a fact, not a
  score (ADR 0004).
- **Enabled state is correct** — greyed out (never hidden) when it doesn't apply, per
  the registry's own `enabled`/`visible` contract in `commands.ts`.
- **Round-trips** — do it, undo it (⌘Z) where applicable, redo it, reload the page,
  confirm state survives where it should (saved) and resets where it should
  (unsaved/dirty-only state).
- **Consistent home** — same fact isn't shown differently in two containers.
- **No dead end** — every action either changes visible state or explains why not.

### A.4 Explicit inventory to walk (the "top-left to bottom-right" list)

**1. Menu bar** (`MenuBar.tsx`, driven entirely by `commands.ts`'s registry)
- File: New (per format), New project (per type), Add document (per format), Save,
  Rename…, Duplicate, Export ▸ (per active format's presets), Hand off…, Save a Project
  Copy (.ktb)…, Add a Project Copy (.ktb)…, Import older writing…, Version history,
  Compare selected versions, Lock draft…, Delete "…", Close.
- Edit: Undo, Redo, Add section…, Remove "…", Add take to "…", Add Held Beat to "…", Add
  comment, Add on-screen text, Add quote card, Link source passage, Link to source ▸
  (per material), Mark "…" as a setup, Mark as the payoff for "…", Save this line, Find
  and replace.
- View: Show navigator, Show properties, Show shelf, Focus lens, Skim, Reels, Coverage,
  Default layout, Hide panels, Save current layout, Restore saved layout, Command
  palette.
- Tools: Review writing.
- Cross-check: every row's greyed/enabled state against `CommandContext`; every
  shortcut glyph against what actually fires; every submenu against its data source
  (formats, project types, export presets, materials).

**2. Project bar + promise strip** — way back to Library, project name + type label
(watch for "Long video Long video" duplication regression), promise strip content
(idea · title · hook), currency (`aria-current="page"` on exactly one row, ever).

**3. Project tree (Navigator)** — project root; Brief; Documents ▸ each document ▸
Sections / Comments / Shorts to cut / Cuts / Versions; Materials; Packaging;
Deliverables ▸ its 7 children (Shot list, On-screen text, Quote cards, Captions,
Pronunciation, Shorts export, Editor handoff). For each row: primary-vs-locator
behaviour, expand/collapse, `role="tree"` keyboard nav (arrow keys, Enter, Space),
drag-reorder + keyboard move pair on Sections, counts (present only when > 0).

**4. Canvas** — manuscript body editing, section add/remove/reorder, per-section tools
(role select, reel toggle, source-count marker), lenses (Focus, Skim, Reels, Coverage)
each as a full-page swap that doesn't unmount the editor, the selection-driven "Add
comment" bar and its on-screen-text/quote-card siblings, Find/Replace bar.

**5. Inspector** — reacts to selection: section facts, Threads, Takes, Held Beats,
Promises (setup/payoff), Comments compose/detail/edit, target (minutes/wpm), sponsor
role select, History (versions, Lock draft, compare).

**6. Shelf** — Rhythm/Timeline (lanes: Sections, Threads, Promises, Held Beats, Curves,
Reels), Tension strip, Clips (reel-marked list + playback), Craft tab (templates, ideate,
saved lines), Findings panel (Review writing).

**7. Project-level views** — Brief (4 fields), Packaging (titles/thumb-text candidates,
description+counter, tags, chapters, sponsor fact, preview frames ×4 surfaces), all 7
Deliverables children, Hand off (item checklist, never-included list, run button,
outcome).

**8. Command palette** (⌘K) — same command set as the menu, searchable.

**9. Context menu** — per the 2026-08-16 probe doc, nothing is currently overridden;
confirm that's still true (native browser menu everywhere) and that it isn't a stale
assumption.

**10. Cross-cuts** — Arabic/RTL rendering in canvas, tree, packaging, deliverables,
publish output; responsive at ~700px (no horizontal overflow, panels stay reachable);
full lifecycle (create → duplicate → delete/trash/restore → export/hand-off → reload).

---

## Part B — Findings log

Findings are numbered as found, not by severity. Each names what was tested, what
happened, and — per the owner's three questions — whether it's a function bug, a
justifiability problem, or a consistency problem. The test project: a fresh **Long
video** project ("Rome's roads" script), created via `File ▸ New project ▸ Long video`.

### Finding 4 — several unrelated Library projects can carry the exact same name, with nothing else to tell them apart (minor, justifiability/consistency)

**Where:** the Library ("Your documents"), before opening any project.

**What happened:** this session's own Library already held **three pre-existing "Long
video" projects** from earlier sessions, each holding one document simply called
"Script," plus the one this walkthrough created (itself also named "Long video" until
renamed). Four project rows, identical name, distinguished only by relative timestamp
("6 hours ago," "5 hours ago," …) and word count. `projectTreeModel.ts`'s own comment
confirms this is expected, not a data glitch: *"A new typed project is named after its
type until the writer renames it."*

**Why it matters:** this is real, not a hypothetical — it happened by default in normal
use (this walkthrough alone added a fourth). A writer who starts several "Long video"
projects before renaming any of them (exactly what the flow encourages — the type seeds
a document and drops you in it writing immediately, with naming left for later) has no
way to tell them apart in the Library except by hunting through timestamps. This is a
minor finding, not a severe one — the moment a writer types a real title anywhere
(Packaging) or renames the project, it resolves itself, and nothing is lost or broken.
Worth naming because it's the kind of small gap that compounds: exactly the projects
most likely to go unrenamed are quick, short-lived ones, which are also the ones most
likely to accumulate.

**Outcome — 2026-08-17: FIXED, by the owner's decision — the studio now ASKS for a
name.** The finding was put to the owner as a naming decision rather than a defect with
one correct repair, with the research behind the two real traditions:

- **ask when you create** — Scrivener's New Project asks for a name and a location
  before the window opens; Premiere and DaVinci Resolve do the same. They must: a
  `.prproj` or a project folder has to exist on disk before you can work in it.
- **ask at the first save** — Word calls a new document "Document1" and the Save As
  dialog asks the first time you save. Pages and TextEdit behave the same way.
- (A third tradition, named and not chosen: **Google Docs** names the file from its own
  first line and never asks.)

**The owner chose the first save**, which is also the shape that fits this studio: a
project here is not a file that must exist before you can type into it, so asking up
front would undo ADR 0023's "a new project seeds a script and drops you in it writing",
while ADR 0011 already makes ⌘S the one explicit, durable moment.

What it does now: the first explicit save of a project **still called exactly what its
type called it** opens the project bar's own name, focused with the text selected, so
the first keystroke replaces it. Non-modal (ADR 0003 — the save already happened and
ignoring the field costs nothing), and it uses the studio's ONE inline-rename behaviour,
the same one the Library's rows use (`useInlineRename`, moved to `shared/` for it).
Enter keeps what was typed, Escape keeps the name it had — **both are answers**, and
either way it is recorded so no later save asks again (`PROJECT_NAMED_KEY` in the
project's forward-compat `metadata` bag, exactly like its type id, so a project written
before this existed is never rewritten). A project the writer had already named is never
asked at all. The name is also editable at any time by double-clicking it in the project
bar, which it was not before.

Verified live in a fresh tab: File ▸ New project ▸ Long video did **not** ask (the
landing-straight-in-writing rule is intact) → typing then File ▸ Save opened the name
with "Long video" selected and the save still completed → typing "Rome's roads" and
pressing Enter renamed the project in the bar and in the tree root → a second save did
**not** ask again → the stored record carries `nameChosen: true`. New tests:
`ProjectBar.test.tsx` (6) and `project.test.ts` (5, including that recording the answer
does not stamp `updatedAt`). One bug of the fix's own making was found and closed in the
same pass: the rename and the "they answered" flag were two writes racing over one
project record, and the loser's field was silently lost — they are now one read and one
write (`nameProject`).

---

### Finding 5 — three independent sentence-splitters in the codebase, only one of which handles a URL or abbreviation correctly — corrupts the teleprompter export and skews the Rhythm strip's own numbers (function bug, real-world-likely)

**Where:** File ▸ Hand off's `teleprompter.txt` (`01-script/`) and Shelf ▸ Rhythm's
per-section sentence statistics.

**What happened:** the script's Sponsor-read section reads (three real sentences):
*"This video is brought to you by CurioMaps... It has the full route of the Via
Appia... **The first month is free at curiomaps.com/roads, link in the
description.**"* Two independent surfaces mis-handle the third sentence's URL:

1. **The published teleprompter file** (verified by unzipping the real Hand-off
   archive and reading `long-video/01-script/teleprompter.txt`) splits it into two
   lines: `The first month is free at curiomaps.` then `com/roads, link in the
   description.` — a presenter reading this file on the day would stumble over a
   broken domain name.
2. **Shelf ▸ Rhythm** reported this section as **"4 sentences"** where a person
   reading the actual prose counts 3. The stat's own shortest-sentence figure ("5–27
   words") is explained by exactly this split producing an artificial ~5-word
   fragment that doesn't exist in the writer's real prose.

**Root cause, confirmed in source — three separate hand-rolled implementations of the
same "split prose into sentences" operation:**

- `packages/core/src/captions.ts:77-89` — **correct.** Splits only where
  sentence-ending punctuation is followed by whitespace
  (`/(?<=[.!?…؟۔])\s+/`), and its own comment names the exact case: *"which is
  what keeps '3.5 seconds' and 'youtube.com/watch' in one piece."*
- `packages/core/src/export.ts:134-140` (feeds the teleprompter/Autocue export) —
  **naive.** `text.match(/[^.!?]+(?:[.!?]+|$)/g)` breaks on every `.`/`!`/`?`
  regardless of what follows. Its own comment even flags the tradeoff ("No
  lookbehind is used") without naming the URL/abbreviation consequence the sibling
  file's comment specifically calls out.
- `apps/studio/src/pages/editor/rhythm.ts:40-45` (feeds Shelf ▸ Rhythm) — **naive**
  in the same way: `text.split(/[.!?؟]+/)`, labelled in its own comment as
  "Deliberately simple and robust" — robust is exactly what it is not here.

**Why it matters:**
- *Does it work?* Not reliably — this is not a contrived case. A very large share of
  real YouTube scripts mention a website, a sponsor's domain, a decimal figure, or an
  abbreviation ("Dr.", "U.S.", "e.g."), all of which this same regex will mis-split.
  The teleprompter is the single highest-stakes export in the whole feature (the
  presenter reads it out loud on camera), and it's the one carrying the broken
  version.
- *Is it consistent?* No — the fix for this precise failure mode already exists,
  correctly, in the same codebase, and even names the URL case in its own comment.
  Two sibling implementations never inherited it.
- *Does it undermine its own instrument?* Yes for Rhythm specifically: the strip
  exists so a writer can "see a flat, monotonous rhythm and vary it by choice" —
  injecting a fake 5-word sentence that doesn't exist in the writer's actual prose
  distorts the one thing the tool is honestly supposed to measure, in a domain that
  otherwise holds itself to "no invented proxy" (ADR 0004/0015).

**Outcome — 2026-08-17: FIXED.** The three implementations are now one. The correct one
moved out of `captions.ts` into `packages/core/src/sentences.ts` — with the rule it
protects written down there — and all three callers import it: the caption chunker, the
teleprompter export (`export.ts`, which still collapses its own whitespace first,
because on a teleprompter the line is the unit of reading) and Shelf ▸ Rhythm
(`rhythm.ts`, through `@katib/core`). No fourth copy was patched.

The limit of the rule is now recorded rather than left to be rediscovered: an
abbreviation whose final stop **is** followed by a space ("Dr. Ali") still breaks, and
fixing that needs a per-language abbreviation list — the same line the caption chunker
already refuses to cross for its part-of-speech rules, and for the same reason (no
published list exists for Arabic). Domains, decimals and mid-phrase abbreviations
("curiomaps.com/roads", "3.5", "U.S.-made", "e.g.,") are all safe.

Verified live in a fresh tab on the walkthrough's own sponsor read: the exported
`teleprompter.txt` now reads `The first month is free at curiomaps.com/roads, link in
the description.` on ONE line, and Shelf ▸ Rhythm reports **"3 sentences · avg 9.3 ·
8–11 words"** where it previously reported four with an invented ~5-word fragment. New
tests: `sentences.test.ts` (the shared rule, including this exact sponsor read),
`export.test.ts` ("keeps a domain, a decimal and an abbreviation on the line they belong
to"), `rhythm.test.ts` (the three-sentence count and a decimal figure). One pre-existing
`rhythm.test.ts` expectation changed with the consolidation and is documented in the
test: a body of only "..." now reads as one sentence rather than none, because the
shared splitter keeps punctuation with the piece it ends instead of discarding it.

--- (written live, during execution)

Findings are numbered as found, not by severity. Each names what was tested, what
happened, and — per the owner's three questions — whether it's a function bug, a
justifiability problem, or a consistency problem. The test project: a fresh **Long
video** project ("Rome's roads" script), created via `File ▸ New project ▸ Long video`.

### Finding 1 — a section's own title can render fully invisible in the tree (function bug)

**Where:** Navigator ▸ project tree ▸ a Section row that carries a role note (any
section whose writer-given title differs from its role's label — the exact case ADR
0026 introduced).

**What happened:** added a 5th section, titled it "A word from today's sponsor", set
its Role to "Sponsor read" in the Inspector. The tree row rendered showing **only**
"Sponsor read" — the section's actual title was not visible at all, at the app's
default window width (1280×720) and default Navigator panel width.

**Root cause, confirmed in DOM:** `apps/studio/src/pages/editor/projectTree.css`. The
row (`.pt-row`) is a flex container with children: twisty (24px), `.pt-label` (the
title), `.pt-note` (the role qualifier, `flex: none`), `.pt-move` (the up/down
reorder buttons, `flex: none`, **always laid out at full 36px width even though it's
only `opacity: 0` until hover** — opacity doesn't remove it from flex sizing). Only
`.pt-label` (`min-inline-size: 0`) is allowed to shrink. At depth 4 (`padding-inline-
start` for a Section row) the arithmetic leaves the label **zero or negative
available width** as soon as a note is present: measured live via
`getBoundingClientRect()`, the row was 216px wide, 72px was indent, 24px the twisty,
77.5px the note, 36px the (invisible) move buttons — leaving about 6.5px, consumed
entirely by the three `gap` declarations between them. The label's own
`getBoundingClientRect().width` measured **0px**. This isn't dependent on my title's
length — the arithmetic already exhausts the row before the label gets anything, so
any noted section would do this, not just a long-titled one.

**Why it matters (owner's three questions):**
- *Does it work?* No — the row's primary fact (the writer's own section title) is
  unreadable, while a secondary, derived qualifier (the role) and a set of controls
  that are invisible 99% of the time (hover-only reorder buttons) both keep their
  full width by CSS contract. That inverts the tree model's own comment at
  `projectTree.css:96`: *"A plain qualifier and a plain count — facts, never
  verdicts"* — a qualifier is supposed to be secondary to the fact it qualifies, and
  here it visually replaces it.
- *Is it consistent?* No — every other row shape in the tree (a plain section, a
  document, a comment) shows its label under the same CSS and works fine, because
  they don't simultaneously carry a note **and** live at the tree's deepest static
  level **and** carry always-reserved hover controls. The Sections list is the one
  place all three collide, and it's also the one row shape ADR 0026 (Phase 4, shipped
  same day as this walkthrough) specifically taught to carry a note it didn't carry
  before — a new capability breaking an old one's layout budget, not tested together.
- **Likely why Phase 4's own fresh-browser acceptance missed it:** NOW.md's Phase 4
  evidence says "the outline row carried it" — true at the DOM level (the note is
  there, confirmed above) but the acceptance walkthrough evidently didn't check
  whether the *title* was still legible once the note appeared, only that the note
  itself appeared.

**Suggested fix shape (not applied — this is a test report, not a fix):** give
`.pt-move` `flex: none` but stop it from reserving layout width while hidden (e.g.
toggle `display` instead of only `opacity`, or take it out of flow with
`position: absolute` the way a hover-reveal control usually is), and/or let `.pt-note`
truncate too, or drop the note first when space is tight rather than the label.

**Outcome — 2026-08-17: FIXED,** along both of the lines suggested above.
`projectTree.css`: `.pt-move` is now `position: absolute` at the row's inline-end (the
row became the containing block), so it reserves no width while hidden — it overlays the
row's end on hover or focus and carries the row's own hovered background. It is NOT
`display: none`, deliberately: an undisplayed button cannot be focused, and that pair
exists precisely to give the keyboard what the drag gives the mouse (WCAG 2.1.1); it
also takes `pointer-events: none` while invisible so it cannot swallow a click meant for
the row. `.pt-note` stopped being `flex: none` — it now shrinks with a large shrink
factor and its own ellipsis, so the qualifier yields its width before the writer's title
does.

Verified live in a fresh tab, at the report's own 1280×720 and default panel width, on
the same case (a section titled from the manuscript with its Role set to Sponsor read):
the row's `.pt-label` measured **0px before, 24.8px after** with the note at its full
77.5px, both fitting the 216px row. With a long title ("A word from today's sponsor")
the priority reverses correctly: the label takes 104px and truncates to "A word from
t…", the note yields to 0, and the row's `scrollWidth` still equals its width, so
nothing spills sideways. Regression guard: `projectTreeLayout.test.ts` asserts the
declarations the arithmetic rests on (jsdom has no layout engine, so a rendered
assertion would pass either way).

---

### Finding 2 — the same action is named two different things in two places ("Lower third" vs. "On-screen text")

**Where:** the canvas's selection-driven floating bar (`SelectionCommentBar.tsx`) vs.
every other surface for the identical feature.

**What happened:** selecting body text raises a 3-button bar: **Add comment**, a
second button, **Quote card**. Everywhere else in the product this second feature is
called **"On-screen text"** — the Edit menu row (`commands.ts:412`, "Add on-screen
text"), the Deliverables tree row ("On-screen text"), the deliverable view's own
heading and help text ("choose **On-screen text** from the button over your selection,
or from the Edit menu" — which the button itself contradicts), and the CSV/export
labels. The floating bar alone renders it as **"Lower third"**.

**Root cause, confirmed in source:** `SelectionCommentBar.tsx:157` reads
`{screenNoteLabels?.lowerThird ?? 'On-screen text'}` — it prefers the pack's
per-*kind* label (`deliverableSpecs.ts:266`, `label: 'Lower third'`, the label for the
specific screen-note **kind** `'lower-third'`) over the generic fallback that every
other surface uses. Nothing else in the app reads that per-kind label for this
button; the tree row, the Edit-menu command, and the deliverable view's own title all
use the hardcoded generic string "On-screen text" instead — confirmed by opening the
resulting view after creating a note from the button: its own `<h2>` reads
"On-screen text", not "Lower third".

**Why it matters:**
- *Is it consistent?* No. One control, reachable two ways (Edit menu vs. the
  selection bar), for the exact same command (`onAddOnScreenText` /
  `edit.addOnScreenText`), is spelled two different ways depending on which of the two
  you clicked. A writer who learns the feature from the Edit menu and later goes
  looking for the button that does the same thing (or vice versa) has a real chance of
  not recognising it.
- *Should "Lower third" be there at all?* As a concept it's legitimate — it's the
  pack's own declared vocabulary for the one kind this Format currently supports
  (`deliverableSpecs.ts`), and the help text on the deliverable view uses "lower
  thirds" descriptively ("Lower thirds and other words that appear over the
  picture..."). The defect isn't the word existing; it's that exactly one of the four
  surfaces that name this feature uses it as the ACTION label while the other three
  (menu, tree, view heading) use the umbrella term — an accidental split rather than a
  considered category-vs-kind distinction, since the umbrella term is what the pack's
  own help text recommends looking for.

**Outcome — 2026-08-17: FIXED.** The writer-facing ACTION is called **"On-screen text"**
on all four surfaces. The bar's label is still pack DATA — it just reads the right
piece of it: the label of the deliverable NODE the button opens
(`deliverable.on-screen-text`, via a new `deliverableNodeFor`) instead of the per-kind
label. Naming the button after the place it lands you in is what keeps the two from
drifting apart again. The prop was renamed `lowerThird` → `onScreenText` so the code
cannot re-introduce the confusion by reading its own field name as the label.

**"Lower third" is untouched everywhere it is the pack's vocabulary for the KIND** — the
Editor-handoff page's `LOWER THIRD:` script cue (a different, correctly
industry-jargon audience), the deliverable's own help text, and the kind spec itself.
The quote-card button still reads the kind label, because there the kind and the
umbrella are the same words. Verified live in a fresh tab: the bar reads **"Add comment
· On-screen text · Quote card"** with the Edit menu open beside it showing "Add
on-screen text". Regression tests in `SelectionCommentBar.test.tsx` cover the three
labels, the fallback when a project type declares no deliverables, the command the
button runs, and the category-vs-kind split in the pack itself.

---

### Finding 3 — the Materials (and, by the same code, Cuts) panel can collapse the whole project tree to 0px, cutting off all navigation (severe function bug)

**Where:** Navigator ▸ Materials panel (`ProjectTree.tsx` + `projectTree.css`), at the
app's default/laptop viewport height (1280×720–800, the size used for this whole
walkthrough and the size a real laptop screen offers minus browser chrome).

**What happened:** opened Materials from the tree, clicked "Add material", and filled
in a normal, realistically-sized source record — a title, a URL, a two-sentence note, a
one-sentence direct quotation, and a one-sentence rights note (see the "Sitwell"
material above; nothing pasted in bulk, nothing unusually long). Once that one record
was on screen, the **entire project tree above it visually disappeared** — not
scrolled, gone: zero rows, zero pixels. Clicking where "Script", "Context", or any
other row used to be hit nothing (confirmed: a click at the Materials row's own former
tree position landed inside a text field, because the tree was already gone by then).
There is no close/back control on the Materials panel itself — its header is a bare
`<h3>Materials</h3>` with no dismiss affordance — and the panel doesn't scroll
internally, either: the surrounding dock's overflow is the wrong container so
"the panel keeps growing" is not a design gate.

**Root cause, confirmed by direct measurement:** `projectTree.css:11-15` gives the
tree `flex: 1` (i.e. `flex-basis: 0%`) while `projectTree.css:167-173` gives the
Materials panel `flex: 1 1 auto` (i.e. `flex-basis: auto` — size to content first).
Both sit in the same flex column (`.ed-dock--left`) with no `min-block-size` floor on
the tree. Measured live via `getBoundingClientRect()`: at 1280×720–800,
`.ed-nav-tree` height = **0px**, `.ed-nav-panel` (Materials) height = **551.8px** —
the panel's content-driven basis consumed the entire column, and because the tree's
own basis started at 0 it received none of what was left (there was none left). Raising
the viewport to 1280×1400 restored the tree to **258.7px** — proving this is a
space-budget defect, not a broken component, and that it reproduces at any window
height below roughly the sum of the tree's rows plus the Materials panel's content
height (well within normal laptop screen territory for any project with more than a
trivial number of sections, plus one filled-in source).

**Why it matters (owner's three questions):**
- *Does it work?* No, and this is the most severe defect found in this walkthrough so
  far: it doesn't degrade a feature, it removes the writer's only way to navigate the
  project (the Navigator is one of ADR 0013's five named containers) with no visible
  recovery. A mouse-only writer — which is most writers — has no way back to the tree
  short of resizing the OS window taller, which is not a control the app offers or
  hints at. (A keyboard user can likely Tab into the tree's one roving-focus stop and
  arrow to a different row even while it's visually collapsed, since the row DOM nodes
  still carry a working `tabindex` — but nothing on screen tells a writer that escape
  route exists, and ADR 0023's own "one tab stop, roving focus" design was built for
  navigating rows the writer can SEE, not for escaping a layout failure.)
- *Is it consistent?* The same two CSS rules govern the Cuts panel (the only other
  `NavigatorPanelId`), so the same collapse is expected there too once it holds enough
  removed takes/sections to out-grow the available height — not independently
  reproduced in this session, named here so it isn't lost.
- *Should it be there?* The Materials panel itself is squarely justified (ADR 0013
  names Materials as a first-class container). What shouldn't be there is a flex
  layout with no reserved minimum for its sibling — the tree needs either its own
  internal scroll bounded by a real minimum height, or the Materials/Cuts panel needs
  its own `min-block-size: 0` respected by capping its OWN growth against the tree's
  minimum, the way `.ed-nav-panel-body`'s inner `overflow: auto` was clearly intended
  to do but doesn't reach far enough up the tree to protect it.

**There is no safe fixed window height, either — the threshold moves with the
writer's own research.** Having grown the window to 1280×1000 to work around the
collapse and continue testing, the same collapse **recurred at that larger size** a
few steps later, purely from filling in the rest of the one material's fields (Direct
quotation, Rights) and completing one exact-passage link — content a real writer adds
in the normal course of sourcing a script, not an artificial stress case. Confirmed
via `elementFromPoint()` at the "Brief" row's own coordinates: the element actually
receiving the click was `.ed-nav-panel` (Materials), not the tree row, because
`.ed-nav-tree` had again measured **0px**. Two clicks on a correctly-identified
"Brief" row produced no navigation for exactly this reason. The practical
consequence: this is not a narrow low-resolution edge case with a known-safe
workaround — the more thoroughly a writer uses Materials (which is the feature's
entire purpose), the more likely they are to lock themselves out of the tree, at
window heights most people actually use.

**Outcome — 2026-08-17: FIXED.** `projectTree.css`: the tree is now `flex: 1 1 auto`
(it sizes from its own content instead of starting at a basis of 0) with a real floor of
`min-block-size: 6rem`, and the panel is `flex: 0 1 auto` (spare height goes to the
tree; a long record gives height back proportionally instead of taking all of it). The
two now share the column the way a VS Code sidebar does — which is the shape ADR 0023
declared for this dock in the first place — and the overflow lands where
`.ed-nav-panel-body`'s `overflow: auto` was always meant to take it.

Verified live in a fresh tab, against Materials, at the report's own sizes and below
them. With one fully filled source (title · URL · two-sentence note · quotation ·
rights) at **1280×720**: tree **278.5px** (9 rows), panel 273.3px scrolling internally,
and the `elementFromPoint` check the report used at the "Brief" row now returns the row
itself, not the panel. With a **second** filled source: tree 228.6px, panel 323.2px —
the panel grows, the tree gives ground and keeps navigating. At **1280×600**: tree
178.8px, panel 253px, both scrolling, no horizontal overflow. At the **700px stacked
layout**, where the Navigator gets a fixed 12rem row: tree 96px (the floor, scrolling)
and panel 55px with a scrolling body — cramped, but navigation is never lost and nothing
overflows. Cuts is governed by the same two rules and is fixed by the same change.

**One residual, named rather than silently accepted:** in the stacked layout the whole
Navigator only has 12rem to divide, so whichever pane is not being read is very short.
That is the fixed grid row in `editor.css`, not the flex rules fixed here, and changing
it is a responsive-layout decision rather than a bug fix — left for the owner.

Regression guard: `projectTreeLayout.test.ts` asserts the flex basis, the floor, the
panel's shrink and the panel body's own scroll.

---

### Checkpoint — verified working correctly (no finding, logged so it isn't re-tested from scratch)

To keep this log honest about coverage, not just defects: the following were each
exercised live on the "Rome's roads" script and confirmed correct, before moving to
the next surface.

- **File ▸ New project ▸ Long video** seeds a Script in Video script format and lands
  you writing, with the outline pre-built (Hook/Context/Payoff beat/CTA).
- **Undo/Redo** on a just-typed section body reverts/restores the whole just-typed run
  as one step (standard ProseMirror history coalescing) — confirmed by accident when a
  menu click landed on Undo instead of "Add section," then cleanly redone.
- **Edit menu dynamic labels** ("Add section after "X"", "Remove "X"", "Mark "X" as a
  setup", etc.) correctly track the selected section live, including truncation.
- **Sections:** add (via Edit menu and the canvas's own per-section "+"), retitle,
  role select (including "Sponsor read", correctly NOT seeded by default), reorder
  buttons present per row.
- **Promises:** setup → payoff pair closes correctly; the CURRENT section's own open
  promise is correctly excluded from its own "mark as payoff" list (no
  self-referential payoff possible).
- **Reel marks:** toggle in Inspector, canvas hover chip ("X is marked for reel — show
  it in the Inspector"), tree's "Shorts to cut" count, and the Reels lens (reads only
  marked sections in order with honest marked-runtime) all agree.
- **Threads:** add/remove a tag from the Inspector; the Lanes dropdown correctly lists
  it as a solo filter.
- **Takes:** "Add take" correctly snapshots current words into a Take while leaving
  the live body untouched and editable.
- **Held Beats:** add with duration + optional intention; Document card's Time
  breakdown correctly states speaking time includes the held silence while reading
  time excludes it; Timeline's Held beats lane shows it.
- **Comments/on-screen text/quote cards:** the selection-driven floating bar appears
  only on a real selection, creates the right record, and jumps straight to the
  matching Deliverables view with a toast confirmation.
- **Exact source-passage linking (ADR 0020):** the full two-step flow — Edit ▸ Link
  source passage on a manuscript selection, then completing it from a Materials Notes
  selection — worked cleanly, showed "Source attached · Manuscript attached" on both
  ends, and **correctly auto-detached and then auto-reattached** when the source notes
  text was (accidentally, by me) overwritten and then restored verbatim — the
  re-anchoring matcher's exact-match tier working live.
- **Coarse Material↔Section linking (Edit ▸ Link to source):** correctly updates the
  Materials "N used / N unused" counts and the per-section source-count chip on the
  canvas.
- **Materials used/unused (ADR 0026):** the All/Used/Unused filter and count are
  accurate and the panel states in words that "Unused is not a fault."
- **Runtime Target:** `8 min × 150 wpm × 0.85 = 1,020 words` computed correctly and
  shown identically in the Inspector and the status bar; never blocked typing.
- **Brief:** all four fields (one idea/who it's for/what they should do/the angle)
  save correctly; the one idea live-pins to the promise strip alongside the hook.
- **Packaging:** title/thumbnail-text candidate lists (radio "Chosen," never deletes),
  description with a dual character/byte counter, the three append buttons (chapters
  derived from the speaking clock + Held Beats, sources, sponsorship line) each
  append exactly once, the three chapter rules render as plain "Met"/"Not yet"
  findings that correctly caught the 8-second Hook chapter as under the 10-second
  minimum, all 4 preview surfaces (Search/Suggested/Mobile/Thumbnail only) render,
  and the sponsor-read fact ("This script marks a sponsor read...") appears because
  the Sponsor read section exists.
- **Deliverables**, all seven: Shot list ("Footage type" column, not "Shot type"),
  On-screen text, Quote cards, Captions (correctly labeled "Untimed draft," no
  WebVTT/SRT produced), Pronunciation, Shorts export (pulls the reel-marked section),
  and Editor handoff (a genuinely read-only page — confirmed no inputs/buttons —
  that correctly assembles everything above it, including the footage type,
  lower-third/quote-card cues, pronunciation, and the untimed-caption warning).
- **Shelf ▸ Findings:** "Review writing" runs real, plainly-labeled checks (filler
  words, echoes, a number worth checking) with no score — just facts naming where.
- **Shelf ▸ Rhythm:** both the per-sentence rhythm strip AND the format-driven
  Timeline (Sections/Threads/Promises/Held beats/Curves/Reels lanes) are present and
  populated correctly; the Timeline needed scrolling inside the compact Shelf strip
  to see, which is reasonable for a strip UI, not a defect.
- **Lenses:** Coverage (presence, not a verdict — correctly showed 1 of 5 sections
  linked), Reels (reads only the marked section), Skim (first line + role + word
  count per section) all independently confirmed correct. Focus's per-paragraph dim
  (0.32 opacity on everything but the caret's own paragraph) also confirmed correct
  after checking the right DOM level — it stays "on" as a preference underneath Skim
  without visibly conflicting, which is reasonable, not a bug.

---

## Part C — Checkpoint: Arabic/RTL, responsive width, palette, context menus

- **Arabic/RTL:** typed live (not pasted, so the known deferred no-break-space finding
  does not apply). A new section's body correctly rendered right-aligned Arabic prose
  inside the LTR chrome, word-counted correctly, and did not corrupt surrounding
  content. This is thinner evidence than the rest of the walkthrough — the browser
  tool's own click targeting grew unreliable late in this long session (confirmed as a
  **tooling artifact, not a product bug**: identical clicks that failed would succeed
  moments later or after a fresh tab, with no pattern tied to element type, language,
  or empty-vs-filled state — and the crash-recovery banner on reopen restored exactly
  the last genuinely-saved word count, proving nothing was silently corrupted by the
  failed attempts). Net effect: RTL rendering itself is confirmed correct; a fully
  clean Arabic section title, an Arabic Packaging pass, and an Arabic Hand-off archive
  were **not** completed this session and are an honest gap, not a "passed."
- **Responsive at 700px:** confirmed zero horizontal overflow on the canvas, the
  project tree, and Packaging (including its four mock preview surfaces, which scale
  down cleanly). The three-dock layout stacks to one column rather than compressing
  side-by-side, which is a reasonable strategy — though it means the Navigator's tree
  gets an even smaller fixed viewport height in the stacked layout than at desktop
  size, so Finding 3 (Materials collapsing the tree to 0px) is at least as reachable
  at 700px as at desktop, not something narrow width fixes.
- **Command palette (⌘K):** confirmed working well — opens instantly, groups commands
  by menu the same way the menu bar does, and fuzzy-filters correctly (typing "hand
  off" narrowed straight to "Hand off…" under FILE).
- **Context menus:** re-confirmed the 2026-08-16 probe's finding still holds —
  `grep` across the whole Studio source for any context-menu override returns nothing.
  Right-click is native browser behaviour everywhere, tree rows and canvas alike. Not
  a defect (a context menu is never the *only* route to a command here, since every
  action lives in the menu bar too), just unchanged since that probe.

---

## Part D — Synthesis: does each part earn its place?

This section answers the brief directly — not "did it fire" but **is it easy, is it
useful, does it serve the studio's actual intent** (a local-first, honest, non-modal
writing tool for a real video creator's whole job, per the Charter and ADRs 0003/0004),
reading past the letter of any one label to what the feature is actually *for*, not a
literal checklist of button-presses.

**Menu bar (File/Edit/View/Tools).** Earns its place cleanly. Every command registry
entry with a shipped surface behind it worked, greyed correctly when it didn't apply,
and — this matters more than it sounds — every dynamic label told the truth about what
it was about to do ("Delete 'Script'", "Mark 'Payoff beat' as a setup"). This is the
single most load-bearing piece of chrome in the app (it's the *only* way to reach Save,
Hand off, Export, and half of Edit's actions, since the canvas's own affordances are
partial), and it holds up under real use, not just a feature checklist.

**Project bar + promise strip.** A small, honestly-earned piece of UI: it answers "what
is this video promising?" continuously while you write, from data you already entered
elsewhere (idea from Brief, title from Packaging, hook from the Hook section) rather
than asking you to restate it. That's the right shape for a glanceable summary — it
never became stale or wrong in this session. Its one real gap is the Library one level
up: four unrelated projects all reading "Long video" (Finding 4) is a small hole in the
same instinct that makes the strip good — knowing which video you're looking at.

**Project tree (Navigator).** This is where the walkthrough found real trouble, and
it's worth saying plainly why that matters more here than elsewhere: the tree is the
**only** way to reach Brief, Packaging, Deliverables, Materials, and most of a
document's own structure. A menu command can't substitute for it. So when Materials
usage (Finding 3) can make the tree disappear, or a Sponsor-read row can hide its own
title (Finding 1), those aren't cosmetic — they're the single points of failure for
navigating the whole project. The tree's underlying MODEL (`projectTreeModel.ts`) is
genuinely well thought through — locator-vs-primary rows, roving focus, drag-reorder
kept from the old binder — the two bugs found are both narrowly in the CSS layer
sitting on top of a sound design, not evidence the design itself is wrong.

**Canvas + lenses.** This is the part of the studio closest to its actual reason to
exist — a writer producing a real script — and it holds up the best of everything
tested. Sections, Takes, Held Beats, Threads, Promises, the selection-driven bar, four
lenses: every one of them did real, useful work on real content, not just demo-able
motions. The manuscript staying mounted under every other view (verified directly in
the DOM, not just claimed) is exactly the non-modal promise ADR 0003 makes, kept.

**Inspector.** Correctly the one place "what's true about the thing I'm looking at"
lives — section facts, sources, promises, Held Beats, document-level target and
status, all in one panel that changes with selection and never needed a second look
elsewhere for the same fact. This is ADR 0013's "one fact, one home" actually working,
not just stated.

**Shelf (Findings/Rhythm).** Findings is exactly what a writing tool's automated
checks should be — filler/echo/number flags with nowhere to hide a score behind them.
Rhythm's sentence math is the one place in the whole Shelf that's quietly wrong
(Finding 5) for any script that mentions a URL, and because the strip's entire reason
to exist is "show the writer their real rhythm," a wrong sentence count isn't a minor
stat bug — it's the instrument lying about the one thing it's for.

**Project-level views (Brief/Packaging/Deliverables/Hand off).** This is where the
"does it serve the intent" question is most obviously answered yes: nothing here
invents a score, nothing gates the writer, and every honest-empty-state message (the
untimed-caption warning, "Unused is not a fault," "Nothing in this yet") reads like it
was written by someone who has been burned by a tool lying to them before. Hand off in
particular is the rare feature that got BETTER the more skeptically I checked it — the
SHA-256 in the downloaded archive matched `shasum` exactly, and the sources-only
script variant genuinely excludes working notes as promised. This is a production
tool doing real, unglamorous, correctly-scoped work, which is a harder thing to build
than it looks from outside.

**Command palette / context menus.** The palette earns its place as a second, faster
door onto the same one set of commands (no parallel command surface, no drift). Native
context menus are a defensible, deliberate non-choice for now (documented already in
the 2026-08-16 probe), not a gap this walkthrough needed to re-litigate.

**Overall.** Five real, reproducible findings came out of one honest working session
on one real script — three of them (1, 3, 5) are genuine engineering defects with
exact file-and-line root causes, not matters of opinion; two (2, 4) are naming/
discoverability gaps. None of them are in the "should this feature exist at all"
category — every feature this walkthrough touched earns its place against the
Charter's own stated intent. The defects are specifically where two independently-
shipped, well-intentioned features met for the first time (a role note plus the
binder's reorder buttons; a Materials record plus the tree's flex layout; three
separate sentence-splitters written months apart) — exactly the kind of seam a single
new-feature walkthrough won't surface but a full, real, cover-the-whole-job session
does.

**Honest coverage gaps, named rather than silently dropped:** Lock draft, Compare
selected versions' diff view, permanent erase from Trash, and a fully clean Arabic
pass through Packaging/Hand off were not completed this session (the last for the
tooling reason above, the others for time). None were skipped because anything looked
wrong going in.
