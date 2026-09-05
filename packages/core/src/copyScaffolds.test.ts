import { describe, expect, it } from 'vitest'
import {
  COPY_SCAFFOLDS,
  MARKET_SOPHISTICATION_MOVES,
  READER_AWARENESS_MOVES,
  awarenessMove,
  copyScaffold,
  copyScaffoldSuits,
  sophisticationMove,
  type MarketSophisticationId,
  type ReaderAwarenessId,
} from './copyScaffolds'

/**
 * The copy-scaffold catalogue (ADR 0192) — the shape of the data, the IP line, and the
 * one rule that reorders it.
 *
 * What these tests are FOR: the catalogue is prose, and prose is where a later edit
 * quietly breaks a promise this studio made out loud. So the assertions are about the
 * promises, not about the words — every sheet is credited, no live brand is used as a
 * name, the reorder is stable and loses nothing, and nothing here can be reached by a
 * value that came off disk.
 */

describe('the catalogue', () => {
  it('has one row per id, and one id per step within a row', () => {
    const ids = COPY_SCAFFOLDS.map((scaffold) => scaffold.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const scaffold of COPY_SCAFFOLDS) {
      const steps = scaffold.steps.map((step) => step.id)
      expect(new Set(steps).size, `${scaffold.id} repeats a step id`).toBe(steps.length)
      // A structure with fewer than three steps is not a structure; every published one
      // here has at least three, and a row that lost its steps in an edit would pass a
      // laxer check while showing an empty sheet.
      expect(steps.length, `${scaffold.id} has too few steps`).toBeGreaterThanOrEqual(3)
    }
  })

  it('credits every sheet, and never in its name (ADR 0004)', () => {
    for (const scaffold of COPY_SCAFFOLDS) {
      expect(scaffold.attribution.length, `${scaffold.id} carries no credit`).toBeGreaterThan(20)
      expect(scaffold.summary.trim(), `${scaffold.id} has no summary`).not.toBe('')
      // The NAME is the structure's own steps or its plain description; a credit in it
      // would be the exact defect the beat sheet's own header refuses.
      // "Before, after, bridge" is a structure's own step, not a credit, so the check
      // is for the two shapes a CREDIT takes: a leading "After …" and a dated year.
      expect(scaffold.name).not.toMatch(/^after\b|\(\d{4}\)/i)
    }
  })

  it('ships no live commercial brand as a method, under any name', () => {
    /*
     * The three the 2026-09-04 research pass named as actively branded by living
     * owners — a six-step framework marked with a registered-trademark symbol, a
     * seven-part framework with a certification programme, and a teaching brand for the
     * customer's-own-words process. Refusing them is the point; RENAMING them would be
     * the same theft the studio refused for the idea decks (ADR 0180), so the check
     * looks at the whole row, name, summary, credit and steps alike.
     */
    const branded = /pastor|storybrand|\bsb7\b|conversion copywriting/i
    for (const scaffold of COPY_SCAFFOLDS) {
      const whole = [
        scaffold.name,
        scaffold.summary,
        scaffold.attribution,
        ...scaffold.steps.flatMap((step) => [step.name, step.note]),
      ].join(' ')
      expect(whole, `${scaffold.id} names a live brand`).not.toMatch(branded)
    }
  })

  it('says plainly where the record does not support an attribution', () => {
    // Four of the ten have no documented first publisher, and the credit has to SAY so
    // rather than picking a plausible name — the research pass's clearest instruction.
    const undocumented = [
      'problem-agitate-solve',
      'before-after-bridge',
      'features-advantages-benefits',
      'awareness-comprehension-conviction-action',
    ]
    for (const id of undocumented) {
      expect(copyScaffold(id)?.attribution, `${id} claims more than the record supports`).toMatch(
        /\bno (single )?(documented|first publisher|originator)|not on record/i,
      )
    }
  })

  it('resolves an id, and refuses one it does not have', () => {
    expect(copyScaffold('problem-agitate-solve')?.name).toBe('Problem, agitate, solve')
    expect(copyScaffold('a-sheet-from-a-later-build')).toBeNull()
  })
})

