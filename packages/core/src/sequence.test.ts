import { describe, expect, it } from 'vitest'
import { type StudioDocument } from './document'
import { readSequence, sequenceStepOf, setSequenceStep, type SequenceEntry } from './sequence'

const doc = (over: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'd1',
  title: 'One',
  formatId: 'format.newsletter',
  status: 'draft',
  sections: [],
  createdAt: '2026-09-05T00:00:00.000Z',
  updatedAt: '2026-09-05T00:00:00.000Z',
  ...over,
})

const step = (id: string, formatId: string, gapDays?: number, reason?: string): SequenceEntry => ({
  id,
  title: id,
  formatId,
  step: gapDays === undefined && reason === undefined ? undefined : { gapDays, reason },
})

describe('a step is what the writer declared, and nothing else', () => {
  it('is absent until something is said, and absent again when it is taken back', () => {
    const blank = doc()
    expect(sequenceStepOf(blank)).toBeUndefined()
    // Residue-free: back to nothing means the KEY is gone, not an empty object left
    // behind, so a document nobody sequenced is byte-identical to one written before
    // this existed.
    const said = setSequenceStep(blank, { gapDays: 3 })
    expect(said.sequenceStep).toEqual({ gapDays: 3 })
    const cleared = setSequenceStep(said, { gapDays: null })
    expect('sequenceStep' in cleared).toBe(false)
  })

  it('keeps zero, because "the same day" is a real answer and not "unsaid"', () => {
    const same = setSequenceStep(doc(), { gapDays: 0 })
    expect(sequenceStepOf(same)).toEqual({ gapDays: 0 })
  })

  it('stores whole, non-negative days and ignores what is not a number', () => {
    expect(sequenceStepOf(setSequenceStep(doc(), { gapDays: 2.6 }))).toEqual({ gapDays: 3 })
    expect(sequenceStepOf(setSequenceStep(doc(), { gapDays: -4 }))).toEqual({ gapDays: 0 })
    expect(setSequenceStep(doc(), { gapDays: Number.NaN }).sequenceStep).toBeUndefined()
  })

  it('treats a reason of only spaces as nothing said', () => {
    const written = setSequenceStep(doc(), { reason: 'The welcome' })
    expect(sequenceStepOf(written)).toEqual({ reason: 'The welcome' })
    expect('sequenceStep' in setSequenceStep(written, { reason: '   ' })).toBe(false)
  })

  it('returns the SAME document on a no-op, so a caller can skip the write', () => {
    const one = setSequenceStep(doc(), { gapDays: 1 })
    expect(setSequenceStep(one, { gapDays: 1 })).toBe(one)
    expect(setSequenceStep(doc(), { reason: '' })).toBeTruthy()
  })

  it('never lets a damaged value be the reason a document will not open', () => {
    const broken = { ...doc(), sequenceStep: 'three days' } as unknown as StudioDocument
    expect(sequenceStepOf(broken)).toBeUndefined()
  })
})

describe('the sequence a job reads as', () => {
  it('is only the documents the pack calls steps, in the project order it is handed', () => {
    const rows = readSequence(
      [
        step('a', 'format.newsletter'),
        step('essay', 'format.article', 4),
        step('b', 'format.newsletter', 3),
      ],
      ['format.newsletter'],
    )
    expect(rows.map((row) => row.id)).toEqual(['a', 'b'])
    expect(rows.map((row) => row.place)).toEqual([1, 2])
  })

  it('asks nothing of the first step and counts the days from it', () => {
    const rows = readSequence(
      [step('a', 'format.newsletter', 9), step('b', 'format.newsletter', 3), step('c', 'format.newsletter', 4)],
      ['format.newsletter'],
    )
    // The 9 on the first step is not a gap: nothing comes before it.
    expect(rows[0]?.gapDays).toBeUndefined()
    expect(rows.map((row) => row.dayOffset)).toEqual([0, 3, 7])
  })

  it('stops counting at the first gap nobody has set, rather than inventing a number', () => {
    const rows = readSequence(
      [step('a', 'format.newsletter'), step('b', 'format.newsletter'), step('c', 'format.newsletter', 2)],
      ['format.newsletter'],
    )
    expect(rows.map((row) => row.dayOffset)).toEqual([0, undefined, undefined])
    expect(rows[2]?.gapDays).toBe(2)
  })

  it('carries the reason through as the writer wrote it, and an empty string when they did not', () => {
    const rows = readSequence(
      [step('a', 'format.newsletter', undefined, 'The welcome'), step('b', 'format.newsletter', 2)],
      ['format.newsletter'],
    )
    expect(rows[0]?.reason).toBe('The welcome')
    expect(rows[1]?.reason).toBe('')
  })

  it('has when an email goes out and to whom where the email says so, and no key where it does not (ADR 0259)', () => {
    const [sent, plain] = readSequence([{ ...step('a', 'format.newsletter'), day: '2027-03-14', hour: '09:00', goesTo: 'The list' }, step('b', 'format.newsletter', 2)], ['format.newsletter'])
    expect(sent).toMatchObject({ day: '2027-03-14', hour: '09:00', goesTo: 'The list', dayOffset: 0 })
    expect(Object.keys(plain!)).toEqual(['id', 'title', 'place', 'gapDays', 'dayOffset', 'reason'])
  })

  it('is empty for a job with no steps in it', () => {
    expect(readSequence([step('essay', 'format.article', 2)], ['format.newsletter'])).toEqual([])
  })
})
