# Teleprompter view controls — Elgato and three other real apps, checked control-by-control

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
