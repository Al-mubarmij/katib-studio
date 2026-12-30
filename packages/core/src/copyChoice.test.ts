import { describe, expect, it } from 'vitest'
import { endedOn, lastDayIn, saysWhere, somethingToChoose, toChoose, withChosen } from './copyChoice'
import { cameFromOf, factCameFrom, pageCameFrom } from './cameFrom'
import type { MaterialItem, RangeComment, StudioDocument } from './document'
import type { KtbBundle } from './ktbFormat'
import { withPageIds } from './pageFolders'
import type { Project } from './project'
import { newFact, setFactField, type Fact } from './projectFacts'

const T = '2027-02-10T09:00:00.000Z'
const fact = (id: string, words: string, language: 'ar' | 'en' = 'en'): Fact => newFact(words, language, { id, now: T, wordingId: `${id}-1` })

describe('until when a fact is true', () => {
  it.each([
    ['89 riyals until 31 March', '2027-03-31'],
    ['89 riyals till March 31st, 2027', '2027-03-31'],
    ['Free delivery through Wednesday 31 March', '2027-03-31'],
    ['٨٩ ريالًا للقائمة حتى ٣١ مارس', '2027-03-31'],
    ['89 ريالًا حتى الأربعاء 31 مارس 2027', '2027-03-31'],
    ['العرض ينتهي 5 آذار', '2027-03-05'],
    ['until 2027-03-31', '2027-03-31'],
    ['until the end of March', '2027-03-31'],
    ['حتى نهاية فبراير', '2027-02-28'],
    ['until 5 January', '2028-01-05'],
    ['until 3 March, and for the list until 9 March', '2027-03-09'],
    ['109 riyals', null],
    ['roasted on 31 March', null],
    ['until we run out', null],
    ['until 31 riyals', null],
    ['حتى نهاية رمضان', null],
  ])('%s', (words, day) => expect(lastDayIn(words, '2027-02-10')).toBe(day))
  it('has ended the day after it', () => {
    const list = fact('a', '٨٩ ريالًا حتى ٣١ مارس', 'ar')
    expect(endedOn(list, '2027-03-31')).toBeNull()
    expect(endedOn(list, '2027-04-01')).toBe('2027-03-31')
    expect(endedOn(setFactField(fact('b', '89 riyals'), 'condition', 'Only until 31 March'), '2027-04-01')).toBe('2027-03-31')
  })
})

const comment = (id: string, more: Partial<RangeComment> = {}): RangeComment => ({ id, body: id, state: 'open', createdAt: T, updatedAt: T, anchor: { id: `${id}-a`, sectionId: 's', start: 0, end: 0, quote: '', prefix: '', suffix: '', state: 'attached' } as unknown as RangeComment['anchor'], ...more })
const page = (id: string, more: Partial<StudioDocument> = {}): StudioDocument =>
  ({ id, projectId: 'p', title: id, formatId: 'post', status: 'draft', createdAt: T, updatedAt: T, sections: [{ id: `${id}-s`, title: '', body: id }], ...more }) as StudioDocument
const material = (id: string) => ({ id, title: id, kind: 'note', body: '' }) as unknown as MaterialItem
const formatOf = () => ({ stages: [{ id: 'draft', label: 'Draft' }, { id: 'published', label: 'Published', out: true }] }) as never
const pages = [page('home', { comments: [comment('asked', { for: { name: 'Lina' } }), comment('yes', { verdict: { said: 'yes' } as never })] }), page('ad', { day: '2027-03-14', episodeStage: 'published', materials: [material('m')] }), page('mail', { day: '2027-03-20' })]
const project = {
  id: 'p', title: 'Round one', createdAt: T, updatedAt: T, documentIds: ['home', 'ad', 'mail'], sharedMaterials: [], sharedId: 'on-account',
  facts: [fact('price', '109 riyals'), { ...fact('list', '89 riyals until 31 March'), comments: [comment('about', { by: '2027-03-01' })] }],
  metadata: { folders: { f: 'Ads', g: 'Empty' }, folderOrder: { f: 'a', g: 'b' }, inFolder: { ad: 'f' }, dayNotes: { '2027-03-14': 'Launch' } },
} as unknown as Project
const had = { versions: 4, today: '2027-04-29', title: 'Round one (Copy)', formatOf }
const bundle = { ktbFormatVersion: 1, app: 'katib-studio', appVersion: '1', project, documents: pages, materials: [], versions: { home: [{ id: 'v', docId: 'home', snapshot: pages[0] }], ad: [{ id: 'w', docId: 'ad', snapshot: pages[1] }] }, cuts: {}, savedLines: [{ id: 'l', docId: 'ad' }] } as unknown as KtbBundle

