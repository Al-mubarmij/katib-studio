import { describe, expect, it } from 'vitest'

import {
  bindingCount,
  capCount,
  capCountingSentence,
  capCounts,
  capPostureSentence,
  capSentence,
  capUnitWord,
  formatTickerReadout,
  type LengthCap,
} from './index'

/**
 * The counted slot (ADR 0208) — one cap shape, one counter, and the sentences a
 * writer reads under a field.
 *
 * The counting tests came from `packaging.test.ts`, where the counter used to live,
 * and are extended: the emoji and Arabic-diacritic cases are the reason the studio
 * counts grapheme clusters at all, and the byte case is now a CAP rather than a
 * footnote.
 */

const CHARS: LengthCap = { max: 100, limitSource: 'A test limit.' }

describe('what a character is', () => {
  it('counts what a reader counts, not UTF-16 units', () => {
    // One flag emoji: four UTF-16 units, one character to a reader.
    expect(capCount('🇪🇬', CHARS).used).toBe(1)
    expect(capCount('🇪🇬', CHARS).utf16).toBe(4)
    // An Arabic letter plus its diacritic is one character to a reader.
    expect(capCount('بَ', CHARS).used).toBe(1)
    expect(capCount('بَ', CHARS).utf16).toBe(2)
    // A family emoji is one grapheme cluster joined by zero-width joiners, and the
    // writer sees one picture.
    expect(capCount('👨‍👩‍👧', CHARS).used).toBe(1)
  })

  it('carries all three counts every time, whichever one the cap is in', () => {
    const count = capCount('مرحبا', CHARS)
    expect(count.used).toBe(5)
    expect(count.graphemes).toBe(5)
    expect(count.bytes).toBe(10)
    expect(count.countedIn).toBe('graphemes')
  })

  it('counts in the destination’s own unit when it says so', () => {
    const bytes: LengthCap = { max: 100, countedIn: 'bytes', limitSource: 'A byte limit.' }
    // Five Arabic letters: five characters, ten UTF-8 bytes. Against a byte cap the
    // number the writer is up against is ten.
    expect(capCount('مرحبا', bytes).used).toBe(10)
    expect(capCount('مرحبا', bytes).graphemes).toBe(5)
  })
})

describe('what is left, and what is over', () => {
  it('reports what is left, and says plainly when it is over', () => {
    const count = capCount('a'.repeat(105), CHARS)
    expect(count.remaining).toBe(-5)
    expect(count.over).toBe(true)
    expect(count.overBy).toBe(5)
    expect(capSentence(count)).toBe('5 characters too many of 100.')
  })

  it('says how many are left in the unit the cap is in', () => {
    expect(capSentence(capCount('a'.repeat(94), CHARS))).toBe('6 characters left of 100.')
    expect(capSentence(capCount('', { max: 45, unit: 'sec', limitSource: 'x' }), 'sec')).toBe(
      '45 seconds left of 45.',
    )
  })

  it('says one character, not 1 characters', () => {
    expect(capUnitWord('chars', 1)).toBe('character')
    expect(capSentence(capCount('a'.repeat(99), CHARS))).toBe('1 character left of 100.')
  })
})

describe('a field its destination caps twice', () => {
  // YouTube's description: 5,000 characters on the Help page, 5,000 BYTES in the Data
  // API (ADR 0024's own research note). The two agree in English and diverge in
  // Arabic, which is the whole reason `alsoCapped` exists.
  const description: LengthCap = {
    max: 5000,
    limitSource: 'Help: 5,000 characters.',
    alsoCapped: [{ max: 5000, countedIn: 'bytes', limitSource: 'API: 5,000 bytes.' }],
  }

  it('counts the text once and reads it against every cap', () => {
    const counts = capCounts('مرحبا', description)
    expect(counts).toHaveLength(2)
    expect(counts[0]!.used).toBe(5)
    expect(counts[1]!.used).toBe(10)
  })

  it('binds on the character cap for English, where the two agree', () => {
    const counts = capCounts('a'.repeat(4990), description)
    // One byte per ASCII character, so both caps have the same 10 left; the tie goes
    // to the destination's own writer-facing page, which is the first declared.
    expect(bindingCount(counts).countedIn).toBe('graphemes')
    expect(bindingCount(counts).remaining).toBe(10)
  })

  it('binds on the BYTE cap for Arabic, and this is the bug it fixes', () => {
    // 2,600 Arabic letters: comfortably inside 5,000 characters, already past 5,000
    // bytes. Counting characters alone would tell this writer they had 2,400 left of
    // a field their upload would refuse.
    const counts = capCounts('م'.repeat(2600), description)
    const binding = bindingCount(counts)
    expect(counts[0]!.over).toBe(false)
    expect(counts[0]!.remaining).toBe(2400)
    expect(binding.countedIn).toBe('bytes')
    expect(binding.over).toBe(true)
    expect(binding.overBy).toBe(200)
  })
})

describe('the sentences that ride with a cap', () => {
  it('says nothing about posture where the destination does not state one', () => {
    expect(capPostureSentence(CHARS, 'YouTube')).toBeNull()
  })

  it('states a declared posture in the destination’s name', () => {
    const refuses: LengthCap = { max: 280, posture: 'refuses', limitSource: 'x', postureSource: 'y' }
    expect(capPostureSentence(refuses, 'X')).toBe('X will not accept more than 280 characters.')
  })

  it('names how it counted, because a measure carries its label (ADR 0004)', () => {
    expect(capCountingSentence(CHARS)).toContain('a letter carrying a diacritic is one character')
    expect(capCountingSentence({ max: 5000, countedIn: 'bytes', limitSource: 'x' })).toContain('UTF-8 bytes')
    // A cap that is not in characters has no counting question to answer.
    expect(capCountingSentence({ max: 45, unit: 'sec', limitSource: 'x' })).toBeNull()
  })
})

describe('the ticker reads the chars unit', () => {
  it('states the character count for a Format measured in characters', () => {
    expect(formatTickerReadout(12, 0.05, 'chars', undefined, 74)).toBe('12 words · 74 characters')
    // "1 word", not "1 words": the word count pluralises the way this line's own
    // "1 character" already did (ADR 0207 fixed the readout when a Format with one-word
    // sections made small counts ordinary).
    expect(formatTickerReadout(1, 0.01, 'chars', undefined, 1)).toBe('1 word · 1 character')
  })

  it('falls back rather than guessing when the caller cannot say', () => {
    // The same posture `posts` takes: a readout that cannot be produced honestly
    // reverts to words and minutes instead of inventing a number.
    expect(formatTickerReadout(1840, 12, 'chars')).toBe(formatTickerReadout(1840, 12, 'words'))
  })
})
