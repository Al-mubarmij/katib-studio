import { describe, expect, it } from 'vitest'
import { goneMaterials, withoutMaterials } from './deleteForGood'
import type { StudioDocument } from './document'
import { asNobodys, handedTo, handOversFor, heldBy, holdersOf, keptWords, outPage, withHandOver, withNamesOut, withoutHandOver, withoutPagesWords, withOutIds, KEYS, LAST_KEPT, type HandOver } from './handOver'
import { changesSince } from './outChanges'
import { keysOf, outGroups, stateOf } from './outPages'
import type { Project } from './project'

const project = (over: Partial<Project> = {}): Project => ({ id: 'p', title: 'Rawa', createdAt: '', updatedAt: '', documentIds: [], sharedMaterials: [], ...over })
const over = (id: string, day: number, who = 'Sara'): Omit<HandOver, 'pages'> => ({ id, at: `2027-03-${String(day).padStart(2, '0')}T09:00:00.000Z`, for: who, items: ['pages'], language: 'en' })
const page = (id: string, words: string) => outPage(id, id, 'en', [{ id: `${id}-1`, label: 'Hero', words }])
const doc = (id: string, title: string, sections: { id: string; title?: string; body: string; role?: string; handoffNote?: string }[], more: object = {}) =>
  ({ id, title, formatId: 'f', status: 'draft', notes: '', createdAt: '', updatedAt: '', sections: sections.map((one) => ({ title: '', ...one })), ...more }) as unknown as StudioDocument
const source = (document: StudioDocument) => ({ typed: document, shown: document, format: null })

describe('what went out', () => {
  it('is what each person was last given of each page', () => {
    let held = withHandOver(project(), over('1', 3), [page('home', 'One'), page('faq', 'Ask')])
    held = withHandOver(held, over('2', 5), [page('home', 'Two')])
    held = withHandOver(held, over('3', 6, 'Omar'), [page('home', 'Two')])
    expect(held.wentOut).toHaveLength(3)
    expect(handedTo(held)).toEqual(['Omar', 'Sara'])
    expect([...heldBy(held, 'sara ')].map(([id, { at, state }]) => [id, at.slice(8, 10), state?.parts?.[0]?.words])).toEqual([['home', '05', 'Two'], ['faq', '03', 'Ask']])
    expect(heldBy(held, 'Sara', '1').get('home')?.state?.parts?.[0]?.words).toBe('One')
    expect(holdersOf(held, 'home').map(({ who }) => who)).toEqual(['Omar', 'Sara'])
  })
  it('keeps the last few for each person, and an older one that is the last to have given a page', () => {
    let held = withHandOver(project(), over('0', 1), [page('faq', 'Ask')])
    for (let day = 2; day < 8; day += 1) held = withHandOver(held, over(String(day), day), [page('home', `Day ${day}`)])
    expect(handOversFor(held, 'Sara').map(({ id }) => id)).toEqual(['7', '6', '5', '0'])
    expect(LAST_KEPT).toBe(3)
    expect(held.wentOut!.map(({ parts }) => parts![0]!.words).sort()).toEqual(['Ask', 'Day 5', 'Day 6', 'Day 7'])
  })
  it('lets the oldest words go over its size, never the ones just handed over, and says who had the page', () => {
    let held = withHandOver(project(), over('1', 1), [page('home', 'a'.repeat(60))], 100)
    held = withHandOver(held, over('2', 2), [page('home', 'b'.repeat(200))], 100)
    expect(held.wentOut!.map(({ parts }) => Boolean(parts)).sort()).toEqual([false, true])
    expect(heldBy(held, 'Sara').get('home')?.state?.parts?.[0]?.words).toBe('b'.repeat(200))
    expect(heldBy(held, 'Sara', '1').get('home')).toMatchObject({ at: over('1', 1).at, state: { title: 'home' } })
    expect(keptWords(held)).toBeGreaterThan(200)
    // Handed over again as it was, its words are back.
    expect(heldBy(withHandOver(held, over('3', 3), [page('home', 'a'.repeat(60))], 1000), 'Sara').get('home')?.state?.parts?.[0]?.words).toBe('a'.repeat(60))
  })
  it('one taken back leaves nothing of itself', () => {
    const held = withHandOver(project(), over('1', 1), [page('home', 'One')])
    expect(withoutHandOver(held, '1')).toEqual(project())
  })
  it('does not keep alive what was deleted for good', () => {
    const from = outPage('home', 'home', 'en', [{ id: 'a', label: 'Proof', key: 'home.proof', words: 'I stopped buying coffee', from: ['m1'] }, { id: 'b', label: 'Hero', words: 'Ours' }])
    const held = withHandOver(project(), over('1', 1), [from])
    const clean = withoutMaterials(held, goneMaterials([{ id: 'm1' }]))
    expect(JSON.stringify(clean)).not.toContain('I stopped')
    expect(clean.wentOut![0]!.parts).toEqual([{ id: 'a', label: 'Proof', words: '', key: 'home.proof', letGo: true }, { id: 'b', label: 'Hero', words: 'Ours' }])
    expect(withoutPagesWords(held, new Set(['home'])).wentOut![0]!.parts).toBeUndefined()
  })
  it('goes with a file under its new ids, and not with a duplicate', () => {
    const held = withNamesOut(withHandOver(project({ metadata: { adNames: { ad: 'B-2-AR', 'ad:tr': 'B-2-EN' }, refused: { 'ad 2027-03-10': { why: 'Health' } } } }), over('1', 1), [page('home', 'One')]), KEYS, { 'home-1': 'home.hero' })
    const ids = { page: (id: string) => ({ home: 'H', ad: 'A' })[id], part: (id: string) => (id === 'home-1' ? 'H1' : undefined), material: () => undefined }
    const moved = withOutIds(held, ids)
    expect(moved.metadata).toEqual({ adNames: { A: 'B-2-AR', 'A:tr': 'B-2-EN' }, refused: { 'A 2027-03-10': { why: 'Health' } }, outKeys: { H1: 'home.hero' } })
    expect(heldBy(moved, 'Sara').get('H')?.state?.parts?.[0]).toMatchObject({ id: 'H1', words: 'One' })
    expect(asNobodys(held)).toEqual(project({ metadata: {} }))
  })
})

