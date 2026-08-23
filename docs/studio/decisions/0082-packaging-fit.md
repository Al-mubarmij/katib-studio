# ADR 0082 — Packaging fit: safe-area guide, Arabic rendering check, story spine

- Status: accepted
- Date: 2026-08-23
- Phase: Phase 6 (packaging fit), adopted `reference/phase-launchers-2026-08-21.md`
  §"Phase 6 — Packaging fit".
- Grounding: `reference/p6-grounding-2026-08-22.md`. New corpus entries:
  `research/packaging-safe-area-and-crop-zones.md` (PRESS-004),
  `research/story-spine-and-message-maps.md` (PUB-017). Extended:
  `research/rtl-and-localization.md`'s "Extended 2026-08-22" section (ROOM-007).
- Relates: ADR 0024 (Packaging, the drawing law all three items extend), ADR 0004 (no
  score/verdict), ADR 0002 (packs are data), ADR 0026 (the Brief, `promiseFieldId`'s
  seam this ADR reuses), COMIC-010 (the bidi-hazard mechanism reused verbatim).

## Context

The P6 grounding found three items, all EXTENDING the shipped Packaging surface rather
than a new one: a thumbnail/title safe-area guide (PRESS-004), an Arabic title/caption
rendering check on the frame (ROOM-007), and a story-spine trace across packaging
(PUB-017). All three resolved to a real, cited precedent — PRESS-004 at MIXED
confidence (one official Google Ads artifact, the rest creator-tooling consensus, the
identical evidentiary tier ADR 0024's own `visibleEstimate` already uses), ROOM-007 and
PUB-017 at CONFIRMED confidence, each reusing a shipped studio mechanism almost
unchanged.

**The re-read that mattered.** `PackagingView.tsx` was reshaped by P5 (ADR 0080), which
added the sponsor-disclosure fields between the description's action buttons and the
chapters section. Every file:line below is checked against the file as P5 left it, not
the grounding's own (necessarily pre-P5) line numbers.

## Decision

### 1. Thumbnail/title safe-area guide (PRESS-004)

**New DATA, no new component family.** `PackagingSafeZone` (`packages/packs/src/
packagingProfiles.ts:87-100`) — `id`, `label`, `kind: 'cover' | 'crop'`, a physical
`box { top; left; width; height }` in percent, and `estimateSource` (never
`limitSource`: none of these numbers is destination-published). `PackagingSurface`
(`packagingProfiles.ts:102-114`) gains an optional `safeAreas?: readonly
PackagingSafeZone[]`.

**Scope decision (Fork C, resolved narrower than the grounding's open question).** The
grounding asked whether the Shorts safe-zone overlay belongs on `ShortFrame`
(Deliverables, ADR 0025) as well as Packaging. This build stays entirely inside
Packaging's own surfaces, for two reasons: the phase is framed as extending the shipped
PACKAGING surface specifically, and the research itself (`packaging-safe-area-and-crop-
zones.md`, "Found along the way") separates the destination-chrome question (this
entry) from the caption-overlay question (a different, already-grounded feature on a
different frame). Two zones ship, both cited at the SAME evidentiary tier ADR 0024
already established:

- **`thumbnail` surface** (`packagingProfiles.ts:241-266`) — `duration-badge` (bottom-
  right ~15%×15%, thumbnail-tool convention) and `progress-bar` (bottom 5% strip, the
  partial-watch progress bar). Both `kind: 'cover'`.
- **`mobile` surface** (`packagingProfiles.ts:209-236`) — `mobile-crop-left`/`-right`,
  each 27.5% of width, `kind: 'crop'`. The 27.5% is WORKED OUT from the two stated
  ratios research found real (16:9 source, ~4:5 mobile-feed crop target) —
  `1 − (4/5)÷(16/9), split each side` — rather than a third practitioner number, so the
  arithmetic is shown, not hidden behind a round guess. `mobile` carries the crop zones
  (not `home`) because its own blurb already states "a phone feed... the narrowest
  screen" — the exact condition the research names (mobile home/explore/subscriptions
  feed crops; desktop keeps the full frame) — while `home`'s blurb is device-neutral.

**Drawing.** `ThumbnailFrame` (`apps/studio/src/pages/editor/packaging/
PackagingPreview.tsx:98-131`) takes a `safeAreas` prop and renders each zone as a
decorative, `aria-hidden` overlay (`SafeZoneOverlay`, line 70) positioned with PHYSICAL
`top`/`left`/`width`/`height` — never logical start/end — because a destination's own
UI chrome sits at a fixed screen position regardless of the writer's interface
language, unlike the writer's own text (which the frame already renders through
`<Bidi>`). A COVER zone draws a dashed box (`--w-status-warn` / `--w-status-warn-tint`,
both already-shipped tokens); a CROP zone draws a dim (`--w-surface-scrim`, the same
token a modal backdrop already uses) — no new colour invented. The honest sourcing text
renders as a plain list beside the frame (`SafeZoneNotes`, line 84,
`.pk-safezone-notes`), never only a label on the drawing — the same "obvious
placeholder, explained in words" split `ChromePlaceholders`/`NeighbourTile` already use
in this file. All five `ThumbnailFrame` call sites in `PackagingPreview` pass
`surface.safeAreas ?? []`, so a surface with no cited zone (search, suggested, home)
draws none — data-driven, not per-surface-id branching in the component.

