import { describe, expect, it } from 'vitest'
import {
  addRangeComment,
  duplicateDocument,
  materialPassageLinkIntegrity,
  passageLinksForMaterial,
  passageLinksForSection,
  restorePassageLinks,
  updateSection,
  type StudioDocument,
} from './document'
import { addMaterialPassageLink, markPassage, reattachMaterialPassageEndpoint, removeMaterialPassageLink, updateMaterial } from './materialActs'
import { markedPassageIntegrity } from './ktb'
import { insertPassageIntoSection } from './exactQuotes'
import { removeMaterial } from './materialRemoval'
import { toMarkdown, toPlainText } from './textExports'
import { parseKtb, serializeKtb } from './ktb'
import { createProject } from './project'

const NOW = '2026-08-13T00:00:00.000Z'
const doc = (): StudioDocument => ({
  id: 'd', title: 'T', formatId: 'long', status: 'draft', createdAt: NOW, updatedAt: NOW,
  materials: [{ id: 'm', title: 'Report', sources: [{ id: 's1', text: 'url' }], body: 'قبل rainfall fell by a third بعد' }],
  sections: [{ id: 's', title: 'Opening', body: 'We know rainfall fell by a third today.' }],
})

function add(source = doc(), sourceStart = 4, sourceEnd = 28, manuscriptStart = 8, manuscriptEnd = 32, suffix = '') {
  return addMaterialPassageLink(source, 'm', sourceStart, sourceEnd, 's', manuscriptStart, manuscriptEnd, {
    linkId: `link${suffix}`, materialAnchorId: `ma${suffix}`, manuscriptAnchorId: `sa${suffix}`, now: NOW,
  })
}

describe('exact Material passage links', () => {
  it('adds, queries and removes one link without changing either text', () => {
    const source = doc()
    const linked = add(source)
    expect(linked.materials).toEqual(source.materials)
    expect(linked.sections).toEqual(source.sections)
    expect(passageLinksForMaterial(linked, 'm')).toHaveLength(1)
    expect(passageLinksForSection(linked, 's')).toHaveLength(1)
    expect(materialPassageLinkIntegrity(linked)).toEqual([])
    expect(removeMaterialPassageLink(linked, 'link').passageLinks).toBeUndefined()
  })

  it('allows distinct passages for one pair and refuses an exact duplicate', () => {
    const once = add()
    expect(addMaterialPassageLink(once, 'm', 4, 28, 's', 8, 32, {
      linkId: 'another', materialAnchorId: 'another-m', manuscriptAnchorId: 'another-s', now: NOW,
    })).toBe(once)
    const twice = add(once, 11, 19, 15, 23, '-2')
    expect(twice.passageLinks).toHaveLength(2)
  })

  it('reanchors both endpoints independently and detaches conservatively', () => {
    const linked = add()
    const sourceShifted = updateMaterial(linked, 'm', { body: 'NEW قبل rainfall fell by a third بعد' })
    expect(sourceShifted.passageLinks?.[0]?.material).toMatchObject({ start: 8, state: 'attached' })
    expect(sourceShifted.passageLinks?.[0]?.manuscript.state).toBe('attached')
    const manuscriptGone = updateSection(sourceShifted, 's', { body: 'Completely different.' })
    expect(manuscriptGone.passageLinks?.[0]?.manuscript.state).toBe('detached')
    expect(manuscriptGone.passageLinks?.[0]?.material.state).toBe('attached')
  })

  it('manually re-pins only to the same owner and preserves anchor identity', () => {
    const gone = updateSection(add(), 's', { body: 'New rainfall fact.' })
    const wrong = reattachMaterialPassageEndpoint(gone, 'link', 'manuscript', 'other', 4, 12)
    expect(wrong).toBe(gone)
    const pinned = reattachMaterialPassageEndpoint(gone, 'link', 'manuscript', 's', 4, 12)
    expect(pinned.passageLinks?.[0]?.manuscript).toMatchObject({ id: 'sa', quote: 'rainfall', state: 'attached' })
  })

  it('handles combining marks and emoji without split ranges', () => {
    const source = doc()
    source.materials![0]!.body = 'e\u0301 👩🏽‍💻 evidence here'
    source.sections[0]!.body = 'Use e\u0301 👩🏽‍💻 evidence here.'
    expect(addMaterialPassageLink(source, 'm', 0, 1, 's', 4, 6, {
      linkId: 'bad', materialAnchorId: 'bad-m', manuscriptAnchorId: 'bad-s', now: NOW,
    })).toBe(source)
    const linked = addMaterialPassageLink(source, 'm', 0, 10, 's', 4, 14, {
      linkId: 'unicode', materialAnchorId: 'unicode-m', manuscriptAnchorId: 'unicode-s', now: NOW,
    })
    expect(linked.passageLinks?.[0]?.material.quote).toBe('e\u0301 👩🏽‍💻')
  })

  it('duplicates all owned identities, on the same material, and leaves ordinary exports unchanged', () => {
    const linked = add()
    let n = 0
    const copy = duplicateDocument(linked, {
      now: NOW, id: 'copy', sectionId: () => 'copy-section', ownedId: () => `id-${++n}`,
      passageLinkId: () => 'copy-link', passageMaterialAnchorId: () => 'copy-ma',
      passageManuscriptAnchorId: () => 'copy-sa',
    })
    expect(copy.passageLinks?.[0]).toMatchObject({
      id: 'copy-link', material: { id: 'copy-ma', materialId: 'm' },
      manuscript: { id: 'copy-sa', sectionId: 'copy-section' },
    })
    expect(toPlainText(linked)).toBe(toPlainText(doc()))
    expect(toMarkdown(linked)).toBe(toMarkdown(doc()))
  })
})

