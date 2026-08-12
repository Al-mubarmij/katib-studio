import { describe, expect, it } from 'vitest'
import { createDocument, updateSection, type StudioDocument } from './document'
import { similarity } from './matcher'
import {
  firstWords,
  openingLikeness,
  openingWindow,
  OPENING_WINDOW_WORDS,
} from './tension'
import { type Format } from './types'

/**
 * The opening-likeness strip is a LABELLED PROXY (ADR 0015): it must be the same
 * Dice similarity the matcher already uses, over the same-sized window on both
 * sides, and it must never invent a number where there is nothing to compare.
 */

const FORMAT: Format = {
  id: 'format.test',
  family: 'test',
  label: 'Test',
  lengthUnit: 'read-min',
  tempoWpm: 240,
  editorSurface: 'prose',
  structureTemplate: [
    { role: 'hook', label: 'Hook' },
    { role: 'body', label: 'Body' },
    { role: 'end', label: 'End' },
  ],
  timelineLanes: ['sections'],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

const NOW = '2026-08-12T00:00:00.000Z'

function makeDoc(bodies: string[], title = 'The Piece'): StudioDocument {
  const base = createDocument(FORMAT, { now: NOW, title })
  return bodies.reduce((doc, body, i) => {
    const section = doc.sections[i]
    return section ? updateSection(doc, section.id, { body }) : doc
  }, base)
}

describe('firstWords', () => {
  it('keeps only the first N words and collapses the spacing', () => {
    expect(firstWords('  one   two \n three four ', 3)).toBe('one two three')
  })

  it('returns everything when the text is shorter than the cap', () => {
    expect(firstWords('one two', 10)).toBe('one two')
  })

  it('is empty for blank text', () => {
    expect(firstWords('   \n  ', 5)).toBe('')
  })
})

describe('openingWindow', () => {
  it('is the document title plus the first section, capped at the window', () => {
    const doc = makeDoc(['alpha beta gamma'])
    const opening = openingWindow(doc)
    expect(opening).toContain('The Piece')
    expect(opening).toContain('alpha beta gamma')
    // The heading of the first section rides along — it is part of the opening a
    // reader meets.
    expect(opening).toContain('Hook')
  })

  it('never keeps more than the window of words', () => {
    const long = Array.from({ length: 400 }, (_, i) => `w${i}`).join(' ')
    const words = openingWindow(makeDoc([long])).split(/\s+/).filter(Boolean)
    expect(words).toHaveLength(OPENING_WINDOW_WORDS)
  })

  it('does not reach past the first section', () => {
    const doc = makeDoc(['first words here', 'ONLYINSECONDSECTION'])
    expect(openingWindow(doc)).not.toContain('ONLYINSECONDSECTION')
  })
})

describe('openingLikeness', () => {
  it('reports one entry per section, in document order', () => {
    const doc = makeDoc(['a', 'b', 'c'])
    const strip = openingLikeness(doc)
    expect(strip.sections.map((s) => s.sectionId)).toEqual(doc.sections.map((s) => s.id))
  })

  it('is exactly the Dice similarity the matcher uses — no new maths', () => {
    const doc = makeDoc(['alpha beta gamma delta', 'alpha beta gamma epsilon'])
    const strip = openingLikeness(doc)
    const second = doc.sections[1]
    const entry = strip.sections[1]
    if (!second || !entry) throw new Error('fixture needs two sections')
    const expected = similarity(strip.opening, `${second.title}\n\n${second.body}`)
    expect(entry.score).toBeCloseTo(expected, 12)
  })

  it('scores the opening section itself highest', () => {
    const doc = makeDoc([
      'the harbour at dawn, the boats still tied',
      'a completely unrelated passage about tax returns and paperwork',
    ])
    const [first, second] = openingLikeness(doc).sections
    if (!first || !second) throw new Error('fixture needs two sections')
    expect(first.isOpening).toBe(true)
    expect(first.score).toBeGreaterThan(second.score)
  })

  it('scores a section that reuses the opening words higher than one that does not', () => {
    const doc = makeDoc([
      'the harbour at dawn, the boats still tied',
      'the harbour at dawn again, the boats still tied there',
      'quarterly depreciation schedules for warehouse equipment',
    ])
    const [, close, far] = openingLikeness(doc).sections
    if (!close || !far) throw new Error('fixture needs three sections')
    expect(close.score).toBeGreaterThan(far.score)
  })

  it('never invents a number when there is nothing to compare', () => {
    // A document with no words anywhere — no title, no headings, no prose. Two blank
    // windows would "match" perfectly under any text comparison, which would be a
    // lie; it scores 0 instead.
    const blank: StudioDocument = {
      id: 'd1',
      title: '',
      formatId: FORMAT.id,
      status: 'draft',
      sections: [
        { id: 's1', title: '', body: '' },
        { id: 's2', title: '', body: '   ' },
      ],
      createdAt: NOW,
      updatedAt: NOW,
    }
    const strip = openingLikeness(blank)
    expect(strip.openingWords).toBe(0)
    for (const entry of strip.sections) {
      expect(entry.score).toBe(0)
      expect(entry.words).toBe(0)
    }
  })

  it('scores an empty section 0 even when the opening has words', () => {
    const doc: StudioDocument = {
      id: 'd1',
      title: 'The Piece',
      formatId: FORMAT.id,
      status: 'draft',
      sections: [
        { id: 's1', title: '', body: 'a real opening with real words' },
        { id: 's2', title: '', body: '' },
      ],
      createdAt: NOW,
      updatedAt: NOW,
    }
    const [first, second] = openingLikeness(doc).sections
    expect(first?.score).toBeGreaterThan(0)
    expect(second?.score).toBe(0)
  })

  it('caps a very long section at the same window as the opening', () => {
    const long = Array.from({ length: 500 }, (_, i) => `w${i}`).join(' ')
    const entry = openingLikeness(makeDoc(['opening words', long])).sections[1]
    expect(entry?.words).toBe(OPENING_WINDOW_WORDS)
  })

  it('handles a document with no sections at all', () => {
    const empty: StudioDocument = {
      id: 'd1',
      title: 'Nothing yet',
      formatId: FORMAT.id,
      status: 'draft',
      sections: [],
      createdAt: NOW,
      updatedAt: NOW,
    }
    const strip = openingLikeness(empty)
    expect(strip.sections).toEqual([])
    expect(strip.windowWords).toBe(OPENING_WINDOW_WORDS)
  })
})
