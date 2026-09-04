import { describe, expect, it } from 'vitest'
import {
  ACT_CHOICES,
  BEAT_IDS,
  COMBINATOR_FORMS,
  COMBINATOR_TONES,
  IDEA_LENSES,
  IDEA_PROMPTS,
  IDEA_QUESTION_SETS,
  MAX_SAVED_LINES,
  actBreakPercents,
  actRuler,
  addSavedLine,
  beatMarked,
  drawCombination,
  drawLenses,
  drawPair,
  drawPrompt,
  hasSceneCard,
  ideaQuestionSet,
  ideaSetsIn,
  makeSavedLine,
  markedBeatCount,
  removeSavedLine,
  resurfacedLine,
  sceneCard,
  setSceneCard,
  stepPairs,
  toggleBeat,
  type SavedLine,
  type StudioDocument,
  resurfacedFrom,
  slotMemory,
  type SectionOptions,
} from './index'
import { BEAT_SHEET, CRAFT_TEMPLATES, craftTemplate } from './craftCatalogue'

const doc = (bodies: string[]): StudioDocument => ({
  id: 'doc-1',
  title: 'A piece',
  formatId: 'essay',
  status: 'draft',
  sections: bodies.map((body, i) => ({ id: `s${i + 1}`, title: `Section ${i + 1}`, body })),
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

/** N words of filler — the ruler only ever counts words. */
const words = (n: number): string => Array.from({ length: n }, () => 'word').join(' ')

describe('the template catalogue', () => {
  it('ships the three built templates and finds them by id', () => {
    expect(CRAFT_TEMPLATES.map((t) => t.id)).toEqual(['act-ruler', 'beat-sheet', 'scene-card'])
    expect(craftTemplate('beat-sheet')?.name).toBe('15-beat sheet')
    expect(craftTemplate('story-circle')).toBeNull()
  })

  it('gives every template a plain name AND a separate attribution caption', () => {
    for (const t of CRAFT_TEMPLATES) {
      expect(t.name.length).toBeGreaterThan(0)
      expect(t.summary.length).toBeGreaterThan(0)
      expect(t.attribution.length).toBeGreaterThan(0)
    }
  })

  /**
   * The ADR 0004 hard line, tested rather than trusted: no trademarked or branded
   * method title may appear in ANY string a writer reads — template names, beat
   * names, notes, prompts or attributions.
   */
  it('never puts a branded method title in anything a writer reads', () => {
    const banned = [
      'save the cat',
      "hero's journey™",
      'story circle™',
      'the writer’s journey',
      'blake snyder beat sheet',
      'stc',
      // Named by research/idea-generation-methods.md as live trademarks or as a
      // maker's branded title, each one a set this catalogue draws its mechanism
      // from and must therefore never print: de Bono's hats, Buzan's diagram,
      // Gordon's consultancy name, Eberle's mnemonic, and the two card decks.
      'six thinking hats',
      'mind map',
      'synectics',
      'scamper',
      'oblique strategies',
      'whack pack',
      'deck of brilliance',
    ]
    const readable = [
      ...CRAFT_TEMPLATES.flatMap((t) => [t.name, t.summary, t.attribution]),
      ...BEAT_SHEET.flatMap((b) => [b.name, b.note]),
      ...IDEA_PROMPTS.map((p) => p.text),
      ...IDEA_LENSES.map((l) => l.text),
      ...COMBINATOR_TONES,
      ...COMBINATOR_FORMS,
      ...IDEA_QUESTION_SETS.flatMap((set) => [
        set.name,
        set.summary,
        set.attribution,
        ...set.steps.flatMap((step) => [step.term, step.question]),
      ]),
    ]
    for (const text of readable) {
      const lower = text.toLowerCase()
      for (const term of banned) expect(lower).not.toContain(term)
      expect(text).not.toContain('™')
      expect(text).not.toContain('®')
    }
  })
})

describe('act-structure ruler', () => {
  it('uses the traditional breaks for three acts and even splits otherwise', () => {
    expect(actBreakPercents(3)).toEqual([25, 75])
    expect(actBreakPercents(4)).toEqual([25, 50, 75])
    expect(actBreakPercents(2)).toEqual([50])
    expect(actBreakPercents(5)).toEqual([20, 40, 60, 80])
  })

  it('clamps a nonsense act count into the range it offers', () => {
    expect(actBreakPercents(0)).toEqual(actBreakPercents(2))
    expect(actBreakPercents(99)).toEqual(actBreakPercents(5))
    expect(ACT_CHOICES).toEqual([2, 3, 4, 5])
  })

  it('measures each section as its share of the piece', () => {
    const view = actRuler(doc([words(25), words(50), words(25)]), 3)
    expect(view.totalWords).toBe(100)
    expect(view.sections.map((s) => [s.startPct, s.endPct])).toEqual([
      [0, 25],
      [25, 75],
      [75, 100],
    ])
  })

  it('says which section each act break lands in', () => {
    const view = actRuler(doc([words(20), words(60), words(20)]), 3)
    // 25% is inside section 2 (20–80%); 75% is inside section 2 as well.
    expect(view.markers).toEqual([
      { label: 'Act 2', at: 25, sectionId: 's2' },
      { label: 'Act 3', at: 75, sectionId: 's2' },
    ])
  })

  it('lands a break on the later section when it falls exactly on a boundary', () => {
    const view = actRuler(doc([words(25), words(75)]), 3)
    expect(view.markers[0]).toEqual({ label: 'Act 2', at: 25, sectionId: 's2' })
  })

  it('is honest about an empty piece — no spans, no markers placed', () => {
    const view = actRuler(doc(['', '']), 3)
    expect(view.totalWords).toBe(0)
    expect(view.sections.every((s) => s.startPct === 0 && s.endPct === 0)).toBe(true)
    expect(view.markers.every((m) => m.sectionId === null)).toBe(true)
  })

  it('changes nothing about the document — it is a read-only overlay', () => {
    const before = doc([words(10), words(10)])
    const snapshot = JSON.stringify(before)
    actRuler(before, 5)
    expect(JSON.stringify(before)).toBe(snapshot)
  })
})

describe('the 15-beat sheet', () => {
  it('has fifteen beats with unique ids, in ascending order of position', () => {
    expect(BEAT_SHEET).toHaveLength(15)
    expect(new Set(BEAT_SHEET.map((b) => b.id)).size).toBe(15)
    for (const beat of BEAT_SHEET) {
      expect(beat.at).toBeGreaterThanOrEqual(0)
      expect(beat.at).toBeLessThanOrEqual(100)
      if (beat.to !== undefined) expect(beat.to).toBeGreaterThan(beat.at)
    }
  })

  it('reads its words from the same ids the document stores (ADR 0187 §9)', () => {
    // The ids and the ops are in `craft.ts`, which the entry bundle reaches; the names,
    // the notes and the positions are in `craftCatalogue.ts`, which travels with the
    // drawer. The sheet is the join of the two, so a beat that loses either half — or a
    // sheet that drifts out of stored order — fails here rather than rendering blank.
    expect(BEAT_SHEET.map((b) => b.id)).toEqual([...BEAT_IDS])
    for (const beat of BEAT_SHEET) {
      expect(beat.name.trim().length).toBeGreaterThan(0)
      expect(beat.note.trim().length).toBeGreaterThan(0)
    }
  })

  it('ticks and unticks a beat', () => {
    const start = doc([''])
    const ticked = toggleBeat(start, 'middle-turn')
    expect(beatMarked(ticked, 'middle-turn')).toBe(true)
    expect(markedBeatCount(ticked)).toBe(1)
    const unticked = toggleBeat(ticked, 'middle-turn')
    expect(beatMarked(unticked, 'middle-turn')).toBe(false)
  })

  it('leaves NO residue once the last beat is unticked', () => {
    const start = doc([''])
    const after = toggleBeat(toggleBeat(start, 'first-image'), 'first-image')
    expect('beatSheet' in after).toBe(false)
    expect(JSON.stringify(after)).toBe(JSON.stringify(start))
  })

  it('stores ticked beats in sheet order however they were ticked', () => {
    let d = doc([''])
    d = toggleBeat(d, 'last-image')
    d = toggleBeat(d, 'first-image')
    d = toggleBeat(d, 'middle-turn')
    expect(d.beatSheet).toEqual(['first-image', 'middle-turn', 'last-image'])
  })

  it('ignores a beat that is not on the sheet', () => {
    const start = doc([''])
    expect(toggleBeat(start, 'not-a-beat')).toBe(start)
  })

  it('does not count an unknown id left by another build', () => {
    const d = { ...doc(['']), beatSheet: ['first-image', 'gone-away'] }
    expect(markedBeatCount(d)).toBe(1)
  })

  it('never mutates the document it is given', () => {
    const start = doc([''])
    toggleBeat(start, 'the-squeeze')
    expect(start.beatSheet).toBeUndefined()
  })
})

describe('scene intention / obstacle card', () => {
  it('reads a section with no card as two empty fields', () => {
    const section = doc([''])?.sections[0]
    expect(section).toBeDefined()
    expect(sceneCard(section!)).toEqual({ intention: '', obstacle: '' })
    expect(hasSceneCard(section!)).toBe(false)
  })

  it('writes one field without touching the other', () => {
    const after = setSceneCard(doc(['', '']), 's2', { intention: 'She wants the letter back.' })
    expect(after.sections[1]?.intention).toBe('She wants the letter back.')
    expect(after.sections[1]?.obstacle).toBeUndefined()
    expect(after.sections[0]?.intention).toBeUndefined()
  })

  it('leaves NO residue when a field is blanked', () => {
    const filled = setSceneCard(doc(['']), 's1', { intention: 'x', obstacle: 'y' })
    const cleared = setSceneCard(setSceneCard(filled, 's1', { intention: '  ' }), 's1', {
      obstacle: '',
    })
    expect('intention' in (cleared.sections[0] ?? {})).toBe(false)
    expect('obstacle' in (cleared.sections[0] ?? {})).toBe(false)
  })

  it('is a no-op for an unknown section, and for a write that changes nothing', () => {
    const start = doc([''])
    expect(setSceneCard(start, 'nope', { intention: 'x' })).toBe(start)
    expect(setSceneCard(start, 's1', { intention: '' })).toBe(start)
    const filled = setSceneCard(start, 's1', { obstacle: 'The door is locked.' })
    expect(setSceneCard(filled, 's1', { obstacle: 'The door is locked.' })).toBe(filled)
    expect(hasSceneCard(filled.sections[0]!)).toBe(true)
  })

  it('never mutates the document it is given', () => {
    const start = doc([''])
    setSceneCard(start, 's1', { intention: 'x' })
    expect(start.sections[0]?.intention).toBeUndefined()
  })
})

describe('the ideation engine', () => {
  it('draws the same prompt for the same seed, and something else for another', () => {
    expect(drawPrompt(4)).toEqual(drawPrompt(4))
    expect(drawPrompt(4)).not.toEqual(drawPrompt(5))
  })

  it('draws a prompt for any seed, however silly', () => {
    for (const seed of [0, -1, -999, 1e9, 3.7]) {
      expect(IDEA_PROMPTS).toContainEqual(drawPrompt(seed))
    }
  })

  it('draws three DIFFERENT lenses', () => {
    const lenses = drawLenses(11)
    expect(lenses).toHaveLength(3)
    expect(new Set(lenses.map((l) => l.id)).size).toBe(3)
    expect(drawLenses(11)).toEqual(lenses)
  })

  it('never asks for more lenses than there are', () => {
    expect(drawLenses(0, 99)).toHaveLength(IDEA_LENSES.length)
    expect(drawLenses(0, 0)).toHaveLength(1)
  })

  it('combines one tone with one way of telling, and the two decks do not move in lockstep', () => {
    const first = drawCombination(1)
    expect(COMBINATOR_TONES).toContain(first.tone)
    expect(COMBINATOR_FORMS).toContain(first.form)
    expect(drawCombination(1)).toEqual(first)
    const pairs = new Set(
      Array.from({ length: 12 }, (_, i) => {
        const c = drawCombination(i)
        return `${c.tone}|${c.form}`
      }),
    )
    expect(pairs.size).toBe(12)
  })
})

describe('saved lines', () => {
  const line = (text: string, docId = 'doc-1'): SavedLine =>
    makeSavedLine(
      { text, docId, docTitle: 'A piece', sectionId: 's1', sectionTitle: 'Section 1' },
      '2026-02-01T00:00:00.000Z',
    )

  it('keeps the words verbatim (trimmed) with where they came from', () => {
    const saved = line('  The river remembers.  ')
    expect(saved.text).toBe('The river remembers.')
    expect(saved.docTitle).toBe('A piece')
    expect(saved.sectionId).toBe('s1')
    expect(saved.savedAt).toBe('2026-02-01T00:00:00.000Z')
  })

  it('adds newest first', () => {
    const list = addSavedLine(addSavedLine([], line('one')), line('two'))
    expect(list.map((l) => l.text)).toEqual(['two', 'one'])
  })

  it('will not save the same words twice from the same document', () => {
    const list = addSavedLine([], line('one'))
    expect(addSavedLine(list, line('one'))).toBe(list)
    // …but the same words from ANOTHER document are a different keepsake.
    expect(addSavedLine(list, line('one', 'doc-2'))).toHaveLength(2)
  })

  it('ignores an empty line', () => {
    const list: SavedLine[] = []
    expect(addSavedLine(list, line('   '))).toBe(list)
  })

  it('caps the memory, dropping the oldest', () => {
    let list: SavedLine[] = []
    for (let i = 0; i < MAX_SAVED_LINES + 5; i += 1) list = addSavedLine(list, line(`line ${i}`))
    expect(list).toHaveLength(MAX_SAVED_LINES)
    expect(list[0]?.text).toBe(`line ${MAX_SAVED_LINES + 4}`)
  })

  it('removes by id, and is a no-op for an unknown one', () => {
    const list = addSavedLine([], line('one'))
    expect(removeSavedLine(list, list[0]!.id)).toEqual([])
    expect(removeSavedLine(list, 'nope')).toBe(list)
  })

  describe('gentle resurfacing', () => {
    it('never shows a line from the document you have open', () => {
      const list = [line('here', 'doc-1'), line('elsewhere', 'doc-2')]
      const shown = resurfacedLine(list, { seed: 3, excludeDocId: 'doc-1' })
      expect(shown?.text).toBe('elsewhere')
    })

    it('says nothing at all when there is nothing from elsewhere', () => {
      const list = [line('here', 'doc-1')]
      expect(resurfacedLine(list, { seed: 1, excludeDocId: 'doc-1' })).toBeNull()
      expect(resurfacedLine([], { seed: 1 })).toBeNull()
    })

    it('is deterministic per seed, so "show another" is the only thing that changes it', () => {
      const list = ['a', 'b', 'c', 'd'].map((t) => line(t, 'doc-2'))
      expect(resurfacedLine(list, { seed: 2, excludeDocId: 'doc-1' })).toEqual(
        resurfacedLine(list, { seed: 2, excludeDocId: 'doc-1' }),
      )
      const seen = new Set(
        Array.from(
          { length: 4 },
          (_, i) => resurfacedLine(list, { seed: i, excludeDocId: 'doc-1' })?.text,
        ),
      )
      expect(seen.size).toBe(4)
    })
  })
})

/* ========================================================================== */

describe('questions over a subject', () => {
  it('names every set plainly and credits it in a caption, the same line the templates hold', () => {
    for (const set of IDEA_QUESTION_SETS) {
      expect(set.name.length).toBeGreaterThan(0)
      expect(set.summary.length).toBeGreaterThan(0)
      expect(set.attribution.length).toBeGreaterThan(0)
      // The credit is never smuggled into the name — the ADR 0004 shape.
      expect(set.name).not.toContain('after ')
      expect(set.name).not.toContain('After ')
    }
  })

  it('gives every step a short term and a real question, with ids unique inside the set', () => {
    for (const set of IDEA_QUESTION_SETS) {
      expect(set.steps.length).toBeGreaterThan(1)
      const ids = new Set(set.steps.map((s) => s.id))
      expect(ids.size).toBe(set.steps.length)
      for (const step of set.steps) {
        expect(step.term.length).toBeGreaterThan(0)
        expect(step.question.length).toBeGreaterThan(0)
      }
    }
  })

  /**
   * The vocabulary guard (ADR 0039) parses the STUDIO's sources, not this package's
   * data, so the collision that would actually reach a writer — Burke's first term
   * "Act" meeting the act-structure ruler's own "Act 2" on one screen — is checked
   * here, at the one place the terms are written down.
   */
  it('says the five terms plainly, so none of them collides with a word the studio already uses', () => {
    const fiveTerms = ideaQuestionSet('five-terms')
    expect(fiveTerms).not.toBeNull()
    const terms = fiveTerms?.steps.map((s) => s.term.toLowerCase()) ?? []
    expect(terms).toEqual(['the deed', 'the setting', 'the person', 'the means', 'the reason'])
    for (const set of IDEA_QUESTION_SETS) {
      for (const step of set.steps) {
        expect(step.term.toLowerCase()).not.toMatch(/\bacts?\b/)
        expect(step.term.toLowerCase()).not.toMatch(/\bbeats?\b/)
      }
    }
  })

  it('looks a set up by id and refuses anything this build does not ship', () => {
    expect(ideaQuestionSet('four-questions')?.name).toBe('Four questions on a subject')
    expect(ideaQuestionSet('nope')).toBeNull()
  })

  it('keeps the run order meaningful: the ordered sets are the ones that stop early', () => {
    // Stasis is useless shuffled — you stop at the first question readers would
    // answer differently — and the pre-mortem's first step has to come first.
    expect(ideaQuestionSet('where-the-disagreement-is')?.run).toBe('in-order')
    expect(ideaQuestionSet('already-failed')?.run).toBe('in-order')
    expect(ideaQuestionSet('five-terms')?.run).toBe('in-pairs')
  })

  /**
   * The catalogue is TWO families under two headings (ADR 0180): sets that put
   * questions to the subject, and sets that do something to it. The split is data
   * because the panel reads it; these check it is real and total.
   */
  it('puts every set in a family, and keeps all three families populated', () => {
    for (const set of IDEA_QUESTION_SETS) {
      expect(['ask', 'do', 'work']).toContain(set.family)
    }
    for (const family of ['ask', 'do', 'work'] as const) {
      expect(ideaSetsIn(family).length).toBeGreaterThan(0)
    }
    // The three families are the whole catalogue and never overlap.
    const counted = ideaSetsIn('ask').length + ideaSetsIn('do').length + ideaSetsIn('work').length
    expect(counted).toBe(IDEA_QUESTION_SETS.length)
  })

  it('keeps a family in catalogue order, so the panel never sorts it itself', () => {
    const asked = IDEA_QUESTION_SETS.filter((s) => s.family === 'ask').map((s) => s.id)
    expect(ideaSetsIn('ask').map((s) => s.id)).toEqual(asked)
  })

  /**
   * The six sets ADR 0180 added, each held to the shape its own source has: the
   * checklist is nine changes, the figures are four, the analogies are four, and the
   * three whose order IS the method are ordered.
   */
  it('holds the added sets to the counts and orders their sources give them', () => {
    // The widened catalogue (ADR 0180): each set carries the shape its own source has.
    expect(ideaQuestionSet('the-fourteen-exercises')?.steps).toHaveLength(14)
    expect(ideaQuestionSet('the-nine-cells')?.steps).toHaveLength(9)
    expect(ideaQuestionSet('six-stages')?.steps).toHaveLength(6)
    expect(ideaQuestionSet('trade-devices')?.steps).toHaveLength(4)
    expect(ideaQuestionSet('three-passes')?.steps).toHaveLength(3)
    expect(ideaQuestionSet('eight-in-eight-minutes')?.steps).toHaveLength(3)
    expect(ideaQuestionSet('one-unrelated-thing')?.steps).toHaveLength(3)
    expect(ideaQuestionSet('say-something-impossible')?.steps).toHaveLength(3)
    // The figures grew by the two the Rhetorica ad Herennium adds to the four.
    expect(ideaQuestionSet('old-figures')?.steps).toHaveLength(6)
    // Ordered where the order is the method, a menu where it is not.
    for (const id of ['one-unrelated-thing', 'say-something-impossible', 'six-stages', 'three-passes', 'eight-in-eight-minutes']) {
      expect(ideaQuestionSet(id)?.run).toBe('in-order')
    }
    for (const id of ['the-fourteen-exercises', 'the-nine-cells', 'trade-devices']) {
      expect(ideaQuestionSet(id)?.run).toBe('any-order')
    }
  })

  it('holds the six first-pass sets to the counts and orders their sources give them', () => {
    expect(ideaQuestionSet('nine-alterations')?.steps).toHaveLength(9)
    expect(ideaQuestionSet('four-analogies')?.steps).toHaveLength(4)
    expect(ideaQuestionSet('five-steps')?.steps).toHaveLength(5)
    expect(ideaQuestionSet('the-one-claim')?.steps).toHaveLength(3)
    // Ordered where the order carries the method, a menu where it does not.
    expect(ideaQuestionSet('what-it-is-made-of')?.run).toBe('in-order')
    expect(ideaQuestionSet('five-steps')?.run).toBe('in-order')
    expect(ideaQuestionSet('the-one-claim')?.run).toBe('in-order')
    expect(ideaQuestionSet('nine-alterations')?.run).toBe('any-order')
    expect(ideaQuestionSet('old-figures')?.run).toBe('any-order')
    expect(ideaQuestionSet('four-analogies')?.run).toBe('any-order')
  })

  /**
   * Every set carries a real source in its caption; a set whose credit does not say
   * where it came from is exactly the anonymous card ADR 0165 rejected. The six sets
   * ADR 0180 added all come from a dated book, so their captions are held to naming
   * the year — the five older sets name a tradition or a person the corpus could not
   * pin to one year, and are held only to carrying a real credit.
   */
  it('credits every set to a source, and dates the six whose source has a date', () => {
    for (const set of IDEA_QUESTION_SETS) {
      expect(set.attribution.length).toBeGreaterThan(20)
      expect(set.attribution).not.toBe(set.name)
    }
    const dated = [
      'nine-alterations',
      'four-analogies',
      'what-it-is-made-of',
      'five-steps',
      'the-one-claim',
      'the-nine-cells',
      'one-unrelated-thing',
      'say-something-impossible',
      'six-stages',
      'three-passes',
      'eight-in-eight-minutes',
      'trade-devices',
    ]
    for (const id of dated) {
      expect(ideaQuestionSet(id)?.attribution).toMatch(/\b(19|20)\d{2}\b/)
    }
    // The figures have no single year; their caption names the two authors instead.
    expect(ideaQuestionSet('old-figures')?.attribution).toContain('Aristotle')
  })

  describe('the same-deck combinator', () => {
    it('gives every unordered pairing once, which is ten for five terms', () => {
      const steps = ideaQuestionSet('five-terms')?.steps ?? []
      const pairs = stepPairs(steps)
      expect(pairs).toHaveLength(10)
      const seen = new Set(pairs.map(([a, b]) => `${a.id}|${b.id}`))
      expect(seen.size).toBe(10)
      // Never a term paired with itself, and never the same two in the other order.
      for (const [a, b] of pairs) {
        expect(a.id).not.toBe(b.id)
        expect(seen.has(`${b.id}|${a.id}`)).toBe(false)
      }
    })

    it('is stable in order, so the same seed keeps showing the same pair', () => {
      const steps = ideaQuestionSet('five-terms')?.steps ?? []
      expect(drawPair(steps, 3)).toEqual(drawPair(steps, 3))
      expect(drawPair(steps, 3)).not.toEqual(drawPair(steps, 4))
    })

    it('reaches every pairing as the seed walks, and survives a nonsense seed', () => {
      const steps = ideaQuestionSet('five-terms')?.steps ?? []
      const reached = new Set(
        Array.from({ length: 10 }, (_, i) => drawPair(steps, i)).map(
          (pair) => `${pair?.[0].id}|${pair?.[1].id}`,
        ),
      )
      expect(reached.size).toBe(10)
      expect(drawPair(steps, -7)).not.toBeNull()
      expect(drawPair(steps, 10 ** 12)).not.toBeNull()
    })

    it('has nothing to pair when there is nothing, or only one thing', () => {
      expect(stepPairs([])).toEqual([])
      expect(drawPair([], 1)).toBeNull()
      expect(drawPair([{ id: 'a', term: 'A', question: 'A?' }], 1)).toBeNull()
    })
  })
})

describe('the memory scoped to the slot in hand (ADR 0194)', () => {
  const line = (id: string, text: string, sectionTitle: string, docId = 'other'): SavedLine => ({
    id,
    text,
    docId,
    docTitle: 'An older piece',
    sectionId: null,
    sectionTitle,
    savedAt: '2026-09-01T00:00:00.000Z',
  })
  const options: SectionOptions[] = [
    {
      anchorId: 'anc-1',
      sectionId: 's1',
      slot: 'Proposition',
      current: null,
      alsoConsidered: [
        { id: 'take-2', anchorId: 'anc-1', text: 'a version set aside', preview: 'a version set aside', name: 'The plain one', note: '', createdAt: '2026-09-02T00:00:00.000Z', state: 'kept' },
        { id: 'take-3', anchorId: 'anc-1', text: 'a version killed', preview: 'a version killed', name: '', note: '', createdAt: '2026-09-03T00:00:00.000Z', state: 'cut' },
      ],
    },
  ]

  it('draws the slot’s own lines and the versions filed against it, kept and cut alike', () => {
    const pool = slotMemory({
      lines: [line('l1', 'an older proposition', 'Proposition'), line('l2', 'a proof', 'Proof')],
      options,
      slot: 'Proposition',
    })
    expect(pool.map((p) => p.text)).toEqual(['an older proposition', 'a version set aside', 'a version killed'])
    // Named where the writer named it, and plainly described where they did not.
    expect(pool[1]?.from).toBe('The plain one')
    expect(pool[2]?.from).toBe('Set aside here')
  })

  it('takes lines from the piece in hand too — the ambient rule inverts on a slot', () => {
    const pool = slotMemory({
      lines: [line('l1', 'this job’s own proposition', 'Proposition', 'open-doc')],
      options: [],
      slot: 'Proposition',
    })
    expect(pool.map((p) => p.id)).toEqual(['l1'])
  })

  it('never offers back the words already on the page, and never the same words twice', () => {
    const pool = slotMemory({
      lines: [line('l1', 'a version set aside', 'Proposition'), line('l2', 'what is live', 'Proposition')],
      options,
      slot: 'Proposition',
      liveText: '  what is live  ',
    })
    expect(pool.map((p) => p.text)).toEqual(['a version set aside', 'a version killed'])
  })

  it('matches the slot by name, ignoring case and stray space, and never on a blank one', () => {
    expect(slotMemory({ lines: [line('l1', 'x', 'Proposition')], options: [], slot: '  proposition ' })).toHaveLength(1)
    expect(slotMemory({ lines: [line('l1', 'x', '')], options: [], slot: '' })).toHaveLength(0)
  })

  it('picks one deterministically from a seed, and nothing at all from an empty pool', () => {
    const pool = slotMemory({ lines: [line('l1', 'a', 'Proposition'), line('l2', 'b', 'Proposition')], options: [], slot: 'Proposition' })
    expect(resurfacedFrom(pool, 4)).toBe(resurfacedFrom(pool, 4))
    expect(resurfacedFrom([], 4)).toBeNull()
  })
})
