# 0051 — Estimated position along the script (front time), on each marked short

**Status:** Accepted (2026-08-20, owner) — item #3 of the owner-directed de-personalization pass.

**Relates to:** ADR 0004 (a value is a plainly-labelled thing, never a bare figure) · ADR 0015 (the two clocks — reading and speaking) · ADR 0017 (held silence is real runtime) · ADR 0024 (Packaging chapters — where the cumulative-start derivation already lives) · ADR 0030 (a marked Short is one section, with its own duration) · ADR 0042 + addendum (the pace ladder — resolve the pace once, thread it, never re-derive per site).

## Context

The de-personalization audit (`research/timing-runtime-and-position.md`) asked a plain question: when a creator marks a moment as a Short, they want to know **where in the video it appears** — not just how long it runs. Item #3 of the pass surfaces that.

The audit found this is not an invented idea. A per-element **position in time** is a well-established professional convention, strongest and most literal in **broadcast rundown software**, whose whole job is to place every item on a running clock: each row carries a **Front Time** — when the segment starts, counted cumulatively down from the show's start by summing the estimated durations of everything above it. "This item appears at ~4:10" is exactly front time. The same fact appears as an NLE timeline in-point, a YouTube chapter start, and a teleprompter's remaining-time clock.

And the studio already derives it. `packages/core/src/packaging.ts` `derivedChapters` computes a cumulative `startSeconds` per section from the speaking clock plus held silence, first always `00:00` — the exact front-time computation — but it is confined to the Packaging (YouTube) surface. The owner asked to generalise the derivation the studio is already shipping, not to add a new kind of number.

## Decision

### 1. Front time is one derivation, lifted out of `derivedChapters` and reused

The cumulative-sum-with-per-item-flooring that `derivedChapters` did inline becomes a pure primitive, `frontTimes(sectionSeconds)` in `runtime.ts`, returning each item's floored whole-second start and the floored total. `derivedChapters` now calls it — a pure extraction, **no change to Packaging's behaviour, output, or `ChapterClock` signature** (which ripples through `EditorPage` → `PublishView` and must not move). So there is now ONE front-time derivation, and the Packaging chapter stamp for a section and the position shown for a short at that section are computed by the same code and cannot disagree.

The section-facing entry point is `sectionFrontTimeSeconds(doc, section, wpm, format)` in `document.ts`, the sibling of `sectionPlayableRuntimeMinutes` already used for a short's duration. It sums that **same per-section formula** — `sectionPlayableRuntimeMinutes` (a section's words at the pace, plus its own held silence, ADR 0017) — over every prior section. One per-section length formula, summed by one cumulative primitive: a position and the durations it adds up can never drift (ADR 0004: never a second formula).

### 2. It is a proxy stacked on a proxy, and it says so — the label leans on `~`

A position is the sum of estimated durations before it, so estimate error **accumulates down the list**: the last short's position carries the sum of every earlier section's slack. Broadcast tools live with this because a rundown is a plan, not a measurement — and they show it anyway, because a creator needs it. The studio does the same and is honest about it, the way ADR 0004 requires of every derived figure:

- The figure is always written with a leading **`~`** (`formatFrontTime(seconds)` → `~04:10` / `~1:02:03`, a `~` on the existing `formatChapterStamp`, so the position reads in the same clock format as the YouTube chapter it equals). The `~` is the honest cue the audit asked us to lean on harder than the durations do.
- Every site carries the reason in a tooltip and an accessible name: it is an estimated position, and because it adds up estimated section lengths, the further down the script the rougher it gets.
- It is never a score, never a colour verdict, and it gates nothing.

### 3. Section-spine only — a position needs a spine to sum along

A rundown has a strict linear order; the studio's sections **in document order** are that spine, and held silence counts toward position (it occupies real runtime and pushes everything after it later — `sectionPlayableRuntimeMinutes` already folds it in). A marked Short **is** one section in that order, so its position is well-defined.

Anything **not** on the section spine has no natural position and is given none: a floating comment, a material, a detached anchor. This is a deliberate boundary, not an omission — inventing a position for something with no place in the running order would be exactly the false precision ADR 0004 forbids.

### 4. Where it shows — on each marked short

The item is "a `~4:10` on each marked short", so the figure appears on the two surfaces that present a marked short as an object beside its duration:

- **The Shorts lens** (`ReelsLens`): beside each clip's estimated duration, its estimated position — "how long" and "where", the two complementary figures a rundown row carries. Both are counted at the one pace the lens already resolves (`spokenWpm` through the pace ladder, ADR 0042), so they agree with each other and with the status bar.
- **The Inspector's Short row**: when the selected section is marked, the row names where it appears, so the writer sees the position at the moment they mark the moment. It reads the Inspector's own already-threaded `spokenTempo`, not a re-derived pace (ADR 0042's rule).

## Consequences

- One new derivation seam in core (`frontTimes`), one section-facing helper (`sectionFrontTimeSeconds`), one formatter (`formatFrontTime`). `derivedChapters` is refactored onto `frontTimes` with its behaviour pinned unchanged by the existing packaging tests.
- No data model, persistence shape, export, or `.ktb` byte changes. The position is derived on read, stored nowhere, and re-derives the instant any word or held beat changes — as a proxy must.
- **No `FR-U###` row moves.** A derived, labelled figure over sections the studio already measures is not a recovered named capability.

## Not included, deliberately (ADR 0008 — named, not dropped)

- **The Shorts export CSV gets no position column here.** It would be the natural rundown pairing (a duration column and a front-time column), but the shorts CSV is part of the Hand off packet (`publishRecipes.ts`), so a new column changes handed-off bytes and needs a `PUBLISH_BUILDER_REVISION` bump plus packet-test work — a deliverables-pass change, not one to smuggle into an on-screen affordance. Left for a deliverables pass, with the derivation now sitting in core ready for it.
- **No position on every section heading.** The spine can carry a position for every section, but the item asked for it "on each marked short," and a position down every heading in the canvas is a bigger, separate presentation decision (clutter, the smooth-page contract). The derivation is spine-general; only the marked-short surfaces render it now.
- **No whole-show over/under/on-time total.** The audit noted rundowns also roll positions up against a target total; that is the runtime-target readout's territory (`targets.ts`) and a separate decision.
