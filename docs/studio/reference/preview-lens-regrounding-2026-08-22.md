# Preview lens — re-grounding after the owner's rejection (2026-08-22)

> **Status: RE-GROUNDING, not built.** ADR 0074 shipped `PreviewLens` from
> `preview-grounding-2026-08-22.md`, and the owner rejected it on sight with screenshots:
> text-labelled buttons where a real player has icons, overlays that never disappear, and a
> quote card that spills past the frame. This spec is the SECOND pass — it finds the exact
> root of each failure in the shipped code, re-grounds the fix against real implementations
> (not the idea, the mechanism, per the owner's standing rule), and gives a rebuild plan
> precise enough that no further research is needed. It does not change app code; that is
> the next session's job, from this spec.

**Research base.** Extends
[`research/video-player-and-preview-patterns.md`](../research/video-player-and-preview-patterns.md)
with a dated second pass (icon-set mechanics, broadcast safe-area percentages, and the
within-section timing derivation this document works out) rather than opening a
competing file — "research once, keep it." Reuses
[`research/icon-systems.md`](../research/icon-systems.md) and the studio's own
`apps/studio/src/shared/icons.tsx` (the icon guard) unchanged.

---

## 1. The three failures, in the shipped code

### Failure 1 — the control bar is text, not icons

`apps/studio/src/pages/editor/PreviewLens.tsx:264-357` (`.pv-bar`). Every control is a
`<button>` whose ACCESSIBLE NAME AND VISIBLE CONTENT are the same plain word — no icon,
no `aria-hidden` glyph, nothing a real player ships:

```tsx
<button type="button" className="ed-control pv-play" aria-pressed={playing} onClick={...}>
  {playing ? 'Pause' : 'Play'}
</button>
...
<button type="button" className="ed-control pv-cc" aria-pressed={visible.captions} onClick={...}>
  Captions
</button>
...
<button type="button" className="ed-control pv-gear" aria-expanded={settingsOpen} onClick={...}>
  Layers
</button>
...
<button type="button" className="ed-control pv-full" aria-pressed={expanded} onClick={...}>
  {expanded ? 'Exit full screen' : 'Full screen'}
</button>
```

No native `<video controls>`, no Video.js, no Plyr, no YouTube shows the word "Play" on a
button. This is the owner's literal complaint. The **root** isn't a styling miss — it's
that the studio has no icon glyphs FOR these five concepts yet. `apps/studio/src/shared/
icons.tsx` (the studio's one icon file, guarded by `patterns.test.ts`'s `elements: ['svg']`
row so no component may hand-draw its own `<svg>`) already ships a `PlayIcon`
(`icons.tsx:234-241`) — but it is a **frame-plus-triangle "this is a video" glyph**, used
only as the status-bar toggle that ENTERS the lens (`EditorPage.tsx:3966`,
`{ label: 'Preview', Icon: PlayIcon, on: previewLens, ... }`), not the in-lens play/pause
TOGGLE. There is no bare play-triangle, no pause (two bars), no CC, no gear, no fullscreen
icon anywhere in the file. The build reused the Teleprompter lens's own text-button
markup (`TeleprompterLens.tsx:276-283`, `{playing ? 'Pause' : 'Play'}`) as if that were the
precedent to copy — but that lens predates icons.tsx's glyph set and was never re-audited;
copying its shape reproduced the same gap twice instead of closing it.

### Failure 2 — overlays are stuck on screen (captions, specifically)

The camera badge and the lower-third/quote-card graphics DO hide correctly — the
committed tests already prove it (`PreviewLens.test.tsx:117-136`, scrubbing past
`GRAPHIC_WINDOW_SECONDS` clears the lower third; scrubbing into a new section swaps the
camera label). **The captions are the one overlay that is genuinely stuck**, and the bug
is a real logic defect, not a styling one — it just has no test that would have caught it,
because every fixture section in `PreviewLens.test.tsx:31-33` is a single one-sentence
body.

The root: `activeCaptionCues` (`apps/studio/src/pages/editor/preview.ts:175-186`):

```ts
export function activeCaptionCues(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  seconds: number,
  rules: { charactersPerLine: number; linesPerCaption: number },
): CaptionCue[] {
  const chapter = sectionAtFrontTime(chapters, seconds)
  if (!chapter) return []
  const section = doc.sections.find((candidate) => candidate.id === chapter.sectionId)
  if (!section) return []
  return captionsFromSections([{ id: section.id, body: section.body }], rules)
}
```

This finds WHICH SECTION is showing (correct — `sectionAtFrontTime` is sound), then
returns **every caption cue `captionsFromSections` derives for that section's entire
body**, unconditionally. A section with one short sentence produces one or two cues, which
masked the bug in the fixtures. A section with a real paragraph — three, five, ten
sentences — produces that many `CaptionCue`s, and `PreviewLens.tsx:247-259` renders **all
of them at once**, stacked inside one `.pv-caption` box:

```tsx
{visible.captions && captionCues.length > 0 ? (
  <div className="pv-caption" data-testid="pv-caption">
    {captionCues.map((cue) => (
      <span className="pv-caption__box" key={cue.index} dir="auto">
        {cue.lines.map((line, index) => <span className="pv-caption__line" key={index}>{line}</span>)}
      </span>
    ))}
  </div>
) : null}
```

Nothing here narrows to the ONE cue that should be showing at the current instant — the
whole section's caption text prints and sits there, unchanging, until the clock crosses
into the NEXT section (a chapter boundary), at which point it jumps to an entirely
different, equally-static block. That is exactly "stuck… instead of appearing and
disappearing at the right time." **This is not a corner the original grounding missed by
accident — it FLAGGED it as an open question and left it undecided**:
`preview-grounding-2026-08-22.md` §3 said the per-cue-vs-per-section granularity inside
one section was "flagged for the build brief to confirm rather than decided here," and the
build resolved it the wrong way — reading "shown in sequence" as "shown all at once"
instead of "shown one at a time, advancing." Section §3 of this document decides it
properly.

### Failure 3 — the quote card overflows the frame

`PreviewLens.tsx:240-246` composites the FULL, self-contained `QuoteCardFrame` — designed
for standalone display on the Deliverables page — as a preview overlay:

```tsx
{visible['quote-card']
  ? activeQuotes.map((item) => (
      <div className="pv-overlay pv-overlay--quote" key={item.id} data-testid="pv-quote-card">
        <QuoteCardFrame note={item.note} doc={doc} materialSource={materialSource} />
      </div>
    ))
  : null}
```

`QuoteCardFrame` (`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx:416-455`)
renders a `<figure className="dl-frame">` that itself contains **a second, independent
16:9 box** (`.dl-frame__stage`, `deliverables.css:607-616`, `aspect-ratio: 16/9;
overflow: hidden`) **plus a `<figcaption>` paragraph below it** (`.dl-frame__caption`,
`deliverables.css:679-681`, "A drawing of the words on a card — not the card, and never a
file."). The wrapping overlay div (`.pv-overlay`, `preview.css:112-115`) caps only
*width* — `inline-size: min(70%, 30rem)` — and sets **no `max-block-size` anywhere in the
chain**: not on `.pv-overlay`, not on `.pv-overlay--quote`, not on `.dl-frame`. So the
composited result is a second 16:9 rectangle (itself sized off the FIRST 16:9 stage's
width) stacked with a text caption underneath, centred by `transform: translate(-50%,
-50%)` with no independent height budget — nesting one full video-frame-shaped mock inside
another, the structural cause of the frame-within-a-frame overflow the owner saw. A long,
free-typed `quoteText` compounds it: `.dl-frame__quote` (`deliverables.css:667-671`) has
no `-webkit-line-clamp`, no character cap, nothing stopping the card's own content from
growing past whatever budget it does have.

---

## 2. The real control-bar anatomy — transcribed, not composed

**Browser-native `<video controls>` baseline (MDN, checked 2026-08-22, already cited in
the first-pass corpus entry):** *"Play/pause · Mute · Volume control · Progress bar · Skip
ahead · Go fullscreen."* Every custom player is a UI bound to the same
`currentTime`/`duration`/`paused`/`play()`/`pause()` state model this baseline exposes.
[MDN — Cross-browser video
player](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/cross_browser_video_player).

**Plyr's own documented default `controls` array**, in order (`CONTROLS.md`, checked
2026-08-22 — this is the exact, real, shipped order, not a paraphrase):

```
play-large, restart, rewind, play, fast-forward, progress,
current-time, duration, mute, volume, captions, settings,
pip, airplay, download, fullscreen
```
[sampotts/plyr — `CONTROLS.md`](https://github.com/sampotts/plyr/blob/master/CONTROLS.md).
Icons are SVG **sprite** references by name (`<svg><use xlink:href="#plyr-play"></use>
</svg>`, `#plyr-pause`, `#plyr-captions-on`, …); a toggle control (play/pause, mute,
captions, fullscreen) ships BOTH icons in the DOM and swaps visibility with
`icon--pressed`/`icon--not-pressed` classes — never a text label.

**Video.js's `PlayToggle`** (checked 2026-08-22) swaps the icon name AND the CSS class AND
the accessible text together, on every state change:

```js
// playing: this.setIcon('pause'); this.removeClass('vjs-paused'); this.addClass('vjs-playing')
// paused:  this.setIcon('play');  this.removeClass('vjs-playing'); this.addClass('vjs-paused')
```
The button's control-text updates too ("Play"/"Pause"/"Replay") — but that text is
`vjs-control-text`, a visually-hidden screen-reader-only span, never printed on the button
face. [Video.js — `control-bar/play-toggle.js`
source](https://docs.videojs.com/control-bar_play-toggle.js.html). Its `SeekBar`
(`src/js/control-bar/progress-control/seek-bar.js`, already cited in the first-pass
corpus entry) computes `percent = currentTime / duration` on every tick and its drag
handler runs the inverse — the seek bar's own two-way mechanism, unchanged by this pass.

**YouTube** adds the two controls neither the native baseline nor Plyr's stripped set
needs to be told about twice: a **CC toggle** and a **settings gear** (quality/speed/
captions/audio-track submenu) — already cited in the first-pass entry, unchanged here.

**Cross-checked, ordered set the studio needs** (dropping what a pre-production, no-audio,
no-alternate-source mock has no use for — rewind/fast-forward/volume/mute/pip/airplay/
download all assume real media the studio doesn't have):

| Position | Control | Icon shape (real, named) | Real precedent |
|---|---|---|---|
| 1 (left) | Play / Pause toggle | bare filled/stroked triangle ⇄ two vertical bars — **no frame around it** | native `<video>`, Plyr `play`, Video.js `PlayToggle` |
| 2 (fills remaining width) | Seek / scrub bar | a horizontal slider, elapsed portion filled | native `<video>` progress bar, Plyr `progress`, Video.js `SeekBar` |
| 3 | Elapsed / duration time | plain text, tabular numerals | Plyr `current-time`/`duration` |
| 4 (right cluster starts) | Captions (CC) toggle | rounded rectangle outline containing two short horizontal bars — the internationally recognised CC glyph | YouTube's CC, Plyr `captions` (`#plyr-captions-on`/`-off`) |
| 5 | Settings gear | 6–8-tooth cog outline around a circle | YouTube's gear, Plyr `settings` |
| 6 (rightmost) | Fullscreen toggle | four corner brackets pointing outward ⇄ pointing inward (exit) | native `<video>` "Go fullscreen", Plyr `fullscreen` |

This is **left cluster (play) → flexible middle (seek + time) → right cluster (CC,
settings, fullscreen)** — the exact shape Plyr's own default order and the native
baseline both converge on, just with the studio's inapplicable controls (volume, rewind/
FF, pip, airplay, download — all needing real audio/alternate tracks) correctly absent, a
scoping the ADR already stated ("no audio" — pre-production identity).

**Every control is ICON + `aria-label`, never visible text.** No source surveyed here or
in the first pass shows a real player printing "Play" or "Full screen" as button text —
Video.js's own control text is screen-reader-only. This is also **already a proven,
guard-compliant pattern inside this exact codebase**: `MaterialReader.tsx`'s icon-only
Add/Close (`materials/MaterialReader.tsx:958-967`, `<PlusIcon />` + `aria-label="Add
material"`, no visible text), grounded in Material Design 3's icon-button guidance and
cited in
[`research/research-materials-and-reference-readers.md`](../research/research-materials-and-reference-readers.md).
`ProjectTree.tsx`'s "+" and `NavigatorDock.tsx`/`PropertiesPanel.tsx`'s hide-chevron are
the same pattern, one and two files away. The Preview control bar is not inventing
icon-only buttons for this codebase — it is the one surface that skipped a pattern the
studio already ships elsewhere.

**New icons needed in `shared/icons.tsx`** (nowhere else — the `patterns.test.ts`
`elements: ['svg']` guard fails any inline `<svg>` written elsewhere): a bare play
triangle (distinct from the existing frame-plus-triangle `PlayIcon`, which stays exactly
as-is for the status-bar lens toggle), a pause glyph (two vertical bars), a captions/CC
glyph, a settings/gear glyph, and a fullscreen glyph (plus its exit-fullscreen mirror,
the same `PanelLeftIcon`/`PanelRightIcon` mirrored-pair pattern `icons.tsx:264-284`
already establishes). Each follows the file's own stated convention exactly: `viewBox="0
0 24 24"`, `stroke="currentColor"`, `aria-hidden="true"` on the root, a `size` prop
defaulting to 16 — nothing about the icon FILE's own rules changes, only its inventory
grows by five glyphs.

---

## 3. The real timing model, and the exact predicate

**The mechanism (unchanged from the first pass, restated because it is the spine the fix
below extends):** WebVTT / `TextTrack` cues carry a `startTime`/`endTime`; a cue is ACTIVE
exactly when `startTime <= currentTime < endTime`; the browser recomputes the active set
on every `timeupdate`. [MDN —
`TextTrack.activeCues`](https://developer.mozilla.org/en-US/docs/Web/API/TextTrack/activeCues).
The studio's own `isActiveAt` (`preview.ts:96-98`) already implements exactly this
half-open test and does not need to change:

```ts
export function isActiveAt(window: { startSeconds: number; endSeconds: number }, seconds: number): boolean {
  return seconds >= window.startSeconds && seconds < window.endSeconds
}
```

**What is wrong is not the predicate — it is what gets fed into it.** Every overlay kind
today collapses every item anchored WITHIN one section onto that section's single
`startSeconds` (`preview.ts:106-124` for graphics, `142-162` for camera cuts) or ignores
sub-section position entirely (`174-186` for captions, Failure 2 above). Two shots, two
lower thirds, or five sentences' worth of captions in the same section all land on the
identical timestamp. This is not a hypothetical: `ADR 0074`'s own Consequences section
already names it as "the honest limit the front-time spine imposes" — but the studio
already carries the data to do better, and was not using it.

### The fix: a within-section front-time, reusing the exact function `derivedChapters` uses

Every anchored item the preview times — a `ScreenNote`, a `ShotRow` — carries `anchor:
RangeAnchor`, and `RangeAnchor extends DurableTextRange` (`document.ts:243-245`,
`textRange.ts:6-14`), which has a `start: number` — **the character offset of the anchor
inside its section's body**, already durably stored, already read today (just only for
sort order, `preview.ts:151-156`'s `.offset`). And the studio already has the exact
function that turns a stretch of text into an estimated number of seconds:
`runtimeMinutesForText(text, wpm)` (`packages/core/src/runtime.ts:69-75`) — the SAME
function `derivedChapters` (`packaging.ts:510-513`) calls once per whole section to get
that section's own duration. Applying it to a **slice** of one section's text, up to one
anchor's character offset, is not a new number — it is the identical arithmetic, one level
down:

```ts
/** How far INTO its section an anchor sits, in estimated seconds — runtimeMinutesForText
 *  applied to the text before it, exactly the arithmetic derivedChapters() already runs
 *  per whole section, one level down. Clamped so a badly-placed anchor can never push
 *  past the section's own end. */
function withinSectionSeconds(sectionBody: string, charOffset: number, wpm: number, sectionDurationSeconds: number): number {
  const seconds = runtimeMinutesForText(sectionBody.slice(0, Math.max(0, charOffset)), wpm) * 60
  return Math.min(seconds, Math.max(0, sectionDurationSeconds))
}
```

Applied per overlay kind:

- **`graphicOverlays`** (`preview.ts:106-124`) — a note's window START becomes
  `section.start + withinSectionSeconds(sectionBody, note.anchor.start, wpm,
  section.duration)`, not `section.start` alone. The bounded `GRAPHIC_WINDOW_SECONDS`
  window is UNCHANGED (already correctly grounded, already passing its own tests) — only
  where it begins moves. Two lower thirds in one section now get two different start
  times instead of stacking on the same one.
- **`cameraCutList`** (`preview.ts:142-162`) — same substitution for `row.seconds`. The
  existing `.offset`-based sort order (`preview.ts:156`) becomes unnecessary as a
  tie-breaker once the seconds themselves differ, but keeping it is harmless and cheap.
  `activeCameraAt`'s "last cut at or before now, angle persists" logic (`preview.ts:
  165-172`) is UNCHANGED — that is correct, cited, NLE multicam behaviour, not a bug.
- **Captions** (`activeCaptionCues`, `preview.ts:175-186`) — this is the one that needs a
  genuinely new shape, because a `CaptionCue` has no anchor/offset field (it is text
  already wrapped into lines, `captions.ts:59-66`). The fix stays entirely in
  `preview.ts` (core's `captions.ts` does not change): derive each cue's OWN duration from
  its own words — `runtimeMinutesForText(cue.lines.join(' '), wpm) * 60` — and chain them
  with the studio's own `frontTimes()` (`runtime.ts:113-123`, the exact function
  `derivedChapters` uses to turn a list of durations into cumulative starts), to get each
  cue a `[startSeconds, endSeconds)` window WITHIN the section:

  ```ts
  function captionCuesWithTiming(sectionBody: string, sectionId: string, rules: CaptionRules, wpm: number, sectionDurationSeconds: number) {
    const cues = captionsFromSections([{ id: sectionId, body: sectionBody }], rules)
    const perCue = cues.map((cue) => runtimeMinutesForText(cue.lines.join(' '), wpm) * 60)
    const { starts } = frontTimes(perCue)
    return cues.map((cue, i) => ({
      ...cue,
      startSeconds: starts[i] ?? 0,
      // the last cue's window runs to the SECTION's own end, not just its own words'
      // worth — so held silence at the section's tail is not a caption-free gap.
      endSeconds: i + 1 < starts.length ? (starts[i + 1] ?? sectionDurationSeconds) : sectionDurationSeconds,
    }))
  }

  export function activeCaptionCues(doc, chapters, seconds, rules, wpm): CaptionCue[] {
    const chapter = sectionAtFrontTime(chapters, seconds)
    if (!chapter) return []
    const section = doc.sections.find((c) => c.id === chapter.sectionId)
    if (!section) return []
    const timed = captionCuesWithTiming(section.body, section.id, rules, wpm, chapter.durationSeconds)
    const withinSection = seconds - chapter.startSeconds
    return timed.filter((cue) => isActiveAt(cue, withinSection))
  }
  ```

  This reuses `isActiveAt` UNCHANGED (just called with section-relative seconds), reuses
  `frontTimes` UNCHANGED, and adds one new parameter (`wpm`/`tempo`) to
  `activeCaptionCues`'s signature — `PreviewLens.tsx` already has `tempo` in scope
  (`PreviewLensProps.tempo`) and already threads it into `previewChapters` two lines
  above, so wiring it through is a one-argument addition, not new plumbing.

**The predicate, stated once, for the rebuild brief:** *an overlay item is shown exactly
when `currentSeconds` (or, for a within-section item, `currentSeconds − chapter.
startSeconds`) falls inside `[itemStart, itemEnd)`* — `isActiveAt`, unchanged, fed
per-item windows that are now precise to the anchor's own position in the text rather than
collapsed to the section's start. Camera stays the one exception by design: it has no
`endSeconds`, because a live angle PERSISTS until the next cut (`activeCameraAt`), which
is the correct, already-cited multicam behaviour and needs no change.

**Honesty carried forward, stated plainly, not hidden:** a `HeldBeat`
(`documentDeliverables.ts:232-238`) records a SECTION's total held-silence duration, not
WHERE within the section it falls — the studio has no data for that. So within-section
apportionment above is done from the section's SPOKEN words alone; held silence is folded
into the tail (the last cue's `endSeconds` reaching the section's own end, per above) —
an anchor placed textually AFTER a held beat will read slightly EARLY relative to where a
human pause would actually put it. This is the same family of limit ADR 0051 already
states for the whole-document position ("error accrues... rougher the further along the
script"), one level down, and should be named the same way rather than papered over.

---

## 4. Containment — keeping the overlay inside the frame

**Real broadcast convention (checked 2026-08-22, new to this pass).** The SMPTE-updated
HDTV safe-area standard defines **Title Safe at 90% of the frame and Action Safe at 93%**
(superseding the older 80%/90% SD-era figures, though both are still cited/used) — a
margin of roughly 5–10% inset from every edge inside which titles and graphics are
guaranteed visible regardless of display overscan. [H2R Graphics — Broadcast Safe Area &
Title Safe
Overlay](https://h2r.graphics/tools/safe-area/); corroborated by [Veneratech — What Is
Title Safe?](https://www.veneratech.com/blogs/what-is-title-safe-and-why-it-still-matters-in-modern-video-production)
and [Wikipedia — Safe area
(television)](https://en.wikipedia.org/wiki/Safe_area_(television)), all checked
2026-08-22. Applied here: **every overlay (lower third, quote card, caption box, camera
badge) is positioned within a 90%-of-frame safe box — roughly a 5% margin from each of the
`.pv-stage`'s four edges** — never flush to the frame's own boundary. The caption box
already follows this by convention (WebVTT's own bottom-anchored default, first pass §3);
this pass extends the same safe-margin rule to the graphic overlays, which today have no
stated margin rule at all.

**The structural fix for the quote-card overflow (Failure 3):** stop compositing the
FULL `<figure className="dl-frame">` — its own independent 16:9 `.dl-frame__stage` plus a
`<figcaption>` paragraph — as a preview overlay. That whole component is the right shape
for its OWN job: a standalone thumbnail on the Deliverables page
(`ScreenNotesView.tsx:255-275`), where it needs its own mini frame and its own caption.
Nesting it whole inside an ALREADY-established 16:9 `.pv-stage` doubles the frame concept
and adds an unbudgeted figcaption per instance — the root of the spill. The rebuild
composites only the **content** — the same inner markup (`dl-frame__lower`'s name/role
slot; `dl-frame__card`'s photo slot + quote/speaker/source), sharing the same class names
so the Deliverables thumbnail and the Preview overlay draw from ONE visual definition (the
same "genuine reuse, no duplicated markup" ADR 0074 already claims for `LowerThirdFrame`/
`QuoteCardFrame` — this pass narrows what gets reused, not whether). Two options, either
acceptable, both keeping the studio's existing shared class names: export a
content-only sibling (`LowerThirdContent`/`QuoteCardContent`) from `ScreenNotesView.tsx`
that renders just the inner slot markup, no `.dl-frame__stage` wrapper and no
`<figcaption>`; or have `PreviewLens.tsx` render the `.dl-frame__lower`/`.dl-frame__card`
markup directly against the SAME CSS classes (no new class names invented).

**Concrete containment rules for the rebuild:**

- **Position**: within the 90% safe box (≈5% inset from each `.pv-stage` edge) — apply
  this via the `.pv-overlay` positioning offsets, not per-frame.
- **Size cap**: an explicit `max-block-size` on the overlay itself, as a fraction of the
  stage's own height (e.g. a lower third capped well under half the stage height; a quote
  card capped a little larger but still bounded) — not left to intrinsic content size the
  way it is today (`preview.ts`/`preview.css` currently cap only `inline-size`, never
  `block-size`, on `.pv-overlay`).
- **Text containment**: `-webkit-line-clamp` (or an explicit character cap, matching the
  pattern the caption deriver already uses for line length) on the free-typed
  `quoteText` specifically — the one field with no inherent length limit today
  (`deliverables.css:667-671`, `.dl-frame__quote` has no clamp).
- **The honesty caption, once, compact, not duplicated per instance**: the Preview lens
  ALREADY has the right-shaped precedent for this ONE FILE OVER — the camera badge's own
  `.pv-camera__note` (`preview.css:105-108`, `font-size: 0.7rem`, one compact line, no
  `<figcaption>` paragraph) already states "not footage, and never a file" inline and
  small. The rebuild gives the lower-third/quote-card overlays the SAME compact,
  single-line honesty note instead of `QuoteCardFrame`'s own full-paragraph `<figcaption>`
  — this both fixes the height budget AND keeps the "never a file" law each overlay
  already carries, just sized to fit an overlay rather than a standalone thumbnail.

---

## 5. Rebuild plan, mapped to the current files

**`apps/studio/src/shared/icons.tsx`** — ADD five glyphs (bare play triangle, pause,
captions/CC, settings gear, fullscreen + its exit mirror), following the file's own
existing `size`/`aria-hidden`/`viewBox="0 0 24 24"` convention exactly (§2 above). Do not
touch the existing `PlayIcon` — it is correctly used elsewhere (the status-bar lens
toggle) and stays as-is.

**`apps/studio/src/pages/editor/PreviewLens.tsx`**:
- `.pv-bar` (lines 264-357): replace every button's visible text with an icon + explicit
  `aria-label` (the icon carries `aria-hidden`, per icons.tsx's own rule — the name lives
  on the button, not the glyph), matching `MaterialReader.tsx`'s already-guard-compliant
  icon-only pattern. Control ORDER stays what it already is (play → seek → time → CC →
  gear → fullscreen) — that part of the shipped layout already matches Plyr's real
  default order (§2); only the glyphs are missing, not the arrangement.
  - Play/Pause (265-272): swap the visible text for the new play-triangle/pause icon pair,
    toggled the same way Video.js's `PlayToggle` does (§2) — icon AND `aria-label` change
    together on `playing`.
  - Captions (296-305): CC icon + `aria-label="Captions"` (or "Show captions"/"Hide
    captions", matching the toggle-state convention `aria-pressed` already carries).
  - Settings gear (307-333): gear icon + `aria-label`. The submenu's own labels
    (`layerLabel`, line 194-199: "Captions"/"On-screen text"/"Quote cards"/"Camera angle")
    stay as visible TEXT inside the opened menu — YouTube's own gear submenu is text
    rows, not a second layer of icons, so this part is already correctly shaped and needs
    no change.
  - Fullscreen (335-342): fullscreen/exit-fullscreen icon pair + `aria-label`.
  - "Open in the script" (344-356): NOT a universal-player control — this is the
    lens-family's own `onPick` exit route (the same pattern Skim/Shorts/Coverage/
    Teleprompter already use to leave a read lens). It has no real-player precedent to
    transcribe because it isn't a player control; leave it as the one labelled-text
    button on the bar, or move it out of `.pv-bar` into its own affordance if a build
    pass wants the bar itself to read as pure-player chrome — a form decision, not a
    research gap.
- `captionCues`/`.pv-caption` (lines 132-135, 247-259): call the new
  `activeCaptionCues(doc, chapters, currentSeconds, captionRules, tempo)` (one new
  argument, `tempo` already in scope) so only the currently-active cue(s) render, per §3.
- `activeLowerThirds`/`activeQuotes` (136-138) and the `preview.ts` derivations behind
  them: no change to the CALL SITES — the fix lives inside `graphicOverlays`/
  `cameraCutList` in `preview.ts` (§3), so `PreviewLens.tsx`'s own filtering logic is
  already correct and untouched.
- The quote-card/lower-third overlay markup (233-246): swap `<QuoteCardFrame>`/
  `<LowerThirdFrame>` for the content-only siblings (§4), inside a `.pv-overlay` that now
  carries a `max-block-size` and the safe-margin positioning.

**`apps/studio/src/pages/editor/preview.ts`**:
- Add `withinSectionSeconds` (§3) as a small internal helper, imported alongside the
  existing `sectionAtFrontTime`/`derivedChapters` imports — `runtimeMinutesForText` and
  `frontTimes` both already export from `@katib/core`'s barrel (`packages/core/src/
  index.ts:3`, `export * from './runtime'`), so this is an import-list addition, not a
  new dependency.
- `graphicOverlays` (106-124): compute each note's `startSeconds` via
  `withinSectionSeconds`, per §3. `GRAPHIC_WINDOW_SECONDS` and the rest of the function's
  shape are UNCHANGED.
- `cameraCutList` (142-162): same substitution for each row's `seconds`. `activeCameraAt`
  (165-172) is UNCHANGED.
- `activeCaptionCues` (175-186): replace with the timed version in §3 — new parameter
  `wpm: number`, reusing `frontTimes` and the existing `isActiveAt`.

**`apps/studio/src/pages/editor/preview.css`**:
- `.pv-overlay` (112-115): add a `max-block-size` (a fraction of the stage's own height,
  §4) and reposition via the 90%-safe-box margin instead of the current ad hoc `inset-*`
  percentages on `.pv-overlay--lower`/`.pv-overlay--quote` (117-126).
- New rules for the content-only overlay markup replacing the nested `.dl-frame__stage` +
  `<figcaption>` — reusing `deliverables.css`'s existing `.dl-frame__lower`/
  `.dl-frame__card`/`.dl-frame__slot`/`.dl-frame__quote` class names so the visual
  definition stays shared with the Deliverables page (§4), plus a compact single-line
  honesty note styled like the already-shipped `.pv-camera__note` (105-108).
- Add a `-webkit-line-clamp` rule (or reuse one if `deliverables.css` already has an
  equivalent elsewhere) scoped to the quote text specifically when it renders inside a
  Preview overlay.

**`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx`**:
- Export `LowerThirdContent`/`QuoteCardContent` (or equivalently-named content-only
  siblings) alongside the existing `LowerThirdFrame`/`QuoteCardFrame` (389-455) — the
  frame components stay exactly as they are for the Deliverables page's own standalone
  thumbnail use; the new exports are the same inner markup with the `.dl-frame__stage`
  wrapper and `<figcaption>` removed, for `PreviewLens.tsx` to consume.

**Nothing else moves.** `PreviewLens.tsx`'s own `Precedent:` line (already citing
`research/video-player-and-preview-patterns.md`) and its row in `precedents.test.ts`'s
CENSUS (line 65) stay as they are — the corpus entry gains a dated second pass (below)
rather than a new citation. No vocabulary-table change: "Captions"/"Settings"/
"Fullscreen"/"Layers" are none of them reserved rows in `apps/studio/src/app/
vocabulary.test.ts` today (checked this pass) and none collide with an existing meaning.

---

## 6. Sources, dated

- [MDN — Cross-browser video player](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/cross_browser_video_player) — native `<video controls>` baseline. Checked 2026-08-22 (first pass, reused).
- [MDN — `TextTrack.activeCues`](https://developer.mozilla.org/en-US/docs/Web/API/TextTrack/activeCues) — the active-cue interval-containment model. Checked 2026-08-22 (first pass, reused).
- [videojs/video.js — `control-bar/progress-control/seek-bar.js`](https://github.com/videojs/video.js/blob/main/src/js/control-bar/progress-control/seek-bar.js) — the seek bar's two-way `percent = currentTime/duration` mechanism. Checked 2026-08-22 (first pass, reused).
- [Video.js — `control-bar/play-toggle.js` source](https://docs.videojs.com/control-bar_play-toggle.js.html) — the play/pause icon-and-class swap mechanism. Checked 2026-08-22 (new this pass).
- [sampotts/plyr — `CONTROLS.md`](https://github.com/sampotts/plyr/blob/master/CONTROLS.md) — the real, documented default control order and its SVG-sprite icon mechanism. Checked 2026-08-22 (new this pass).
- [W3C — WebVTT: The Web Video Text Tracks Format](https://www.w3.org/TR/webvtt1/) — cue-box default position (bottom-centre, full-width). Checked 2026-08-22 (first pass, reused).
- [H2R Graphics — Broadcast Safe Area & Title Safe Overlay](https://h2r.graphics/tools/safe-area/) — SMPTE-updated 90%/93% title-safe/action-safe figures. Checked 2026-08-22 (new this pass).
- [Veneratech — What Is Title Safe?](https://www.veneratech.com/blogs/what-is-title-safe-and-why-it-still-matters-in-modern-video-production) — corroborates the safe-area convention and lower-third placement practice. Checked 2026-08-22 (new this pass).
- [Wikipedia — Safe area (television)](https://en.wikipedia.org/wiki/Safe_area_(television)) — corroborates the 80/90% (SD) and 90/93% (HD) figures. Checked 2026-08-22 (new this pass).
- `research/on-screen-text-and-quote-graphics.md`, `research/timing-runtime-and-position.md`, `research/shot-lists-av-scripts-and-paper-edits.md`, `research/transcripts-captions-and-translation.md` — reused unchanged from the first pass for the object models and caption derivation.
