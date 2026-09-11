# ADR 0078 — The time model gets one interval primitive: graphic hold authored, shot coverage derived, caption gaps

- Status: accepted
- Date: 2026-08-23
- Phase: the P7 foundation, landed early (see `roadmap.md`). Not a P7 feature itself —
  the shared time primitive P7's rundown / exposure grid / delivery marks build ON.
- Grounding: `reference/time-model-grounding-2026-08-23.md` (the durable ROOT grounding —
  §2 inventory, §3 root, §4 fix, §5 honesty) and its corpus entry
  `research/editorial-time-models-and-markers.md` (OTIO, WebVTT/SRT, EDL, DAW, broadcast
  CG, chapters, SponsorBlock — checked 2026-08-23). Reconciles with
  `docs/_archive/2026-09-11/p7-grounding-2026-08-22.md`, archived 2026-09-11 (its 2026-08-23 twin is current) §C2.
- Relates: builds on ADR 0051 (front time is a point, never a second formula), ADR 0015
  (one clock), ADR 0017 (the authored-duration precedent — held beats), ADR 0002
  (availability/config is pack data), ADR 0004 (no fake precision), ADR 0074 (the
  script-timed Preview lens), ADR 0025/0058 (the anchored-record lifecycle a screen note
  already has), ADR 0008 (tolerant, residue-free reads).

## Context

The owner observed that **"anything that has to do with time marks the BEGINNING but not
the END of the thing"** (chapters excepted), and directed: *"look for the standard
solution and known implementation, don't invent things unnecessarily, and fix the ROOT,
don't patch,"* and — sharpening scope — *"if something is implemented in a non-standard
way it must be fixed as part of this solution; 'works' does not mean 'good'."*

**The standard.** Editorial time is universally split into **instants (points/markers)**
and **intervals (regions/spans with a real IN and OUT)**. The interchange standard OTIO
never stores an end: it stores `start_time + duration` (`TimeRange`) and DERIVES the end
(`end_time_exclusive()`), a half-open `[start, start+duration)` interval, and it models
"point vs. span" as one object — a `Marker`'s range has duration 0 for an instant, > 0 for
a span. WebVTT gives every caption cue a real out and ALLOWS GAPS (silence = no cue, not a
lingering one). Broadcast CG holds a lower third for an AUTHORED window (3–7s). Chapters
are the one legitimate succession (they partition the whole clock with no gaps).

**The ROOT (grounding §3).** `frontTimes` (`packages/core/src/runtime.ts`) is a
**starts-only spine** — it emits cumulative START seconds and a total, no ends. It is the
studio's `RationalTime`-equivalent, but the studio had **no `TimeRange`-equivalent**: no
first-class interval type carrying a start and a duration with a derived end. So every
consumer that needed an end re-invented one a different way — chapters/sections by
succession, captions by reading time, **graphics by a hardcoded `GRAPHIC_WINDOW_SECONDS = 5`
guess**, camera/frame by "no end, persist until the next cut." The twist proving it a
modelling gap, not a data gap: every anchor is a `DurableTextRange` with both `start` AND
`end`, so a lower third and a shot each already knew their exact text span — but there was
nowhere in the time model to put a span, so each site collapsed the anchor to `anchor.start`
and re-invented an end. **The end existed in the data and was thrown away at the time
boundary.**

The grounding's honest verdict: the owner's instinct is right AND narrower than it looks.
Most "start-only" cases are start-only ON PURPOSE (chapters, cuts, position, playhead are
correctly points; sections are a legitimate contiguous succession; captions already derive
a true per-cue out; held beats are already an authored interval). The genuinely wrong ones
are a short list: the **graphic hold** (lower third + quote card, sharing one deriver and a
fixed constant) and **shot coverage** (the shot's own anchored span discarded in favour of
a cut point). Per the owner's "works≠standard" sharpening, the **caption tail** — the last
cue stretched to the section end, absorbing held-beat silence — is the third fix.

## Decision

**Add the one missing primitive; use it where the standard says INTERVAL; leave every
correct point and correct succession alone.**

### 1. The interval primitive (grounding §4a)

`TimeSpanSeconds { start: number; duration: number }` in `packages/core/src/runtime.ts`,
beside `frontTimes`, OTIO `TimeRange`-shaped: the end is DERIVED (`spanEndSeconds` =
`start + duration`), never stored, and `spanContains(span, t)` is the half-open
`[start, start+duration)` test — the SAME containment already written in `sectionAtFrontTime`
(`packaging.ts`) and the preview's `isActiveAt`, promoted onto the type. **No new clock, no
second duration formula** (ADR 0015 / ADR 0051): it only holds numbers `frontTimes` /
`runtimeMinutesForText` already produce, keeping a duration beside each start instead of
discarding it.

