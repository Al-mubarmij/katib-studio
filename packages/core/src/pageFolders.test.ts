import { describe, expect, it } from 'vitest'
import { withFolder, withFolderAt, withOtherLanguage, withoutFolder, withoutOtherLanguage, withPageAt, withPageIds, withPagesIn } from './pageFolders'
import { folderOf, foldersOf, languageOfPage, otherLanguageOf, pageOrder } from './pageOrder'

const project = (...documentIds: string[]) => ({ documentIds, metadata: { nameChosen: true } as Record<string, unknown> })
const names = (of: ReturnType<typeof project>) => foldersOf(of).map(({ name }) => name)
const LANGUAGES = { its: 'ar', others: 'en' } as const

describe("a project's folders (ADR 0259 point 12)", () => {
  const two = withFolder(withFolder(project('a', 'b', 'c', 'd'), 'f1', ' Page '), 'f2', 'Ads')

  it('a project with none keeps the order it always had, and the same list', () => {
    const plain = project('b', 'a')
    expect(pageOrder(plain)).toBe(plain.documentIds)
    expect(pageOrder(null)).toEqual([])
  })

  it('are made after the others, named, moved and taken away, and leave nothing behind', () => {
    expect(names(two)).toEqual(['Page', 'Ads'])
    expect(withFolder(two, 'f3', '  ')).toBe(two)
    expect(names(withFolder(two, 'f1', 'الصفحة'))).toEqual(['الصفحة', 'Ads'])
    expect(names(withFolderAt(two, 'f2', 'f1'))).toEqual(['Ads', 'Page'])
    const three = withFolder(two, 'f3', 'Emails')
    expect(names(withFolderAt(three, 'f1', 'f3'))).toEqual(['Ads', 'Emails', 'Page'])
    expect(names(withFolderAt(three, 'f3', 'f2'))).toEqual(['Page', 'Emails', 'Ads'])
    expect(withFolderAt(three, 'f3', 'f3')).toBe(three)
  })

  it('two given one place by two people stand in one order for both, and can be moved apart', () => {
    const met = { ...two, metadata: { ...two.metadata, folderOrder: { f1: 'a0', f2: 'a0' } } }
    expect(names(met)).toEqual(['Page', 'Ads'])
    expect(names(withFolderAt(met, 'f2', 'f1'))).toEqual(['Ads', 'Page'])
  })

  it('hold pages, before the pages in none, each in the order of the project', () => {
    const held = withPagesIn(withPagesIn(two, ['c', 'a'], 'f2'), ['b'], 'f1')
    expect(pageOrder(held)).toEqual(['b', 'a', 'c', 'd'])
    expect(folderOf(held, 'a')).toBe('f2')
    expect(pageOrder(withPagesIn(held, ['a'], null))).toEqual(['b', 'c', 'a', 'd'])
    // Its pages stand in none while it is gone, and are in it again when it is back.
    const gone = withoutFolder(held, 'f2')
    expect(pageOrder(gone)).toEqual(['b', 'a', 'c', 'd'])
    expect(pageOrder(withFolder(gone, 'f2', 'Ads'))).toEqual(pageOrder(held))
  })

  it('a page goes to the place of another, and into its folder', () => {
    expect(pageOrder(withPageAt(two, 'a', 'c'))).toEqual(['b', 'c', 'a', 'd'])
    expect(pageOrder(withPageAt(two, 'd', 'b'))).toEqual(['a', 'd', 'b', 'c'])
    const held = withPagesIn(two, ['c', 'd'], 'f1')
    expect(pageOrder(withPageAt(held, 'a', 'd'))).toEqual(['c', 'a', 'd', 'b'])
    expect(folderOf(withPageAt(held, 'd', 'a'), 'd')).toBeNull()
    expect(withPageAt(two, 'a', 'a')).toBe(two)
  })
})

