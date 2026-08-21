# Bottom-shelf candidates — unbuilt features that belong in the Shelf

_Analysis, 2026-08-21. **This file schedules nothing and authorizes nothing.**_
_`roadmap.md` owns sequence, `NOW.md` owns the stop boundary, the ADRs own decisions,
and [`FEATURE-REGISTER.md`](../FEATURE-REGISTER.md) owns each `FR-U###` identity. This is a
`reference/` view (evidence, not authority): it re-reads the register's already-existing
unbuilt rows through ONE lens — "does it fit ADR 0013's bottom shelf?" — and sorts the fits by
effort and return. Adopting any of them still needs the owner and an ADR. **No register row was
added or moved to make this file** — every row below already exists in the register; nothing here
invents a feature._

---

## What "the bottom shelf" is, and the fit test

From **ADR 0013** (the workspace law), the **bottom shelf** is container 3 of five:

> **Bottom shelf** (≤2 tabs): things positioned ALONG the piece, and jumpable findings lists.
> Tabs now: **Findings** (all writing checks, one filterable list, click-to-jump — VS Code
> Problems) · **Rhythm** (the strip; grows into Timeline lanes: threads, promises, reels, held
> beats, curves).

So a feature **fits the bottom shelf** when it is one of exactly two shapes:

1. **A jumpable check** — a plain, honest observation about a *place* in the piece, arriving as a
   row (or a filter category) in **Findings**. Never a grade, score or verdict (ADR 0004).
2. **A positional reading** — something that runs ALONG the length of the piece, arriving as a
   lane (or a second strip) in **Rhythm/Timeline**.

**The two-tab budget is already spent (Findings + Rhythm).** That is not a blocker — it is the
whole point of the design (`Shelf.tsx` header comment): "a new reading of the piece arrives as a
row or a category inside an existing tab, never as a third tab." So every candidate below lands as
**a Findings check/category** or **a Timeline lane** — nothing here asks for a third tab.

## How cheap each shape is (grounded in the code, not guessed)

I read the real seams before ranking effort:

- **A new deterministic Findings check** = add one member to `CheckId` and one pure function in
  [`packages/core/src/checks.ts`](../../../packages/core/src/checks.ts), plus a label in
  `FindingsPanel.tsx`'s `CHECK_LABELS`. **Zero new UI** — it inherits Run / filter chips / count /
  click-to-jump for free. This is the cheapest thing the studio can add. **(effort: S)**
- **A new Findings *category*** (the shape comments / shot-rows / promises already use) = a prop
  plus a render block in `FindingsPanel.tsx`, and — if it marks the manuscript — a voice on the
  marks ladder (ADR 0028/0054) over the existing anchored-record substrate. **(effort: M)**
- **A new positional Timeline lane** = add one member to the `TimelineLane` union in
  [`packages/core/src/types.ts`](../../../packages/core/src/types.ts), have a Format declare it in
  pack data (ADR 0002), and add a render branch in `TimelineLanes.tsx`. Data-declared. **(effort: M)**
- **A curve/heatmap lane or anything semantic** = as above PLUS a *measure*, and that measure is
  where the standing laws bite (ADR 0004 no-fake-scores; the no-AI rule; ADR 0015 proxy validity).
  Usually blocked on an owner decision before a line is written. **(effort: L / gated)**

---

## Group 1 — Easy (S): deterministic Findings checks. Honest, no gate. ROI order.

These are pure, regex-only heuristics in the shape `checks.ts` already ships seven of. Each is a
few hours of core + a label, fully covered by the existing Findings UI.

| # | Row | Disposition | On the shelf it is… | Why the ROI | Flags |
|---|-----|-------------|---------------------|-------------|-------|
| 1 | **FR-U272** (inspector half only) — Invisible-character / hidden-control-char sweep | candidate (later bucket) | A Findings check: one jumpable row per no-break space, zero-width joiner, or stray bidi control | **Highest.** Cheapest possible (one check), pure fact (zero ADR-0004 risk), and it closes the studio's *own* named debt — the deferred no-break-space finding (`FR-U272`; OPEN-QUESTIONS). Everyone who pastes from the web/Docs injects these, and they silently break captions, CSV exports and Find. | Build only the **inspector**; the full `FR-U272` Arabic-editing program (cursive-join-safe styling, palette aliases) is a separate, larger thing. |
| 2 | **FR-U246** — Deterministic spoken-form checks | candidate | A small family of Findings checks: numeral-reading ambiguity ("1999" = year or count?), tongue-twister consonant clusters, repeated-word proximity | **High.** Zero-AI, honest, and dead-centre for the studio's core audience (text that will be *performed aloud*). The union note says it "would fit the Passes panel exactly." | Ship the checks whose rule is language-independent; anything needing Arabic phonetics data is out until sourced (same caveat class as B8). |
| 3 | **FR-U271** (consistency half only) — Digit / date convention check | candidate | A Findings check: flag mixed digit families (Western `2024` beside Arabic-Indic `٢٠٢٤`) or mixed calendars in one script | **Med-high (bilingual), med overall.** Cheap, honest, and serves the EN/AR edge directly — a real consistency slip a spoken script suffers from. | The full *profile system* (per-role Hijri/dual dating) is a Preferences feature, not a shelf one — only the **sweep** is S-tier. |
| 4 | **FR-U026** — Told-vs-shown sweep | candidate | A Findings check: heuristic telling-markers ("he felt", abstract-state verbs), same machinery as filler-words | **Medium.** Cheap, but it is a craft heuristic that leans narrative/fiction and can read as judgy for a broad video-creator audience — lower broad relevance than 1–3. | Must stay "noticed, not graded" (ADR 0004). The full SHOWN/HEARD/TOLD channel-mix readout is explicitly *not* this. |

