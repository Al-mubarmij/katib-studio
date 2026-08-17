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
    for (const text of ['', '   ', '\n\n']) {
      const r = analyzeRhythm(text)
      expect(r).toEqual({ sentences: [], count: 0, average: 0, shortest: 0, longest: 0 })
    }
  })

  it('counts a section that is only punctuation as the one thing it is', () => {
    // The old private splitter discarded terminators, so a body of "..." came out as
    // nothing at all. The shared splitter keeps punctuation with the piece it ends, so
    // this now reads as one sentence — which is what is on the page.
    expect(analyzeRhythm('...').count).toBe(1)
  })

  it('counts a sentence with a website in it once, not twice (walkthrough, 2026-08-16)', () => {
    // The reported case: a real sponsor read of three sentences was reported as four,
    // with an invented ~5-word one among them — the strip's whole job is to show the
    // writer their real rhythm, so a phantom sentence is the instrument lying (ADR 0004).
    const sponsorRead =
      'This video is brought to you by CurioMaps. It has the full route of the Via Appia. ' +
      'The first month is free at curiomaps.com/roads, link in the description.'
    const r = analyzeRhythm(sponsorRead)
    expect(r.count).toBe(3)
    expect(r.sentences).toEqual([8, 9, 11])
    expect(r.shortest).toBe(8)
  })

  it('does not split a decimal figure into two sentences', () => {
    const r = analyzeRhythm('The road ran 3.5 metres deep.')
    expect(r.count).toBe(1)
    expect(r.sentences).toEqual([6])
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
