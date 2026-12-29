import { describe, expect, it } from 'vitest'
import { updateSection, type MaterialItem, type StudioDocument } from './document'
import { addMaterial, addMaterialPassageLink, markPassage, updateMaterial } from './materialActs'
import { removeMaterial } from './materialRemoval'
import { materialsNamed, materialsOfProject, projectMaterials, withMoved, type ProjectMaterials } from './projectMaterials'
import { BEFORE, projectFromBefore } from './testSupport/projectFromBefore'

const words = BEFORE.ar
const before = projectFromBefore('ar', 'project.campaign', ['format.newsletter', 'format.newsletter', 'format.newsletter'])
const [first, second, third] = before.documents as [StudioDocument, StudioDocument, StudioDocument]
const shared = before.project.sharedMaterials
const of = (pages = before.documents as Parameters<typeof projectMaterials>[0]['pages'], own = shared, whole = true) => projectMaterials({ pages, shared: own, whole })
const titles = (all: readonly MaterialItem[]) => all.map(({ title }) => title)
/** An act on the whole page, and what of it is kept where. */
const act = (materials: ProjectMaterials, page: StudioDocument, change: (doc: StudioDocument) => StudioDocument, gone?: string) => materials.home(page, change(materials.wholeOf(page)), gone)
const stamp = (at: string) => ({ linkId: `${at}-l`, materialAnchorId: `${at}-m`, manuscriptAnchorId: `${at}-s`, now: '2026-12-28T09:00:00.000Z' })
const letter = second.materials![0]!
/** The third page's words resting on the letter, which the second page stores. */
const linked = (materials: ProjectMaterials) => {
  const from = letter.body.indexOf(words.letterQuote)
  return act(materials, third, (doc) => addMaterialPassageLink(doc, letter.id, from, from + words.letterQuote.length, third.sections[0]!.id, 0, 9, stamp('new')))
}

describe('one list of the project’s materials', () => {
  it('is the pages’ own in the project’s order and then the project’s, from any page', () => {
    const all = [words.call, words.report, words.letter, words.call, words.shared]
    for (const page of before.documents) expect(titles(of().list(page))).toEqual(all)
  })

  it('has each id once, the project’s own word for one the last', () => {
    const said = { ...letter, title: 'ريان' }
    expect(titles(materialsOfProject(before.documents, [...shared, said]))).toEqual([words.call, words.report, 'ريان', words.call, words.shared])
  })

  it('is the page’s own list where that is all there is, and the page is the page', () => {
    const alone = of([first], [])
    expect(alone.list(first)).toBe(first.materials)
    expect(alone.wholeOf(first)).toBe(first)
    expect(alone.restingOf(first)).toBe(first)
  })

  it('gives a page to read its own and those it names, and no other', () => {
    expect(of().restingOf(first)).toBe(first)
    expect(of().restingOf(third)).toBe(third)
    const { doc } = linked(of())
    const now = of([first, second, doc])
    expect(titles(now.restingOf(doc).materials!)).toEqual([words.letter])
    expect(materialsNamed(doc)).toEqual(new Set([letter.id]))
  })
})

describe('what an act on a page changes, and where', () => {
  it('keeps a new material in the project, and leaves the page as it was', () => {
    const material: MaterialItem = { id: 'new', title: 'ملاحظة', sources: [], body: '' }
    const homed = act(of(), third, (doc) => ({ ...addMaterial(doc, material), updatedAt: 'later' }))
    expect(homed.doc).toBe(third)
    expect(homed.shared).toEqual([...shared, material])
    expect(homed.pages).toEqual([])
  })

  it('keeps it on the page for somebody whose project is some of its pages', () => {
    const [material, older] = ['new', 'older'].map((id): MaterialItem => ({ id, title: id, sources: [], body: '' })) as [MaterialItem, MaterialItem]
    const theirs = (page: StudioDocument) => projectMaterials({ pages: [page], shared, whole: true, onPage: () => true })
    const homed = act(theirs(third), third, (doc) => addMaterial(doc, material))
    expect(homed.doc.materials).toEqual([material])
    expect([homed.shared, homed.pages]).toEqual([null, []])
    // And what it is changed to stays there, an older version of it with it.
    const again = act(theirs(homed.doc), homed.doc, (doc) => ({ ...doc, materials: doc.materials!.flatMap((one) => (one.id === 'new' ? [{ ...one, title: 'v2' }, older] : [one])) }))
    expect(again.doc.materials!.map(({ title }) => title)).toEqual(['v2', 'older'])
    expect(again.shared).toBeNull()
  })

  it('keeps the older version of a file under the new one', () => {
    const older: MaterialItem = { id: 'older', title: 'v1', sources: [], body: '' }
    const last: MaterialItem = { id: 'last', title: '', sources: [], body: '' }
    const homed = projectMaterials({ pages: before.documents, shared: [...shared, last], whole: true })
    const { shared: list } = act(homed, third, (doc) => ({ ...doc, materials: doc.materials!.flatMap((one) => (one.id === shared[0]!.id ? [one, older] : [one])) }))
    expect(list!.map(({ id }) => id)).toEqual([shared[0]!.id, 'older', 'last'])
  })

  it('keeps a link to another page’s material on the page that has the words', () => {
    const { doc, shared: list, pages } = linked(of())
    expect(doc.passageLinks).toHaveLength(1)
    expect(doc.materials).toEqual([])
    expect([list, pages]).toEqual([null, []])
  })

  it('changes an older material on the page that stores it, and takes it back', () => {
    const { doc, shared: list, pages } = act(of(), third, (page) => updateMaterial(page, letter.id, { title: 'ريان' }))
    expect(doc).toBe(third)
    expect(list).toBeNull()
    expect(pages).toMatchObject([{ id: second.id, now: { title: 'ريان' } }])
    const there = withMoved(second, pages[0]!)
    expect(titles(there.materials!)).toEqual(['ريان', words.call])
    expect(withMoved(there, pages[0]!, true).materials).toEqual(second.materials)
  })

  it('takes one out of wherever it is, and puts it back in its place', () => {
    const { pages, shared: list } = act(of(), third, (page) => removeMaterial(page, letter.id), letter.id)
    expect(list).toBeNull()
    const without = withMoved(second, pages[0]!)
    expect(titles(without.materials!)).toEqual([words.call])
    expect(withMoved(without, pages[0]!, true).materials).toEqual(second.materials)
    expect(act(of(), third, (page) => removeMaterial(page, shared[0]!.id), shared[0]!.id).shared).toEqual([])
  })

  it('takes nothing out that was not asked, whatever list the act was given', () => {
    const homed = of().home(third, { ...third, title: 'اسم', materials: [] })
    expect(homed.doc.title).toBe('اسم')
    expect([homed.shared, homed.pages]).toEqual([null, []])
  })

  it('changes one whose page is in Trash in the project’s own list, and lists it once', () => {
    const pages = [first, { ...second, trashed: true as const }, third]
    const homed = act(of(pages), third, (page) => updateMaterial(page, letter.id, { title: 'ريان' }))
    expect(homed.pages).toEqual([])
    expect(titles(homed.shared!)).toEqual([words.shared, 'ريان'])
    expect(titles(of(pages, homed.shared!).list(third))).toEqual([words.call, words.report, 'ريان', words.call, words.shared])
    expect(act(of(pages), third, (page) => removeMaterial(page, letter.id), letter.id).pages).toMatchObject([{ id: second.id, now: null, trashed: true }])
  })
})

