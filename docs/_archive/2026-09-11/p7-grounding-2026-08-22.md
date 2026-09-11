# Phase 7 — timeline, rundown & delivery marks: the grounded spec (2026-08-22)

**What this is.** The durable, on-disk grounding for Phase 7
(`phase-launchers-2026-08-21.md`'s Phase 7 / `roadmap.md`'s P7, Atlas Theme 4), one
batched pass per the CLAUDE.md rule, covering its three adopted items: **(A) a pre-shoot
rundown view** (LIVE-013 — section · front-time · linked assets · status, "a planning
table, never a live desk") · **(B) an exposure-plan readiness grid** (ANIM-003 — a
Timeline lane per voice/caption/asset, cell = ready / reusable-hold / not-yet-made, no
real media) · **(C) delivery/breath/emphasis/cue marks over the script** for the
teleprompter read (PERF-028 + STAGE-001, extending the marks system, no capture/
performance).

**Why it exists.** CLAUDE.md's grounding rule: find each feature's REAL implementation/
convention, cite it, and map it to a control the studio already ships, before any code is
written — go deep on the logic-bearing feature (C, which turns out to be genuinely
architecture-shaping) and quick-confirm the two simpler ones (A, B, which are column/lane
additions over data the studio already derives).

**Research base.** New corpus entry:
[`research/broadcast-rundowns-status-and-delivery-marks.md`](../research/broadcast-rundowns-status-and-delivery-marks.md)
(rundown columns beyond front-time, production-status vocabulary, script delivery-mark
conventions — sources named, checked 2026-08-22). Reused without change:
[`timing-runtime-and-position.md`](../research/timing-runtime-and-position.md) (front-time/
position, CONFIRMED), [`shot-lists-av-scripts-and-paper-edits.md`](../research/shot-lists-av-scripts-and-paper-edits.md)
(per-row vs per-scene attributes, CONFIRMED — and `ShotRow.delivery`'s pack vocabulary),
[`bottom-panels-across-studios.md`](../research/bottom-panels-across-studios.md) (where a
Timeline instrument belongs), [`pronunciation-guides.md`](../research/pronunciation-guides.md)
(the CAPS-for-stress convention, a related but distinct thing from feature C's delivery
marks — see feature C below), and the same-day
[`video-player-and-preview-patterns.md`](../research/video-player-and-preview-patterns.md)
(front-time read backwards; `ShotRow.delivery`'s camera-angle ids).

**Standing rules that bind every element below**

- **Pre-production only.** No capture, no performance, no recording, no live desk. A
  "status" or a "cue" in this phase is a planning fact the writer sets or the studio
  derives, never a live on-air state and never a recorded take.
- **No new number is invented; no fake score (ADR 0004).** Front-time reuses
  `frontTimes`/`sectionFrontTimeSeconds`/`formatFrontTime` exactly as ADR 0051 built
  them; a status is a small, named, pack-declared value the writer sets or a plainly
  derived fact, never a computed rank.
- **Feature availability is DATA per project type** (CLAUDE.md). Every new Timeline lane
  in this phase is a candidate `TimelineLane` value, declared per-Format in
  `Format.timelineLanes` (`packages/core/src/types.ts:95`,
  `packages/packs/src/formats.ts`) exactly like every lane that exists today — not
  switched on for every project.
- **One kind, one voice (the marks ladder, ADR 0028/0035).** A new anchored or span mark
  must clear the ladder's own rule before it draws: treatment first, colour second, and
  it must not reuse a rung another kind already owns. Feature C finds a real collision
  risk here — see below.
- **EN + Arabic bidi**, real, throughout (a rundown table, a status grid, and a mark over
  the words all render correctly in both directions; nothing here is Latin-only).

---

## Feature A — pre-shoot rundown view (LIVE-013)

**Atlas source (fuller than the phase item):** "A dynamic running order with durations,
dependencies, assets, roles, alternates, status, and a last-safe-change point"
(`STUDIO-IDEA-ATLAS.md:505`). The phase item deliberately narrows this: **"dynamic"** and
a live **"last-safe-change point"** are live-desk concepts this pre-production studio
does not have use for (the phase item's own words, "never a live desk," already draw this
line) — this spec treats the narrowing as correct and grounds only the narrowed set:
section, front-time, linked assets, status.

| Column | Real source | Shipped control it reuses | New surface? |
|---|---|---|---|
| **Section** (the row's identity) | Universal rundown "Slug" column [ENPS 5 Training Guide](https://nccnewslinks.syr.edu/wp-content/uploads/2012/07/ENPS-5-Essentials.pdf) | `doc.sections` in document order — the same spine `TimelineLanes.tsx`'s `sections` lane already walks | No |
| **Front-time** | Broadcast rundown Front Time column, CONFIRMED in `timing-runtime-and-position.md` | `sectionFrontTimeSeconds(doc, section, wpm, format)` (`packages/core/src/document.ts:2222`), `formatFrontTime()` (`packages/core/src/packaging.ts:479`) — the exact `~04:10` figure already shown on marked Shorts (ADR 0051) | No — same derivation, a new site |
| **Linked assets** | MOS protocol item-to-media reference, CONFIRMED this pass (`broadcast-rundowns-status-and-delivery-marks.md` §1) | `MaterialPassageLink` (`packages/core/src/document.ts:255-260`, ADR 0020) filtered to the section's own range — the same data `Shelf.tsx`'s `sourceLinks` prop already threads for Findings' jumpable list | No — a filtered read of an existing array |
| **Status** | Real rundown "Status" is a live on-air-readiness flag (ENPS/iNEWS) — CONFIRMED this pass to be a live-desk concept with **no pre-production analogue** | — | **Open fork, see below** |

**The Status fork (present, not decided).** Three honest options, none invented from
taste:
1. **A completeness readout**, entirely derived, no new field: e.g. "3 shot rows marked ·
   1 screen note · Delivery: 2 set, 1 unset" — reusing `documentDeliverables.ts`'s
   existing per-section shot/screen-note/delivery reads, the same honest "basis" posture
   ADR 0004 already requires elsewhere. Cheapest; needs no data model change.
2. **A writer-set small status** (e.g. "Not started / Drafted / Ready to shoot"), a new
   pack-declared value on the Section or the document, the same shape as `ShotRow.delivery`
   (a pack id, absent when unset) — closer to what a rundown's Status column visually
   reads as, but it is a NEW field the writer must remember to set, which the completeness
   readout avoids.
3. **No Status column at all** in v1 — ship Section/Front-time/Linked-assets (all fully
   derived, zero new data) and let Status wait for a real owner decision, since it is the
   one column with no clean pre-production precedent.

**Where it lives (ADR 0013).** The Shelf's tab budget is TWO (`Shelf.tsx:23`, "the tab
budget is TWO... a new reading of the piece arrives as a row or a category inside an
existing tab, never as a third tab") and `bottom-panels-across-studios.md` names the
Rundown as the Timeline's own "most concrete Atlas-native shelf candidate." **Recommendation:**
a new `TimelineLane` value (e.g. `'rundown'`), declared in `Format.timelineLanes` for the
long-video Format only (not every Format — the per-type-data rule), rendered inside the
existing Rhythm tab beside `sections`/`threads`/etc. — not a new tab, not a new container.

**Form fork (present, not decided).** The existing lanes are a horizontal carousel of
CARDS whose width IS their duration (`TimelineLanes.tsx:28-56`, "a card's width is its
duration"). A rundown is conventionally a TABLE (rows and columns), and the studio's own
closest precedent for a dense multi-column list is the shot list's own AV-script-shaped
table (ADR 0058, `# · Passage · Delivery · Visual · …`). Two real, precedented shapes:
**(a) a card lane** — reuse `Lane`/`laneWidth` as-is, each card showing front-time +
asset-count + status as small text/badges under the section title, consistent with every
sibling lane's look; **(b) a table sub-view** inside the lane region, matching the shot
list's own transcribed AV-script form. Both are attested; (a) costs less and stays visually
consistent with the other six lanes, (b) is truer to a real rundown's own reading shape.
Flagged for the build brief.

**File footprint (if built to this spec):** `packages/core/src/types.ts` (`TimelineLane`
union), `packages/packs/src/formats.ts` (`timelineLanes` for the video Format),
`apps/studio/src/pages/editor/TimelineLanes.tsx` (`LANE_LABELS`, a new lane branch),
`Shelf.tsx` (prop threading only, no new tab), possibly `documentDeliverables.ts` (only if
Status fork option 2 is chosen).

---

## Feature B — exposure-plan readiness grid (ANIM-003)

**Atlas source:** "A format-specific Timeline projection uses rows for parts/voices/
sounds/captions/assets and cells for existing representation, reusable hold, or named
not-yet-made placeholder. Not a universal X-sheet." (`STUDIO-IDEA-ATLAS.md:1176`) — the
Atlas's own text already says this is per-Format, matching the phase item and the
feature-availability-is-data rule directly.

| Element | Real source | Shipped control it reuses | New surface? |
|---|---|---|---|
| **A lane per voice/caption/asset** | Production-tracking "one row per shot/asset" convention, CONFIRMED (`broadcast-rundowns-status-and-delivery-marks.md` §2) | A NEW `TimelineLane` value, same declaration seam as feature A | New lane, same mechanism as every lane |
| **3-state cell (ready / reusable-hold / not-yet-made)** | Real production-status vocabularies are small, named and per-studio, CONFIRMED; no single industry wording exists (three real tools, three wordings) | A small pack-declared vocabulary, the same shape as `ShotRow.footageType`/`delivery` (`documentDeliverables.ts:79-104`) — never hardcoded strings (ADR 0002) | New pack data, small |
| **"Existing representation"** cell state | — | **Derivable, zero new field**: a row has "existing representation" when a `ScreenNote`/`ShotRow`/caption already anchors to it — the same anchored-record presence checks `Shelf.tsx`'s Findings panel already runs | No |
| **"Reusable-hold"** cell state | Flagged this pass as the ONE state with no real production-status analogue — every surveyed "on hold" status means paused WORK, not an existing reusable asset; the closer real concept is a stock/library-asset bin, a different UI idea (`broadcast-rundowns-status-and-delivery-marks.md` §2) | **Derivable, zero new field, if read this way**: an item in `doc.materials` (`document.ts:2043` `addMaterial` and siblings) not yet linked to this row via `MaterialPassageLink` — "the studio already has this asset, it just isn't placed here yet" | Open fork, see below |
| **"Not-yet-made"** | — | The negative case: no `doc.materials` entry and no anchored record for the row | No |

**The reusable-hold fork (present, not decided).** Two honest readings, not a taste
choice: **(a) "an asset the studio's own Materials library already holds, not yet linked
here"** — fully derivable from `doc.materials` + `MaterialPassageLink`, costs nothing new,
but is a narrower meaning than the Atlas's own word suggests (it only catches assets
already IMPORTED, not "this could reasonably be reused from elsewhere in the shoot plan"
in general); **(b) a writer-SET cell state** (a plain three-way pack choice per row,
independent of any real linked Material) — costs a new small data model
(`ExposureCell = { rowId, kind, status: 'ready' | 'reusable-hold' | 'not-yet-made' }`,
matching `ShotRow`'s own shape) but matches the Atlas wording exactly and lets a writer
mark "I can reuse the B-roll from section 2" even before any Material is formally
imported. **Recommendation for the build brief to weigh, not decided here:** (a) for the
"existing representation" and "not-yet-made" states (cheap, honest, zero invention) and
(b) only for "reusable-hold" specifically, since that is the one state (a) cannot express.

**Where it lives (ADR 0013).** Same placement as Feature A — a second new `TimelineLane`
value inside the Rhythm tab, per-Format declared. The Atlas's own phrase "format-specific
Timeline projection" already names this seam.

**File footprint (if built to this spec):** `packages/core/src/types.ts` (`TimelineLane`
union, and — only under fork (b) — a new exported cell-state type),
`packages/packs/src/formats.ts` (`timelineLanes`), a new small pack vocabulary file or an
addition to `deliverableSpecs.ts` (mirroring `delivery.*` ids), `TimelineLanes.tsx` (a new
lane branch, a small grid render), `documentDeliverables.ts` (only under fork (b)).

---

## Feature C — delivery/breath/emphasis/cue marks over the script (PERF-028 + STAGE-001)

**This is the logic-bearing feature; grounded in depth per the CLAUDE.md rule.**

**Atlas source, read in full (it is far bigger than the phase item):** PERF-028
"Recitation Score and Breath/Pause Layer" — EXTEND of PERF-001-006/020-023 + STAGE-001-004
+ AUDIO-001-004 + TRUST-007/008: *"Place optional pause, breath opportunity, continuation,
emphasis, tempo range, pitch contour, overlap, call-and-response, pronunciation choice,
and silence over exact text. Each mark states whether it is source-attested, authorial,
performer-proposed, facilitator-proposed, or tool-suggested; a synthetic or recorded
recitation remains a separate witness."* (`STUDIO-IDEA-ATLAS.md:484`). STAGE-001
"Prompt-Copy Witness" — a version-pinned operational plate: *"stable text addresses
beside blocking, cues, handovers, line observations, and effectivity"*
(`STUDIO-IDEA-ATLAS.md:1160`).

**The scope cut, stated plainly (it is large and it is correct).** PERF-028 in full is a
LIVE-PERFORMANCE / recitation-practice idea (call-and-response, overlap, performer-
proposed marks, a "synthetic or recorded recitation" witness) — none of that is
pre-production, and the phase item's own trimmed wording ("no capture/performance")
already excludes it. STAGE-001 in full is about a live rehearsal/blocking record with
"handovers" and "effectivity," also performance-adjacent. What the phase item actually
asks for is the narrow, honest overlap of both: **marks a writer places on their own
script, before the shoot, to guide how it should be READ** — pause, breath, emphasis, and
a plain cue note. This spec grounds only that narrow slice and names everything cut.

### C1. What the trade's own marking convention actually is

CONFIRMED, three independent source families (NPR Training, DINFOS/schooljournalism.org,
and teleprompter-industry practitioner guides — full citations in
`broadcast-rundowns-status-and-delivery-marks.md` §3):

- **Pause**: a single **`/`** = short pause/beat; a double **`//`** = longer pause, ahead
  of a new thought or section. The trade's own name for this practice is
  **"woodshedding."**
- **Emphasis/stress**: **underline** the word(s) to stress. The single most consistent
  convention found.
- **Pace/pitch** (lower confidence, 2 sources not 3+): an arrow or a bracketed direction
  like `[SLOW]`.
- **A genuine negative result**: **no source treats "breath" as visually distinct from
  "pause."** Every source that mentions breath describes the SAME pause mark, read at
  delivery time as a breathing opportunity. The phase item's four-way naming
  ("delivery/breath/emphasis/cue") most likely names **two real marks (pause, which
  doubles as breath, and emphasis)**, not four. "Cue" has no independent trade convention
  found at all — the closest real concept is STAGE-001's "cue" (a directorial/technical
  prompt, e.g. "cue graphic," "cue VT"), which is a NOTE attached to a moment, not a
  delivery-style mark — see C3.

### C2. The mechanism-level finding that reshapes the build: span, not anchored record

Every real source describes **a typed character or a text decoration applied directly
to the writer's own words**, with no identity, no lifecycle, and no detach state — a
person marks up their own copy. That is a structurally different shape from this
studio's five **anchored-record** families (comments, source links, screen notes, shot
rows, do-not-translate), each of which is `RangeAnchor`-based, re-anchors by quote-and-
context, has a capture/add/set-field/remove/reanchor/remove-for-section function set
(e.g. `makeScreenNote`/`addScreenNote`/`setScreenNoteField`/`removeScreenNote`/
`reanchorScreenNotes`/`removeScreenNotesForSection`, `documentDeliverables.ts:828-931`),
a Cut slice/restore path (`restoreDeliverablesForSection`, `documentDeliverables.ts:969`,
called from `document.ts:1275`), and a `.ktb` identity claim
(`claimScreenNoteIdentity`/`claimShotRowIdentity`/`claimDoNotTranslateIdentity`,
`ktb.ts:1061-1116`). Building pause/breath/emphasis as a SIXTH anchored-record family
would be LEX-037-weight (ADR 0072 called do-not-translate "the heaviest" of Phase 3's ten
items for exactly this lifecycle reason) for a mark that the real world treats as
disposably as a typo fix.

**It is a much closer match to `TextMark`** (ADR 0035 + its strikethrough addendum,
`packages/core/src/textMarks.ts:20-38`): UTF-16 offsets into `Section.body`, no identity,
no detach state, remapped by common-prefix/common-suffix on any body write without marks
(§5 of ADR 0035), dropped in silence if the text under them is deleted. A pause or
emphasis mark has exactly the "it IS the writer's words, not a record about them"
property ADR 0035 uses to justify the span model over the anchored one (ADR 0035's own
words: "a comment... outlives the words... A formatting mark... has no identity worth
keeping"). **Recommendation: build feature C as an EXTENSION of the `TextMark` family (or
a small sibling span array with the identical remap rule), not as a sixth anchored
record.** This is the single highest-value finding of this grounding pass — it changes
the feature's cost class.

### C3. Three sub-elements, each needs its own placement decision

| Mark | Shape | Fits `TextMark` as | Collision risk |
|---|---|---|---|
| **Emphasis** (real convention: underline) | A RANGE over one or more words | A new `TextMarkKind` value | **High — must be flagged.** The writer's own formatting `underline` (ADR 0035 §4) is ALREADY a distinct, carefully-defended voice ("thicker solid underline... tight to the baseline," specifically built to not be confused with the two anchor-mark underlines). A delivery-emphasis mark reusing plain underline would collide with an underline the studio has already spent two ADRs (0028, 0035 §4) keeping apart from three other things. **It needs its OWN rung/voice** (e.g. a dotted-above or a distinct colour-only cue), not literal underline, even though underline is what the real world uses on paper — paper has no competing underline meaning; this canvas does. |
| **Pause / breath** (real convention: `/` and `//`) | A POINT — inserted BETWEEN two words, not over a range | **Does not fit `TextMark`'s `{start, end}` shape as-is** — every existing mark and every anchored record covers a span of text; a pause covers a GAP. Closest fit: a zero-width span (`start === end`) at the insertion point, OR a small parallel array (`{ position: number, kind: 'pause' | 'pause-long' }`) — genuinely new shape, smallest of the three elements, but not a reuse of anything shipped. | Low — a caret-position marker has no existing rung to collide with. |
| **Cue** (STAGE-001's sense: "cue VT," "cue graphic" — a note, not a delivery style) | Closer to a **short text note anchored to a moment**, i.e. closer to a comment than to a formatting mark | **Does not need a new mark kind at all** — this is what a `RangeComment` (ADR 0019, rung 1) already is: a note attached to a point/passage, with its own text, visible in Findings, click-through. Re-labelling "cue" as a comment usage pattern (a convention for HOW writers use the existing comment feature, e.g. a "Cue:" prefix) needs zero new code. | None — reuses rung 1 as-is. |

**Net recommendation (present, not decided — this is a real design fork the owner
should see):** feature C is not one mark, it is up to **two small `TextMark` additions**
(pause/breath as a new point-shaped kind, emphasis as a new range-shaped kind with its
own non-underline voice) **plus a documented convention for using the EXISTING comment
feature for cues** — not a new anchored-record family, not a fourth distinct kind for
"breath," and not literal underline for delivery-emphasis.

### C4. Where marks show

ADR 0035 §6's own render/drop table is the precedent: rendered on the editable canvas and
the teleprompter lens (`TeleprompterLens.tsx`, "prompter emphasis is real practice" —
ADR 0035's own words already anticipate exactly this use), dropped in silence everywhere
plain text is required (`.txt`, `.md`, captions, every CSV) — pause/emphasis marks belong
on that same table, in the same two rows (canvas + teleprompter), for the same stated
reason ADR 0035 already gives.

### C5. Vocabulary and pattern guards

A new `TextMarkKind` (or two) must clear `apps/studio/src/app/vocabulary.test.ts` (ADR
0039 — one word, one meaning) and the new rung(s) must clear the marks-ladder collision
lattice already encoded in `apps/studio/src/pages/editor/canvas/marks.css`'s own ordering
comments. "Cue" as a comment-usage convention needs no new entry in either guard, since it
adds no new kind.

**File footprint (if built to this spec):** `packages/core/src/textMarks.ts`
(`TextMarkKind` union, `TEXT_MARK_KINDS`, `swatchesFor`, `markSemanticTag` — mirroring
exactly how the strikethrough addendum extended these), `apps/studio/src/pages/editor/
canvas/marks.css` (one or two new rungs, collision lattice updated), a small UI addition
(contextual bar / Edit menu, per ADR 0035 §7's own "join the existing bar, don't invent a
second floating thing" rule), `TeleprompterLens.tsx` (render the new marks), `.ktb`
schema (a new optional field on `Section.marks`, same residue-free pattern), `apps/studio/
src/app/vocabulary.test.ts` and `patterns.test.ts` (new rows). **No** `documentDeliverables.ts`
change, **no** `ktb.ts` identity-claim addition, **no** Cut slice/restore change — all
consequences of the span-not-anchored-record recommendation in C2.

---

## Elements with no real precedent found

**None outright refused.** Every element resolved to a real, cited convention or a
clearly-named structural analogue. The one genuinely open item is Feature A/B's
**Status**/**reusable-hold** semantics (§ Feature A, § Feature B) — not because no
precedent exists, but because the REAL precedents (live on-air status; paused-work
status) do not mean what this studio's pre-production items would need them to mean.
Both are presented as forks rather than decided or invented.

## What fights the studio's pre-production identity (none, if built as specified)

Every element above is a planning artifact over data the writer already entered or the
studio already derives: a table of estimates (A), a small honest status a writer sets or
the studio reads from existing links (B), and marks the writer places on their OWN words
before the shoot (C) — never a live desk, never a captured performance, never a synthetic
recitation. The Atlas's own fuller PERF-028/STAGE-001/LIVE-013 text names several
performance-adjacent ideas (live desk status, recorded-recitation witnessing,
performer-proposed marks, rehearsal handovers) that this spec explicitly excludes as
out of scope for a pre-production studio, per CLAUDE.md's boundary — named above in each
feature's own "scope cut" rather than silently dropped.

---

## Combined file footprint for Phase 7 (all three features, as specified)

- `packages/core/src/types.ts` — `TimelineLane` union gains 1–2 values (rundown,
  exposure grid); `TextMarkKind` (in `textMarks.ts`, not `types.ts`) gains 1–2 values.
- `packages/core/src/textMarks.ts` — new `TextMarkKind`(s), `TEXT_MARK_KINDS` order,
  `swatchesFor`, `markSemanticTag`.
- `packages/core/src/document.ts` / `documentDeliverables.ts` — only if Feature A's
  Status fork (2) or Feature B's reusable-hold fork (b) is chosen; otherwise untouched.
- `packages/packs/src/formats.ts` — `timelineLanes` gains the new lane(s) for the
  video Format only (feature-availability-is-data).
- `packages/packs/src/deliverableSpecs.ts` (or a new small pack file) — a status
  vocabulary for Feature B, mirroring `delivery.*`.
- `apps/studio/src/pages/editor/TimelineLanes.tsx` — `LANE_LABELS`, new lane branches.
- `apps/studio/src/pages/editor/Shelf.tsx` — prop threading only (no new tab).
- `apps/studio/src/pages/editor/canvas/marks.css` — 1–2 new rungs, collision lattice
  updated, must not reuse the writer's-formatting underline voice.
- `apps/studio/src/pages/editor/TeleprompterLens.tsx` — render the new marks.
- `apps/studio/src/app/vocabulary.test.ts`, `patterns.test.ts`, `precedents.test.ts` —
  new rows/citations for every new surface.
- `.ktb` schema (`packages/core/src/ktb.ts`) — one new optional, residue-free field on
  `Section.marks`'s validated shape; no new top-level anchored-record array.

No change is required to `document.ts`'s Cut slice/restore path, the `.ktb`
identity-claim functions, or any anchored-record lifecycle function — the single largest
cost saving this pass found, and the reason Feature C is grounded as a span extension
rather than a sixth anchored-record family.
