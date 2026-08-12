import { countWords, type Section } from '@katib/core'

/**
 * Sentence-rhythm analysis — the pure data behind the Rhythm strip (roadmap Phase 2
 * "sentence rhythm strip"). It measures how much sentence LENGTH varies across a
 * passage so the writer can SEE a flat, monotonous rhythm and vary it by choice.
 *
 * It is an honestly-labelled proxy, NEVER a score or verdict (ADR 0004): the numbers
 * are plain counts, and the sentence split is deliberately simple. There is no
 * "good"/"bad" here — the writer reads the shape and decides.
 */

/** The rhythm of one passage: each sentence's word count, plus plain summary stats. */
export interface RhythmStats {
  /** Word count of each sentence, in document order. Empty when there are none. */
  sentences: number[]
  /** How many sentences were found. */
  count: number
  /** Mean words per sentence, rounded to one decimal. 0 when there are none. */
  average: number
  /** Fewest words in any one sentence. 0 when there are none. */
  shortest: number
  /** Most words in any one sentence. 0 when there are none. */
  longest: number
}

/** One section paired with its rhythm — what the Rhythm tab renders, per section. */
export interface SectionRhythm {
  id: string
  title: string
  rhythm: RhythmStats
}

/**
 * Split a passage into sentences on end punctuation — the Latin `.`, `!`, `?` and the
 * Arabic question mark `؟`. Deliberately simple and robust: runs of terminators (`?!`,
 * `...`) collapse to one break, surrounding whitespace is trimmed, and empty pieces are
 * dropped. A trailing fragment with no terminator still counts as a sentence.
 */
function splitSentences(text: string): string[] {
  return text
    .split(/[.!?؟]+/)
    .map((piece) => piece.trim())
    .filter((piece) => piece.length > 0)
}

/** Round to one decimal place — keeps the average a clean, plain number. */
function round1(n: number): number {
  return Math.round(n * 10) / 10
}

/**
 * Measure one passage's rhythm: its per-sentence word counts and the summary stats.
 * Pure — same text always yields the same result.
 */
export function analyzeRhythm(text: string): RhythmStats {
  const sentences = splitSentences(text).map((sentence) => countWords(sentence))
  const count = sentences.length
  if (count === 0) {
    return { sentences: [], count: 0, average: 0, shortest: 0, longest: 0 }
  }
  const total = sentences.reduce((sum, words) => sum + words, 0)
  return {
    sentences,
    count,
    average: round1(total / count),
    shortest: Math.min(...sentences),
    longest: Math.max(...sentences),
  }
}

/**
 * Measure each section's rhythm in order, carrying the section's id and title through
 * so the tab can label each strip. Pure.
 */
export function analyzeSectionsRhythm(sections: readonly Section[]): SectionRhythm[] {
  return sections.map((section) => ({
    id: section.id,
    title: section.title,
    rhythm: analyzeRhythm(section.body),
  }))
}
