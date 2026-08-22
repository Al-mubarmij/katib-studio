# The studio's time model — instants vs. intervals: a ROOT grounding (2026-08-23)

**What this is.** The durable, on-disk grounding for the owner's observation that
**"anything that has to do with time marks the BEGINNING but not the END of the thing"**
(chapters excepted). Their directive: *"look for the standard solution and known
implementation, don't invent things unnecessarily, and fix the ROOT, don't patch."* This
document (1) states the standard distinction from the KNOWN implementations, (2) inventories
every time-bearing element in the studio with its current model at file:line and its correct
classification, (3) names the ROOT of the recurring "no end," (4) gives the standard-based
ROOT fix and the exact code seam it lands on, and (5) separates honestly what is already
correct from what the real gap is and what the owner must decide first.

**Research base.** New corpus entry
[`research/editorial-time-models-and-markers.md`](../research/editorial-time-models-and-markers.md)
(OTIO, WebVTT/SRT, EDL, DAW markers/regions, broadcast CG, chapters, SponsorBlock — sources
named, checked 2026-08-23). Reuses without re-buying:
[`timing-runtime-and-position.md`](../research/timing-runtime-and-position.md) (front-time
position, CONFIRMED), [`on-screen-text-and-quote-graphics.md`](../research/on-screen-text-and-quote-graphics.md)
and [`video-player-and-preview-patterns.md`](../research/video-player-and-preview-patterns.md) §4
(the 3–7s bounded graphic window). This is the **P7 foundation** — it reconciles with and feeds
[`p7-grounding-2026-08-22.md`](./p7-grounding-2026-08-22.md) (see §4 and §5 below).

---

## 1. The standard distinction, from the known implementations

The universal editorial-time concept is **instant (a point / marker) vs. interval (a region /
span with a real IN and OUT)**. It is a known, standard implementation; the corpus entry carries
the full sourcing. The one fact that decides this whole grounding:

> **OTIO — the industry interchange standard — never stores an end. It stores a `start_time` +
> `duration` (`TimeRange`) and DERIVES the end** (`end_time_exclusive()`), a half-open
> `[start, start+duration)` interval. And it models "point vs. span" as **one object**: a
> `Marker`'s `marked_range.duration.value` is **0 for an instantaneous moment, or > 0 when it
> spans a length of time.**

The rest of the standard agrees, each from its own trade:

| Standard | A POINT is… | An INTERVAL is… | The out is… |
|---|---|---|---|
| **OTIO** | `RationalTime`; `Marker` with `duration 0` | `TimeRange` = `start_time + duration`; `Clip.source_range`; `Gap` | **derived** (`end_time_exclusive`) |
| **WebVTT / SRT** | (cue times are non-decreasing) | a cue: explicit **start AND end**; **gaps allowed** (silence = no cue); cues may overlap | **stored explicitly**, per cue |
| **EDL CMX3600** | — | an event: **source in/out + record in/out** (4 timecodes) | **stored explicitly** |
| **NLE / DAW** | a marker / cue point | a clip / region / loop range (in + out) | **stored explicitly** |
| **Broadcast CG / lower-third** | — | a display window (**3–7s**), comes up and goes down | **authored** (a design choice) |
| **YouTube / podcast chapters** | a chapter **start**; the next start ends it | (the whole clock, partitioned) | **succession** — the correct exception |
| **SponsorBlock** | — | a labeled segment `{start, end, category}` | **stored explicitly** |

