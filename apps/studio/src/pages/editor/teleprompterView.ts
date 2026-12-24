/**
 * THE TELEPROMPTER'S VIEW OPTIONS — the pure state and the pure arithmetic (ADR 0083).
 *
 * Every value a reading option can take, and every calculation the lens does with it,
 * lives here as plain data and plain functions so the component stays a thin shell of
 * DOM and effects, and so the honesty rules the whole feature turns on are checkable in
 * a unit test rather than a browser: the speed control is a MULTIPLIER over the one
 * speaking clock (ADR 0015), never a second competing number, and the wpm it states is
 * that clock times the factor — a labelled value, not an invented one (ADR 0004).
 *
 * The named-step arrays are shaped exactly like `SIZES` in `TeleprompterLens.tsx`
 * (`{ id, label, … } as const`, with the id union derived from the array) so the whole
 * lens reads one way, and each is the same kind of decision N1 made for the editor
 * width: a small useful range exposed as named steps a writer can repeat, not a slider
 * that invites landing on a measure nobody chose.
 */
import { arabicLetterCounts, languageOfText, type AutocueBlock, type PassageLanguage } from '@katib/core'
import type { StudioPreferences } from '@/features/preferences/preferences'

/**
 * The reading line: the fraction of the reading surface's height where the eye rests and
 * the scroll is aimed. ONE constant, shared by three features that all key off the same
 * point — the cue marker draws here (§2), focus/dim finds the current line here (§3), and
 * section tracking reads which section sits here (§13) — so two of them can never invent
 * two different fixed points. 0.4 puts the line a little above centre, the standard
 * eyeline a presenter reads from rather than the dead centre.
 */
export const READING_POSITION = 0.4

/**
 * AUTO-HIDE'S REVEAL WINDOW (§7): while playing, the control bar fades out
 * (`.tp-head--reading` in teleprompter.css) and cannot register a hover on its own —
 * `pointer-events: none` is what makes it fade-and-forget in the first place, so a
 * cursor arriving over its own box is never "seen" (the deadlock the 2026-09-25 surface
 * audit found: "an element that ignores the pointer takes no hover, so a mouse user
 * likely cannot bring back Pause"). `TeleprompterLens` brings it back on any pointer
 * move or keydown while playing, then hides it again once the writer has been idle this
 * long — the SAME shape, and the same idle window, `shared/scrollActivity.ts` already
 * uses for an identical problem (show a chrome element while the writer is active, take
 * it away a beat after they stop), reused rather than invented so the studio has one
 * auto-hide-on-idle pattern rather than two different durations for the same thing.
 */
export const CONTROLS_REVEAL_IDLE_MS = 700

/**
 * Scroll SPEED — a multiplier over the measured pace, deliberately narrower than a video
 * player's 0.25×–2× because this nudges a real measured pace rather than skimming an
 * arbitrary video (research/teleprompter-apps-and-view-controls.md, Finding 2).
 */
export const SPEEDS = [
  { id: '0.75', label: '0.75×', factor: 0.75 },
  { id: '1', label: '1×', factor: 1 },
  { id: '1.25', label: '1.25×', factor: 1.25 },
  { id: '1.5', label: '1.5×', factor: 1.5 },
] as const
export type SpeedId = (typeof SPEEDS)[number]['id']

/** Line spacing — R4's own cited band, "1.5 to double", as three named steps. */
export const LINE_SPACINGS = [
  { id: 'standard', label: 'Standard', value: 1.5 },
  { id: 'relaxed', label: 'Relaxed', value: 1.75 },
  { id: 'loose', label: 'Loose', value: 2 },
] as const
export type LineSpacingId = (typeof LINE_SPACINGS)[number]['id']

/**
 * Column width in `ch`. Standard is today's shipped 60ch (≈10 words a line at six
 * characters and a space, the file's own derivation); Narrow and Wide scale it to about
 * 6–8 and 10–12 words, R10's own line-length band, not arbitrary round numbers.
 */
