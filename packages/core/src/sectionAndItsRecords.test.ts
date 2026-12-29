import { describe, expect, it } from 'vitest'
import { removeSectionAndItsRecords } from './sectionAndItsRecords'
import { materialsNamed } from './projectMaterials'
import type { StudioDocument } from './document'

const page = {
  id: 'p',
  title: 'Jokes',
  sections: [{ id: 'a', title: '', body: 'one' }, { id: 'b', title: '', body: 'two' }],
  links: [{ sectionId: 'a', materialId: 'm1' }, { sectionId: 'b', materialId: 'm2' }],
} as unknown as StudioDocument

describe('a section and what is kept about it', () => {
  it('go together, and the rest of the page is as it was', () => {
    const left = removeSectionAndItsRecords(page, 'b')
    expect(left.sections).toEqual([page.sections[0]])
    expect([...materialsNamed(left)]).toEqual(['m1'])
  })
  it('one that is not there changes nothing', () => {
    expect(removeSectionAndItsRecords(page, 'z')).toEqual(page)
  })
})
