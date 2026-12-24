import { describe, expect, it } from 'vitest'
import { createDocument, type StudioDocument } from './document'
import { toAutocue } from './textExports'
import {
  pointAfterEdit,
  rangeAfterEdit,
  spokenStretches,
  spokenWordAt,
  stretchFrom,
  writtenRangeOf,
  type SpokenStretch,
} from './spokenText'
import type { Format } from './types'

function docOf(...sections: { title?: string; body: string }[]): StudioDocument {
  const base = createDocument({ id: 'format.test', structureTemplate: [] } as unknown as Format)
  return {
    ...base,
    sections: sections.map((section, index) => ({ id: `s${index}`, title: section.title ?? '', body: section.body })),
  } as StudioDocument
}

const said = (stretches: readonly SpokenStretch[]) => stretches.map((stretch) => [stretch.language, stretch.text])

describe('spokenStretches', () => {
  it('says the prompter’s own lines, one sentence at a time, and no title', () => {
    const doc = docOf({ title: 'Hook', body: 'The market opens.  Bread is\nwarm.' }, { title: 'End', body: '' })
    expect(said(spokenStretches(doc))).toEqual([
      ['en', 'The market opens.'],
      ['en', 'Bread is warm.'],
    ])
    for (const [, text] of said(spokenStretches(doc))) expect(toAutocue(doc)).toContain(text)
  })

  it('says a title only where it is asked to, before the body', () => {
    const doc = docOf({ title: 'The market', body: 'It opens.' })
    expect(spokenStretches(doc, { titles: true }).map((stretch) => [stretch.field, stretch.text])).toEqual([
      ['title', 'The market'],
      ['body', 'It opens.'],
    ])
  })

  it('never runs two paragraphs together, though the prompter joins them', () => {
    expect(said(spokenStretches(docOf({ body: 'First line\n\nSecond line' })))).toEqual([
      ['en', 'First line'],
      ['en', 'Second line'],
    ])
  })

  it('maps every character back to the writer’s own text, across what the prompter collapsed', () => {
    const body = '  One   two.\n\nثلاثة  أربعة.'
    for (const stretch of spokenStretches(docOf({ body }))) {
      for (const [at, character] of [...stretch.text].entries()) {
        if (character !== ' ') expect(body[stretch.offsets[at] ?? -1]).toBe(character)
      }
    }
  })

  it('gives Arabic inside an English line its own voice, and leaves a name in an Arabic line', () => {
    const doc = docOf({ body: 'The word مرحبا means hello. شاهدنا الفيلم على YouTube أمس.' })
    expect(said(spokenStretches(doc))).toEqual([
      ['en', 'The word'],
      ['ar', 'مرحبا'],
      ['en', 'means hello.'],
      ['ar', 'شاهدنا الفيلم على YouTube أمس.'],
    ])
  })

  it('gives a phrase in English inside an Arabic line the English voice', () => {
    expect(said(spokenStretches(docOf({ body: 'سمّينا الفيلم The Bread Before Sunrise وعرضناه في المدينة القديمة.' })))).toEqual([
      ['ar', 'سمّينا الفيلم'],
      ['en', 'The Bread Before Sunrise'],
      ['ar', 'وعرضناه في المدينة القديمة.'],
    ])
  })

  it('keeps digits with the words they follow', () => {
    expect(said(spokenStretches(docOf({ body: 'في عام ٢٠٢٦ وصلنا 12 مرة.' })))).toEqual([['ar', 'في عام ٢٠٢٦ وصلنا 12 مرة.']])
  })

  it('cuts a sentence too long for one go at a comma, losing no word', () => {
    const body = `${Array.from({ length: 60 }, (_, at) => (at % 9 === 8 ? `word${at},` : `word${at}`)).join(' ')}.`
    const stretches = spokenStretches(docOf({ body }))
    expect(stretches.length).toBeGreaterThan(1)
    expect(stretches.map((stretch) => stretch.text).join(' ')).toBe(body)
    expect(stretches[0]!.text.endsWith(',')).toBe(true)
    expect(new Set(stretches.map((stretch) => stretch.sentenceStart))).toEqual(new Set([0]))
  })

  it('says nothing for a row of dashes or an empty piece', () => {
    expect(spokenStretches(docOf({ body: '— — —' }, { body: '  ' }))).toEqual([])
  })

  it('takes a spoken form for a word and still points at the written one', () => {
    const doc = docOf({ body: 'سافر خالد أمس.' })
    const [stretch] = spokenStretches(doc, { speakAs: () => [{ start: 5, end: 9, text: 'خَالِد', from: [0, 0, 1, 2, 2, 3] }] })
    expect(stretch!.text).toBe('سافر خَالِد أمس.')
    const at = stretch!.text.indexOf('خَالِد')
    expect(spokenWordAt(stretch!, at, 6)).toEqual({ start: 5, end: 9 })
    expect(spokenWordAt(stretch!, stretch!.text.indexOf('أمس'), 3)).toEqual({ start: 10, end: 13 })
  })
})

describe('spokenWordAt', () => {
  const [stretch] = spokenStretches(docOf({ body: 'هذا نَصٌّ قصير عن YouTube.' }))
  const body = 'هذا نَصٌّ قصير عن YouTube.'
  const word = (charIndex: number, charLength?: number) => {
    const range = spokenWordAt(stretch!, charIndex, charLength)
    return range && body.slice(range.start, range.end)
  }
  it('takes a plain report as it is', () => expect(word(0, 3)).toBe('هذا'))
  it('reads a word reported by its last letter', () => expect(word(8, 1)).toBe('نَصٌّ'))
  it('reads a word reported a character early', () => expect(word(9, 4)).toBe('قصير'))
  it('works without a length', () => expect(word(18)).toBe('YouTube'))
  it('names nothing for a space or a stop', () => {
    expect(word(9, 1)).toBeNull()
    expect(word(body.length - 1, 1)).toBeNull()
  })
})

describe('stretchFrom', () => {
  const [stretch] = spokenStretches(docOf({ body: 'The market opens early.' }))
  it('starts at the word the point is in', () => expect(stretchFrom(stretch!, 6)?.text).toBe('market opens early.'))
  it('starts at the next word from a gap', () => expect(stretchFrom(stretch!, 11)?.text).toBe('opens early.'))
  it('keeps where it stands', () => expect(writtenRangeOf(stretchFrom(stretch!, 6)!)).toEqual({ start: 4, end: 23 }))
  it('is nothing past the last word', () => expect(stretchFrom(stretch!, 23)).toBeNull())
})

describe('following an edit', () => {
  const before = 'One two. Three four. Five.'
  const middle = { start: 9, end: 20 }
  it('moves a range when the edit was before it', () => {
    expect(rangeAfterEdit(before, 'One and two. Three four. Five.', middle)).toBe(4)
  })
  it('leaves it when the edit was after it', () => {
    expect(rangeAfterEdit(before, 'One two. Three four. Five and six.', middle)).toBe(0)
  })
  it('says so when the edit was inside it', () => {
    expect(rangeAfterEdit(before, 'One two. Three more. Five.', middle)).toBeNull()
  })
  it('says so when letters were added against its edge', () => {
    expect(rangeAfterEdit(before, 'One two. Three four.s Five.', middle)).toBeNull()
    expect(rangeAfterEdit(before, 'One two. xThree four. Five.', middle)).toBeNull()
  })
  it('keeps a point with its words', () => {
    expect(pointAfterEdit(before, 'One and two. Three four. Five.', 9)).toBe(13)
    expect(pointAfterEdit(before, 'One two. Five.', 15)).toBe(9)
  })
})
