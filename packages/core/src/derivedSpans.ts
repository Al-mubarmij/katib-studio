/**
 * Katib core — the DERIVED SPANS every timed hand-off file reads.
 *
 * The studio's time model is `research/editorial-time-models-and-markers.md` (checked
 * 2026-08-23): a POINT is a bare second; an INTERVAL is `{ start, duration }` with a
 * DERIVED end — OTIO's `TimeRange`, which never stores an end — and the end's source is
 * either DERIVED from the thing's own extent (a shot covers exactly the spoken time of
 * the words it is anchored to) or AUTHORED where the standard expects a human out (a
 * lower third's hold, the broadcast CG window). "Runs until the next one" is legitimate
 * only where the domain partitions the whole clock, which is why chapters are, and stay,
 * starts-only.
 *
 * The arithmetic below is not new. Every function here was already shipped and already
 * proved — it lived in `apps/studio/src/pages/editor/preview.ts`, where the preview lens
 * and the Deliverables node read it (ADR 0074, ADR 0078). It is MOVED here, unchanged,
 * for one reason: the hand-off packet is assembled in core (`publish.ts`), core cannot
 * import upward from the app, so the packet's serializers were handed `undefined` and
 * shipped BLANK Start/End cells for two weeks while the same screen showed them filled
 * (ADR 0089's columns, `publish.ts`'s `shotListCsv(document, labels, undefined, …)`).
 * Putting the deriver where BOTH callers can reach it is the fix; `preview.ts` re-exports
 * these so there is still one formula in one place (ADR 0051).
 */
import {
  declaresHeldBeats,
  sectionPlayableRuntimeMinutes,
  validHeldBeats,
  type StudioDocument,
} from './document'
import { deliverablesOf, screenNotesOfKind, type ShotRow } from './documentDeliverables'
import { derivedChapters, type DerivedChapter } from './packagingInstrument'
import { frontTimes, runtimeMinutesForText, type TimeSpanSeconds } from './runtime'
import { spokenWpm } from './targets'
import { type PaceDefaults } from './pace'
import { type Format } from './types'

/**
 * The last-resort graphic hold, in seconds, for a caller that supplies no pack value.
 * The real default is pack DATA (`DeliverablesProfile.defaultGraphicHoldSeconds`, ADR
 * 0078/ADR 0002); this only catches a pure call with no profile in scope, exactly as the
 * same constant in `preview.ts` always has.
 */
export const GRAPHIC_HOLD_FALLBACK_SECONDS = 5

/** A per-section `{ start, duration }` lookup, so a note or a shot reads its section's clock. */
export function sectionWindows(
  chapters: readonly DerivedChapter[],
): Map<string, TimeSpanSeconds> {
  const map = new Map<string, TimeSpanSeconds>()
  for (const chapter of chapters) {
    map.set(chapter.sectionId, { start: chapter.startSeconds, duration: chapter.durationSeconds })
  }
  return map
}

/**
 * The WITHIN-SECTION SPAN a text range covers, as a `{ start, duration }` interval on the
 * section's own clock (ADR 0078). The START is `runtimeMinutesForText` of the text BEFORE
 * the range; the DURATION is the spoken length of the range's own slice. It invents no new
 * formula (ADR 0051): both endpoints are the studio's one speaking clock. Clamped so a
 * span can never start past — or run past — its section's own end.
 *
 * This is the honest DERIVED out: a shot covers exactly the spoken time of the words it is
 * anchored to (ADR 0078 §4c). It is an estimate, and the further into a section it sits the
 * rougher it is (ADR 0074 / ADR 0051 §3), so any endpoint SHOWN carries the `~` label.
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
 * How far INTO its section an anchor sits, in estimated seconds — the START of the anchor's
 * within-section span. Kept as the reading a cut POINT wants (an instant, not a span —
 * ADR 0078 §4b), expressed as `spanWithinSection(...).start` so there is ONE within-section
 * arithmetic, not two.
 */
export function withinSectionSeconds(
  sectionBody: string,
  charOffset: number,
  wpm: number,
  sectionDurationSeconds: number,
): number {
  return spanWithinSection(sectionBody, charOffset, charOffset, wpm, sectionDurationSeconds).start
}

/** One shot's DERIVED coverage: the span of the video clock its anchored passage spans. */
export interface ShotCoverage {
  id: string
  /** The section-relative-to-video span this shot's words cover. `duration` is derived. */
  coverage: TimeSpanSeconds
  row: ShotRow
}

/**
 * The shot list's DERIVED coverage (ADR 0078 §4c) — each shot's covered SPAN rather than a
 * cut POINT. Every shot row with a section clock is read; the span is `spanWithinSection`
 * over the anchor's real `start..end`, offset onto the video clock by the section's own
 * start. Walked in front-time order.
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
 * The clock window one on-screen graphic is up for: its anchor's within-section front-time
 * is the START, and it stays up for an AUTHORED hold (ADR 0078) — `note.holdSeconds` when
 * the writer set one, else the pack's `defaultGraphicHoldSeconds`. This is an AUTHORED out,
 * not a measurement: how long to hold a name card is a design choice, so it is NEVER a
 * words-based duration (§4c — no source ties a graphic's length to how many words its
 * anchor spans). Clamped to the note's own section end, so an authored hold that would
 * outlive its section is honestly truncated rather than bleeding into the next one. A note
 * whose section has no clock (an orphaned anchor) is dropped rather than pinned at zero.
 */
