# ADR 0139 — Annotated text edits like text: Cmd/Ctrl-click opens, the end boundary grows

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner ruling 2026-08-27 (the live-review follow-up messages; stamped in
  [`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  Goal-directives section), built to the owner's stated rules for the pass: roots not
  patches, no invented implementations, conventional form only.
- **Grounding:** [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G9 and [`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)
  "Extended 2026-08-27 (G9)" (Word's own Ctrl+Click-to-follow page, VS Code's own
  Ctrl/Cmd+Click go-to-definition docs, Apple's own Pages Shift-click page, and the
  reused `MarkSpec.inclusive` pass from
  [`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)).
- **Reverses:** ADR 0054 §3's plain-click half — stated plainly below, not smoothed
  over. ADR 0054's other pieces (the shot passage's rung, the priority table, the one
  reveal, the chooser) stand untouched.

## Context

The owner's ruling, in two halves: a marked range (a comment, a source link, a screen
note, a shot passage, a do-not-translate mark) must take a PLAIN click as ordinary
caret placement — click and edit, nothing pops open — with the record opening only on
a MODIFIER click; and text typed directly at a range's edge must JOIN the range
instead of sitting outside it, invisibly unmarked.

Both halves were grounded before this build (§G9). The first is a real reversal of a
recorded decision. The second turned out to be a genuinely absent behaviour whose fix
belongs in the core anchor model, not in ProseMirror marks — because the studio's
anchors are not marks.

## Decision

### 1. The click model: the LINK convention replaces the comment convention

`chrome.ts`'s `handleClick` now opens `onOpenAnchoredRecords` only when
**Cmd (Mac) / Ctrl (Windows/Linux)** is held (`event.metaKey || event.ctrlKey`), and a
plain click falls through to nothing but the caret the engine already placed. Shift
stays a refusal in both handlers — Shift+click extends the selection, a meaning
Apple's own Pages help fixes and this canvas already honours — and Alt stays refused
too. Everything else ADR 0054 §3 built is kept: the handler still only OBSERVES
(returns `false`, prevents nothing, the caret always lands — ADR 0003), the one shared
decoration builder still means a hidden or detached mark is not a click target, the
multi-record chooser still works, and each kind still routes to its one home.

**This REVERSES ADR 0054 §3's plain-click-opens decision, and the record should say
why honestly.** ADR 0054's own survey was right: click-opens-the-record IS the
near-universal COMMENT convention (Docs, Word, Notion, Confluence, Scrivener, Ulysses,
Final Draft — all seven open on plain click/tap). The owner chose the other real
family: the LINK convention — Word's "Use CTRL + Click to follow hyperlink. This extra
step keeps you from accidentally going to a linked destination while you're editing,"
and VS Code's Ctrl/Cmd+Click go-to-definition, both first-party-cited in the corpus.
The two conventions answer different questions ("annotated prose, tap to read" vs.
"this text is ALSO a control — don't let editing trip it"); for a writing canvas where
the marked words are first of all WRITING, the owner ruled for the link model. The
earlier survey stands in the corpus as evidence of the comment family, not erased.
The owner's suggested "shift or option" was weighed and the Shift half refused on the
corpus's evidence — Shift-click's extend-selection meaning is a harder, universal
convention than the one being revised, and adopting it would break text selection
inside every marked range. Ctrl/Cmd is the evidenced chord; the refusal is recorded
here per the standing rule that evidence outranks literal wording.

**Discoverability**, per §G9's answer — reuse, not invention: the standing cue remains
the tint/underline the marks already draw, and every drawn mark now carries the
modifier instruction as a native `title` tooltip in the platform's own spelling
("⌘-click to open" / "Ctrl+click to open") — Word's own paired cue for links
(`markOpenHint()` in `chrome.ts`, one string on the five `Decoration.inline` calls).
No hover-revealed icons: the corpus's own earlier survey found no tool ships them.

### 2. Boundary growth: text typed at a range's END joins it

The studio's anchors are quote-re-matched offsets (`DurableTextRange`), not
ProseMirror marks — so `MarkSpec.inclusive` cannot be set on them; the equivalent
behaviour is built at the one seam that can see the edit. New in
`packages/core/src/textRange.ts`:

- `growDurableTextRangeAtEnd(anchor, previousText, nextText)` — when the whole edit
  reads as ONE pure insertion starting exactly at an attached anchor's `end`
  (everything before that offset unchanged, everything after unchanged once the
  inserted length is accounted for), the anchor's `quote`/`end` extend over the
  inserted run, recaptured so quote/prefix/suffix stay one coherent fact and both
  bounds are re-verified as grapheme boundaries. Anything else returns the same
  anchor.
- `reanchorDurableTextRangeAfterEdit(anchor, previousText | undefined, nextText)` —
  grow first, then the ordinary `reanchorDurableTextRange` verifies uniqueness exactly
  as it always has; if the grown quote cannot re-attach, the ungrown anchor takes the
  ordinary path (growth may never detach an anchor that would have survived).

`updateSection` (`document.ts`) — the ONE funnel holding both the old body
(`previousBody`, already captured for the breath-mark remap) and the new — now hands
`previousBody` to all five RANGE families' reanchor steps: comments, passage links
(manuscript endpoint), screen notes, shot rows, do-not-translate. One seam, never
per-kind patches. `reanchorDurableTextRange` itself is untouched and stays a pure
`(anchor, nextText)` function — its other call sites (`documentDeliverables.ts`,
`StudioProvider.tsx`) have no old body and behave exactly as before.

**Scope, stated per the grounding:**

- **END boundary only.** No source checked — ProseMirror's `inclusive`, RichEdit's
  `Gravity`, CKEditor's `TwoStepCaretMovement`, nor any vendor comment page — gives a
  mark BACKWARD growth, so text typed just before `start` stays outside (the range
  shifts, attached, as today). Named as the evidenced scope, not a gap papered over.
- **Pronunciation first-mention anchors deliberately do not grow** — a marker for a
  word's first mention, not a passage with a meaningful end (the same reason a breath
  mark is a point, not a range).
- **Typing INSIDE a range still detaches** (the exact quoted words were split) —
  unchanged, and re-pinned by test. §G9 changes only the edge.
- **A string diff cannot see the caret** (stated limit): an inserted run that repeats
  what already follows the range — "sat" + "t", a space typed where a space follows —
  is readable as typing at the edge or just past it; the implementation takes the edge
  reading, which is what `inclusive: true` gives when the caret sat at the boundary.
  One pre-existing test pin moved on exactly this ambiguity
  (`rangeComments.test.ts`'s duplicate-prepended case, reworked to a non-boundary
  edit with the reason in place).

## Consequences

- **Tests.** Core: the growth rule pinned pure in `textRange.test.ts` (typed at end
  EN+AR, the combining-mark rescue case — where growth SAVES an anchor the old path
  detached, `café` and Arabic tashkeel — typed at start, typed inside, typed just past
  the edge, detached/deletion/replacement/stale refusals, and the
  no-previous-body identity); the seam pinned in `rangeComments.test.ts` (through
  `updateSection`, EN+AR, elsewhere-edit inert, ambiguity still detaches) and
  `documentDeliverables.test.ts` (screen note + shot row + do-not-translate all grow
  through the one funnel; pronunciation does not). Studio: `canvas.dom.test.ts`'s
  click pins inverted honestly — Cmd/Ctrl opens (both halves of the chord), plain
  click opens NOTHING (the new pin), Shift/Alt/other-button refused even chorded, the
  tooltip present. Core 1113 → 1128; studio 1792.
- **Real browsers.** New `e2e/marks.spec.ts` (the §G9 obligation): comment a typed
  word, plain-click its end edge (caret only, nothing opens), type at the edge and
  watch the `.pc-comment` decoration extend over the typed run — in English AND in an
  RTL Arabic paragraph, where the range's end is the VISUAL LEFT edge; non-boundary
  edits leave coverage alone; Cmd+click opens the Comments card. Green in Chromium,
  Firefox and WebKit. Two real-driver facts recorded in the spec itself: macOS
  End/Home scroll instead of moving the caret (the pointer places the caret at the
  edge), and macOS arrows are visual, so backward selection in RTL needs the opposite
  arrow.
- **No data change.** `DurableTextRange` keeps its five fields; the change is
  behavioural. No new writer-facing noun (`vocabulary.test.ts` untouched); `chrome.ts`
  and `textRange.ts` are not surfaces under the precedents net; no `FR-U###` row
  moves.
- **The tooltip is per-platform at draw time** (`onMac()`, the same
  `shortcutLabel.ts` answer every menu row uses) — one string, not a per-kind label,
  so no pack plumbing was added for it; naming the record's kind in the tooltip
  remains available later if the owner wants it.

## Addendum (2026-08-27) — the interior half: edits INSIDE a range no longer detach it

Owner register row 29's queued sub-issue — "when you modify it it becomes normal
again" — is now built. This ADR's own stated limit ("typing INSIDE a range still
detaches") is reversed on the owner's ruling, grounded in
[`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
§G22 and the corpus's G22 extension
([`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)):
**the Word / Google Docs standard is that a comment's range adjusts through an edit
made inside it — typing inside a commented run extends the highlight and keeps the
comment attached; only destroying the entire anchored text detaches it.**

**The rule as shipped.** New sibling function in `packages/core/src/textRange.ts`,
`growOrRemapDurableTextRangeInterior(anchor, previousText, nextText)`: the one edit
region between the two bodies is read as longest-common-prefix (`p`) plus
longest-common-suffix (`s`, capped so the windows never overlap). When the region sits
inside the attached anchor (`p >= start` and the region's old end `<= end`), the
anchor's `end` shifts by the edit's length delta and quote/prefix/suffix recapture
through the existing `captureDurableTextRange` — grapheme-verified, refusing the remap
rather than storing a split-grapheme range. "Genuinely destroyed" is spelled out as
the exact opposite: the edit region entirely CONTAINS the anchor (`p <= start` and the
region's old end `>= end`) — no character of the quoted run survives in the diff's
unchanged prefix or suffix — and the anchor falls to the ordinary exact-match path,
which detaches exactly as before. `reanchorDurableTextRangeAfterEdit` composes it as
the second attempt in its try-in-order chain — end growth, then interior remap, then
the plain re-match — each attempt re-verified through `reanchorDurableTextRange`
before it wins, so the standing property holds: **the fallback chain can only rescue,
never lose** — nothing that survived before detaches now. All five range families
(comments, passage links, screen notes, shot rows, do-not-translate) inherit the fix
through `updateSection`'s one funnel; no call site changed. Pronunciation first-mention
anchors stay excluded, per this ADR's own reasoning.

**Named limits, per §G22 — recorded, not smoothed over:**

- **A replacement spanning a boundary** (crossing `start` or `end` without fully
  containing the range) is not specially handled: the anchor falls through to the
  ordinary exact match, which almost always detaches. This mirrors this ADR's own
  START-edge precedent — no engine checked handles a boundary-crossing edit either.
- **Multi-edit diffs** (a Replace-All touching several disjoint spots in one call) are
  out of scope: the prefix/suffix technique can only represent one contiguous edit
  region — the same single-edit assumption the end-growth path already carries,
  extended honestly rather than silently exceeded.
- **A string diff still cannot see the caret**: an edit whose characters repeat the
  text around a boundary reads as the computed region, and a pure insertion landing
  exactly at `start` stays outside — the START boundary still does not grow.

**Tests.** Core: the interior rule pinned pure in `textRange.test.ts` (insert,
replace and delete inside, EN+AR; the destroyed case detaches, EN+AR; both
boundary-spanning directions fall through; composition with end growth; the
elsewhere-edit and start-insertion refusals; detached/stale/no-edit refusals) and at
the seam in `rangeComments.test.ts` (through `updateSection`, EN+AR, plus the
destroyed case). The pre-existing "typing INSIDE still detaches" pin is inverted with
its reason in place. Real browsers: `e2e/marks.spec.ts` extended — insert, replace
and delete inside a commented word in English, and replace/delete/strictly-interior
insert in an RTL Arabic paragraph, each asserting the `.pc-comment` decoration
survives and covers the edited run; green in Chromium, Firefox and WebKit. No data
change; `DurableTextRange` keeps its five fields.
