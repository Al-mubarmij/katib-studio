import { describe, expect, it } from 'vitest'
import {
  MAX_WORRIES,
  OBVIOUS_LIST_SLOTS,
  CONSTRAINT_SHAPES,
  activeConstraint,
  constraintsOf,
  obviousTakeCount,
  obviousTakesOf,
  parkWorry,
  removeWorry,
  setConstraint,
  setObviousTake,
  setSpark,
  setWorrySettled,
  sparkOf,
  worriesOf,
  projectConstraintsOf,
  resolveJobConstraints,
  setConstraintIn,
  withProjectConstraints,
  withReviewList,
  wordingRulesOf,
  type ActiveConstraint,
} from './craftInstruments'
import { CONSTRAINT_KINDS, CRAFT_INSTRUMENTS, constraintKind, craftInstrument } from './craftCatalogue'
import { duplicateDocument, type StudioDocument } from './document'

/**
 * The four reclaimed craft instruments (ADR 0187), proven in both languages.
 *
 * The bilingual half is not decoration: three of the four hold the writer's own words
 * and so cannot be English-only by construction, and the fourth — the constraints — is
 * checked over an Arabic manuscript in `checks.test.ts` because that is where the
 * finding it produces lives.
 */

const AT = '2026-09-04T10:00:00.000Z'
const LATER = '2026-09-06T10:00:00.000Z'

/** A plain document, built the way `craft.test.ts` builds one — no pack lookup needed. */
const doc = (): StudioDocument => ({
  id: 'doc-1',
  title: 'A piece',
  formatId: 'essay',
  status: 'draft',
  sections: [{ id: 's1', title: 'One', body: '' }],
  createdAt: AT,
  updatedAt: AT,
})

describe('the spark — why you started', () => {
  it('is absent until it is written, and carries no key when blanked again', () => {
    const empty = doc()
    expect(sparkOf(empty)).toBeNull()
    expect(setSpark(empty, '   ', AT)).toBe(empty)

    const written = setSpark(empty, 'A man on a bus said it plainly.', AT)
    expect(sparkOf(written)?.text).toBe('A man on a bus said it plainly.')

    const cleared = setSpark(written, '', LATER)
    expect('spark' in cleared).toBe(false)
    expect(sparkOf(cleared)).toBeNull()
  })

  it('keeps the founding date across a rewrite and says that it was rewritten', () => {
    const first = setSpark(doc(), 'Because nobody says this out loud.', AT)
    expect(sparkOf(first)).toEqual({ text: 'Because nobody says this out loud.', writtenAt: AT })

    const same = setSpark(first, 'Because nobody says this out loud.', LATER)
    expect(same).toBe(first)

    const again = setSpark(first, 'Because nobody will say it.', LATER)
    expect(sparkOf(again)).toEqual({
      text: 'Because nobody will say it.',
      writtenAt: AT,
      rewrittenAt: LATER,
    })
  })

  it('holds Arabic verbatim', () => {
    const written = setSpark(doc(), 'لأن أحدًا لم يقلها بصوت عالٍ.', AT)
    expect(sparkOf(written)?.text).toBe('لأن أحدًا لم يقلها بصوت عالٍ.')
  })

  it('reads a damaged value as no spark rather than throwing', () => {
    expect(sparkOf({ spark: 'not an object' })).toBeNull()
    expect(sparkOf({ spark: { text: 'no date' } })).toBeNull()
    expect(sparkOf({ spark: { text: '   ', writtenAt: AT } })).toBeNull()
  })
})

