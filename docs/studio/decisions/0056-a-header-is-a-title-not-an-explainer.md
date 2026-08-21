# 0056 — A header is a title, not an explainer

**Status:** Accepted (2026-08-21, the owner's test-feedback pass). **Applies ADR 0034's
three-destination rule to the header block itself** and to the full census of standing
helper text. **Adds the fourth declared table** (`standingProse.test.ts`).

**Relates to:** ADR 0034 (the three destinations for a printed sentence) · ADR 0004
(honest labelled values — the qualifiers that stay) · ADR 0042 (one shared basis
sentence) · ADR 0046 + addendum (rules that hold are tables) · ADR 0055 (the removed
bar's stale copy) · research: `view-headers-and-standing-explainers.md` (both passes —
the header convention and the 15-row census).

## Context

The owner reviewed the live deliverable pages: every one printed a generated
"For {document}" sentence (absurd with some titles — "For Start here"), a standing blurb
paragraph, and assorted standing explanation — convention notes qualifying no value,
citation essays under values, an instructional paragraph still teaching a control ADR
0055 had removed the same day. The research found the trade's header carries title +
actions + at most one context device; NO surveyed tool prints a standing explanatory
paragraph or a generated context sentence. The census then classified every standing
helper string in the studio: 15 true violations, zero empty-state violations, and a
named list of load-bearing qualifiers a sweep must not touch.

## Decision

1. **The shared `Head` is title + the one quiet "How this works" link.** The
   "For {document}" line dies everywhere (context is ambient — the project bar and tree
   already name where you are); the blurb paragraph stops rendering. The same pattern is
   applied to the non-Head headers (Brief, Packaging, Captions' own, Hand off's own,
   Editor handoff's own). Values in the meta line (entry counts, caption stats) stay.
2. **The 15 census rows move to Help or die**, each disposition recorded in the census
   entry's terms: rows with Help twins deleted (the twin verified to carry the
   substance); rows without twins moved verbatim-ish (Editor handoff got its Help page;
   the Hand-off file-naming paragraph moved). The five Craft ledes deleted (their Help
   page already says it). Citation essays split from their values: the Captions facts
   keep `label + value`, the Netflix/BBC prose lives on the Captions Help page. The
   convention notes ("30–40 characters", "3–6 seconds") moved — they qualified no value
   on the page. Deliberate keeps, with reasons: the Editor-handoff read-only note (that
   page is read by someone outside the studio with no Help to reach); the Shorts pace
   line (it IS ADR 0042's one shared basis sentence — restyling that sentence ripples
   through core and is not this pass's call).
3. **Stale selection-bar copy corrected** (four writer-facing sites, including the
   tutorial project's seeded prose) — a UI string teaching a removed control is a lie,
   and it is pack data, so the seed was corrected to the standing routes.
4. **Dead pack data deleted**: `shortFrame.blurb` (never read; a drifted hardcoded twin
   rendered instead — now also resolved) and `BriefProfile.blurb` (its last consumer was
   the removed header paragraph). The deliverable node blurbs LIVE ON — Help itself and
   the Overview list captions read them; they simply stopped rendering as standing
   header prose.
5. **The fourth declared table closes the faucet**: `standingProse.test.ts` — every
   unconditionally rendered note paragraph under `pages/` must be declared with its
   stated class-(a) reason, or the build fails naming the file and the text. 33 seeded
   rows, each carrying its reason; proved by breaking. Stated limit: the parse detects
   unguarded notes mechanically and cannot judge a reason's truth — the table makes the
   claim exist, review judges it (the precedent guard's own posture).
6. **The promise mechanism grew** (~20 new `helpContent.test.ts` assertions): every
   sentence that left a view is asserted against the Help page it moved to — the shipped
   N6 mechanism, extended.

## Consequences

A page now says what it IS through its title, its values and its content; explanation is
one click away where the studio has always promised it lives. New standing prose is
structurally unshippable without a declared reason. No `FR-U###` row moves.
