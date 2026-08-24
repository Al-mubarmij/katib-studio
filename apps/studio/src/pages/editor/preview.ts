import {
  captionsFromSections,
  deliverablesOf,
  derivedChapters,
  frontTimes,
  runtimeMinutesForText,
  screenNotesOfKind,
  sectionAtFrontTime,
  validHeldBeats,
  type CaptionCue,
  type DerivedChapter,
  type Format,
  type ScreenNote,
  type ShotRow,
  type StudioDocument,
  type TimeSpanSeconds,
} from '@katib/core'
import { deliveryMarkLabel, footageTypeLabel, type DeliverablesProfile } from '@katib/packs'

/**
 * THE PREVIEW LENS — pure arithmetic (ADR 0074).
 *
 * Every number below is `derivedChapters()` read forward or backward — no new clock is
 * invented (ADR 0051). The seek bar's fill is `currentTime / totalSeconds` (Video.js
 * `seek-bar.js`); the "what is on screen" state is `sectionAtFrontTime`, the
 * interval-containment scan `TextTrack.activeCues` runs on every `timeupdate`. This module
 * holds only the data derivations and the play-driver seam; the drawing lives in
 * `PreviewLens.tsx`.
 */

/** The four overlay layers a script-timed preview can composite over the reading surface. */
export type PreviewLayer = 'captions' | 'lower-third' | 'quote-card' | 'camera'

/**
 * The last-resort graphic hold, in seconds, used ONLY when a pure caller passes no
 * deliverables profile (the null-profile case in tests). The real default is pack DATA now —
 * `DeliverablesProfile.defaultGraphicHoldSeconds` (ADR 0078, ADR 0002) — and an authored
 * `ScreenNote.holdSeconds` overrides that. This retires the old exported `GRAPHIC_WINDOW_SECONDS`
 * constant that HARD-CODED the graphic window as the sole possible hold; the same posture as
 * `captionRules` falling back to `42` when a profile is absent. Not exported: a real preview
 * always has a profile, so nothing but a degenerate pure call ever reaches this.
 */
const GRAPHIC_HOLD_FALLBACK_SECONDS = 5

/** The seek bar's fill: `currentTime / duration`, clamped to 0..1 (Video.js seek-bar). */
export function seekPercent(currentSeconds: number, totalSeconds: number): number {
  if (!(totalSeconds > 0)) return 0
  return Math.min(1, Math.max(0, currentSeconds / totalSeconds))
}

/** The inverse the seek bar runs on drag: a fraction across the bar → a clock time. */
export function seekTimeFromPercent(percent: number, totalSeconds: number): number {
  return Math.min(1, Math.max(0, percent)) * Math.max(0, totalSeconds)
}

/**
 * The chapter list this script makes, timed by the studio's own speaking clock — the
 * same construction Packaging's Timeline uses (`PackagingView.tsx`), lifted here so the
 * preview scrubs along exactly the chapters the writer sees on the Timeline. Held silence
 * is added to the section that holds it, and only when the Format declares that lane
 * (ADR 0017).
 */
export function previewChapters(
  doc: StudioDocument,
  format: Format | null,
  tempo: number,
): DerivedChapter[] {
  const declaresBeats = format?.timelineLanes.includes('held-beats') === true
  const beats = declaresBeats ? validHeldBeats(doc) : []
  return derivedChapters(doc, {
    speakingWpm: tempo,
    heldSecondsForSection: (sectionId) =>
      beats
        .filter((beat) => beat.sectionId === sectionId)
        .reduce((total, beat) => total + beat.durationSeconds, 0),
  })
}

/** A per-section `{ start, duration }` lookup, so a note or a shot reads its section's clock. */
export function sectionWindows(
  chapters: readonly DerivedChapter[],
): Map<string, { start: number; duration: number }> {
  const map = new Map<string, { start: number; duration: number }>()
  for (const chapter of chapters) {
    map.set(chapter.sectionId, { start: chapter.startSeconds, duration: chapter.durationSeconds })
  }
  return map
}

/** One drawn overlay and the clock window it is up for. `end` is exclusive. */
export interface OverlayWindow {
  id: string
  startSeconds: number
  endSeconds: number
  note: ScreenNote
}

