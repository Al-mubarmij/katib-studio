import { describe, expect, it } from 'vitest'
import { withParts } from './copyParts'
import { removeSection, type Section, type StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { alsoIn, setAlso } from './inTwoLanguages'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'

const page = (...ids: string[]) =>
  ({ id: 'p', formatId: 'format.any', title: 'Page', status: 'draft', createdAt: '', updatedAt: '', sections: ids.map((id) => ({ id, title: id, body: `${id} is said. And ends.` })) }) as unknown as StudioDocument
const part = (doc: Pick<StudioDocument, 'sections'>, id: string) => doc.sections.find((one) => one.id === id)!
const also = (doc: Pick<StudioDocument, 'sections'>, id: string) => (alsoIn(doc.sections).get(id) ?? []).map((one) => one.id)
const tied = () => setAlso(page('wedding', 'العرس', 'satnav'), 'wedding', 'العرس', true)

describe('one part told in two languages (ADR 0262 SU-4)', () => {
  it('is read from both, and undone from either', () => {
    const doc = tied()
    expect([also(doc, 'wedding'), also(doc, 'العرس'), also(doc, 'satnav')]).toEqual([['العرس'], ['wedding'], []])
    expect(setAlso(doc, 'العرس', 'wedding', true)).toBe(doc)
    expect(setAlso(doc, 'العرس', 'wedding', false).sections).toEqual(page('wedding', 'العرس', 'satnav').sections)
    expect(setAlso(doc, 'satnav', 'satnav', true)).toBe(doc)
    expect(setAlso(doc, 'satnav', 'gone', true)).toBe(doc)
  })

  it('changes nothing else of either', () => {
    const doc = tied()
    expect(part(doc, 'العرس')).toEqual(part(page('العرس'), 'العرس'))
    expect(part(doc, 'wedding')).toEqual({ ...part(page('wedding'), 'wedding'), 'also:العرس': true })
  })

  it('keeps both where two people each tied one', () => {
    const doc = setAlso(tied(), 'satnav', 'wedding', true)
    expect(also(doc, 'wedding')).toEqual(['العرس', 'satnav'])
    expect(also(doc, 'satnav')).toEqual(['wedding'])
  })

  it('says nothing while the other is away, and is there when it is back', () => {
    const doc = tied()
    for (const id of ['wedding', 'العرس']) {
      const cut = removeSection(doc, id)
      const left = id === 'wedding' ? 'العرس' : 'wedding'
      expect(also(cut, left)).toEqual([])
      expect(also({ sections: [...cut.sections, part(doc, id)] }, left)).toEqual([id])
    }
  })

  it('is between the copies on a copy of the page, and on no copy of one part', () => {
    let at = 0
    const copy = duplicateDocument(tied(), { now: '', id: 'copy', sectionId: () => `new${(at += 1)}` })
    expect(also(copy, 'new1')).toEqual(['new2'])
    expect(part(copy, 'new1')).not.toHaveProperty('also:العرس')
    const { page: put, id } = withParts(tied(), {}, [part(tied(), 'wedding')], { structureTemplate: [] }, undefined, () => 'again')
    expect(id).toBe('again')
    expect(also(put, 'again')).toEqual([])
    expect(also(put, 'العرس')).toEqual(['wedding'])
  })

  it('stays with the first where a part is divided, and goes where two are put together', () => {
    const doc = tied()
    const parted = splitSectionAt(doc, 'wedding', 8, { mintId: () => 'half', now: '', slots: [] } as never)
    expect([also(parted, 'wedding'), also(parted, 'half')]).toEqual([['العرس'], []])
    expect(parted.sections).toHaveLength(4)
    const joined = joinSectionWithNext(doc, 'wedding')
    expect(joined.sections.map(({ id }) => id)).toEqual(['wedding', 'satnav'])
    expect(also(joined, 'wedding')).toEqual([])
  })

  it('reads a damaged one as none', () => {
    const doc = page('a', 'b')
    Object.assign(doc.sections[0] as Section, { 'also:b': 'yes' })
    expect(also(doc, 'a')).toEqual([])
  })
})