/**
 * ADR 0230: the writer is reading a source and presses one control on a passage; the
 * words land in the writing, verbatim, already carrying the link that says where they
 * came from. One document out, so one ⌘Z takes both back.
 */
const INSERT_STAMP = { linkId: 'link', materialAnchorId: 'ma', manuscriptAnchorId: 'sa', now: NOW }

const insertDoc = (body = 'We know today.'): StudioDocument => ({
  ...doc(),
  sections: [{ id: 's', title: 'Opening', body }],
})

/** The whole of `rainfall fell by a third` (4–28 of the source), put at `at`. */
function insert(
  source: StudioDocument,
  at: number,
  options: { replaceTo?: number; range?: [number, number]; stamp?: typeof INSERT_STAMP } = {},
) {
  const [materialStart, materialEnd] = options.range ?? [4, 28]
  return insertPassageIntoSection(
    source,
    {
      materialId: 'm', materialStart, materialEnd, sectionId: 's', at,
      ...(options.replaceTo === undefined ? {} : { replaceTo: options.replaceTo }),
    },
    options.stamp ?? INSERT_STAMP,
  )
}

describe('a source passage put into the writing, cited (ADR 0230)', () => {
  it('writes the words verbatim and pins the link over exactly them', () => {
    const landed = insert(insertDoc(), 8)!
    expect(landed.doc.sections[0]?.body).toBe('We know rainfall fell by a third today.')
    expect([landed.start, landed.end]).toEqual([8, 32])
    const link = landed.doc.passageLinks?.[0]
    // No quotation marks, no attribution suffix: the citation is the link record.
    expect(link?.manuscript).toMatchObject({ sectionId: 's', start: 8, end: 32, quote: 'rainfall fell by a third', state: 'attached' })
    expect(link?.material).toMatchObject({ materialId: 'm', quote: 'rainfall fell by a third', state: 'attached' })
    expect(materialPassageLinkIntegrity(landed.doc)).toEqual([])
    expect(landed.doc.materials).toEqual(insertDoc().materials)
  })

  it('adds a space only where the words would otherwise fuse with their neighbours', () => {
    // Both neighbours are already whitespace — nothing is added.
    expect(insert(insertDoc('We know  today.'), 8)?.doc.sections[0]?.body)
      .toBe('We know rainfall fell by a third today.')
    // Neither is — one on each side.
    const both = insert(insertDoc('Wetoday.'), 2)!
    expect(both.doc.sections[0]?.body).toBe('We rainfall fell by a third today.')
    expect(both.start).toBe(3)
    // The start of the body has no neighbour before it, and the end none after it.
    expect(insert(insertDoc(), 0)?.doc.sections[0]?.body).toBe('rainfall fell by a third We know today.')
    expect(insert(insertDoc(), 14)?.doc.sections[0]?.body).toBe('We know today. rainfall fell by a third')
    // What ends a sentence or closes a mark takes no space before it, and an opened mark none after.
    for (const [before, after] of [['We know ', '.'], ['We know ', '، ثم'], ['He said (', ')'], ['قال: «', '»'], ['He said “', '”']] as const) {
      expect(insert(insertDoc(before + after), before.length)?.doc.sections[0]?.body).toBe(`${before}rainfall fell by a third${after}`)
    }
    const empty = insert(insertDoc(''), 0)!
    expect(empty.doc.sections[0]?.body).toBe('rainfall fell by a third')
    expect([empty.start, empty.end]).toEqual([0, 24])
  })

  it('replaces a selection, which is what inserting at one means', () => {
    const landed = insert(insertDoc('We know nothing today.'), 8, { replaceTo: 15 })!
    expect(landed.doc.sections[0]?.body).toBe('We know rainfall fell by a third today.')
    expect([landed.start, landed.end]).toEqual([8, 32])
  })

  it('trims the words the selection carried, and pins both ends to the trimmed range', () => {
    // 3–29 takes the spaces on either side of the phrase with it.
    const landed = insert(insertDoc(), 8, { range: [3, 29] })!
    expect(landed.doc.sections[0]?.body).toBe('We know rainfall fell by a third today.')
    expect(landed.doc.passageLinks?.[0]?.material).toMatchObject({ start: 4, end: 28, quote: 'rainfall fell by a third' })
  })

  it('keeps a comment that sits after the insertion point attached to its own words', () => {
    const commented = addRangeComment(insertDoc(), 's', 8, 13, 'check this', {
      commentId: 'c1', anchorId: 'c1-anchor', now: NOW,
    })
    const landed = insert(commented, 7)!
    expect(landed.doc.sections[0]?.body).toBe('We know rainfall fell by a third today.')
    expect(landed.doc.comments?.[0]?.anchor).toMatchObject({ start: 33, end: 38, quote: 'today', state: 'attached' })
  })

  it('leaves the document untouched when there is nothing honest to write', () => {
    const source = insertDoc()
    // Whitespace only, an unknown Material, an unknown Section, and a range neither text carries.
    expect(insert(source, 8, { range: [3, 4] })).toBeNull()
    expect(insert(source, 8, { range: [28, 4] })).toBeNull()
    expect(insert(source, 8, { range: [4, 999] })).toBeNull()
    expect(insert(source, -1)).toBeNull()
    expect(insert(source, 99)).toBeNull()
    expect(insert(source, 8, { replaceTo: 2 })).toBeNull()
    expect(insertPassageIntoSection(source, {
      materialId: 'nope', materialStart: 4, materialEnd: 28, sectionId: 's', at: 8,
    }, INSERT_STAMP)).toBeNull()
    expect(insertPassageIntoSection(source, {
      materialId: 'm', materialStart: 4, materialEnd: 28, sectionId: 'nope', at: 8,
    }, INSERT_STAMP)).toBeNull()
  })

  it('refuses a stamp id the document already owns, and a range that splits a grapheme', () => {
    const once = insert(insertDoc(), 8)!
    expect(insert(once.doc, 8)).toBeNull()
    const emoji: StudioDocument = {
      ...insertDoc(),
      materials: [{ id: 'm', title: 'Report', sources: [], body: 'é 👩🏽‍💻 evidence' }],
    }
    // The link refuses it, so the spliced body goes with it rather than shipping uncited.
    expect(insert(emoji, 8, { range: [0, 1] })).toBeNull()
    expect(insert(emoji, 8, { range: [0, 10] })?.doc.sections[0]?.body)
      .toBe('We know é 👩🏽‍💻 today.')
  })

  it('leaves a marked passage on the same source whole, and both integrity checks clean', () => {
    const marked = markPassage(insertDoc(), 'm', 4, 28, 'Water', {
      passageId: 'p', anchorId: 'p-anchor', now: NOW,
    })
    const landed = insert(marked, 8)!
    expect(landed.doc.markedPassages?.[0]).toMatchObject({ keywords: ['Water'], material: { state: 'attached' } })
    expect(markedPassageIntegrity(landed.doc)).toEqual([])
    expect(materialPassageLinkIntegrity(landed.doc)).toEqual([])
  })
})

