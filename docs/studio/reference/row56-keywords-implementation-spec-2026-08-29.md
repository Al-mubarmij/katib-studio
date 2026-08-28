> **BUILT 2026-08-29 (ADR 0079 addendum).** This spec grounded the build in the same
> commit: the stated count shipped exactly as §5.4's stronger-precedent reading
> (Excel's shown-of-total, `CoverageView`'s wording, beside the picker), §2's corpus
> correction landed in `keyword-and-tag-systems-in-writing-tools.md`, and the three
> §5 open decisions were resolved as the spec's own recommendations — recorded in the
> addendum as recommendations the owner can override, not settled facts.

# Register row 56 — keywords as highlight-and-dim — implementation spec draft

Grounding pass, read-only. Sources: `docs/studio/research/keyword-filtering-presentation.md`
(checked 2026-08-28), `docs/studio/research/keyword-and-tag-systems-in-writing-tools.md`
(checked 2026-08-27), `docs/studio/reference/owner-feedback-2026-08-27.md` §56, and the
shipped code (cited file:line throughout, verified against HEAD `f1382f4`).

## 0. What the owner actually ruled (§56, owner-feedback-2026-08-27.md:2228-2249)

> "can we make it semantic? ... or we make it to highlight the paragraphs they're in, and
> dim the other paragraphs, but it shouldn't be stacked over the script like that"

Decision recorded: **the feature lives, as a filter the writer can SEE — the sections
about X stay full, the rest dim, in place, never a panel stacked over the script.**
Semantic matching is explicitly refused for now (Charter: AI/judgment is far-later,
ADR 0004 half-semantic-is-a-fake-score) — **out of scope for this spec.** Grain is
"sections" in the decision line even though the owner's own words said "paragraphs" —
this is an open decision below (§5.1), not resolved here.

## 1. The research, extracted

**The honest gap, stated plainly by the research itself (keyword-filtering-
presentation.md:230-241):** no single real tool combines continuous prose + section
grain + tag-driven + dim-not-hide. A build here is a **reasoned combination of
precedents**, not a transcription of one tool. Two pieces transcribe cleanly:

- **Dim mechanism** — Miro's board search ("found objects highlighted... other content
  is dimmed") and iA Writer's Focus Mode ("highlights the sentence or paragraph you're
  working on and fading everything else") are the two real "recede, don't vanish"
  precedents (family C, lines 77-102). iA Writer is the closer one: same medium
  (continuous prose), same mechanism (opacity reduction), different TRIGGER (cursor
  position, not a keyword).
- **Active-filter indicator** — Excel's AutoFilter is "the clearest and most quantified
  precedent in the whole pass" (lines 164-170): two simultaneous signals, (a) an ambient
  persistent cue baked into the furniture (blue row numbers) and (b) a literal stated
  count, **"6 of 9 records found"** — both shown and total, so the gap is a stated fact,
  not something to infer. The research explicitly warns this is NOT universal: MindNode
  and XMind ship real, shipped filters with **no such indicator at all** — "a confirmed
  real gap in two real, shipped tools" (lines 180-186). So "some precedent has it, some
  doesn't" — this build should follow Excel's stronger precedent, not treat the weaker
  ones as license to skip it.
- **Ancestor/structure-context rule** (lines 216-221): two independent tools (Org-mode,
  WorkFlowy) agree a matching passage should not lose its surrounding structural
  context. At Katib's section grain this is close to free — a section either matches or
  it doesn't; there's no sub-section fold to worry about losing context inside.
- **Getting back** (lines 188-202): every family studied undoes the filter in ONE
  reversible step. Katib already has this — see §2.

## 2. Incidental finding — the dim mechanism is ALREADY SHIPPED, pre-dating both research passes

This changes the shape of the build substantially, so it leads the spec rather than
sitting in "incidental findings" at the bottom.

