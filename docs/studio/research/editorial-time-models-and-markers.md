# Editorial time models — instants vs. intervals (markers vs. regions)

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged; the head of the sentence, which the 2026-09-04 move had left behind in the index, rejoined 2026-09-06):** grounds the owner's observation that **"anything that has to do with time marks the BEGINNING but not the END"** (chapters excepted), on the directive "find the standard/known implementation, fix the ROOT, don't patch." **CONFIRMED, strongly and unanimously**, the universal editorial distinction **instant/marker (a point) vs. interval/region (a span with a real IN and OUT)**, from the KNOWN implementations

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the owner's observation that **"anything that has to do with time marks the BEGINNING but not the END"** (chapters excepted), on the directive "find the standard/known implementation, fix the ROOT, don't patch." **CONFIRMED, strongly and unanimously**, the universal editorial distinction **instant/marker (a point) vs. interval/region (a span with a real IN and OUT)**, from the KNOWN implementations. The decisive one: **OTIO — the industry interchange standard — never stores an end; it stores `TimeRange` = `start_time + duration` and DERIVES the end** (`end_time_exclusive()`, half-open `[start, start+duration)`), and models point-vs-span as ONE object — a `Marker`'s `marked_range.duration.value` is **0 for an instant, > 0 for a span** (`RationalTime` = a point, `Gap` = explicit empty time, `Clip.source_range` = a `TimeRange`). Corroborated: **WebVTT/SRT** cues carry explicit start AND end and **gaps are allowed** (silence = no cue; "no end time causes problems"; cues may even overlap) — the direct contrast with a "runs until the next cue" model; **EDL CMX3600** events carry four timecodes (source in/out, record in/out); **DAW/NLE** ship a marker (point) and a region/loop (interval) as distinct kinds; **broadcast CG/lower-thirds** carry an authored 3–7s display window; **YouTube/podcast chapters** are the correct start-only succession exception; **SponsorBlock** segments are `{start, end, category}` ranges. The rule: points stay bare seconds; intervals are `{start, duration}` with a derived end, sourced either DERIVED from the thing's own extent or AUTHORED where the standard expects a human out — never "implied by whatever comes next," which is legitimate only where the domain partitions the whole clock with no gaps. Applied to the studio's own code (full inventory, ROOT, and standard-based fix) in [`../reference/time-model-grounding-2026-08-23.md`](../reference/time-model-grounding-2026-08-23.md): the ROOT is that `frontTimes` (`runtime.ts`) is a **starts-only spine** and each overlay re-derives its own end ad hoc (fixed `GRAPHIC_WINDOW_SECONDS`, until-next camera, reading-time captions) with no shared interval concept, even though every anchor's DATA already carries an `end`; the fix is one OTIO-shaped `{start, duration}` primitive, derived ends for shot coverage and authored ends (retiring the fixed 5s constant to pack DATA) for graphic holds, markers left as points. The P7 foundation; reconciles with [`../../_archive/2026-09-11/p7-grounding-2026-08-22.md`](../../_archive/2026-09-11/p7-grounding-2026-08-22.md). Checked 2026-08-23.

_The one distinction this entry certifies: **a point in time (instant / marker)** versus
**a span of time (interval / region), which carries a real IN and a real OUT**. It is the
universal editorial-time concept, and it is a KNOWN, standard implementation — not something
to invent. Grounded so the studio's own "everything timed marks a START but not an END"
question can be answered against the standard rather than by taste._

**Checked 2026-08-23.** Verdict: **CONFIRMED, strongly and unanimously.** Every editorial-time
standard surveyed distinguishes a point from a span, and each expresses a span as an interval
with a real out — most of them by storing `start + duration` and DERIVING the end, never by
leaving the end implied.

## The known implementations

### OpenTimelineIO (OTIO) — the industry interchange standard for editorial time

OTIO is the Academy Software Foundation's open standard for exchanging editorial timelines
between tools. Its time model is the cleanest published statement of the instant/interval split:

- **`RationalTime`** — an INSTANT. "store a value and rate... `RationalTime(7,24)` to mean frame 7
  at 24 frames per second." A single point on the clock, nothing more.
- **`TimeRange`** — an INTERVAL, stored as **`start_time` (a `RationalTime`) + `duration` (a
  `RationalTime`)**, NOT as start+end. The end is a DERIVED method, never a stored field:
  `end_time_exclusive()` and `end_time_inclusive()` "can be computed." Their own example: "If
  start frame is 10 and duration is 5, then `end_time_exclusive` is 15, because the last time
  with data in this range is 14." The exclusive end is the first sample OUTSIDE the range — a
  **half-open `[start, start+duration)` interval.**
