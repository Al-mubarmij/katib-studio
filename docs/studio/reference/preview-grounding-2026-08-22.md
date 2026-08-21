# The script-timed preview — the grounded spec (2026-08-22)

> **Status (2026-08-22): BUILT as ADR 0074** — the fifth read lens (`PreviewLens`), scrub +
> play with the four timed overlay layers, from this spec. Both forks decided (A = both scrub
> AND play; B = a fifth lens). The one new surface (the control bar) is transcribed from §1;
> `sectionAtFrontTime` is the core reader for §2; overlays reuse `LowerThirdFrame`/
> `QuoteCardFrame` and `captionsFromSections`; the camera cut list walks `ShotRow.delivery`.
> Play is delegated to an injected driver (default `wallClockDriver`); lens registration into
> `EditorPage.tsx`/`ProseCanvas` and the teleprompter-engine play wiring are the
> orchestrator's integration step (see ADR 0074 § Integration).

**What this is.** The durable, on-disk grounding for the script-timed preview — a
preview screen that plays the script through as a video mockup, using the timing the
studio already estimates: teleprompter words scrolling at the script's pace, and
(togglable) captions/subtitles, on-screen text (lower thirds), quote cards timed to
their anchor's moment, and camera-angle switching (main / cam 1 / cam 2). Wears the
universal video-player control pattern (play/pause, seek bar, elapsed/total time,
captions toggle, fullscreen, settings gear) — the shared pattern every player uses, not
YouTube's branding. **Voice is deferred** and not grounded here.

**Why it exists.** The owner's hard rule: zero invention — every element here is
implemented in thousands of products; find the real implementation/convention for each,
with a citable reference, and map it to a control the studio already ships. If no real
precedent exists for something, flag it rather than composing one from taste. A second,
sharper instruction mid-pass: for every LOGIC-BEARING element, ground the actual
MECHANISM (the real algorithm/API/spec, and — where one exists — a named real
implementation someone actually looked at), not just the concept. This spec follows
that: each logic-bearing row below states the mechanism and cites real code or a real
spec section, not only "this is a known idea."

**Research base.** New corpus entry:
[`research/video-player-and-preview-patterns.md`](../research/video-player-and-preview-patterns.md)
(mechanism-level detail for every logic-bearing element, sources named, checked
2026-08-22). Extended with dated pointers (not duplicated): `on-screen-text-and-quote-
graphics.md`, `timing-runtime-and-position.md`, `shot-lists-av-scripts-and-paper-edits.md`.
Reused without change: `transcripts-captions-and-translation.md`.

**Standing rules that bind every element below**

- **Pre-production only.** No real footage, no finished/dynamic visuals, no audio.
  Camera "angles" are labelled static mock frames (the same honest-drawing law
  `LowerThirdFrame`/`QuoteCardFrame` already follow), never a real feed switching.
- **Everything on the timeline is an ESTIMATE**, carrying ADR 0051's `~` convention
  (`formatFrontTime`, `packaging.ts:479`) exactly as the chapters/front-time surfaces
  already do — words × pace + held silence, error accumulating down the list. No fake
  precision presented as a measurement (ADR 0004). No scores or verdicts anywhere in
  this feature.
- **No new number is invented.** Every clock, position, or duration below is either
  already derived by the core (`frontTimes`, `sectionFrontTimeSeconds`,
  `derivedChapters`, `spokenWpm`/`tempoWpm`) or is a genre convention with a real cited
  range (e.g. the lower-third display window), never a words-based formula invented for
  this feature alone.
- **Zero new visual controls where a shipped one exists.** The player chrome is the one
  genuinely new surface (§1) and must be transcribed from the real control set named
  below — not composed.

---

## Element-by-element grounding

### 1. The universal video-player control set

