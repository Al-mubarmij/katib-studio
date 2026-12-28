import { describe, expect, it } from 'vitest'
import { createDocument, type Section } from './document'
import { withStructureIn } from './documentInLanguage'
import { roleWordIn, seedStructure, type FormatStructure } from './structureInLanguage'
import type { Format } from './types'

/**
 * A LANGUAGE'S OWN STRUCTURE, NOT THE ENGLISH ONE WITH ITS WORDS SWAPPED (ADR 0243 §2).
 *
 * The fixture language is `qaa`, BCP 47's private-use range, and its parts have made-up
 * names on purpose: the Arabic structure is the owner's to choose, and a test is no place
 * to propose one (the real Arabic parts are the pack's, `formats.ts`). What is proved is the
 * mechanism: its own count, its own names, a part with no English job, a part the writer
 * names, and every role still found where the features look for it.
 */
const FORMAT: FormatStructure = {
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1 },
    { role: 'context', label: 'Context' },
    { role: 'payoff', label: 'Payoff beat' },
    { role: 'sponsor', label: 'Sponsor read', seed: false },
    { role: 'cta', label: 'CTA', labels: { qaa: 'Delivery word' }, max: 1 },
  ],
  structureIn: {
    qaa: [{ title: 'Greeting' }, { role: 'hook', title: 'Opening' }, { role: 'payoff', title: '' }, { role: 'cta', title: 'Close' }],
  },
}

let next = 0
const mint = () => `new-${++next}`
const shape = (sections: readonly Section[]) => sections.map((section) => [section.role ?? null, section.title])

describe('a document starts from its language\'s own structure', () => {
  it('seeds that language\'s parts, in its order and under its names', () => {
    expect(seedStructure(FORMAT, 'qaa')).toEqual(FORMAT.structureIn!.qaa)
    const doc = createDocument({ ...(FORMAT as Format), id: 'f', label: 'F' } as Format, { language: 'qaa' })
    expect(shape(doc.sections)).toEqual([
      [null, 'Greeting'],
      ['hook', 'Opening'],
      ['payoff', ''],
      ['cta', 'Close'],
    ])
  })

  it('seeds the pack\'s own structure for a language with none, and never from the delivery\'s words', () => {
    const own = [
      { role: 'hook', title: 'Hook' },
      { role: 'context', title: 'Context' },
      { role: 'payoff', title: 'Payoff beat' },
      { role: 'cta', title: 'CTA' },
    ]
    expect(seedStructure(FORMAT, null)).toEqual(own)
    expect(seedStructure(FORMAT, 'ar')).toEqual(own)
    // `labels` is the delivery's word (ADR 0219): it names a handed-off section, never seeds one.
    expect(seedStructure(FORMAT, 'qaa').map((part) => part.title)).not.toContain('Delivery word')
  })

  it('names a role on the page by its part in the language, else by the pack\'s own label', () => {
    expect(roleWordIn(FORMAT, 'hook', 'qaa')).toBe('Opening')
    expect(roleWordIn(FORMAT, 'hook', 'ar')).toBe('Hook')
    expect(roleWordIn(FORMAT, 'hook', null)).toBe('Hook')
    expect(roleWordIn(FORMAT, 'nothing', 'qaa')).toBeNull()
  })

  it('gives no word on the page to a role the language names no part for, never the English one', () => {
    // A part the writer titles by what it says.
    expect(roleWordIn(FORMAT, 'payoff', 'qaa')).toBe('')
    // A job the language's piece has no part for, still one the writer can give a section.
    expect(roleWordIn(FORMAT, 'context', 'qaa')).toBe('')
    expect(roleWordIn(FORMAT, 'sponsor', 'qaa')).toBe('')
  })
})