describe('the worry ledger', () => {
  it('parks newest first, ignores an empty line, and settles and un-settles', () => {
    const empty = doc()
    expect(parkWorry(empty, '   ', AT)).toBe(empty)

    const one = parkWorry(empty, 'This is derivative.', AT)
    const two = parkWorry(one, 'هذا مملّ.', LATER)
    expect(worriesOf(two).map((w) => w.text)).toEqual(['هذا مملّ.', 'This is derivative.'])

    const id = worriesOf(two)[0]!.id
    const settled = setWorrySettled(two, id, true)
    expect(worriesOf(settled)[0]!.settled).toBe(true)
    const unsettled = setWorrySettled(settled, id, false)
    expect('settled' in worriesOf(unsettled)[0]!).toBe(false)
    expect(setWorrySettled(two, 'nobody', true)).toBe(two)
  })

  it('leaves no key behind when the last worry goes', () => {
    const one = parkWorry(doc(), 'Mum will read this.', AT)
    const id = worriesOf(one)[0]!.id
    const gone = removeWorry(one, id)
    expect('worries' in gone).toBe(false)
    expect(removeWorry(one, 'nobody')).toBe(one)
  })

  it('keeps at most MAX_WORRIES, dropping the oldest', () => {
    let cur = doc()
    for (let i = 0; i < MAX_WORRIES + 3; i += 1) cur = parkWorry(cur, `worry ${i}`, AT)
    const kept = worriesOf(cur)
    expect(kept).toHaveLength(MAX_WORRIES)
    expect(kept[0]!.text).toBe(`worry ${MAX_WORRIES + 2}`)
  })

  it('skips a damaged row and keeps the rest', () => {
    const worries = worriesOf({
      worries: [{ id: 'a', text: 'kept', parkedAt: AT }, { text: 'no id', parkedAt: AT }, null],
    })
    expect(worries.map((w) => w.text)).toEqual(['kept'])
  })
})

describe('the obvious takes', () => {
  it('fills slots in order, trims trailing blanks, and leaves no key when emptied', () => {
    const empty = doc()
    expect(obviousTakesOf(empty)).toEqual([])

    const one = setObviousTake(empty, 0, 'It is about the money.')
    const two = setObviousTake(one, 2, 'إنه عن المال.')
    expect(obviousTakesOf(two)).toEqual(['It is about the money.', '', 'إنه عن المال.'])
    expect(obviousTakeCount(two)).toBe(2)

    const trimmed = setObviousTake(two, 2, '')
    expect(obviousTakesOf(trimmed)).toEqual(['It is about the money.'])

    const cleared = setObviousTake(trimmed, 0, '')
    expect('obviousTakes' in cleared).toBe(false)
  })

  it('refuses a slot that does not exist', () => {
    const one = doc()
    expect(setObviousTake(one, OBVIOUS_LIST_SLOTS, 'sixth')).toBe(one)
    expect(setObviousTake(one, -1, 'minus one')).toBe(one)
  })
})

describe('the constraint family', () => {
  it('ships only constraints that need no dictionary, each with its own credit', () => {
    expect(CONSTRAINT_KINDS.map((c) => c.id)).toEqual([
      'sentence-cap',
      'avoid',
      'every-sentence-a-question',
      'say-instead',
      'review-list',
    ])
    // The shape and the words live in two modules so the credits do not travel with the
    // library (ADR 0187 §9). The catalogue is the join, and it is still ONE list in one
    // order: a shape that lost its prose, or prose with no shape, fails here.
    expect(CONSTRAINT_KINDS.map((c) => c.id)).toEqual(CONSTRAINT_SHAPES.map((c) => c.id))
    for (const [i, shape] of CONSTRAINT_SHAPES.entries()) {
      expect(CONSTRAINT_KINDS[i]).toMatchObject({ ...shape })
      expect(CONSTRAINT_KINDS[i]!.name.trim().length).toBeGreaterThan(0)
      expect(CONSTRAINT_KINDS[i]!.summary.trim().length).toBeGreaterThan(0)
    }
    for (const kind of CONSTRAINT_KINDS) {
      expect(kind.attribution.trim().length).toBeGreaterThan(0)
      // The credit is a caption, never part of the name (ADR 0004).
      expect(kind.name).not.toContain(kind.attribution)
    }
    expect(constraintKind('no-adjectives')).toBeNull()
  })

  it('pulls one on, changes it, and lets it go without residue', () => {
    const empty = doc()
    const capped = setConstraint(empty, 'sentence-cap', { number: 12 })
    expect(activeConstraint(capped, 'sentence-cap')).toEqual({ id: 'sentence-cap', number: 12 })

    const tighter = setConstraint(capped, 'sentence-cap', { number: 6 })
    expect(activeConstraint(tighter, 'sentence-cap')?.number).toBe(6)

    const off = setConstraint(tighter, 'sentence-cap', null)
    expect('constraints' in off).toBe(false)
  })

  it('treats a rule that can never be crossed as no rule at all', () => {
    const empty = doc()
    // An avoid-list with nothing in it constrains nothing, so it is not stored.
    expect('constraints' in setConstraint(empty, 'avoid', { words: [] })).toBe(false)
    expect('constraints' in setConstraint(empty, 'avoid', { words: ['  ', ''] })).toBe(false)
    expect('constraints' in setConstraint(empty, 'sentence-cap', { number: 0 })).toBe(false)
  })

  it('holds an Arabic avoid-list and keeps the catalogue order', () => {
    const withWords = setConstraint(doc(), 'avoid', { words: ['رحلة', 'journey'] })
    const both = setConstraint(withWords, 'sentence-cap', { number: 9 })
    expect(constraintsOf(both).map((c) => c.id)).toEqual(['sentence-cap', 'avoid'])
    expect(activeConstraint(both, 'avoid')?.words).toEqual(['رحلة', 'journey'])
  })

  it('drops an unknown id and a duplicate rather than throwing', () => {
    const read = constraintsOf({
      constraints: [
        { id: 'whalebone', number: 3 },
        { id: 'sentence-cap', number: 7 },
        { id: 'sentence-cap', number: 9 },
      ],
    })
    expect(read).toEqual([{ id: 'sentence-cap', number: 7 }])
  })
})

