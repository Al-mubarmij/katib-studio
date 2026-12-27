import { describe, expect, it } from 'vitest'
import type { MaterialItem } from './index'
import { collectionsWithout, deletionOf, goneMaterials, withoutMaterials } from './deleteForGood'

const file = (key: string) => ({ name: `${key}.m4a`, type: 'audio/mp4', size: 4, key })
const material = (id: string, over: Partial<MaterialItem> = {}): MaterialItem => ({ id, title: id, body: `What ${id} says.`, sources: [], ...over })

describe('what goes with a material deleted for good (C9-4, ADR 0259)', () => {
  it('is every copy of it the project holds: the same file, or the same words under the same name', () => {
    const live = [material('maha', { file: file('voice') }), material('m2', { file: file('voice') }), material('m3', { title: 'maha', body: 'What maha says.' }), material('survey')]
    expect(deletionOf('maha', live, []).map(({ id }) => id)).toEqual(['maha', 'm2', 'm3'])
    expect(deletionOf('maha', live, [])[0]).toEqual({ id: 'maha', files: ['voice'] })
  })

  it('is one of two empty materials only, when nothing says they are the same', () => {
    expect(deletionOf('a', [material('a', { title: '', body: '' }), material('b', { title: '', body: '' })], [])).toEqual([{ id: 'a' }])
  })

  it('takes the files an earlier version held, and leaves one that something else still names', () => {
    const live = [material('maha', { file: file('clean') }), material('old', { file: file('voice') })]
    expect(deletionOf('maha', live, [material('maha', { file: file('voice') }), material('maha', { file: file('first') })])).toEqual([{ id: 'maha', files: ['clean', 'first'] }])
  })
})

describe('a project without them', () => {
  const gone = goneMaterials([{ id: 'maha', files: ['voice'] }])
  const link = { id: 'p1', material: { materialId: 'maha', quote: 'What maha says.' }, manuscript: { quote: 'x' } }

  it('loses the material and its links wherever they stand, and keeps every other word', () => {
    const page = { id: 'd', sections: [{ id: 's', title: '', body: 'What maha says.' }], materials: [material('maha'), material('survey')], links: [{ id: 'l', materialId: 'maha', sectionId: 's' }, { id: 'l2', materialId: 'survey', sectionId: 's' }], passageLinks: [link] }
    const held = { document: page, versions: [{ id: 'v', snapshot: page }], cuts: [{ id: 'c', passageLinks: [link] }], materialFiles: { voice: { data: 'AAAA' }, other: { data: 'BBBB' } } }
    const left = { id: 'd', sections: page.sections, materials: [page.materials[1]], links: [page.links[1]] }
    expect(withoutMaterials(held, gone)).toEqual({ document: left, versions: [{ id: 'v', snapshot: left }], cuts: [{ id: 'c' }], materialFiles: { other: { data: 'BBBB' } } })
  })

  it('loses an answer to the material, and keeps an answer to the page', () => {
    const answer = (id: string, over: object = {}) => ({ id, body: 'Approved', verdict: { said: 'approved', covers: [{ id: 's', title: '', body: 'x' }] }, ...over })
    const page = { comments: [answer('c1'), answer('c2', { material: { materialId: 'maha' } })] }
    expect(withoutMaterials(page, gone)).toEqual({ comments: [page.comments[0]] })
  })

  it('takes an earlier copy known only by its file, with the links it had in that version', () => {
    const earlier = { materials: [material('older', { file: file('voice') })], links: [{ id: 'l', materialId: 'older', sectionId: 's' }] }
    expect(withoutMaterials(earlier, gone)).toEqual({ materials: [] })
    const records = { materials: { a: { ...material('older', { file: file('voice') }) }, b: { ...material('survey') } }, links: { l: { materialId: 'older' } } }
    expect(collectionsWithout(records, gone)).toEqual({ materials: { b: records.materials.b }, links: {} })
  })

  it('is the very same value when it held none of them', () => {
    const held = { documents: [{ materials: [material('survey')] }] }
    expect(withoutMaterials(held, gone)).toBe(held)
    const records = { materials: { b: { ...material('survey') } } }
    expect(collectionsWithout(records, gone)).toBe(records)
  })
})