export const MEASURES = [
  { id: 'narrow', label: 'Narrow', ch: 48 },
  { id: 'standard', label: 'Standard', ch: 60 },
  { id: 'wide', label: 'Wide', ch: 72 },
] as const
export type MeasureId = (typeof MEASURES)[number]['id']

/**
 * The teleprompter's OWN reading theme, independent of the app theme (a presenter reads
 * under lights and wants maximum contrast, not "whichever theme my editor is in"). Two
 * literal high-contrast palettes; the default is Dark, the prompter convention the CSS
 * has always aspired to and every prompter app ships.
 */
export const READING_THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
] as const
export type ReadingThemeId = (typeof READING_THEMES)[number]['id']

/**
 * Text alignment — LOGICAL Start/Center, never physical left/center, because each
 * `.tp-line` carries `dir="auto"` and resolves its own direction: `start` is "the edge
 * the line begins from," which flips per line for Arabic and English alike. This is the
 * studio's own bidi principle applied to a control the research described in physical
 * terms; do not "fix" it back to left/center (CLAUDE.md, "real bidi").
 */
export const ALIGNMENTS = [
  { id: 'start', label: 'Start' },
  { id: 'center', label: 'Center' },
] as const
export type AlignId = (typeof ALIGNMENTS)[number]['id']

/**
 * Prompter type SIZE — a continuous pt stepper, not three named steps (ADR 0084).
 *
 * ADR 0083's own grounding pass judged the shipped `48 / 60 / 72pt` steps as "no 4th
 * step warranted." A later DISCOVERY pass over real prompter apps
 * (`research/shot-type-depiction-and-prompter-font-size.md`, Q2, 2026-08-23) found that
 * call too narrow: EVERY app checked ships a continuous control (a slider, or a ±
 * stepper — Teleprompter Pro, VideoMyJob), because the right size depends on the
 * reader's distance from the screen, which the studio cannot know. The three fixed
 * steps are replaced by a `− 48 pt +` stepper, the familiar numeric-readout-with-±-
 * buttons shape (Google Docs' / Word's own font-size control).
 *
 * The default (48pt) and the pt→px ratio (×4/3, i.e. 48pt → 64px, unchanged from the
 * three old steps) both carry over — only the SHAPE of the control changed. The range
 * (24–120pt) is a deliberately wide, sane band, not a third guessed number: no
 * published prompter app states hard min/max figures (the research's honest gap), so
 * the floor is low enough for a laptop screen held close and the ceiling high enough
 * for genuine distance reading (see ADR 0084 for the exact reasoning).
 */
export const SIZE_MIN_PT = 24
export const SIZE_MAX_PT = 120
export const SIZE_STEP_PT = 4
export const SIZE_DEFAULT_PT = 48

/** The pt→px ratio the three old named steps rendered at (48pt → 64px) — unchanged. */
const SIZE_PT_TO_PX = 4 / 3

/** Clamp a pt value to the stepper's floor and ceiling — the guard both ends need. */
export function clampSizePt(pt: number): number {
  return Math.min(SIZE_MAX_PT, Math.max(SIZE_MIN_PT, pt))
}

/**
 * Move one step (+1 bigger, −1 smaller) along the pt range, clamped at both ends —
 * the same shape `stepSpeed` above takes for the speed ladder, so a press at either
 * end is a no-op rather than an out-of-range value.
 */
export function stepSizePt(pt: number, direction: 1 | -1): number {
  return clampSizePt(pt + direction * SIZE_STEP_PT)
}

/** The rendered px for a pt size — the one ratio every size, named or stepped, used. */
export function sizePxOf(pt: number): number {
  return Math.round(pt * SIZE_PT_TO_PX)
}