describe('setting a project\'s language reshapes only what the studio seeded', () => {
  const seeded = (language: string | null) =>
    ({
      sections: seedStructure(FORMAT, language).map((part, index) => ({
        id: `s${index}`,
        ...(part.role === undefined ? {} : { role: part.role }),
        title: part.title,
        body: '',
      })),
    }) as { sections: Section[] }

  it('gives an untouched document the language\'s structure whole, keeping each job\'s id', () => {
    const doc = seeded(null)
    const moved = withStructureIn(doc, FORMAT, 'qaa', mint)
    expect(shape(moved.sections)).toEqual([
      [null, 'Greeting'],
      ['hook', 'Opening'],
      ['payoff', ''],
      ['cta', 'Close'],
    ])
    const idOf = (sections: readonly Section[], role: string) => sections.find((section) => section.role === role)?.id
    expect(idOf(moved.sections, 'hook')).toBe(idOf(doc.sections, 'hook'))
    expect(idOf(moved.sections, 'cta')).toBe(idOf(doc.sections, 'cta'))
    // And back: the pack's own structure, from the language's.
    expect(shape(withStructureIn(moved, FORMAT, null, mint).sections)).toEqual(shape(doc.sections))
  })

  it('returns the same document when there is nothing to change', () => {
    const doc = seeded(null)
    expect(withStructureIn(doc, FORMAT, null, mint)).toBe(doc)
    expect(withStructureIn(doc, FORMAT, 'ar', mint)).toBe(doc)
  })

  it('keeps the shape of a document the writer has started, and renames only the studio\'s names', () => {
    const doc = seeded(null)
    doc.sections[1] = { ...doc.sections[1]!, body: 'The writer began here.' }
    doc.sections[0] = { ...doc.sections[0]!, title: 'Why it blew up' }
    const moved = withStructureIn(doc, FORMAT, 'qaa', mint)
    // The studio's English words leave where the language has none; those headings wait
    // for the writer's title, and every role stays where it was.
    expect(shape(moved.sections)).toEqual([
      ['hook', 'Why it blew up'],
      ['context', ''],
      ['payoff', ''],
      ['cta', 'Close'],
    ])
    expect(moved.sections[1]!.body).toBe('The writer began here.')
    // And back: an empty heading is the writer's to fill, so it is never filled for them.
    expect(shape(withStructureIn(moved, FORMAT, null, mint).sections)).toEqual([
      ['hook', 'Why it blew up'],
      ['context', ''],
      ['payoff', ''],
      ['cta', 'CTA'],
    ])
  })

  it("knows a heading a part starts with where it is not the role's word, and leaves the language's own alone", () => {
    // An Arabic sales page opens on the problem, and the word for that part's job is the opening.
    const format = {
      ...FORMAT,
      structureIn: { qaa: [{ role: 'hook', title: 'The problem', word: 'Opening' }, { role: 'payoff', title: 'The answer', word: '' }] },
    }
    const doc = {
      sections: [
        { id: 'a', role: 'hook', title: 'The problem', body: 'The writer began here.' },
        { id: 'b', role: 'payoff', title: 'The answer', body: '' },
        { id: 'c', role: 'payoff', title: 'What it did for Rana', body: '' },
      ],
    } as { sections: Section[] }
    expect(withStructureIn(doc, format, 'qaa', mint)).toBe(doc)
    const english = withStructureIn(doc, format, null, mint)
    expect(shape(english.sections)).toEqual([['hook', 'Hook'], ['payoff', 'Payoff beat'], ['payoff', 'What it did for Rana']])
    expect(shape(withStructureIn(english, format, 'qaa', mint).sections)).toEqual([['hook', 'Opening'], ['payoff', ''], ['payoff', 'What it did for Rana']])
  })

  it('treats a section something else points at as started, so nothing is left pointing at nothing', () => {
    const doc = { ...seeded(null), comments: [{ sectionId: 's1' }] }
    const moved = withStructureIn(doc, FORMAT, 'qaa', mint)
    expect(moved.sections.map((section) => section.id)).toEqual(['s0', 's1', 's2', 's3'])
  })
})