## Group 2 — Medium (M): positional lanes / a Findings category with a canvas voice. ROI order.

Each is data-declared or reuses the anchored-record + marks-ladder substrate the studio already
has (ADR 0028/0054), so none is a from-scratch build — but each adds a lane or a mark, not just a
list row.

| # | Row | Disposition | On the shelf it is… | Why the ROI | Flags |
|---|-----|-------------|---------------------|-------------|-------|
| 5 | **FR-U018** — Breath Marks / chapter-break gap | candidate | A Findings row ("no break for ~8 min at X") — that half is actually S — plus an optional positional cue on the Timeline/canvas | **Top of M.** Fully deterministic: runtime accumulated since the last section break, at the pace the studio already computes (`sectionPlayableRuntimeMinutes`). Genuinely useful for read-aloud pacing; honest. **Build it with #2** — its "breath length per unit" overlaps FR-U246. | — |
| 6 | **FR-U090** — Cut-ability marks | candidate | A new Findings category + canvas mark: writer flags where an editor could cut, or flags a span "don't cut" | **Medium.** Reuses the exact anchored-record + marks-ladder substrate shot-rows/screen-notes ride. The *writer's-own-mark* half is honest and cheap-ish; a *heuristic* "natural cut point" half risks feeling arbitrary. Conceptual overlap with Cuts/Shorts. | Keep it the writer's mark, not the app's judgment. |
| 7 | **FR-U186** — Dated-events Timeline lane | candidate | A real Rhythm lane: deterministically-extracted dates placed along the piece | **Med-low.** True lane fit, but narrower audience (history/factual pieces) and it needs a date-extractor (shared with FR-U271 / FR-U161). | RESERVED-ROI for a history show; not the broad wedge. |
| 8 | **FR-U160** — Argument-skeleton lane | candidate | The "factual-show analogue of the Promises lane" — a structural lane of claim→evidence links | **Bottom of M / smallest L.** Shelf-native in shape, but needs the writer to mark argument structure (or heuristic extraction), so it is the largest of this group. | Overlaps the claims-ledger family (FR-U161, which is behind a product-split gate). |

## Group 3 — Blocked (L): the most shelf-*shaped* ideas, stopped by a standing law

These are, ironically, the most "shelf-native" of all — curves and heatmaps running along the
piece — and that is exactly why they are gated: a positional *measure* is where ADR 0004
(no fake scores), the no-AI rule, and ADR 0015 (proxy validity) bite. Each needs an **owner
decision first**, so ROI-now is low however attractive the shape.

| Row | Disposition | What it would be | Why it is blocked now |
|-----|-------------|------------------|-----------------------|
| **FR-U079** — Surprisal channel | owner-decision | A curve lane: per-token "surprise" as a reading-effort proxy | Needs a language model → the single **highest fake-score risk** in the whole inventory (its own reconciliation note). No-AI + ADR 0015. |
| **FR-U102** — Attention / deletion / flinch maps | owner-decision | Heatmap lanes along the piece | The deletion half already **is** the Cuts tray; the attention/flinch half is a fake metric (ADR 0004). |
| **FR-U073** — Divergence map of N minds | owner-decision | A lane of where readers would diverge | AI reader-simulation. Reader-simulator boundary. |
| **FR-U088** — Eye/Ear desync | candidate | Two aligned streams: seen vs heard | Needs the *visual* stream + judgment; not deterministic. |
| **FR-U035** — Texture stats | owner-decision | A Rhythm-adjacent readout | Carries a concreteness/"altitude" **score** (ADR 0004); its repeated-words half already shipped as the echo check. |
| **FR-U050 / FR-U052** — Grease-pencil flags + end-of-read report | candidate | Flags dropped at a playhead; a post-read summary | Need a Play/read-aloud session, audio capture and a Journal that don't exist — and recording is **post**-production (out of the studio's place). |

### Findings-shaped but deliberately refused (named so they aren't re-proposed)

- **FR-U142 — Title-promise vs script-delivery check** — refused (ADR 0024): a "does the title
  match?" verdict needs the fake measure ADR 0004 forbids.
- **FR-U070 semantic echoes**, **FR-U258 close-paraphrase similarity**, **FR-U253 contradiction /
  script-drift flags** — the deterministic halves already exist (echo check, Coverage's
  no-source-linked row); what's left needs embeddings/AI.

---

## If you build in ROI order (honest, buildable-now only)

Ignoring the gated Group 3, the return-ranked shortlist is:

1. **FR-U272 invisible-character sweep** (S) — cheapest, closes a real known bug, zero risk.
2. **FR-U246 deterministic spoken-form checks** (S) — core-audience fit, zero-AI.
3. **FR-U018 breath marks** (S/M) — build with #2; deterministic pacing help.
4. **FR-U271 digit/date consistency check** (S) — cheap, serves the EN/AR edge.
5. **FR-U026 told-vs-shown** (S) — cheap but narrower/craft-y.
6. **FR-U090 cut-ability marks** (M) — honest as a writer's mark; overlaps Cuts.
7. **FR-U186 dated-events lane** (M) — true lane, narrow audience.
8. **FR-U160 argument-skeleton lane** (M) — shelf-native but the heaviest; product-split adjacency.

**Recommended first move:** #1 and #2 (optionally folding #3 in with #2), because all three are
S-tier, pass ADR 0004 cleanly, and serve the broad spoken-script audience the de-personalization
rule points at — not one workflow. That would be one small phase with its own ADR, and it moves the
matching `FR-U###` rows only as each ships (register maintenance rule).
