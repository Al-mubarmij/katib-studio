import { describe, expect, it } from 'vitest'
import {
  documentPlayableRuntimeMinutes,
  sectionMinutes,
  sectionPlayableRuntimeMinutes,
  type Section,
  type StudioDocument,
} from './document'
import { parseKtb, serializeKtb } from './ktb'
import { derivedChapters } from './packagingInstrument'
import {
  formatLength,
  formatPlanned,
  partLength,
  partsWithNoLength,
  plannedSecondsOf,
  readLength,
  saidOf,
  setPlannedSeconds,
  setSaid,
} from './plannedLength'
import { createProject } from './project'
import { runtimeMinutesForText } from './runtime'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import type { Format } from './types'

const NOW = '2026-12-25T00:00:00.000Z'
/** How long that many words take, at the pace asked for below. */
const takes = (n: number) => runtimeMinutesForText(words(n), 150) * 60
const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ')

const EPISODE = {
  id: 'episode',
  lengthUnit: 'run-min',
  timelineLanes: ['held-beats'],
  structureTemplate: [
    { role: 'intro', label: 'Intro', said: 'read' },
    { role: 'topic', label: 'Topic', said: 'notes' },
    { role: 'break', label: 'Break', said: 'read', lengthApart: true },
    { role: 'guest', label: 'For the guest', said: 'never' },
  ],
} as unknown as Format
const TALK = { ...EPISODE, id: 'talk', structureTemplate: EPISODE.structureTemplate.slice(0, 3) } as unknown as Format
const VIDEO = { ...EPISODE, id: 'video', structureTemplate: [{ role: 'intro', label: 'Intro' }, { role: 'topic', label: 'Topic' }] } as unknown as Format

const section = (id: string, role: string | undefined, body: string, more: Partial<Section> = {}): Section => ({ id, title: id, body, ...(role ? { role } : {}), ...more })
const doc = (sections: Section[]): StudioDocument => ({ id: 'doc', title: 'An episode', formatId: 'episode', status: 'draft', sections, createdAt: NOW, updatedAt: NOW })

describe('how a part is said (ADR 0238)', () => {
  it('is what the Format says of its role, until the writer says otherwise', () => {
    expect(saidOf(section('a', 'intro', ''), EPISODE)).toBe('read')
    expect(saidOf(section('a', 'topic', ''), EPISODE)).toBe('notes')
    expect(saidOf(section('a', undefined, ''), EPISODE)).toBe('read')
    expect(saidOf(section('a', 'guest', ''), EPISODE)).toBeNull()
    expect(saidOf(section('a', 'topic', '', { spoken: 'free' }), EPISODE)).toBe('free')
    expect(saidOf(section('a', 'topic', '', { spoken: 'read' }), VIDEO)).toBeNull()
  })

  it('is kept only where it differs from that', () => {
    const start = doc([section('a', 'topic', '')])
    const read = setSaid(start, 'a', 'read', EPISODE)
    expect(read.sections[0]!.spoken).toBe('read')
    expect(setSaid(read, 'a', 'notes', EPISODE).sections[0]).toEqual(start.sections[0])
    expect(setSaid(start, 'a', 'notes', EPISODE)).toBe(start)
  })
})

describe('how long a part is', () => {
  it('a part read word for word takes its words’ time, and the length typed once there is one', () => {
    const intro = section('a', 'intro', words(150))
    expect(partLength(intro, EPISODE, 150)).toEqual({ said: 'read', seconds: takes(150), words: takes(150), open: false })
    expect(partLength({ ...intro, plannedSeconds: 90 }, EPISODE, 150)).toMatchObject({ seconds: 90, planned: 90, words: takes(150), open: false })
  })

  it('a part from notes, or unscripted, has none until one is typed', () => {
    const topic = section('a', 'topic', words(150))
    expect(partLength(topic, EPISODE, 150)).toMatchObject({ seconds: 0, words: takes(150), open: true })
    expect(partLength({ ...topic, spoken: 'free' }, EPISODE, 150)).toMatchObject({ seconds: 0, open: true })
    expect(partLength({ ...topic, plannedSeconds: 660 }, EPISODE, 150)).toMatchObject({ seconds: 660, open: false })
  })

  it('a break is as long as its ads, and its words add their own', () => {
    const rest = section('a', 'break', words(25))
    expect(partLength(rest, EPISODE, 150)).toMatchObject({ seconds: takes(25), open: true })
    expect(partLength({ ...rest, plannedSeconds: 90 }, EPISODE, 150)).toMatchObject({ seconds: 90 + takes(25), open: false })
  })

  it('a length out of reason is none', () => {
    for (const plannedSeconds of [-1, 1.5, Number.NaN, 1e9, '90' as unknown as number]) expect(plannedSecondsOf({ plannedSeconds })).toBeUndefined()
    expect(plannedSecondsOf({ plannedSeconds: 0 })).toBe(0)
  })
})