**A CSS-nesting fix the wrapper required.** Wrapping the plate in `.pk-thumb-wrap` (for
the notes list to stack under it) moved the flex item the SEARCH surface's own
`inline-size: 45%; max-inline-size: 20rem;` rule targeted — that rule now targets `.pk-
thumb-wrap` (`packaging.css`), with `.pk-thumb--wide` staying `100%` of it, and `.pk-
thumb-wrap` itself carries `flex: none` to keep the sizing role `.pk-thumb` used to play
as the direct flex child of a row-direction frame. Verified: `pnpm --filter @katib/studio
build` and the full test suite are unaffected.

### 2. Arabic rendering check on the frame (ROOM-007)

**No new detection logic — a missing CALLER.** `findBidiHazards` (COMIC-010,
`packages/core/src/checks.ts:291`) already implements both hazard classes (a hidden
bidi control character; an un-isolated Latin/digit run inside an Arabic-dominant
paragraph) as a pure function of `(sectionId, sectionTitle, text)`. `runChecks` only
ever called it over `doc.sections`; Packaging's own text was invisible to it. The new
`findPackagingBidiHazards(packaging: Packaging)` (`checks.ts:356-368`) calls it over
the description, the tags, and every title/thumbnail-text candidate, each under its own
pseudo-section id/label (`packaging:description`, `packaging:title:{id}`, etc.) purely
so a finding still names WHERE it is.

**No gate on "is this project Arabic."** Per CLAUDE.md's "feature availability is data,
gated on the real condition" rule, and matching COMIC-010's own precedent exactly:
`findBidiHazards` already gates itself, per paragraph, on whether THAT text is
Arabic-dominant (`arabicScriptShare` vs. `PREDOMINANTLY_ARABIC_SHARE`). No second gate
was added.

**Presentation (Fork B, resolved: a list beside the findings, not inline per field).**
A new section on `PackagingView.tsx` (`apps/studio/src/pages/editor/packaging/
PackagingView.tsx:548-574`, "Arabic rendering check"), reusing the exact shipped
`.pk-findings`/`.pk-finding`/`.pk-finding__mark` classes the chapter-rules findings
list already uses (`PackagingView.tsx:487-498`) — the same word-carries-state
convention (ADR 0004), generalised from "Met"/"Not yet" to **"None found"/"Found"**,
since a hazard list has no destination-rule polarity to reuse the exact words for.
Chosen over inline-per-field because it matches ADR 0024's own "Consequences"
precedent: the one real per-line bidi bug that shipping this page found (the
description fold needing `unicode-bidi: plaintext` per line) was found and fixed as a
FRAME-level concern, not a field-level one.

### 3. Story-spine trace (PUB-017)

