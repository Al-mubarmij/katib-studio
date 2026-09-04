# Teleprompter view controls — Elgato and three other real apps, checked control-by-control

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the owner-restated **teleprompter view options, "Elgato-style"** ask (OPEN-QUESTIONS §A8, 2026-08-23): SIZE, VIEW (mirror), SPEED, curated not exhaustive. Extends the entry above's §8 (which checked Elgato's panel once, search-aggregated) with three MORE real apps — PromptSmart, Parrot Teleprompter, Teleprompter Pro's own published settings guide — plus BIGVU checked only for a naming trap. **CONFIRMED, unanimous across all four mirror-shipping apps**: text-mirror exists SOLELY to compensate for a physical beam-splitter/glass rig (each app's own words say so), never as a generic display preference — and BIGVU's differently-named "Mirror Front Camera" is a live-camera-preview flip that doesn't even apply without a camera. This corroborates, at higher confidence, a decision the studio already made and published: `TeleprompterLens.tsx:34-36`'s own "NO MIRROR MODE" rationale, ADR 0036 lines 39/95, and the writer-facing Help page's own "No mirror mode" entry (`helpContent.ts:1037-1040`) all pre-date this pass and say the same thing. **MIXED on SPEED**: none of the four apps has anything like this studio's measured speaking-clock, so their raw absolute Scroll Speed dial is real but is real FOR APPS WITH NO MEASURED PACE TO ANCHOR TO; the closer precedent for "let a rehearsing writer go faster/slower without inventing a second competing number" is the near-universal video-playback-speed MULTIPLIER (YouTube's own 0.25x–2x named steps, fetched directly from Google's help page), a shape already shipped one lens over in this studio's own Preview lens. Incidental finds kept: BIGVU's real "adjust speed per line" per-line pacing idea (out of scope here, not lost), and Teleprompter Pro's fuller Appearance/Scrolling panel as the reference to reach for if a later pass goes beyond size/view/speed. Full recommendation, shipped-seam mapping and owner-confirmation list in [`../reference/teleprompter-options-grounding-2026-08-23.md`](../reference/teleprompter-options-grounding-2026-08-23.md). Checked 2026-08-23. **Seventh pass, 2026-08-27, the transport CONTROL FORM and lead-in/lead-out scroll padding**: the studio already drew the right Play/Pause glyphs one lens over (`PlayTriangleIcon`/`PauseIcon`, transcribed from Plyr/Video.js for the Preview lens) — reuse, don't redraw; Plyr ships a DISTINCT "restart" control (`#plyr-restart`, tooltip "Restart") from "rewind," settling the ⏮-vs-↺ question — the studio needs a new circular-arrow `RestartIcon` in `shared/icons.tsx`, which has none today; the compact readout the owner wants is ALREADY shipped beside the wordy one (`.tp-clock`'s "elapsed · left") — the fix is demoting the sentence into the `BasisCard` tooltip that already exists for exactly this job, not inventing a shorter one; and — the load-bearing finding — **two real open-source teleprompters (Cuevora, Eyevinn/teleprompter, both already this corpus's own rAF-engine precedent) both give the scroll box asymmetric lead-in/lead-out padding anchored to the reading line**, Cuevora's own 40%-viewport focus line independently matching the studio's `READING_POSITION = 0.4` exactly — while the studio's own `.tp-scroll` carries only a flat symmetric token padding, which is the CONFIRMED root cause of "Play does nothing" (a short section has zero scroll distance, and the Play effect explicitly bails when `distance <= 0`) as well as the last line never reaching the cue line. **Eighth pass, 2026-08-27 (build-wave AUDIT):** checks ADR 0132 §2's own "like a player buffering" reasoning for the countdown's PAUSE glyph against real sources and REFUTES it — the real convention for a "not yet playing, something is happening" state is a SPINNER, not the pause icon (confirmed search-aggregated, and corroborated by Video.js's own separate `vjs-loading-spinner` component, distinct from `PlayToggle`); the shipped choice is a third option the seventh pass's own grounding never offered (which named only "keep the text" or "show the countdown numeral," explicitly finding no icon precedent for a countdown at all) — the corrected form is the countdown numeral on the button face, the grounding's own second option.

Grounds `OPEN-QUESTIONS.md` §A8, the owner's restated ask (2026-08-23): the teleprompter
should have view options "like Elgato" — SIZE, VIEW, SPEED, "and the like" — a curated
high-ROI subset, not a kitchen sink. Feeds
[`../reference/teleprompter-options-grounding-2026-08-23.md`](../reference/teleprompter-options-grounding-2026-08-23.md).

**This extends, rather than repeats,**
[Video player controls, scrubbing, and overlay mechanisms §8](video-player-and-preview-patterns.md#8-teleprompter-appearancescrolling-controls--elgato-prompters-panel-checked-control-by-control),
which already checked Elgato Prompter's own panel once (2026-08-22, search-aggregated,
flagged for re-verification). This pass re-verifies Elgato with a second source, checks
three MORE real apps to separate "universal" from "Elgato-specific," and settles the one
question that pass left open: **is Mirror a generic display preference, or does it exist
for one specific piece of hardware?**

## Apps checked

- **Elgato Prompter** (current commercial teleprompter app + hardware companion).
  Direct fetch of the official help article returned 403 (same as the prior pass); the
  Speakflow third-party setup guide quotes the same panel in practice —
  [Elgato Prompter Complete Setup Guide for Speakflow](https://www.speakflow.com/blog/posts/elgato-prompter-complete-setup-guide-for-speakflow),
  checked 2026-08-23 — plus a targeted web search corroborating the mirror control
  specifically, checked 2026-08-23.
- **PromptSmart Pro / Studio** (a mainstream mobile teleprompter, VoiceTrack voice-follow
  its signature feature) — web-search-aggregated from its help site and app-store
  listing, checked 2026-08-23.
- **Parrot Teleprompter** (Padcaster's iOS/Android app, standalone or with the optional
  Parrot Pro hardware rig) — [Padcaster's own product page](https://padcaster.com/pages/parrot-free-teleprompter-app),
  checked 2026-08-23.
- **Teleprompter Pro** (a long-standing iOS/iPad/Mac prompter app with a full published
  settings guide) — direct fetch of
  [guide.teleprompterpro.com/teleprompter/settings](https://guide.teleprompterpro.com/teleprompter/settings/),
  checked 2026-08-23.
- **BIGVU** (a mobile teleprompter/recording app) — checked ONLY for what "mirror" means
  there, because the word surfaced with a visibly different sense — web-search-aggregated
  from BIGVU's own help center, checked 2026-08-23.

## Finding 1 — CONFIRMED, unanimous: text-mirror is a beam-splitter-hardware feature, not a generic display preference

Four for four apps that ship a text-mirror control name the SAME single reason for it,
in their own words or their own guides' words:

| App | What it says about Mirror |
|---|---|
| Elgato Prompter | Speakflow's setup guide: turn it OFF, because "the Elgato Prompter's beam splitter handles the flip optically" — mirror exists so the reflected image reads correctly THROUGH the glass. |
| PromptSmart Studio | Mirrors vertically or horizontally "particularly important for users working with beam-splitting teleprompter rigs, as they allow the script text to display correctly when viewed through reflective surfaces." |
| Parrot Teleprompter | "If you're using optional teleprompter hardware such as the Padcaster Parrot Teleprompter, this feature allows you to turn mirror mode on or off." |
| Teleprompter Pro | Its own settings guide frames flip (vertical/horizontal) explicitly for "a standard on-camera Teleprompter setup" — a physical glass rig, not a plain screen. |

**None of the four frames Mirror as a taste/layout preference.** It is a hardware
compensation control: a beam-splitter rig shows the presenter a REFLECTED image of the
screen beneath/beside it, so the source text has to be pre-flipped for the reflection to
read correctly. Without that reflective glass in front of a display, mirroring the text
makes it read backwards for no reason.

**BIGVU's "mirror" is a different feature entirely**, which is worth naming so nobody
folds it in by the same word: BIGVU's Mirror setting is "Mirror Front Camera" — it flips
the live SELFIE CAMERA PREVIEW shown to the presenter while recording (the same convention
as a phone's own front-camera preview), not the script text. It has no text-flip control
at all in what was surfaced. This studio has no camera and is pre-production only, so
even this different sense of "mirror" has no surface to attach to here.

**Cross-checked against the studio's own prior, deliberate decision** — this is not a new
finding, it CONFIRMS one already on record: `TeleprompterLens.tsx:34-36` states "NO MIRROR
MODE. Mirroring exists for beam-splitter glass. Drawing it would imply hardware the studio
cannot know is attached." ADR 0036 line 39 decided the same thing formally ("No mirror
mode, because mirroring exists for beam-splitter glass and drawing it would imply hardware
the studio cannot know is attached (R10's own ground rule)") and line 95 lists "Mirror
mode" among items explicitly out of scope. The studio's own published, writer-facing Help
page (`helpContent.ts:1037-1040`) states the same fact to the writer directly: "No mirror
mode — Mirroring exists for the angled glass on prompter hardware. Offering it here would
imply hardware the studio cannot know is attached." Four external apps now corroborate
the reasoning that decision already used. **Verdict: CONFIRMED, at higher confidence than
the 2026-08-22 pass could reach alone** — Mirror is real, but it is a rig-hardware
feature, and this studio, being pre-production and hardware-agnostic, has no rig to serve.
This is a genuine tension with the owner's restated ask (which named Mirror by analogy to
Elgato) and is carried to the build spec as an owner-confirmation item, not resolved here.

## Finding 2 — the SPEED shape: Elgato's raw absolute knob vs. a multiplier over a measured rate

None of the four apps checked has anything like this studio's `spokenWpm`/speaking-clock
mechanism (ADR 0015) — they all expose Scroll Speed as a RAW, un-anchored control (Elgato:
"adjust... to match your speaking rate," a bare 1–10-ish dial per Speakflow's guide;
PromptSmart: continuous manual speed plus VoiceTrack; Parrot: "100 different speed
options"; BIGVU: a words-per-minute NUMBER, default 160, directly editable — the one app
of the four whose speed control is itself a plain WPM figure, closest in shape to this
studio's own).

This studio's teleprompter does not have an un-anchored speed number to adjust — R10's
own rule and `TeleprompterLens.tsx:196-225`'s comment are explicit that the scroll rate
IS the labelled speaking-clock pace, never "a pixels-per-second knob." So the real
precedent for "let the viewer go faster or slower without inventing a second, competing
number" is not a teleprompter app at all — it's the near-universal **video-playback-speed
multiplier**: YouTube's settings-gear "Playback speed" control ships named steps 0.25x,
0.5x, 0.75x, 1x, 1.25x, 1.5x, 1.75x, 2x (plus a newer fine-grained Custom slider),
[Google's own "Speed up or slow down YouTube videos" help page](https://support.google.com/youtube/answer/7509567),
checked 2026-08-23 — the SAME shape already sitting one lens away in this studio's own
Preview lens (ADR 0074/0076), whose player chrome is itself grounded on YouTube's model
(`video-player-and-preview-patterns.md`, third pass). A multiplier never overwrites or
relabels the honest base number; it states its own factor plainly beside it, which is
exactly ADR 0004's "labelled value, not an invented one" rule applied to a RATE instead
of a duration.

**Verdict: MIXED, resolved toward the multiplier, not the raw-knob.** The real teleprompter
apps' raw absolute dial is a legitimate, attested control — but it is legitimate FOR APPS
THAT HAVE NO MEASURED PACE OF THEIR OWN to anchor to. This studio does have one (the
speaking clock, read from Preferences ▸ pace and the document's own target), so adopting
the raw-knob shape would create a second, competing "speed" fact with no stated
relationship to the honest one the readout already prints. The multiplier shape (real,
independently attested, and already shipped one lens over) keeps one honest number and
adds a second, clearly-labelled, session-only factor on top of it. Full mechanism mapping
in the reference spec.

## Found along the way

- **Auto-loop and current-line highlight** were already grounded on Elgato's panel in the
  prior pass (`video-player-and-preview-patterns.md` §8) and are NOT part of this pass's
  recommended subset (the owner named Size/View/Speed specifically) but remain available,
  already-mapped candidates if a later pass wants to extend the lens further.
- **Teleprompter Pro's published settings** (guide.teleprompterpro.com) is a genuinely
  fuller Appearance panel than Elgato's own (adds a cue-indicator overlay, a
  countdown-before-scroll timer, and a Paging-vs-Continuous scroll MODE distinct from
  speed) — none of it is part of the recommended subset here, but it is the single best
  "everything a real prompter app offers" reference if a future pass is asked to go
  further than SIZE/VIEW/SPEED.
- **BIGVU's speed control has a second feature worth flagging for elsewhere, not here**:
  "Adjust speed per line" — automatically varying local scroll rate by the word count of
  each line/sentence (short punchy lines move faster). This is a real, named, per-line
  pacing idea, structurally similar to how this studio already varies pace per TARGET
  (`paceBasis`'s `'target'` rung) but at a finer grain (per line, not per document) — out
  of scope for the size/mirror/speed ask, flagged here so it is not lost.
- Elgato's own Appearance group (Horizontal/Vertical Margin, Line Spacing, Text/Background
  colour) was already mapped as "NEW, CSS-only" in the prior pass and nothing in this
  pass's four-app check changes that mapping — still true, still not part of the
  recommended high-ROI subset (the owner named three axes, not this one).

Checked 2026-08-23.

---

## The WIDE discovery pass — all 13 view options, control by control (2026-08-23)

The narrow pass above settled Size/Mirror/Speed. When the owner decided the full set IN
("recommend and do"), a wider discovery pass checked the whole reading-experience surface
across more apps, to separate "real, universal" from "one-app-specific" and to ground each
of the thirteen decided controls in a named real product. Products checked: **Elgato
Prompter**, **Teleprompt+ 3** (Bombing Brain), **CuePrompter**, **Teleprompter.com**,
**Teleprompter Pro** (full published settings guide), **Autocue** (broadcast),
**PromptSmart Pro**, plus the focus/dim survey below. Checked 2026-08-23.

### The enumerated controls, per product (reading experience only)

- **Elgato Prompter (Text Mode):** font family, font size, horizontal + vertical margin,
  line spacing, text colour, background colour, opacity; auto-scroll, scroll speed,
  auto-loop; a **pointer/reading indicator** with style, colour and position (align to the
  eyeline).
- **Teleprompt+ 3:** multiple fonts + sizes; a speed wheel (100 speeds); set-total-time →
  auto speed (the studio inverts this via its pace clock); a **Reading Guide in three
  styles** (arrow-only, shading-only, arrow+shading); **cue points/markers** with jump
  next/prev while prompting; **countdown before start**; **per-script saved settings**; a
  **timer** showing Estimated / Actual / Elapsed / Remaining.
- **CuePrompter:** font size; text + background colour; speed (up/down arrows); prompter
  width + height; **Mirror (normal / mirrored, horizontal AND vertical flip)**; **text
  alignment (center / left)**; margins.
- **Teleprompter.com:** four scroll modes (voice-follow, manual speed, timed, WPM);
  readable fonts; line spacing; **OpenDyslexic font**; bionic reading; **hide controls
  while scrolling** (reappear on pause/tap); vertical + horizontal mirroring; **countdown
  timer before scroll**.
- **Teleprompter Pro (published settings):** font, size (−/+), line spacing (−/+);
  background colour; margins; mirroring (vertical + horizontal); scroll modes Continuous
  and Paging; timed scrolling; tap-to-scroll; dragging-stops-scrolling; **countdown timer
  (up to 30s)**; a **Cue Indicator (line or arrow over the prompter)**; **Show Clocks
  (Elapsed + Remaining)**; **Hide Controls While Scrolling**; cue points.
- **PromptSmart Pro:** font size, colour; scroll speed; VoiceTrack (voice-follow, out of
  scope — needs a mic); mirror mode (beam-splitter); timer on/off; **highlight single OR
  multiple lines**; cue points.
- **Autocue (broadcast):** fonts, sizes, colours, **text alignment**, markers; speed via
  wired/wireless hand or foot control, mouse, or **keyboard**; run order / multiple scripts
  (broadcast rundown, out of scope — the studio is one script per project, D1).

### FOCUS / DIM — a major, widely-shipped reading aid

The current-line-vivid-and-dim-the-rest pattern is real and common, under many names:
**Pro Promptor** (highlight current line vivid, dim what is next), **SpeakingWings/SpK**
(focus spotlight dims words passed), **TelePrompter Now** (full-screen focus + subtle
current-line highlight), **GhostPrompter** (reading-zone highlights the current position),
and **PromptSmart** (single-vs-multiple-line highlight). This grounds §3 (focus/dim).

### Keyboard control — the real convention

Across apps: **Space** play/pause, **arrows** = speed (and font size), **Esc** =
rewind/back to top, **R** = reset, **Cmd1–9** jump to segment, reverse to scroll backward.
**Speakflow** ships a speed slider plus number keys 1–9 and **+/−**. This grounds §6; the
studio's decided set does not include numbered segment jumps, so section jump is on
brackets / PageUp-PageDown instead.

### Accessibility fonts and reading modes

**OpenDyslexic + Lexend** fonts, **bionic reading** (bold the first half of a word), font
weight control and adjusted spacing appear as an accessibility cluster (Teleprompter.com,
and the accessibility-font literature). RSVP / one-word-at-a-time is a separate
speed-reading technique, not teleprompter-standard. This grounds §11 (accessibility font),
which ships as a tracked follow-up — the studio self-hosts fonts and neither face is
vendored yet (ADR 0083).

### Text alignment across apps

Left / center / right appears in **GhostPrompter, Speakflow, CuePrompter, Autocue**. The
studio ships **logical Start / Center** instead of physical left/center, because each line
carries `dir="auto"` and must align to its own reading edge (ADR 0083 §12b).

### Deduplicated candidate list → what the decided set took

Cue/reading indicator (VERY common), current-line highlight/focus-dim (common), countdown
before scroll (VERY common), elapsed + remaining clocks (common), line spacing (universal),
margins/column width (universal), mirror (universal — beam-splitter), speed multiplier /
manual speed (decided in), hide-controls-while-scrolling (common), OpenDyslexic/accessibility
font, text alignment, jump to markers/section, keyboard control — **all decided IN** (ADR
0083). Left out of the decided set, though real elsewhere: reading-indicator STYLE matrix
(arrow/shading), richer Estimated/Actual timers, opacity (overlay-only), paging scroll mode,
timed scrolling (the studio inverts this via the pace clock), tap-to-scroll, bionic reading,
per-script saved settings (per-document persistence stays refused, ADR 0036).

### Out of scope, with reasons

Voice-follow (VoiceTrack/Flow/SpK — a live mic, recording-time input; the studio is
pre-production and has no mic); recording, external display, AirPlay (production/hardware);
remote from a second device / foot pedal / clicker / gamepad (hardware); transparent /
floating overlay window (live-call/stream production, not pre-prod rehearsal); run order /
newsroom / multi-script (broadcast multi-doc — one script per project, D1); AI rephrase and
auto-captions (separate features; captions are already a script-derived deliverable);
opacity (only meaningful overlaying other apps; the studio lens is a panel, not an overlay).

Checked 2026-08-23. Full file:line mapping to shipped seams:
[`../reference/teleprompter-options-grounding-2026-08-23.md`](../reference/teleprompter-options-grounding-2026-08-23.md).

---

## Seventh pass, 2026-08-27 — the transport CONTROL FORM (icons vs. text), the compact
## readout, and lead-in/lead-out scroll padding

Grounds the owner's live-review feedback (`reference/owner-feedback-2026-08-27.md` items
1–4): the Play/Pause and "Back to the top" buttons are text, not icons; the readout line
under them is a sentence, not a compact figure; and Play was reported to "do nothing."
Live diagnosis narrowed the third item to a real mechanism, not the harness's dead
animation clock: Play scrolls correctly in a real Playwright/Chromium run, so the bug is
that the prompter has no lead-in/lead-out scroll room, not that the scroll never starts.

### A — Transport icons: the studio already drew the right glyphs, one lens over

**CONFIRMED, and already shipped in this codebase.** `apps/studio/src/shared/icons.tsx:254-268`
carries `PlayTriangleIcon` and `PauseIcon`, built for the Preview lens's transport (ADR
0074 addendum) and explicitly "transcribed from real players' own glyphs rather than
composed" — Plyr and Video.js's `PlayToggle`, cited there and re-confirmed directly this
pass: [Plyr `CONTROLS.md`](https://github.com/sampotts/plyr/blob/master/CONTROLS.md) and
[Video.js `play-toggle.js`](https://docs.videojs.com/control-bar_play-toggle.js.html),
both fetched 2026-08-22/27 — no real player checked in either pass prints "Play" or
"Pause" as visible button text; every one swaps an icon (Plyr: `<use
xlink:href="#plyr-play">` ↔ `#plyr-pause`; Video.js: `setIcon('pause')`/`setIcon('play')`
plus a screen-reader-only text update, never a visible label).

The teleprompter's own `.tp-play` button (`TeleprompterLens.tsx:627-634`) is the
**identical control** — play/pause a scroll — one lens away from where the icon-only
form is already built and already cited by this exact corpus entry. The fix is to reuse
`PlayTriangleIcon`/`PauseIcon` here, not `PlayIcon` (a different, framed "this is a
video" glyph that marks the ENTRY into a lens, per its own doc comment) and not a new
drawing — this is `patterns.test.ts`'s one-pattern-one-implementation rule applied to a
glyph the studio has already grounded once. The accessible name stays on the button
(`aria-label="Play"` / `"Pause"`, toggled with the icon, `aria-pressed` already wired) —
icons stay `aria-hidden`, exactly as `shared/icons.tsx`'s own header rule states.

**The "Starting…" countdown state** has no icon precedent in any player checked (a
countdown is prompter-specific, not a player convention) — keep it as the one text state
the button legitimately shows, or replace it with the numeral itself (matching the
already-shipped on-stage countdown numeral, ADR 0083 §4) beside the icon; either is
consistent with "every real player's ONLY departure from icon-only is a state no icon
sub-vocabulary covers."

### B — "Back to the top": real prompter/player UI treats "restart" as its OWN icon, not the same glyph as "seek back"

**CONFIRMED, directly from real shipped code, settling the ⏮ vs. ↺ question.** Plyr does
not reuse one glyph for both "jump back N seconds" and "start over" — it ships **two
separate, named controls**: `data-plyr="restart"` (`<use xlink:href="#plyr-restart">`,
tooltip literally **"Restart"**) and `data-plyr="rewind"` (`<use
xlink:href="#plyr-rewind">`, tooltip "Rewind {seektime} secs") — fetched directly from
[Plyr's `CONTROLS.md`](https://github.com/sampotts/plyr/blob/master/CONTROLS.md),
2026-08-27. The shape families are conventionally distinct across the trade: **restart**
is the circular/counter-clockwise-arrow glyph (the universal "reset/replay" symbol —
lucide/Feather's `rotate-ccw`/`refresh-cw` family, lineage shared with lucide's own
`repeat`); **rewind** (or "skip to previous/start", ⏮) is the double-triangle-against-a-
bar transport glyph, the family the studio's own `PlayTriangleIcon` sibling would need if
it ever grew a "previous track" control (it has no track list, so this shape is not
needed here). "Back to the top" is a restart action (scrollTop → 0, no track to skip to),
so its icon is the **circular-arrow restart glyph**, not a skip-to-start bar-and-triangle.

**Studio-side, a genuine gap, not a reuse:** `shared/icons.tsx` has no restart/undo/loop
glyph today (checked directly — the file's full icon list has chevrons, close, plus,
check, pencil, trash, duplicate, search, eye, focus, lanes, clip, link, prompter, play
(framed), play-triangle, pause, captions, settings, fullscreen ×2, book, panel ×2, lock,
comment, highlight, colour, and the six footage-type illustrations — no rotate/restart
shape). A new `RestartIcon` (24×24 viewBox, `currentColor` stroke, the file's existing
`STROKE`/`DEFAULT_ICON_SIZE` conventions) is a real, small addition to that ONE file,
which is what `patterns.test.ts`'s `elements: ['svg']` rule requires for any new glyph
— `aria-label="Restart"` on the button (Plyr's own tooltip word) carries the name.

### C — The compact readout: the studio already ships the compact form beside the wordy one

**CONFIRMED, and — like A — already half-shipped in this file.** The wide 2026-08-23 pass
(above) already found "elapsed + remaining clocks" a real, common prompter convention
(Teleprompter Pro's own "Show Clocks," §"The enumerated controls, per product"), and ADR
0083 built exactly that: `TeleprompterLens.tsx:693-695` renders `{elapsed} elapsed ·
{remaining} left` as its own `.tp-clock` span, right beside the long `readoutText`
(`:614-622`, the sentence the owner flagged as too wordy). **The compact figure a real
prompter shows is already on screen — the fix is not inventing a shorter sentence, it is
demoting the long one.**

The honest "estimate" wording (ADR 0004) does not have to live inline to stay honest: it
already has a sanctioned second home. `readoutText` is already wrapped in a `BasisCard`
(`:816-822`) whose own doc comment states its exact purpose — "Promoted from a
hover-only tooltip to a basis card (ADR 0079, IDE-039): the method was previously
invisible on touch and undiscoverable." That is precisely the destination for "how the
wpm/words-a-line/words-a-screen figures were measured, and that they're estimates" —
reachable on tap/click, not gone. The always-visible line collapses to the plain word
count and pace (`"{words} words · {tempo} wpm"`) plus the clock that already sits next to
it; the multiplier note (`"scrolling at {label}"`) and the per-line/per-screen breakdown
move into the BasisCard body. No new surface — the honest detail's home already exists
one property over.

### D — What pressing Play at the end does

**MIXED, not a strict universal — but YouTube's own convention is the closest and most
familiar precedent.** Search-aggregated (2026-08-27): on YouTube, reaching the end swaps
the control to a distinct "replay" state; pressing it seeks to 0 and plays again. The
HTML5 `<video>` spec itself does NOT auto-flip `paused` at `ended` — real players special-
case it by hand (confirmed via `w3.org` bug thread and multiple player-issue trackers,
e.g. `mpv-player/mpv#3001`, `sampotts/plyr#525` "On ended event — restart player"), so
"what happens" varies player to player; several never auto-reset at all.

**Studio-side:** the Play effect already flips `playing` to `false` on reaching the end
(`TeleprompterLens.tsx:458-460`), so the button correctly shows "Play" again — but
`scrollTop` is left at the end, so pressing Play again finds ~zero distance left and is a
near no-op. Given part B ships a one-press Restart control right beside Play, no new
auto-reset mechanism is required to match YouTube's convenience — the Restart button
already IS the "press once to go again" affordance every real player provides one way or
another. Recorded as a MIXED verdict rather than a fix: worth a future note that Restart,
not a silent auto-loop, is the studio's chosen mechanism (ADR 0083 already declined
building Auto-loop in the curated subset).

### E — Lead-in/lead-out scroll padding: the real mechanism behind "Play does nothing"

**CONFIRMED, from two real open-source teleprompter engines already cited by this
corpus** (`video-player-and-preview-patterns.md` §8, "the identical rAF-plus-elapsed-time
loop") **as the studio's own scroll-engine precedent — re-fetched this pass for their
padding, not just their timing loop:**

- **Cuevora** (`iclectic/Cuevora`, `src/pages/Player.tsx`, fetched 2026-08-27): the
  scrollable text container carries **asymmetric** padding — a small top pad
  (`paddingTop: clamp(1rem, 4vh, 2.5rem)`, container class `pt-28`) and a **large** bottom
  pad (`paddingBottom: 60vh`, container class `pb-40`) — with its own reading/focus line
  fixed at **`top: 40%`**, matching the studio's `READING_POSITION = 0.4`
  (`teleprompterView.ts:26`) exactly, an independent convergence (Cuevora's README
  describes this as a "Semi-transparent gradient highlight anchored at 40% viewport
  height," found before this pass even asked about padding). Its own end-of-scroll check
  — `el.scrollTop + el.clientHeight >= el.scrollHeight - 10` — only fires once the padded
  end is reached, by which point the real last line of text has already risen up through
  and past the 40% line.
- **Eyevinn/teleprompter** (`Eyevinn/teleprompter`, `display.css`/`display.js`, fetched
  2026-08-27): a second, structurally different mechanism for the same guarantee — the
  text container starts at **`top: 80%`** (i.e., the first line begins low, off/below the
  reading position) and is animated upward via `translateY`, rather than via a bottom
  padding box. Confirms the SHAPE ("never start the first line already sitting at the
  reading line, and give the scroll somewhere to go past the content's own natural
  height") is real across two independently-built engines, even though the mechanics
  differ (padding vs. initial offset).

**The arithmetic** (read directly off Cuevora's real numbers, generalised): with the
reading/focus line at fraction `f` down the box (`f = 0.4` here), the padding a real
prompter adds is roughly `padding-block-start ≈ f × box-height` (small — the first line
only needs to rise a little to reach the 40% line) and `padding-block-end ≈ (1 − f) ×
box-height` (large — the last line has to rise from the very bottom of the box, past the
40% line, before the scroll can stop). Cuevora's own `pt-28`/`pb-40` (Tailwind spacing
steps, not literally 28/40 of anything) land close to this shape without the source
showing the derivation algebraically — kept as an honest gap: treat "60vh" as evidence
for the ASYMMETRIC, reading-line-anchored SHAPE, not a constant to copy verbatim: the
studio should derive its own from the `READING_POSITION` it already has, which is more
self-consistent than a borrowed number.

**ROOT CAUSE, confirmed in the studio's own code.** `.tp-scroll`
(`apps/studio/src/pages/editor/teleprompter.css:89-106`) carries only a flat, symmetric
`padding-block: var(--w-space-6)` — a few-`rem` token, not a reading-line-anchored pair.
The Play effect (`TeleprompterLens.tsx:442-466`) computes `distance = scroller.scrollHeight
- scroller.clientHeight` and explicitly bails — `if (distance <= 0 ...) { setPlaying(false);
return }` — whenever that is non-positive. Any script (or, in this lens's per-section
design, any single SECTION) short enough that its rendered height plus the token padding
does not exceed the box's own client height produces exactly the silent "Play does
nothing" the owner reported — this reproduces with a real short document, not just in the
harness. And independent of that edge case, even a long script's last screenful can never
reach the 40%-down reading line today, because there is no padding to scroll into after
the text ends.

**Fix direction (a CSS/measurement data change at the shipped seam, not a new
mechanism).** Replace `.tp-scroll`'s flat `padding-block` with an asymmetric pair sized
off the box's own live height and the already-exported `READING_POSITION` — e.g.
`padding-block-start: calc(<box-height> * 0.4)`, `padding-block-end: calc(<box-height> *
0.6)`, computed wherever `measure()` (`TeleprompterLens.tsx`) already reads the box's live
`getBoundingClientRect()`, since the box's own `block-size: min(60vh, 32rem)` is itself
responsive and a static CSS `calc()` cannot follow it without also being expressed in
matching units. This single change fixes both the "Play does nothing on a short
section/script" bug AND the "last line never reaches the cue line" defect the lead-in/
lead-out shape exists to prevent — both are the same missing padding, not two bugs.

---

## Eighth pass, 2026-08-27 — an AUDIT of what shipped from the seventh pass: does the
## countdown's PAUSE glyph match a real convention, or was it invented past the grounding?

Grounds `reference/build-wave-grounding-2026-08-27.md` §G4(i). ADR 0132 §2 shipped:
"While the 3-2-1 runs, the button shows the pause glyph and `aria-pressed` is on — the
way a player shows pause while it buffers." **This pass checked that stated analogy
against real sources and it does not hold — the shipped choice is a THIRD option the
seventh pass's own grounding never offered, and the nearest real convention points the
other way.**

**What the seventh pass (T1(a), `owner-feedback-grounding-2026-08-27.md`) actually said,
re-read verbatim:** *"Keep 'Starting…' as the one legitimate text state (no icon
precedent found for a countdown in any player checked) — or show the countdown numeral
itself, matching the on-stage countdown."* Two options were offered — keep the text, or
show the numeral — and the grounding said plainly it found **no icon precedent for a
countdown** at all. Showing the PAUSE icon during the countdown is a third path the
grounding never named and never checked.

**Checked directly, 2026-08-27:** the real convention for a player's transport control
during a "the content is not yet playing but something is happening" state is a
**loading spinner, not the pause icon** — search-aggregated across multiple current UI
engineering sources on video-player buffering states (checked 2026-08-27): "the standard
convention is to replace the Play button with a spinner"; "a player can be both playing
and paused simultaneously... using a spinner instead of a pause button makes this
distinction clear to users"; the guidance is explicit that a spinner communicates "the
delay is due to content loading" as opposed to a state the user chose, which a pause
glyph would imply. **Video.js's own architecture corroborates this from the code side**:
it ships a *separate* `vjs-loading-spinner` component, distinct from `PlayToggle` (the
same component this studio's own `PlayTriangleIcon`/`PauseIcon` pair was transcribed
from, per the seventh pass above) — buffering is its own element, never a repurposed
state of the play/pause button. **No source found in this pass, or in the original
Elgato Prompter search this pass re-ran, documents a countdown-before-recording
control showing the PAUSE glyph** — Elgato's own help pages (`help.elgato.com`, fetched
2026-08-27) describe Play/Pause/chapter-navigation hotkeys but say nothing about the
control's face during a pre-roll countdown specifically.

**Verdict: the "like a player buffering" analogy in ADR 0132 §2 is NOT supported by the
real convention it invokes — the real convention for buffering is a spinner, a THIRD
glyph, not a repurposed pause icon — and it is not one of the two options the pass it
cites actually grounded.** The one thing the shipped choice gets right, independently
of the analogy: `aria-pressed` on during the countdown is defensible on its own terms
(the second press cancels the start, so the control genuinely is in an "on" state), but
the PAUSE GLYPH specifically is an invented third path.

**Corrected form, from the two options the seventh pass actually found evidence for**:
show the **countdown numeral itself** on the button face during the 3-2-1 (the seventh
pass's own second-choice, which doubles as the on-stage countdown the lens already
draws, so it needs no new number) — the closer of the two to what a viewer would
recognize (a timer running down before something starts, not a control in a paused
state), and it keeps `aria-pressed="true"` for the cancel-reads-as-stopping behaviour
ADR 0132 correctly wanted. "Starting…" as plain text (the seventh pass's other option)
remains the fallback if a numeral-on-glyph face is not practical to build. Neither
matches "the pause icon."

Checked 2026-08-27.

Checked 2026-08-27.
