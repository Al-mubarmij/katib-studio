import {
  captionsFromSections,
  deliverablesOf,
  frontTimes,
  graphicWindows,
  runtimeMinutesForText,
  screenNotesOfKind,
  sectionAtFrontTime,
  sectionWindows,
  spanChapters,
  spanEndSeconds,
  spanWithinSection,
  type CaptionCue,
  type DerivedChapter,
  type Format,
  type ScreenNote,
  type StudioDocument,
} from '@katib/core'
import { deliveryMarkLabel, footageTypeLabel, type DeliverablesProfile } from '@katib/packs'

// The within-section span arithmetic, the section-window lookup, the shot coverage and the
// graphic hold windows MOVED to `@katib/core` (`derivedSpans.ts`) so the hand-off packet —
// assembled in core, which cannot import upward from here — reads the same one deriver this
// lens does. They are re-exported under their own names so every existing caller and test in
// this app is unchanged (ADR 0051: one formula, one place; the place is now core).
export { sectionWindows, shotCoverage, spanWithinSection, withinSectionSeconds, type ShotCoverage } from '@katib/core'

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
  return spanChapters(doc, format, tempo)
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
 * The on-screen graphics of one kind (lower-third or quote-card), each with its clock
 * window and the note itself — the lens's own shape over core's `graphicWindows`
 * (`derivedSpans.ts`), which owns the arithmetic: the anchor's within-section front-time
 * is the START, and the graphic stays up for an AUTHORED hold (ADR 0078) — the writer's
 * `holdSeconds` or the pack's declared `defaultGraphicHoldSeconds`. This layer's only job
 * is reading that number off the profile, which core cannot do (it imports no pack), and
 * pairing each window back with its note for drawing.
 */
export function graphicOverlays(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  kind: 'lower-third' | 'quote-card',
  profile: DeliverablesProfile | null,
  wpm: number,
): OverlayWindow[] {
  const windows = graphicWindows(doc, chapters, kind, wpm, profile?.defaultGraphicHoldSeconds)
  const out: OverlayWindow[] = []
  for (const note of screenNotesOfKind(deliverablesOf(doc), kind)) {
    const span = windows.get(note.id)
    if (!span) continue
    out.push({ id: note.id, startSeconds: span.start, endSeconds: spanEndSeconds(span), note })
  }
  return out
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
  if (!profile || (profile.deliveryMarks ?? []).length === 0) return []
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
  if (!profile || (profile.footageTypes ?? []).length === 0) return []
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