- **Real source (mechanism):** browser-native `<video>` state model —
  `currentTime`/`duration`/`paused`/`ended` properties, `play()`/`pause()`, and
  `timeupdate`/`durationchange`/`play`/`pause`/`ended` events, which every control set
  (native or custom) binds to. MDN's own quoted baseline: *"Play/pause · Mute · Volume
  control · Progress bar · Skip ahead · Go fullscreen."* YouTube's chrome adds a **CC
  toggle** and a **settings gear** on top of that baseline. [MDN — Cross-browser video
  player](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/cross_browser_video_player);
  search-aggregated YouTube control descriptions (no single authoritative YouTube page
  exists; corroborated by the shared behaviour of the trade's dominant player).
- **Named real code:** Video.js `SeekBar`
  (`src/js/control-bar/progress-control/seek-bar.js`) — `percent = currentTime /
  duration` on `timeupdate`; drag computes `newTime = distance * duration` and seeks.
  [videojs/video.js on GitHub](https://github.com/videojs/video.js/blob/main/src/js/control-bar/progress-control/seek-bar.js).
  Accessibility contract: ARIA APG media-player pattern — named controls, slider role
  with `aria-valuenow`, state changes announced via a visually-hidden live region.
- **Shipped studio control it reuses:** none directly — the closest siblings are
  `TeleprompterLens.tsx`'s own Play/Pause button (`:246-253`) and type-size step group
  (`:264-276`, `role="group"`/`aria-pressed`, the studio's own accessible toggle-group
  shape) and the Shelf's `TabStrip` pattern (`patterns.test.ts`'s declared single
  implementation for a tab strip) for any settings submenu.
- **NEW surface?** **Yes — the one genuinely new surface in the whole feature.** Its
  FORM must be transcribed control-by-control from the set above (play/pause, seek bar
  as a real slider, elapsed/total time text, CC toggle, fullscreen, settings gear),
  styled in the studio's own chrome language (ADR 0033), never invented freehand.
- **Open questions:** none research-side; a build brief must pin exact icon set and
  placement against the studio's existing icon system (`icon-systems.md`).

### 2. Scrub ↔ script mapping

- **Real source (mechanism):** the browser's own `TextTrack.activeCues` model —
  compares current playback position against each cue's `startTime`/`endTime` and
  returns whichever intervals contain it. [MDN —
  `TextTrack.activeCues`](https://developer.mozilla.org/en-US/docs/Web/API/TextTrack/activeCues).
  Video.js `SeekBar`'s `percent = currentTime/duration` (§1) is the same relationship
  used to draw the bar's fill.
- **Shipped studio control it reuses:** this is **the studio's own arithmetic, read
  backwards** — `frontTimes()` (`packages/core/src/runtime.ts:113`), consumed by
  `sectionFrontTimeSeconds()` (`packages/core/src/document.ts:2171`) and
  `derivedChapters()` (`packages/core/src/packaging.ts:504`, returning
  `DerivedChapter.startSeconds`/`durationSeconds` per section, `packaging.ts:446-459`).
  Scrubbing to time `T` is: scan `derivedChapters()`'s array for the section whose
  `[startSeconds, startSeconds + durationSeconds)` contains `T` — the exact interval-
  containment shape `activeCues` runs on every `timeupdate`. The elapsed-time readout
  reuses `formatFrontTime()` (`packaging.ts:479`), which already carries the `~`
  honesty label (ADR 0051).
- **NEW surface?** No new data or number — a new READER function
  (`sectionAtFrontTime(chapters, seconds)` or equivalent) over data the core already
  derives. Not a UI surface by itself; it drives the seek bar's fill and the
  "what's on screen now" state.
- **Open questions:** none. Section-order is the spine (`timing-runtime-and-position.md`'s
  own stated limit: a position needs a spine to sum along) — nothing off that spine
  (a floating comment, a Material) gets a scrub position, and none is asked for.

### 3. Caption overlay

- **Real source (mechanism):** WebVTT's cue-settings spec — `line` (offset from the
  viewport edge, default `auto`), `position` (indent, default `auto`), `align`
  (`start`/`center`/`end`/`left`/`right`, default `center`), `size` (cue-box width,
  default 100%), `region` (rollup grouping, borrowed from CEA-608/708). Default
  resolves to a bottom-anchored, centred, full-width box — the shape every caption
  renderer defaults to because they implement this same spec. [W3C — WebVTT: The Web
  Video Text Tracks Format](https://www.w3.org/TR/webvtt1/).
- **Shipped studio control it reuses:** `captionsFromSections()`
  (`packages/core/src/captions.ts:152`) already derives the CUE TEXT per language
  (BBC/Netflix line-break rules, documented in the file's own header) from
  `{ id, body }[]` — the preview needs only WebVTT's default box position (no new
  layout logic) and a timing window from `sectionFrontTimeSeconds`/`derivedChapters`
  (§2) attached to each cue in section order.
- **NEW surface?** The overlay RENDERING (a caption box drawn over the teleprompter/
  video-frame mock) is new; its default position and the cue text are both already
  specified/derived, so only the drawing is new work, not a new convention.
- **Open questions:** per-cue vs. per-section timing granularity inside one section
  (the caption deriver already splits a section into several cues) — `transcripts-
  captions-and-translation.md`'s own finding that cue-level has "no stable cross-
  language id" applies here too; the honest default is one timing window per SECTION
  (matching translation's own section-level anchor), with cues inside it shown in
  sequence rather than individually timed, flagged for the build brief to confirm
  rather than decided here.

### 4. On-screen text (lower-third) overlay

- **Real source:** the OBJECT model is already confirmed in `on-screen-text-and-quote-
  graphics.md` (name + role, two lines, distinct from a quote card). The TIMING gap
  that entry left open: broadcast practice converges on a **3–7 second bounded display
  window** per lower third (sources vary 3–10s but agree on "short, bounded, never left
  up indefinitely"). [Be.Live — Lower Third: Definition and Design
  Strategies](https://blog.be.live/lower-third-definition-and-design-strategies-for-your-live-stream/),
  [School of Motion — Sports Lower
  Thirds](https://schoolofmotion.com/blog/sports-lower-thirds). Mechanism for a timed
  overlay generally: Remotion's `<Sequence from={} durationInFrames={}>` — time-shifts
  a component's display window, default-layers multiple sequences as absolutely-
  positioned overlays. [Remotion —
  `<Sequence>`](https://www.remotion.dev/docs/sequence).
- **Shipped studio control it reuses:** `LowerThirdFrame`
  (`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx:389-407`) already
  draws the OBJECT (name/role, honest "a drawing… never a file" caption). Its anchor's
  front-time (§2) is the window START; the window LENGTH is the cited 3–7s convention,
  not a words-based formula — no source ties lower-third duration to word count.
- **NEW surface?** The preview's overlay rendering is new (reusing `LowerThirdFrame`'s
  own markup/CSS as the drawn content); the timing model is not (front-time start +
  fixed cited window).
- **Open questions:** the exact default duration to pick inside the cited 3–7s
  range is a form decision, not a research gap — any value inside the cited range is
  defensible and should be labelled as a convention, not a measurement.

### 5. Quote-card overlay

- **Real source:** same OBJECT confirmation (`on-screen-text-and-quote-graphics.md`) —
  a quote graphic/"fullscreen" (NBCU's word) with a portrait "beside the quotation."
  Same timing mechanism as §4 (Remotion `<Sequence>`-shaped: front-time start + a
  bounded window).
- **Shipped studio control it reuses:** `QuoteCardFrame`
  (`ScreenNotesView.tsx:416-455`) — the picture slot (`.dl-frame__slot`, "Photo of
  {speaker}"), the quote (`.dl-frame__card-text`), speaker and source lines. Position
  (background vs. side, per the brief) is CSS placement on the same frame markup — a
  static choice, not a new positioning system.
- **NEW surface?** Same as §4: the overlay rendering is new, the object and its timing
  convention are not.
- **Open questions:** none beyond §4's.

### 6. Camera-angle switch (main / cam 1 / cam 2)

- **Real source (mechanism):** Premiere Pro's multicam — an editorial action (a click
  or number-key press during playback) both changes what's shown AND records a cut
  point at the current time: *"Pressing number keys during playback automatically cuts
  between camera angles and generates timeline edits on the fly."* [MASV — Multicam
  Editing in Adobe Premiere
  Pro](https://masv.io/blog/multicam-editing-premiere). One level below any editor's
  UI, the web's own `VideoTrackList` models exactly this: multiple `VideoTrack`s, one
  `selectedIndex` active at a time, a `change` event on swap. [MDN —
  `VideoTrackList`](https://developer.mozilla.org/en-US/docs/Web/API/VideoTrackList).
- **Shipped studio control it reuses:** `ShotRow.delivery`
  (`packages/core/src/documentDeliverables.ts:79-104`, restored on the row by ADR
  0058) is a pack-declared id per anchored passage. The pack's delivery vocabulary
  (`packages/packs/src/deliverableSpecs.ts:369-375`) already lists
  `delivery.to-camera`, `delivery.to-camera-1`, `delivery.to-camera-2` (plus
  `piece-to-camera`/`voice-over`/`off-camera`/`interview`) — **"main / cam 1 / cam 2" is
  three of the seven delivery ids already offered per shot row, not a new UI label.**
  Walking `ShotRow`s in front-time order (the same order `derivedChapters`/`frontTimes`
  establish, §2) and reading each row's `delivery` produces exactly the `{ time, angle
  }` cut list Premiere's mechanism describes — the studio's own equivalent of
  "generate cuts on the timeline," built from data the writer already entered.
- **NEW surface?** The angle-switcher CONTROL (a row of labelled buttons, one per
  angle in use) is new; the cut-list data and its ordering are not — no new field, no
  new pack data. The angle's visual is a labelled static frame (its `footageType`/
  `visual` text), matching the pre-production drawing law, never real footage.
- **Open questions:** what to show for a passage whose `delivery` is a non-camera
  value (`voice-over`, `interview`) or absent — falls out naturally as "no angle
  change," i.e. the previously active angle persists, mirroring how a multicam cut
  list only records an edit at an actual switch point; flagged for the build brief to
  state explicitly rather than left implicit.

### 7. Teleprompter playback

- **Status: already shipped, independently confirmed against a real mechanism — needs
  no new grounding.**
- **Real source (mechanism):** `TeleprompterLens.tsx`'s scroll engine (`:196-225`) —
  `pxPerMs = distance / (seconds * 1000)`, stepped every frame via
  `requestAnimationFrame` with `(now - last) * pxPerMs`. This is the identical
  rAF-plus-elapsed-delta pattern a real open-source teleprompter's own engine uses
  ("uses `requestAnimationFrame` over CSS animations… delta-time interpolation for
  frame-accurate speed changes," [GitHub —
  iclectic/Cuevora](https://github.com/iclectic/Cuevora)), and the same
  words-per-minute-driven speed model a second one ships ("adjustable reading speed
  from 60–300 wpm," [GitHub —
  Eyevinn/teleprompter](https://github.com/Eyevinn/teleprompter)).
- **Shipped studio control it reuses:** all of it —
  `apps/studio/src/pages/editor/TeleprompterLens.tsx` in full: Play/Pause (`:246-253`),
  measured words-per-line/-per-screen readout (`:146-174`), three named type-size steps
  in R10's 48–72pt band (`:53-57`, ADR 0057), constant-speed scroll timed to
  `spokenWpm()`/`tempoWpm` (ADR 0015).
- **NEW surface?** No. The preview reuses this lens's scroll/measurement engine
  directly rather than building a second one.
- **Open questions:** none.

### 8. Teleprompter Appearance/Scrolling controls

- **Real source:** Elgato Prompter's own panel, two named groups — **Appearance**:
  Font Size, Horizontal/Vertical Margin, Line Spacing, Text colour, Background colour.
  **Scrolling**: Scroll Speed, Auto-scroll, **Auto-loop**, **Reading Position** +
  **Highlight** (current line), **Constant mode** vs **Voice Sync** (live-mic,
  adapts to spoken pace). [Elgato Help — Prompter Text
  Mode](https://help.elgato.com/hc/en-us/articles/25112273601549-Elgato-Prompter-Text-Mode)
  (search-aggregated — direct fetch returned 403; quoted terms are the publisher's own
  words as surfaced by search, re-verify by direct read if exact control copy becomes
  load-bearing).
- **Shipped studio control it reuses, control by control:**

  | Control | Status | Mechanism |
  |---|---|---|
  | Font Size | **Shipped** | `SIZES` ladder, `TeleprompterLens.tsx:53-57` (ADR 0057) |
  | Scroll Speed | **Shipped** | the format's `tempoWpm` via `spokenWpm()`, Preferences ▸ pace (ADR 0015/0034) — not a separate number |
  | Constant mode | **Shipped** | the only mode `TeleprompterLens.tsx:196-225` has |
  | Horiz./Vert. Margin, Line Spacing, Text/Background colour, Opacity | **NEW**, presentation-only | CSS settings, no core data change |
  | Reading Position + Highlight (current line) | **NEW, logic-bearing** | which line intersects the reading-position fraction of the viewport at the current `scrollTop` — the geometric sibling of `measure()`'s existing DOM walk (`TeleprompterLens.tsx:146-174`, which already reads each `.tp-line`'s `getBoundingClientRect()`); same "does this interval/region contain the current position" shape as §2/§3's active-cue logic, applied spatially instead of temporally |
  | Auto-loop | **NEW, small** | restart scroll at 0 on reaching the end — a one-line addition to the existing `step()` completion branch |
  | Voice Sync | **DEFERRED per the brief** | needs a live mic — a recording-time input the pre-production studio has no access to; not grounded further |

- **NEW surface?** Partial — three controls already shipped, four presentation-only
  additions to the existing lens's own settings row, two logic-bearing additions
  (current-line highlight, auto-loop) that extend existing functions rather than
  requiring new mechanism families.
- **Open questions:** none for the logic; a build brief should confirm the reading-
  position marker's own visual form against Elgato's or a comparable app's screenshot
  before drawing it (the "look at the real product" rule, CLAUDE.md's precedents
  addendum).

### 9. Configurability / overlay toggles

- **Real source:** NLE per-track "eye" visibility toggle — Premiere Pro's timeline
  track header carries a per-track show/hide that mutes that track's contribution to
  the Program monitor without touching the track's content: *"the eye icon mutes video
  visibility… Shift-click the visibility icon on any video track to toggle visibility
  on/off."* DaVinci Resolve ships the equivalent. [Creative COW — Toggle visibility
  video tracks](https://creativecow.net/forums/thread/toggle-visibility-video-tracks/).
  The alternate, equally real form is YouTube's own settings-gear submenu (§1) —
  grouped toggles behind one control rather than one-icon-per-layer.
- **Shipped studio control it reuses:** the mechanism (a UI-only boolean per overlay
  kind, never touching `ScreenNote`/`ShotRow`/caption data) has no direct studio
  precedent yet; the closest sibling is the status bar's existing multi-toggle cluster
  (`view-switchers-and-window-chrome.md`'s confirmed "one cluster, ordered by panel
  position" pattern, `EditorPage.tsx:3592-3656`).
- **NEW surface?** Yes, small — a row of per-layer toggle buttons (captions / on-
  screen text / quote cards / camera angle), each a UI-only display flag.
- **Open questions:** one-icon-per-layer (NLE shape) vs. one settings-gear submenu
  (YouTube shape) is a form decision for the build brief, not a research gap — both
  are attested; which fits the preview's own control-bar budget depends on how many
  layers end up toggleable at once.

### 10. Where it lives (ADR 0013 placement) — recommendation, not a decision

- **Evidence:** the studio's four existing read lenses (Skim, Reels/Shorts, Coverage,
  Teleprompter — enumerated together at `EditorPage.tsx:1150`) are each "a derived read
  view over the one continuous page… never a mode that gates editing"
  (`TeleprompterLens.tsx`'s own header). `bottom-panels-across-studios.md` (checked
  2026-08-21) separately confirms the Shelf's bottom position fits
  navigation/position tooling specifically (the Timeline), not a full composited
  preview surface — and the Shelf's own container budget (ADR 0013) is two tabs and a
  narrow band, too small for a video-frame mockup plus overlay layers plus a control
  bar.
- **Recommendation:** a **fifth read lens**, sitting beside Skim/Reels/Coverage/
  Teleprompter, reusing the Teleprompter lens's own scroll/measurement engine (§7) for
  the reading surface and the Shelf's Timeline/`derivedChapters` arithmetic (§2) for
  the scrub bar's position math. This is evidence for the recommendation, not a
  decision — the owner adopts the placement.

---

## The two open design forks (present, do not decide)

### Fork A — scrub-first vs. auto-play

- **Scrubbable (drag the playhead, see the instant's state):** matches the mechanism
  §2 already grounds (`activeCues`-style interval lookup over `derivedChapters`) and
  the seek-bar mechanism in §1 (Video.js `percent = currentTime/duration`). Lets a
  writer jump straight to a moment without waiting through the read. Honest-timing
  implication: every position the writer lands on is `~`-labelled (ADR 0051) — dragging
  to "the middle" is dragging to an ESTIMATE of the middle, more so the further into
  the script, because error accumulates down the list.
- **Press-play auto-scroll at estimated pace:** matches `TeleprompterLens.tsx`'s
  existing play mechanism (§7) directly — no new engine, just the addition of overlay
  layers on top of what already scrolls. Honest-timing implication: the SAME
  accumulating error is present, just experienced continuously rather than sampled at
  a drag target — arguably more honest, since the writer watches the estimate build up
  rather than jumping straight to a late, higher-error instant.
- **Recommendation (not a decision):** both are cheap given what's already shipped —
  play IS already built (§7); scrub IS already derivable (§2). The real-world
  precedent (§1) is a player that has BOTH at once (play with a draggable, always-live
  seek bar), which is also the least surprising to a creator who has used any video
  player. Building both together, rather than choosing one, matches the universal
  control set's own shape more than either alone would.

### Fork B — where it lives (ADR 0013)

- Restated from §10 above: Lens (recommended, reusing Teleprompter's engine) vs. a
  Shelf instrument (the position/navigation precedent, but a poor fit for a full
  composited preview given the Shelf's container budget). The owner decides.

---

## Elements with no real precedent found (none)

Every element in the brief resolved to a real, cited precedent at either concept or
mechanism level — none required flagging as unprecedented. The one honest gap: Elgato
Prompter's exact control copy (§8) is search-aggregated rather than directly fetched
(the source page 403'd a direct read) — the CONCEPT and control names are corroborated
by the search engine's own quoted excerpts of the publisher's page, but a build brief
should re-verify exact copy by direct read if it becomes load-bearing for UI text.

## What fights the studio's pre-production identity (none, if built as specified)

Every element above resolves to a STATIC/ESTIMATED representation: mock camera frames
(no footage), estimated timing (`~`-labelled throughout), drawn overlays (never files),
and no audio. The one item that would NOT fit is Voice Sync (§8) — it requires a live
microphone at write time, which is a recording-time input the studio has no access to
pre-shoot — correctly deferred per the brief, not grounded further here.