/**
 * THE WORDING RULES (ADR 0227) — a writer's own rule, with its reason, over a whole job.
 *
 * The two halves proven here are the ones a wrong answer would be silent about: the rule
 * lives on the PROJECT and nowhere else, and a rule the project type seeded stops being
 * consulted the moment the writer has written anything of their own — including when
 * what they wrote is nothing at all.
 */
describe('the job’s wording rules', () => {
  const SEED: readonly ActiveConstraint[] = [
    { id: 'say-instead', rules: [{ avoid: ['guaranteed'], reason: 'It needs a proof.' }] },
  ]
  const project = (): { metadata?: Record<string, unknown> } => ({})

  it('carries the words, the word to say instead and the reason', () => {
    const written = withProjectConstraints(project(), [
      {
        id: 'say-instead',
        rules: [{ avoid: ['cheap'], instead: 'affordable', reason: 'The price is the proof.' }],
      },
    ])
    expect(wordingRulesOf(resolveJobConstraints(written))).toEqual([
      { avoid: ['cheap'], instead: 'affordable', reason: 'The price is the proof.' },
    ])
  })

  it('reads the project type’s seed until the writer has written their own', () => {
    const fresh = project()
    expect(projectConstraintsOf(fresh)).toBeNull()
    expect(wordingRulesOf(resolveJobConstraints(fresh, SEED))[0]?.avoid).toEqual(['guaranteed'])

    const edited = withProjectConstraints(fresh, [
      { id: 'say-instead', rules: [{ avoid: ['always'], reason: 'It needs a proof.' }] },
    ])
    expect(wordingRulesOf(resolveJobConstraints(edited, SEED))[0]?.avoid).toEqual(['always'])
  })

  it('does not hand a deleted seed back on the next read', () => {
    const cleared = withProjectConstraints(project(), [])
    expect(projectConstraintsOf(cleared)).toEqual([])
    expect(resolveJobConstraints(cleared, SEED)).toEqual([])
  })

  it('keeps the rule off the document, where nothing would read it', () => {
    const empty = doc()
    expect(setConstraint(empty, 'say-instead', { rules: [{ avoid: ['cheap'] }] })).toBe(empty)
    // And a rule that somehow reached a document on disk is not read back from one.
    expect(constraintsOf({ constraints: [{ id: 'say-instead', rules: [{ avoid: ['cheap'] }] }] }))
      .toEqual([])
  })

  it('treats a rule with no word in it as no rule at all, in either language', () => {
    expect(setConstraintIn([], 'say-instead', { rules: [{ avoid: ['  ', ''] }] })).toEqual([])
    const arabic = setConstraintIn([], 'say-instead', {
      rules: [{ avoid: ['مضمون'], reason: 'يحتاج إلى دليل.' }],
    })
    expect(wordingRulesOf(arabic)[0]?.avoid).toEqual(['مضمون'])
  })

  it('returns the same project when nothing moved, and never stamps the writing', () => {
    const written = withProjectConstraints(project(), SEED)
    expect(withProjectConstraints(written, SEED)).toBe(written)
    expect('updatedAt' in written).toBe(false)
  })
})

