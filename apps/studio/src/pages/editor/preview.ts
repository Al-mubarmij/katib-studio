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
  type StudioDocument,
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
 * How long an on-screen graphic (a lower third or a quote card) stays up in the preview.
 *
 * Broadcast practice converges on a short, BOUNDED window — sources vary (3–6s, 5–7s,
 * 5–10s) but agree it is never left up indefinitely
 * (`research/video-player-and-preview-patterns.md` §4). Five seconds sits inside that
 * cited band. It is a CONVENTION, shown as one and labelled as one — NOT a measurement,
 * and NOT derived from word count (no source ties a graphic's duration to how many words
 * its anchor holds).
 */
export const GRAPHIC_WINDOW_SECONDS = 5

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
 * How far INTO its section an anchor sits, in estimated seconds (ADR 0074 addendum,
 * 2026-08-22): `runtimeMinutesForText` applied to the text BEFORE the anchor — the exact
 * arithmetic `derivedChapters()` runs per whole section, one level down. Clamped so a
 * badly-placed anchor can never push past the section's own end.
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
  const seconds = runtimeMinutesForText(sectionBody.slice(0, Math.max(0, charOffset)), wpm) * 60
  return Math.min(seconds, Math.max(0, sectionDurationSeconds))
}

/**
 * The on-screen graphics of one kind (lower-third or quote-card), each with its clock
 * window: its anchor's WITHIN-SECTION front-time is the START (its section's start plus
 * `withinSectionSeconds` of the text before the anchor), and the window runs the cited
 * `GRAPHIC_WINDOW_SECONDS` convention — never a words-based duration (§4). A note whose
 * section has no clock (an orphaned anchor) is dropped rather than pinned at zero.
 */
export function graphicOverlays(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  kind: 'lower-third' | 'quote-card',
  wpm: number,
): OverlayWindow[] {
  const windows = sectionWindows(chapters)
  const bodyOf = new Map(doc.sections.map((section) => [section.id, section.body]))
  const out: OverlayWindow[] = []
  for (const note of screenNotesOfKind(deliverablesOf(doc), kind)) {
    const section = windows.get(note.anchor.sectionId)
    if (!section) continue
    const start =
      section.start +
      withinSectionSeconds(bodyOf.get(note.anchor.sectionId) ?? '', note.anchor.start, wpm, section.duration)
    out.push({
      id: note.id,
      startSeconds: start,
      endSeconds: start + GRAPHIC_WINDOW_SECONDS,
      note,
    })
  }
  return out
}

/** One camera cut: the second it happens, the delivery id it switches to, and its label. */
export interface CameraCut {
  seconds: number
  deliveryId: string
  label: string
}

/**
 * The camera cut list — the studio's own equivalent of Premiere's "generate cuts on the
 * timeline" (`research/video-player-and-preview-patterns.md` §6). Every delivery-bearing
 * shot row, walked in front-time order (its section's start, then its anchor offset within
 * the section), reading each row's pack-declared `delivery` — main / cam 1 / cam 2 and the
 * other four ids are DATA (`profile.deliveryMarks`), not a UI label invented here. A row
 * with no `delivery` records no cut, so the previously live angle persists (§6). Timing is
 * section-granular, the same honest spine the captions and the scrub bar use.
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
      return {
        // Each cut lands at its anchor's WITHIN-SECTION front-time, not the section start —
        // two shots in one section now cut at two moments instead of the same instant.
        seconds: section.start + withinSectionSeconds(bodyOf.get(row.anchor.sectionId) ?? '', row.anchor.start, wpm, section.duration),
        offset: row.anchor.start,
        deliveryId: row.delivery!,
      }
    })
    .sort((a, b) => a.seconds - b.seconds || a.offset - b.offset)
  return rows.map((row) => ({
    seconds: row.seconds,
    deliveryId: row.deliveryId,
    label: deliveryMarkLabel(profile, row.deliveryId),
  }))
}

/** The angle live at `seconds`: the last cut at or before it, or null before the first cut. */
export function activeCameraAt(cuts: readonly CameraCut[], seconds: number): CameraCut | null {
  let live: CameraCut | null = null
  for (const cut of cuts) {
    if (cut.seconds <= seconds) live = cut
    else break
  }
  return live
}

/** One frame cut: the second it happens, the footage-type id it switches to, and its label. */
export interface FrameCut {
  seconds: number
  footageTypeId: string
  label: string
}

/**
 * The frame cut list (ADR 0076) — the mirror image of {@link cameraCutList}, one shot-list
 * column over. It walks every footage-bearing shot row in front-time order and reads each
 * row's pack-declared `footageType` instead of `delivery` — the storyboard trade's own
 * per-frame "Shot type" designation (Boords' per-frame framing field, StudioBinder's "Shot
 * Type" column). A row with no `footageType` records no cut, so the previously live frame
 * kind persists between cuts, exactly as the camera angle does. Availability is DATA (ADR
 * 0002): no profile, or a profile that declares no footage vocabulary, yields no cuts — so
 * Frame = Auto falls back to the Format's `defaultFrameKind` with nothing to read here.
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
      return {
        // Each cut lands at its anchor's WITHIN-SECTION front-time, the same spine the
        // camera cuts, the captions and the scrub bar all use.
        seconds: section.start + withinSectionSeconds(bodyOf.get(row.anchor.sectionId) ?? '', row.anchor.start, wpm, section.duration),
        offset: row.anchor.start,
        footageTypeId: row.footageType,
      }
    })
    .sort((a, b) => a.seconds - b.seconds || a.offset - b.offset)
  return rows.map((row) => ({
    seconds: row.seconds,
    footageTypeId: row.footageTypeId,
    label: footageTypeLabel(profile, row.footageTypeId),
  }))
}

/** The frame kind live at `seconds`: the last cut at or before it, or null before the first. */
export function activeFrameKindAt(cuts: readonly FrameCut[], seconds: number): FrameCut | null {
  let live: FrameCut | null = null
  for (const cut of cuts) {
    if (cut.seconds <= seconds) live = cut
    else break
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
 * section (ADR 0074 addendum, 2026-08-22). Each cue's own duration is `runtimeMinutesForText`
 * over its own words, chained with `frontTimes` — the exact construction `derivedChapters`
 * uses to turn a list of durations into cumulative starts, one level down. The last cue's
 * window runs to the SECTION's own end, so held silence at the tail is not a caption-free gap.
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
  return cues.map((cue, i) => ({
    ...cue,
    startSeconds: starts[i] ?? 0,
    endSeconds: i + 1 < starts.length ? (starts[i + 1] ?? sectionDurationSeconds) : sectionDurationSeconds,
  }))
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
