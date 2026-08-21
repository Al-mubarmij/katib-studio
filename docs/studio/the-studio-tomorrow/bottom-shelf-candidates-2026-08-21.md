# Bottom-panel candidates — the field standard, mapped onto our features

_Analysis, 2026-08-21 (rewritten from a first draft that had the question backwards — it asked
"what fits our current shelf" instead of "what does the field standard say a bottom panel is, and
which of our features are candidates for it")._

**This file schedules nothing and authorizes nothing.** `roadmap.md` owns sequence, `NOW.md` owns
the stop boundary, the ADRs own decisions, [`FEATURE-REGISTER.md`](../FEATURE-REGISTER.md) owns each
`FR-U###` identity. This is a `reference/` view. Its research base — what real bottom panels hold
across video/audio editors, IDEs, and writing tools — is the corpus entry
[`../research/bottom-panels-across-studios.md`](../research/bottom-panels-across-studios.md), read
that first. Adopting anything below needs the owner and an ADR.

---

## 1. What the standard actually says (one paragraph)

A bottom panel is for **the current piece**: navigating *within* it, drilling *into* it, or the
**transient results** of working on it — never asset-browsing (that's the left) or property
inspection (that's the right). It is a real convention, but it belongs to tools that own something
**positional/time-based or process-like**: video editors put a **timeline** there (4/4 NLEs), Final
Cut co-locates a **jumpable markers/index** with it, IDEs put **transient results/process** there
(Terminal, Output, and — in VS Code/JetBrains/Visual Studio — a jumpable **Problems** list). **Every
prose tool surveyed has NO bottom panel — only a status bar** — and pushes **checks RIGHT, comments
RIGHT, outline LEFT**. The dividing line is not writing-vs-video; it is **"does the tool own a
time-based medium."** Even Final Draft (screenwriting, no footage) stays on the prose side.

## 2. Where our shelf stands against that

Katib is pre-production, script-only — **prose side of the line** — with one thing that pulls it
back toward the video family: **it derives a runtime** (words → minutes) and already models a
Timeline of the script along it. **That derived-runtime spine is the studio's single legitimate
claim to a bottom panel.** Read against the standard, our current two tabs score as follows:

| Current occupant | Standard verdict |
|------------------|------------------|
| **Rhythm** (sentence-length strip) | **The odd one out — no bottom-panel precedent in any of the three families.** Likely the source of the "I don't like what it has now." A strong candidate to demote to a lens or drop. |
| **Rhythm ▸ Timeline lanes** (sections/threads/promises/curves/shorts/held-beats/takes) | **The one part that IS idiomatic** — this is the video family's bottom = timeline, and the studio's runtime is what earns it. Keep and grow. |
| **Findings** (writing checks) | **A genuine, sourced FORK:** prose tools dock checks RIGHT (Word's Editor pane, Ulysses Suggestions); IDEs dock them at the bottom (VS Code Problems). Defensible either way — an owner decision, not a defect. |
| **Findings ▸ comments / source-links / screen-notes / shot-rows / promises** | These are a **markers/index** mixed into the checks list. The standard (Final Cut's Timeline Index) says this deserves its own home: one searchable, position-ordered, click-to-jump index. **Splitting it out is the biggest fit-to-standard win available.** |

**The three structural moves the standard points at (highest return, before any new feature):**

1. **Give the anchored marks their own Index** (Final Cut Timeline Index model) — a searchable,
   filterable, position-ordered, click-to-jump list of every comment / source link / screen note /
   shot row / short / open promise. We already hold all this data and every jump route; today it is
   jumbled inside Findings. This is what makes a text tool's bottom panel *idiomatic* per the one
   precedent (FCP) that co-locates an index with a timeline. **Effort M; highest ROI.**
2. **Demote the sentence-length Rhythm strip** to a lens (or drop it). No standard backs it in a
   bottom panel. **Effort S; high ROI** — it directly answers the dislike.
3. **Settle the Findings fork** (checks at bottom vs. checks on the right). Recommendation: if the
   Index ships, keeping Findings at the bottom is well-grounded (IDE Problems lineage); if the studio
   goes fully prose-side, checks move RIGHT. **Owner decision.**

## 3. Which of our features are candidates, by the standard's roles

Built = already exists (may live elsewhere). Candidate rows are the register's own `FR-U###`; effort
is graded against the real seams (`checks.ts` for a check; `TimelineLane` + pack data for a lane; the
anchored-record substrate for a mark). ⚠ = blocked by a standing law (ADR 0004 no-fake-scores / the
no-AI rule / ADR 0015 proxy validity).

**Role — Timeline / positional lane** _(the studio's legitimate bottom-panel core)_
- **Built:** the lanes we ship (sections, threads, promises, tension/curve, shorts, held beats, takes).
- **Candidates:** **FR-U018** breath marks / chapter-gap (deterministic, along runtime) · **FR-U090**
  cut-ability marks · **FR-U186** dated-events chronology lane (niche: history/factual) · **FR-U160**
  argument-skeleton lane ("the factual-show analogue of the Promises lane"). ⚠ **FR-U079** surprisal
  curve, **FR-U102** attention/flinch maps, **FR-U035** texture stats — all need a *measure* that
  trips ADR 0004 / no-AI.

**Role — Markers / index** _(FCP Timeline Index; strongest precedent for a text-tool bottom)_
- **Built, but scattered into Findings/Inspector:** **FR-U039** comments · source links · screen
  notes / quote cards · shot rows · shorts · open promises.
- **Candidate:** the unified **Index** occupant of §2 move 1 — a reorganization of what we already
  have, standard-backed, no new data model.

**Role — Problems / diagnostics** _(jumpable checks — the FORK: IDE-bottom vs prose-right)_
- **Built:** Findings (7 deterministic checks).
- **Candidates, cheap (add a `CheckId` + one pure function):** **FR-U272** invisible-character sweep ·
  **FR-U246** deterministic spoken-form checks · **FR-U271** digit/date consistency · **FR-U026**
  told-vs-shown. **FR-U010** rough-draft stamp/warning (small). **FR-U253** research flags (partial;
  the deterministic half only). ⚠ **FR-U142** title-promise-vs-delivery — refused (needs a fake
  match measure).

**Role — Find / search results** _(JetBrains/Visual Studio put this at the bottom; VS Code left)_
- **Built:** Find/Replace + concordance (**FR-U170**) — currently a bar, not a results list.
- **Candidates:** **FR-U175** object / typed omnisearch · ⚠ **FR-U176** deterministic corpus Q&A ·
  ⚠ **FR-U174** find-a-passage-with-different-words (owner-decision; AI).

**Role — Changes / diff / version** _(JetBrains bottom; VS Code left)_
- **Built:** two-version comparison (**FR-U177**) — currently right-dock History + a lens.
- **Candidates:** **FR-U044** sentence genealogy / mutation trail · ⚠ **FR-U158** compare two whole
  pieces · ⚠ **FR-U236** AI tracked-change diffs (both owner-decision).

**Role — Tasks / TODO** _(JetBrains + Visual Studio bottom)_
- **Built:** open promises already read as a to-self list.
- **Candidates:** **FR-U011** quick-capture idea inbox · **FR-U262** deadline mode with recoverable
  omissions.

**Role — Output / log / terminal** _(the IDE universal anchor)_ — **no writing-tool analogue.** The
closest is the shipped Hand-off view + its "Before you hand off" report (**FR-U059**), and it is a
full view, not a panel occupant. Named only to record that the standard's most universal bottom
occupant does **not** transfer to a writing studio.

## 4. Ranked: grouped by ease, ordered by ROI (the buildable, honest ones)

**Structural (do these first — they make the panel match the standard):**
1. **Unified Markers/Index** (M) — the single biggest fit-to-standard win; all data already exists.
2. **Demote the Rhythm sentence-strip** (S) — removes the one occupant no standard supports.
3. **Settle the Findings fork** (owner decision) — bottom (with the Index) vs. right (full prose).

**Easy (S) — new deterministic checks** _(pure `checks.ts` heuristics; inherit Run/filter/jump):_
4. **FR-U272** invisible-character sweep — top ROI: cheapest, pure fact, closes the known no-break-space bug.
5. **FR-U246** deterministic spoken-form checks — zero-AI, core spoken-script audience.
6. **FR-U271** digit/date consistency — cheap, serves the EN/AR edge.
7. **FR-U026** told-vs-shown — cheap but narrower/craft-y.

**Medium (M) — positional lanes / promote-from-the-side:**
8. **FR-U018** breath marks (build with #5) · 9. **FR-U170** find-results-as-a-list · 10. **FR-U090**
   cut-ability marks · 11. **FR-U186** dated-events lane · 12. **FR-U160** argument-skeleton lane.

**Blocked (L) — need an owner decision on a standing law first:** ⚠ FR-U079, FR-U102, FR-U035
(fake-score/AI curves) · ⚠ FR-U176, FR-U174, FR-U236, FR-U158 (AI search/diff) · FR-U142 (refused).

## 5. Cross-checked against the Idea Atlas ([`../STUDIO-IDEA-ATLAS.md`](../STUDIO-IDEA-ATLAS.md))

The Atlas is the studio's cross-discipline idea bank, **not build authority** (every candidate
defaults to `UNDECIDED`; CLAUDE.md: it "does not alter the current sequence"). It already places our
two shelf occupants together — **ROOM-001 "Compose Room" = "continuous manuscript, selection-led
properties, linked Materials, History, Timeline, and Findings"** — so it agrees Timeline + Findings
belong in the writing room. What it **adds** for the bottom panel, by role (all `UNDECIDED`, all still
bound by the Atlas's own loud "no dashboard / no score / no automated insight" rejections — ADR 0004):

- **Timeline role — richest here; its strongest single addition is broadcast.**
  - **LIVE-013 Rundown** — a running order with durations, dependencies, assets, roles, alternates,
    status, and a last-safe-change point. This is the broadcast control-room's bottom-panel form, and
    it matches the field-standard research (rundowns are a real positional bottom occupant / the
    front-time precedent). **The most concrete Atlas-native shelf candidate.**
  - **The future-Timeline projection set** (the Atlas "Timeline" row): as-run markers, cue-basis /
    dependency projections, automation curves, story/publication/encounter clocks as separate lanes,
    exposure plans, and **edit-effect previews** — insert/overwrite/lift/extract/ripple/roll/slip/slide
    made visible *before* adoption (Relationship-Preserving Sequence Editing).
  - **PERF-020 Temporal Coordinate Contract** — the Timeline honouring several named clocks (scene-
    relative, media timecode, wall clock) rather than one universal timebase; aligns with the studio's
    "runtime is an estimate" honesty.
  - **IDE-049 State-and-Flow Scrubber** · **ANIM-003 Exposure Plan** (rows for parts/voices/captions/
    assets; cells = existing / reusable-hold / named not-yet-made placeholder) · **ENG-002
    Design-Intent Timeline** (a lane for *why* a structure exists, separate from edit history).
- **Findings role — honest, deterministic additions.**
  - **TRUST-014 No-resurrect memory** — a dismissed/corrected finding does not silently return when the
    same content + rule recur. A concrete improvement to the checks list.
  - Three deterministic sweeps the Atlas names "Inspector" but which are really *checks* (Findings
    entries, not a right-dock inspector): **CRAFT-011 Gutter-Risk** (context/speaker/disclosure/source
    trapped across a boundary), **CRAFT-024 Warp** (form bending meaning — crop reverses emphasis,
    order changes causality), **PRESS-005 Channel-Separation**. Each reports difference/risk, never a
    score.
- **False friend to flag:** the Atlas's **LIB-032 "Creative Shelf" / LIB-029 "Living Finding Aid" /
  CMP-015** are **NOT** this bottom shelf — they are a *library/corpus browse* surface (cross-document
  neighbours, series, finding aids), which belongs to the Navigator/left, not the bottom. Don't let
  the shared word "shelf" merge them.

**Net:** the Atlas doesn't change the earlier verdict (bottom = timeline + index + honest checks). It
enriches the **Timeline** side — the **Rundown** above all — and adds a few honest **Findings** ideas,
while its own rejection rules reinforce that any positional *measure* stays honest: the exact ADR-0004
line the register-side gated items already hit.

---

**Bottom line for the owner.** The honest, standards-grounded read is that our bottom shelf is
half-right: the **Timeline** belongs there (our runtime earns it), but the **sentence-Rhythm strip
has no precedent** and the **anchored marks deserve their own Final-Cut-style Index** instead of
being jumbled into the checks list. The highest-return work is therefore *restructuring what's there*
(Index + demote Rhythm + settle the checks fork), and only then adding new occupants — the cheapest
and most on-audience of which are the deterministic checks (FR-U272, FR-U246). Everything here is a
candidate list, not a plan; each item still needs your word and an ADR, and its `FR-U###` row moves
only when it ships.