### 2. Graphic hold → AUTHORED, defaulting to pack data (grounding §4c/§4d)

A lower third's and a quote card's hold are DESIGN CHOICES, not spoken-time facts — no
source ties a graphic's duration to how many words its anchor spans. So:

- **`ScreenNote.holdSeconds?`** (`documentDeliverables.ts`): an optional authored hold, the
  same shape as `HeldBeat.durationSeconds` (ADR 0017), residue-free and absent-when-unset,
  **exactly mirroring the `delivery?` / `quoteText?` optional-field pattern**. Applies to
  both kinds. Its own numeric setter `setScreenNoteHold` (null / non-positive / non-finite
  clears the key), plus the document-level `setScreenNoteHoldSeconds`.
- **`DeliverablesProfile.defaultGraphicHoldSeconds`** (`packs/deliverableSpecs.ts`): the
  default, **pack DATA per project type** (ADR 0002). The value stays 5, but it is data now.
- **`GRAPHIC_WINDOW_SECONDS` is RETIRED** (`preview.ts`). `graphicOverlays` now takes the
  profile and reads `note.holdSeconds ?? profile.defaultGraphicHoldSeconds` (a private
  `GRAPHIC_HOLD_FALLBACK_SECONDS = 5` guards only the degenerate null-profile pure call, the
  same posture as `captionRules` falling back to 42 without a profile).
- **Lifecycle.** `holdSeconds` rides the ScreenNote's full anchored-record lifecycle it
  already has — `.ktb` validate/serialize (read strictly, like a held beat's `durationSeconds`;
  serialize is JSON, so it writes automatically), Cut slice/restore (`structuredClone`),
  Duplicate/import re-mint (`remapDeliverables`, spread), reanchor (`reanchorScreenNotes`,
  spread). Only the two field-by-field reconstructors (`readScreenNotes`, `ktb.ts`
  `parseDeliverables`) needed an explicit read; every clone/spread path carries it for free.
- **A small authored-hold UI** in `ScreenNotesView.tsx`: a numeric seconds input, its shape
  transcribed from the shipped Held Beat "Duration in seconds" input (`InspectorTab.tsx`) —
  `type="number"`, decimal input mode, LTR — not invented. Blank uses the pack default; a
  set value is an authored fact (no `~`). The blank-state hint renders only while blank
  (a genuine conditional, not standing prose).

### 3. Shot coverage → DERIVED (grounding §4c)

`spanWithinSection(body, start, end, wpm, sectionDur)` (`preview.ts`) generalises
`withinSectionSeconds` from "offset → start second" to "range → span": start is
`runtimeMinutesForText` of the text BEFORE the range, duration is the spoken length of
`body.slice(start, end)` — the **exact arithmetic already there** (`runtimeMinutesForText`),
applied to the anchor's real range. `withinSectionSeconds` is now `spanWithinSection(...).start`,
so there is ONE within-section arithmetic. A new `shotCoverage` reader mirrors `cameraCutList`
and returns each shot's coverage `TimeSpanSeconds`, ordered by front time — the input the P7
exposure grid / rundown wants. **This is an ESTIMATE** (ADR 0004 / ADR 0074): any endpoint
shown to the writer carries `~`. **The camera/frame CUT successions are UNTOUCHED** (grounding
§4b/§5 mark them correct) — coverage is added BESIDE the cut lists, not instead of them.

### 4. Captions → real gaps (grounding §4d, the owner's "works≠standard" item)

