# Promises, open loops, and setup/payoff — grounding ADR 0015's model against real craft

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** DISCOVERY grounding ADR 0015's setup/payoff model, which its own text confirms was decided as an engineering shape with no craft citation. Real YouTube-script craft (search-aggregated creator-education sources) confirms the SECTION-grain unit independently (a "segment" is the craft's own natural loop unit) and one-to-one setup→payoff pairing — but finds a genuine, evidenced gap the flat shipped list does not capture: a two-tier hierarchy (one spine-level loop from the hook, several nested/chained segment-level loops inside it), not a flat list of equal promises. No screenwriting/creator tool found ships a dedicated plant/payoff tracker as a discrete feature — a real negative result, not a gap in the search. Two live tensions flagged for the owner, neither pre-picked. Checked 2026-08-27.

**Date checked: 2026-08-27 (G21, build-wave grounding).**

**The question, from the owner:** ADR 0015's setup/payoff (Promise tracker) model was
never grounded in craft — "what are promises and how do they use and what level of text
do they operate on — words or sentences or paragraphs or sections — and what if there's
more than one promise?" DISCOVERY into the craft literature.

## What shipped, and why it was never grounded (the record)

`docs/studio/decisions/0015-honest-proxies.md`, "Promise tracker" section, in full: "a
plain marker system — mark a setup, mark its payoff, list what's still open — the same
shape as Reel markers (already shipped) and Takes. No proxy, no score, no decision
needed; it was mis-flagged as blocked in earlier summaries. Building it now alongside
the above." The ADR's own words confirm the owner's premise exactly: it was decided as
an ENGINEERING shape (reuse the marker pattern already used elsewhere) with no craft
source cited for what a "promise" IS, how many are normally open, or what grain a mark
should sit at. The shipped model, confirmed by code (`InspectorTab.tsx`'s
`PromisesGroup`, `packages/core/src/document.ts`'s `Section.role`-adjacent
promise-marking functions): ONE flat list of promises, each a SECTION-grain mark
(`markPromiseSetup(sectionId)`/`markPromisePayoff(promiseId, sectionId)`) — a promise is
set up by marking a whole section as its origin and paid off by marking a (later)
whole section as its resolution.

## The craft literature — open loops, curiosity loops, setup/payoff

- **The core mechanism, corroborated across every source checked** (search-aggregated
  creator-education and screenwriting-craft sources, 2026-08-27): a **closed loop** is a
  question or tension resolved within its own scene/beat (this IS setup-and-payoff); an
  **open loop** is one left deliberately unresolved to hold attention across a longer
  span. `filmschoolsucks.substack.com`'s own definition, fetched 2026-08-27: "a closed
  loop is a question or tension that is resolved within a scene or an act... an open
  loop is a question or mystery left unresolved." Screenwriting's own "plant and payoff"
  (Industrial Scripts, No Film School, ScriptMag — all fetched/search-confirmed
  2026-08-27) is the SAME mechanism under a different name, native to the genre this
  studio actually serves (video, not prose fiction) — this studio's own "Promise"
  language sits closer to "plant and payoff" than to the pure-suspense sense of "open
  loop," worth naming since the two terms get used loosely as synonyms in casual sources.

- **The unit — CONFIRMED at SEGMENT grain, not word/sentence/paragraph.**
  `humbleandbrag.com`'s own YouTube-script framework (fetched 2026-08-27, in full): "Each
  body segment follows a Setup-Tension-Payoff loop... a 10-15 minute video should contain
  five to seven of these loops. The hook opens the first curiosity loop." A "segment" in
  this framework is a chunk of the video roughly the size of one talking point/beat — the
  closest Katib equivalent is a SECTION (a titled, independently-addressable chunk of the
  script), not a sentence or a paragraph, and not the whole video either. **This
  independently supports ADR 0015's own section-grain choice** — the craft's own natural
  unit for a setup/payoff loop is closer to "a section" than to any finer or coarser
  grain, even though ADR 0015 itself never cited this reasoning.

