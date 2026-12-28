# ADR 0140 — Takes tuck into "1 of N", and an Inspector list stops growing forever

- **Status:** Accepted. Amended by ADR 0262 SU-1 (2026-12-28): the arrows this ADR left out of the card stand on the page, under a line that has other takes. The card of a section's takes is unchanged.
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  register row 37), built to the owner's stated rules for the pass: roots not patches,
  no invented implementations, conventional form only.
- **Grounding:** [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G18 and [`research/alternate-versions-and-takes-across-tools.md`](../research/alternate-versions-and-takes-across-tools.md)
  (Scrivener Snapshots, Ulysses versions, Final Draft Alternate Dialogue, checked
  2026-08-27).
- **Amends:** the takes records behind `TakesGroup` (the card's FORM changes, its model
  does not — `Take`'s shape, its ids and `packages/core/src/takes.ts` are untouched),
  ADR 0046 (a second row joins the pattern table), ADR 0054 (the reveal route gains one
  seam, described below).

## Context

The owner's live review named four things about Takes in one breath: the rows
**accumulate for ever** instead of tucking away, the labels **copy the section's own
text** instead of naming a version, the grain is fixed per-section (*"why not more, why
not whole?"*), and **switching a take throws the section out of focus**. The fourth was
reported as a plain bug. The first was reported as a PATTERN — the owner said the
grows-for-ever shape afflicts every Inspector card, not only this one — so under the
roots-not-patches rule the answer had to be the pattern, not the card that prompted it.

## Decision

### 1. The switcher: Final Draft's "x of y", transcribed

The always-expanded `<ul>` of takes is gone. In its place is one compact control reading
**"1 of 4"** which opens the full list of versions on click. That is Final Draft's
Alternate Dialogue indicator, the genre's own closest precedent and an exact match for
what the owner asked for: an ordinal-and-total beside the text, and *clicking the
indicator itself opens a menu listing every alternate* — the alternates never sit as
visible stacked rows.

The menu is `ContextMenu`, the studio's ONE popover implementation (ADR 0046), never a
new dropdown and never a `<select>` (no source checked renders alternate-switching as a
plain select). Its rows are:

- **the version in the section now**, ticked, the way a menu always marks the option in
  force (`role="menuitemcheckbox"`, `aria-checked="true"`);
- **every other version**, unticked — clicking one swaps it in;
- a separator, then **a Remove row per version**.

**Why the ordinal is always 1, said plainly.** The live body is always the newest
version: a take is filed FROM the body at a moment already past, so newest-first puts the
live one at the head. "1 of 4" is therefore a true statement, and the number that moves
is the total.

**Why Final Draft's Previous/Next arrows are NOT here — a stated divergence.** In Final
Draft an alternate keeps its identity, so stepping through them with arrows means
something. In this studio choosing a take **re-files the outgoing body as a brand-new
take with a new id and a new timestamp** (`chooseTakeForSection`). There is no stable
ordinal to step through, so arrows would be a control that lies about the model. Closing
that would mean changing the take model, which §G18 explicitly put out of scope.

**Why Remove moved into the same menu.** The per-row Remove buttons lived on the rows
that are now tucked away. Dropping them would be half-dropping a shipped capability, so
they became rows of the same one menu behind a separator, rather than a second popover
or a second control beside the indicator. Final Draft's own "−" removes the alternate
currently SHOWN; here the shown version is the section's own body, which cannot be
removed without a model change — so the studio names the take instead.

### 2. The labels: when, then what — never the section's text back again

A row is named **`{how long ago} · {first line, capped at 40}`**. That is Scrivener's
Snapshots convention (a timestamp, with the writer's own words optional and secondary)
and it is the direct answer to "the labels copy the whole section text". `takePreview()`
already capped the stored preview at 90 characters; what was wrong was that the preview
was the label's WHOLE content and the primary thing a writer read. The removed-takes list
takes the same treatment — the time leads there too.

The card no longer prints the live version's own text at all. A writer can already read
it: it is the section in front of them.

### 3. The focus fix, at its seam

The reported defect was real and its mechanism is exact. Choosing a take rewrites one
section's body from OUTSIDE the canvas, so `patch.ts` replaces that section's whole body
range. ProseMirror maps a caret inside a replaced range onto the END of that range, which
is not a text position, and `Selection.near` then searches FORWARD — landing the caret in
the **next section's heading**. The Inspector's selection follows the caret, so every
selection-driven card re-aimed at a section nobody had picked.

The fix is one rule in `canvas/patch.ts`, not a Takes-only patch: **when the caret's own
section had its words rewritten but the section is still there, the caret stays in that
section**, parked at the start of the words that arrived (`caretStaysInSection` +
`parkCaretInSection`). The exact offset is still given up — we do not guess where a
writer meant to be inside words they did not type — but the SECTION is kept, which is
what everything selection-driven reads. No `scrollIntoView`: the change came from a
panel, so the page must not lurch under a writer looking somewhere else.

Neither precedent moves the writer out of the unit being edited (Scrivener replaces the
editor's text in place; Final Draft's swap is literally inline), so this is a return to
the convention, not an invention. It also fixes the same escape for any other outside
body rewrite — a restored version, a find-and-replace inside one section.

The DOM half comes free and is asserted anyway: `ContextMenu` already returns focus to
the control it was opened from, so choosing a take leaves the keyboard on the switcher.

### 4. The pattern: `BoundedList`, and why it is not the switcher

`pages/editor/BoundedList.tsx` is the one bound on an accumulating Inspector list: the
first **five** rows stand, and the rest sit behind one **"Show N more" / "Show fewer"**
disclosure carrying `aria-expanded` and `aria-controls` — the form every review sidebar
ships (Google Docs' comment sidebar, GitHub's collapsed threads, Notion's "Show N more").
It is a row in `patterns.test.ts`, so a second hand-rolled copy fails the build.

Cards that took it: **Comments**, **Sources**, **Promises** (both the open and the
paid-off lists), and the Takes card's own **Removed** and **Lost their place** lists.

**Two implementations of one idea, deliberately.** §G18 names
"tucked-summary-plus-expand-on-demand" as the shape for both halves. It is one IDEA — say
the current state compactly, keep the rest one click away — expressed by two different
patterns, and collapsing them into one widget would be worse than keeping them apart:

- *Which of several versions is live* is a single-choice question, and its precedent form
  is a menu with the current option ticked. That is `ContextMenu`.
- *A list of things you read and act on one by one* is not a choice at all; a menu of
  comment cards with reply boxes in it would be nonsense. That is `BoundedList`.

Each is the ONE implementation of its own pattern, which is what ADR 0046 asks for.

**The one seam the bound needed (ADR 0054).** Clicking a marked range in the manuscript
scrolls its comment card into view and pulses it. A card past the bound would not be
rendered, so the click would do nothing visible — the one way a bound on a list can lie.
`BoundedList` therefore takes `showAtLeast`, and the two revealing cards latch it
(`useRevealFloor`): the page clears `reveal` the instant the card reports itself lit, so
a floor read live would drop the row out of the list in the same breath as its own pulse.
The floor is a ref advanced during render rather than state advanced in an effect,
because state arrives one commit late and re-running the reveal effect after it moved lit
the card twice — caught by the ADR 0054 tests already on disk.

**Cards that did NOT take it, named rather than skipped.** ~~*Held beats* already tucks
as a whole card (`<details>`), and its rows edit in place, so a row past a bound could
be the one being edited — a different answer to the same problem, already shipped.~~
**REVOKED by the owner, 2026-08-27 (second live-review batch, register row 49): "when
you add they keep stacking like rows forever they're not tucked in" — a `<details>`
wrapping an unbounded list still grows without limit once it is open, which is exactly
the shape being named. Held Beats adopted `BoundedList` in the same build that made the
carve-out's own reasoning moot (ADR 0017 addendum, 2026-08-28); its "a row past the
bound could be the one being edited" concern is answered there the same way this
section answers it above — `showAtLeast`/`useRevealFloor`.** *Keywords* is a wrapping
chip flow, not a stack of rows; it has no unbounded vertical growth to bound — this one
carve-out still stands.

### 5. The grain question, answered honestly

*"Why not more, why not whole?"* has a real, evidenced answer, and it is **not** a gap in
Takes. Scrivener and Ulysses take alternates at the DOCUMENT grain, which this studio's
section grain already matches; Final Draft takes them at a sub-section (dialogue
paragraph) grain. **No tool checked offers whole-document alternates as a mechanism
separate from document-level version history** — and this studio already ships that
separately, as `VersionsTab`/History. So "why not whole" is already answered by a
different shipped feature, and the two should stay conceptually separate, exactly as they
do in every tool surveyed.

A FINER-than-section grain (Final Draft's own line level) has no Katib equivalent and no
evidence that creators need one. It is **flagged, not adopted** — the register row keeps
that flag rather than this ADR pretending the question is closed.

## Consequences

- Choosing a take now leaves both the canvas caret and the keyboard where they were.
- A section with many versions costs one line of the Inspector instead of one line per
  version; the same is true of every card listed above.
- `patch.ts` gains a second, weaker caret promise. Anything that rewrites one section's
  body from outside inherits it.
- Two CSS rules died with the old rows (`.ed-takes-pick`, `.ed-takes-live-tag`).
- Guards answered: `patterns.test.ts` gains the `BoundedList` row; `precedents.test.ts` —
  `InspectorTab.tsx`'s head citation now names the takes corpus entry as well;
  `standingProse.test.ts`'s Two Clocks row follows its moved line; `vocabulary.test.ts`
  unchanged, because no new writer-facing word arrived ("Show N more" carries a count, so
  it never reads as the bare "Show more" that Packaging quotes as YouTube's own fold).

## What this does not do

- It does not touch the take MODEL. Ids never move, `Take`'s fields are unchanged, and
  every action is still one ⌘Z step.
- It does not settle the grain question — it reports the survey's answer and keeps the
  finer-grain flag open.
- The bound's number (five) is a judgement from the surveyed sidebars, not a measured
  one. It is one constant in one file if it turns out to be wrong.
- No browser look-pass ran here (this session builds without one). The form is
  transcribed and unit-tested; the look beside the precedent is still the walkthrough's
  job.

## Addendum (2026-08-28) — the switcher completes: Final Draft's arrows on stable slots (register rows 47 + 53)

The owner ruled the surviving "1 of N"-only control invented (register row 47), and
the grounding (`reference/second-batch-grounding-2026-08-27.md` §P2; the corpus
entry's Part 3, two independent first-party Final Draft sources) named the real
anatomy: **Previous/Next arrows either side of a clickable "x of y" counter**. This
ADR's own body had refused the arrows for an honest reason — `chooseTakeForSection`
re-filed the outgoing body as a brand-new `Take` on every choice, so no stable
ordinal existed to step through. This addendum removes that reason at the root
("What this does not do" item 1 is superseded: the model DID change, here).

**The data model (core `takes.ts`).** A section's versions are one ordered array of
stable slots in creation order, plus a `currentId` pointer on the anchor naming the
slot presently embedded in the section's own body. Stepping moves the pointer only;
edits made to the live body since it was chosen are written BACK into the slot being
left — same id, same position — so the nothing-is-ever-lost promise survives without
minting ids. "Add take" appends a stable slot (writer-visible behaviour unchanged);
`cutTake` refuses the currently-embedded slot (Final Draft's own "−" removes only an
alternate, never the shown one); the cross-anchor recovery case re-homes the take and
never leaves a dangling pointer. `migrateDocTakes` brings pre-rebuild data forward —
idempotent and lazy, run on every open in `settleTakes` before re-pinning — and the
`.ktb` reader tolerant-reads archives that predate `currentId` as `null`, exactly the
shape the migration repairs.

**The UI (`TakesGroup`).** The chevron pair reuses `FindReplaceBar`'s own stepper
shape (Tooltip-named "Previous version"/"Next version", each greyed at its end of the
list), horizontal chevrons per the spec; the "x of y" opener keeps its menu with the
live version ticked. The ordinal now names a real position — the old control was
hardcoded to "1 of N" because position could not exist.

**Register row 53's finding closes with this rebuild.** "Add take answers with
silence": the first press now visibly produces the "1 of 2" counter-and-arrows
control (and every later press increments it) — pinned by the switcher tests' own
stable-order assertions.

**One recorded divergence from §P2's letter.** The spec said not to ship the chevron
pair without its RTL mirror. The controlling convention is newer: §B15 + ADR 0147
record that directional-glyph mirroring deliberately waits for a real RTL chrome
(none exists — no `document.dir` toggle anywhere; the flip built now would be
unverifiable dead code). Followed B15's posture: the obligation is documented at the
control and the pair is added to §B15's flip list.

**Red first, both layers.** Data: the stepping-stability assertion was run against
the PRE-rebuild model (a scoped stash-and-probe, 2026-08-28) and failed exactly as
predicted — choosing an alternate minted a new id — then the rebuilt model passes it
(`takes.test.ts`, the "RED-FIRST EVIDENCE" block, plus the nothing-lost round trip,
the migration's three cases, and the cross-anchor pointer case; core 1179 → 1188).
UI: `InspectorTab.test.tsx`'s switcher pins moved from the recency order to stable
creation order ("2 of 3" after a choice, not a number that lies). Studio suite 1994
green.
