import { describe, expect, it } from 'vitest'
import { documentPlayableRuntimeMinutes, removeSection, reorderSections, type Section, type StudioDocument } from './document'
import { parseKtb, serializeKtb } from './ktb'
import { createProject } from './project'
import { cutFirst, hasRunOfShow, setCutPlace } from './cutOrder'
import { runOfShow } from './runOfShow'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import type { Format } from './types'

const NOW = '2026-12-25T00:00:00.000Z'
const EPISODE = {
  id: 'episode',
  timelineLanes: ['held-beats'],
  structureTemplate: [
    { role: 'intro', label: 'Intro', said: 'read' },
    { role: 'topic', label: 'Topic', said: 'notes' },
    { role: 'break', label: 'Break', said: 'read', lengthApart: true },
    { role: 'sponsor', label: 'Sponsor read', said: 'read', mustSay: true },
  ],
} as unknown as Format
const words = (count: number) => Array.from({ length: count }, () => 'word').join(' ')
const part = (id: string, role: string, minutes: number | null, more: Partial<Section> = {}): Section => ({ id, role, title: id, body: '', ...(minutes === null ? {} : { plannedSeconds: minutes * 60 }), ...more })
/** Drawing 08's episode, four minutes and three seconds over. */
const show = (more: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'doc', title: 'The bakery that never closed', formatId: 'episode', status: 'draft', createdAt: NOW, updatedAt: NOW, target: { minutes: 45 },
  sections: [
    part('intro', 'intro', 0.75), part('oven', 'topic', 9), part('costs', 'topic', 11), part('break', 'break', 98 / 60),
    part('read', 'sponsor', 1), part('night', 'topic', 10), part('branch', 'topic', 9, { cutRank: 2 }), part('question', 'topic', 6, { cutRank: 1 }), part('outro', 'intro', 40 / 60),
  ],
  promises: [{ id: 'p', setupSectionId: 'break', setupText: 'After this', payoffSectionId: 'branch', createdAt: NOW }],
  ...more,
})
const run = (doc = show(), elsewhere?: ReadonlySet<string>) => runOfShow(doc, EPISODE, 150, elsewhere)
const order = (doc: StudioDocument) => cutFirst(doc, EPISODE).map(({ id }) => id)

describe('the run of show (ADR 0238 P-3b)', () => {
  it('starts each part where the one before it ends, and ends where the episode’s own clock does', () => {
    const { rows, end, target } = run()
    expect(rows.map(({ start }) => start)).toEqual([0, 45, 585, 1245, 1343, 1403, 2003, 2543, 2903])
    expect([end, target]).toEqual([2943, 2700])
    for (const doc of [show(), show({ sections: show().sections.map((section) => ({ ...section, body: words(37), plannedSeconds: undefined })) }), reorderSections(show(), 'question', 'intro'), removeSection(show(), 'night')])
      expect(run(doc).end).toBe(Math.round(documentPlayableRuntimeMinutes(doc, 150, EPISODE) * 60))
  })

  it('says when each must start for the end to be on time, and nothing before the show begins', () => {
    expect(run().rows.map(({ mustStartBy }) => mustStartBy)).toEqual([null, null, 342, 1002, 1100, 1160, 1760, 2300, 2660])
    expect(run(show({ target: undefined })).rows.every(({ mustStartBy }) => mustStartBy === null)).toBe(true)
  })

  it('lists what goes first in the writer’s order, each with the end once it and those before it are gone', () => {
    const { cutFirst: list, rows } = run()
    expect(list.map(({ row, thenEnds }) => [row.section.id, thenEnds])).toEqual([['question', 2583], ['branch', 2043]])
    expect(rows.find(({ section }) => section.id === 'branch')).toMatchObject({ cut: 2, endsWithout: 2403 })
  })

  it('never lists a break or a sponsor’s read, whatever its rank says', () => {
    const doc = show()
    expect(setCutPlace(doc, 'break', 0, EPISODE)).toBe(doc)
    expect(setCutPlace(doc, 'read', 0, EPISODE)).toBe(doc)
    const turned = { ...doc, sections: doc.sections.map((section) => (section.id === 'question' ? { ...section, role: 'break' } : section)) }
    expect(order(turned)).toEqual(['branch'])
    expect(run(turned).rows.map(({ fixed }) => fixed)).toEqual([false, false, false, true, true, false, false, true, false])
  })

  it('sees a tease nobody pays off, one whose payoff was cut, and one paid in another episode', () => {
    const at = (doc: StudioDocument, elsewhere?: ReadonlySet<string>) => run(doc, elsewhere).rows.find(({ section }) => section.id === 'break')!.tease
    expect(at(show())).toEqual({ setup: true, payoff: false })
    expect(run().rows[6]!.tease).toEqual({ setup: false, payoff: true })
    expect(at(removeSection(show(), 'branch'))).toMatchObject({ unpaid: 'cut' })
    const open = show({ promises: [{ id: 'p', setupSectionId: 'break', setupText: 'x', createdAt: NOW }] })
    expect(at(open)).toMatchObject({ unpaid: 'none' })
    expect(at(open, new Set(['p']))).toEqual({ setup: true, payoff: false })
  })

  it('is an episode’s, not a template’s, whose episode is not in it, nor a video’s', () => {
    expect(hasRunOfShow(EPISODE)).toBe(true)
    expect(hasRunOfShow({ ...EPISODE, structureTemplate: [...EPISODE.structureTemplate, { role: 'episode', label: 'The episode', said: 'never' }] } as Format)).toBe(false)
    expect(hasRunOfShow({ ...EPISODE, structureTemplate: [{ role: 'hook', label: 'Hook' }] } as Format)).toBe(false)
  })
})

