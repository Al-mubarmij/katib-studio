import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import { guestSheet, guestSheetBlocks, guestSheetHtml, isGuestSheetEmpty, onSheet, setOnSheet, toldBlocks, topicsOf } from './guestSheet'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import type { Format } from './types'

const TOPIC = { role: 'topic', label: 'Topic', toGuest: true }
const FORMAT = { id: 'f', structureTemplate: [{ role: 'intro', label: 'Intro' }, TOPIC, { role: 'outro', label: 'Outro' }] } as unknown as Format
const doc = (title: string, sections: Partial<Section>[]) =>
  ({ id: 'e', title, formatId: 'f', status: 'draft', notes: '', materials: [], createdAt: '', updatedAt: '', sections: sections.map((section, at) => ({ id: `s${at}`, title: '', body: '', ...section })) }) as StudioDocument
const EN = { code: 'en', dir: 'ltr' } as const
const AR = { code: 'ar', dir: 'rtl' } as const
const episode = doc('The bakery', [{ role: 'intro', title: 'Intro' }, { role: 'topic', title: 'The oven' }, { role: 'topic', title: '  ' }, { role: 'topic', title: 'الفرن' }, { role: 'topic', title: 'The branch', offSheet: true }])
const template = doc('Template', [{ role: 'intro', body: 'Hello' }, { role: 'for-guest', title: 'For the guest', body: 'We record for 1 hour.\n\nأحضر سماعات.' }])
const make = (more: Partial<Parameters<typeof guestSheet>[0]> = {}) => guestSheet({ project: { title: 'Bread', metadata: {} } as never, episode, format: FORMAT, template, language: EN, ...more })

describe('what is on the sheet', () => {
  it('has the ticked topics that have a title, in the order of the page', () => {
    expect(topicsOf(episode, FORMAT)).toHaveLength(4)
    expect(make().topics.map(({ title }) => title)).toEqual(['The oven', 'الفرن'])
    expect(make().show).toBe('Bread')
    expect(make().episode).toBe('The bakery')
  })
  it('has the template’s words as they are now, and none where there is no template', () => {
    expect(toldBlocks(make()).map(({ text, rtl }) => [text, rtl])).toEqual([['We record for 1 hour.', false], ['أحضر سماعات.', true]])
    expect(toldBlocks(make({ template: null }))).toEqual([])
    expect(isGuestSheetEmpty(make({ template: null, episode: doc('E', []) }))).toBe(true)
  })
  it('shows its numbers as the project’s files do', () => {
    const project = { title: 'خبز', metadata: { numerals: 'arab' } } as never
    expect(toldBlocks(make({ project }))[0]!.text).toContain('١ hour')
  })
  it('runs in the project’s direction, with a title the other way right inside it', () => {
    const blocks = guestSheetBlocks(make({ language: AR }))
    const titles = blocks.filter(({ kind }) => kind === 'section-title')
    expect(titles.map(({ rtl }) => rtl)).toEqual([true, true])
    expect(titles[0]!.text).not.toBe('The oven')
    expect(titles[0]!.text.replace(/[⁦-⁩]/g, '')).toBe('The oven')
    expect(titles[1]!.text).toBe('الفرن')
    expect(guestSheetHtml(make({ language: AR }))).toContain('<html lang="ar" dir="rtl">')
    expect(guestSheetHtml(make({ language: AR }))).toContain('<bdi dir="ltr" lang="en">The oven</bdi>')
  })
  it('gives each topic, and nothing else, to be commented on', () => {
    const html = guestSheetHtml(make())
    expect([...html.matchAll(/data-section-id="([^"]*)"><pre class="script"/g)].map(([, id]) => id)).toEqual(['s1', 's3'])
    expect(html.match(/data-section-id/g)).toHaveLength(2)
  })
  it('escapes what was typed', () => {
    expect(guestSheetHtml(make({ episode: doc('<b>x', [{ role: 'topic', title: '</pre><script>' }]) }))).not.toMatch(/<script>|<b>x/)
  })
})

describe('the tick', () => {
  it('is on until it is taken off, and leaves nothing behind when it is put back', () => {
    expect(onSheet(episode.sections[1]!)).toBe(true)
    const off = setOnSheet(episode, 's1', false)
    expect(off.sections[1]).toEqual({ ...episode.sections[1], offSheet: true })
    expect(setOnSheet(off, 's1', true)).toEqual(episode)
    expect(setOnSheet(off, 's1', false)).toBe(off)
  })
  it('stays off in both halves of a part that is split, and where a part taken off is joined', () => {
    const one = doc('E', [{ role: 'topic', title: 'A', body: 'one two', offSheet: true }, { role: 'topic', title: 'B', body: 'three' }])
    const split = splitSectionAt(one, 's0', 4, { mintId: () => 'new', slots: FORMAT.structureTemplate })
    expect(split.sections.map(({ offSheet }) => offSheet)).toEqual([true, true, undefined])
    const other = { ...one, sections: [{ ...one.sections[0]!, offSheet: undefined }, { ...one.sections[1]!, offSheet: true as const }] }
    expect(joinSectionWithNext(other, 's0').sections[0]!.offSheet).toBe(true)
  })
})
