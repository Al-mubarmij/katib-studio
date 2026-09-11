# ADR 0080 — Sourcing and disclosure: Materials' rights & sourcing facts, and the sponsorship line

- **Status:** accepted. The Sourcing and Rights fact groups this ADR added to `MaterialItem` (six fields) are superseded by **ADR 0170** (2026-09-04), which gives a material every source it rests on. Everything else here stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- Date: 2026-08-23
- Phase: Phase 5 (sourcing & disclosure) — the remaining items after A4 (ADR 0077).
- Grounding: `reference/p5-grounding-2026-08-22.md` (elements 1, 3, 4, 5), extending
  `research/sourcing-disclosure-and-material-facts.md` (FTC 16 CFR 255.5 + .com
  Disclosures, DACS, First Draft News' five pillars, DAM rights/expiry practice,
  archival "unknown provenance," checked 2026-08-22).
- Relates: builds on ADR 0026 (Materials, the Brief), ADR 0024 (Packaging), ADR 0077 (A4
  — cut the two Material fields this phase re-scopes one of), ADR 0031/ADR 0040
  (`MaterialReader.tsx`'s field stack). Follows ADR 0004 (no truth verdict, no score),
  ADR 0002 (pack data), ADR 0008 (tolerant, residue-free reads).

## Context

The P5 grounding pass named five elements plus A4. A4 (cutting Direct quotation and
Rights) shipped first, as its own commit (ADR 0077) — it re-pointed the quote-card pull
at the passage link's own captured quote and left `MaterialReader.tsx`'s field stack at
Title · Source · body · passage links.

This ADR covers the grounding's own recommended next slice — the items that share
`MaterialReader.tsx`'s field stack (elements 3, 4, 5), built together as one pass, then
the sponsor/disclosure element (1), independent and safely parallel. **Element 2 (claim +
disclosure, PUB-008) is deliberately NOT built here** — see "What is deliberately not
built" below.

**The re-read that matters most.** `MaterialReader.tsx` was SHRUNK by A4: the file's
current field stack (verified against the code as it stands, not the grounding's
pre-A4 line numbers) is `MaterialFieldStack` rendering Title → Source → `MaterialBody`
→ (now) the Sourcing/Rights facts below → `PassageLinks`. The old Rights field's slot
(directly before `PassageLinks`) is exactly where this phase's new facts land, matching
the grounding's own "same slot" instruction.

## Decision

### Elements 3 + 4: Sourcing and Rights — a short named set, not one line

`MaterialItem` (`packages/core/src/document.ts`) gains six optional, residue-free
fields, in two groups:

**Sourcing** (INTEL-002's take-now slice — the evidentiary question, "how solid is this
source"):
- `acquisition?: string` — how it was obtained, DACS's Acquisition element ("Gift of X,
  date" / "Purchased from X, date"), and where CORE-013's "unknown provenance" is
  expressed as a VALUE ("Private collection", "Unidentified") rather than a separate
  field — see element 5, below.
- `accessLimits?: string` — DACS's Conditions Governing Access (an embargo, a source
  that has since gone offline).
- `unknowns?: string` — First Draft News' named-unknown practice: what is not known
  about this source, in the writer's own words.

**Rights** (ROOM-019's take-now slice, re-scoped from A4's cut `rights?: string` — the
reuse-rights question, "can this go in the video, until when"):
- `licenceSource?: string` — from whom, under what licence (DAM/stock-footage
  practice — Aprimo).
- `licenceNote?: string` — any restriction, in the writer's own words.
- `expiresOn?: string` — an ISO date, **pull-only reference**: read, never enforced. No
  export, no publish step, no hand-off gate checks it (ADR 0004 — a stated fact, not a
  gate).

**INTEL-002's "excerpt bounds" needed no new field at all.** It is already answered by
the passage-link mechanism A4's own grounding surfaced: `link.material.quote` +
`link.material.state` (`attached`/`detached`) already say exactly what excerpt was taken
and whether it still matches the source. One of INTEL-002's four take-now facts was
already shipped, unrecognized as answering the need until the grounding pass traced it.

**Element 5 (CORE-013, unknown-provenance label) is folded into `acquisition`, not a
separate field (Fork C, resolved).** The grounding presented two options: a dedicated
`sourceUnknown` flag/enum, or treating "Private Collection"/"Unidentified" as a plain
VALUE of the acquisition field — and said the archival precedent supports either. This
build takes the fold-in: real finding aids (Saint Louis Art Museum's own provenance
keywords) record an unidentified source as an Acquisition-field VALUE, not a separate
flag, so there is no invented boolean and no seventh field. The field's placeholder
states the convention (`"e.g. Gift of Jane Doe, 2026 · Private collection, name
withheld"`), and Help's "Sourcing and Rights" fact names it explicitly.

**UI.** `MaterialReader.tsx` adds two `<section className="mr-facts">` blocks (Sourcing,
Rights) in `MaterialFieldStack`, between `MaterialBody` and `PassageLinks` — the exact
slot the cut Rights field left empty. Each field is a plain `<input>` (`.mr-field`, the
same class Title/Source already use), `expiresOn` a real `<input type="date">`. The
expiry additionally surfaces as a `.w-stamp` beside a Material's row in the pane's
accordion header (`PaneSection`, beside the existing Used/Unused mark) — but **only once
the writer has set one**: unlike the derived usage mark, an expiry is writer-typed, and
"no expiry set" on every row that has never tracked rights would be noise, not a fact
worth a stamp.

`updateMaterial` (`document.ts`) and `ktb.ts`'s materials parse block both treat all six
fields the same residue-free way the old `quotation`/`rights` fields did (ADR 0077's own
precedent): blanking a field deletes its key rather than storing `''`, and a `.ktb`
written before this change simply has none of the six keys (ADR 0008).

### Element 1: the sponsorship line composes who funded/restricted this (PUB-025)

**Real source.** 16 CFR 255.5 requires a clear, conspicuous disclosure of a material
connection; YouTube's own shipped control is the "paid promotion" tick-box in upload
details. The studio already cites both facts as pack data
(`packagingProfiles.ts`'s `paidPromotionNote`/`disclosureNote`), reused verbatim in
`PackagingView.tsx`. The one fixed `disclosureLine` sentence becomes a composed line once
the writer names who funded/supplied the video and what, if anything, they restricted —
the exact "Add the chapters"/"Add the sources" compose-then-append pattern already
shipped two blocks above it.

**Fork B, resolved: Packaging, not the Brief.** The grounding left this open. Re-reading
`briefProfiles.ts`'s own file header settled it: the Brief's four fields are a
DELIBERATELY closed set — its own comment names three near-universal fields left out on
purpose, "a brief that asks for seven things is a form to be cleared rather than a note
to yourself." Adding sponsor-specific fields there would contradict that file's stated
design. Packaging is also the grounding's own "closer USAGE fit" — this is where the
disclosure line is composed and appended.

**Two new fields, `PackagingProfile.sponsorFields: readonly BriefField[]`**
(`packagingProfiles.ts`), reusing `BriefField`'s exact shape (id/label/help/shape/
placeholder) rather than inventing a second one:

- `funder` — "Who funded or supplied this."
- `restriction` — "What they restricted, if anything."

The VALUES are per-document data, `Packaging.sponsor?: Record<string, string>`
(`packaging.ts`) — the same plain-keyed-bag shape `Brief.fields` uses, since the keys
belong to pack data. `sponsorField`/`setSponsorField` mirror `Brief`'s own
`briefField`/`setBriefField` exactly (residue-free, same-reference no-op).

`sponsorshipLine(disclosureLine, sponsor)` (`packaging.ts`) composes: with neither field
filled, it returns the profile's fixed `disclosureLine` unchanged (ADR 0026's "an empty
brief is a good brief" rule, applied here); with `funder` filled, `"This video is
sponsored by {funder}."` (a stop is added only when the writer's own text does not
already end in one — `"Acme Co."` does not become `"Acme Co.."`); `restriction`, when
present, is appended as the writer's own sentence, unedited. `PackagingView.tsx` renders
the two fields (the exact `pk-field` shape its own Description/Options fields already
use) before the "Add a sponsorship line" button, which now calls
`sponsorshipLine(profile.disclosureLine, packaging.sponsor)`.