describe('what changed since', () => {
  const was = [{ id: 'a', body: 'We roast when you ask.' }, { id: 'b', body: '89 riyals', handoffNote: 'Under the price' }, { id: 'c', body: 'Ask us' }, { id: 'd', body: 'Skip' }]
  const now = [{ id: 'b', body: '109 riyals', handoffNote: 'Under the price' }, { id: 'a', body: 'We roast when you ask.' }, { id: 'n', body: 'Card refused' }, { id: 'd', body: 'Skip' }]
  const state = (sections: typeof was, title = 'Home') => stateOf(source(doc('home', title, sections)), 'en', {})
  it('names what changed, what is new, what is gone and what only moved', () => {
    const [change] = changesSince(new Map([['home', { at: 'x', state: state(was) }]]), [state(now)], () => true)!
    expect(change!.kind).toBe('changed')
    expect(change!.same).toBe(1)
    expect(change!.parts.map(({ id, kind, words }) => [id, kind, words[0]!.was, words[0]!.now])).toEqual([
      ['b', 'changed', '89 riyals', '109 riyals'],
      ['c', 'gone', 'Ask us', undefined],
      ['a', 'moved', undefined, 'We roast when you ask.'],
      ['n', 'new', undefined, 'Card refused'],
    ])
  })
  it('says what they have that is not in this folder, and what they have no more', () => {
    const held = new Map(['home', 'faq', 'old'].map((id) => [id, { at: 'x', state: outPage(id, id, 'en', [{ id: `${id}1`, label: '', words: id }]) }]))
    const changes = changesSince(held, [outPage('home', 'home', 'en', [{ id: 'home1', label: '', words: 'home' }]), page('new', 'New')], (id) => id !== 'old')!
    expect(changes.map(({ page: id, kind }) => [id, kind])).toEqual([['home', 'same'], ['new', 'new'], ['faq', 'left'], ['old', 'gone']])
    expect(changesSince(new Map(), [], () => true)).toBeNull()
  })
})

describe('the name a part goes out by', () => {
  const home = (title: string, second = 'What it costs') => doc('home', 'Home', [{ id: 'a', title, body: 'One' }, { id: 'b', title: second, body: 'Two' }])
  it('is made once and follows neither the heading nor the place', () => {
    const first = keysOf(outGroups(null, [source(home('Hero'))], 'en'))
    expect(first).toEqual({ a: 'home.hero', b: 'home.what-it-costs' })
    const holder = { documentIds: ['home'], metadata: { outKeys: first } }
    const later = { ...home('Opening'), sections: [...home('Opening').sections].reverse() }
    expect(keysOf(outGroups(holder, [source(later)], 'en'))).toEqual(first)
    // Another part under the old heading is another part.
    const added = { ...later, sections: [...later.sections, { ...later.sections[0]!, id: 'c', title: 'Hero' }] }
    expect(keysOf(outGroups(holder, [source(added)], 'en')).c).toBe('home.hero-2')
  })
  it('is one for a pair, in English, and English stands first', () => {
    const arabic = doc('ar', 'الصفحة', [{ id: 'x', role: 'hero', title: 'الافتتاحية', body: 'قهوة' }])
    const english = doc('en', 'Home', [{ id: 'y', role: 'hero', title: 'Hero', body: 'Coffee' }])
    const holder = { documentIds: ['ar', 'en'], metadata: { otherLanguage: { ar: { page: 'en', in: 'ar' }, en: { page: 'ar', in: 'en' } } } }
    const [group, ...rest] = outGroups(holder, [source(arabic), source(english)], 'ar')
    expect(rest).toEqual([])
    expect(group!.languages).toEqual(['en', 'ar'])
    expect(group!.rows.map(({ key, cells }) => [key, cells.en?.part.body, cells.ar?.part.body])).toEqual([['home.hero', 'Coffee', 'قهوة']])
  })
  it('says something of an Arabic page with no other', () => {
    const keys = keysOf(outGroups(null, [source(doc('ar', 'الصفحة', [{ id: 'x', role: 'hero', title: 'الافتتاحية', body: 'قهوة' }, { id: 'z', role: 'faq', title: 'أسئلة', body: 'كم؟' }]))], 'ar'))
    expect(keys).toEqual({ x: 'page.hero', z: 'page.faq' })
  })
})