/**
 * REMOVING A MATERIAL ALWAYS WORKS (ADR 0244 §6). The writing's passage links to it stay,
 * their source end detached; its section links and its marked passages go with it; and
 * a document holding such a link is still a whole one: its integrity holds, it survives
 * a `.ktb`, and a Cut's link to it can come back.
 */
describe('removing a material the writing links to', () => {
  const linkedAndMarked = (): StudioDocument => {
    const linked = add()
    const marked = markPassage(linked, 'm', 4, 11, 'Water', { passageId: 'p', anchorId: 'p-anchor', now: NOW })
    return { ...marked, links: [{ id: 'l1', materialId: 'm', sectionId: 's', createdAt: NOW }] }
  }

  it('detaches the source end of each passage link, and keeps the writing end and the quote', () => {
    const removed = removeMaterial(linkedAndMarked(), 'm')
    expect(removed.materials).toEqual([])
    const link = removed.passageLinks?.[0]
    expect(link?.material).toMatchObject({ state: 'detached', quote: 'rainfall fell by a third' })
    expect(link?.manuscript.state).toBe('attached')
  })

  it('takes its section links and its marked passages with it', () => {
    const removed = removeMaterial(linkedAndMarked(), 'm')
    expect(removed.links).toBeUndefined()
    expect(removed.markedPassages).toBeUndefined()
  })

  it('leaves a document whose integrity holds, with a detached source end whose material is gone', () => {
    expect(materialPassageLinkIntegrity(removeMaterial(linkedAndMarked(), 'm'))).toEqual([])
    // An ATTACHED end still needs its material: only a detached one may outlive it.
    const attached = { ...linkedAndMarked(), materials: [] }
    expect(materialPassageLinkIntegrity(attached).map((issue) => issue.reason)).toContain('owner')
  })

  it('survives a .ktb round trip with the detached link', () => {
    const removed = removeMaterial(linkedAndMarked(), 'm')
    const bundle = {
      ktbFormatVersion: 1 as const,
      app: 'katib-studio' as const,
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'proj', now: NOW, title: 'P' }), documentIds: [removed.id] },
      documents: [removed],
      materials: [],
      versions: {},
    }
    const back = parseKtb(serializeKtb(bundle))
    expect(back.documents[0]?.passageLinks?.[0]?.material.state).toBe('detached')
  })

  it('lets a Cut bring back a link whose source was removed while it waited', () => {
    const removed = removeMaterial(linkedAndMarked(), 'm')
    const link = removed.passageLinks![0]!
    const without = { ...removed, passageLinks: undefined }
    expect(restorePassageLinks(without, 's', [link]).passageLinks?.[0]?.id).toBe(link.id)
  })
})
