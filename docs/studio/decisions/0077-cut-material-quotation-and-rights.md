# ADR 0077 — Cut the two Material fields: Direct quotation and Rights

- Status: accepted
- Date: 2026-08-23
- Phase: Phase 5 (sourcing & disclosure) — its first step, per
  `OPEN-QUESTIONS.md` §A4 ("A4 gates Phase 5, so the cut is Phase 5's first step") and
  the roadmap's own framing in `reference/p5-grounding-2026-08-22.md` §A4.
- Supersedes / relates: narrows `MaterialItem` (ADR 0026, which added both fields) and
  the quote card's source pull (ADR 0052, whose "pull the source's exact words" button
  is RE-POINTED here, not removed). Follows ADR 0008 (tolerant reads, no fabrication)
  and ADR 0004 (no invented rigor).

## Context

On 2026-08-21 the owner's test pass flagged two Material fields directly: *"this Direct
quotation needs to go and the fourth input needs to go as well"* (Rights). The materials
audit (`research/research-materials-and-reference-readers.md`) confirmed why both were
weak:

- **Direct quotation** (`MaterialItem.quotation`) asked the writer to retype, verbatim,
  what a source said — but a Material is only ever a COPY pasted into the studio, never
  the source of truth, and the studio cannot verify a quote (that is Deewan's job, out
  of scope here). The field promised a rigor ("this is exactly what was said, word for
  word") the studio does not back.
- **Rights** (`MaterialItem.rights`) matched a real Zotero/Dublin Core/IPTC field name,
  but had ZERO live consumers in the studio — its own doc comment already said "read by
  nothing." Keeping it needed a future consumer to justify it; none existed.

The owner decided **CUT BOTH** on 2026-08-21 (`OPEN-QUESTIONS.md` §A4), but the decision
came with one open risk: Direct quotation was the SOLE data source of ADR 0052's
quote-card "pull the source's exact words" button (`screenNoteSourcePull` in
`documentDeliverables.ts`), shipped the day before the report. Cutting the field
naively would silently break that pull, leaving it permanently stuck on its
`no-quotation` message.

The P5 grounding pass (`reference/p5-grounding-2026-08-22.md` §A4) traced every
consumer of `.quotation`/`.rights` and found a better answer already sitting in the
object graph: **re-point the pull, don't kill it.**

## Decision

**Cut both fields from the Material model.** `MaterialItem` no longer carries
`quotation?: string` or `rights?: string`. Neither field appears anywhere a writer can
type into — `MaterialReader.tsx`'s field stack is now Title, Source and the body, plus
the passage-links list.

**Re-point the quote-card pull at the passage link's own captured quote, instead of
removing it.** A `MaterialPassageLink`'s `material` field is a `MaterialRangeAnchor`
(extending `DurableTextRange`), which already carries `quote: string` — the EXACT
substring of the Material's body the writer selected when they ran "Link selection"
(`MaterialReader.tsx`, which requires `end > start`, so a captured quote can never be
empty by construction). This is not a new field: it is already rendered today, in the
same pane, as "In this source" (`PassageLinks`), directly beside an honest
attached/detached state (ADR 0019/0020 — a re-edited Material body detaches the anchor
visibly, never silently).

So `screenNoteSourcePull` (`documentDeliverables.ts`) now reads the linked passage's
`material.quote` for the words themselves, and only calls the Material lookup
(`quoteSourceLookup`) for the Material's own title — the same finder the attribution
LINE (`screenNoteSource`) already uses (`linkTouchingNote`), so a card can never pull
from one Material while attributing to another. The three-state shape is unchanged
(`available` / `no-quotation` / `no-link`), and the button copy in `ScreenNotesView.tsx`
is unchanged ("Pull the source's exact words" / "records no direct quotation to pull
yet" / "Link these words to a source passage"). The one honest behavioural note: because
a captured quote can never be empty, the `no-quotation` branch is now reachable only in
the edge case of a link whose captured text is pure whitespace — a genuine
simplification opportunity the grounding flagged but did not force, and this build did
not take (the union stays three states rather than collapsing to two, to keep the
change minimal and the existing tests' shape intact).

This is a MORE honest source for the pull than the field it replaces: machine-captured
at the moment of linking, never retyped, and it already carries a visible detached
warning — exactly the shape a "pull the source's exact words" button should have had
from the start.

**Tolerant read (ADR 0008).** A `.ktb` written before this change can still carry
`quotation`/`rights` keys on some materials. `ktb.ts`'s materials parse block simply
stops reading them — the same rule ADR 0052 used for `quoteFrom → quoteText`: nothing on
disk is rewritten, and nothing is fabricated for a material that never had them. A
document opens exactly the same whether or not its file still carries the stale keys.

## What else moved

Tracing every real consumer (not just the ones the grounding table named) found a wider
footprint than the two core functions:

- `packages/core/src/document.ts` — `MaterialItem`, `DocumentSeedContent.materials`,
  `createDocument`'s seed spread, and `updateMaterial`'s patch type/branches.
- `packages/core/src/documentDeliverables.ts` — `QuoteSourceMaterial` drops `quotation`
  (title only now); `quoteSourceLookup` and `screenNoteSourcePull` re-pointed as above.
- `packages/core/src/ktb.ts` — the materials parse block drops the two
  `optionalString` reads (tolerant, as above).
- `packages/core/src/publish.ts` — `publish.internal.research` (the opt-in, internal
  "Research" hand-off file) no longer prints a "Direct quotation:"/"Rights:" line or the
  trailing "(Rights notes... permit nothing on their own.)" caveat, since there is
  nothing left to caveat. **This changes the packet's bytes** for any material that had
  either field set, so `PUBLISH_BUILDER_REVISION` moved `2026-08-22c` → `2026-08-23`
  (ADR 0021 §5).
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx` — both field blocks
  removed from `MaterialFieldStack` (both mounts: `MaterialView`, the pane's
  `PaneSection`); `MaterialPatch` narrowed to match.
- `apps/studio/src/pages/editor/materials/materials.css` — two already-dead,
  never-referenced `.mr-pane-section__quotation`/`-text` rules removed (leftover from
  an earlier layout, not wired to anything in the current markup).
- `packages/packs/src/projectTypes.ts` and `packages/packs/src/tutorialProject.ts` —
  `ProjectTypeSeedContent.materials` narrowed to match `DocumentSeedContent`, and the
  tutorial project's seeded Material drops its own worked example of `quotation`/
  `rights` (it was demonstrating a field that no longer exists).
- `packages/packs/src/publishRecipes.ts` — the hand-off recipe's "Research" folder note
  reworded from "Your sources, their retained quotations and any rights note you kept…"
  to "Your sources and the working notes you kept about them," since neither field
  travels into that folder anymore.
- `apps/studio/src/pages/help/helpContent.ts` — the "research" Help page's "Direct
  quotation and Rights" facts entry removed (it explained two fields that no longer
  exist); `rights` dropped from the page's search keywords.
- `apps/studio/src/shared/commandFacts.ts`, `apps/studio/src/pages/editor/canvas/FormattingToolbar.tsx`,
  `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx` — three doc comments
  and one user-facing disabled-reason string that named the "Direct quotation" field as
  a historical example were reworded so they no longer point at a field that is gone;
  none of these carried logic tied to the field.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change needed.** Neither "Direct quotation"
  nor "Rights" ever had a reserved-word row — both were plain field labels, not a
  Format, lens or reused noun the table tracks. The table already matched reality.
- **Patterns (`patterns.test.ts`): unaffected.** No interactive pattern was removed;
  the two fields were plain `<textarea>`/`<input>` elements, not a hand-rolled control.
- **Precedents (`precedents.test.ts`): green, unchanged.** `MaterialReader.tsx` keeps
  its `Precedent:` head comment intact; removing two field blocks from deep inside the
  file does not touch the census or the head-comment window.
- **`studio:a11y`: green**, no rule disabled.

## Tolerant-read test

`ktb.test.ts` gained a test that writes a material with `quotation`/`rights` set
(simulating a pre-A4 `.ktb`), parses it, and asserts the two keys are silently absent
from the result while `id`/`title`/`source`/`body` all round-trip — proving the cut is
lossless-forward (an old file still opens) without fabricating anything backward (no
new document gets these keys from nowhere).

## Consequences

- A writer can no longer record a source's exact retained quotation or a licence note
  as a separate field. Phase 5's rights tracker (ROOM-019), when it is built, is
  re-scoped from scratch rather than inheriting Rights' dangling shape
  (`OPEN-QUESTIONS.md` §A4's own framing) — a small, named set of fields (licence
  source, a note, an expiry date), not one free-text line.
- The quote-card pull keeps working exactly as before from the writer's point of view —
  same button, same copy — but is now backed by a fact the studio already captures
  (the linked passage's exact words) instead of a field the writer had to fill in
  separately and keep in sync by hand.
- `PUBLISH_BUILDER_REVISION` moved `2026-08-22c` → `2026-08-23`: any hand-off packet
  built from a material that had `quotation`/`rights` set will produce different bytes
  for `research.txt` than before this change.
- **Three `FR-U###` rows move to `cut/out-of-scope`, citing this ADR.** `FR-U166`
  (retained direct quotation) and `FR-U250` (usage rights recorded on a source) were the
  two rows the 2026-08-21 Feature Register sweep (ADR 0060) explicitly left untouched
  pending this decision; `FR-U251` (source rights travel with a quote) was `candidate`,
  but its whole premise — a Material carrying Rights — is now gone. All three keep
  their `id`/`bucket`/`capability` unchanged (only `disposition`/`phase`/`evidence`
  moved), so the register's reviewed identity digest is unchanged; the guard
  (`tools/check-studio-feature-register.mjs`) gained these three ids in its `cut` set
  in the same commit.