/** Is `seconds` inside `[start, end)` — the same half-open test the scrub mapping runs. */
export function isActiveAt(window: { startSeconds: number; endSeconds: number }, seconds: number): boolean {
  return seconds >= window.startSeconds && seconds < window.endSeconds
}

/**
 * The WITHIN-SECTION SPAN a text range covers, as a `{ start, duration }` interval on the
 * section's own clock (ADR 0078) — the generalisation of {@link withinSectionSeconds} from
 * "an offset → its start second" to "a range → its covered span". The START is
 * `runtimeMinutesForText` of the text BEFORE the range; the DURATION is the spoken length of
 * the range's own slice (`body.slice(start, end)`) — the EXACT arithmetic already here,
 * applied to the anchor's real extent instead of only its start. It invents no new formula
 * (ADR 0051): both endpoints are the studio's one speaking clock. Clamped so a coverage span
 * can never start past — or run past — its section's own end.
 *
 * This is the honest DERIVED out: a shot covers exactly the spoken time of the words it is
 * anchored to (ADR 0078 §4c). It is an estimate, and the further into a section it sits the
 * rougher it is (ADR 0074 / ADR 0051 §3), so any endpoint SHOWN to the writer carries the
 * `~` label.
 */
export function spanWithinSection(
  sectionBody: string,
  startOffset: number,
  endOffset: number,
  wpm: number,
  sectionDurationSeconds: number,
): TimeSpanSeconds {
  const cap = Math.max(0, sectionDurationSeconds)
  const from = Math.max(0, startOffset)
  const to = Math.max(from, endOffset)
  const start = Math.min(runtimeMinutesForText(sectionBody.slice(0, from), wpm) * 60, cap)
  const spoken = runtimeMinutesForText(sectionBody.slice(from, to), wpm) * 60
  return { start, duration: Math.max(0, Math.min(spoken, cap - start)) }
}

/**
 * How far INTO its section an anchor sits, in estimated seconds (ADR 0074 addendum,
 * 2026-08-22) — the START of the anchor's within-section span. Kept as the reading a cut
 * POINT wants (a camera cut, a frame cut: an instant, not a span — ADR 0078 §4b leaves those
 * correct), expressed as `spanWithinSection(...).start` so there is ONE within-section
 * arithmetic, not two.
 *
 * Before this, every anchored item collapsed onto its section's single start second, so
 * two lower thirds — or five sentences' worth of captions — in one section all stacked on
 * the identical timestamp and read as "stuck". This makes each land at its own moment.
 */
export function withinSectionSeconds(
  sectionBody: string,
  charOffset: number,
  wpm: number,
  sectionDurationSeconds: number,
): number {
  return spanWithinSection(sectionBody, charOffset, charOffset, wpm, sectionDurationSeconds).start
}

/**
 * The on-screen graphics of one kind (lower-third or quote-card), each with its clock
 * window: its anchor's WITHIN-SECTION front-time is the START (its section's start plus
 * `withinSectionSeconds` of the text before the anchor), and it stays up for an AUTHORED
 * hold (ADR 0078) — `note.holdSeconds` when the writer set one, else the pack's declared
 * `defaultGraphicHoldSeconds`. This is an AUTHORED out, not a measurement: a graphic's hold
 * is a design choice, so no `~` and NEVER a words-based duration (§4c — no source ties a
 * graphic's length to how many words its anchor spans). A note whose section has no clock
 * (an orphaned anchor) is dropped rather than pinned at zero.
 */
export function graphicOverlays(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  kind: 'lower-third' | 'quote-card',
  profile: DeliverablesProfile | null,
  wpm: number,
): OverlayWindow[] {
  const windows = sectionWindows(chapters)
  const bodyOf = new Map(doc.sections.map((section) => [section.id, section.body]))
  const defaultHold = profile?.defaultGraphicHoldSeconds ?? GRAPHIC_HOLD_FALLBACK_SECONDS
  const out: OverlayWindow[] = []
  for (const note of screenNotesOfKind(deliverablesOf(doc), kind)) {
    const section = windows.get(note.anchor.sectionId)
    if (!section) continue
    const start =
      section.start +
      withinSectionSeconds(bodyOf.get(note.anchor.sectionId) ?? '', note.anchor.start, wpm, section.duration)
    const hold = note.holdSeconds ?? defaultHold
    out.push({
      id: note.id,
      startSeconds: start,
      // Clamped to the note's own section end — the same boundary every DERIVED interval in
      // this file already respects (`spanWithinSection` above). An authored hold that would
      // outlive its section is honestly truncated rather than bleeding into the next
      // section's captions, camera cut and frame cut.
      endSeconds: Math.min(start + hold, section.start + section.duration),
      note,
    })
  }
  return out
}

