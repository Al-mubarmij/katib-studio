import { describe, expect, it } from 'vitest'
import {
  addMaterialPassageLink,
  duplicateDocument,
  materialPassageLinkIntegrity,
  passageLinksForMaterial,
  passageLinksForSection,
  reattachMaterialPassageEndpoint,
  removeMaterialPassageLink,
  updateMaterial,
  updateSection,
  type StudioDocument,
} from './document'
import { toMarkdown, toPlainText } from './export'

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

  it('duplicates all owned identities and owners and leaves ordinary exports unchanged', () => {
    const linked = add()
    let n = 0
    const copy = duplicateDocument(linked, {
      now: NOW, id: 'copy', sectionId: () => 'copy-section', ownedId: () => `id-${++n}`,
      passageLinkId: () => 'copy-link', passageMaterialAnchorId: () => 'copy-ma',
      passageManuscriptAnchorId: () => 'copy-sa',
    })
    expect(copy.passageLinks?.[0]).toMatchObject({
      id: 'copy-link', material: { id: 'copy-ma', materialId: copy.materials?.[0]?.id },
      manuscript: { id: 'copy-sa', sectionId: 'copy-section' },
    })
    expect(toPlainText(linked)).toBe(toPlainText(doc()))
    expect(toMarkdown(linked)).toBe(toMarkdown(doc()))
  })
})