## What is deliberately NOT built here: element 2 (claim + disclosure, PUB-008)

The grounding named element 2 as needing "a design fork the grounding will not resolve —
a real hazard found in the studio's own code" (Fork A: whether a claim's caveat is baked
into copied text at N9 derive-time, matching ADR 0072's `[kept as-is]` precedent, or
warned-but-not-carried, matching the Theme-8 "warn before a Cut" shape) and explicitly
put it LAST in the recommended build order, "the only logic-bearing, anchored-record-
family element."

Tracing what building it for real would touch (not merely the four files this ADR's
footprint names) found a SEVENTH anchored-record kind mirroring `DoNotTranslate`
(ADR 0072): `document.ts`'s `RangeAnchor`/re-anchor funnel, `documentDeliverables.ts`'s
add/remove/reanchor/Cut-slice/restore functions, `ktb.ts`'s validate+identity block, the
canvas's decoration/click-chooser plumbing (`chrome.ts`'s `AnchoredRecordRef` union,
`anchoredRecords.ts`'s kind labels), `contextMenus.ts`, `commands.ts`, and their tests —
a genuinely large, multi-file mechanism, not a field addition to an existing surface the
way elements 3–5 and element 1 are. Building it now, with Fork A still a real owner-level
product decision ("the owner decides which failure mode is worse — a caveat baked
permanently into a repurposed document's own words... vs. a warning the writer can
dismiss and still lose the caveat"), risks committing to an expensive, hard-to-undo data
model and UI ahead of that decision. This is not a scope cut made in passing: it is the
grounding's own stated order, honoured — element 2 needs its own pass, after the owner
resolves Fork A.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** "Sourcing", "Rights", "Licence" are
  plain field/section labels with no other reserved meaning in the studio, the same
  finding ADR 0077 made for "Rights"/"Direct quotation" before them.
- **Patterns (`patterns.test.ts`): unaffected.** Every new control is a plain `<input>`
  (including `type="date"`) — no hand-rolled interactive pattern.
- **Precedents (`precedents.test.ts`): green.** `MaterialReader.tsx` and
  `PackagingView.tsx` are both already in the census with a `Precedent:` head comment;
  `MaterialReader.tsx`'s comment gained a second citation to
  `research/sourcing-disclosure-and-material-facts.md` for the new facts specifically.
- **`studio:a11y`: green**, no rule disabled. (`standingProse.test.ts`'s line-numbered
  table for pre-existing `.w-note` rows in `PackagingView.tsx` was updated to the file's
  new line numbers — the rows themselves are unchanged text, only shifted by the new
  code above them.)

## PUBLISH_BUILDER_REVISION

**Unchanged (`2026-08-23`).** Nothing in this phase touches `publish.ts`'s serializers.
The six new Material facts are deliberately pull-only — `publish.internal.research`
still reads only `title`/`source`/`body`, exactly as ADR 0077 left it. The sponsorship
line is composed inside `PackagingView.tsx`'s button handler, into the SAME
`packaging.description` field `publish.packaging.description` already reads verbatim;
the exporter's own bytes depend only on what is already stored in `description`, not on
how it got there, so its behaviour is untouched.

## Feature Register

**`FR-U250` moves from `cut/out-of-scope` back to `shipped`.** A4's own register row
named this ahead of time: "Phase 5's rights tracker (ROOM-019), when built, is re-scoped
from scratch rather than inheriting" the cut field. That build has happened. The row's
capability text — "usage rights recorded on a source" — is a fact about the capability,
not about the one free-text field A4 cut, and this phase ships that capability again in
the re-scoped shape (`licenceSource`/`licenceNote`/`expiresOn`). `id`/`bucket`/
`capability` are unchanged, so the reviewed identity digest is unchanged.
`FR-U166` (retained direct quotation) and `FR-U251` (rights travel with a quote) are
**not** touched — neither was rebuilt — and both stay `cut/out-of-scope`.
`tools/check-studio-feature-register.mjs` moved `FR-U250` from its `cut` set to its
`shipped` set in the same commit.

## Consequences

- A writer can again record a source's licence and its expiry, and can say how a source
  was acquired, its access limits, and what remains unknown about it — in a short, named
  shape rather than one free-text line, matching real DAM and archival practice instead
  of the thinner shape A4 removed.
- A Material with an unidentified or private-collection source states so as an
  acquisition VALUE, the same way real finding aids do — no invented boolean, no new
  visual language beyond the one `.w-stamp` class already shared studio-wide.
- Sponsorship disclosure remains a starting sentence the writer edits, never legal
  advice and never verified — but it can now name who funded/supplied the video and
  what they restricted, composed the same way every other Packaging "Add the ___" button
  already works.
- Element 2 (claim + disclosure) remains open, gated on the owner's Fork A decision
  (bake into copied text at derive-time, vs. warn-but-don't-carry) — this is Phase 5's
  one remaining item.