/**
 * DIACRITICS (tashkīl) on the prompter — Show or Hide, and nothing in between.
 *
 * WHY THE CONTROL EXISTS. Vocalised Arabic is dense: the marks sit above and below the
 * letters and compete with them at reading distance, which is the whole reason a reader
 * at a prompter might want them gone. This is not a new idea — Word ships the same switch
 * as `ShowDiacritics`, Mishkal ships it as "Strip Tashkeel", and Tanzil publishes a
 * "Simple Clean" text "without any diacritics or symbols" precisely so the same words can
 * do a different job (`research/arabic-writing-software.md`). Hiding is DISPLAY ONLY: the
 * writer's stored text never changes (ADR 0008), the same contract `toNumerals` states.
 *
 * WHY THERE IS NO THIRD STEP. Two vendors ship a third answer — colour the diacritics
 * differently from the letters (Word's Colored diacritics with its own colour picker,
 * InDesign's Change Arabic Diacritic Color) — and it is the better answer on paper,
 * because it keeps the information and removes the competition. It cannot be done safely
 * in a browser: colouring a mark means wrapping it in its own element, and W3C's Arabic
 * layout gap analysis records that a `<span>` around part of an Arabic word breaks the
 * cursive join, still failing in WebKit (gap #222), with translucent fills showing dark
 * patches at every join in Gecko and Blink (gap #221). So the studio ships the two steps
 * it can render correctly and says why the third is missing (ADR 0163).
 *
 * The default is Show, because the marks are the writer's own characters and a read
 * surface does not decide to withhold them.
 */
export const DIACRITICS = [
  { id: 'show', label: 'Show' },
  { id: 'hide', label: 'Hide' },
] as const
export type DiacriticsId = (typeof DIACRITICS)[number]['id']

/**
 * READING AIDS: the pronunciation guide's vocalised words, drawn over the words they are for
 * (ADR 0257 VD-11), in the form of the Diacritics row beside it. The record is
 * `reference/patterns/reading-aids-over-a-word.md`.
 */
export type ReadingAidsId = DiacriticsId

/**
 * THE TYPE, ONCE FOR EACH LANGUAGE (AR5, ADR 0257 VD-10): Word's two rows, a font and a size for
 * each script, over the faces `packages/ui` ships. The first face of each is the one the prompter
 * always had (the interface's sans, whose Latin letters are IBM Plex Sans), so nothing changes
 * until the reader changes it. The record is
 * `reference/patterns/a-face-and-a-size-for-each-language.md`.
 */
export const PROMPTER_TYPE = [
  {
    id: 'ar',
    label: 'Arabic',
    faces: [
      { id: 'plex', label: 'IBM Plex Sans Arabic', family: 'var(--w-font-ui)' },
      { id: 'naskh', label: 'Noto Naskh Arabic', family: "'Noto Naskh Arabic', var(--w-font-ui)" },
    ],
  },
  {
    id: 'en',
    label: 'English',
    faces: [
      { id: 'plex', label: 'IBM Plex Sans', family: 'var(--w-font-ui)' },
      { id: 'newsreader', label: 'Newsreader', family: "'Newsreader', var(--w-font-ui)" },
    ],
  },
] as const satisfies readonly { id: PassageLanguage; label: string; faces: readonly PrompterFace[] }[]

export interface PrompterFace {
  id: string
  label: string
  /** The CSS it is asked for by. */
  family: string
}

/** The type the prompter reads in: each language's face, and its size in points. */
export type PrompterType = Record<PassageLanguage, { face: PrompterFace; size: number }>

/** What this reader chose, as the Preferences store keeps it; anything it cannot use is let go. */
export function prompterTypeOf(kept: StudioPreferences['prompterType'], size: number): PrompterType {
  const of = (language: PassageLanguage) => {
    const chosen = kept?.[language]
    const { faces } = PROMPTER_TYPE.find(({ id }) => id === language)!
    return {
      face: faces.find(({ id }) => id === chosen?.face) ?? faces[0],
      size: typeof chosen?.size === 'number' ? clampSizePt(chosen.size) : size,
    }
  }
  return { ar: of('ar'), en: of('en') }
}

