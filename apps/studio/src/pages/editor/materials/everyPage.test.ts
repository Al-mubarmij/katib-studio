/** What every page says of one material, and a page as it goes out (C9-2, ADR 0259 point 2). */
import { describe, expect, it, vi } from 'vitest'
import type { MarkedPassage, MaterialItem, MaterialPassageLink, StudioDocument } from '@katib/core'
import { withEveryPage } from './everyPage'
import { withUnnamed } from './everywhere'

const page = (id: string, title: string): StudioDocument => ({ id, projectId: 'p', title, formatId: 'format.article', status: 'draft', sections: [{ id: `${id}-s1`, title: 'مقدمة', body: '' }], notes: '', materials: [], createdAt: '', updatedAt: '' })
const material = (id: string): MaterialItem => ({ id, title: id, body: 'words', sources: [] })
const link = (id: string, materialId: string, sectionId: string) => ({ id, material: { materialId, state: 'attached' }, manuscript: { sectionId, start: 2, end: 6, state: 'attached' } }) as unknown as MaterialPassageLink
const mark = (id: string, materialId: string, keywords: string[]) => ({ id, material: { materialId, state: 'attached' }, keywords }) as unknown as MarkedPassage

describe('a material shows what every page says of it', () => {
  const other = { ...page('email-4', 'الرسالة ٤'), links: [{ id: 'l1', materialId: 'call', sectionId: 'email-4-s1', createdAt: '' }], passageLinks: [link('p2', 'call', 'email-4-s1'), link('p3', 'letter', 'email-4-s1')], markedPassages: [mark('m2', 'call', ['سعر'])] }
  const [onJumpPassage, onOpenPage, onJumpSection] = [vi.fn(), vi.fn(), vi.fn()]
  const given = { material: material('call'), passageLinks: [link('p1', 'call', 'here')], markedPassages: [], sectionLinks: [], keywordSuggestions: ['ثقة'], elsewhere: [other], onJumpPassage, onOpenPage, onJumpSection }
  const all = withEveryPage(given as unknown as Parameters<typeof withEveryPage>[0])

  it('its own page’s first, then the others’, and none of another material', () => {
    expect(all.passageLinks.map(({ id }) => id)).toEqual(['p1', 'p2'])
    expect(all.markedPassages.map(({ id }) => id)).toEqual(['m2'])
    expect(all.sectionLinks).toEqual([{ linkId: 'l1', sectionId: 'email-4-s1', title: 'مقدمة' }])
    expect(all.keywordSuggestions).toEqual(['ثقة', 'سعر'])
    expect([all.pageOf('p1'), all.pageOf('p2'), all.pageOf('m2')]).toEqual([undefined, 'الرسالة ٤', 'الرسالة ٤'])
  })

  it('each opens where it stands', () => {
    all.onJumpPassage(all.passageLinks[0]!)
    expect(onJumpPassage).toHaveBeenCalledWith(all.passageLinks[0])
    all.onJumpPassage(all.passageLinks[1]!)
    expect(onOpenPage).toHaveBeenCalledWith('email-4', 'email-4-s1', { start: 2, end: 6 })
    all.onJumpSection?.('email-4-s1')
    expect(onOpenPage).toHaveBeenLastCalledWith('email-4', 'email-4-s1')
    expect(onJumpSection).not.toHaveBeenCalled()
  })
})

describe('a page as it goes out', () => {
  const here = { ...page('page-1', 'Page'), materials: [material('here')] }
  const naming = [{ ...page('page-2', 'Two'), passageLinks: [link('p1', 'call', 'x')], markedPassages: [mark('m1', 'letter', [])], links: [{ id: 'l1', materialId: 'report', sectionId: 'x', createdAt: '' }] }]

  it('carries the project’s materials that no page names, and leaves another page’s to it', () => {
    const shared = ['here', 'call', 'letter', 'report', 'loose'].map(material)
    expect(withUnnamed(here, shared, naming).materials?.map(({ id }) => id)).toEqual(['here', 'loose'])
  })

  it('is itself until the other pages have been read', () => {
    expect(withUnnamed(here, [material('loose')], null)).toBe(here)
    expect(withUnnamed(here, [], naming)).toBe(here)
  })
})