/** One shot's DERIVED coverage: the span of the section clock the shot's anchored passage
 *  spans, as a `{ start, duration }` interval (ADR 0078). An ESTIMATE — carries the `~`
 *  label wherever an endpoint is shown. */
export interface ShotCoverage {
  id: string
  /** The section-relative-to-video span this shot's words cover. `duration` is derived. */
  coverage: TimeSpanSeconds
  row: ShotRow
}

/**
 * The shot list's DERIVED coverage (ADR 0078 §4c) — the reader that mirrors
 * {@link cameraCutList}, but returns each shot's covered SPAN rather than a cut POINT. A
 * camera/frame CUT is correctly an instant and its "runs until the next cut" succession is
 * left untouched (ADR 0078 §4b); coverage is added BESIDE the cut lists, for where the
 * question is honestly "which passage does this shot cover?" (the shot list, the P7 exposure
 * grid / rundown). Every shot row with a section clock is read; the span is
 * `spanWithinSection` over the anchor's real `start..end`, offset onto the video clock by the
 * section's own start — the exact within-section arithmetic the cut points already use, one
 * range wider. Walked in front-time order, like the cut lists.
 */
export function shotCoverage(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  wpm: number,
): ShotCoverage[] {
  const windows = sectionWindows(chapters)
  const bodyOf = new Map(doc.sections.map((section) => [section.id, section.body]))
  const out: ShotCoverage[] = []
  for (const row of deliverablesOf(doc).shots ?? []) {
    const section = windows.get(row.anchor.sectionId)
    if (!section) continue
    const span = spanWithinSection(bodyOf.get(row.anchor.sectionId) ?? '', row.anchor.start, row.anchor.end, wpm, section.duration)
    out.push({ id: row.id, coverage: { start: section.start + span.start, duration: span.duration }, row })
  }
  return out.sort((a, b) => a.coverage.start - b.coverage.start || a.row.anchor.start - b.row.anchor.start)
}

/**
 * One camera cut: the second it starts, the second it ENDS (its passage's own out-point,
 * ADR 0076 addendum), the delivery id it switches to, and its label.
 */
export interface CameraCut {
  seconds: number
  endSeconds: number
  deliveryId: string
  label: string
}

/**
 * The camera cut list — the studio's own equivalent of Premiere's "generate cuts on the
 * timeline" (`research/video-player-and-preview-patterns.md` §6). Every delivery-bearing
 * shot row, walked in front-time order (its section's start, then its anchor offset within
 * the section), reading each row's pack-declared `delivery` — main / cam 1 / cam 2 and the
 * other four ids are DATA (`profile.deliveryMarks`), not a UI label invented here. Each cut
 * carries the SPAN of its own passage (ADR 0076 addendum, owner 2026-08-23): a shot is
 * specified FOR ITS PASSAGE, so it is live only while that passage is spoken and then the
 * moment is unspecified — the preview falls back to the baseline (A-roll) rather than
 * holding the last angle to the end. This is not a content claim about what A-roll looks
 * like; it is the honesty rule (ADR 0004) that a shot is never asserted onto a moment the
 * writer did not mark. Timing is the same honest spine the captions and the scrub bar use.
 */