/** The words to check (ADR 0257 VD-17): the same record of a rule, under a key of their own. */
describe('the job’s words to check', () => {
  const SEED: readonly ActiveConstraint[] = [{ id: 'say-instead', rules: [{ avoid: ['guaranteed'] }] }]
  const toCheck = { avoid: ['compensation'], reason: 'Ask the lawyer first' }

  it('stand beside the project type’s seed, and writing them leaves the seed a seed', () => {
    const written = withReviewList({}, [toCheck])
    expect(projectConstraintsOf(written)).toBeNull()
    expect(resolveJobConstraints(written, SEED)).toEqual([...SEED, { id: 'review-list', rules: [toCheck] }])
    expect(wordingRulesOf(resolveJobConstraints(written, SEED), 'review-list')).toEqual([toCheck])
  })

  it('are not in the list an older studio writes back, so they are still there after it has', () => {
    const written = withReviewList(withProjectConstraints<{ metadata?: Record<string, unknown> }>({}, SEED), [toCheck])
    // An older studio keeps every key it does not know, and rewrites `constraints` by the ids it does.
    const after = { metadata: { ...written.metadata, constraints: [{ id: 'say-instead', rules: [{ avoid: ['cheap'] }] }] } }
    expect(wordingRulesOf(resolveJobConstraints(after), 'review-list')).toEqual([toCheck])
    expect(JSON.stringify(withProjectConstraints(written, resolveJobConstraints(written)).metadata?.constraints)).not.toContain('review-list')
  })

  it('leave nothing behind when the last one goes, and answer with the same project when nothing moved', () => {
    const before = { metadata: { projectTypeId: 'project.long-video' } }
    const written = withReviewList(before, [toCheck])
    expect(withReviewList(written, [toCheck])).toBe(written)
    expect(withReviewList(written, [{ avoid: [' '] }])).toEqual(before)
    expect(withReviewList(before, [])).toBe(before)
  })
})

describe('the instruments travel with a duplicate', () => {
  it('copies all four and remints the worries, so no id lives in two documents', () => {
    let source = setSpark(doc(), 'A man on a bus.', AT)
    source = parkWorry(source, 'This is derivative.', AT)
    source = setObviousTake(source, 0, 'It is about the money.')
    source = setConstraint(source, 'sentence-cap', { number: 12 })

    let owned = 0
    const copy = duplicateDocument(source, {
      now: LATER,
      id: 'copy-id',
      sectionId: () => 'sec-0',
      ownedId: () => `owned-${owned++}`,
    })
    expect(sparkOf(copy)).toEqual(sparkOf(source))
    expect(obviousTakesOf(copy)).toEqual(obviousTakesOf(source))
    expect(constraintsOf(copy)).toEqual(constraintsOf(source))
    expect(worriesOf(copy).map((w) => w.text)).toEqual(worriesOf(source).map((w) => w.text))
    expect(worriesOf(copy)[0]!.id).not.toBe(worriesOf(source)[0]!.id)
  })
})

describe('the three notes name themselves plainly', () => {
  it('carries a plain name and a credit that is never part of it (ADR 0004)', () => {
    expect(CRAFT_INSTRUMENTS.map((i) => i.id)).toEqual(['spark', 'worries', 'obvious-takes'])
    for (const instrument of CRAFT_INSTRUMENTS) {
      expect(instrument.attribution.trim().length).toBeGreaterThan(0)
      expect(instrument.name).not.toContain(instrument.attribution)
      // The roadmap's own words are ids, not what a writer reads.
      expect(instrument.name.toLowerCase()).not.toContain('spark')
      expect(instrument.name.toLowerCase()).not.toContain('ledger')
    }
    expect(craftInstrument('nothing')).toBeNull()
  })
})