describe('a link read against the material as it is now', () => {
  const made = linked(of()).doc
  const pages = [first, second, made]
  const edited = (body: string) => [first, { ...second, materials: second.materials!.map((one) => (one.id === letter.id ? { ...one, body } : one)) }, made]

  it('finds its words again where they moved, and writes nothing', () => {
    const now = of(edited(`${words.sharedBody} ${letter.body}`))
    const read = now.wholeOf(made).passageLinks![0]!
    expect(read.material).toMatchObject({ state: 'attached', start: made.passageLinks![0]!.material.start + words.sharedBody.length + 1 })
    expect(now.home(made, { ...now.wholeOf(made), updatedAt: 'later' }).doc).toBe(made)
  })

  it('stands detached where the words or the material are gone, and is whole again when they are back', () => {
    for (const now of [of(edited('لا شيء')), of([first, made])]) {
      const read = now.restingOf(made)
      expect(read.passageLinks![0]!.material.state).toBe('detached')
      // The page is written in meanwhile: the link goes with its words, and keeps its source end.
      const homed = now.home(made, updateSection(now.wholeOf(made), made.sections[0]!.id, { body: `و${made.sections[0]!.body}` }))
      expect(homed.doc.passageLinks![0]!.manuscript.start).toBe(1)
      expect(of([first, second, homed.doc]).wholeOf(homed.doc).passageLinks![0]!.material.state).toBe('attached')
    }
  })

  it('says of no material that it is gone while a page is still to be read', () => {
    expect(of([made], [], false).wholeOf(made)).toMatchObject({ passageLinks: made.passageLinks })
    expect(of(pages).wholeOf(made).passageLinks).toBe(made.passageLinks)
  })

  it('hides a section’s link to a material that is gone, and keeps it where it stood', () => {
    const links = [0, 1, 0].map((which) => [first.materials![0]!, letter][which]!.id).map((materialId, at) => ({ id: `l${at}`, materialId, sectionId: third.sections[0]!.id, createdAt: 'now' }))
    const doc = { ...third, links }
    const now = of([first, doc])
    expect(now.wholeOf(doc).links!.map(({ id }) => id)).toEqual(['l0', 'l2'])
    expect(now.home(doc, { ...now.wholeOf(doc), updatedAt: 'later' }).doc).toBe(doc)
    expect(now.home(doc, { ...now.wholeOf(doc), links: [] }).doc.links!.map(({ id }) => id)).toEqual(['l1'])
  })

  it('hides a mark on a material that is gone, and keeps it', () => {
    const at = letter.body.indexOf(words.letterQuote)
    const { doc } = act(of(), third, (page) => markPassage(page, letter.id, at, at + 4, 'سعر', { passageId: 'p', anchorId: 'a', now: '2026-12-28T09:00:00.000Z' }))
    expect(doc.markedPassages).toHaveLength(1)
    const now = of([first, doc])
    expect(now.wholeOf(doc).markedPassages).toBeUndefined()
    expect(now.home(doc, { ...now.wholeOf(doc), title: 'اسم' }).doc.markedPassages).toEqual(doc.markedPassages)
  })
})