describe('what goes first', () => {
  it('takes a part at a place, moves it and lets it go, and changes nothing when nothing moves', () => {
    const third = setCutPlace(show(), 'oven', 2, EPISODE)
    expect(order(third)).toEqual(['question', 'branch', 'oven'])
    expect(order(setCutPlace(third, 'oven', 0, EPISODE))).toEqual(['oven', 'question', 'branch'])
    expect(order(setCutPlace(third, 'question', 1, EPISODE))).toEqual(['branch', 'question', 'oven'])
    const off = setCutPlace(third, 'oven', null, EPISODE)
    expect(off.sections).toEqual(show().sections)
    expect(setCutPlace(third, 'question', 0, EPISODE)).toBe(third)
    expect(setCutPlace(show(), 'night', null, EPISODE)).toEqual(show())
  })

  it('gives a part back from Cuts at the place it had, though the rest moved', () => {
    const doc = setCutPlace(show(), 'oven', 2, EPISODE)
    const gone = doc.sections.find(({ id }) => id === 'question')!
    const without = setCutPlace(removeSection(doc, 'question'), 'oven', 0, EPISODE)
    expect(order(without)).toEqual(['oven', 'branch'])
    expect(order({ ...without, sections: [...without.sections, gone] })).toEqual(['question', 'oven', 'branch'])
  })

  it('stands in the page’s order where two people gave two parts one place, and can be put right', () => {
    const tied = show({ sections: show().sections.map((section) => (section.role === 'topic' ? { ...section, cutRank: 1 } : section)) })
    expect(order(tied)).toEqual(['oven', 'costs', 'night', 'branch', 'question'])
    expect(order(setCutPlace(tied, 'question', 1, EPISODE))).toEqual(['oven', 'question', 'costs', 'night', 'branch'])
  })

  it('goes through a project file, and a damaged one is none', () => {
    const doc = show({ sections: [part('a', 'topic', 1, { cutRank: 3 }), part('b', 'topic', 1, { cutRank: 'x' as unknown as number })] })
    const read = parseKtb(serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '1', materials: [], versions: {}, project: createProject({ id: 'p', now: NOW }), documents: [{ ...doc, promises: [], projectId: 'p' }] } as unknown as Parameters<typeof serializeKtb>[0])).documents[0]!
    expect(order(read)).toEqual(['a'])
    expect(read.sections[0]!.cutRank).toBe(3)
  })

  it('stays with the first of a divided part, and with a joined one only where both could go', () => {
    const two = splitSectionAt(show({ sections: [part('a', 'topic', 1, { body: 'One. Two.', cutRank: 1 })], promises: [] }), 'a', 5, { mintId: () => 'b' })
    expect(two.sections.map(({ cutRank }) => cutRank)).toEqual([1, undefined])
    expect(joinSectionWithNext(two, 'a').sections[0]!.cutRank).toBeUndefined()
    expect(order(joinSectionWithNext(setCutPlace(two, 'b', 0, EPISODE), 'a'))).toEqual(['a'])
  })
})