describe('one clock', () => {
  const episode = doc([
    section('a', 'intro', words(150)),
    section('b', 'topic', words(300), { plannedSeconds: 600 }),
    section('c', 'topic', words(300)),
    section('d', 'break', words(25), { plannedSeconds: 90 }),
    section('e', 'guest', words(300)),
  ])

  it('an episode is as long as its parts, wherever it is asked', () => {
    const starts = [0, takes(150), takes(150) + 600, takes(150) + 600, takes(150) + 690 + takes(25)].map(Math.floor)
    const seconds = [takes(150), 600, 0, 90 + takes(25), 0]
    expect(episode.sections.map((part) => Math.round(sectionPlayableRuntimeMinutes(episode, part, 150, EPISODE) * 60))).toEqual(seconds.map(Math.round))
    expect(episode.sections.map((part) => Math.round(sectionMinutes(episode, part, 150, EPISODE) * 60))).toEqual(seconds.map(Math.round))
    expect(documentPlayableRuntimeMinutes(episode, 150, EPISODE) * 60).toBeCloseTo(seconds.reduce((sum, part) => sum + part, 0))
    expect(derivedChapters(episode, { speakingWpm: 150, format: EPISODE }).map((chapter) => chapter.startSeconds)).toEqual(starts)
    expect(partsWithNoLength(episode, EPISODE)).toBe(1)
    expect(formatPlanned(episode, TALK, 640, 38)).toBe('38 min planned, 1 with no length · 640 words')
    expect(formatPlanned(doc([section('a', 'intro', '')]), TALK, 1, 38)).toBe('38 min planned · 1 word')
    expect(formatPlanned(episode, EPISODE, 93, 38)).toBe('93 words')
    expect(formatPlanned(episode, { ...TALK, lengthUnit: 'words' }, 93, 38)).toBe('93 words')
  })

  it('a video’s times are its words’, whatever a section carries', () => {
    const video = doc(episode.sections.map((part) => ({ ...part, spoken: 'free' as const })))
    const plain = doc(episode.sections.map(({ plannedSeconds: _typed, ...part }) => part))
    for (const part of video.sections) expect(sectionPlayableRuntimeMinutes(video, part, 150, VIDEO)).toBe(runtimeMinutesForText(part.body, 150))
    expect(documentPlayableRuntimeMinutes(video, 150, VIDEO)).toBe(documentPlayableRuntimeMinutes(plain, 150, VIDEO))
    expect(derivedChapters(video, { speakingWpm: 150, format: VIDEO })).toEqual(derivedChapters(plain, { speakingWpm: 150 }))
  })
})

describe('typing a length', () => {
  it.each([
    ['8', 480],
    ['8.5', 510],
    ['8:30', 510],
    ['0:45', 45],
    ['1:05:00', 3900],
    ['65:00', 3900],
    ['٨:٣٠', 510],
    ['۱۲', 720],
    [' 12 ', 720],
  ])('%s', (typed, seconds) => expect(readLength(typed)).toBe(seconds))

  it.each(['', 'ten', '8:3', '8:75', '1:75:00', '-3', '30:00:00', '8 min'])('%s is not one', (typed) => expect(readLength(typed)).toBeNull())

  it('is shown as it is typed', () => {
    expect([45, 510, 3900].map(formatLength)).toEqual(['0:45', '8:30', '1:05:00'])
  })

  it('is taken off by an empty field', () => {
    const start = doc([section('a', 'topic', '')])
    const typed = setPlannedSeconds(start, 'a', 510)
    expect(typed.sections[0]!.plannedSeconds).toBe(510)
    expect(setPlannedSeconds(typed, 'a', null).sections[0]).toEqual(start.sections[0])
    expect(setPlannedSeconds(typed, 'a', 510)).toBe(typed)
  })
})

describe('it stays with the part', () => {
  it('through a project file, and a damaged one still opens', () => {
    const kept = doc([section('a', 'topic', 'x', { spoken: 'read', plannedSeconds: 600 }), section('b', 'topic', 'y', { plannedSeconds: 'soon' as unknown as number })])
    const read = parseKtb(serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '1', materials: [], versions: {}, project: createProject({ id: 'p', now: NOW }), documents: [{ ...kept, projectId: 'p' }] } as unknown as Parameters<typeof serializeKtb>[0])).documents[0]!
    expect(read.sections[0]).toMatchObject({ spoken: 'read', plannedSeconds: 600 })
    expect(plannedSecondsOf(read.sections[1]!)).toBeUndefined()
  })

  it('divided, both are said the same way and the first keeps the time; joined, the times add up', () => {
    const start = doc([section('a', 'topic', 'One. Two.', { spoken: 'read', plannedSeconds: 600 })])
    const two = splitSectionAt(start, 'a', 5, { mintId: () => 'b' })
    expect(two.sections.map(({ spoken, plannedSeconds }) => ({ spoken, plannedSeconds }))).toEqual([
      { spoken: 'read', plannedSeconds: 600 },
      { spoken: 'read', plannedSeconds: undefined },
    ])
    expect(joinSectionWithNext(setPlannedSeconds(two, 'b', 60), 'a').sections[0]!.plannedSeconds).toBe(660)
    expect(joinSectionWithNext(two, 'a').sections[0]!.plannedSeconds).toBe(600)
  })
})
