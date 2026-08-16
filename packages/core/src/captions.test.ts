import { describe, expect, it } from 'vitest'
import { captionTranscript, derivedCaptions, longestCaptionLine, splitSentences } from './captions'
import { type StudioDocument } from './document'

const NOW = '2026-08-16T00:00:00.000Z'
const RULES = { charactersPerLine: 42, linesPerCaption: 2 }

function doc(body: string, more: { id: string; body: string }[] = []): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Script',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Hook', body },
      ...more.map((section) => ({ ...section, title: '' })),
    ],
    createdAt: NOW,
    updatedAt: NOW,
  }
}

describe('sentences', () => {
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
})

describe('the untimed caption draft', () => {
  it('keeps a short sentence on ONE line — Netflix breaks only past the limit', () => {
    const cues = derivedCaptions(doc('The reactor was already unstable.'), RULES)
    expect(cues).toEqual([
      { index: 1, sectionId: 's1', lines: ['The reactor was already unstable.'] },
    ])
  })

  it('gives each sentence its own caption', () => {
    const cues = derivedCaptions(doc('One thing. Then another.'), RULES)
    expect(cues.map((cue) => cue.lines.join(' '))).toEqual(['One thing.', 'Then another.'])
    expect(cues.map((cue) => cue.index)).toEqual([1, 2])
  })

  it('never breaks inside a word, and never exceeds the line limit when it can help it', () => {
    const body =
      'The test had been delayed for ten hours and the night shift arrived without any briefing at all.'
    for (const cue of derivedCaptions(doc(body), RULES)) {
      for (const line of cue.lines) {
        expect(line.length).toBeLessThanOrEqual(RULES.charactersPerLine)
        expect(line).not.toMatch(/^\s|\s$/)
      }
    }
    // Every word survives, in order, with nothing sliced in half.
    const rejoined = derivedCaptions(doc(body), RULES)
      .flatMap((cue) => cue.lines)
      .join(' ')
    expect(rejoined).toBe(body)
  })

  it('gives a single over-long word its own line rather than cutting it', () => {
    const word = 'A'.repeat(60)
    const cues = derivedCaptions(doc(word), RULES)
    expect(cues[0]?.lines).toEqual([word])
  })

  it('caps a caption at the declared number of lines', () => {
    const body = Array.from({ length: 40 }, () => 'word').join(' ')
    for (const cue of derivedCaptions(doc(`${body}.`), RULES)) {
      expect(cue.lines.length).toBeLessThanOrEqual(RULES.linesPerCaption)
    }
  })

  it('never strands a single word alone on the second line', () => {
    // 43 characters: wraps to two lines with one word left over.
    const cues = derivedCaptions(doc('aaaa bbbb cccc dddd eeee ffff gggg hhhh ii.'), RULES)
    for (const cue of cues) {
      if (cue.lines.length !== 2) continue
      expect(cue.lines[1]?.trim().split(/\s+/).length).toBeGreaterThan(1)
    }
  })

  it('reads only section BODIES — a section title is outline, not spoken words', () => {
    const cues = derivedCaptions(doc('Spoken words here.'), RULES)
    expect(cues.every((cue) => !cue.lines.join(' ').includes('Hook'))).toBe(true)
  })

  it('skips a section with no prose instead of making an empty caption', () => {
    const cues = derivedCaptions(doc('Only this.', [{ id: 's2', body: '   ' }]), RULES)
    expect(cues).toHaveLength(1)
    expect(cues[0]?.sectionId).toBe('s1')
  })

  it('says which section each caption came from, so a row can jump back', () => {
    const cues = derivedCaptions(doc('First.', [{ id: 's2', body: 'Second.' }]), RULES)
    expect(cues.map((cue) => cue.sectionId)).toEqual(['s1', 's2'])
  })

  it('counts an Arabic line in graphemes, and keeps its words whole', () => {
    const body = 'كان المفاعل غير مستقر بالفعل قبل أن يبدأ الاختبار في تلك الليلة الطويلة.'
    const cues = derivedCaptions(doc(body), RULES)
    expect(cues.flatMap((cue) => cue.lines).join(' ')).toBe(body)
    expect(longestCaptionLine(cues)).toBeLessThanOrEqual(RULES.charactersPerLine)
  })
})

describe('the transcript file', () => {
  it('separates captions with a blank line — YouTube’s own "new caption" marker', () => {
    const cues = derivedCaptions(doc('One thing. Then another.'), RULES)
    expect(captionTranscript(cues)).toBe('One thing.\n\nThen another.\n')
  })

  it('keeps a two-line caption as two lines inside one block', () => {
    const cues = [{ index: 1, sectionId: 's1', lines: ['line one', 'line two'] }]
    expect(captionTranscript(cues)).toBe('line one\nline two\n')
  })

  it('carries no timecodes anywhere in it', () => {
    const cues = derivedCaptions(doc('One thing. Then another.'), RULES)
    expect(captionTranscript(cues)).not.toMatch(/\d\d:\d\d/)
    expect(captionTranscript(cues)).not.toContain('-->')
    expect(captionTranscript(cues)).not.toContain('WEBVTT')
  })

  it('is empty when there is nothing to caption', () => {
    expect(captionTranscript([])).toBe('')
  })
})
