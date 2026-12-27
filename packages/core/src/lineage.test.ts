import { describe, expect, it } from 'vitest'
import {
  duplicateDocument,
  type MaterialItem,
  type Section,
  type StudioDocument,
} from './document'
import {
  addLink,
  documentLinks,
  hasLink,
  linkedMaterialsFor,
  linkedSectionsFor,
  linkMaterialToSection,
  linksForMaterial,
  linksForSection,
  makeLink,
  materialUsageForDocument,
  matchPastedText,
  PASTE_MIN_CHARS,
  removeLink,
  unlinkFromDocument,
  type Lineage,
} from './lineage'
import { remapLineage } from './newIds'
import { coverageForDocument } from './sectionCoverage'

/** A deterministic id source: L1, L2, L3, … in call order. */
function counter(prefix = 'L'): () => string {
  let n = 0
  return () => `${prefix}${(n += 1)}`
}

const NOW = '2026-08-12T10:00:00.000Z'

function stamp(id: string, note?: string) {
  return note === undefined ? { id, now: NOW } : { id, now: NOW, note }
}

function section(id: string, title: string, body = ''): Section {
  return { id, title, body }
}

function material(id: string, title: string, body: string): MaterialItem {
  return { id, title, sources: [], body }
}

/** Two sections, two materials, nothing linked yet. */
function doc(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'd1',
    title: 'A piece',
    formatId: 'essay',
    status: 'draft',
    sections: [section('s1', 'Hook', 'The opening.'), section('s2', 'Middle', 'The middle.')],
    materials: [
      material('m1', 'The report', 'Rainfall fell by a third across the delta last year.'),
      material('m2', 'An interview', 'She said the pumps had not run since the spring.'),
    ],
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

describe('the link list', () => {
  it('reads a document with no links as none', () => {
    expect(documentLinks(doc())).toEqual([])
  })

  it('links a pair once — a repeat is a no-op that keeps the same array', () => {
    const first = addLink([], makeLink('m1', 's1', stamp('L1')))
    expect(first).toHaveLength(1)
    const again = addLink(first, makeLink('m1', 's1', stamp('L2')))
    expect(again).toBe(first)
    expect(hasLink(first, 'm1', 's1')).toBe(true)
    expect(hasLink(first, 'm1', 's2')).toBe(false)
  })

  it('keeps an optional note, and stores no key when there is none', () => {
    expect(makeLink('m1', 's1', stamp('L1'))).toEqual({
      id: 'L1',
      materialId: 'm1',
      sectionId: 's1',
      createdAt: NOW,
    })
    expect(makeLink('m1', 's1', stamp('L1', 'the rainfall figure')).note).toBe(
      'the rainfall figure',
    )
  })

  it('reads both directions of the join', () => {
    const links = [
      makeLink('m1', 's1', stamp('L1')),
      makeLink('m2', 's1', stamp('L2')),
      makeLink('m1', 's2', stamp('L3')),
    ]
    expect(linksForSection(links, 's1').map((l) => l.id)).toEqual(['L1', 'L2'])
    expect(linksForMaterial(links, 'm1').map((l) => l.id)).toEqual(['L1', 'L3'])
    expect(linksForSection(links, 'nope')).toEqual([])
  })

  it('removes one link, and no-ops on an unknown id', () => {
    const links = [makeLink('m1', 's1', stamp('L1')), makeLink('m2', 's2', stamp('L2'))]
    expect(removeLink(links, 'L1').map((l) => l.id)).toEqual(['L2'])
    expect(removeLink(links, 'nope')).toBe(links)
  })
})

describe('linking on a document', () => {
  it('adds the link and leaves the input untouched', () => {
    const before = doc()
    const after = linkMaterialToSection(before, 'm1', 's1', stamp('L1'))
    expect(after).not.toBe(before)
    expect(before.links).toBeUndefined()
    expect(after.links).toEqual([{ id: 'L1', materialId: 'm1', sectionId: 's1', createdAt: NOW }])
  })

  it('refuses a link whose material or section is not in this document', () => {
    const before = doc()
    expect(linkMaterialToSection(before, 'gone', 's1', stamp('L1'))).toBe(before)
    expect(linkMaterialToSection(before, 'm1', 'gone', stamp('L1'))).toBe(before)
  })

  it('no-ops (same reference) when the pair is already linked', () => {
    const once = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    expect(linkMaterialToSection(once, 'm1', 's1', stamp('L2'))).toBe(once)
  })

  it('unlinks by id, and no-ops on an unknown one', () => {
    const linked = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    expect(unlinkFromDocument(linked, 'L1').links).toEqual([])
    expect(unlinkFromDocument(linked, 'nope')).toBe(linked)
  })
})

describe('reading links against the live document', () => {
  it('resolves a section to its materials, and a material to its sections', () => {
    let d = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    d = linkMaterialToSection(d, 'm2', 's1', stamp('L2'))
    d = linkMaterialToSection(d, 'm1', 's2', stamp('L3'))
    expect(linkedMaterialsFor(d, 's1').map((m) => m.id)).toEqual(['m1', 'm2'])
    expect(linkedSectionsFor(d, 'm1').map((s) => s.id)).toEqual(['s1', 's2'])
    expect(linkedMaterialsFor(d, 'nope')).toEqual([])
  })

  it('shows nothing for a link whose other end is gone — but never prunes it', () => {
    const linked = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    // The section is removed (it is sitting in the Cuts tray, and can come back).
    const without: StudioDocument = { ...linked, sections: linked.sections.slice(1) }
    expect(linkedSectionsFor(without, 'm1')).toEqual([])
    expect(without.links).toHaveLength(1)
    // Put it back and the link is live again — nothing had to be re-made.
    const restored: StudioDocument = { ...without, sections: linked.sections }
    expect(linkedSectionsFor(restored, 'm1').map((s) => s.id)).toEqual(['s1'])
  })
})

describe('coverageForDocument', () => {
  it('unions attached exact passage links with coarse links without double counting', () => {
    const d = doc({
      links: [{ id: 'L1', materialId: 'm1', sectionId: 's1', createdAt: NOW }],
      passageLinks: [{
        id: 'P1', createdAt: NOW,
        material: { id: 'PM', materialId: 'm1', start: 0, end: 4, quote: 'Rain', prefix: '', suffix: 'fall fell', state: 'attached' },
        manuscript: { id: 'PS', sectionId: 's1', start: 0, end: 4, quote: 'Body', prefix: '', suffix: ' one', state: 'attached' },
      }],
    })
    expect(coverageForDocument(d).sections[0]?.materialIds).toEqual(['m1'])
    const detached = { ...d, passageLinks: [{ ...d.passageLinks![0]!, material: { ...d.passageLinks![0]!.material, state: 'detached' as const } }], links: [] }
    expect(coverageForDocument(detached).sections[0]?.linked).toBe(false)
  })
  it('lists every section, whether or not anything is linked to it', () => {
    const coverage = coverageForDocument(doc())
    expect(coverage.sections.map((s) => s.sectionId)).toEqual(['s1', 's2'])
    expect(coverage.sections.every((s) => s.linked === false)).toBe(true)
    expect(coverage).toMatchObject({ linked: 0, unlinked: 2 })
  })

  it('counts each material once per section and reports both totals', () => {
    let d = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    d = linkMaterialToSection(d, 'm2', 's1', stamp('L2'))
    const coverage = coverageForDocument(d)
    expect(coverage.sections[0]).toMatchObject({
      sectionId: 's1',
      materialIds: ['m1', 'm2'],
      linked: true,
    })
    expect(coverage.sections[1]).toMatchObject({ sectionId: 's2', materialIds: [], linked: false })
    expect(coverage).toMatchObject({ linked: 1, unlinked: 1 })
  })

  it('ignores a link whose material has been deleted', () => {
    const linked = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    const without: StudioDocument = { ...linked, materials: (linked.materials ?? []).slice(1) }
    expect(coverageForDocument(without)).toMatchObject({ linked: 0, unlinked: 2 })
  })

  it('carries the section role through for the lens marker', () => {
    const d = doc({ sections: [{ id: 's1', role: 'hook', title: 'Hook', body: '' }] })
    expect(coverageForDocument(d).sections[0]?.role).toBe('hook')
  })
})

describe('matchPastedText (the silent capture on paste)', () => {
  const materials = [
    material('m1', 'The report', 'Rainfall fell by a third across the delta last year, the report found.'),
    material('m2', 'An interview', 'She said the pumps had not run since the spring of that year.'),
  ]

  it('recognises a fragment copied out of a long source', () => {
    const match = matchPastedText(materials, 'Rainfall fell by a third across the delta')
    expect(match).toMatchObject({ materialId: 'm1', how: 'contained' })
  })

  it('shrugs off case and spacing', () => {
    const match = matchPastedText(materials, '  rainfall   FELL by a third across the delta  ')
    expect(match?.materialId).toBe('m1')
  })

  it('recognises a whole short source that was tidied as it landed', () => {
    const match = matchPastedText(materials, 'She said the pumps had not run since spring that year.')
    expect(match).toMatchObject({ materialId: 'm2', how: 'similar' })
  })

  it('links nothing for text that came from somewhere else', () => {
    expect(
      matchPastedText(materials, 'The ministry announced a new canal programme this morning.'),
    ).toBeNull()
  })

  it('links nothing for a paste too short to prove anything', () => {
    const short = 'the delta'
    expect(short.length).toBeLessThan(PASTE_MIN_CHARS)
    expect(matchPastedText(materials, short)).toBeNull()
  })

  it('ignores a material with no text in it', () => {
    expect(matchPastedText([material('m3', 'Empty', '   ')], 'anything at all, at some length')).toBeNull()
  })

  it('prefers the source that actually holds the words over a merely similar one', () => {
    const pasted = 'the pumps had not run since the spring'
    const both = [
      material('long', 'A long echo', 'She said the pumps had not run since the spring of that year, roughly.'),
      material('exact', 'The quote', 'the pumps had not run since the spring'),
    ]
    // Both CONTAIN it, so the tighter (more specific) source wins.
    expect(matchPastedText(both, pasted)?.materialId).toBe('exact')
    // And a containing source beats a merely similar one, whatever the scores.
    const mixed = [
      material('similar', 'Close', 'the pumps have not run since spring'),
      material('holds', 'Holds it', 'She said the pumps had not run since the spring, she added.'),
    ]
    expect(matchPastedText(mixed, pasted)).toMatchObject({ materialId: 'holds', how: 'contained' })
  })
})

describe('remapLineage', () => {
  it('re-points sections and link ids, and leaves the material end alone', () => {
    const links: Lineage[] = [makeLink('m1', 's1', stamp('L1')), makeLink('m2', 's2', stamp('L2'))]
    const sectionMap = new Map([
      ['s1', 'new-s1'],
      ['s2', 'new-s2'],
    ])
    const mint = counter('N')
    const out = remapLineage(links, (id) => sectionMap.get(id) ?? id, () => mint())
    expect(out).toEqual([
      { id: 'N1', materialId: 'm1', sectionId: 'new-s1', createdAt: NOW },
      { id: 'N2', materialId: 'm2', sectionId: 'new-s2', createdAt: NOW },
    ])
  })
})

describe('duplicateDocument carries the links', () => {
  it('re-points every link at the copy’s own sections, with fresh link ids', () => {
    const linked = linkMaterialToSection(doc(), 'm1', 's2', stamp('L1'))
    const sectionId = counter('c')
    const copy = duplicateDocument(linked, {
      now: '2026-08-13T10:00:00.000Z',
      id: 'd2',
      sectionId,
      linkId: counter('k'),
      ownedId: counter('m-copy-'),
    })
    expect(copy.links).toEqual([
      { id: 'k1', materialId: 'm-copy-1', sectionId: 'c2', createdAt: NOW },
    ])
    // The copy's own second section IS 'c2', so the link resolves inside the copy.
    expect(linkedSectionsFor(copy, 'm-copy-1').map((s) => s.title)).toEqual(['Middle'])
    // …and the original is untouched.
    expect(linked.links?.[0]?.sectionId).toBe('s2')
  })

  it('leaves no links key on a copy of a document that has none', () => {
    const copy = duplicateDocument(doc(), {
      now: NOW,
      id: 'd2',
      sectionId: counter('c'),
      linkId: counter('k'),
    })
    expect('links' in copy).toBe(false)
  })
})

describe('materialUsageForDocument (the other half of coverage)', () => {
  it('counts a source as used through a coarse link OR an attached exact link, once', () => {
    const d = doc({
      links: [{ id: 'L1', materialId: 'm1', sectionId: 's1', createdAt: NOW }],
      passageLinks: [{
        id: 'P1', createdAt: NOW,
        material: { id: 'PM', materialId: 'm1', start: 0, end: 4, quote: 'Rain', prefix: '', suffix: 'fall fell', state: 'attached' },
        manuscript: { id: 'PS', sectionId: 's1', start: 0, end: 4, quote: 'Body', prefix: '', suffix: ' one', state: 'attached' },
      }],
    })
    const usage = materialUsageForDocument(d)
    expect(usage.materials[0]).toMatchObject({ materialId: 'm1', used: true, sectionIds: ['s1'] })
    expect(usage).toMatchObject({ used: 1, unused: 1 })
  })

  it('lists every source, in the document’s own order, whether used or not', () => {
    const usage = materialUsageForDocument(doc())
    expect(usage.materials.map((m) => m.materialId)).toEqual(['m1', 'm2'])
    expect(usage.materials.every((m) => m.used === false)).toBe(true)
    expect(usage).toMatchObject({ used: 0, unused: 2 })
  })

  it('does not count a link into a section that is no longer in the document', () => {
    const linked = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    const cut: StudioDocument = { ...linked, sections: linked.sections.filter((s) => s.id !== 's1') }
    expect(materialUsageForDocument(cut).materials[0]).toMatchObject({ used: false, sectionIds: [] })
    // Nothing was pruned — the link is still on the document and comes back with its section.
    expect(documentLinks(cut)).toHaveLength(1)
  })

  it('does not count a half-detached exact link — both ends have to hold', () => {
    const d = doc({
      passageLinks: [{
        id: 'P1', createdAt: NOW,
        material: { id: 'PM', materialId: 'm1', start: 0, end: 4, quote: 'Rain', prefix: '', suffix: '', state: 'detached' },
        manuscript: { id: 'PS', sectionId: 's1', start: 0, end: 4, quote: 'Body', prefix: '', suffix: '', state: 'attached' },
      }],
    })
    expect(materialUsageForDocument(d)).toMatchObject({ used: 0, unused: 2 })
  })

  it('agrees with coverage about the same links, read from the other end', () => {
    let d = linkMaterialToSection(doc(), 'm1', 's1', stamp('L1'))
    d = linkMaterialToSection(d, 'm2', 's2', stamp('L2'))
    expect(coverageForDocument(d)).toMatchObject({ linked: 2, unlinked: 0 })
    expect(materialUsageForDocument(d)).toMatchObject({ used: 2, unused: 0 })
  })
})