/** A section's heading and a held beat stand smaller than the copy: they are not read aloud. */
export const HEADING_SCALE = 0.4
export const BEAT_SCALE = 0.55

/** What a line of this language wears. */
export function inType(type: PrompterType, language: PassageLanguage, scale = 1): { fontFamily: string; fontSize: string } {
  return { fontFamily: type[language].face.family, fontSize: `${sizePxOf(type[language].size) * scale}px` }
}

/**
 * The language of each thing the prompter shows, from its own letters (`languageOfText`, the
 * studio's one reading). A line with no letters goes with the line before it, as Read Aloud
 * gives a number to the words it follows.
 */
export function blockLanguages(blocks: readonly AutocueBlock[]) {
  const texts = blocks.flatMap(({ header, lines, cues }) => [header, ...lines.map(({ text }) => text), ...cues])
  const read = (text: string | null | undefined) =>
    text && arabicLetterCounts(text).letters > 0 ? (languageOfText(text, '') ?? 'en') : null
  let last: PassageLanguage = texts.map(read).find((language) => language !== null) ?? 'en'
  const next = (text: string | null | undefined) => (last = read(text) ?? last)
  return blocks.map(({ header, lines, cues }) => ({ header: next(header), lines: lines.map(({ text }) => next(text)), cues: cues.map(next) }))
}

/** The side a line starts from: its own first letter's, and for a line with no letter ("1986.") that of the words it goes with. */
export const startOf = (text: string, language: PassageLanguage) =>
  arabicLetterCounts(text).letters > 0 ? 'auto' : language === 'ar' ? 'rtl' : 'ltr'

/** From the first letter of the other script to its last, with what stands between them. */
const OTHER_SCRIPT: Record<PassageLanguage, RegExp> = {
  ar: /(\p{sc=Latn}(?:[^\p{scx=Arab}]*[\p{sc=Latn}\d])?\p{M}*)/u,
  en: /(\p{scx=Arab}(?:[^\p{sc=Latn}]*\p{scx=Arab})?\u200d?)/u,
}

/**
 * A line's text cut where its script changes, so that a word of the other language takes its own
 * face: every second part is the other language's. A run is never cut inside, so Arabic letters
 * stay joined.
 */
export function scriptParts(text: string, language: PassageLanguage): string[] {
  return text.split(OTHER_SCRIPT[language])
}

/** The view options (ADR 0083), as they stand when the prompter opens. */
export const VIEW_AS_IT_OPENS = {
  speedId: '1' as SpeedId,
  showCue: true,
  focusMode: false,
  countdownEnabled: true,
  mirrored: false,
  lineSpacingId: 'standard' as LineSpacingId,
  measureId: 'standard' as MeasureId,
  readingTheme: 'dark' as ReadingThemeId,
  align: 'start' as AlignId,
  diacritics: 'show' as DiacriticsId,
  readingAids: 'hide' as ReadingAidsId,
}
export type PrompterView = typeof VIEW_AS_IT_OPENS

/** The options that are one of a few, in the settings' own order, on the desk and a phone. */
export const VIEW_CHOICES = [
  { id: 'speedId', label: 'Speed', legend: 'Scroll speed', options: SPEEDS },
  { id: 'lineSpacingId', label: 'Line spacing', options: LINE_SPACINGS },
  { id: 'measureId', label: 'Column width', options: MEASURES },
  { id: 'readingTheme', label: 'Reading theme', options: READING_THEMES },
  { id: 'align', label: 'Text alignment', options: ALIGNMENTS },
  { id: 'diacritics', label: 'Diacritics', options: DIACRITICS },
  { id: 'readingAids', label: 'Reading aids', options: DIACRITICS },
] as const satisfies readonly { id: keyof PrompterView; label: string; legend?: string; options: readonly { id: string; label: string }[] }[]
export type ViewChoiceId = (typeof VIEW_CHOICES)[number]['id']

