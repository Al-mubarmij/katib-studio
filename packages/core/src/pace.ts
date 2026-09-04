/**
 * Katib core — THE WRITER'S OWN PACE, as a value core can be handed (N6, ADR 0034).
 *
 * Two paces have always existed and both were the FORMAT's: the reading clock (240 wpm,
 * `runtime.ts`'s own default) and the speaking clock (150 wpm on the video Formats,
 * ADR 0015's Two Clocks). A writer could override the speaking one — but only by
 * attaching a `wpm` to a runtime TARGET, which needs a minutes goal first, so a writer
 * who simply speaks slower than 150 and wants nothing else had nowhere at all to put
 * that (`reference/video-script-workflow-research-2026-08-17.md` R6, in those words).
 *
 * This is that home, expressed as the smallest thing that could be: two optional
 * numbers. Absent means "use the Format's own labelled clock", which is why absence is
 * the default and why a stored copy of 150 would be wrong — it would quietly stop
 * following the Format the day the Format changed.
 *
 * WHERE THE NUMBERS COME FROM, AND WHY NEITHER IS A NEW DEFAULT. Nothing here proposes
 * a figure. The English speaking default stays 150, which R6 confirmed already sits
 * inside the published 140–160 band, and no Arabic default is introduced at all: the
 * two peer-reviewed reading-aloud figures are 103.8 wpm (Syrian) and 141.4 (Jordanian),
 * which is too wide for any single number to be defensible as a silent default. So the
 * studio states the band, labels it an estimate, cites it, and lets the writer type
 * their own — which is exactly the shape ADR 0004 requires of an honest proxy.
 *
 * TWO CORRECTIONS, 2026-09-03 (ADR 0163), from reading the Jordanian paper itself rather
 * than the Syrian paper's citation of it. Its own table says 141.36 ± 16.76, not 141.8 —
 * and 141.8 turns out to be the Nepali male reading figure from a comparison table on the
 * same page, which is how it crept in. Separately, the band this file offered was "about
 * 110–130", a range that contains NEITHER measurement: an invented middle is exactly the
 * unearned precision ADR 0004 forbids, so the band now spans the two figures that were
 * actually measured.
 *
 * PURE: no storage, no clock, no ids. The app layer owns where a preference is kept;
 * core only knows how to be handed one.
 */

/**
 * The writer's own paces, studio-wide. Both optional — an absent number means the
 * Format's own labelled clock, never a hardcoded stand-in.
 *
 * It is deliberately NOT the same record as `RuntimeTarget.wpm` (`targets.ts`), which
 * is one document's pace for one goal. This follows the WRITER; that follows the
 * script. Where both exist the document's own is nearer the work and wins.
 */
export interface PaceDefaults {
  /** Silent reading, in words a minute. */
  readingWpm?: number
  /** Speaking aloud, in words a minute. */
  speakingWpm?: number
}

/**
 * The narrowest sane pace, shared with `targets.ts` on purpose: a pace typed into
 * Preferences and a pace typed into a target are the same kind of number, so one range
 * governs both and the two surfaces cannot disagree about what is acceptable.
 */
export const MIN_PACE_WPM = 60
export const MAX_PACE_WPM = 400

/** Is this a pace the studio will store? Whole numbers only, inside the sane range. */
export function isUsablePace(value: number): boolean {
  return Number.isFinite(value) && value >= MIN_PACE_WPM && value <= MAX_PACE_WPM
}

/**
 * One pace, cleaned for storage: a whole number inside the range, or `undefined` for
 * "no pace of my own". Returned rather than thrown, because the writer is typing into
 * a field and a half-typed number is not an error.
 */
export function normalisePace(value: number | null | undefined): number | undefined {
  if (value === null || value === undefined) return undefined
  if (!isUsablePace(value)) return undefined
  return Math.round(value)
}

/** Both paces cleaned at once. An empty record is returned as an empty record. */
export function normalisePaceDefaults(pace: PaceDefaults | undefined): PaceDefaults {
  if (!pace) return {}
  const readingWpm = normalisePace(pace.readingWpm)
  const speakingWpm = normalisePace(pace.speakingWpm)
  const out: PaceDefaults = {}
  if (readingWpm !== undefined) out.readingWpm = readingWpm
  if (speakingWpm !== undefined) out.speakingWpm = speakingWpm
  return out
}

/* ---- the published figures, so nothing anywhere invents one --------------------- */

/**
 * What the studio may SAY about a pace, kept here beside the type it describes so a
 * surface cannot restate a figure in its own words and drift from the source.
 *
 * These are strings, not numbers used in arithmetic: the arithmetic uses the Format's
 * clock or the writer's own. Each one names where it came from, because a labelled
 * value has to carry its label (ADR 0004).
 */
export const ENGLISH_SPEAKING_RANGE = '140–160 words a minute'
export const ENGLISH_SPEAKING_SOURCE =
  'The 150 the video Formats already count at sits inside the published English range: about 150 wpm for ordinary American English conversation (National Center for Voice and Speech, via VirtualSpeech), and 140–160 for a comfortable presentation. Broadcast delivery runs faster, 160–180.'

/**
 * The Arabic band, and the reason it is a band rather than a number. Stated as an
 * ESTIMATE every time it is shown; the studio ships no Arabic speaking default.
 */
export const ARABIC_SPEAKING_BAND = 'between about 104 and 141 words a minute'
export const ARABIC_SPEAKING_SOURCE =
  'Two measurements, not one estimate, and the studio stores no Arabic default. Marie, AlSwaiti, Ghanem, Suliman & Natour, “Speech Rate in Adult Syrian Arabic Speakers: Preliminary Data”, Journal of Language Teaching and Research 17(1) 12–21 (2026), measured 65 Syrian Arabic speakers reading aloud at a mean 103.8 wpm including pauses. Damhoureyeh, Darawsheh, Qa’dan & Natour, “Preliminary Speech Rate Normative Data in Adult Jordanian Speakers”, Journal of Language Teaching and Research 11(2) 204–211 (2020), measured 51 Jordanian speakers reading aloud at 141.36 wpm including pauses — and at 161.83 excluding them, which is the figure that matches a prompter scrolling without stopping. Two studies in one journal disagree by a third on the same measure, so the band is offered and you type your own.'

/**
 * The distinction the two Arabic papers make and the studio had not carried: SPEAKING
 * RATE counts the silences and disfluencies, ARTICULATION RATE excludes them. Both papers
 * report both, and for Jordanian reading aloud they differ by about 20 wpm — 141.4 against
 * 161.8, a 14% gap. Which one is right depends on what is being measured: a total runtime,
 * and every front-time the studio derives from it, is a SPEAKING rate; a teleprompter that
 * scrolls without pausing is an ARTICULATION rate. Recorded as a string beside the band
 * rather than as a second number, because the studio ships no Arabic default of either
 * kind and this is a caution, not an arithmetic input (ADR 0163).
 */
export const ARABIC_SPEAKING_RATE_KINDS =
  'Two rates, and they are not the same: a speaking rate counts your pauses, an articulation rate does not. For Jordanian Arabic read aloud they measured 141.4 and 161.8 words a minute respectively — so a runtime and a prompter scroll are not asking the same question.'

/** The reading clock's own figure, for the sentence beside the field. */
export const READING_PACE_SOURCE =
  'Silent reading, which is faster than speaking — the studio counts it at 240 words a minute unless you set your own. It is a deterministic proxy over your words, never a measurement of a real read (ADR 0004).'