export function cameraCutList(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  profile: DeliverablesProfile | null,
  wpm: number,
): CameraCut[] {
  if (!profile || profile.deliveryMarks.length === 0) return []
  const windows = sectionWindows(chapters)
  const bodyOf = new Map(doc.sections.map((section) => [section.id, section.body]))
  const rows = (deliverablesOf(doc).shots ?? [])
    .filter((row) => Boolean(row.delivery) && windows.has(row.anchor.sectionId))
    .map((row) => {
      const section = windows.get(row.anchor.sectionId)!
      // The cut covers the spoken SPAN of its own passage — the same coverage arithmetic
      // `shotCoverage` uses (ADR 0078 §4c). `seconds` is where the passage starts, `endSeconds`
      // where it ends; between two shots in one section this is two moments, not one instant.
      const span = spanWithinSection(bodyOf.get(row.anchor.sectionId) ?? '', row.anchor.start, row.anchor.end, wpm, section.duration)
      return {
        seconds: section.start + span.start,
        endSeconds: section.start + span.start + span.duration,
        offset: row.anchor.start,
        deliveryId: row.delivery!,
      }
    })
    .sort((a, b) => a.seconds - b.seconds || a.offset - b.offset)
  return rows.map((row) => ({
    seconds: row.seconds,
    endSeconds: row.endSeconds,
    deliveryId: row.deliveryId,
    label: deliveryMarkLabel(profile, row.deliveryId),
  }))
}

/**
 * The angle live at `seconds`: the shot whose passage SPAN `[seconds, endSeconds)` covers this
 * moment — the latest-starting one if passages overlap. `null` when no shot is specified here,
 * so the preview shows the baseline (A-roll) in the gaps rather than holding the last cut to the
 * end (ADR 0076 addendum, owner 2026-08-23). Cuts are sorted by start, so the last covering one
 * in iteration order is the latest-starting; iteration stops once a cut starts after `seconds`.
 */
export function activeCameraAt(cuts: readonly CameraCut[], seconds: number): CameraCut | null {
  let live: CameraCut | null = null
  for (const cut of cuts) {
    if (cut.seconds > seconds) break
    if (seconds < cut.endSeconds) live = cut
  }
  return live
}

/**
 * One frame cut: the second it starts, the second it ENDS (its passage's own out-point,
 * ADR 0076 addendum), the footage-type id it switches to, and its label.
 */
export interface FrameCut {
  seconds: number
  endSeconds: number
  footageTypeId: string
  label: string
}

/**
 * The frame cut list (ADR 0076) — the mirror image of {@link cameraCutList}, one shot-list
 * column over. It walks every footage-bearing shot row in front-time order and reads each
 * row's pack-declared `footageType` instead of `delivery` — the storyboard trade's own
 * per-frame "Shot type" designation (Boords' per-frame framing field, StudioBinder's "Shot
 * Type" column). Each cut carries the SPAN of its own passage and is live only while that
 * passage is spoken, then the moment is unspecified and Frame = Auto falls back to the
 * baseline — exactly as the camera cut does (ADR 0076 addendum, owner 2026-08-23): a shot is
 * specified for its passage and never leaks onto unmarked moments (ADR 0004). Availability is
 * DATA (ADR 0002): no profile, or a profile that declares no footage vocabulary, yields no
 * cuts — so Frame = Auto falls back to the Format's `defaultFrameKind` with nothing to read.
 */
export function frameCutList(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  profile: DeliverablesProfile | null,
  wpm: number,
): FrameCut[] {
  if (!profile || profile.footageTypes.length === 0) return []
  const windows = sectionWindows(chapters)
  const bodyOf = new Map(doc.sections.map((section) => [section.id, section.body]))
  const rows = (deliverablesOf(doc).shots ?? [])
    .filter((row) => Boolean(row.footageType) && windows.has(row.anchor.sectionId))
    .map((row) => {
      const section = windows.get(row.anchor.sectionId)!
      // The cut covers the spoken SPAN of its own passage (ADR 0078 §4c), the same spine the
      // camera cuts, the captions and the scrub bar all use — start and out-point both.
      const span = spanWithinSection(bodyOf.get(row.anchor.sectionId) ?? '', row.anchor.start, row.anchor.end, wpm, section.duration)
      return {
        seconds: section.start + span.start,
        endSeconds: section.start + span.start + span.duration,
        offset: row.anchor.start,
        footageTypeId: row.footageType,
      }
    })
    .sort((a, b) => a.seconds - b.seconds || a.offset - b.offset)
  return rows.map((row) => ({
    seconds: row.seconds,
    endSeconds: row.endSeconds,
    footageTypeId: row.footageTypeId,
    label: footageTypeLabel(profile, row.footageTypeId),
  }))
}

