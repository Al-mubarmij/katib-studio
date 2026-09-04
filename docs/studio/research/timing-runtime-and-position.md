# Timing: user-set pace, per-part duration, and position along a script

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** whether a settable words-a-minute is the norm (CONFIRMED — script timers all compute duration from a chosen WPM with a ~10–20% caveat; the studio's Preferences pace already meets it) and whether a per-element TIME POSITION is a real convention (CONFIRMED strongly — broadcast rundown **front-time/back-time** columns are the literal precedent, plus NLE timeline in-points, YouTube chapter starts and teleprompter remaining-time clocks); the finding that a position is a cumulative sum of durations, that error ACCUMULATES down the list, and that the studio ALREADY derives exactly this for chapters (`derivedChapters`) but confines it to Packaging. Sits beside `../reference/video-script-workflow-research-2026-08-17.md` **R6** (the WPM figures), which it does not repeat. Checked 2026-08-20. **Extended 2026-08-22** for the script-timed preview grounding: reading a front-time BACKWARDS (scrub time → which section) is the same interval-containment shape as `TextTrack.activeCues`, over data the studio's `derivedChapters`/`sectionFrontTimeSeconds` already derive — detail in [Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md).

_Checked 2026-08-20. How teleprompter / scriptwriting / video-production tools estimate
runtime, whether the words-a-minute rate is user-settable, and — the question this entry
was opened for — how they show WHERE along a script (or show) an element falls in time._

This entry sits beside, and does not repeat, the WPM figures already gathered in
`../reference/video-script-workflow-research-2026-08-17.md` **R6** (cited by
`packages/core/src/pace.ts`): the English 140–160 band, the peer-reviewed Arabic
reading-aloud band (~104–142 wpm across Syrian/Jordanian dialects), and the decision that
150 is a defensible English default while no single Arabic number is. Read R6 for the
numbers; read this for the two conventions R6 did not settle — **is a settable pace the
norm** (it confirmed the gap; this confirms the pattern), and **is a per-element time
POSITION a real convention** (R6 covered per-short DURATION only).

## 1. Is a user-settable words-a-minute the norm? — CONFIRMED

Script-timer tools estimate runtime as **word count ÷ a chosen WPM = minutes**, and the
WPM is user-chosen every time — typically a few named presets (Slow / Normal / Fast, about
100 / 130 / 160–180 wpm) or a free field, and always with an explicit accuracy caveat that
a real recorded pace varies ~10–20% from the estimate.

- Teleprompter.works "Script Timer" and Teleprompter.com's script timer both compute
  duration from a selectable pace, presented as presets with a stated margin of error.
  [Script Timer — teleprompter.works](https://teleprompter.works/blog/script-timer/),
  [Free Video Script Timer — Teleprompter.com](https://www.teleprompter.com/tools/script-timer)
- Teleprompter apps expose the pace directly as a **scroll-speed** control, and derive an
  estimated reading time FROM it as you write — the same relationship inverted.
  [Teleprompter Pro — Settings](https://guide.teleprompterpro.com/teleprompter/settings/),
  [How to control scrolling speed — Teleprompter.com](https://www.teleprompter.com/faq/how-can-i-control-the-scrolling-speed-of-the-script-in-teleprompter)

**Verdict:** a settable pace with a labelled-estimate caveat is the universal shape — no
tool hides a single fixed rate. This is exactly the shape ADR 0015's speaking clock and
`targets.ts`'s labelled estimate already use; N6 (ADR 0034) added the missing home for a
studio-wide default pace (`pace.ts` / Preferences ▸ Your pace). **The studio already meets
this convention** — the pace field exists, is persisted, and flows live to most surfaces.

## 2. Is a per-element time POSITION along a script a real convention? — CONFIRMED, strongly

The direct precedent is **broadcast rundown software**, whose entire job is to place every
item of a show on a running clock. Every professional rundown row carries a **duration**
AND a computed **position in time**, in two complementary forms:

- **Front Time** — when each segment STARTS, counted cumulatively DOWN from the show's
  start by summing the estimated durations above it. This is precisely "this item appears
  at ~4:10." **Back Time** — when each segment SHOULD start to end on time, counted UP from
  the out-time. A running total (over / under / on-time) sits with them.
  [Timing 101 — Rundown Creator](https://www.rundowncreator.com/how-it-works/timing-101/),
  [ENPS rundown timing guide](https://manualzz.com/doc/o/nvub2/enps-advanced-user-s-guide-rundown-timing),
  [Rundown Studio — broadcasting](https://rundownstudio.app/broadcasting/),
  [Runsheet](https://www.runsheetapp.tv/)
- The computation is nothing but a **cumulative sum of durations** — start of item N =
  Σ(durations of items 1..N−1). It is deterministic, it is derived (never stored), and it
  re-derives the instant any duration changes.

Three more forms of the same idea, each already familiar to a video creator:

- **NLE timelines** (Premiere, DaVinci Resolve): the timecode ruler gives every clip an
  absolute in-point; position along the timeline is the primary spatial metaphor. Position
  as a time is the native language of the editing surface the script feeds into.
- **YouTube chapters**: a list of cumulative start timestamps (`00:00`, `04:31`, …). **The
  studio ALREADY derives exactly this** — `packages/core/src/packaging.ts` `derivedChapters`
  computes a cumulative `startSeconds` per section from the speaking clock plus held
  silence, with the first always `00:00`. The derivation the owner is asking to generalise
  is already written and shipping; it is confined to the Packaging (YouTube) surface.
- **Teleprompter live clocks** (Teleprompter Pro's "R:" remaining clock, Presentation
  Prompter, Teleprompter.com's Remaining Time, a progress indicator/spotlight): show
  elapsed and remaining time and a progress bar tied to the CURRENT scroll position. This
  is the same "where am I in time" fact in a LIVE, playing form rather than a static
  per-section stamp.
  [Teleprompter Pro — main interface](https://guide.teleprompterpro.com/teleprompter/interface/),
  [Presentation Prompter](https://presentationprompter.com/)

**Verdict:** a per-element running-time position is a well-established professional
convention — strongest and most literal in broadcast rundowns (front-time/back-time), and
also present as timeline in-points, YouTube chapter starts, and teleprompter remaining-time
clocks. It is NOT an invented idea. And it is the SAME cumulative-sum-of-durations
derivation the studio already performs for chapters — so surfacing it more widely reuses an
existing, honest proxy rather than adding a new kind of number.

## Honest limits worth carrying into any design

- **A position is a proxy stacked on a proxy.** Each item's start is the sum of estimated
  durations before it, so estimate error ACCUMULATES down the list — the last item's
  position carries the sum of every earlier item's ~10–20% slack. Rundown tools live with
  this because a rundown is a plan, not a measurement; any position the studio shows must
  carry the same honest label the durations already do (ADR 0004), and probably lean on
  `~`/"about" harder the further down it sits. Broadcast tools accept it; a creator should
  be told it, not sold it.
- **Position needs a spine to sum along.** A rundown has a strict linear order; the
  studio's sections in document order are that spine. A marked Short is one section (or a
  span) IN that order, so its position is well-defined. Anything NOT on the section spine
  (a floating comment, a material) has no natural position and should not be given a false
  one.
- **Held silence counts toward position, not just duration** — `derivedChapters` already
  folds per-section held beats into the cumulative sum, which is correct: silence occupies
  real runtime and pushes everything after it later.

## Found along the way (kept so it is not re-bought)

- Broadcast rundown tools compute status as **over / under / on-time** against a target
  total — a labelled comparison, never a score. This is the same posture as the studio's
  runtime-target readout (`targets.ts`), and a useful precedent if a whole-show target is
  ever wanted beside the per-item positions.
- Rundown "Est. Duration" is explicitly an ESTIMATE column that the running total sums —
  the field is authored, then rolled up. The studio's durations are DERIVED from words
  instead of authored, but the roll-up-to-a-running-total pattern is identical.

## Extended 2026-08-22 — reading a front-time BACKWARDS, for the script-timed preview grounding

This entry confirmed a per-element front-time POSITION; the script-timed preview's scrub
bar needs the INVERSE — given a scrubbed time `T`, which section is "on screen." That
lookup is the same shape the browser already runs for every `<video>` with captions:
`TextTrack.activeCues` compares the current playback position against each cue's
`startTime`/`endTime` and returns whichever cues' intervals contain it — the studio's own
`derivedChapters()` (`packaging.ts:504`) already returns exactly that interval array
(`startSeconds`/`durationSeconds` per section), so the scrub mapping is a scan over data
the studio already derives, not a new number. ADR 0051's `~` honesty convention
(`formatFrontTime`, `packaging.ts:479`) carries over unchanged onto the scrub bar's own
elapsed-time readout. Full mechanism (video.js's `SeekBar`
`percent = currentTime / duration` / `newTime = distance * duration`, and the WebVTT
active-cue model) is in
[Video player controls, scrubbing, and overlay mechanisms](video-player-and-preview-patterns.md#2-scrub--script-mapping--confirmed-mechanism-and-it-is-the-studios-own-arithmetic),
checked 2026-08-22.