- **How many are open at once — MIXED, not a fixed number, but a real structural
  pattern: nested/chained, not flat.** `filmschoolsucks.substack.com` notes TV shows
  deliberately "juggle multiple open loops across all the characters... to keep people
  engaged over episodes" — more than one at a time is normal, not an edge case. The
  stronger, more specific finding (`humbleandbrag.com`, `faceless.so`'s cached framing via
  search, both fetched/search-confirmed 2026-08-27): real YouTube scripts run a
  **two-level hierarchy**, not a flat list — ONE big loop opened by the hook/title
  (spanning the whole video, paid off at or near the end) with SEVERAL smaller
  segment-level loops nested/chained inside it, each opening and mostly closing within
  its own segment before the next one opens ("each resolved question is immediately
  replaced by a new one" — a CHAINED pattern at the segment level, sequential rather
  than many held open simultaneously) while the outer hook-level loop stays open across
  the whole video. **This is the one clear divergence from ADR 0015's shipped model**:
  the studio's Promise list is FLAT — every promise (regardless of whether it is a
  whole-video hook-level promise or a small mid-video aside) sits in the same one list,
  with no notion that some promises are the SPINE (the hook) and others are nested
  beats inside it.

- **Payoff patterns — one-to-one is the norm found; nesting/chaining is structural, not
  a payoff-multiplicity claim.** No source found describes ONE setup resolved by
  MULTIPLE separate payoffs, or one payoff closing multiple UNRELATED setups at once —
  every example checked (plant-and-payoff sources, the segment-loop sources) is
  one-setup/one-payoff. The "more than one promise" the owner asks about is answered by
  the NESTING finding above (several loops open across the piece, each still
  individually one-to-one) rather than by any single promise having multiple payoffs.

- **Tool support — a real, confirmed negative result.** No screenwriting or
  creator-tooling software was found this pass with a DEDICATED plant/payoff or
  open-loop tracker as a distinct feature. StudioBinder's own script-outlining notepad
  (StudioBinder's own marketing copy, fetched 2026-08-27) is a general freeform
  rich-text outline ("checkboxes, images, video embeds") that COULD be used to track
  plants informally, not a structured tracker. Save the Cat's own Story Suite structures
  a script around its 15 BEATS (a different, whole-story-structure concept, not a
  promise/payoff pairing mechanism). **This means ADR 0015's Promise tracker has no
  direct software precedent to be checked against for its OWN UI form** — the grain and
  hierarchy findings above are the craft-literature evidence; the UI shape itself
  remains this studio's own invention, same honest status as when it shipped, now with a
  named reason (nobody else builds this as a discrete feature) rather than an unstated
  gap.

## The honest mapping — what matches ADR 0015, what does not

**Matches:** the SECTION grain (independently supported by the craft's own "segment"
unit); the one-to-one setup→payoff pairing (no source found supports multi-payoff or
multi-setup pairings); marking as a plain, unscored, list-based mechanism (no source
implies a score or quality judgment belongs here, consistent with ADR 0004).

**Does not match:** the FLAT single list. Real scripts run a two-tier structure — one
spine-level loop (opened by the hook/title, closed near the end) plus several nested
segment-level loops — and the shipped model has no way to mark a promise as
SPINE-LEVEL versus a smaller aside, nor any notion of "this loop nests inside that one."
This is the real, evidenced gap the owner's question was pointing at.

## Flagged for the owner — the re-grounding shape, not pre-picked

Two live tensions, named rather than resolved:

1. **Does the Promise tracker need a spine/nested distinction at all**, or is the flat
   list an acceptable simplification for a PRE-PRODUCTION planning tool (where the
   writer is still deciding structure, not yet measuring a finished cut's actual
   pacing)? The craft literature describes FINISHED scripts' own retention mechanics;
   whether a writing-stage tracker needs to model the same hierarchy while still
   drafting is a real product-scope question, not a craft-literature question.
2. **The word "Promise" itself is already open** (OPEN-QUESTIONS §A17, the
   `PromiseStrip.tsx`/setup-payoff naming collision) — any re-grounding of the FEATURE
   should land after or alongside that naming decision, since a hierarchy rework and a
   rename both touch the same surface.

This section reports the landscape and the mapping; it does not choose whether or how to
rebuild the feature.

Checked 2026-08-27.
