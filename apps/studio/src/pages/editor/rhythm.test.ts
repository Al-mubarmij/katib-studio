import { describe, expect, it } from 'vitest'
import { type Section } from '@katib/core'
import { analyzeRhythm, analyzeSectionsRhythm } from './rhythm'

describe('analyzeRhythm', () => {
  it('splits English on . ! ? and returns each sentence word count + stats', () => {
    const r = analyzeRhythm('One two three. Four five! Six?')
    expect(r.sentences).toEqual([3, 2, 1])
    expect(r.count).toBe(3)
    expect(r.average).toBe(2) // 6 words / 3 sentences
    expect(r.shortest).toBe(1)
    expect(r.longest).toBe(3)
  })

  it('handles a mixed English + Arabic passage, splitting on the Arabic ؟', () => {
    const r = analyzeRhythm('Hello world. مرحبا بالعالم؟ Bye!')
    // "Hello world"=2, "مرحبا بالعالم"=2, "Bye"=1
    expect(r.sentences).toEqual([2, 2, 1])
    expect(r.count).toBe(3)
    expect(r.average).toBe(1.7) // 5 / 3 → 1.666… rounded to one decimal
    expect(r.shortest).toBe(1)
    expect(r.longest).toBe(2)
  })

  it('counts a trailing fragment with no end punctuation as a sentence', () => {
    const r = analyzeRhythm('A sentence with no period')
    expect(r.sentences).toEqual([5])
    expect(r.count).toBe(1)
    expect(r.average).toBe(5)
  })

  it('collapses runs of end punctuation into a single break', () => {
    const r = analyzeRhythm('Wait?! Really... yes')
    expect(r.sentences).toEqual([1, 1, 1])
    expect(r.count).toBe(3)
  })

  it('treats empty or whitespace-only text as no sentences', () => {
    for (const text of ['', '   ', '\n\n', '...']) {
      const r = analyzeRhythm(text)
      expect(r).toEqual({ sentences: [], count: 0, average: 0, shortest: 0, longest: 0 })
    }
  })
})

describe('analyzeSectionsRhythm', () => {
  it('carries each section id + title and reports its rhythm in order', () => {
    const sections: Section[] = [
      { id: 's1', title: 'Opening', body: 'Short. A slightly longer one here.' },
      { id: 's2', title: '', body: '' },
    ]
    const out = analyzeSectionsRhythm(sections)
    expect(out).toHaveLength(2)
    expect(out[0]?.id).toBe('s1')
    expect(out[0]?.title).toBe('Opening')
    expect(out[0]?.rhythm.sentences).toEqual([1, 5])
    expect(out[0]?.rhythm.count).toBe(2)
    // An empty section reports zeros, never an error.
    expect(out[1]?.rhythm.count).toBe(0)
  })
})
