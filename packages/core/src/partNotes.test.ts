import { describe, expect, it } from 'vitest'
import { mustSayLines, runChecks } from './checks'
import type { Section, StudioDocument } from './document'
import { parseKtb, serializeKtb } from './ktb'
import { mustSayOf, setPartNote, soundCueOf } from './partNotes'
import { createProject } from './project'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import type { Format } from './types'

const NOW = '2026-12-25T00:00:00.000Z'
const EPISODE = {
  id: 'episode',
  checkIds: ['must-say'],
  timelineLanes: [],
  structureTemplate: [{ role: 'topic', label: 'Topic' }, { role: 'sponsor', label: 'Sponsor read', mustSay: true }],
} as unknown as Format
const section = (body: string, more: Partial<Section> = {}): Section => ({ id: 'a', title: 'Rihla Olive Oil', body, role: 'sponsor', ...more })
const doc = (...sections: Section[]): StudioDocument => ({ id: 'doc', title: 'An episode', formatId: 'episode', status: 'draft', sections, createdAt: NOW, updatedAt: NOW })
const said = (mustSay: string, body: string) => mustSayLines(section(body, { mustSay })).map((line) => line.said)

describe('what a read must say (ADR 0238 P-3a)', () => {
  it('is one line to an item, each said once its words are in the read', () => {
    expect(mustSayLines(section('This episode is sponsored by Rihla Olive Oil. Go to rihla.example.', { mustSay: '- sponsored by Rihla Olive Oil\n\nrihla.example\nthe code BREAD' }))).toEqual([
      { line: 'sponsored by Rihla Olive Oil', said: true },
      { line: 'rihla.example', said: true },
      { line: 'the code BREAD', said: false },
    ])
  })

  it('is said whatever the case of its letters, and only by whole words', () => {
    expect(said('the code BREAD', 'Use The Code bread.')).toEqual([true])
    expect(said('bread', 'Breadcrumbs')).toEqual([false])
  })

  it.each([
    ['زيت رحلة', 'زَيْتُ رِحْلَة من عجلون'],
    ['زَيْتُ رِحْلَةَ', 'هذه الحلقة برعاية زيت رحلة.'],
    ['زَيْتُ رِحْلَةَ', 'هذه الحلقة برعاية زيتِ رحلةٍ.'],
    ['رمز الخصم BREAD', 'ورمز الخصم bread عند الدفع'],
    ['شـحن مجاني', 'ولكم شحن مجّانيّ'],
  ])('%s is in «%s», with its marks or without them', (line, body) => expect(said(line, body)).toEqual([true]))

  it('is not said by the title, which nobody reads aloud', () => {
    expect(said('Rihla Olive Oil', '')).toEqual([false])
  })

  it('is listed by Review writing in the read it is missing from, and by no other part', () => {
    const asked = { mustSay: 'ships across Jordan\nBREAD' }
    const findings = runChecks(doc(section('The code is BREAD.', asked), section('', { ...asked, id: 'b', role: 'topic' })), { format: EPISODE })
    expect(findings.map(({ check, sectionId, snippet }) => [check, sectionId, snippet])).toEqual([['must-say', 'a', 'ships across Jordan']])
    expect(runChecks(doc(section('', asked)), { format: { ...EPISODE, checkIds: [] } })).toEqual([])
  })
})

it('a break with no words in it is not a gap, and any other part is', () => {
  const format = { ...EPISODE, checkIds: ['coverage'], structureTemplate: [...EPISODE.structureTemplate, { role: 'break', label: 'Break', lengthApart: true }] } as Format
  const findings = runChecks(doc(section('', { role: 'break' }), section('', { id: 'b' })), { format })
  expect(findings.map(({ sectionId }) => sectionId)).toEqual(['b'])
})

describe('what a part carries beside its words', () => {
  it('is kept as it is typed, and leaves nothing behind when it is emptied', () => {
    const start = doc(section('x'))
    const typed = setPartNote(start, 'a', 'mustSay', 'one\n')
    expect(typed.sections[0]!.mustSay).toBe('one\n')
    expect(setPartNote(typed, 'a', 'mustSay', 'one\n')).toBe(typed)
    expect(setPartNote(typed, 'a', 'mustSay', ' ').sections[0]).toEqual(start.sections[0])
    expect(setPartNote(start, 'nobody', 'soundCue', 'Theme')).toBe(start)
  })

  it('goes through a project file, and a damaged one still opens', () => {
    const kept = doc(section('x', { mustSay: 'one\ntwo', soundCue: 'Theme' }), section('y', { id: 'b', mustSay: 4 as unknown as string, soundCue: [] as unknown as string }))
    const read = parseKtb(serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '1', materials: [], versions: {}, project: createProject({ id: 'p', now: NOW }), documents: [{ ...kept, projectId: 'p' }] } as unknown as Parameters<typeof serializeKtb>[0])).documents[0]!
    expect(read.sections[0]).toMatchObject({ mustSay: 'one\ntwo', soundCue: 'Theme' })
    expect([mustSayOf(read.sections[1]!), soundCueOf(read.sections[1]!)]).toEqual(['', ''])
  })

  it('stays with the first of a divided part, and both parts’ lines are in a joined one', () => {
    const two = splitSectionAt(doc(section('One. Two.', { mustSay: 'one', soundCue: 'Theme' })), 'a', 5, { mintId: () => 'b' })
    expect(two.sections.map(({ mustSay, soundCue }) => [mustSay, soundCue])).toEqual([['one', 'Theme'], [undefined, undefined]])
    const joined = joinSectionWithNext(setPartNote(setPartNote(two, 'b', 'mustSay', 'two'), 'b', 'soundCue', 'Out'), 'a').sections[0]!
    expect([joined.mustSay, joined.soundCue]).toEqual(['one\ntwo', 'Theme'])
  })
})
