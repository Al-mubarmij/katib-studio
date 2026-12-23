import { describe, expect, it } from 'vitest'
import { createDocument, duplicateDocument, type StudioDocument } from './document'
import { emptyPackaging, isDefaultPackaging, packagingOf, updatePackagingOption, type Packaging } from './packaging'
import { hookTakes, testFull, toggleTest } from './packagingCandidates'
import { wordsMark } from './rehearsal'
import type { DocTakes, Take } from './takes'
import type { Format } from './types'

/** The A/B test marks and the hook's takes (ADR 0257 VD-12). */

const BLANK = createDocument({ id: 'format.test', structureTemplate: [], timelineLanes: [] } as unknown as Format, { now: '2026-12-20T09:00:00.000Z', id: 'doc' })

const marked = (packaging: Packaging) => packaging.titles.filter((title) => title.test).map((title) => title.id)
const toggled = (packaging: Packaging, ...ids: string[]) => ids.reduce((so, id) => toggleTest(so, 'title', id, 3), packaging)
const four: Packaging = { ...emptyPackaging(), titles: ['a', 'b', 'c', 'd'].map((id) => ({ id, text: `Title ${id}` })), primaryTitleId: 'a' }

describe('the test marks', () => {
  it('goes on and off a candidate, and leaves the others and the choice alone', () => {
    const on = toggled(four, 'b')
    expect(on.titles).toEqual([{ id: 'a', text: 'Title a' }, { id: 'b', text: 'Title b', test: true }, { id: 'c', text: 'Title c' }, { id: 'd', text: 'Title d' }])
    expect(on.primaryTitleId).toBe('a')
    expect(toggled(on, 'b')).toEqual(four)
  })

  it('refuses one past the most the destination takes, each kind counted alone', () => {
    const full = toggled(four, 'a', 'b', 'd')
    expect(marked(full)).toEqual(['a', 'b', 'd'])
    expect(testFull(full, 'title', 3)).toBe(true)
    expect(toggleTest(full, 'title', 'c', 3)).toBe(full)
    expect(testFull(full, 'thumbnailText', 3)).toBe(false)
    expect(toggleTest(full, 'thumbnailText', 'thumb-1', 3).thumbnailTexts[0]?.test).toBe(true)
    expect(marked(toggled(full, 'a', 'c'))).toEqual(['b', 'c', 'd'])
    expect(toggleTest(four, 'title', 'nowhere', 3)).toBe(four)
  })

  it('is kept by an edit of the words, a read of the record and a copy, and any other value is no mark', () => {
    const on = updatePackagingOption(toggled(four, 'b'), 'title', 'b', 'Another')
    expect(on.titles[1]).toEqual({ id: 'b', text: 'Another', test: true })
    expect(packagingOf({ packaging: JSON.parse(JSON.stringify(on)) as unknown })).toEqual(on)
    expect(marked(packagingOf({ packaging: { ...four, titles: [{ id: 'a', text: '', test: 'yes' }, { id: 'b', text: '', test: 1 }] } }))).toEqual([])
    const copy = duplicateDocument({ ...BLANK, packaging: on }, { now: '2026-12-21T09:00:00.000Z', id: 'copy', sectionId: () => 'copied' })
    expect(packagingOf(copy).titles.map((title) => title.test)).toEqual([undefined, true, undefined, undefined])
  })

  it('is worth keeping on candidates that have no words yet', () => {
    expect(isDefaultPackaging(emptyPackaging())).toBe(true)
    expect(isDefaultPackaging(toggleTest(emptyPackaging(), 'title', 'title-2', 3))).toBe(false)
  })
})

const words = (count: number) => Array.from({ length: count }, (_, index) => `w${index}`).join(' ')
const take = (id: string, text: string, more: Partial<Take> = {}): Take => ({ id, anchorId: 'a', text, preview: text, name: '', note: '', createdAt: '2026-12-20T09:00:00.000Z', state: 'kept', ...more })
const filed = (currentId: string | null, ...takes: Take[]): DocTakes => ({ anchors: [{ id: 'a', sectionId: 'hook', text: '', currentId }], takes })
const doc = (body: string, more: object = {}): StudioDocument => ({
  ...BLANK,
  sections: [
    { id: 'one', title: 'First', body: words(300) },
    { id: 'hook', title: 'Hook', body, role: 'hook', ...more },
  ],
})

describe('the hook’s takes', () => {
  it('lists what is in the section first while no take has been left, then the others in their order', () => {
    const rows = hookTakes(doc(words(50)), filed(null, take('t1', words(75)), take('t2', words(100), { name: 'Slow' }), take('gone', 'x', { state: 'cut' })), 150, false)
    expect(rows.map(({ id, live, seconds, name }) => [id, live, seconds, name])).toEqual([[null, true, 22, ''], ['t1', false, 33, ''], ['t2', false, 44, 'Slow']])
  })

  it('keeps every take in its place when another is in the section, and reads that one from the page', () => {
    const rows = hookTakes(doc(words(75)), filed('t2', take('t1', words(50)), take('t2', 'as it was filed')), 150, false)
    expect(rows.map(({ id, live, seconds }) => [id, live, seconds])).toEqual([['t1', false, 22], ['t2', true, 33]])
  })

  it('follows the pace', () => {
    expect(hookTakes(doc(words(50)), filed(null), 100, false)[0]?.seconds).toBe(33)
  })

  it('has the kept read’s time for the take it was read from, and the estimate for the rest', () => {
    const read = { seconds: 34, words: 75, on: '2026-12-20', mark: wordsMark(words(75)) }
    const rows = hookTakes(doc(words(50), { read }), filed(null, take('t1', words(75))), 150, false)
    expect(rows.map(({ seconds, read: kept }) => [seconds, kept?.seconds])).toEqual([[22, undefined], [34, 34]])
  })

  it('adds the silence held in the section to the take in it, and to no other', () => {
    const held = { ...doc(words(50)), heldBeats: [{ id: 'b', sectionId: 'hook', durationSeconds: 5, createdAt: '2026-12-20T09:00:00.000Z' }] }
    expect(hookTakes(held, filed(null, take('t1', words(75))), 150, true).map(({ seconds }) => seconds)).toEqual([27, 33])
  })

  it('reads the first section where no section is the hook, and nothing where there is no section', () => {
    const plain = { ...doc(words(50)), sections: [{ id: 'one', title: 'First', body: words(25) }] }
    expect(hookTakes(plain, filed(null), 150, false)).toMatchObject([{ live: true, seconds: 11 }])
    expect(hookTakes({ ...plain, sections: [] }, filed(null), 150, false)).toEqual([])
  })
})