**The rule, crisply.** *Points:* a chapter start, a camera CUT, a scrub playhead, a front-time
POSITION, a name's first mention. *Intervals:* a caption cue, a lower-third / quote-card hold, a
shot's coverage, a held silence. **An interval is `{start, duration}` with a derived end; its
duration is either DERIVED from the thing's own extent (a cue's spoken length, a shot's anchored
text span) or AUTHORED where the standard expects a human-set out (a graphic's hold) — but it is
never "implied by whatever comes next."** "Runs until the next one" is legitimate ONLY where the
domain truly partitions the whole clock with no gaps (chapters, contiguous sections, an
always-live camera angle); everywhere else it fabricates an end the standard would have stored.

---

## 2. Complete inventory of every time-bearing element (verified in code, file:line)

Verified against the code at HEAD on branch `timemodel-grounding`, not the summary. `S`=start,
`D`=duration, half-open `[S, S+D)`.

| # | Element | Current time model (file:line) | Correct classification | Verdict |
|---|---|---|---|---|
| 1 | **Chapters** | start-only succession: `derivedChapters` — `startSeconds` cumulative, `durationSeconds = nextStart − start`, last runs to total (`packaging.ts:504-530`) | POINT-succession (partitions whole clock) | **CORRECT** — the owner's exception; = YouTube chapters + OTIO duration-0 markers read as boundaries |
| 2 | **Sections (the spine)** | `sectionWindows` → `{start, duration}` from chapters (`preview.ts:79-87`) | INTERVAL, contiguous (no gaps) | **CORRECT** — sections are spoken wall-to-wall; a section legitimately runs to the next section's start |
| 3 | **Captions (cues)** | each cue `[startSeconds, endSeconds)`; per-cue duration = `runtimeMinutesForText(cue words)`, chained by `frontTimes`; last cue stretched to section end (`preview.ts:278-293`) | INTERVAL, DERIVED end (spoken length) | **MOSTLY CORRECT** — the ONE element that already derives a true per-item out from its own words. Two honest gaps: (a) `frontTimes` packs cues contiguously, so a WebVTT-style **gap over held silence never appears**; (b) the last cue **absorbs the section tail / held-beat silence** rather than ending at its own spoken length |
| 4 | **Lower thirds (on-screen text)** | `graphicOverlays(...,'lower-third')`: `[S, S + GRAPHIC_WINDOW_SECONDS)`, a **FIXED 5s** window; S = anchor's within-section front-time using **`anchor.start` only** (`preview.ts:42, 129-152`) | INTERVAL, should be **AUTHORED** out | **WRONG** — a guessed constant, not a real out; the anchor's own `.end` is discarded |
| 5 | **Quote cards** | same `graphicOverlays(...,'quote-card')`, same fixed 5s (`preview.ts:129-152`) | INTERVAL, should be **AUTHORED** out | **WRONG** — same fixed-window guess |
| 6 | **Camera cuts / angle** | `cameraCutList`: start-only cut points (S = anchor within-section front-time), angle persists until next cut; `activeCameraAt` = last cut ≤ t (`preview.ts:170-207`) | POINT-succession **as a cut list**; but shot COVERAGE is an interval | **CORRECT as a cut list** (a cut is an instant; "until next" is right for a live angle). **Coverage gap:** the shot's own `anchor.start..anchor.end` span is never used |
| 7 | **Frame / footage-type cuts** | `frameCutList`: identical start-only cut model over `footageType` (`preview.ts:226-263`) | POINT-succession as a cut list | **CORRECT as a cut list**; same coverage gap as #6 |
| 8 | **Held beats** | explicit authored `durationSeconds`, added to the section's runtime (`document.ts:232-238`; `deliverables.ts:253`, `previewChapters` `preview.ts:62-76`) | INTERVAL, **AUTHORED** duration | **CORRECT** — the authored-interval model to emulate; already honest (ADR 0017) |
| 9 | **Front time / position** | `frontTimes` → `starts[]` + `totalSeconds` (`runtime.ts:113-123`); `sectionFrontTimeSeconds` (`document.ts`, ADR 0051) | POINT (a start), by design | **CORRECT** — ADR 0051 §3: a position is a point on the section spine; floating things get none deliberately |
| 10 | **Preview scrub / playhead** | `seekPercent`/`seekTimeFromPercent` (`preview.ts:45-53`); `sectionAtFrontTime` half-open containment (`packaging.ts:550-562`); `activeCaptionCues`/`activeCameraAt`/`activeFrameKindAt` read intervals by containment | POINT (currentSeconds) | **CORRECT** — a playhead is inherently an instant; it already reads intervals via half-open containment (the OTIO `end_time_exclusive` shape) |
| 11 | **Marked-short duration** | one section = `sectionPlayableRuntimeMinutes` + its front-time position (ADR 0051 §4) | INTERVAL (start + own duration) | **CORRECT** |
| 12 | **Pronunciation anchor** | optional `RangeAnchor` (text `start..end`), NOT timed; a reference-list / first-mention entry (`documentDeliverables.ts:184-220`) | POINT reference (first mention), not a timed span | **CORRECT** — no time model needed (a guide list / inline point) |
| 13 | **Do-not-translate, comments, material links** | `RangeAnchor` text ranges, never timed (`document.ts:243-266`, `documentDeliverables.ts:270-273`) | non-timed text ranges | **CORRECT** — outside the time model entirely |
| 14 | **Reading / speaking clocks (two clocks)** | totals, `runtimeMinutesForText`/`formatRuntime` (`runtime.ts`, ADR 0015) | duration total, not positioned | **CORRECT** — real numbers, not proxies (ADR 0015) |
| 15 | **Delivery / breath / emphasis / cue marks** | **not built** (P7; `p7-grounding-2026-08-22.md` Feature C) | pause/breath = POINT (injects silence, like a mini held-beat); emphasis = text SPAN; cue = a comment | **PENDING** — classify at build; see §5 |

**The verdict on "wrongly start-only today."** Of the timed elements, the genuinely wrong ones
are a **short list of two concepts**: the **graphic hold** (#4 lower-third and #5 quote-card, which
share the ONE deriver `graphicOverlays` and its fixed `GRAPHIC_WINDOW_SECONDS`) and **shot
coverage** (#6/#7, whose interval extent is discarded in favour of a cut point). Everything else is
either a point that is correctly a point (chapters, cuts, position, playhead, pronunciation), an
interval already derived honestly (captions), an authored interval already correct (held beats), or
a contiguous succession that legitimately has no gaps (sections). The owner's instinct is right and
also **narrower than it looks** — the fix is not "everything is broken," it is "two things guess an
end because there is no shared way to hold one."

---

## 3. The ROOT — why "no end" recurs

**`frontTimes` (`runtime.ts:113-123`) is a starts-only spine.** It takes a list of durations and
returns `{ starts: number[]; totalSeconds }` — cumulative START seconds and a grand total. It emits
**no ends at all.** It is the studio's `RationalTime`-equivalent (it produces points on a clock),
but the studio has **no `TimeRange`-equivalent** — no first-class interval type carrying a start
and a duration with a derived end.

Because the spine models only starts, **every consumer that needs an end re-derives one ad hoc, by
a different rule each time:**

- chapters: end = the next section's start (`packaging.ts:520`) — succession
- sections: `sectionWindows` duration = the chapter gap (`preview.ts:84`) — succession
- captions: end = the next cue's cumulative start (`preview.ts:291`) — reading time
- graphics: end = `start + GRAPHIC_WINDOW_SECONDS` (`preview.ts:147`) — a **fixed guessed constant**
- camera / frame: **no end** — the value persists until the next cut (`preview.ts:200, 256`)

Five consumers, four different end-rules, one of them a hardcoded 5. There is no single shared
INTERVAL concept for any of them to reuse, so "the end is implied or guessed" is not five separate
oversights — it is the **direct, structural consequence of a starts-only spine with no interval
primitive above it.**

And the twist that proves it is a modelling gap, not a data gap: **the DATA already carries the
end.** Every anchor is a `DurableTextRange` with both `start` AND `end` (`textRange.ts:6-14`), so a
lower third and a shot each already know the exact text span they cover. But the time model has no
interval type to carry that span into, so at each site the anchor is collapsed to `anchor.start`
(`withinSectionSeconds`, `preview.ts:112-120`, takes an offset, never a range) and an end is
re-invented. **The end exists in the data and is thrown away at the time boundary** — because there
is nowhere in the time model to put it. That is the root.

Contrast OTIO exactly: OTIO's atom is `TimeRange(start, duration)`, every timed object is expressed
in it, and the end is a derived method that never competes with a stored field. The studio has the
points and is missing the interval.

---

## 4. The standard-based ROOT fix (not a per-overlay patch)

**One consistent model: an OTIO-shaped interval primitive, applied wherever the standard says
INTERVAL; markers stay points.**

### 4a. Add the missing primitive (the seam is `runtime.ts`, beside `frontTimes`)

Introduce a single interval type in core — OTIO `TimeRange`-shaped:

```
interface TimeSpanSeconds { start: number; duration: number }   // end = start + duration, half-open
```

with a derived-end helper and the half-open containment that **already exists** promoted onto it:
`sectionAtFrontTime` (`packaging.ts:550`) and `isActiveAt` (`preview.ts:98`) are already the
`[start, start+duration)` / `end_time_exclusive` test — they become the interval type's own
`contains(t)`. No new clock, no second formula (ADR 0051): the primitive holds the numbers
`frontTimes` already produces; it just holds a duration beside each start instead of discarding it.

### 4b. Markers stay points — do NOT "fix" them

Chapters (#1), camera/frame cuts (#6/#7), the front-time position (#9), the scrub playhead (#10)
are **correctly points** — a cut and a chapter boundary are instants (OTIO's duration-0 marker),
and succession is the right model where the domain partitions the whole clock. **The fix must not
touch these.** The ROOT fix is narrow precisely because most of the "start-only" cases are start-only
on purpose.

### 4c. Intervals get a real out, sourced by what is honest

- **DERIVED out — where the thing's own extent is the honest end.** Generalise
  `withinSectionSeconds(body, offset, wpm, dur)` (`preview.ts:112`) from "offset → seconds" to
  "range → span": `spanWithinSection(body, anchor.start, anchor.end, wpm)` returns
  `{ start, duration }`, where `duration` is the spoken length of `body.slice(anchor.start,
  anchor.end)` — the **exact arithmetic already there**, applied to the anchor's real range instead
  of only its start. This is the fix for **shot coverage** (#6/#7 as coverage): a shot covers exactly
  the spoken time of the words it is anchored to — zero guessing, and it reuses `runtimeMinutesForText`
  (ADR 0051's "never a second formula"). A coverage reader mirrors `cameraCutList` and returns each
  shot's coverage `TimeSpanSeconds`; it is the input the P7 exposure grid / rundown wants.
- **AUTHORED out — where the standard expects a human-set out.** A lower third's hold and a quote
  card's hold are **design choices, not spoken-time facts** — the corpus (and `preview.ts:37-42`'s
  own comment) is explicit that *no source ties a graphic's duration to how many words its anchor
  spans.* So the honest fix is an **authored hold**, the same shape as `HeldBeat.durationSeconds`
  (ADR 0017, the studio's proven authored-duration precedent): an optional `holdSeconds` on
  `ScreenNote` (`documentDeliverables.ts:141`), absent-when-unset (residue-free, exactly like
  `delivery?` / `quoteText?`), defaulting to a **pack-declared** default hold — which **retires the
  hardcoded `GRAPHIC_WINDOW_SECONDS`** (`preview.ts:42`) in favour of DATA per project type (ADR
  0002). `graphicOverlays` reads `note.holdSeconds ?? profile.defaultGraphicHoldSeconds` instead of
  the constant.

### 4d. Where the fix lands (the code seam), and what it removes

| Seam | Change | Removes |
|---|---|---|
| `packages/core/src/runtime.ts` | add `TimeSpanSeconds` + derived-end/`contains` helper beside `frontTimes` | the absence of any interval type |
| `apps/studio/src/pages/editor/preview.ts` | `withinSectionSeconds` → `spanWithinSection` (range, not offset); `graphicOverlays` reads authored/pack hold; a `shotCoverage` reader mirroring `cameraCutList` | the fixed `GRAPHIC_WINDOW_SECONDS`; the discard of `anchor.end` |
| `packages/core/src/documentDeliverables.ts` | optional `holdSeconds?` on `ScreenNote` (residue-free); travels the anchored-record lifecycle it already has (Cut slice/restore `:1088-1166`, `.ktb` remint, reanchor) | the guess as the only possible hold |
| `packages/packs` (`formats.ts` / deliverables profile) | `defaultGraphicHoldSeconds` (per-Format, optionally per-kind) as DATA | the hardcoded constant, per ADR 0002 |
| captions (`preview.ts:278-293`) | optionally emit a **gap** over declared held silence rather than stretching the last cue to section end | the wall-to-wall tail absorbing silence |

**Why this is ROOT, not patch.** Today three sites invent an end three ways. After the fix there is
ONE interval concept: a start plus a duration whose source is a stated choice (derived-from-extent or
authored-with-default), and a derived half-open end that the playhead already reads by containment.
The fixed 5-second constant and the "until-next graphic" both disappear into that one model instead
of being each nudged in place.

### 4e. Reconciliation with the P7 grounding

[`p7-grounding-2026-08-22.md`](./p7-grounding-2026-08-22.md) already routes overlay timing, coverage,
and delivery marks through these same files. This grounding gives P7 the **primitive those lanes
should build on** rather than each re-deriving an end:

- **P7 Feature A (rundown)** front-time column is unchanged (a point / position, correct). Its
  "linked assets" and any coverage readout consume the new `spanWithinSection` coverage reader.
- **P7 Feature B (exposure grid)** — a per-span "ready / reusable-hold / not-yet-made" cell is a
  labeled interval (SponsorBlock-shaped); the shared `TimeSpanSeconds` is its natural cell key.
- **P7 Feature C (delivery marks)** — P7's own C2 finding (build as a span/point `TextMark`, NOT a
  sixth anchored record) is **consistent with this grounding**: a **pause/breath is a POINT that
  injects a small authored silence** (an instant with a duration, exactly OTIO's duration-carrying
  marker, and mechanically the same as a `HeldBeat`); **emphasis is a text SPAN**; **cue is a
  comment**. Whether a pause's silence enters the clock is an owner decision (§5).

---

## 5. Honesty — what is correct, what the real gap is, what constrains the fix, what the owner decides

### Already CORRECT — must NOT change

- **Chapters** (#1) — start-only succession is the standard (YouTube chapters, OTIO duration-0
  markers as boundaries); the owner's stated exception, and right.
- **The two clocks** (#14, ADR 0015) — real reading/speaking numbers, not proxies; untouched.
- **Held-beat authored durations** (#8, ADR 0017) — the authored-interval model the graphic fix
  emulates; already honest.
- **Camera / frame CUT succession** (#6/#7) where it is genuinely a cut list — a cut is an instant,
  a live angle persists; correct. (Only the *coverage* reading is added beside it, not instead.)
- **Captions' per-cue reading-time interval** (#3) — already derives a true out from the cue's own
  words; the model to generalise FROM, not to rewrite.
- **Front-time position as a point** (#9, ADR 0051 §3) and **the playhead** (#10) — inherently
  instants; the playhead already reads intervals by half-open containment.

### The real GAP (two concrete things)

1. **Graphic out-points** — lower thirds and quote cards use a fixed `GRAPHIC_WINDOW_SECONDS = 5`
   guess (`preview.ts:42`) instead of a real (authored) out.
2. **Shot coverage** — a shot's anchored text span (`anchor.start..anchor.end`) is discarded; the
   shot is modelled only as a cut point, so "is this passage covered?" cannot be read.

### Honesty rules that CONSTRAIN the fix

- **ADR 0004 (no fake precision).** A DERIVED out (coverage) is still an estimate → carries the
  `~` label. An AUTHORED out (a hold the writer set) is a fact → no `~`. Never dress a guessed hold
  as a measurement, and specifically **do NOT derive a graphic's hold from word count** — the
  corpus and `preview.ts:37-42` both say no source ties the two; that is why graphics get an
  AUTHORED out, not a derived one.
- **ADR 0015 (one clock) / ADR 0051 (never a second formula).** The derived out MUST reuse
  `runtimeMinutesForText` / `frontTimes` (via `spanWithinSection`), never a new duration formula.
- **ADR 0051 §3 (section-granular limit).** Front time is section-spine; within-section positioning
  is already an ADR 0074 estimate (`withinSectionSeconds`) and is rougher the further in — a coverage
  span derived within a section inherits that roughness and is labelled an estimate.
- **The `~` labelling** (`formatFrontTime`, `packaging.ts:479`) — any derived interval endpoint shown
  to the writer carries the same `~`.
- **Pre-production identity.** "Coverage" means "is there a PLAN (a shot row) spanning this passage,"
  never "is there real footage." No capture, no measured take.

### What the OWNER must decide before build

1. **Authored vs. derived, per element.** Recommendation: **graphics (lower third, quote card) →
   AUTHORED hold with a pack default** (matches broadcast CG + held-beats; a hold is a design
   choice); **shot coverage → DERIVED from the anchor span** (honest, zero new data). Confirm.
2. **The default graphic hold value(s).** Keep 5s but move it from a hardcoded constant to pack
   DATA (ADR 0002) — and decide **one default or per-kind** (a name card and a quote card may hold
   for different lengths).
3. **Captions and gaps.** Should captions emit a **gap over declared held silence** (WebVTT
   gaps-allowed) instead of the last cue absorbing the tail? Recommendation: yes.
4. **Coverage now or with P7.** Does the derived shot-coverage interval surface as a visible reading
   (an exposure lane / coverage view) now, or wait for P7's exposure grid (Feature B)? It is the P7
   seam either way.
5. **Does a pause/breath delivery mark (P7) inject real silence into the clock** (like a held beat,
   making it a timed interval) or is it display-only on the teleprompter? Decides whether P7's pause
   mark is a point-with-duration or a pure decoration.

### Risk

- **Scope, honestly.** The primitive touches core (`runtime.ts`), the preview derivers, the
  `ScreenNote` model (+ `.ktb`, + Cut/restore, + remint), and pack data — a real build, not a
  one-liner. But that is the ROOT fix the owner asked for; patching each overlay in place is exactly
  what "fix the root, don't patch" forbids. The marginal cost is kept small by P7's own C2 lesson:
  the authored hold is **one optional numeric field on the existing `ScreenNote` record** (which
  already has the full anchored-record lifecycle), not a new record family — the `delivery?` /
  `quoteText?` fields already proved this exact residue-free pattern.
- **False-precision risk on graphics.** Deriving a graphic hold from word count would manufacture a
  "up for exactly 4.2s" that no standard supports — the reason graphics are AUTHORED, not derived.
- **Migration.** `holdSeconds` optional-absent = no on-disk rewrite; read-time default, the repo's
  standing residue-free convention.
- **Over-reach.** The temptation is to "regularise" sections/chapters/cuts into the new interval
  type and lose the succession that is correct there. The fix is narrow: add the primitive, use it
  for graphic holds and shot coverage, and leave every correct point and every correct succession
  alone.