`captionCuesWithTiming` (`preview.ts`): the **last cue ends at its own spoken length**
instead of stretching to the section's end, so a section's held silence (its clock is spoken
length PLUS the writer's held beats) becomes an honest **caption-free GAP at the tail** — the
WebVTT standard (silence is no cue). Consecutive cues stay contiguous (each ends where the
next STARTS — `frontTimes` floors starts to whole seconds, so anchoring to the next start is
what keeps two cues from overlapping; ending the non-last cue at its own exact spoken length
instead would overlap the floored next start). Only the tail-absorption is removed; no new
timing is invented, and the exported caption file is untimed and unaffected.

## What must NOT change (grounding §4b/§5)

Chapters, camera/frame CUT successions, the front-time position, the scrub playhead, held
beats, sections' contiguous succession, the two clocks, captions' per-cue reading-time
derivation — all correct, all left alone. The primitive is ADDED; the correct points and
correct successions are not "regularised" into it.

## Honesty constraints held

- **ADR 0004:** derived coverage keeps `~`; an authored hold is a fact, no `~`. A graphic's
  hold is NEVER derived from word count.
- **ADR 0015 / ADR 0051:** every derived duration reuses `runtimeMinutesForText` / `frontTimes`
  via `spanWithinSection`; no second formula.
- **Migration (ADR 0008):** `holdSeconds` absent = no on-disk rewrite; read-time default,
  residue-free.

## Found along the way (fixed in the same commit)

The `.ktb` parse (`parseDeliverables`) reconstructs screen notes field-by-field and was NOT
reading `quoteText` — so a quote card's authored words (ADR 0032 / de-personalization #5)
were written on save but **silently dropped on load**, a latent round-trip data-loss bug
(serialize is JSON and wrote them; only the parse dropped them). Threading `holdSeconds`
through this exact branch surfaced it; both are now read, with a round-trip test for each.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** No new reserved writer-facing noun —
  "Hold on screen (seconds)" is a plain field label, not a Format/lens/reused noun.
- **Patterns (`patterns.test.ts`): unaffected.** The hold input is a plain
  `<input type="number">`, not a hand-rolled control.
- **Precedents (`precedents.test.ts`): unchanged.** `ScreenNotesView.tsx` stays in the
  exceptions table (a pre-rule surface); no new surface file, no `Precedent:` head comment
  added, so no census move. The numeric input transcribes the shipped Held Beat input.
- **Standing prose (`standingProse.test.ts`): green.** The hold hint renders only while the
  field is blank (conditional, not reported); the six declared rows whose lines my edits
  shifted were re-pointed to their new lines in the same commit.
- **`studio:a11y`: green**, no rule disabled.

## PUBLISH_BUILDER_REVISION

**No bump.** Grepped every exporter/publish serializer: the on-screen-text, quote-card and
shot-list artifacts (`deliverableExports.ts`, driven from `publish.ts`) read only the notes'
own words (`primary`/`secondary`/`quoteText`/`scriptCue`), never `holdSeconds`, overlay
timing or cut lists; the caption artifact is UNTIMED by design (ADR 0004), so the caption-gap
retiming is preview-only and changes no exported bytes. `holdSeconds` is residue-free, so a
document with no authored hold serialises identically. `PUBLISH_BUILDER_REVISION` stays
`2026-08-23`.

## Feature Register

Checked. No row moves. The affected capabilities (on-screen text, shot list, preview lens)
are already shipped Bucket-B history; this ADR adds an authored field and two derived readers
to them without changing any `FR-U###` row's disposition. No new register row is warranted
(the primitive and coverage reader are internal seams, not a new writer-facing capability
until P7 surfaces them).

## Consequences

- The studio now has ONE interval concept. The fixed 5-second constant and the
  "until-next graphic" both disappear into it.
- A writer can set how long each graphic holds; blank follows the pack default.
- Held silence at a section's tail shows no caption (a gap), and the last caption no longer
  lingers over it.
- P7's rundown/exposure-grid/delivery-marks build ON `TimeSpanSeconds` and `shotCoverage`
  rather than each re-deriving an end.
- A saved quote card's authored words now survive a `.ktb` round-trip (latent bug fixed).

## Addendum (2026-08-23) — the graphic hold's END also clamps to its own section

**A bug, found and fixed the same day this ADR shipped.** The assessment pass
`reference/overlay-timing-and-shot-list-times-assessment-2026-08-23.md` found that
`graphicOverlays` (§2 above) set `endSeconds: start + hold` with **no clamp to the note's own
section end** — the one interval in `preview.ts` that skipped the clamp `spanWithinSection`
already applies to every DERIVED interval in the same file. A note anchored close enough to
its section's own end (routine for short sections at the pack default 5s hold) kept its
lower third or quote card rendering past the section boundary, over the NEXT section's own
captions, camera cut and frame cut — the owner's report that overlays "don't disappear at the
right time." This is distinct from the honest, already-documented within-section START
estimate (ADR 0074/0051): that is about precision; this was about scope — the overlay was not
merely imprecisely timed, it was actively shown during content it was never authored for.

**Fix:** `endSeconds: Math.min(start + hold, section.start + section.duration)` — one line,
mirroring the clamp `spanWithinSection` already applies four lines above it in the same file.
No data change (`defaultGraphicHoldSeconds` stays pack data, still 5), no granularity change
(the within-section start estimate is untouched). A test in `preview.test.ts` proves an
overlay's `endSeconds` never exceeds its section's end (a long authored hold in a short
section clamps to the section boundary) with a positive control (a hold that fits stays
`start + hold`).

**PUBLISH_BUILDER_REVISION: no bump**, same reasoning as §"PUBLISH_BUILDER_REVISION" above —
grepped every exporter; nothing reads `graphicOverlays` except the (display-only) Preview
lens, `PreviewLens.tsx`. The exported caption artifact is untimed by design and unaffected.