The "solo a lane" feature (`Section.threads`, `packages/core/src/document.ts:105-119`)
already renders **exactly** the dim-not-hide behaviour the owner asked for, at SECTION
grain, shipped since commit `58519ab`/`94157a8` (2026-08-12 — "make ProseMirror the only
canvas"), well before either research pass:

- `apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:312-313` — local `solo` state,
  `activeSolo`.
- `apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:396` — per-section
  `offLane: activeSolo !== null && !(section.threads ?? []).includes(activeSolo)`.
- `apps/studio/src/pages/editor/canvas/chrome.ts:599-615` — a ProseMirror
  `Decoration.node(offset, offset + node.nodeSize, { class: 'is-off-lane' }, ...)` drawn
  per section (plus `is-caret` when the caret is inside it).
- `apps/studio/src/pages/editor/canvas/canvas.css:327-337` — `.pc-section.is-off-lane {
  opacity: 0.2; transition: opacity var(--w-motion-drawer) ...}`, with
  `.is-off-lane.is-caret { opacity: 1; }` as the one exception (so typing inside an
  off-lane section never hides your own cursor — this is Katib's own version of the
  "keep the caret's structural context visible" rule research found in Org-mode/WorkFlowy).

**Non-matching sections are dimmed to 20% opacity in place, in the canvas, right now.**
Matching sections are already at full opacity — which, read against the Miro/iA Writer
precedent, IS the "highlight": "highlighted" in that research family means "left at full
strength while everything else recedes," not a separate paint. The
`keyword-and-tag-systems-in-writing-tools.md` entry (2026-08-27, line 34) describes this
same mechanism as a "full HIDE" ("selecting one SOLOS it — hides every section not
carrying that keyword") — that description is imprecise against the actual CSS
(`opacity: 0.2` is a dim, not `display: none`); flagged for the corpus, not corrected
here (read-only pass).

**What is genuinely missing**, against the owner's ruling and the research:

1. No active-filter indicator carrying a count. The masthead button already shows the
   active keyword's name in place of "Keywords" (`ManuscriptMasthead.tsx:128`,
   `{solo ?? 'Keywords'}`) and `aria-pressed={solo !== null}` (line 124) — this is the
   Trello family (the control stays visibly changed while a filter is live), not the
   Excel family (a stated "N of M"). The research names Excel's version as the clearest
   precedent and flags the weaker version as a confirmed gap elsewhere — Katib should not
   settle for the weaker one when the stronger one is cheap to add.
2. Single-select only. `LanesMenuDrop` (`ManuscriptMasthead.tsx:45-66`, rendered at
   117-169) is a `menuitemradio` group — one keyword solo'd, or "All." The owner's words
   ("highlight the paragraphs they're in") don't ask for multi-select explicitly; §5.2
   below flags this as an open decision rather than assuming either way.
3. The literal word "highlight" — is opacity-1-vs-0.2 contrast sufficient, or does the
   owner want an additional paint (background tint) on matching sections, the way a
   marks-ladder rung would? See §5.1.

## 3. The data model — no change needed for the dim/filter mechanism itself

- `Section.threads?: string[]` — `packages/core/src/document.ts:105-119`. Comment states
  plainly: "Section-level only, and never a scored or colour-coded tag — just a label
  (ADR 0004)." Any highlight styling added must stay a plain "this is a match" fact, not
  a strength/score gradient, to hold this line.
- `documentThreads(doc)` — `packages/core/src/document.ts:2356-2367` — sorted, de-duped
  union of every section's threads. Already drives the Lanes menu list.
- `sectionsWithThread(doc, thread)` — `packages/core/src/document.ts:2369-2378` — every
  section carrying one keyword, in document order (ADR 0079, IDE-001/002). **This is the
  function that gives you N** for an "N of M" indicator:
  `sectionsWithThread(doc, activeSolo).length` shown, `doc.sections.length` total. No new
  core function needed — this already exists and is unused for that purpose today (its
  doc comment says it exists for the Inspector's "click a keyword → jump to every
  section" index, a different consumer).
- Assignment UI (`ThreadsCard`, `apps/studio/src/pages/editor/InspectorTab.tsx:187-380`,
  wired at line 376-379) is untouched by this row — row 56 is about the FILTER
  half, not assignment.

## 4. The shipped decoration/highlight machinery to map onto

Two independent, already-shipped mechanisms exist in the canvas chrome plugin
(`apps/studio/src/pages/editor/canvas/chrome.ts`), and row 56's two verbs map onto them
separately — they are NOT the same code path today:

**Dim (section-grain, `Decoration.node`)** — see §2 above. This is the one to REUSE
as-is for "the rest dim." It already runs off `chrome.sections.get(id).offLane`
(`chrome.ts:597-600`); the filter's target keyword(s) just need to keep feeding this the
same way `solo` does today.

**Inline highlight (word/passage-grain, `Decoration.inline`)** — the Find/Replace
mechanism, `apps/studio/src/pages/editor/canvas/find.ts`. Its own header (`find.ts:1-23`)
says the point precisely: "every hit can be painted at once — all of them quietly, the
one you are standing on brightly." Wired at `chrome.ts:473-475`
(`decorations.push(...findHighlights(doc, chrome.find.matches, chrome.find.current))`),
styled in `apps/studio/src/pages/editor/canvas/marks.css:140-145` via
`FIND_HIT_CLASS = 'pc-find-hit'` / `FIND_CURRENT_CLASS = 'pc-find-current'`
(`find.ts:44-45`). This mechanism is governed by **the marks ladder**
(`marks.css`'s own header, "THE MARKS LADDER — one visual voice per anchored kind") and
guarded mechanically by
`apps/studio/src/pages/editor/canvas/marks.priority.test.ts` — any NEW inline-range
paint (a literal highlight colour on keyword-matching text, distinct from the
already-shipped comment/source-passage/screen-note/shot-passage/do-not-translate rungs)
would need a new rung declared there, with explicit priority rules against
`.pc-find-current` and the existing `LOWER_RUNGS` list
(`marks.priority.test.ts:33`), because two range decorations CAN land on the same words
(a keyword-tagged section can also contain a find hit) and rule collisions here have
already broken once for exactly that reason
(`docs/studio/reference/canvas-markup-conventions-2026-08-17.md`, cited in
`marks.priority.test.ts:9-13`).

**Open engineering question this spec does NOT resolve**: does row 56 need the inline
mechanism at all? If "highlight" = "left at full opacity, contrasted against the dimmed
rest" (the Miro/iA Writer reading, §2), only the NODE decoration is needed — no new marks
rung, no `marks.priority.test.ts` change. If "highlight" = an additional paint on the
matching text, the INLINE mechanism above is the one to extend, and it inherits the
marks-ladder obligation. See §5.1 — do not build the inline half until this is answered.

## 5. Open decisions a builder must NOT decide alone

### 5.1 — Does "highlight" mean anything beyond "not dimmed"?

The owner's words used two verbs ("highlight... and dim"), the register decision
collapsed to one contrast ("stay full... the rest dim"), and the research's two closest
precedents (Miro, iA Writer) both read "highlight" as "left at full strength while the
rest recedes" — no separate paint in either cited precedent. Building an extra paint
(a background tint or similar) is a REAL, separate design decision with its own
marks-ladder consequences (§4) and its own ADR-0004 "not a verdict" obligation the ladder
already states. **Do not add a second visual treatment beyond the opacity contrast
without checking with the owner** — the cheaper, precedent-backed reading is that the
opacity contrast IS the whole mechanism.

### 5.2 — Section grain vs. paragraph grain

The data model (`Section.threads`) is explicitly section-level (`document.ts:117`,
"Section-level only"), and the existing dim mechanism dims/lights whole sections
(`chrome.ts:608-614`, `Decoration.node` over the WHOLE section span). The owner's own
words said "paragraphs." A section here is `heading, paragraph+`
(`apps/studio/src/pages/editor/canvas/schema.ts:9`) — i.e., it can hold several
paragraphs, and today a keyword match lights the WHOLE section, not the one paragraph
that happens to justify it. Re-grain to paragraph-level would be a genuine data-model
change (new field, or inferred from body text — which reopens the semantic-matching
question the owner explicitly declined). **Recommendation, not a decision**: read
"paragraphs" as the owner's loose word for "the passages about X" and keep section grain,
since that is what the data model and the shipped mechanism both already are — but this
is the single highest-leverage question to confirm before writing code, because it is
expensive to reverse.

### 5.3 — Single-select "solo" vs. multi-select filter

Nothing in the owner's words or the register decision asks for multi-keyword filtering
(AND/OR across several keywords). The shipped `LanesMenuDrop` is a single-choice
`menuitemradio` group. Keep it single-select unless told otherwise — extending to
multi-select is a bigger, unasked-for change to both the UI (`ManuscriptMasthead.tsx`)
and the filter math (`offLane` becomes "matches none of the active set" instead of a
single equality check).

### 5.4 — Where the "N of M" indicator lives

Three real in-app precedents for the WORDING already exist and can be transcribed
directly rather than invented:
- `apps/studio/src/pages/editor/FindReplaceBar.tsx:79-80` —
  `` `${currentIndex + 1} of ${matchCount}` `` (position-in-list phrasing).
- `apps/studio/src/pages/editor/CraftTab.tsx:263` — `{done} of {BEAT_SHEET.length}
  ticked` (shown-of-total phrasing — closer to Excel's shape).
- `apps/studio/src/pages/editor/CoverageView.tsx:64` — `{coverage.linked} of
  {coverage.sections.length}` (same shape again).

The Excel precedent (§1) wants shown-of-total ("N of M"), so `CraftTab`/`CoverageView`'s
phrasing is the closer match, not `FindReplaceBar`'s position-in-list phrasing. What is
NOT decided here: does the count sit inside the existing `.ed-lanes-toggle` button
(next to `{solo ?? 'Keywords'}`, `ManuscriptMasthead.tsx:128`), or beside it as a second
piece of text? `ManuscriptMasthead.tsx` does not match the `precedents.test.ts` suffix
net (`/(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$/`, line 178) so no mechanical
guard forces a `Precedent:` citation here — but the working rule in CLAUDE.md ("one
surface, one named precedent") still applies normatively. **Recommendation**: add a
`Precedent:` line to `ManuscriptMasthead.tsx`'s own head comment citing
`research/keyword-filtering-presentation.md` when this ships, even though the mechanical
guard won't require it — the file is gaining a materially new UI idea (a stated count),
and every other precedent-grounded surface in this pass states its source in the file
that carries it.

## 6. Guard obligations — what a builder must run/check

- `apps/studio/src/app/vocabulary.test.ts` — `word: 'thread'` row (lines 113-134) already
  reserves "thread"/"threads" and routes the meaning to "Keywords." **No row exists for
  the bare word "keyword" itself** (`grep -n "word: 'keyword'"` — no match). Any new
  copy should say "Keywords" (the established label) rather than introduce "keyword
  filter" as a new phrase without checking it doesn't collide with the unrelated,
  internal "search keyword" sense already in
  `apps/studio/src/pages/help/helpContent.ts` (a generic term for the app's own
  command-palette search terms, not this feature — low risk, but worth a second look
  before shipping new copy).
- `apps/studio/src/app/precedents.test.ts` — only mechanically triggered if a NEW file
  matching the suffix net is created (e.g. a standalone filter panel/bar component). If
  the work stays inside `ManuscriptMasthead.tsx`, `ProseCanvas.tsx`, `chrome.ts`,
  `canvas.css` — none of which match the suffix net — the guard is silent, but see §5.4's
  recommendation to cite anyway.
- `apps/studio/src/pages/editor/canvas/marks.priority.test.ts` — ONLY relevant if §5.1
  resolves toward an inline highlight paint (a new marks-ladder rung). If the dim-only
  reading is confirmed, this file is untouched.
- `apps/studio/src/pages/editor/canvas/canvas.dom.test.ts` and `focus.test.ts` already
  assert `offLane` class behaviour (`canvas.dom.test.ts:289-290`) — extend these rather
  than writing a parallel test file if the filter's underlying boolean logic changes
  (e.g. for multi-select, §5.3).
- Per CLAUDE.md's standing rule: any recovered/changed capability updates the Feature
  Register (`pnpm run studio:feature-register`) and its owning roadmap/NOW/ADR record in
  the SAME commit. No `FR-U` row currently names row 56 specifically — the two adjacent
  rows are `FR-U173` ("Corpus memory panel beside the draft," `docs/studio/
  FEATURE-REGISTER.md:64/165` — a DIFFERENT, still-open cross-document gap, not this
  row) and `FR-U023`/`FR-U216` (label-only observations, `FEATURE-REGISTER.md:62,65`).
  Confirm whether row 56 needs its own new `FR-U` row or rides an existing one before
  landing the commit.

## Incidental findings

- **The research corpus's "full HIDE" description of the studio's own shipped mechanism
  is inaccurate** (§2) — worth a corpus correction on the next pass that touches
  `keyword-and-tag-systems-in-writing-tools.md`, since a future reader could over-build
  a hide→dim conversion that is already done.
- **`ProseCanvas.tsx:309-311`** carries a comment implying a SECOND canvas exists ("the
  standard page dims section COMPONENTS, this one dims section NODES") — i.e. some other,
  non-ProseMirror rendering path may still reference lane-solo dimming. Not chased down in
  this pass (out of scope — row 56 is about the shipped ProseMirror canvas); worth a
  one-line check before building, in case a second dim implementation needs the same
  filter-count treatment.
- **`sectionsWithThread`** (`document.ts:2369-2378`) already exists for a DIFFERENT
  consumer (the Inspector's keyword→jump index) but is exactly the function an "N of M"
  indicator needs for N — a case of "the number you need is already computed elsewhere,"
  worth remembering when wiring the masthead.
- The marks-ladder file's own stated law — "none of this is a verdict... colour is never
  the only carrier" (`marks.css` header) — is a direct, already-written constraint on
  §5.1's "does highlight need a colour" question, independent of the research pass: even
  if the owner wants an added paint, it cannot be the ONLY way the match is told apart
  (a11y/colour-blind concern already solved elsewhere in this file via
  fill/underline/ring treatment-first, colour-second).
