# Video player controls, scrubbing, and overlay mechanisms

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounding the owner-adopted **script-timed preview** (teleprompter + captions + on-screen text + quote cards + camera angles, played back against the studio's own estimated pace), at MECHANISM level per the owner's "ground the actual mechanism, not the idea" concern. **The universal player control set** (play/pause, seek bar, elapsed/total, CC, fullscreen, settings gear) is CONFIRMED as the browser-native baseline (MDN's own quoted list) plus YouTube's two additions — the one genuinely NEW surface here — with the seek bar's real two-way mechanism taken from Video.js's `seek-bar.js` (`percent = currentTime/duration`, and its inverse). **Scrub→script mapping** is CONFIRMED as the studio's OWN `frontTimes`/`sectionFrontTimeSeconds`/`derivedChapters` arithmetic read backwards — the same interval-containment shape as `TextTrack.activeCues`. **Caption-overlay positioning** is CONFIRMED from WebVTT's own cue-settings spec (`line`/`position`/`align`/`size`/`region`, default bottom-centre full-width) laid over the already-shipped `captionsFromSections()`. **On-screen-text/quote-card timing** (a gap the on-screen-text entry left open) is CONFIRMED as a 3–7s bounded broadcast window, Remotion's `<Sequence from/durationInFrames>` cited as the real time-interval-overlay mechanism. **Camera-angle switching** is CONFIRMED against Premiere's multicam swap-at-cut-point behaviour and the web's own `VideoTrackList` selected-index primitive — and the studio's `ShotRow.delivery` pack vocabulary already ships the exact "to-camera / to-camera-1 / to-camera-2" ids a switcher needs, restored by ADR 0058. **Teleprompter playback is already shipped** (`TeleprompterLens.tsx`) and independently confirmed against two real open-source teleprompters' `requestAnimationFrame`-delta-time scroll engines. **Teleprompter Appearance/Scrolling controls** are checked control-by-control against Elgato Prompter's own panel, three already shipped (font size, scroll speed via the pace clock, constant mode), two new and logic-bearing (current-line highlight, auto-loop) mapped onto `TeleprompterLens.tsx`'s existing measurement functions, Voice Sync correctly deferred (a live-mic, recording-time feature). **Overlay-toggle visibility** is CONFIRMED against NLEs' per-track "eye" convention. **Placement** (Lens vs. Shelf, ADR 0013) is laid out as evidence for a fifth read-lens recommendation, not a decision. Extends `on-screen-text-and-quote-graphics.md`, `timing-runtime-and-position.md` and `shot-lists-av-scripts-and-paper-edits.md` with dated pointers rather than duplicating their content. Checked 2026-08-22. **Second pass, same date, after the owner rejected the ADR 0074 build on sight** (text buttons instead of icons, overlays stuck on screen, a quote card spilling past the frame): the real icon-by-icon control set from actual shipped code — Plyr's own documented default `controls` array (`play, progress, current-time, duration, captions, settings, fullscreen`, icons as SVG sprite swaps) and Video.js's `PlayToggle` (icon+class+screen-reader-text swap, never visible text) — CONFIRMS no real player checked in either pass shows "Play" or "Full screen" as button text. New: SMPTE's updated broadcast safe-area percentages (Title Safe 90%, Action Safe 93%) for overlay containment, a gap the first pass never needed. And the stuck-captions defect is identified as the exact open question §3 of the first pass flagged and left undecided ("per-cue vs per-section timing granularity") — the build resolved it as "show every cue of the section at once," and the fix reuses the studio's own `runtimeMinutesForText`/`frontTimes` one level down (per-cue and per-anchor apportionment within a section) rather than needing new research. Full defect analysis and rebuild plan in [`../reference/preview-lens-regrounding-2026-08-22.md`](../reference/preview-lens-regrounding-2026-08-22.md). **Third pass, same date, a UX v2 redesign on top of the rebuild** (the owner's "ground it against the real YouTube player" ask): YouTube's real player is CONFIRMED responsive with named size modes (Default/Theater/Full screen/Miniplayer), not fixed pixel sizes — fetched directly from Google's own IFrame Player API doc (200×200 floor, 480×270 recommended 16:9 minimum) and YouTube's own "Change video player size" help page; the gear stays FLAT (no nested flyout — this studio already declined nested submenus elsewhere) with Captions keeping its own bar icon and four other toggles/pickers moving into the gear; the subtitle-language picker reuses the Captions deliverable's own language `<select>` verbatim, no new mechanism; and the default frame — a "Talking head" template slot — is confirmed as the studio's own `footage.talking-head` pack vocabulary and its `.dl-frame__slot` placeholder convention, not an invented label. Also finds a real per-Format data gap: `Format` has no `aspectRatio` field, so a Short previews in the same hardcoded 16:9 box a long-form video gets. Full grounding, recommendation and rebuild plan in [`../reference/preview-lens-ux-v2-grounding-2026-08-22.md`](../reference/preview-lens-ux-v2-grounding-2026-08-22.md). **Fourth pass, same date, after the owner DECIDED rather than picked from the third pass's options** (frame configurable from the gear; size set is four named steps — Small/Medium/Theater/Full, not three): per-frame shot-TYPE assignment is CONFIRMED real storyboard practice, Boords' own templates carrying "Shot type and framing" per individual frame (fetched directly), at the same per-row grain `shot-lists-av-scripts-and-paper-edits.md` already found for StudioBinder's "Shot Type" column — meaning the studio's own `ShotRow.footageType` is already the right field, and a frame chooser can reuse `cameraCutList`'s exact mechanism (§6) read against `footageType` instead of `delivery`. The manual-vs-automatic design fork this reuse implies is named as the one residual question research alone cannot close (recommended: automatic by default, gear row as override). The four size names are mapped honestly: Theater and Full match YouTube's own mode words exactly; Small matches a real but DIFFERENT taxonomy (Google's ad-targeting `VideoPlayerSize` band, not a YouTube player mode); Medium has no external name match and is carried on role alone (the unchanged baseline, "Default"/"Standard" by function). Full grounding in [`../reference/preview-lens-ux-v2-grounding-2026-08-22.md`](../reference/preview-lens-ux-v2-grounding-2026-08-22.md) §3a and §4.

_Checked 2026-08-22, grounding the script-timed preview (the owner-adopted feature that
plays the script through as a video mockup — teleprompter + captions + on-screen text +
quote cards + camera angles, all timed against the studio's own estimated pace). This
entry holds the ONE genuinely new surface's conventions — the player chrome, the
scrub↔content mapping, and the overlay-timing mechanisms — at MECHANISM level, not just
concept level, per the owner's explicit "ground the actual mechanism, not just the idea"
concern. It sits beside `timing-runtime-and-position.md` (front-time position, which this
reuses rather than repeats), `on-screen-text-and-quote-graphics.md` (the two on-screen
object kinds, which this reuses), `shot-lists-av-scripts-and-paper-edits.md` (delivery
per row, which this reuses for camera angles) and `transcripts-captions-and-translation.md`
(caption derivation, which this reuses)._

## 1. The universal media-player control set — CONFIRMED, browser-native baseline

**The mechanism, not just the look.** A native `<video controls>` element's default
control set exists because the browser reads a small set of element properties/events and
renders controls bound to them: `currentTime` (read/write, seconds), `duration`
(read-only), `paused`/`ended` (state), `play()`/`pause()` (commands), and the
`timeupdate`/`durationchange`/`play`/`pause`/`ended` events that let any UI (native or
custom) stay in sync. Every custom player control set — Video.js, Plyr, YouTube's own
chrome, this studio's future one — is a UI bound to exactly those properties and events;
none invents a different state model.

- **MDN's own worked example**, building a *custom* control bar to replace the native
  one, states the baseline it is reproducing: *"Most browser's default video control sets
  have the following functionality: Play/pause · Mute · Volume control · Progress bar ·
  Skip ahead · Go fullscreen."* [MDN — Cross-browser video player](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/cross_browser_video_player),
  checked 2026-08-22.
- **YouTube's chrome adds two to that baseline that matter here**: a **CC (captions)
  toggle** and a **settings gear** (quality/speed/captions/audio-track submenu) — both
  named plainly in reference material on the player: *"CC means closed captions... The
  gear opens a menu of options available for that video and device."* This is the
  concrete source for why the universal set in the owner's brief (play/pause, scrub bar,
  elapsed/total time, CC toggle, fullscreen, settings gear) is not invented — it is the
  browser-native six plus YouTube's own two additions, all bound to the same
  `currentTime`/`duration`/events model. Checked 2026-08-22 (search-aggregated; YouTube
  does not publish a single authoritative control-set page, so this is corroborated by
  the shared behaviour of the trade's dominant player rather than one spec).
- **The seek bar's own mechanism, from real open-source code**: Video.js's
  `SeekBar` component (`src/js/control-bar/progress-control/seek-bar.js`) computes the
  displayed position as `percent = currentTime / duration` on every `timeupdate`, sets
  `aria-valuenow` to that percentage, and on drag does the inverse — `newTime = distance *
  duration`, where `distance` is the pointer's fraction across the bar's width — then
  calls the player's seek. This is the exact two-way mapping (time→percent for drawing,
  percent→time for scrubbing) any scrub bar needs, native or custom.
  [videojs/video.js — `seek-bar.js`](https://github.com/videojs/video.js/blob/main/src/js/control-bar/progress-control/seek-bar.js),
  checked 2026-08-22.
- **Accessibility contract**: the ARIA Authoring Practices Guide's media-player guidance
  (as implemented by Video.js and Red Hat's design system, both citing it) requires each
  control to carry a name (visible label or `aria-label`) and the right role — a seek bar
  is a **slider** (native `<input type="range">` or `role="slider"` with
  `aria-valuenow`/`aria-valuemin`/`aria-valuemax`), and state changes (play/pause,
  captions on/off, fullscreen) are announced through a visually-hidden live region so a
  screen-reader user hears them without watching the bar. [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/),
  [Video.js — Accessibility](https://videojs.org/docs/framework/html/concepts/accessibility),
  checked 2026-08-22.

**Verdict:** the six-to-eight-control set in the brief (play/pause, seek bar,
elapsed/total time, CC toggle, fullscreen, settings gear) is CONFIRMED as the browser-
native baseline plus YouTube's own two additions — not YouTube branding, the shared
behaviour every mainstream player converges on. **This is the one genuinely NEW surface**
in the whole feature: the studio has never shipped a control bar bound to a play/pause/
seek state machine before. Its FORM must be transcribed from this control set, sized and
styled in the studio's own chrome language (ADR 0033), not invented.

## 2. Scrub → script mapping — CONFIRMED mechanism, and it is the studio's OWN arithmetic

**The real mechanism, generically.** Every player that lets a scrub position resolve to
"what's showing right now" runs the same shape of lookup: given the current time `T`,
find the item (video frame, caption cue, chapter) whose `[start, start+duration)` interval
contains `T`. This is literally the `TextTrack.activeCues` mechanism the browser runs on
every `timeupdate`: each `TextTrackCue` carries a `startTime`/`endTime`, and the set of
"active" cues is exactly those whose interval contains the current playback position.
[MDN — `TextTrack.activeCues`](https://developer.mozilla.org/en-US/docs/Web/API/TextTrack/activeCues),
checked 2026-08-22. A chapters list resolves the identical way: NLE timeline in-points and
YouTube's own chapter list are both "find the last start ≤ T" over a sorted array of
starts — the same shape `timing-runtime-and-position.md` already grounds for front-time.

**This is not a new number to invent — it is `frontTimes`/`sectionFrontTimeSeconds`,
read the other direction.** The studio already computes, for every section, a cumulative
start (`packages/core/src/runtime.ts:113` `frontTimes()`, consumed by
`packages/core/src/document.ts:2171` `sectionFrontTimeSeconds()`) and a duration
(`packages/core/src/packaging.ts:446` `DerivedChapter.startSeconds`/`durationSeconds`,
built by `derivedChapters()` at `packaging.ts:504`). Scrubbing to time `T` is the
**inverse** of the lookup the studio already ships for chapters: instead of "section N →
its start", it is "given `T`, find the section whose `[startSeconds, startSeconds +
durationSeconds)` contains `T`" — a linear or binary scan over the same
`DerivedChapter[]` array `derivedChapters()` already returns, exactly mirroring
`TextTrack.activeCues`'s comparison and `SeekBar`'s `percent = currentTime / duration`
direction (here: `T / totalSeconds` for the bar's fill, and the interval-containment scan
for "which section is showing").

**Honesty label carries over unchanged.** ADR 0051's `~` convention
(`formatFrontTime()`, `packaging.ts:479`) already states the position is a proxy stacked
on a proxy, error accumulating down the list. A scrub bar reading this same arithmetic
must carry the identical label — the preview's elapsed-time readout is `~04:10`, not
`04:10`, for exactly ADR 0051's stated reason.

## 3. Caption overlay — CONFIRMED, WebVTT's own cue-settings mechanism

**The real mechanism.** WebVTT positions a caption box with five settings on each cue:
`line` (offset from the viewport edge, orthogonal to the writing direction — default
`auto`), `position` (indent, orthogonal to `line` — default `auto`), `align` (`start` /
`center` / `end` / `left` / `right` — default `center`), `size` (cue-box width as a
percentage — default 100%), and `region` (groups cues into a named rollup area, borrowed
from CEA-608/708 rollup captioning). [W3C — WebVTT: The Web Video Text Tracks Format
(TR)](https://www.w3.org/TR/webvtt1/), checked 2026-08-22. The plain-language upshot: a
caption box's default position is bottom-centre, spanning the width of the frame — which
is exactly the "safe area, bottom-anchored" box every broadcaster and every video
platform's caption renderer defaults to, because they are all implementing this same
default (`line: auto`, `align: center`, `size: 100%`).

- **This is what the studio already derives, one layer down.** `captionsFromSections()`
  (`packages/core/src/captions.ts:152`) already produces the CUE TEXT — split into lines
  by the BBC/Netflix rules the file documents — per section, in section order. The
  preview's caption overlay needs only the TIMING half WebVTT's active-cue mechanism
  supplies: each cue's on-screen window is its section's `[sectionFrontTimeSeconds,
  + that section's share of the section's duration)`, and the DEFAULT box position/align/
  size are WebVTT's own defaults — nothing to invent, nothing pack-specific.
- **Per-language reuse**: `captionsFromSections` already takes `sections: { id, body
  }[]`, so a translated language's cues (LANG-011, ADR 0053) reuse the identical deriver
  and the identical caption-box defaults — one mechanism, N languages, exactly the
  pattern `transcripts-captions-and-translation.md` already confirms for the caption
  deliverable itself.

**Verdict:** the caption overlay is CONFIRMED to have a real, load-bearing spec (not a
convention someone eyeballed) for both its TEXT (already derived) and its BOX (WebVTT's
default line/position/align/size) — nothing here is a new invention, only a new place to
render an existing derivation with a real default position.

## 4. On-screen text (lower third) overlay — timing convention added to the existing entry

`on-screen-text-and-quote-graphics.md` already confirms the lower-third/quote-card OBJECT
model (name+role vs quote+speaker+source) and the studio's `LowerThirdFrame`/
`QuoteCardFrame` components that draw them as static template frames. What that entry did
not need and this feature does: **how long one stays on screen.** Broadcast practice
converges on a **3–7 second display window per lower third**, read within the first few
seconds of a new speaker or fact appearing, never left up indefinitely (the specific
figures vary source to source — "5 to 10 seconds," "3 to 6 seconds," "5–7 seconds works
for most" — but every source agrees on the SHAPE: a short, bounded window, not a duration
computed from anything else). [Be.Live — Lower Third: Definition and Design
Strategies](https://blog.be.live/lower-third-definition-and-design-strategies-for-your-live-stream/),
[School of Motion — Sports Lower Thirds](https://schoolofmotion.com/blog/sports-lower-thirds),
checked 2026-08-22. Applied here: a `ScreenNote`'s on-screen window in the preview is its
anchor's front-time as the START, and a STATED, honestly-labelled fixed default duration
(the research gives no single number to derive from words — this is a genre convention,
not a words-per-second fact) — closer to Remotion's `<Sequence from={} durationInFrames=
{}>` model (below) than to the caption overlay's per-sentence timing.

## 5. Quote-card overlay — same mechanism as (4), position confirmed by the existing entry

The quote-card's on-screen POSITION (a portrait/photo slot "beside the quotation," per
`on-screen-text-and-quote-graphics.md`'s NBCU "fullscreen" citation) is already grounded;
what it shares with (4) is the timing mechanism — an anchor front-time start plus a
bounded on-screen window, not a per-word computation. Both are **time-interval overlays**
in the same sense a code-driven video-overlay framework models them: Remotion's
`<Sequence>` component "time-shift[s] the display of your components," taking `from`
(start) and `durationInFrames` (window), and by default renders children absolutely
positioned so multiple sequences layer/overlay each other automatically — the exact
shape a lower-third layer and a quote-card layer need to coexist over the same teleprompter
frame. [Remotion — `<Sequence>`](https://www.remotion.dev/docs/sequence), checked
2026-08-22. Position (background vs. side, per the owner's brief) is CSS placement on
that same absolutely-positioned layer — a static choice on the frame, matching
`QuoteCardFrame`'s own `.dl-frame__slot`/`.dl-frame__card` layout
(`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx:416-455`), not a new
positioning system.

## 6. Camera-angle switch — CONFIRMED mechanism, and the studio's pack data already names it

**The real mechanism, at two levels.** (a) **Editorial**: Premiere Pro's multicam
mechanism is "swap the active source at a cut point" — angles are synced clips, and the
editor's action (a click or a number-key press during playback) both changes what's
shown AND records a cut point on the timeline at the current time: *"Pressing number keys
during playback automatically cuts between camera angles and generates timeline edits on
the fly."* [MASV — Multicam Editing in Adobe Premiere Pro](https://masv.io/blog/multicam-editing-premiere),
checked 2026-08-22. (b) **Platform primitive**: the web's own multi-track media API models
exactly this — a `VideoTrackList` holds multiple `VideoTrack`s, exactly one of which is
selected/active at a time (`selectedIndex`), and a `change` event fires when the active
track swaps — i.e. "one of N sources is live," the same shape as a multicam cut list, one
level below any editor's UI. [MDN — `VideoTrackList`](https://developer.mozilla.org/en-US/docs/Web/API/VideoTrackList),
checked 2026-08-22.

**The studio already has the DATA for this, not just the concept.** `ShotRow.delivery`
(`packages/core/src/documentDeliverables.ts:79-104`, restored on the row by ADR 0058) is
a pack-declared id per anchored passage, and the pack's own delivery vocabulary
(`packages/packs/src/deliverableSpecs.ts:369-375`) already enumerates
`delivery.to-camera`, `delivery.to-camera-1`, `delivery.to-camera-2`,
`delivery.piece-to-camera`, `delivery.voice-over`, `delivery.off-camera`,
`delivery.interview` — i.e. **"main / cam 1 / cam 2" is not a UI label to invent, it is
three of the seven delivery ids the shot list already offers per passage.** Walking
`ShotRow`s in front-time order (the same order `derivedChapters`/`frontTimes` already
establish) and reading each row's `delivery` produces exactly the cut-list Premiere's
multicam mechanism describes: `{ time: <that row's front-time>, angle: <its delivery id>
}` pairs — the studio's own equivalent of a multicam "generate cuts on the timeline"
result, built from data the writer already entered, not derived fresh.

**What is genuinely new**: there is no camera FOOTAGE, so the "angle" is a labelled
static frame (the row's `footageType`/`visual` text, drawn the same honest-drawing way
`LowerThirdFrame`/`QuoteCardFrame` already draw a picture slot) — never a real video feed
switching. The mechanism (cut list, active-index swap) is real; the RENDERING is a mock
frame, matching the studio's pre-production law.

## 7. Teleprompter playback — ALREADY SHIPPED, and it already uses the real mechanism

`TeleprompterLens.tsx` (`apps/studio/src/pages/editor/TeleprompterLens.tsx`) already
implements Play/Pause (`:246-253`), a measured words-per-line/words-per-screen readout
(`:146-174`, R10's own "derived, not invented" rule), three named type-size steps in
R10's 48–72pt band (`:53-57`, ADR 0057), and constant-speed auto-scroll timed to the
studio's own speaking clock (`:196-225`): `pxPerMs = distance / (seconds * 1000)`, stepped
every animation frame via `requestAnimationFrame` and `(now - last) * pxPerMs`.

**This is not a studio-only invention — it is the same mechanism a real open-source
teleprompter uses.** Eyevinn's open-source web teleprompter offers "adjustable reading
speed from 60–300 words per minute, and smooth text scrolling based on reading speed"
[GitHub — Eyevinn/teleprompter](https://github.com/Eyevinn/teleprompter); Cuevora's own
scroll engine explicitly "uses `requestAnimationFrame` over CSS animations… a JS animation
loop with delta-time interpolation for frame-accurate speed changes" [GitHub —
iclectic/Cuevora](https://github.com/iclectic/Cuevora) — the identical rAF-plus-elapsed-
delta pattern `TeleprompterLens.tsx:214-223`'s `step(now)` function already runs. Checked
2026-08-22. **Verdict: element 7 needs no new grounding — it is confirmed against a real
open-source implementation and it is already shipped.** The preview reuses this lens's
scroll engine rather than building a second one.

## 8. Teleprompter Appearance/Scrolling controls — Elgato Prompter's panel, checked control-by-control

Elgato Prompter (a current commercial teleprompter app/hardware companion) ships its
controls in two named groups, which is the direct real-world precedent for the brief's
list:

- **Appearance**: Font Size ("select a suitable text size for readability"), Horizontal
  Margin / Vertical Margin ("adjusts text alignment horizontally/vertically"), Line
  Spacing ("sets the space between lines"), Text colour, Background colour.
- **Scrolling**: Scroll Speed ("adjust the auto-scrolling speed to match your speaking
  rate"), Auto-scroll (return to top when re-enabled), **Auto-loop** ("cycle through the
  script continuously… for practice sessions or repeated delivery"), **Reading Position**
  and **Highlight** (present with constant-speed scrolling OR Voice Sync, "highlight the
  line you're reading"), **Constant mode** (fixed-rate scrolling, the studio's own current
  behaviour) vs **Voice Sync** ("scrolls automatically as you speak… requires [live mic /
  GPU], adapts to your reading pace" — explicitly a LIVE recording-time feature).
  [Elgato Help — Prompter Text Mode](https://help.elgato.com/hc/en-us/articles/25112273601549-Elgato-Prompter-Text-Mode),
  checked 2026-08-22 (search-aggregated: the source page returned 403 to a direct fetch;
  the quoted terms are the publisher's own words as surfaced by search, not a paraphrase,
  and should be re-verified with a direct read if the exact control copy becomes
  load-bearing).

**Mapped against what the studio already ships:**

| Elgato control | Studio status | Mechanism |
|---|---|---|
| Font Size | **Shipped** — `SIZES` ladder, `TeleprompterLens.tsx:53-57` (ADR 0057) | three named steps, not a slider |
| Scroll Speed | **Shipped** — the format's `tempoWpm` via `spokenWpm()`, Preferences ▸ pace (ADR 0015/ADR 0034) | not a separate number; the same clock every surface reads |
| Constant mode | **Shipped** — the only mode `TeleprompterLens.tsx` has (`:196-225`) | uniform `distance/seconds` rate |
| Horizontal/Vertical Margin, Line Spacing, Text/Background colour, Opacity | **NEW** | CSS-only presentation settings; no core data implication |
| Reading Position + Highlight (current line) | **NEW, and logic-bearing** | needs a "which line is under the reading marker" computation — the natural extension of `measure()`'s existing DOM walk (`TeleprompterLens.tsx:146-174`, which already reads each `.tp-line`'s `getBoundingClientRect()`): the current line is whichever line's rect intersects the configured reading-position fraction of the viewport height at the current `scrollTop`, the geometric sibling of `activeCues`'/the scrub mapping's "does this interval contain the current position" check |
| Auto-loop | **NEW** | restart scroll at 0 on reaching the end, a one-line change to the existing `step()` completion branch |
| Voice Sync | **DEFERRED, per the brief** — needs a live mic, which is a recording-time input the pre-production studio has no access to | not grounded further |

**Verdict:** every Appearance/Scrolling control in the brief has a real, named precedent
(Elgato) and the studio's own shipped baseline already covers three of them from R10's
research. The two logic-bearing NEW ones (current-line highlight, auto-loop) both extend
`TeleprompterLens.tsx`'s existing measurement/scroll functions rather than requiring a new
mechanism family.

## 9. Overlay/layer visibility toggles — CONFIRMED, the NLE per-track "eye" convention

Real precedent for "show/hide one overlay kind without touching its data": Premiere Pro's
timeline track header carries a per-track visibility toggle (the "eye" icon) that mutes
that track's contribution to the Program monitor without altering anything on the track —
*"the eye icon mutes video visibility… Shift-click the visibility icon on any video track
to toggle visibility on/off."* DaVinci Resolve ships the equivalent per-track show/hide.
[Creative COW — Toggle visibility video tracks](https://creativecow.net/forums/thread/toggle-visibility-video-tracks/),
checked 2026-08-22. Applied here: each overlay KIND (captions / on-screen text / quote
cards / camera angle) is one boolean UI-only toggle — a preview-time display flag, never
a change to any `ScreenNote`/`ShotRow`/caption record — mirroring the NLE's "the toggle
changes what's shown, not what's on the track." A settings-gear submenu (YouTube's own
shape, §1) is the alternate, equally real form for the SAME toggles, grouped behind one
control instead of one-icon-per-layer; both are attested, and which one fits the studio's
existing control-bar budget is a form decision for the build brief, not a research gap.

## 10. Where it lives — evidence for the ADR 0013 recommendation (not a decision)

The studio's four read lenses (`Skim`, `Reels`/Shorts, `Coverage`, `Teleprompter` — all
listed together at `apps/studio/src/pages/editor/EditorPage.tsx:1150`, "target:
'manuscript' | 'skim' | 'reels' | 'coverage' | 'prompter' | 'comparison'") are each "a
derived read view over the one continuous page… never a mode that gates editing," per
`TeleprompterLens.tsx`'s own header comment. `bottom-panels-across-studios.md` (checked
2026-08-21) separately confirms the Shelf's bottom position is right for
navigation/position tooling specifically because the studio owns a DERIVED runtime
(Timeline), not for a full preview surface. The script-timed preview needs a large
composited stage (video-frame mockup + overlay layers), which is the shape a LENS takes,
not the shape a Shelf strip takes (the Shelf's own container budget, ADR 0013, is two
tabs and a narrow band). **This entry's evidence points at a fifth Lens**, reusing the
Teleprompter lens's own scroll/measurement engine and the Shelf's Timeline for the scrub
bar's position math — recorded as evidence for the spec's recommendation, not a decision.

## Second pass, 2026-08-22 — re-grounding after the owner's rejection

ADR 0074 shipped from this entry, and the owner rejected the build on sight: text-labelled
buttons instead of icons, overlays that never disappear, a quote card spilling past the
frame. Full defect analysis and rebuild plan:
[`reference/preview-lens-regrounding-2026-08-22.md`](../reference/preview-lens-regrounding-2026-08-22.md).
Three findings new to this pass, kept here because they are durable conventions, not
one-off bug notes:

- **The real icon-by-icon control set, from actual shipped code, not just the concept.**
  Plyr's own documented default `controls` array (`CONTROLS.md`) gives the exact real
  order: `play-large, restart, rewind, play, fast-forward, progress, current-time,
  duration, mute, volume, captions, settings, pip, airplay, download, fullscreen` — icons
  are SVG **sprite** references (`<use xlink:href="#plyr-play">`), and every toggle
  control ships BOTH icon states in the DOM, swapping visibility classes rather than
  printing a text label. [sampotts/plyr —
  `CONTROLS.md`](https://github.com/sampotts/plyr/blob/master/CONTROLS.md), checked
  2026-08-22. Video.js's `PlayToggle` (`control-bar/play-toggle.js`) confirms the same
  shape from a second real player: `setIcon('pause')`/`setIcon('play')` paired with a CSS
  class swap (`vjs-playing`/`vjs-paused`) and a screen-reader-only control-text update —
  the visible face is icon-only in both real players checked. [Video.js —
  `play-toggle.js`
  source](https://docs.videojs.com/control-bar_play-toggle.js.html), checked 2026-08-22.
  **No real player checked in either pass prints "Play" or "Full screen" as visible
  button text** — confirms the owner's report was not a style nitpick but a genuine
  divergence from every surveyed implementation.
- **Broadcast title-safe/action-safe percentages, real and citable, for overlay
  containment** — a gap the first pass never needed (it grounded caption-box position via
  WebVTT defaults, but never an explicit containment/margin rule for the graphic
  overlays). SMPTE's updated HDTV standard: **Title Safe 90%, Action Safe 93%** of the
  frame (superseding the SD-era 80%/90% figures, both still in circulation). [H2R
  Graphics — Broadcast Safe Area & Title Safe
  Overlay](https://h2r.graphics/tools/safe-area/), corroborated by
  [Veneratech](https://www.veneratech.com/blogs/what-is-title-safe-and-why-it-still-matters-in-modern-video-production)
  and [Wikipedia — Safe area
  (television)](https://en.wikipedia.org/wiki/Safe_area_(television)), all checked
  2026-08-22. Applied: every Preview overlay sits within a ~5%-margin safe box inside
  `.pv-stage`, not flush to the frame edge — the concrete rule the shipped
  `.pv-overlay`/`.pv-overlay--quote` CSS never stated.
- **The stuck-captions defect is a granularity bug the first pass explicitly left open,
  not a fresh mistake.** This entry's own §3 (above) flagged "per-cue vs. per-section
  timing granularity inside one section" as an open question for the build brief to
  confirm. The build resolved it as "show every cue of the active section at once,
  unchanging until the section itself changes" — which is what "stuck" looks like for any
  section with more than one sentence. The fix (worked out in the reference doc above,
  not repeated here) needs no new external research: it reuses the studio's OWN
  `runtimeMinutesForText` and `frontTimes` (`packages/core/src/runtime.ts`) one level
  down — apportioning a section's already-derived duration across its own caption cues
  and anchored notes/shots by their own word content and character offset, the same
  arithmetic `derivedChapters` already runs for whole sections, just applied to a smaller
  span of text. This closes the open question the first pass correctly declined to
  answer without seeing it built first.

## Third pass, 2026-08-22 — UX v2: bar-vs-gear, real YouTube sizes, default frame, language

The owner reviewed the icon/timing/containment rebuild (second pass) and asked for a
COHERENT UX redesign on top of it: drop the one text button, make the script-text overlay
opt-in, ground the default frame, offer real YouTube-shaped sizes instead of two fixed
numbers, consolidate scattered toggles into the gear, and add a subtitle-language picker.
Full grounding, recommendation and rebuild plan:
[`reference/preview-lens-ux-v2-grounding-2026-08-22.md`](../reference/preview-lens-ux-v2-grounding-2026-08-22.md).
New findings kept here as durable conventions:

- **YouTube's real player is RESPONSIVE with NAMED SIZE MODES, not a set of fixed pixel
  sizes.** Fetched directly (not search-summarised) from Google's own pages: the IFrame
  Player API doc states a 200×200px floor and recommends 16:9 embeds be **at least
  480×270px**, with a 640×360px worked example [Google for Developers — YouTube Embedded
  Players and Player
  Parameters](https://developers.google.com/youtube/player_parameters), fetched
  2026-08-22. YouTube's own "Change video player size" help page names **four size modes
  with no fixed pixel numbers for any of them** — Default (adapts to the browser window),
  Theater ("a large player without going into full screen"), Full screen, Miniplayer
  [YouTube Help — Change video player
  size](https://support.google.com/youtube/answer/6052392?hl=en), fetched 2026-08-22. The
  historical default-embed-size post (640×385 for 16:9) is kept as a dated data point,
  not current guidance [YouTube Blog — New Default Size for Embedded
  Videos](https://blog.youtube/news-and-events/new-default-size-for-embedded-videos/),
  fetched 2026-08-22 (historical). The studio's own precedent for a "named steps, not a
  drag handle" size control already ships — View ▸ Editor width's Standard/Wide/Full
  (`commands.ts:1608-1638`) — so the fix is Standard/Theater/Full-screen named steps, not
  a pixel picker, and the aspect ratio itself needs a NEW per-Format data field
  (`Format.aspectRatio`, `packages/packs/src/formats.ts` has none today) so a Short
  (`SHORT_VIDEO_FORMAT`, 9:16-native) stops previewing inside a 16:9 box.
- **The gear stays FLAT — YouTube's own gear is text rows, and this studio has already,
  independently, declined nested flyout submenus.** `toolbars-and-formatting-controls.md`'s
  fifth pass already found `ContextMenu.tsx:26-28`'s own stated no-submenus decision; this
  pass applies the same finding to the Preview gear rather than building YouTube's real
  two-level Subtitles/CC flyout. The bar-vs-gear split settled: Captions keeps its own bar
  icon (matching YouTube's CC quick-toggle exactly); On-screen text/Quote cards/Camera
  angle/the new Script-text toggle/the new Language picker all live in the gear, one flat
  level, text rows — no icons inside an open menu, confirmed again this pass.
- **The subtitle-language menu needs no new mechanism — it is `DeliverablesView.tsx`'s own
  `Captions` node's language switcher, verbatim.** `translationsOf(doc)` /
  `translationSectionBodies` (`packages/core/src/translations.ts`) already back an
  identical `<select>` (`DeliverablesView.tsx:503-514`), gated on `translations.length > 0`
  — reused, not reinvented, for the preview's own caption overlay.
- **The default frame — "Talking head" — is confirmed as the studio's OWN pack data, not
  an invented label**: `packages/packs/src/deliverableSpecs.ts:353`,
  `footage.talking-head`, first in the footage-type vocabulary, with the pack's own comment
  citing "documentary/explainer practice." Script-template surveys and explainer-format
  breakdowns (search-aggregated, checked 2026-08-22) corroborate talking-head as the BASE
  shot of exactly this genre, with b-roll composited over it as the augmentation layer, not
  the base. The studio's own `.dl-frame__slot` placeholder convention
  (`deliverables.css:643-660`, dashed border, "reads as 'something goes here'") is the
  visual form to reuse, scaled to fill the stage — not a new placeholder style.

## Fourth pass, 2026-08-22 — the owner DECIDES: a configurable frame, and four named sizes

The owner reviewed the third pass and made two decisions rather than picking from its options:
the default frame must be **configurable from the gear**, and the size set is **four named
steps — Small / Medium / Theater / Full**, not the three the third pass recommended. This pass
grounds HOW to build both. Full grounding, the residual open fork, and the rebuild plan:
[`reference/preview-lens-ux-v2-grounding-2026-08-22.md`](../reference/preview-lens-ux-v2-grounding-2026-08-22.md)
(§3a, §4). New findings kept here as durable conventions:

- **Per-frame shot-TYPE assignment is real storyboard practice, at the SAME grain the studio
  already stores it.** Boords' own storyboard templates carry "Shot type and framing" as a
  named field on every individual frame, fetched directly
  [boords.com/storyboard-template](https://boords.com/storyboard-template), 2026-08-22 —
  corroborating, from the footage-origin side, what `shot-lists-av-scripts-and-paper-edits.md`
  already found from the camera-department side (StudioBinder's own per-row "Shot Type"
  column). `ShotRow.footageType` (`packages/core/src/documentDeliverables.ts:79-104`) is
  already this exact field at this exact grain — one pack id per anchored passage — so a
  frame chooser can read data the studio already collects rather than adding a field. Full
  detail moved to
  [`shot-lists-av-scripts-and-paper-edits.md`](shot-lists-av-scripts-and-paper-edits.md#extended-2026-08-22--per-frame-shot-type-assignment-footage-origin-for-the-preview-lenss-configurable-frame)
  so it is not duplicated across two entries.
- **The manual-vs-automatic fork could not be closed by research alone, and is named rather
  than guessed at.** YouTube's own gear rows (Quality, Speed, Captions language) configure HOW
  a fixed video is watched, never WHAT is on screen at a given moment — a real video has
  nothing to configure there, it is simply what was filmed. So "a YouTube-style gear row" is
  the right CONTROL SHAPE to borrow but not the right ANALOGY for a control that changes what
  the frame shows. The storyboard precedent above (a shot type carried per frame) argues for
  an AUTOMATIC per-section read of `ShotRow.footageType`, mirroring the already-shipped
  `cameraCutList`/`activeCameraAt` mechanism (§6 above) applied to `footageType` instead of
  `delivery`. The recommendation reached — automatic by default, with the gear's `Frame` row
  as a manual OVERRIDE — is flagged in the reference doc as needing one direct owner
  confirmation before build, since "configurable from the gear" alone reads as pointing at
  manual-only.
- **The four size names map unevenly onto real, named precedents — stated honestly rather than
  smoothed over.** Two of the owner's four names are YouTube's own UI-mode words, exact matches
  (Theater, Full — both already sourced in the third pass, above). "Small" matches a real,
  Google-published NAME, but from a different taxonomy than YouTube's player UI: the Display &
  Video 360 API's `VideoPlayerSize` bands a player Small (<400×300), a size classification for
  ad targeting, not a YouTube player mode (YouTube's nearest concept, Miniplayer, is a
  differently-shaped corner-persistent player this single-pane lens has no equivalent for).
  "Medium" has no external name match at all and is carried on ROLE alone — the unchanged
  baseline size, matching what YouTube calls "Default" and this studio previously called
  "Standard" (`commands.ts:1608-1638`) by function, not by word. Recorded so a later reader
  does not assume all four names come from one source.