**A new READER, no new stored record.** `storySpineTrace(doc, packaging, deliverables,
angle)` (`packages/core/src/packaging.ts:838-878`, its `StorySpineRow` shape at
`packaging.ts:814-819`) generalises the shipped
`videoPromise()`/`PromiseStrip` three-item juxtaposition (ADR 0024) to N items, with the
identical rule: **no comparison logic whatsoever**. It always produces three
document-level rows — `angle` (empty state included, matching ADR 0026's "never gate on
an empty field" rule), the chosen Packaging title, and the description's own first
line — then walks `doc.sections` for every section the writer marked `reel: true`,
adding four rows per marked Short (`shortPlanFor`'s own `title`/`hook`/`coverLine`/
`caption`), and one row per quote-card `ScreenNote` (`screenNotesOfKind(deliverables,
'quote-card')`, reading `quoteText`).

**Per-type gating falls out of reading real records, with no new gating code.** A
project whose Format declares no Shorts/quote-card capability simply never has a
`reel`-marked section or a quote-card `ScreenNote` in the first place (that gate
already lives where those records are created), so `storySpineTrace` produces zero rows
for either kind without checking `deliverableSetIds` itself — reading the real
condition, per CLAUDE.md's rule, rather than re-deriving it. A marked Short with
nothing written yet still gets its four rows, empty-state included, the SAME "never
hide a slot that exists" rule the three document-level rows follow — the difference is
only whether the SLOT exists at all (a document always has one angle/title/description;
it has a Short-field slot only for a section the writer actually marked).

**The Brief field pointer is pack DATA, following `promiseFieldId`'s own precedent.**
`BriefProfile.storySpineFieldId?: string` (`packages/packs/src/briefProfiles.ts`),
resolved at the `EditorPage.tsx` call site exactly like `videoPromise`'s `idea`
parameter already is, set to `'angle'` on `LONG_VIDEO_BRIEF_PROFILE`. Core knows no
pack's field ids.

**Placement (Fork A, resolved: extends the Packaging page, neither of the two
presented options).** The grounding presented "a strip like `PromiseStrip`" versus "a
page like Packaging/Brief" and left the choice open. Neither was taken: the phase's own
framing — all three items extend the shipped PACKAGING surface, not a new one — settles
it in favour of a third option the fork didn't name: a plain section on the EXISTING
Packaging page (`PackagingView.tsx:577-599`, "Story spine"), a `<dl>` of label/text
rows (`.pk-spine`), reusing `.pk-field`'s own section shape every other Packaging block
already uses. This avoids both the promise strip's crowding risk (a 5+ row trace does
not fit a chrome-level strip) and a new tree-reached surface ADR 0013 would require
deciding the placement of.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** "Safe area," "story spine" and
  "Arabic rendering check" are plain descriptive labels; grepped against the repository,
  neither collides with an existing reserved word or a second meaning anywhere in the
  studio.
- **Patterns (`patterns.test.ts`): unaffected.** Every new control is either decorative
  (`aria-hidden` overlay zones) or plain static markup (`<ul>`, `<dl>`/`<dt>`/`<dd>`) —
  no hand-rolled tab, radio or splitter.
- **Precedents (`precedents.test.ts`): `PackagingView.tsx` moves EXCEPTIONS → CENSUS.**
  Touching the file (both new sections live there) triggers the "an exception is still
  an exception" rule: it now carries a `Precedent:` head-comment line
  (`PackagingView.tsx:63-70`) citing `reference/p6-grounding-2026-08-22.md` and the three
  corpus entries named above; all four citations verified to exist on disk.
- **Standing prose (`standingProse.test.ts`): five pre-existing rows re-pointed to
  `PackagingView.tsx`'s new line numbers** (381, 390, 438, 613, 712) — the text at each
  is unchanged, only shifted by the ~90 new lines above it. The two new sections' own
  intro paragraphs use `w-meta`, not `w-note`, so they need no row; the bidi findings'
  `is-met`/non-`is-met` list items are each inside a ternary branch (`bidiHazards.length
  === 0 ? … : …`), which the guard already treats as conditional.
- **`studio:a11y`: green**, no rule disabled, no exception added.

## PUBLISH_BUILDER_REVISION