/** The multiplier factor for a speed id (1 if the id is unknown). */
export function speedFactor(id: SpeedId): number {
  return SPEEDS.find((step) => step.id === id)?.factor ?? 1
}

/**
 * Move one step up (+1, faster) or down (-1, slower) the named speed ladder, clamped at
 * the ends. The keyboard control walks this same list the gear shows, so a key press and
 * a click can never reach a speed the other cannot (ADR 0083, §6).
 */
export function stepSpeed(id: SpeedId, direction: 1 | -1): SpeedId {
  const index = SPEEDS.findIndex((step) => step.id === id)
  const from = index < 0 ? SPEEDS.findIndex((step) => step.factor === 1) : index
  const next = Math.min(SPEEDS.length - 1, Math.max(0, from + direction))
  return SPEEDS[next]?.id ?? '1'
}

/** The unitless line-height for a spacing id (1.5 if unknown — today's value). */
export function lineHeightOf(id: LineSpacingId): number {
  return LINE_SPACINGS.find((step) => step.id === id)?.value ?? 1.5
}

/** The column measure in `ch` for a width id (60 if unknown — today's value). */
export function measureChOf(id: MeasureId): number {
  return MEASURES.find((step) => step.id === id)?.ch ?? 60
}

/**
 * The wpm the current multiplier is equivalent to — the honest clock times the factor,
 * rounded. It is stated BESIDE the real measured wpm, never in place of it: this is
 * ADR 0004's "a labelled value, not an invented one" applied to a rate (ADR 0083, §1).
 */
export function equivalentWpm(tempo: number, factor: number): number {
  return Math.round(tempo * factor)
}

/**
 * How long THIS rehearsal takes at THIS speed, in seconds: the honest speaking-clock
 * total (words ÷ wpm × 60) divided by the multiplier. No new clock — the same pace the
 * readout prints, read through the same factor the scroll uses (ADR 0015, ADR 0083 §5).
 */
export function playSeconds(words: number, tempo: number, factor: number): number {
  if (tempo <= 0 || factor <= 0) return 0
  return ((words / tempo) * 60) / factor
}

/**
 * Elapsed and remaining, from the total and how far through the read the scroll has gone
 * (a 0..1 fraction). Both are derived from the one total, so they always sum to it.
 */
export function clockAt(totalSeconds: number, fraction: number): { elapsed: number; remaining: number } {
  const clamped = Math.min(1, Math.max(0, fraction))
  const elapsed = totalSeconds * clamped
  return { elapsed, remaining: Math.max(0, totalSeconds - elapsed) }
}

/** One spoken line's share of the scroll, in pixels, and of the read's time, from 0 to 1. */
export interface ReadStretch {
  from: number
  to: number
  start: number
  /** Pixels a whole read would cover at this line's speed. */
  rate: number
}

/**
 * WHEN EACH LINE IS READ, with two sizes in one script (ADR 0257 VD-10). The pace is in words, and
 * the larger language spends more pixels on each, so each language scrolls at its own even speed:
 * all its words take their share of the time, and all its lines share that. A script in one
 * language is one even speed from top to bottom, as it always was. What stands between two lines
 * (a gap, a heading) goes with the line before it.
 *
 * `top` is how far the scroll has gone when the line reaches the reading line.
 */
export function readStretches(
  lines: readonly { top: number; language: PassageLanguage; words: number }[],
  distance: number,
): ReadStretch[] {
  const pixels = { ar: 0, en: 0 }
  const words = { ar: 0, en: 0 }
  const cut = lines.map(({ language, top, words: said }, index) => {
    const from = index === 0 ? 0 : Math.min(top, distance)
    const to = Math.min(lines[index + 1]?.top ?? distance, distance)
    pixels[language] += to - from
    words[language] += said
    return { language, from, to }
  })
  let start = 0
  return cut.map(({ language, from, to }) => {
    const rate = (pixels[language] * (words.ar + words.en)) / (words[language] || 1)
    const stretch = { from, to, start, rate }
    if (rate > 0) start += (to - from) / rate
    return stretch
  })
}

