/** What was found, put into a piece and into another project (ADR 0261). */
import { describe, expect, it } from 'vitest'
import { createDocument, type StudioDocument } from '@katib/core'
import { formatFor } from '@katib/packs'
import { copyOf } from './copyOf'
import { withProof, type Found } from './withProof'

const FOUND: Found = {
  sentence: 'Most will tell you the price.',
  proof: { title: '3 of 4, 26 Dec 2026', body: 'Does it say the price?\n3 of 4', proof: 'qn' },
  on: { start: 23, end: 29 },
}
const piece = (bodies: string[], more: Partial<StudioDocument> = {}): StudioDocument => ({
  ...createDocument(formatFor('format.youtube-longform'), { title: 'Script' }),
  sections: bodies.map((body, at) => ({ id: `s${at}`, title: `Part ${at}`, role: null, body })) as unknown as StudioDocument['sections'],
  ...more,
})

describe('a sentence put into a piece', () => {
  it('stands in the first part, with what it rests on among the materials and the two linked', () => {
    const landed = withProof(piece(['', '']), FOUND)!
    const { doc } = landed
    expect(doc.sections.map(({ body }) => body)).toEqual([FOUND.sentence, ''])
    expect(doc.materials).toEqual([expect.objectContaining({ ...FOUND.proof, id: landed.materialId })])
    const [link] = doc.passageLinks!
    expect(link!.manuscript).toMatchObject({ sectionId: 's0', quote: FOUND.sentence, state: 'attached' })
    expect(link!.material).toMatchObject({ materialId: landed.materialId, quote: '3 of 4', state: 'attached' })
  })

  it('goes after what the part says already, in a paragraph of its own', () => {
    const landed = withProof(piece(['Good evening.\n']), FOUND)!
    expect(landed.doc.sections[0]!.body).toBe(`Good evening.\n\n${FOUND.sentence}`)
    expect(landed.doc.sections[0]!.body.slice(landed.start, landed.end)).toBe(FOUND.sentence)
  })

  it('leaves alone a first part that is the show’s', () => {
    const landed = withProof(piece(['The show’s own opening', ''], { sectionLinks: { s0: 'template' } as unknown as StudioDocument['sectionLinks'] }), FOUND)!
    expect(landed.sectionId).toBe('s1')
    expect(landed.doc.sections[0]!.body).toBe('The show’s own opening')
  })

  it('put in twice, rests on one material', () => {
    const once = withProof(piece(['']), FOUND)!
    const twice = withProof(once.doc, FOUND)!
    expect(twice.materialId).toBe(once.materialId)
    expect(twice.doc.materials).toHaveLength(1)
    expect(twice.doc.passageLinks).toHaveLength(2)
  })
})

describe('a copy for another project', () => {
  const count: StudioDocument = {
    ...createDocument(formatFor('format.count'), { title: 'Does it say the price?' }),
    sections: [{ id: 'sentence', title: '', role: null, body: 'Most will.' }] as unknown as StudioDocument['sections'],
    piles: [{ id: 'p', name: 'Flats', day: '2026-12-26' }, { id: 'q', name: 'Cars', follows: 'p' }],
    counted: [
      { id: '1', pile: 'p', text: 'a', answer: 'yes', apart: ['3'] },
      { id: '2', pile: 'p', text: 'b', answer: 'yes', sameAs: '1' },
      { id: '3', pile: 'q', text: 'c' },
    ],
    materials: [{ id: 'm', title: 'Kept', body: '', sources: [] }],
  }
  const made = { ...createDocument(formatFor('format.count'), { title: 'New' }), projectId: 'other' }
  const copy = copyOf(count, made)

  it('is a document of its own, there, with the same words and answers', () => {
    expect([copy.id, copy.projectId, copy.title]).toEqual([made.id, 'other', count.title])
    expect(copy.sections[0]!.body).toBe('Most will.')
    expect(copy.piles!.map(({ name, day }) => [name, day])).toEqual([['Flats', '2026-12-26'], ['Cars', undefined]])
    expect(copy.counted!.map(({ text, answer }) => [text, answer])).toEqual([['a', 'yes'], ['b', 'yes'], ['c', undefined]])
    expect(copy.materials ?? []).toEqual([])
  })

  it('has ids of its own, and each still points where it did', () => {
    const was = JSON.stringify([count.sections, count.piles, count.counted]).match(/"(sentence|p|q|1|2|3)"/g)!
    expect(was.length).toBeGreaterThan(8)
    expect(JSON.stringify([copy.sections, copy.piles, copy.counted])).not.toMatch(/"(sentence|p|q|1|2|3)"/)
    const [p, q] = copy.piles!
    const [a, b, c] = copy.counted!
    expect(q!.follows).toBe(p!.id)
    expect([a!.pile, b!.pile, c!.pile]).toEqual([p!.id, p!.id, q!.id])
    expect(b!.sameAs).toBe(a!.id)
    expect(a!.apart).toEqual([c!.id])
  })
})