describe('two pages that are one in two languages (ADR 0259 point 12)', () => {
  const start = withPagesIn(withFolder(project('ar', 'x', 'en', 'z'), 'f1', 'Page'), ['ar'], 'f1')
  const tied = withOtherLanguage(start, 'ar', 'en', LANGUAGES)

  it('stand together where the first of them does, and are read from both', () => {
    expect(pageOrder(tied)).toEqual(['ar', 'en', 'x', 'z'])
    expect(otherLanguageOf(tied, 'ar')).toEqual({ id: 'en', in: 'ar', its: 'en' })
    expect(otherLanguageOf(tied, 'en')).toEqual({ id: 'ar', in: 'en', its: 'ar' })
    expect(withOtherLanguage(tied, 'ar', 'ar', LANGUAGES)).toBe(tied)
  })

  it('go in and out of a folder, and to another place, together', () => {
    const out = withPagesIn(tied, ['en'], null)
    expect([folderOf(out, 'ar'), folderOf(out, 'en')]).toEqual([null, null])
    expect(pageOrder(withPageAt(out, 'ar', 'z'))).toEqual(['x', 'z', 'ar', 'en'])
    expect(pageOrder(withPageAt(out, 'z', 'en'))).toEqual(['z', 'ar', 'en', 'x'])
    expect(withPageAt(out, 'ar', 'en')).toBe(out)
  })

  it('stand alone while one is in the Trash, and are two again when it is back', () => {
    const trashed = { ...tied, documentIds: ['ar', 'x', 'z'] }
    expect(otherLanguageOf(trashed, 'ar')).toBeNull()
    expect(pageOrder(trashed)).toEqual(['ar', 'x', 'z'])
    // Restored it is last in the project, and stands beside its other all the same.
    expect(pageOrder({ ...tied, documentIds: ['ar', 'x', 'z', 'en'] })).toEqual(['ar', 'en', 'x', 'z'])
  })

  it('come apart, each in the folder they were in, and one tied again leaves its other alone', () => {
    const apart = withoutOtherLanguage(tied, 'en')
    expect(apart.metadata!.otherLanguage).toBeUndefined()
    expect([folderOf(apart, 'ar'), folderOf(apart, 'en')]).toEqual(['f1', 'f1'])
    const again = withOtherLanguage(tied, 'ar', 'z', LANGUAGES)
    expect([otherLanguageOf(again, 'ar')?.id, otherLanguageOf(again, 'en')]).toEqual(['z', null])
    expect(Object.keys(again.metadata!.otherLanguage as object).sort()).toEqual(['ar', 'z'])
  })

  it('a damaged record is read as none', () => {
    for (const otherLanguage of [4, { ar: 'en' }, { ar: { page: 'en', in: 'ar' } }, { ar: { page: 'ar', in: 'ar' } }])
      expect(otherLanguageOf({ ...start, metadata: { otherLanguage } }, 'ar')).toBeNull()
    expect(foldersOf({ metadata: { folders: { f1: 4 } } })).toEqual([])
  })
})

it('a copy of a project has its folders, its pairs and what goes in the hand-off, under its own pages', () => {
  const tied = withOtherLanguage(withPagesIn(withFolder(project('ar', 'en', 'c'), 'f1', 'Page'), ['ar'], 'f1'), 'ar', 'en', LANGUAGES)
  const from = { ...tied, metadata: { ...tied.metadata, liveDocument: { liveId: 'ar', setAsideIds: ['c'], reasons: { c: 'Louder' } } } }
  const renamed = withPageIds(from, (id) => `new-${id}`)
  const copy = { ...renamed, documentIds: from.documentIds.map((id) => `new-${id}`) }
  expect(pageOrder(copy)).toEqual(['new-ar', 'new-en', 'new-c'])
  expect(otherLanguageOf(copy, 'new-en')?.id).toBe('new-ar')
  expect(copy.metadata!.liveDocument).toEqual({ liveId: 'new-ar', setAsideIds: ['new-c'], reasons: { 'new-c': 'Louder' } })
  // A page that did not come takes what is said of it along.
  const one = withPageIds(from, (id) => (id === 'c' ? undefined : id))
  expect(one.metadata!.liveDocument).toEqual({ liveId: 'ar', setAsideIds: [], reasons: {} })
  expect(withPageIds({ documentIds: [] }, (id) => id)).toEqual({ documentIds: [] })
})

it('a page beside its other language names its parts in its own, and any other in the project’s', () => {
  const tied = withOtherLanguage(project('ar', 'en', 'c'), 'ar', 'en', LANGUAGES)
  expect(['ar', 'en', 'c', undefined].map((id) => languageOfPage(tied, id, 'ar'))).toEqual(['ar', 'en', 'ar', 'ar'])
  expect(languageOfPage(null, 'en', null)).toBeNull()
})