**Unchanged (`2026-08-23b`).** Nothing in this phase touches `publish.ts`'s
serializers. The safe-area zones are drawn-only preview markup; the Arabic check and
the story spine are both read-only over already-exported fields (`packaging.title`/
`.description`/`.tags`, `ShortPlan`, `ScreenNote.quoteText`) — no exporter's own bytes
change, and no new field is written into a stored document that an exporter would read.

## Feature Register

**No `FR-U###` row moves.** `PRESS-004`, `ROOM-007` and `PUB-017` are
`STUDIO-IDEA-ATLAS.md` ids, not `FEATURE-REGISTER.md` ids — grepping the register for
all three found no existing row (matching the grounding's own note that they were not
found there). The Feature Register tracks RECOVERED capabilities (a disposition for
something that existed before and might return); these three are NEW ideas the owner
adopted from the exploratory atlas straight into the roadmap, which the atlas's own
"Status and authority" section names as a normal, sufficient route ("moving an entry
into the Feature Register or roadmap requires an explicit owner decision" — the roadmap
adoption already is that decision; the atlas itself is left unedited, since it is
candidate memory, not a status ledger). `node tools/check-studio-feature-register.mjs`
passes unchanged: 60 Bucket B + 40 Bucket D rows, reviewed identity digest unchanged.

## Tests

- `packages/core/src/checks.test.ts` — a new `describe('findPackagingBidiHazards…')`
  block: empty for a fresh all-blank record; clean for ordinary English text; names
  WHICH field (`packaging:description`) a hidden bidi control character was found in;
  checks every title/thumbnail-text candidate under its own label (`Title 2`); flags an
  un-isolated Latin run inside Arabic-dominant tags, matching the manuscript check's own
  behaviour exactly.
- `packages/core/src/packaging.test.ts` — a new `describe('storySpineTrace…')` block:
  the three document-level rows always render, empty state included; they read the
  angle passed in, the chosen title and the description's first line, live; a Short's
  four fields appear ONLY for a `reel`-marked section, and only that section's rows (a
  second, unmarked section contributes none); a marked Short's own fields render empty
  rather than hidden when nothing is written; one row per quote card, none when there
  are none.
- `apps/studio/src/pages/editor/packaging/PackagingView.test.tsx` — two existing tests
  ("states YouTube's three chapter rules…", "names the chapters that run under ten
  seconds…") had their `.pk-finding` query SCOPED to `[aria-labelledby="pk-chapters-
  label"]`, because a second `.pk-finding` list (the Arabic check) now exists on the
  same page and a plain `.pk-finding` query finds both — this is new, correct behaviour
  from reusing the shipped pattern, not a defect, so the test was corrected to the
  behaviour rather than the behaviour reverted to fit the test. Two new `describe`
  blocks cover the Arabic check (default "None found"; names which field over an
  Arabic-dominant description; stays clean under ordinary English text) and the story
  spine (default rows with empty state; live title/description reads; no `is-met`/
  `is-warn` class anywhere in the rows, proving no comparison logic crept in).

Gate green: **1007 core** / **1473 Studio** tests, typecheck, lint, build, Feature
Register, `studio:a11y`, `git diff --check`.

## Consequences

- The Packaging preview now shows, honestly labelled, where a destination's own UI
  chrome and the mobile-feed crop tend to sit — a guide, never a verdict on whether the
  writer's own text survives it.
- A writer can see, on the SAME page they write titles/thumbnail text/description/tags,
  whether any of that text carries a hidden bidi hazard — the exact mechanism the
  manuscript already had, now reachable from the one place that text actually lives.
- A writer can read the Brief's angle beside every place downstream it should show up —
  the video's title, its description opening, a marked Short's own title/hook/cover
  line/caption, and any quote card — with nothing computed, scored or compared.
- **Open, deliberately, for a later pass:** whether the Shorts safe-zone overlay
  (duration/progress-bar equivalents for `ShortFrame`, Deliverables) is worth its own
  feature is unresolved here — this ADR keeps PRESS-004 to Packaging's own surfaces, per
  the phase's stated scope, and names the deferral rather than silently dropping it.
