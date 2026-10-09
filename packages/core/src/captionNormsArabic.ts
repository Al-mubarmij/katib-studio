/**
 * Katib core — ARABIC CAPTION NORMS, as data (ADR 0255, roadmap row AR1).
 *
 * Every value here is Netflix's Arabic Timed Text Style Guide, the one published,
 * first-party timed-text specification for Arabic the research found
 * (partnerhelp.netflixstudios.com/hc/en-us/articles/215517947; read 2026-09-03 and again
 * 2026-10-09, when its change log's newest entry was 2025-12-19;
 * `research/arabic-read-aloud-and-handoff.md`). Each carries the section it comes from
 * and the guide's own words.
 *
 * WHAT IS HERE is what the guide states as a number or a plain preference: the line
 * length, the lines a caption may use, the four reading speeds, and which of two lines
 * is the longer.
 *
 * WHAT IS NOT HERE, on purpose:
 *  · the eight pairs §13 says a line break may not separate (verb and subject, a
 *    preposition and its noun, iḍāfa, and five more). The guide names them as grammar
 *    and lists no words. Telling a verb from a noun is a word's question, not the
 *    script's, and ADR 0163 §1 does not guess at those. The caption draft's caution, the
 *    BBC's "implementers should avoid automatic line breaking", still stands over it.
 *  · a duration. The guide states none, and the studio writes no timings (ADR 0004).
 *  · how a character is counted. The guide does not say whether a diacritic counts. The
 *    studio counts what a reader sees, grapheme clusters, as `captions.ts` already says.
 *
 * The reading speeds are stated, never used: nothing in the studio turns one into a
 * timecode. The splitter is handed the rest by the packs (`captionRules.ts` there), so
 * `captions.ts` reads rules and holds no number of its own.
 */

const GUIDE = 'Netflix, Arabic Timed Text Style Guide'

/** A number a published specification states, with where it states it. */
export interface SourcedCaptionNumber {
  readonly value: number
  readonly source: string
}

export const ARABIC_CAPTION_NORMS = {
  /** Characters a line. */
  charactersPerLine: {
    value: 42,
    source: `${GUIDE} §4 Character Limitation: “42 characters per line”.`,
  },
  /** Lines one caption may use. */
  linesPerCaption: {
    value: 2,
    source: `${GUIDE} §13 Line Treatment and Line Breaks: “Maximum two lines.”`,
  },
  /** Reading speed, characters a second, by programme. Stated, never used for a timing. */
  charactersPerSecond: {
    adult: { value: 20, source: `${GUIDE} §15 Reading Speed Limits: “Adult programs: Up to 20 characters per second”.` },
    children: {
      value: 17,
      source: `${GUIDE} §15 Reading Speed Limits: “Children's programs: Up to 17 characters per second”.`,
    },
    sdhAdult: { value: 23, source: `${GUIDE} §24 SDH Guidelines: “Adult programs: Up to 23 characters per second”.` },
    sdhChildren: {
      value: 20,
      source: `${GUIDE} §24 SDH Guidelines: “Children's programs: Up to 20 characters per second”.`,
    },
  },
  /** Which of a caption's two lines is the longer. */
  lineTreatment: {
    value: 'bottom-heavy',
    source: `${GUIDE} §13 Line Treatment and Line Breaks: “Bottom-heavy pyramid subtitles are recommended.”`,
  },
} as const satisfies {
  charactersPerLine: SourcedCaptionNumber
  linesPerCaption: SourcedCaptionNumber
  charactersPerSecond: Record<'adult' | 'children' | 'sdhAdult' | 'sdhChildren', SourcedCaptionNumber>
  lineTreatment: { value: 'bottom-heavy'; source: string }
}
