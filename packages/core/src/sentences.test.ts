import { describe, expect, it } from 'vitest'
import { openingLine } from './openingLine'
import { splitSentences } from './sentences'

/**
 * These cases came with the splitter from `captions.ts`, where it was the only correct
 * one of the three the studio had grown. The sponsor-read case is the one the 2026-08-16
 * walkthrough actually hit, in the two implementations that no longer exist.
 */
describe('splitting prose into sentences', () => {
  it('splits on sentence-ending punctuation followed by a space', () => {
    expect(splitSentences('One thing. Then another! And a third?')).toEqual([
      'One thing.',
      'Then another!',
      'And a third?',
    ])
  })

  it('does not split a decimal number or a domain', () => {
    expect(splitSentences('It ran 3.5 seconds. See youtube.com/watch now.')).toEqual([
      'It ran 3.5 seconds.',
      'See youtube.com/watch now.',
    ])
  })

  it('keeps a run of punctuation with the sentence it ends', () => {
    expect(splitSentences('Really?! Yes.')).toEqual(['Really?!', 'Yes.'])
  })

  it('treats a line the writer broke as a boundary of its own', () => {
    expect(splitSentences('First line\nSecond line')).toEqual(['First line', 'Second line'])
  })

  it('splits Arabic prose on the Arabic question mark and full stop', () => {
    expect(splitSentences('ماذا حدث؟ لا أحد يعرف۔ ثم انفجر.')).toEqual([
      'ماذا حدث؟',
      'لا أحد يعرف۔',
      'ثم انفجر.',
    ])
  })

  it('keeps a real sponsor read in one piece, URL and all', () => {
    const sponsorRead =
      'This video is brought to you by CurioMaps. It has the full route of the Via Appia. ' +
      'The first month is free at curiomaps.com/roads, link in the description.'
    expect(splitSentences(sponsorRead)).toEqual([
      'This video is brought to you by CurioMaps.',
      'It has the full route of the Via Appia.',
      'The first month is free at curiomaps.com/roads, link in the description.',
    ])
  })

  it('keeps an abbreviation whose stops are not followed by a space in one piece', () => {
    expect(splitSentences('An e.g., a U.S.-made part, and no.4 on the list.')).toEqual([
      'An e.g., a U.S.-made part, and no.4 on the list.',
    ])
  })

  it('still breaks after an abbreviation that IS followed by a space — the known limit', () => {
    // Recorded rather than hidden: "Dr. Ali" is a sentence break to this rule, and the
    // only fix is a per-language abbreviation list, which is the line the caption
    // chunker already refuses to cross for its part-of-speech rules.
    expect(splitSentences('Ask Dr. Ali about it.')).toEqual(['Ask Dr.', 'Ali about it.'])
  })

  it('returns nothing for text with no words in it', () => {
    expect(splitSentences('')).toEqual([])
    expect(splitSentences('   ')).toEqual([])
    expect(splitSentences('\n\n')).toEqual([])
  })

  it('counts a trailing fragment with no terminator as a sentence', () => {
    expect(splitSentences('Unfinished writing is normal writing')).toEqual([
      'Unfinished writing is normal writing',
    ])
  })
})

describe('a section’s opening line', () => {
  it('is the first sentence, whitespace collapsed', () => {
    expect(openingLine('  Every morning,\n most of the planet says a word. Then another.')).toBe('Every morning, most of the planet says a word.')
  })
  it('stops at an Arabic question mark too', () => {
    expect(openingLine('من أين جاءت الكلمة؟ من اليمن.')).toBe('من أين جاءت الكلمة؟')
  })
  it('cuts a long sentence at its fourteenth word', () => {
    const long = Array.from({ length: 20 }, (_, i) => `w${i + 1}`).join(' ')
    expect(openingLine(long)).toBe(`${Array.from({ length: 14 }, (_, i) => `w${i + 1}`).join(' ')}…`)
  })
  it('is empty for an empty section', () => {
    expect(openingLine(' \n ')).toBe('')
  })
})