export function graphicWindows(
  doc: StudioDocument,
  chapters: readonly DerivedChapter[],
  kind: 'lower-third' | 'quote-card',
  wpm: number,
  defaultHoldSeconds: number = GRAPHIC_HOLD_FALLBACK_SECONDS,
): Map<string, TimeSpanSeconds> {
  const windows = sectionWindows(chapters)
  const bodyOf = new Map(doc.sections.map((section) => [section.id, section.body]))
  const out = new Map<string, TimeSpanSeconds>()
  for (const note of screenNotesOfKind(deliverablesOf(doc), kind)) {
    const section = windows.get(note.anchor.sectionId)
    if (!section) continue
    const start =
      section.start +
      withinSectionSeconds(bodyOf.get(note.anchor.sectionId) ?? '', note.anchor.start, wpm, section.duration)
    const hold = note.holdSeconds ?? defaultHoldSeconds
    const end = Math.min(start + hold, section.start + section.duration)
    out.set(note.id, { start, duration: Math.max(0, end - start) })
  }
  return out
}

/**
 * The chapter list a hand-off file times against — the SAME construction the preview lens
 * and Packaging's Timeline use (`previewChapters`, which now delegates here). Held silence
 * is added to the section that holds it, and only when the Format declares that lane
 * (ADR 0017).
 */
export function spanChapters(
  doc: StudioDocument,
  format: Format | null | undefined,
  wpm: number,
): DerivedChapter[] {
  const beats = declaresHeldBeats(format) ? validHeldBeats(doc) : []
  return derivedChapters(doc, {
    speakingWpm: wpm,
    format,
    heldSecondsForSection: (sectionId) =>
      beats
        .filter((beat) => beat.sectionId === sectionId)
        .reduce((total, beat) => total + beat.durationSeconds, 0),
  })
}

/**
 * Every span a hand-off file needs, derived once from the document and its clock.
 *
 * One object rather than four arguments because the whole point is that the shot list, the
 * on-screen text, the quote cards and the marked Shorts are timed against the SAME clock —
 * the defect this closes was four files disagreeing about whether they had a clock at all.
 * A record with no entry has no known position; the file that prints it says so in words
 * rather than leaving a blank cell.
 */
export interface HandoffSpans {
  /** Each shot row's span, by row id. DERIVED from the anchored passage's own extent. */
  shots: ReadonlyMap<string, TimeSpanSeconds>
  /** Each lower third's window, by note id. Start derived, end AUTHORED (the hold). */
  lowerThirds: ReadonlyMap<string, TimeSpanSeconds>
  /** Each quote card's window, by note id. The same shape as the lower thirds'. */
  quoteCards: ReadonlyMap<string, TimeSpanSeconds>
  /** Each section's own span, by section id — what a marked Short's row reads. */
  sections: ReadonlyMap<string, TimeSpanSeconds>
}

/**
 * Derive them. `spokenWpm` is the writer's own pace resolved against the Format (ADR 0042
 * §3), which is what every screen in the studio already counts at, so a handed-off file and
 * the screen it was read on can never disagree.
 *
 * A section's own span is `sectionPlayableRuntimeMinutes` walked through `frontTimes` — the
 * identical arithmetic `sectionFrontTimeSeconds` runs for the Inspector's "Appears at" row
 * and `derivedChapters` runs for the chapter list, so the Shorts file's position and the
 * shot list's Start are two readings of one clock, not two clocks.
 */
export function handoffSpans(
  doc: StudioDocument,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
  defaultGraphicHoldSeconds: number = GRAPHIC_HOLD_FALLBACK_SECONDS,
): HandoffSpans {
  const wpm = spokenWpm(doc, format ?? null, pace)
  const chapters = spanChapters(doc, format, wpm)
  const seconds = doc.sections.map(
    (section) => sectionPlayableRuntimeMinutes(doc, section, wpm, format) * 60,
  )
  const { starts } = frontTimes(seconds)
  const sections = new Map<string, TimeSpanSeconds>()
  doc.sections.forEach((section, index) => {
    sections.set(section.id, { start: starts[index] ?? 0, duration: seconds[index] ?? 0 })
  })
  return {
    shots: new Map(shotCoverage(doc, chapters, wpm).map((entry) => [entry.id, entry.coverage])),
    lowerThirds: graphicWindows(doc, chapters, 'lower-third', wpm, defaultGraphicHoldSeconds),
    quoteCards: graphicWindows(doc, chapters, 'quote-card', wpm, defaultGraphicHoldSeconds),
    sections,
  }
}
