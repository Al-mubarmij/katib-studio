import { countWords, splitSentences, type Section } from '@katib/core'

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

/*
 * The sentence split is core's shared one (`sentences.ts`). It used to be a private copy
 * here that broke on every `.`, which meant a section mentioning a website was reported
 * as having one more sentence than it has, with an invented short one among them
 * (walkthrough, 2026-08-16). A strip whose whole purpose is to show the writer their
 * real rhythm cannot be counting sentences the writer did not write (ADR 0004).
 */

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

const plural = (n: number, one: string): string => `${n} ${n === 1 ? one : `${one}s`}`

/**
 * What a strip says to a screen reader: its count and its range. The desk's Rhythm tab and a
 * phone's (`pages/phone/reviewSheet.tsx`) say it in one set of words.
 */
export function rhythmStripLabel(rhythm: RhythmStats): string {
  return `${plural(rhythm.count, 'sentence')}; shortest ${rhythm.shortest}, longest ${rhythm.longest} words`
}

/** The strip's line of plain counts under its title: "4 sentences · avg 9.5 · 3–17 words". */
export function rhythmStats(rhythm: RhythmStats): string {
  return `${plural(rhythm.count, 'sentence')} · avg ${rhythm.average} · ${rhythm.shortest}–${rhythm.longest} words`
}