- **`Marker`** — a named annotation ON an item, carrying **`marked_range`, itself a `TimeRange`**.
  The decisive quote: *"The `marked_range.duration.value` may be 0 if the Marker is meant to be
  an instantaneous moment in time, or some other duration if it spans a length of time."* So OTIO
  models "point vs. span" as **the same object with duration 0 vs. duration > 0** — the canonical
  answer to the studio's question.
- **`Gap`** — EXPLICIT empty time between clips ("A fade... represented as a transition to or from
  a `Gap`, which can be 0 duration"). Silence/emptiness is a first-class object with its own
  interval, not the absence of one.
- **`Clip.source_range` / `available_range`** — both `TimeRange`. A clip is intrinsically an
  interval (the trimmed span of media it shows).
- **`Track` / `Stack`** — ordered/​layered containers of the above.

The load-bearing lesson for this studio: **OTIO never stores an end. It stores a duration and
derives the end.** A timeline is a list of intervals whose ends fall out of their starts +
durations, so ranges compose without off-by-one gaps or overlaps. That is the opposite of a model
where each timed thing keeps only a start and every consumer re-invents "how long until it ends."

### WebVTT / SRT captions — every cue carries an explicit in AND out, and GAPS ARE ALLOWED

- Every cue has **both a start and an end timestamp**; the end must be greater than the start,
  and starts are non-decreasing (WebVTT spec).
- **Gaps between cues are standard and expected.** "The concept of 'no end time' causes problems
  in the captioning/subtitling world, and all professional subtitle file formats include an end
  time for all subtitles"; a 3–5 frame gap between cues is normal practice. Silence = **no cue**,
  not "the previous cue stretched to the next one."
- Cues MAY even overlap. So the caption model is explicitly **not** "each caption runs until the
  next one starts" — each cue owns its own out, and the space between two cues can be empty.

This is the direct contrast with a **"runs until the next cue" (wall-to-wall, no gaps)** model:
the standard gives every cue a real, independent out and permits silence.

### EDL (CMX3600) — four timecodes per event: an interval on source AND record

Each edit event carries **source-in, source-out, record-in, record-out** — e.g.
`001 ... C 00:02:26:21 00:02:30:12 00:00:00:00 00:00:03:16`. Every cut is an interval on both
timelines; nothing is a bare start. (Graphics / lower-third CG live in comment or extended-format
lines, outside the core four-timecode grammar.)

### NLE / DAW markers vs. regions — the split, in one app

DAWs (Ardour, Reaper, Studio One) ship **both**: a **marker / cue point** is a POINT dropped at the
playhead; a **region / loop range** is an INTERVAL with a start and an end (a selection for
one-shot or looped playback). Same in NLEs: a timeline **marker** is a point, a **clip** is an
interval with in/out. The tools keep the two as distinct object kinds on purpose.

### Broadcast CG / lower-thirds — an in and an out (a display duration)

A lower third / chyron carries a display window: it comes up and it goes down. Convergent
creator/broadcast sourcing (already in
[`on-screen-text-and-quote-graphics.md`](on-screen-text-and-quote-graphics.md) §"As shipped /
Extended 2026-08-22" and [`video-player-and-preview-patterns.md`](video-player-and-preview-patterns.md)
§4) puts the bounded on-screen window at **3–7 seconds** — an interval, never "up until the next
graphic." The out is an authored design choice (how long to hold the name card), not a fact
computed from how many words the anchor spans.

### YouTube / podcast chapters — start-only markers, the next one ends it (the correct exception)

A chapter is a **start marker**; the next chapter's start is its end, and the last runs to the end
of the video. This is a genuine, standard **succession model** — and it is exactly OTIO's
duration-0 marker read as a boundary. It is the ONE place "mark the start, the next start ends it"
is the right model, because chapters partition the whole runtime with no gaps by construction.

### SponsorBlock — a labeled span of a video is standardly a RANGE

A submitted segment is `{ startTime, endTime, category }` — the sponsor read, the intro, the outro
each have an explicit start AND end. Evidence that when the domain is "a labeled stretch OF a
video" (which is what a shot's coverage or a graphic's hold is), the standard shape is an
interval, not a point.

## The rule, stated crisply

- **Points (instants / markers):** a chapter start, a camera/angle CUT, a scrub playhead, a
  front-time POSITION, "first mention" of a pronounced name. Model as a bare second. OTIO's
  duration-0 marker.
- **Intervals (regions / spans):** a caption cue, a lower-third / quote-card hold, a clip / shot's
  coverage, a held silence, a SponsorBlock-style labeled segment. Model as **`{ start, duration }`
  with a DERIVED end** (OTIO `TimeRange`). The end's SOURCE is either **derived** from the thing's
  own real extent (a cue's spoken duration; a shot's anchored text span) or **authored** where the
  standard expects a human-set out (a lower third's hold) — but it is always a real out, never
  "implied by whatever comes next."
- **Succession is legitimate only where the domain truly partitions the whole clock with no gaps**
  (chapters, contiguous sections, an always-live camera angle). Everywhere else, "runs until the
  next one" fabricates an end the standard would have stored — or, per WebVTT, would have left as
  an honest gap.

## Sources

- OpenTimelineIO — Time Ranges tutorial and opentime API: <https://opentimelineio.readthedocs.io/en/latest/tutorials/time-ranges.html>, <https://opentimelineio.readthedocs.io/en/latest/api/python/opentimelineio.opentime.html>, Timeline Structure <https://opentimelineio.readthedocs.io/en/latest/tutorials/otio-timeline-structure.html> (RationalTime = value+rate; TimeRange = start_time+duration, end computed; Marker.marked_range duration 0 = instant / >0 = span; Gap = explicit empty time).
- WebVTT spec (W3C) <https://www.w3.org/TR/webvtt1/> and Subtitle Edit's WebVTT reference <https://subtitleedit.github.io/subtitleedit/reference/webvtt.html> (every cue has start+end; gaps expected; "no end time causes problems"; cues may overlap).
- CMX3600 EDL — Niwa "How to read an EDL" <https://www.niwa.nu/2013/05/how-to-read-an-edl/>, CutConvert <https://cutconvert.com/guides/what-is-an-edl> (four timecodes: source in/out, record in/out).
- DAW markers vs. regions — Ardour manual "Loop Range" <https://manual.ardour.org/working-with-markers/loop-range/>, Notetracks "How to Take Notes and Add Markers in Every DAW" <https://www.notetracks.com/blog/how-to-add-notes-and-markers-in-every-daw> (cue point = point; region/loop = interval).
- SponsorBlock — Creating segments wiki <https://wiki.sponsor.ajay.app/w/Creating_segments>, sponsorblock.py API reference <https://sponsorblockpy.readthedocs.io/en/latest/api_reference.html> (segment = start + end + category).
- Broadcast CG / lower-third 3–7s bounded window: see this corpus's [`on-screen-text-and-quote-graphics.md`](on-screen-text-and-quote-graphics.md) and [`video-player-and-preview-patterns.md`](video-player-and-preview-patterns.md) §4 (already checked 2026-08-22); YouTube/podcast chapter succession and front-time position: [`timing-runtime-and-position.md`](timing-runtime-and-position.md) (checked 2026-08-20).

## Applied to the studio

The full inventory of the studio's time-bearing elements (each classified point vs. interval, with
file:line), the ROOT ("`frontTimes` is a starts-only spine; each overlay re-derives its own end ad
hoc — fixed seconds, reading time, or until-next — with no shared interval concept"), and the
standard-based ROOT fix (one OTIO-shaped `{start, duration}` interval primitive, derived ends where
honest and authored ends where the standard expects them, retiring the fixed `GRAPHIC_WINDOW_SECONDS`
and the until-next graphic) are in
[`../reference/time-model-grounding-2026-08-23.md`](../reference/time-model-grounding-2026-08-23.md).
It is the P7 (timeline / rundown / delivery marks) foundation and reconciles with
[`../../_archive/2026-09-11/p7-grounding-2026-08-22.md`](../../_archive/2026-09-11/p7-grounding-2026-08-22.md).

**2026-09-03 — the same rule, applied to the FILES the writer sends.** The 2026-08-23 pass
applied the interval model to the studio's own screens; the hand-off packet was not read.
It turned out to carry almost none of it: the shot list had Start/End columns that were
empty in every packet (the deriver lived in a lens module the packet's assembler cannot
import), and the on-screen text, the quote cards and `editor-handoff.html` had no time at
all. Ruled and wired in [`../decisions/0172-both-ends-of-what-a-handoff-file-times.md`](../decisions/0172-both-ends-of-what-a-handoff-file-times.md),
which uses this entry's own rule per deliverable: derived ends for the shot list and a
Short, authored ends for the two graphic kinds, chapters left starts-only as the legitimate
succession case, and the caption draft left untimed because it has no honest source. No new
sources were needed — this entry is what the ruling rests on.
