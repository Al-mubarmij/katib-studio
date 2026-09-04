# Coverage / exposure views — how real tools show "what covers what, and where is it thin" over a runtime

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

_Discovery pass, checked 2026-08-23. The open question: `shotCoverage` already derives, per
marked shot/footage row, a `{start, duration}` interval on the script's estimated runtime
(`apps/studio/src/pages/editor/preview.ts:212-227`, confirmed against
[`editorial-time-models-and-markers.md`](editorial-time-models-and-markers.md)'s OTIO-shaped
interval model). The open question is the VIEW: across the whole runtime, what shows the
writer what footage covers what, and where coverage is thin or missing. An internal grounding
guessed a 2-D "exposure grid" and flagged it as unprecedented. This pass goes wide rather than
confirming that guess — see the method note below._

**Method note, honestly stated.** This brief was written to avoid pre-loading an answer (per
the "research finds unknowns" rule) — it did not hand me a candidate list, and I did not go
looking to confirm "grid" or "bar." What follows is what a broad web search plus this
project's own research corpus actually turned up, including several negative results._

---

## Corpus-first: what was already known before any web search

- [`timing-runtime-and-position.md`](timing-runtime-and-position.md) — confirms a script-timed
  "position" is a standard, real concept (front-time, WPM-derived), and that the studio already
  derives it. Does not touch coverage/gap visualization specifically.
- [`editorial-time-models-and-markers.md`](editorial-time-models-and-markers.md) — the load-bearing
  one for the DATA shape. Confirms, from OTIO/WebVTT/EDL/SponsorBlock, that a "labelled stretch of a
  timeline" (exactly what a shot's coverage is) is standardly modelled as `{start, duration}` with a
  derived end, and — critically — that **a gap is not a stored object, it is the absence of an
  interval**: WebVTT allows silent gaps between cues; OTIO's `Gap` is explicit empty time; nothing
  in the standard requires "coverage runs until the next thing starts." This settles how a gap
  should be REPRESENTED IN DATA even before touching the VIEW question (see §3 below).
- [`bottom-panels-across-studios.md`](bottom-panels-across-studios.md) — confirms the load-bearing
  boundary for where a runtime-positional view belongs (a bottom Shelf/Timeline, because the studio
  derives a runtime) and that the shipped Shelf lanes are proportional-width **card carousels**, not
  clips positioned by absolute time. Read together with the current `TimelineLanes.tsx` code (below),
  this is the internal grounding's own "no pattern to copy" finding, independently reached.
- [`shot-lists-av-scripts-and-paper-edits.md`](shot-lists-av-scripts-and-paper-edits.md) — confirms
  no camera shot list, AV script, or paper edit ties a row to anything wider than a shot/beat/quote;
  none of the three forms has a "coverage percentage" or density column. Relevant negative result,
  reused rather than re-bought here.
- [`marker-panels-and-selects-reels.md`](marker-panels-and-selects-reels.md) — the real precedent
  for "marked material, viewed as a set": Final Cut's Keyword Collections (a filtered LIST) and a
  documentary **stringout/selects reel** (marked material played end to end). Neither is a density
  or gap visualization — both are LISTS/sequences, the same shape this pass's fresh search keeps
  finding everywhere.
