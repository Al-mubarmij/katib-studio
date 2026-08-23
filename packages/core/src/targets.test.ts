import { describe, expect, it } from 'vitest'
import {
  MAX_TARGET_MINUTES,
  paceBasis,
  paceValueBasis,
  runtimeTargetOf,
  setTargetMinutes,
  setTargetWpm,
  SPOKEN_WORDS_ALLOWANCE,
  targetMethod,
  targetReadout,
  targetWpm,
  wordBudget,
  type RuntimeTarget,
} from './targets'
import { duplicateDocument, withRuntimeTarget, type StudioDocument } from './document'
import { type Format } from './types'

const NOW = '2026-08-16T00:00:00.000Z'

function doc(partial: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Script',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [],
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

/** A spoken format: run-minutes at 150 words a minute, exactly like the video script. */
const SPOKEN: Format = {
  id: 'format.long-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

function words(count: number): string {
  return Array.from({ length: count }, (_, i) => `word${i}`).join(' ')
}

describe('the word budget', () => {
  it('is minutes × pace, less the pause allowance, rounded to a whole word', () => {
    // 8 × 150 = 1,200 spoken-minute words; 15% comes off for pauses and breaths.
    expect(wordBudget(8, 150)).toBe(Math.round(8 * 150 * SPOKEN_WORDS_ALLOWANCE))
    expect(wordBudget(8, 150)).toBe(1020)
  })

  it('is zero rather than negative or NaN for a nonsense goal', () => {
    expect(wordBudget(0, 150)).toBe(0)
    expect(wordBudget(-4, 150)).toBe(0)
    expect(wordBudget(8, Number.NaN)).toBe(0)
  })
})

describe('reading a target off a document', () => {
  it('reads a whole-minute goal and an optional pace', () => {
    expect(runtimeTargetOf(doc({ target: { minutes: 8 } }))).toEqual({ minutes: 8 })
    expect(runtimeTargetOf(doc({ target: { minutes: 8, wpm: 165 } }))).toEqual({
      minutes: 8,
      wpm: 165,
    })
  })

  it('reads a missing, damaged or out-of-range record as NO target rather than throwing', () => {
    expect(runtimeTargetOf(doc())).toBeUndefined()
    expect(runtimeTargetOf({ target: 'eight minutes' })).toBeUndefined()
    expect(runtimeTargetOf({ target: { minutes: 0 } })).toBeUndefined()
    expect(runtimeTargetOf({ target: { minutes: MAX_TARGET_MINUTES + 1 } })).toBeUndefined()
    expect(runtimeTargetOf({ target: { minutes: Number.NaN } })).toBeUndefined()
  })

  it('ignores a pace outside the accepted range instead of storing it', () => {
    expect(runtimeTargetOf({ target: { minutes: 8, wpm: 5 } })).toEqual({ minutes: 8 })
    expect(runtimeTargetOf({ target: { minutes: 8, wpm: 4000 } })).toEqual({ minutes: 8 })
  })
})

describe('setting a target', () => {
  it('keeps a pace override when the goal changes', () => {
    const target: RuntimeTarget = { minutes: 8, wpm: 165 }
    expect(setTargetMinutes(target, 10)).toEqual({ minutes: 10, wpm: 165 })
  })

  it('clears the whole target rather than storing a goal of nothing', () => {
    expect(setTargetMinutes({ minutes: 8 }, null)).toBeUndefined()
    expect(setTargetMinutes({ minutes: 8 }, 0)).toBeUndefined()
  })

  it('clearing the pace deletes the key, so the Format takes over again', () => {
    const cleared = setTargetWpm({ minutes: 8, wpm: 165 }, null)
    expect(cleared).toEqual({ minutes: 8 })
    expect(cleared && 'wpm' in cleared).toBe(false)
  })

  it('returns the SAME record when nothing moved', () => {
    const target: RuntimeTarget = { minutes: 8, wpm: 165 }
    expect(setTargetMinutes(target, 8)).toBe(target)
    expect(setTargetWpm(target, 165)).toBe(target)
  })
})

describe('the pace', () => {
  it('is the Format’s speaking clock until the writer sets their own', () => {
    expect(targetWpm({ minutes: 8 }, SPOKEN)).toBe(150)
    expect(targetWpm({ minutes: 8, wpm: 165 }, SPOKEN)).toBe(165)
  })
})

describe('the readout', () => {
  it('is null when there is no target — an absent goal is not a zero to measure against', () => {
    expect(targetReadout(doc(), undefined, SPOKEN)).toBeNull()
  })

  it('states the budget, the words so far, and how many are left', () => {
    const document = doc({
      sections: [{ id: 's1', title: 'Hook', body: words(600) }],
    })
    const readout = targetReadout(document, { minutes: 8 }, SPOKEN)
    expect(readout).not.toBeNull()
    expect(readout?.budgetWords).toBe(1020)
    expect(readout?.words).toBe(600)
    expect(readout?.remainingWords).toBe(420)
    expect(readout?.over).toBe(false)
    expect(readout?.ownPace).toBe(false)
  })

  it('says how far OVER rather than refusing anything', () => {
    const document = doc({ sections: [{ id: 's1', title: 'Hook', body: words(1200) }] })
    const readout = targetReadout(document, { minutes: 8 }, SPOKEN)
    expect(readout?.over).toBe(true)
    expect(readout?.remainingWords).toBe(-180)
  })

  it('counts at the writer’s own pace when they set one, and says so', () => {
    // `paceBasis` reads the target off the DOCUMENT (`runtimeTargetOf`), so the target
    // is written on first — the same thing `TargetGroup` does with `runtimeTargetOf`
    // before calling `targetReadout` (InspectorTab.tsx).
    const target: RuntimeTarget = { minutes: 8, wpm: 200 }
    const document = withRuntimeTarget(doc(), target)
    const readout = targetReadout(document, target, SPOKEN)
    expect(readout?.wpm).toBe(200)
    expect(readout?.ownPace).toBe(true)
    expect(readout?.budgetWords).toBe(wordBudget(8, 200))
    const basis = paceBasis(document, SPOKEN)
    expect(basis.rung).toBe('target')
    expect(targetMethod(basis, readout!)).toContain("at 200 words a minute — this script's target")
  })

  it('carries the method, and says plainly that it is not a limit (ADR 0004)', () => {
    const target: RuntimeTarget = { minutes: 8 }
    const document = withRuntimeTarget(doc(), target)
    const readout = targetReadout(document, target, SPOKEN)
    const method = targetMethod(paceBasis(document, SPOKEN), readout!)
    expect(method).toContain('after 15% off for pauses and breaths')
    expect(method).toContain('not a limit')
  })
})

/* ------------------------------------------------------------------------- *
 * paceBasis (ADR 0042 §1) — the full three-rung ladder: this script's own
 * target beats the writer's studio-wide pace, which beats the Format's clock.
 * `wpm` always equals `spokenWpm`/`targetWpm`'s own answer.
 * ------------------------------------------------------------------------- */
describe('paceBasis', () => {
  function arabicDoc(target?: RuntimeTarget): StudioDocument {
    const base = doc({ sections: [{ id: 's1', title: 'Hook', body: 'مرحبا' }] })
    return target ? withRuntimeTarget(base, target) : base
  }

  it('the target rung wins over everything else', () => {
    const document = arabicDoc({ minutes: 8, wpm: 130 })
    const basis = paceBasis(document, SPOKEN)
    expect(basis.rung).toBe('target')
    expect(basis.wpm).toBe(130)
    expect(basis.wpm).toBe(targetWpm(runtimeTargetOf(document), SPOKEN))
    expect(basis.caution).toBe(false)
    expect(basis.sentence).toContain("this script's target")
  })

  it('falls to the writer rung when there is no target wpm', () => {
    const basis = paceBasis(arabicDoc(), SPOKEN, { speakingWpm: 115 })
    expect(basis.rung).toBe('writer')
    expect(basis.wpm).toBe(115)
    expect(basis.caution).toBe(false)
  })

  it('falls to the Format rung, WITH the Arabic caution, once neither is set', () => {
    const basis = paceBasis(arabicDoc(), SPOKEN)
    expect(basis.rung).toBe('format')
    expect(basis.wpm).toBe(150)
    expect(basis.caution).toBe(true)
  })

  it('a script with its own target pace never sees the caution — the writer already answered "what pace"', () => {
    // Even though the manuscript is predominantly Arabic, setting a target wpm answers
    // the caution's own question, so it never fires.
    const basis = paceBasis(arabicDoc({ minutes: 8, wpm: 150 }), SPOKEN)
    expect(basis.rung).toBe('target')
    expect(basis.caution).toBe(false)
  })
})

describe('writing the target onto a document', () => {
  it('clearing the goal removes the key rather than leaving residue', () => {
    const set = withRuntimeTarget(doc(), { minutes: 8 })
    expect(set.target).toEqual({ minutes: 8 })
    const cleared = withRuntimeTarget(set, undefined)
    expect('target' in cleared).toBe(false)
  })

  it('returns the SAME document on a no-op, so no write and no undo step happens', () => {
    const none = doc()
    expect(withRuntimeTarget(none, undefined)).toBe(none)
    const set = withRuntimeTarget(none, { minutes: 8, wpm: 165 })
    expect(withRuntimeTarget(set, { minutes: 8, wpm: 165 })).toBe(set)
  })

  it('travels with a Duplicate — a copy of an eight-minute script still aims at eight', () => {
    const source = withRuntimeTarget(doc(), { minutes: 8, wpm: 165 })
    let n = 0
    const copy = duplicateDocument(source, {
      now: NOW,
      id: 'copy',
      sectionId: () => `s${(n += 1)}`,
    })
    expect(copy.target).toEqual({ minutes: 8, wpm: 165 })
    expect(copy.target).not.toBe(source.target)
  })
})

describe('paceValueBasis (ADR 0079) — the basis card\'s labelled fields', () => {
  it('carries the same formula sentence paceBasis already states, with no exclusion when there is no target', () => {
    const document = doc({ sections: [{ id: 's1', title: 'Hook', body: 'x' }] })
    const basis = paceBasis(document, SPOKEN)
    const value = paceValueBasis(basis)
    expect(value.formula).toBe(basis.sentence)
    expect(value.excludes).toBeUndefined()
  })

  it('names the 15% pause-and-breath allowance as its own field when a target readout is passed', () => {
    const target: RuntimeTarget = { minutes: 8 }
    const document = withRuntimeTarget(doc(), target)
    const readout = targetReadout(document, target, SPOKEN)
    const basis = paceBasis(document, SPOKEN)
    const value = paceValueBasis(basis, readout)
    expect(value.formula).toBe(basis.sentence)
    expect(value.excludes).toContain('15%')
  })
})
