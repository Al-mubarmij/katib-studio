# ADR 0074 — The script-timed Preview: a fifth read lens (scrub + play, timed overlays)

- Status: accepted
- Date: 2026-08-22
- Phase: owner-adopted, grounded in `reference/preview-grounding-2026-08-22.md` (research
  base `research/video-player-and-preview-patterns.md`, checked 2026-08-22)
- Supersedes / relates: joins the four read lenses of ADR 0036 (Skim/Shorts/Coverage/
  Teleprompter) as the fifth; reuses ADR 0051's front-time arithmetic (`~` estimate),
  ADR 0024's `derivedChapters`, ADR 0025's anchored records (`ScreenNote`, the `dl-frame`
  drawing law) and ADR 0058's `ShotRow.delivery`; follows ADR 0004 (honest labelled
  values — no scores, no colour verdicts), ADR 0002 (feature availability is DATA per
  project type), ADR 0033 (studio chrome), ADR 0013 (the lens family), and the
  pre-production identity rule (the studio ends at Hand off — no footage, no audio).

## Context

The writer can read the script as the presenter will (Teleprompter, ADR 0036), but cannot
SEE it play as a video with its captions, on-screen text, quote cards and camera-angle
calls appearing at the moment each is anchored to. Every one of those is already data the
writer entered or the studio already derives; what was missing is a surface that composites
them against the studio's own estimated clock.

The grounding pass (`reference/preview-grounding-2026-08-22.md`) resolved every element to
a real, cited mechanism and mapped it to a shipped control, per the owner's "ground the
actual mechanism, not just the idea" rule. The one genuinely new surface is the universal
video-player control bar.

## Decision

A **fifth read lens** — `PreviewLens` — beside Skim/Shorts/Coverage/Teleprompter. It plays
the script through as a mock video frame with a universal player control bar, and composites
four togglable overlay layers timed to the script's own front-times.

**The two forks the grounding left open are decided:**

- **Fork A — BOTH scrub AND play.** The universal player has both at once (a draggable,
  always-live seek bar and a press-play auto-advance). Play is delegated to a driver; scrub
  reads front-times backwards. Both feed one master clock, `currentSeconds`.
- **Fork B — a fifth LENS**, not a Shelf instrument (the Shelf's container budget is too
  small for a composited stage; a lens is the shape a full preview takes — grounding §10).

**Element by element (all from the grounding spec):**

1. **The control bar** — the one new surface. Play/pause · a real `<input type="range">`
   seek bar (`percent = currentTime / duration`, Video.js `seek-bar.js`) · elapsed/total
   time via `formatFrontTime` (carrying `~`) · a captions toggle · a settings gear holding
   the other layer toggles · a full-screen (expand) toggle. Transcribed control-by-control
   from the browser-native `<video>` baseline plus YouTube's two additions; styled in studio
   chrome (ADR 0033). `Precedent:` line cites the corpus entry; `PreviewLens.tsx` is in the
   `precedents.test.ts` census.
2. **Scrub ↔ script** — a new core reader `sectionAtFrontTime(chapters, seconds)`
   (`packaging.ts`), `derivedChapters` read backwards: the half-open interval-containment
   scan `TextTrack.activeCues` runs. No new number. Tested both directions in core.
3. **Captions** — `captionsFromSections` cue text, shown in a bottom-centre box (WebVTT's
   own default position), timed at the SECTION grain (the honest section-level anchor).
4/5. **On-screen text / quote cards** — reuse `LowerThirdFrame` / `QuoteCardFrame` (now
   exported from `ScreenNotesView`), each up for a bounded window: the anchor section's
   front-time start plus the cited `GRAPHIC_WINDOW_SECONDS` (5s, inside the 3–7s broadcast
   band) — a labelled convention, never a words-based duration.
6. **Camera angle** — `cameraCutList` walks `ShotRow.delivery`-bearing rows in front-time
   order; the live angle is the last cut at or before the instant (persisting between cuts).
   "main / cam 1 / cam 2" are `profile.deliveryMarks` DATA, not invented labels. The angle
   is a labelled static frame, never footage.
7. **Play** — DELEGATED to an injected `PreviewPlayDriver` (see below), never a second
   engine.
9. **Per-layer toggles** — the NLE per-track "eye": UI-only booleans that change only what
   the preview shows, never the caption/note/shot record.

**Play is an integration seam, not a re-implementation.** `PreviewLens` owns one master
clock and takes an optional `playDriver` prop. In isolation it falls back to
`wallClockDriver` — a `requestAnimationFrame` loop stepping the clock by elapsed-delta, the
SAME rAF-plus-elapsed-delta mechanism the Teleprompter lens's scroll engine runs, advancing
seconds instead of pixels. At integration the orchestrator wires `playDriver` to the
teleprompter engine so play scrolls exactly as the Teleprompter lens does — one engine, not
two. The reading surface and every overlay follow the clock, so scrub and play drive one
state.

**Availability is DATA (ADR 0002).** A layer offers a toggle only when the document carries
that layer's content (`availableLayers`): captions when a section has prose, on-screen text
/ quote cards when the matching `ScreenNote`s exist, camera when a delivery-bearing shot row
exists AND the profile declares a delivery vocabulary. A project type that ships no shot
list simply shows no camera layer — no code change, the data drives it.

**Honesty (ADR 0051/0004).** Every time carries `~`; a single declared value-qualifier
(`standingProse.test.ts`) states the clock is an estimate, everything longer moved to Help
(`id: preview`); each overlay carries its own "a drawing, never a file" caption; no audio,
no footage, no scores.