- **A naming collision, found while reading the corpus, worth flagging before any design
  proceeds:** the studio already ships a lens literally named **Coverage**
  (`apps/studio/src/pages/editor/CoverageView.tsx`, wired at `EditorPage.tsx:1176`), and it means
  something else entirely — which sections are linked to a research **Material** ("presence, not a
  score," per its own header comment). Under this project's own vocabulary rule (ADR 0039, `one
  word, one thing`), a second "coverage" meaning (footage covering the runtime) cannot reuse that
  word or that lens without a rename or a genuinely different label. This is a flag for whoever
  designs the feature, not a finding about visual form — noted here because it surfaced directly
  while doing the corpus-first read this brief required, and the rule says keep everything a pass
  surfaces.

## Current studio code, read only for fit (not designed against)

`TimelineLanes.tsx` (`apps/studio/src/pages/editor/TimelineLanes.tsx:28-57`) makes each lane's
cards proportional-WIDTH to duration, but the cards are laid out sequentially in a scrolling
carousel — nothing is positioned at an absolute point on a shared clock, so two lanes cannot be
read as "at second 40, lane A shows X and lane B shows Y" the way a real multi-track timeline can.
This is exactly the gap the internal grounding named: the shipped pattern cannot show WHERE on the
runtime coverage is thin, only which cards exist and roughly how long they are, one lane at a time.

---

## The landscape: real forms, tool by tool

### 1. NLE timelines — clips as positioned blocks on a shared clock; gaps are blank track space

Premiere Pro, Final Cut Pro, DaVinci Resolve and Avid all show occupancy the same way: a clip is a
block placed at its actual time position on a track; where there is no clip, the track is visibly
**blank** — literally empty pixels between blocks. Final Cut Pro X even reifies the empty stretch as
a first-class object (a "Gap"/slug) you can select, delete, or fill — closing a gap is a named
action ("Close Gap"), not incidental. [Apple — Final Cut Pro Gaps and
Placeholders](https://www.premiumbeat.com/blog/gaps-placeholders-fcpx/); [Apple — Final Cut Pro
timeline guide](https://support.apple.com/en-vn/guide/final-cut-pro/verc5d34129/11.0/mac/14.6);
Adobe Community threads on closing/adding gaps in Premiere's timeline, checked 2026-08-23.

**What it communicates:** occupancy is spatial and immediate — you SEE the empty stretch, you don't
read a number. **Fit for a planning surface:** strong in spirit (position on a shared clock, gap =
visible blank), but it depends on the tool owning multiple STACKED tracks — several 1-D bars sharing
one time axis, not a single bar and not a grid of discrete cells. This is the closest real precedent
to "several lanes, one shared clock," and it is what a genuine coverage view would need to become —
which the studio's current lanes (proportional-width carousel) are not yet.

### 2. YouTube's own progress bar with segment overlays (SponsorBlock) — a single 1-D bar, colour-coded, gaps = plain bar

SponsorBlock (a widely-used browser extension, not a YouTube-native feature, but rendered directly
onto YouTube's own player chrome) draws coloured bands **on the seek bar itself**, one colour per
category (sponsor, intro, outro, self-promo, "highlight," etc.); wherever no segment has been
submitted, the bar is simply the plain, unmarked progress-bar colour — the gap is the ABSENCE of a
coloured band, not a separately drawn thing. [SponsorBlock Wiki — Creating
segments](https://wiki.sponsor.ajay.app/w/Creating_segments); community write-ups confirming the
colour-per-category rendering directly on the player bar, checked 2026-08-23. YouTube's own native
chapter markers do the same thing at a coarser grain — small dividers on the same seek bar, with
plain bar between them.

**What it communicates:** at a glance, "how much of the runtime is category X, and where." **Gap
representation:** implicit — unmarked = default bar. This is the single closest real, live,
large-scale precedent for "a bar over the whole runtime with typed segments and honest gaps," and it
lives on the exact platform (YouTube) this studio's format already targets.

### 3. YouTube Analytics — Audience Retention graph — a 1-D line/area chart over runtime, not a bar

YouTube Studio's "Audience Retention" report plots a metric (percent of viewers still watching) as a
continuous line over the video's X-axis timeline, with the channel average as a grey band behind the
video's own blue line; dips are read as "something happened here." [Multiple creator-education
sources on reading the retention graph — Subscribr, PrePublish, Clipflow, Virvid — converging
description], checked 2026-08-23. This is not a coverage view (it measures viewer behaviour, not
footage), but it is the dominant real example of **"a continuous metric over the whole runtime, read
for dips,"** which is structurally close to what a "coverage density" reading would need if the
studio ever wanted a continuous rather than discrete signal.

**Fit:** a chart shape, not a coverage shape — flagged as a structural cousin, not a precedent to
transcribe, since the metric it plots (retention) is a measured percentage, and this studio ships no
fake scores or percentages by rule (ADR 0004) — a retention-style line would need a real number to
plot, which "coverage" (present/absent, per this studio's own `CoverageView.tsx` design philosophy:
"presence, not a score") deliberately does not have.

### 4. Subtitle/caption editors — a 1-D waveform track with cue blocks; gaps are literal silence

Subtitle Edit and Aegisub show a waveform lane with caption cues drawn as blocks positioned at their
real time; gaps between blocks are visible as bare waveform (silence). Tools explicitly validate and
flag problems (overlaps, too-short/too-long cues) by colouring the block red. [Subtitle Edit — audio
waveform reference](https://subtitleedit.net/audio-waveform-not-showing-in-subtitle-edit/); general
subtitle-editing guides on using the waveform to spot silence/gaps, checked 2026-08-23.

**What it communicates:** occupancy plus per-item validity (red = a problem with THIS block, not
with the gap). **Fit:** the same 1-D positioned-block-with-gaps shape as NLE tracks (§1), applied to
a different medium (audio/text instead of video clips) — reinforcing, not adding, a new form.

### 5. Code "coverage" tooling (Istanbul, Codecov, similar) — a genuinely different domain that still answers the question

Software test coverage is the one domain that uses the WORD "coverage" as precisely and
technically as this feature does, so it is worth checking even though it is not video production.
Two distinct, real visual forms exist, and they map onto two DIFFERENT axes:

- **Inline, in the source itself:** covered lines/statements are highlighted green, uncovered ones
  red, directly in the code listing — not a separate chart at all. [Istanbul.js coverage
  reporters](https://istanbul.js.org/); [Coverage Markers (Atom package) — green/red line
  marking](https://github.com/preynal/coverage-markers), checked 2026-08-23. This is coverage shown
  as **decoration on the content's own linear body**, gaps = red spans in the same reading surface —
  structurally the closest match to this studio's own already-shipped `TextMark`/anchored-mark
  convention (ADR 0028/0035): highlighting the SCRIPT's own text for coverage, rather than building a
  separate timeline view at all, is a real, working pattern one domain over.
- **Aggregate, hierarchical:** Codecov's own Sunburst chart is a multi-level PIE (project → folder →
  file), coloured red-to-green by percentage, for browsing WHICH FILES are weak. [Codecov — Sunburst
  chart](https://about.codecov.io/blog/identify-coverage-holes-with-the-codecov-sunburst-chart/),
  checked 2026-08-23. **This is the one real "2-D-ish" coverage visualization found in the entire
  pass** — but its second axis is FILE/FOLDER HIERARCHY, not time. Nothing in Codecov (or any tool
  checked) plots coverage as a grid crossing a TIME axis against a CATEGORY axis. This is a direct,
  honest data point against the "2-D exposure grid over a timeline" guess: even the domain that most
  literally ships "coverage" visualizations keeps its time-axis form 1-D (inline highlighting) and
  reserves its 2-D form for a non-temporal hierarchy.

### 6. Film "coverage map" and "script coverage" — two different meanings, neither a chart

- A film-production **"coverage map"** (StudioBinder-adjacent creator content, Beverly Boy) is, on
  direct inspection, a **checklist/list document** — numbered shot descriptions, camera movement
  notes, blocking notes, script-page references — explicitly paired with "sketch simple diagrams…
  to supplement" it, implying the map itself is text, not a diagram. [Beverly Boy — What is a
  Coverage Map in Film?](https://beverlyboy.com/filmmaking/what-is-a-coverage-map-in-film/), fetched
  directly 2026-08-23. **Honest negative result:** no visual matrix, grid, or chart form was found
  for this real, named trade document — it is a list.
- **"Script coverage"** (the other, unrelated film-trade meaning of the word) is an analyst's
  written PASS/CONSIDER/RECOMMEND grading report on a screenplay — nothing to do with footage or a
  runtime at all. [Wikipedia — Script
  coverage](https://en.wikipedia.org/wiki/Script_coverage); [StudioBinder — Film Coverage and
  Efficient Shot Listing](https://www.studiobinder.com/blog/film-coverage/), checked 2026-08-23. This
  is the third real-world meaning of "coverage" in this exact trade (camera-angle variety,
  screenplay grading, and now this studio's own shipped Materials-linkage lens) — worth knowing
  before naming anything.

### 7. Broadcast rundown "camera cards" / rundown grid — real, but the wrong shape of data

Live-TV production software (Dramatify) ships a "rundown grid" integrated with camera cards — real,
named, and genuinely grid-like — but it assigns ONE camera per segment for a live shoot, not "which
of several footage types cover which stretch of an estimated runtime" for pre-production planning.
[Dramatify — Rundown features](https://dramatify.com/features/rundowns), checked 2026-08-23.
**Verdict:** a real 2-D grid exists in this adjacent trade, but for a different job (live camera
assignment) with different data (exactly one value per row), not a density/coverage read over time —
weak fit, kept because the brief asked me to check rundown coverage specifically.

### 8. AI rough-cut / b-roll tools — the honest, current-day answer for "missing footage" is a note, not a visualization

Checked several current AI-editing products (Wideframe, Kapwing, Veed) for how they flag missing
coverage when auto-assembling a rough cut. The clearest finding: **"if a B-roll shot is needed but
you don't have it yet, you can leave a gap with a note"** — a placeholder plus text, not a computed
graphic. [Frame.io — Video Post-Production Workflow
Guide](https://workflow.frame.io/guide/editing-stages), checked 2026-08-23. No tool found visualizes
"coverage density" as its own graphic; the state of the art for "this part has nothing yet" is
still a plain gap with a note attached to it.

---

## Answering the three questions

### 1. Is the standard form a 1-D timeline track/bar, or a 2-D grid/matrix?

**1-D, with real weight of evidence, and no 2-D precedent found that actually crosses a TIME axis
against a category axis.** Every genuinely close precedent — NLE tracks (§1), the SponsorBlock/
chapter bar on YouTube's own player (§2), subtitle-editor waveforms (§4), code coverage's inline
highlighting (§5) — is a positioned block or highlighted span on a **shared linear time/text axis**,
sometimes with several such lanes STACKED (which is what an NLE's multiple tracks are), never a
grid of discrete cells crossing time against category. The one real 2-D visualization found anywhere
close to the word "coverage" (Codecov's Sunburst, §5) uses its second dimension for file/folder
hierarchy, not time — a genuine, citable data point AGAINST the "2-D exposure grid over a timeline"
guess, not merely an absence of evidence for it. The honest caveat: "several 1-D lanes stacked,
sharing one time axis" (the NLE multi-track shape) is visually closer to a grid than a single bar is
— if the studio ends up wanting one lane per footage-type PLUS the sections lane, stacked and
aligned on the same clock, that is still built from 1-D lanes, the real NLE precedent, not from a
matrix of cells.

### 2. How is a gap shown?

**As an absence, not as a separate marked object — confirmed from both the data-model side and the
visual side.** `editorial-time-models-and-markers.md` already confirms this for the DATA (WebVTT
permits silent gaps between cues; OTIO's `Gap` is explicit empty time, never "runs until the next
thing"). The VISUAL forms agree: NLE tracks show a gap as blank track space (§1), SponsorBlock shows
it as the plain, uncoloured stretch of the seek bar (§2), subtitle waveforms show it as bare waveform
between cue blocks (§4), and code coverage shows it as a RED highlight only on the uncovered span
itself, never a separately-drawn "gap marker." No tool checked uses a red highlight, warning banner,
or dedicated "gap" badge painted OVER empty space by default — the emptiness itself is the signal.
A separate gap LIST (e.g., "3 stretches with no coverage, here's where") was not found as a shipped
feature anywhere, though it is a plausible, cheap secondary read of the same interval data (find the
complement of the covered intervals) — worth naming as an option, not as something transcribed from
a real product.

### 3. Is there a close-enough precedent to transcribe, or would it be invented?

**Mixed, and worth stating precisely rather than rounding to one answer.** The GENERAL SHAPE — a
positioned bar/lane over a shared runtime, coloured or blocked where covered, plain where not — is
real, common, and transcribable: SponsorBlock's rendering directly on YouTube's own seek bar is the
single strongest, most literal precedent, on the exact platform this studio's primary format
targets. But no tool anywhere in this pass ships a **named, purpose-built "coverage/exposure
view"** for pre-production planning specifically — every close precedent belongs to a different job
(a shipped video's segment categories, a live subtitle sync pass, tested source code, a live-TV
camera assignment). Building this feature would be **adapting a well-precedented VISUAL FORM (the
positioned segmented bar) to a job no tool does today (planning coverage of an unshot script)** —
not inventing the form, but genuinely assembling a new application of it. The one part that would
be pure invention if attempted is a discrete-cell MATRIX/grid crossing time against footage type —
that has no precedent anywhere this pass found, in or out of the video trade.

---

## Verdict

**Recommendation for form, if built:** a **1-D positioned bar/track over the studio's own derived
runtime** (reusing the SAME `{start, duration}` intervals `shotCoverage()` already produces), with
gaps left as plain, unmarked stretches rather than a separately-drawn warning — matching every real
precedent found, from NLE tracks to SponsorBlock to code coverage's own inline model. If more than
one footage-type needs distinguishing, the precedented way to do that is **stacked 1-D lanes
sharing one clock** (the NLE multi-track shape), not a grid of cells. **Not recommended:** a
discrete 2-D matrix/grid — no real precedent for it was found anywhere, including inside the one
trade (software test coverage) that uses the word "coverage" most rigorously, where the 2-D form
that does exist (Codecov's Sunburst) is for a hierarchy axis, not time.

**Given how thin the direct precedent is** — nothing found is actually a "coverage-of-an-unshot-
script planning view," only adjacent forms borrowed from shipped-video, live-subtitle, and
software-testing tools — this is a legitimate candidate for the owner to weigh against simply
deferring: the honest state of the art for "this part has nothing yet" (§8) is a plain gap with a
note, which the studio may already have enough of (an unlinked/unmarked section, read plainly) to
serve the same purpose without new UI. That is a scope call for whoever picks this up, not a
finding this pass can settle on its own.

**Also flagged, not resolved:** the word "coverage" is already claimed by a shipped, differently-
meaning lens in this studio (`CoverageView.tsx`) and carries at least two OTHER unrelated meanings
in the film trade itself (camera-angle variety; screenplay grading). Whatever this feature is
named, "Coverage" is very likely the wrong word under this project's own one-word-one-thing rule.