/**
 * The frame kind live at `seconds`: the shot whose passage SPAN `[seconds, endSeconds)` covers
 * this moment — the latest-starting one if passages overlap — or `null` when none is specified
 * here, so Frame = Auto falls back to the baseline in the gaps (ADR 0076 addendum, owner
 * 2026-08-23) rather than holding the last frame kind to the end.
 */
export function activeFrameKindAt(cuts: readonly FrameCut[], seconds: number): FrameCut | null {
  let live: FrameCut | null = null
  for (const cut of cuts) {
    if (cut.seconds > seconds) break
    if (seconds < cut.endSeconds) live = cut
  }
  return live
}

/** A caption cue with the within-section clock window it is up for. `endSeconds` is exclusive. */
interface TimedCaptionCue extends CaptionCue {
  startSeconds: number
  endSeconds: number
}

/**
 * A section's caption cues, each given a `[startSeconds, endSeconds)` window WITHIN the
 * section (ADR 0074 addendum, 2026-08-22; retimed ADR 0078). Each cue's own duration is
 * `runtimeMinutesForText` over its own words, chained with `frontTimes` — the exact
 * construction `derivedChapters` uses to turn a list of durations into cumulative starts,
 * one level down.
 *
 * EACH CUE ENDS AT ITS OWN SPOKEN LENGTH — the WebVTT standard: every cue carries a real
 * out, gaps between cues are allowed, and silence is NO cue rather than a lingering one
 * (`research/editorial-time-models-and-markers.md`). The last cue no longer stretches to the
 * SECTION's end, so a section's held silence (its clock is spoken length PLUS the writer's
 * held beats — `previewChapters`) becomes an honest caption-free GAP at the tail instead of
 * being absorbed by the final caption. The clamp to the section's own end is kept so a
 * longer TRANSLATION's cues can never run past their section's window; it no longer STRETCHES
 * a shorter one. No new timing is invented (ADR 0051): only the tail-absorption is removed.
 */
function captionCuesWithTiming(
  sectionBody: string,
  sectionId: string,
  rules: { charactersPerLine: number; linesPerCaption: number },
  wpm: number,
  sectionDurationSeconds: number,
): TimedCaptionCue[] {
  const cues = captionsFromSections([{ id: sectionId, body: sectionBody }], rules)
  const perCue = cues.map((cue) => runtimeMinutesForText(cue.lines.join(' '), wpm) * 60)
  const { starts } = frontTimes(perCue)
  return cues.map((cue, i) => {
    const start = starts[i] ?? 0
    // Consecutive cues stay contiguous — each ends where the next STARTS (`frontTimes` floors
    // starts to whole seconds, so anchoring to the next start is what keeps two cues from
    // overlapping). Only the LAST cue changes: it ends at its OWN spoken length instead of the
    // section's end, so held silence at the tail becomes a caption-free GAP rather than being
    // absorbed by the final caption (ADR 0078, the WebVTT standard). Clamped so a longer
    // translation's cues can never run past their section window.
    const end =
      i + 1 < starts.length
        ? (starts[i + 1] ?? sectionDurationSeconds)
        : Math.min(start + (perCue[i] ?? 0), sectionDurationSeconds)
    return { ...cue, startSeconds: start, endSeconds: end }
  })
}

/**
 * The caption cue(s) ON SCREEN at `seconds` (§3). The section showing is `sectionAtFrontTime`;
 * within it, only the cue whose own `[startSeconds, endSeconds)` window contains the
 * section-relative position renders — so a paragraph's captions appear and disappear one at a
 * time as the clock advances, instead of the whole section's text sitting there stuck until
 * the next chapter boundary. Reuses `isActiveAt` and `frontTimes` unchanged.
 *
 * `translationBodies` (ADR 0076) threads the subtitle-LANGUAGE pick from the gear: when a
 * translation is chosen it supplies that language's per-section text (built by
 * `translationSectionBodies`, the same list the Captions deliverable feeds
 * `captionsFromSections`), so only the caption OVERLAY text follows the language while the
 * timing spine stays the script's own. A section the translation has no text for chunks to
 * no cues — the honest "untranslated section shows no captions" behaviour the deliverable
 * already has. Omitted or null means the script's own words, exactly as before.
 */