**Vocabulary (ADR 0039).** "Preview" needs no reserved-word row: "preview" is a generic,
consistently-used word across the studio (Packaging's preview, the Cuts preview, the handoff
preview) meaning "a look at how the output will appear" — one meaning in several places, not
a coined term with a second meaning to protect, so the table is unchanged.

## Integration (owned by the orchestrator, NOT this worktree)

Per the parallelization directive, this worktree does NOT touch `EditorPage.tsx` or
`TeleprompterLens.tsx`. To register the fifth lens the orchestrator:

- adds a `'preview'` case to the read-lens union and the `transitionReadLens` seam in
  `EditorPage.tsx` (state `previewLens`, `showPreview`, a status-bar toggle beside the
  four), mirroring `prompter`;
- threads `preview` / `onPreviewChange` through `ProseCanvas` (adding it to `lensOn`), and
  renders `<PreviewLens document={activeDocument} format={activeFormat} profile={…} tempo={spokenWpm(activeDocument, activeFormat, pace)} onPick={pickSection} playDriver={…} />`,
  resolving `profile` via `deliverablesProfileFor(activeProjectType.deliverablesProfileId)`
  (as `EditorPage.tsx:702` already does);
- wires `playDriver` to the teleprompter scroll engine (mapping seconds↔scrollTop over the
  reading surface); if left unset, `wallClockDriver` already drives play correctly.

## Consequences

- One new core reader (`sectionAtFrontTime` + `chaptersTotalSeconds`), core-tested; the
  studio-side derivations (`preview.ts`) and the lens (`PreviewLens.tsx`) unit- and
  DOM-tested in isolation.
- `LowerThirdFrame`/`QuoteCardFrame` are now exported from `ScreenNotesView` — genuine
  reuse, no duplicated markup.
- The overlay timing is SECTION-granular (matching captions and the scrub bar): multiple
  shot rows within one section resolve to that section's start, and a within-section graphic
  window starts at the section's front-time. This is the honest limit the front-time spine
  imposes (grounding §2), stated rather than papered over with an invented sub-section clock.
- Voice Sync (a live-mic teleprompter mode) stays DEFERRED — it needs a recording-time input
  the pre-production studio has no access to.

## Addendum (2026-08-22) — player rebuilt after owner rejection

The owner rejected the shipped player on sight, with screenshots: text-labelled buttons where
a real player has icons, a caption overlay that never changed, and a quote card that spilled
past the frame. Re-grounded against real players and broadcast convention in
`reference/preview-lens-regrounding-2026-08-22.md` (extends
`research/video-player-and-preview-patterns.md` with a dated second pass), then rebuilt from
that spec. Three fixes:

1. **The control bar is icon buttons, not words.** `shared/icons.tsx` gained five glyphs —
   `PlayTriangleIcon`, `PauseIcon`, `CaptionsIcon`, `SettingsIcon`, `FullscreenIcon` /
   `FullscreenExitIcon` — transcribed from native `<video>`/Plyr/Video.js's own shapes, not
   composed. Every transport control now carries an icon plus an `aria-label` that swaps with
   it (Video.js `PlayToggle`'s own icon-and-name-together shape) instead of printing the word
   on the button face — the same icon-only pattern `MaterialReader.tsx`'s Add/Close already
   ships. The gear's submenu rows ("On-screen text", "Quote cards", "Camera angle") and the
   "Open in the script" exit button are the two named exceptions and keep visible text,
   because neither is a universal-player control with a real icon precedent to transcribe.

2. **Captions now show one cue at a time, not a whole section at once.** The root: the old
   `activeCaptionCues` found which section was on screen and returned
   `captionsFromSections(...)` for that section's ENTIRE body, unconditionally — every cue a
   section makes, all stacked, changing only at the next chapter boundary. A one-sentence
   fixture section could not catch it, so it shipped. The fix reuses the studio's own
   arithmetic one level down, with NO new primitive: `runtimeMinutesForText` (already how
   `derivedChapters` times a whole section) times each cue's own words, chained with
   `frontTimes` (already how `derivedChapters` turns durations into cumulative starts) to
   give each cue a `[startSeconds, endSeconds)` window WITHIN its section, filtered by the
   existing `isActiveAt` called with section-relative seconds. The same within-section
   front-time (`withinSectionSeconds`, new in `preview.ts`) also now times each on-screen-text/
   quote-card note and each camera cut, so two items anchored in the same section no longer
   collapse onto the section's single start second.
3. **The on-screen-text/quote-card overlays are contained, not full standalone frames.**
   `ScreenNotesView.tsx` now exports `LowerThirdContent`/`QuoteCardContent` — the same inner
   slot markup as `LowerThirdFrame`/`QuoteCardFrame`, without their own nested 16:9 stage or
   `<figcaption>` paragraph. `preview.css` caps each overlay's `max-block-size` and positions
   it inside a title-safe box (~5% inset from the stage's edges, the SMPTE-updated 90%
   title-safe / 93% action-safe figures), with a compact single-line honesty note (matching
   the camera badge's own `.pv-camera__note`) replacing the full-paragraph figcaption, and a
   line-clamp on the free-typed quote text.

**Honesty carried forward, not hidden.** A `HeldBeat` records a section's total held-silence
duration, not where within the section it falls, so within-section timing is apportioned from
the section's spoken words alone; an anchor placed after a held beat reads slightly EARLY
relative to where a human pause would actually land it. This is the same family of limit ADR
0051 already states for the whole-document position ("error accrues... rougher the further
along the script"), one level down.

No data shape changed beyond `preview.ts`'s own internal derivations (`withinSectionSeconds`,
`captionCuesWithTiming`) and `activeCaptionCues` gaining one new `wpm` parameter — no new core
type, no new vocabulary-table row (checked against `vocabulary.test.ts`; none of "Captions" /
"Settings" / "Full screen" collide with an existing reserved meaning).