/** How far through the read's time a scroll position is, 0 to 1, and the speed there. */
export function readAt(stretches: readonly ReadStretch[], position: number): { at: number; rate: number } {
  const { from, start, rate } = stretches.find(({ to }) => position < to) ?? stretches.at(-1) ?? { from: 0, start: 0, rate: 0 }
  return { at: rate > 0 ? Math.min(1, start + (position - from) / rate) : 0, rate }
}

/**
 * How far the DOM's scroll position may drift from the play loop's own float before it
 * counts as the READER scrolling rather than browser rounding. Safari rounds
 * `scrollTop` to whole pixels on write and read (at most ~1px of drift a frame); a
 * scrollbar drag moves many pixels at once.
 */
export const MANUAL_SCROLL_EPSILON_PX = 2

/**
 * ONE frame of Play (ADR 0132 addendum): the playhead is a FLOAT the loop owns and
 * assigns to the DOM — never read back from it. At reading pace the per-frame delta is
 * well under 1px, and Safari rounds `scrollTop` to whole pixels on write and read, so
 * a read-modify-write of `scrollTop` itself rounds back to its starting value every
 * frame and the scroll never moves. (Chrome keeps fractional offsets, which is exactly
 * why the stall never reproduced in the Chromium diagnosis probes.) Cuevora and
 * Eyevinn — the corpus's cited scroll engines,
 * research/video-player-and-preview-patterns.md §7 — drive position as their own
 * accumulated delta-time variable the same way. The one exception: when the DOM has
 * moved further than rounding can explain (a scrollbar drag — the one manual path the
 * lens's wheel-pause never sees), the reader's own position wins and the float adopts
 * it before stepping on.
 */
export function playheadStep(
  position: number,
  domScrollTop: number,
  dtMs: number,
  pxPerMs: number,
  distance: number,
): number {
  const from =
    Math.abs(domScrollTop - position) > MANUAL_SCROLL_EPSILON_PX ? domScrollTop : position
  return Math.min(distance, from + dtMs * pxPerMs)
}

/**
 * Which section (0-based) sits at the reading line, given each block's top edge in the
 * same coordinate space as `readingY`: the LAST block whose top has passed the line.
 * Clamps to the first block before any block's top has crossed it.
 */
export function sectionIndexAt(blockTops: readonly number[], readingY: number): number {
  let current = 0
  for (let index = 0; index < blockTops.length; index += 1) {
    const top = blockTops[index]
    if (top === undefined || top > readingY) break
    current = index
  }
  return current
}

/**
 * Which line is AT the reading line: the one whose box spans `readingY`, or — when the
 * eye is in the gap between two lines — the last line whose top has passed it. -1 when no
 * line has reached the reading line yet (the very top of the read), so nothing is lit.
 */
export function currentLineIndex(
  rects: readonly { top: number; bottom: number }[],
  readingY: number,
): number {
  let candidate = -1
  for (let index = 0; index < rects.length; index += 1) {
    const rect = rects[index]
    if (!rect) continue
    if (rect.top <= readingY && rect.bottom >= readingY) return index
    if (rect.top <= readingY) candidate = index
  }
  return candidate
}

/** The Teleprompter's timings rehearsed (ADR 0257 VD-8), or the read recorded with them (VD-9). */
export type RehearsalKind = 'rehearse' | 'record'

/**
 * Where a rehearsal takes the page (ADR 0257 VD-8): into it, back to the Teleprompter, or, its
 * times kept, to the Outline, where they show together.
 */
export type RehearsalMove = RehearsalKind | 'prompter' | 'outline'