export function activeCaptionCues(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  seconds: number,
  rules: { charactersPerLine: number; linesPerCaption: number },
  wpm: number,
  translationBodies?: readonly { id: string; body: string }[] | null,
): CaptionCue[] {
  const chapter = sectionAtFrontTime(chapters, seconds)
  if (!chapter) return []
  const section = doc.sections.find((candidate) => candidate.id === chapter.sectionId)
  if (!section) return []
  const body = translationBodies
    ? (translationBodies.find((entry) => entry.id === section.id)?.body ?? '')
    : section.body
  const timed = captionCuesWithTiming(body, section.id, rules, wpm, chapter.durationSeconds)
  const withinSection = seconds - chapter.startSeconds
  return timed.filter((cue) => isActiveAt(cue, withinSection))
}

/** Which overlay layers this document actually carries — availability is DATA (ADR 0002). */
export interface AvailableLayers {
  captions: boolean
  'lower-third': boolean
  'quote-card': boolean
  camera: boolean
}

/**
 * A layer's toggle only appears when the document HAS that layer's content, so a project
 * type that ships no shot list simply shows no camera layer, with no code change — the
 * data drives it, never a hardcoded "always four layers".
 */
export function availableLayers(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  profile: DeliverablesProfile | null,
  wpm: number,
): AvailableLayers {
  const deliverables = deliverablesOf(doc)
  const hasProse = doc.sections.some((section) => section.body.trim().length > 0)
  return {
    captions: hasProse,
    'lower-third': screenNotesOfKind(deliverables, 'lower-third').length > 0,
    'quote-card': screenNotesOfKind(deliverables, 'quote-card').length > 0,
    camera: cameraCutList(doc, chapters, profile, wpm).length > 0,
  }
}

/* ---- the play driver seam (ADR 0074) --------------------------------------------------
 *
 * PLAY is delegated, never re-implemented. The lens owns one master clock (currentTime in
 * seconds); a driver advances it and the reading surface + overlays follow. In isolation
 * the lens uses `wallClockDriver` below — a requestAnimationFrame loop stepping the clock
 * by elapsed-delta, the SAME rAF-plus-elapsed-delta mechanism `TeleprompterLens.tsx`'s
 * scroll engine runs (§7), advancing seconds instead of pixels. At integration the
 * orchestrator may pass a driver built from the teleprompter engine's own extracted step,
 * so play scrolls exactly as the Teleprompter lens does — one engine, not two.
 */

export interface PreviewPlayDriver {
  /**
   * Begin advancing from `fromSeconds` toward `totalSeconds`. Call `onFrame(seconds)` each
   * frame with the new clock position, and `onEnd()` once it reaches the end. Return a
   * function that stops the run.
   */
  start(args: {
    fromSeconds: number
    totalSeconds: number
    onFrame: (seconds: number) => void
    onEnd: () => void
  }): () => void
}

/** The isolation-fallback driver: a real-time rAF clock (the teleprompter's own mechanism). */
export const wallClockDriver: PreviewPlayDriver = {
  start({ fromSeconds, totalSeconds, onFrame, onEnd }) {
    if (!(totalSeconds > 0) || fromSeconds >= totalSeconds) {
      onEnd()
      return () => {}
    }
    let seconds = Math.max(0, fromSeconds)
    let last: number | null = null
    let frame = 0
    const raf =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (cb: FrameRequestCallback) => setTimeout(() => cb(Date.now()), 16) as unknown as number
    const cancel =
      typeof cancelAnimationFrame === 'function'
        ? cancelAnimationFrame
        : (id: number) => clearTimeout(id)
    const step = (now: number) => {
      // seconds += elapsed-delta × 1s-per-1000ms — the teleprompter's `scrollTop += (now
      // - last) * pxPerMs`, with the master clock as the quantity instead of scrollTop.
      if (last !== null) seconds += (now - last) / 1000
      last = now
      if (seconds >= totalSeconds) {
        onFrame(totalSeconds)
        onEnd()
        return
      }
      onFrame(seconds)
      frame = raf(step)
    }
    frame = raf(step)
    return () => cancel(frame)
  },
}
