import { describe, expect, it } from 'vitest'
import { parseKtb, serializeKtb, validateKtbAggregate } from './ktb'
import type { KtbBundle, KtbCut } from './ktbFormat'
import { settledForAFile } from './materialsInAFile'
import { BEFORE, mark, passageLink, projectFromBefore } from './testSupport/projectFromBefore'

const words = BEFORE.ar
const FORMATS = ['newsletter', 'newsletter', 'newsletter'] as const
function file(): KtbBundle {
  const { project, documents, versions, cuts } = projectFromBefore('ar', 'campaign', [...FORMATS])
  return {
    ktbFormatVersion: 1, app: 'katib-studio', appVersion: 'test', project, documents, materials: structuredClone(project.sharedMaterials),
    versions, cuts: cuts as unknown as Record<string, KtbCut[]>, takes: {}, savedLines: [],
  }
}
const written = (bundle: KtbBundle) => serializeKtb(validateKtbAggregate(settledForAFile(bundle)))
const read = (text: string) => validateKtbAggregate(parseKtb(text))
/** The third page, saying the client's own words, which stand on the second. */
function across(): KtbBundle {
  const bundle = file()
  const third = bundle.documents[2]!
  const letter = bundle.documents[1]!.materials![0]!
  const section = { ...third.sections[0]!, body: words.letterQuote }
  bundle.documents[2] = {
    ...third,
    sections: [section, ...third.sections.slice(1)],
    links: [{ id: 'across', materialId: letter.id, sectionId: section.id, createdAt: third.createdAt }],
    passageLinks: [passageLink('across-words', letter, section.id, section.body, words.letterQuote)],
    markedPassages: [mark('across-mark', bundle.project.sharedMaterials[0]!, words.sharedBody, [words.keyword])],
  }
  return bundle
}

describe('a .ktb of a project whose materials are the project’s', () => {
  it('says 1, and is what it was, where every link ends on its own page', () => {
    const text = written(file())
    expect(JSON.parse(text).ktbFormatVersion).toBe(1)
    expect(text).toBe(serializeKtb(validateKtbAggregate(file())))
  })

  it('says 2 where a page links to a material of another, and brings back every link', () => {
    const text = written(across())
    expect(JSON.parse(text).ktbFormatVersion).toBe(2)
    const back = read(text)
    expect(back.documents[2]).toMatchObject(across().documents[2]!)
    expect(read(written(back))).toEqual(back)
  })

  it.each([
    ['a version', (bundle: KtbBundle) => Object.assign(Object.values(bundle.versions)[0]![0]!.snapshot, { links: [{ id: 'v', materialId: bundle.project.sharedMaterials[0]!.id, sectionId: bundle.documents[0]!.sections[0]!.id, createdAt: 'then' }] })],
    ['a cut', (bundle: KtbBundle) => { const cut = Object.values(bundle.cuts!)[0]![0]!; cut.links = [{ id: 'c', materialId: bundle.project.sharedMaterials[0]!.id, sectionId: cut.section.id, createdAt: 'then' }] }],
    ['a picture', (bundle: KtbBundle) => Object.assign(bundle.documents[2]!, { picture: bundle.project.sharedMaterials[0]!.id })],
  ])('says 2 for %s that names a material of the project’s', (_, change) => {
    const bundle = file()
    change(bundle)
    const text = written(bundle)
    expect(JSON.parse(text).ktbFormatVersion).toBe(2)
    expect(read(written(read(text)))).toEqual(read(text))
  })

  it('refuses in format 1 a link that leaves its page, as it always did', () => {
    const { ktbFormatVersion: _, ...rest } = JSON.parse(written(across()))
    expect(() => read(JSON.stringify({ ...rest, ktbFormatVersion: 1 }))).toThrow(/passageLinks/)
  })

  it('refuses in format 2 a link to a material that is nowhere in the file', () => {
    const raw = JSON.parse(written(across()))
    raw.documents[2].links[0].materialId = 'nowhere'
    expect(() => read(JSON.stringify(raw))).toThrow(/links/)
  })

  it('writes one material once, where the project has it, and lets go of links to one that is gone', () => {
    const bundle = across()
    const [letter, call] = bundle.documents[1]!.materials!
    bundle.project.sharedMaterials.push({ ...letter!, title: 'كما هي الآن' })
    bundle.materials = []
    const back = read(written(bundle))
    expect(back.documents[1]!.materials!.map(({ id }) => id)).toEqual([call!.id])
    expect(back.project.sharedMaterials.map(({ title }) => title)).toEqual([words.shared, 'كما هي الآن'])

    const without = across()
    without.documents[1] = { ...without.documents[1]!, materials: [], links: [], passageLinks: [], markedPassages: [] }
    const [, , third] = read(written(without)).documents
    expect(third!.links).toBeUndefined()
    expect(third!.passageLinks![0]!.material.state).toBe('detached')
    expect(third!.sections[0]!.body).toBe(words.letterQuote)
  })
})