describe('what comes along', () => {
  const asked = toChoose(project, pages, had)
  it('has each thing there is, and ticks what is not over', () => {
    expect(asked).toMatchObject({ questions: 2, comments: 1, days: 2, versions: 4 })
    expect(asked.pages.map(({ id, folder }) => [id, folder?.name])).toEqual([['ad', 'Ads'], ['home', undefined], ['mail', undefined]])
    expect(asked.facts.map(({ id, ended }) => [id, ended])).toEqual([['price', null], ['list', '2027-03-31']])
    expect([...asked.first.facts]).toEqual(['price'])
    expect(asked.first).toMatchObject({ questions: true, comments: true, days: false, versions: false })
    expect(toChoose(project, pages, { ...had, today: '2027-03-20' }).first).toMatchObject({ days: true, facts: new Set(['price', 'list']) })
  })
  it('asks nothing of one page alone', () => {
    const plain = { ...project, facts: undefined, documentIds: ['mail'] } as Project
    expect(somethingToChoose(toChoose(plain, [pages[2]!], had))).toBe(false)
    expect(somethingToChoose(asked)).toBe(true)
  })
  it('leaves what is not ticked, and keeps the materials of a page left behind', () => {
    const made = withChosen(bundle, { ...asked.first, title: 'Round two', pages: new Set(['home', 'mail']), questions: false }, formatOf)
    expect(made.project).toMatchObject({ title: 'Round two', documentIds: ['home', 'mail'], sharedMaterials: [{ id: 'm' }], metadata: { folders: { g: 'Empty' }, folderOrder: { g: 'b' } } })
    expect(made.project.metadata).not.toHaveProperty('dayNotes')
    expect(made.project.facts!.map(({ id }) => id)).toEqual(['price'])
    expect(made.documents.map(({ id, day, comments }) => [id, day, comments?.map((one) => one.id)])).toEqual([['home', undefined, ['yes']], ['mail', undefined, undefined]])
    expect(Object.keys(made.versions)).toEqual(['home'])
    expect(made.versions.home![0]!.snapshot.comments!.map(({ id }) => id)).toEqual(['yes'])
    expect(made.savedLines).toEqual([])
    // The first round is as it was.
    expect(project.documentIds).toHaveLength(3)
    expect(pages[1]).toMatchObject({ day: '2027-03-14', episodeStage: 'published' })
  })
  it('has not gone out, where the days stay behind', () => {
    const all = withChosen(bundle, { ...asked.first, facts: new Set(['price', 'list']), comments: false }, formatOf)
    expect(all.documents[1]).not.toHaveProperty('episodeStage')
    expect(all.documents[0]!.comments!.map(({ id }) => id)).toEqual(['asked'])
    expect(all.project.facts![1]!.comments).toHaveLength(1)
    const whole = withChosen(bundle, { ...asked.first, days: true }, formatOf)
    expect(whole.documents[1]).toMatchObject({ day: '2027-03-14', episodeStage: 'published' })
  })
  it('says what it is a copy of, and each page which one', () => {
    const made = saysWhere(bundle, project, '2027-04-29T10:00:00.000Z').project
    const copy = withPageIds({ ...made, metadata: { ...made.metadata } }, (id) => (id === 'mail' ? undefined : `new-${id}`))
    expect(cameFromOf(copy)).toMatchObject({ id: 'p', sharedId: 'on-account', title: 'Round one', pages: { 'new-home': 'home', 'new-ad': 'ad' } })
    expect(pageCameFrom(copy, 'new-ad')).toBe('ad')
    expect(pageCameFrom(copy, 'made-since')).toBeNull()
    expect(factCameFrom(copy, copy.facts![0]!)).toBe(true)
    expect(factCameFrom(copy, { ...copy.facts![0]!, createdAt: '2027-05-01T00:00:00.000Z' })).toBe(false)
    expect(factCameFrom(project, project.facts![0]!)).toBe(false)
  })
})