describe('the two ladders', () => {
  it('says what the copy must do at every rung, with its basis', () => {
    const awareness: ReaderAwarenessId[] = [
      'unaware',
      'problem-aware',
      'solution-aware',
      'product-aware',
      'most-aware',
    ]
    const sophistication: MarketSophisticationId[] = [
      'plain-claim',
      'bigger-claim',
      'new-mechanism',
      'bigger-mechanism',
      'identification',
    ]
    expect(Object.keys(READER_AWARENESS_MOVES).sort()).toEqual([...awareness].sort())
    expect(Object.keys(MARKET_SOPHISTICATION_MOVES).sort()).toEqual([...sophistication].sort())
    for (const rung of [
      ...Object.values(READER_AWARENESS_MOVES),
      ...Object.values(MARKET_SOPHISTICATION_MOVES),
    ]) {
      expect(rung.move.trim()).not.toBe('')
      // Every line names where it comes from, and the book was not in hand — the credit
      // has to keep saying so rather than hardening into a citation nobody verified.
      expect(rung.basis).toMatch(/Schwartz/)
    }
  })

  it('says nothing for a rung it does not know, rather than guessing', () => {
    expect(awarenessMove(undefined)).toBeNull()
    expect(awarenessMove('')).toBeNull()
    expect(awarenessMove('a-rung-from-a-later-build')).toBeNull()
    expect(sophisticationMove('a-rung-from-a-later-build')).toBeNull()
    expect(awarenessMove('problem-aware')?.move).toMatch(/naming the problem/i)
  })
})

describe('the reorder rule', () => {
  const pas = copyScaffold('problem-agitate-solve')!
  const aida = copyScaffold('attention-interest-desire-action')!
  const proposition = copyScaffold('proposition-conditions')!
  const fab = copyScaffold('features-advantages-benefits')!

  it('is true only where a source claims it', () => {
    expect(copyScaffoldSuits(pas, { awareness: 'problem-aware' })).toBe(true)
    expect(copyScaffoldSuits(proposition, { awareness: 'product-aware' })).toBe(true)
    expect(copyScaffoldSuits(fab, { sophistication: 'plain-claim' })).toBe(true)
    // Nothing is claimed for the oldest sequence, so nothing is claimed for it here.
    expect(copyScaffoldSuits(aida, { awareness: 'problem-aware' })).toBe(false)
    expect(copyScaffoldSuits(pas, { awareness: 'most-aware' })).toBe(false)
  })

  it('claims nothing at all when nothing has been chosen', () => {
    for (const scaffold of COPY_SCAFFOLDS) {
      expect(copyScaffoldSuits(scaffold, {})).toBe(false)
      expect(copyScaffoldSuits(scaffold, { awareness: undefined })).toBe(false)
    }
  })

  it('ignores a rung id this build does not have', () => {
    // A brief written by a later build must reorder nothing rather than reorder wrongly.
    for (const scaffold of COPY_SCAFFOLDS) {
      expect(copyScaffoldSuits(scaffold, { awareness: 'rung-x', sophistication: 'rung-y' })).toBe(
        false,
      )
    }
  })

  it('claims a sheet for at most a handful of rungs, and most for none', () => {
    // The sparseness is deliberate and is the honest state (`suitsAwareness`'s own
    // note). If a later edit fills every row in, this fails and the ADR has to say why.
    const claimed = COPY_SCAFFOLDS.filter(
      (scaffold) => (scaffold.suitsAwareness ?? []).length + (scaffold.suitsSophistication ?? []).length > 0,
    )
    expect(claimed.length).toBeLessThan(COPY_SCAFFOLDS.length / 2)
  })
})
