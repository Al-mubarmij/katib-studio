import { describe, expect, it } from 'vitest'
import {
  markedStepCount,
  scaffoldStepMarked,
  toggleScaffoldStep,
  type ScaffoldSheetCarrier,
} from './scaffoldSheets'

/**
 * A ticked scaffold sheet (ADR 0192) — the same three promises `toggleBeat` makes, for
 * a catalogue with more than one sheet in it: the stored order is the sheet's, a
 * cleared sheet leaves nothing behind, and a no-op returns the same reference.
 */

const STEPS = ['problem', 'agitate', 'solve'] as const
const empty = (): ScaffoldSheetCarrier => ({})

describe('ticking a step', () => {
  it('stores it, and reads back as ticked', () => {
    const doc = toggleScaffoldStep(empty(), 'pas', 'agitate', STEPS)
    expect(scaffoldStepMarked(doc, 'pas', 'agitate')).toBe(true)
    expect(scaffoldStepMarked(doc, 'pas', 'solve')).toBe(false)
    expect(markedStepCount(doc, 'pas', STEPS)).toBe(1)
  })

  it('stores the sheet in the sheet’s own order, not the order they were ticked', () => {
    let doc = toggleScaffoldStep(empty(), 'pas', 'solve', STEPS)
    doc = toggleScaffoldStep(doc, 'pas', 'problem', STEPS)
    expect(doc.scaffoldSheets?.pas).toEqual(['problem', 'solve'])
  })

  it('keeps two sheets on one document apart', () => {
    let doc = toggleScaffoldStep(empty(), 'pas', 'problem', STEPS)
    doc = toggleScaffoldStep(doc, 'bab', 'before', ['before', 'after', 'bridge'])
    expect(doc.scaffoldSheets).toEqual({ pas: ['problem'], bab: ['before'] })
  })
})

describe('unticking', () => {
  it('drops the sheet when its last step goes, and the field when its last sheet goes', () => {
    const before = empty()
    let doc = toggleScaffoldStep(before, 'pas', 'problem', STEPS)
    doc = toggleScaffoldStep(doc, 'pas', 'problem', STEPS)
    // Byte-identical to a document that was never ticked — the residue-free posture
    // `Section.reel` and `toggleBeat` already take.
    expect(doc).toEqual({})
    expect('scaffoldSheets' in doc).toBe(false)
  })

  it('leaves the other sheet alone', () => {
    let doc = toggleScaffoldStep(empty(), 'pas', 'problem', STEPS)
    doc = toggleScaffoldStep(doc, 'bab', 'before', ['before'])
    doc = toggleScaffoldStep(doc, 'bab', 'before', ['before'])
    expect(doc.scaffoldSheets).toEqual({ pas: ['problem'] })
  })
})

describe('what it refuses', () => {
  it('returns the same reference for a step the sheet does not have', () => {
    const doc = empty()
    expect(toggleScaffoldStep(doc, 'pas', 'not-a-step', STEPS)).toBe(doc)
  })

  it('never mutates its input', () => {
    const doc = empty()
    toggleScaffoldStep(doc, 'pas', 'problem', STEPS)
    expect(doc.scaffoldSheets).toBeUndefined()
  })

  it('does not count a step id this build no longer has', () => {
    const doc: ScaffoldSheetCarrier = { scaffoldSheets: { pas: ['problem', 'a-step-that-left'] } }
    expect(markedStepCount(doc, 'pas', STEPS)).toBe(1)
    // And it is still THERE — a sheet is the writer's, so nothing silently deletes a
    // tick this build cannot explain.
    expect(doc.scaffoldSheets?.pas).toContain('a-step-that-left')
  })
})
