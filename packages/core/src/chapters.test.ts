import { describe, expect, it } from 'vitest'
import { chapterLines, chaptersJson, chaptersPodlove, chaptersText } from './chapterFiles'
import { addChapter, chaptersOf, cutChapters, estimatesOf, formatTime, isChapter, needsHours, readTime, refusedAt, setChapter, setCutLength, setCutTimes, shiftFrom } from './chapters'
import { duplicateDocument, removeSection, reorderSections, type Section, type StudioDocument } from './document'
import { parseKtb, serializeKtb } from './ktb'
import { createProject } from './project'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { collectionsView, documentChanges, readDocument } from './sharedProject/read'
import { nextRecordState, type RecordOp, type RecordState } from './sharedProject/records'
import type { Format } from './types'

const NOW = '2026-12-26T00:00:00.000Z'
const EPISODE = {
  id: 'episode',
  timelineLanes: ['held-beats'],
  structureTemplate: [
    { role: 'intro', label: 'Intro', max: 1, said: 'read' },
    { role: 'topic', label: 'Topic', said: 'notes' },
    { role: 'break', label: 'Break', said: 'read', lengthApart: true },
    { role: 'sponsor', label: 'Sponsor read', said: 'read', mustSay: true },
  ],
} as unknown as Format
const words = (count: number) => Array.from({ length: count }, () => 'word').join(' ')
const part = (id: string, role: string, seconds: number | null, more: Partial<Section> = {}): Section => ({ id, role, title: id, body: '', ...(seconds === null ? {} : { plannedSeconds: seconds }), ...more })
/** Drawing 02's episode: the break's ads are 90 seconds, and its words, at 150 a minute, eight. */
const show = (more: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'doc', title: 'The bakery that never closed', formatId: 'episode', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [
    part('intro', 'intro', 45), part('oven', 'topic', 540), part('costs', 'topic', 660), part('break', 'break', 90, { body: words(20) }),
    part('read', 'sponsor', 60), part('night', 'topic', 600), part('branch', 'topic', 540), part('question', 'topic', 360), part('outro', 'intro', 40),
  ],
  ...more,
})
const of = (doc = show()) => chaptersOf(doc, EPISODE, 150)
/** Every row's time as it is shown: "≈ 00:45", "01:12", "-" for a chapter with none, "" for no chapter. */
const times = (doc = show()) => of(doc).rows.map(({ chapter, time, known }) => (!chapter ? '' : time === null ? '-' : `${known ? '' : '≈ '}${formatTime(time, false)}`))
const at = (doc: StudioDocument, given: Record<string, number | null>) => setCutTimes(doc, new Map(Object.entries(given)))
const ALL = { intro: 0, oven: 72, costs: 605, night: 1351, branch: 1910, question: 2397, outro: 2731 }

describe('the chapters before any time is known (ADR 0238 P-4a)', () => {
  it('are the titled parts, with the planned lengths added up and no ads', () => {
    expect(times()).toEqual(['≈ 00:00', '≈ 00:45', '≈ 09:45', '', '', '≈ 21:53', '≈ 31:53', '≈ 40:53', '≈ 46:53'])
    const { rows, length, lengthKnown, ready } = of()
    expect(rows.map(({ runs, runsAbout }) => (runsAbout ? runs : null))).toEqual([45, 540, 728, null, null, 600, 540, 360, 40])
    expect([Math.floor(length!), lengthKnown, ready]).toEqual([2853, false, false])
  })

  it('leave out what is not titled, and a break or a read until it is chosen', () => {
    const doc = show({ sections: [part('a', 'topic', 60), part('b', 'topic', 60, { title: '  ' }), part('c', 'sponsor', 60)] })
    expect(doc.sections.map((section) => isChapter(section, EPISODE))).toEqual([true, false, false])
    const read = setChapter(doc, 'c', true, EPISODE)
    expect(read.sections[2]!.chapter).toBe(true)
    expect(setChapter(read, 'c', false, EPISODE).sections[2]).toEqual(doc.sections[2])
    expect(setChapter(doc, 'a', false, EPISODE).sections[0]!.chapter).toBe(false)
    expect(setChapter(doc, 'a', true, EPISODE)).toBe(doc)
    // A title is what makes one, whatever was chosen.
    expect(isChapter({ title: '', role: 'topic', chapter: true }, EPISODE)).toBe(false)
  })

  it('have no time from a part with no length on, unless a time after it is known', () => {
    const doc = show({ sections: [part('a', 'intro', 60), part('b', 'topic', null), part('c', 'topic', 120), part('d', 'intro', 30)] })
    expect(times(doc)).toEqual(['≈ 00:00', '-', '-', '-'])
    expect(of(doc).length).toBeNull()
    // The part with none takes what the others leave.
    expect(times(at(doc, { d: 600 }))).toEqual(['≈ 00:00', '≈ 01:00', '≈ 08:00', '10:00'])
    expect(times(setCutLength(doc, 630))).toEqual(['≈ 00:00', '≈ 01:00', '≈ 08:00', '≈ 10:00'])
    // Where they leave nothing it counts as long as they are on average.
    expect(times(at(doc, { d: 180 }))).toEqual(['≈ 00:00', '≈ 00:40', '≈ 01:40', '03:00'])
    expect(times(show({ sections: [part('a', 'topic', null), part('b', 'topic', null)] }))).toEqual(['≈ 00:00', '-'])
  })
})

describe('the estimates round the times that are known', () => {
  it('keep their proportions between two of them, before the first, and up to the finished length', () => {
    expect(times(at(show(), { oven: 90 })).slice(0, 3)).toEqual(['≈ 00:00', '01:30', '≈ 10:30'])
    // From 01:30 to 25:00 there are 1410 seconds for the 1268 planned.
    expect(times(at(show(), { oven: 90, night: 1500 }))).toEqual(['≈ 00:00', '01:30', '≈ 11:30', '', '', '25:00', '≈ 35:00', '≈ 44:00', '≈ 50:00'])
    expect(times(setCutLength(at(show(), { night: 1500 }), 3040)).slice(5)).toEqual(['25:00', '≈ 35:00', '≈ 44:00', '≈ 50:00'])
    expect(times(setCutLength(at(show(), { night: 1500 }), 1500 + 770)).slice(5)).toEqual(['25:00', '≈ 30:00', '≈ 34:30', '≈ 37:30'])
  })

  it('move no row that is known, and one typed moves no other’s own', () => {
    const doc = at(show(), ALL)
    const typed = at(doc, { costs: 610 })
    expect(typed.sections.filter((section, index) => section !== doc.sections[index]).map(({ id }) => id)).toEqual(['costs'])
    expect(times(at(typed, { costs: null }))[2]).toMatch(/^≈ /)
  })

  it('are kept as they stand, one or all', () => {
    const one = setCutTimes(show(), estimatesOf(of(), 'oven'))
    expect(times(one).slice(0, 3)).toEqual(['≈ 00:00', '00:45', '≈ 09:45'])
    const all = setCutTimes(show(), estimatesOf(of()))
    expect(of(all).ready).toBe(true)
    expect(times(all)).toEqual(times().map((time) => time.replace('≈ ', '')))
    expect(setCutTimes(all, estimatesOf(of(all)))).toBe(all)
  })
})

describe('the times of the finished file', () => {
  const doc = setCutLength(at(show(), ALL), 2772)

  it('are drawing 04’s', () => {
    const { rows, length, lengthKnown, ready } = of(doc)
    expect(times(doc)).toEqual(['00:00', '01:12', '10:05', '', '', '22:31', '31:50', '39:57', '45:31'])
    expect(rows.flatMap(({ runs, runsAbout }) => (runs === null ? [] : [[runs, runsAbout]]))).toEqual([72, 533, 746, 559, 487, 334, 41].map((runs) => [runs, false]))
    expect([length, lengthKnown, ready]).toEqual([2772, true, true])
  })

  it('are refused before the chapter above, and stand flagged where a drag puts them there', () => {
    expect(refusedAt(of(doc), 'costs', 71)).toBe('before-above')
    expect(refusedAt(of(doc), 'costs', 72)).toBeNull()
    // Past an estimate is no matter: it moves.
    expect(refusedAt(of(at(doc, { oven: null })), 'costs', 1)).toBeNull()
    expect(refusedAt(of(doc), 'intro', -1)).toBe('before-start')
    const dragged = reorderSections(doc, 'branch', 'oven')
    const { rows, ready } = of(dragged)
    expect(rows.filter(({ before }) => before).map(({ section }) => section.id)).toEqual(['oven'])
    expect(ready).toBe(false)
    expect(dragged.sections.every((section) => section.cutAt === doc.sections.find(({ id }) => id === section.id)!.cutAt)).toBe(true)
    expect(chaptersText(dragged, EPISODE)).toBe('')
  })

  it('stay the file’s when a part is cut, and come back with it', () => {
    const gone = removeSection(doc, 'costs')
    expect(times(gone)).toEqual(['00:00', '01:12', '', '', '22:31', '31:50', '39:57', '45:31'])
    expect(of(gone).ready).toBe(true)
    expect(times({ ...gone, sections: [...gone.sections.slice(0, 2), doc.sections[2]!, ...gone.sections.slice(2)] })).toEqual(times(doc))
  })

  it('shift from one chapter on, with the finished length and a part that is not ticked now', () => {
    const off = setChapter(doc, 'question', false, EPISODE)
    const later = shiftFrom(off, 'costs', 35)
    expect(times(later)).toEqual(['00:00', '01:12', '10:40', '', '', '23:06', '32:25', '', '46:06'])
    expect(later.cutSeconds).toBe(2807)
    expect(times(setChapter(later, 'question', true, EPISODE))[7]).toBe('40:32')
    expect(shiftFrom(later, 'costs', -35)).toEqual(off)
    expect(shiftFrom(doc, 'costs', 0)).toBe(doc)
  })

  it('say when the finished length is before a chapter, and are not squeezed into it', () => {
    const short = setCutLength(at(show(), { night: 1500 }), 1200)
    expect(of(short)).toMatchObject({ short: true, length: 1200 })
    expect(times(short)[8]).toBe('≈ 50:00')
  })

  it('go through a project file and a version, and a damaged one is none', () => {
    const kept = { ...doc, sections: doc.sections.map((section) => (section.id === 'read' ? { ...section, chapter: true, cutAt: 'x' as unknown as number } : section)) }
    const file = serializeKtb({
      ktbFormatVersion: 1, app: 'katib-studio', appVersion: '1', materials: [], project: createProject({ id: 'p', now: NOW }), documents: [{ ...kept, promises: [], projectId: 'p' }],
      versions: { doc: [{ id: 'v', docId: 'doc', createdAt: NOW, label: '', wordCount: 0, snapshot: { ...kept, promises: [], projectId: 'p' } }] },
      cuts: { doc: [{ id: 'c', docId: 'doc', index: 0, cutAt: NOW, section: doc.sections[2]!, title: 'costs', preview: '', heldBeats: [] }] },
    } as unknown as Parameters<typeof serializeKtb>[0])
    const read = parseKtb(file)
    for (const back of [read.documents[0]!, read.versions.doc![0]!.snapshot]) {
      expect(back.cutSeconds).toBe(2772)
      expect(times(back as StudioDocument)).toEqual(['00:00', '01:12', '10:05', '', '≈ 21:29', '22:31', '31:50', '39:57', '45:31'])
    }
    expect((read.cuts as unknown as Record<string, { section: Section }[]>).doc![0]!.section.cutAt).toBe(605)
  })

  it('are not a copy’s, which has its own recording, and are the first’s where a part is divided or two are joined', () => {
    let next = 0
    const copy = duplicateDocument(setChapter(doc, 'read', true, EPISODE), { id: 'copy', now: NOW, sectionId: () => `s${(next += 1)}` })
    expect(copy.cutSeconds).toBeUndefined()
    expect(copy.sections.some((section) => 'cutAt' in section)).toBe(false)
    expect(copy.sections[4]!.chapter).toBe(true)
    const two = splitSectionAt(show({ sections: [part('a', 'topic', 60, { body: 'One. Two.', cutAt: 5, chapter: false })] }), 'a', 5, { mintId: () => 'b' })
    expect(two.sections.map(({ cutAt, chapter }) => [cutAt, chapter])).toEqual([[5, false], [undefined, false]])
    expect(joinSectionWithNext(at(two, { b: 40 }), 'a').sections[0]!.cutAt).toBe(5)
  })
})

describe('two people setting times at once', () => {
  type Held = Record<string, Record<string, RecordState>>
  const apply = (held: Held, ops: readonly RecordOp[]): Held =>
    ops.reduce<Held>((all, op) => {
      const next = nextRecordState(all[op.collection]?.[op.id], op)
      return next ? { ...all, [op.collection]: { ...all[op.collection], [op.id]: next } } : all
    }, held)
  const view = (held: Held) =>
    collectionsView(Object.fromEntries(Object.entries(held).map(([collection, records]) => [collection, Object.fromEntries(Object.entries(records).flatMap(([id, state]) => (state.deleted ? [] : [[id, state.properties]])))])))
  let key = 0
  const newKey = () => `k${(key += 1)}`
  const doc = at(show(), ALL)
  const start = apply({}, documentChanges(view({}), doc, newKey))
  const ops = (next: StudioDocument) => documentChanges(view(start), next, newKey, doc)
  const read = (held: Held) => readDocument(view(held), 'doc', { title: doc.title, sections: doc.sections.map(({ id, title, body, role }) => ({ id, title, body, role })) } as never)!

  it('keep both, the later on one row, and touch no other row', () => {
    const mine = ops(setCutLength(at(doc, { oven: 80, costs: 610 }), 2800))
    const theirs = ops(at(doc, { costs: 612, outro: 2740 }))
    expect(theirs.flatMap((op) => (op.collection === 'sections' ? [op.id] : []))).toEqual(['doc:costs', 'doc:outro'])
    const both = read(apply(apply(start, mine), theirs))
    expect(both.sections.map((section) => section.cutAt)).toEqual([0, 80, 612, undefined, undefined, 1351, 1910, 2397, 2740])
    expect(both.cutSeconds).toBe(2800)
  })

  it('and an older copy, which does not know the fields, leaves them where they are', () => {
    // A section's record is read whole; a document's field it has not met is not in its copy.
    const { cutSeconds, ...old } = read(apply(start, ops(setCutLength(doc, 2800))))
    expect(cutSeconds).toBe(2800)
    const here = apply(start, ops(setCutLength(doc, 2800)))
    const changes = documentChanges(view(here), { ...old, status: 'final', sections: old.sections.map((section) => (section.id === 'oven' ? { ...section, plannedSeconds: 500 } : section)) }, newKey, old)
    const after = read(apply(here, changes))
    expect(after).toMatchObject({ status: 'final', cutSeconds: 2800 })
    expect(after.sections[1]).toMatchObject({ cutAt: 72, plannedSeconds: 500 })
  })
})

describe('a time as it is typed and shown', () => {
  it('is read in either set of digits, and refused where it is not one', () => {
    expect(['1:12', '01:12', '00:01:12', '٠١:١٢', '1:12.500', '00:01:12;04', '00;01;12;04', '75:10', ' \u200f1:12 '].map(readTime)).toEqual([72, 72, 72, 72, 72.5, 72, 72, 4510, 72])
    expect(['', '12', '1:5', '1:60', '1:60:00', 'one', '25:00:00', '-1:00'].map(readTime)).toEqual(Array(8).fill(null))
  })

  it('has its hours in an episode an hour long, two hours of Arabic among them', () => {
    const titles = ['المقدمة', 'أول ليلة في البحر', 'المركب الذي ورثه عن أبيه', 'شتاء 1983', 'ما لا يُعلَّم']
    const long = show({ title: 'ما يعرفه الصيّاد', cutSeconds: 7900, sections: titles.map((title, index) => part(`p${index}`, index === 0 ? 'intro' : 'topic', index === 0 ? 90 : 1800, { title })) })
    const one = at(long, { p3: 3160 })
    expect([needsHours(of(one)), needsHours(of())]).toEqual([true, false])
    expect(of(one).rows.map(({ time }) => formatTime(time!, true))).toEqual(['00:00:00', '00:01:17', '00:26:58', '00:52:40', '01:32:10'])
    const kept = setCutTimes(one, estimatesOf(of(one)))
    expect(chaptersText(kept, EPISODE).split('\n')[3]).toBe('00:52:40 شتاء 1983')
  })
})

describe('the files', () => {
  const doc = at(show({ title: ' The bakery ' }), { ...ALL, oven: 72.5 })

  it('are not made while any time is an estimate', () => {
    for (const waiting of [show(), at(doc, { outro: null }), setChapter(doc, 'read', true, EPISODE), show({ sections: [] })]) {
      expect(cutChapters(waiting, EPISODE)).toBeNull()
      expect([chaptersText(waiting, EPISODE), chaptersJson(waiting, EPISODE, 'Bread and Salt'), chaptersPodlove(waiting, EPISODE)]).toEqual(['', '', ''])
    }
  })

  it('are the list, the 2.0 chapters and Podlove’s', () => {
    expect(chaptersText(doc, EPISODE).split('\n').slice(0, 3)).toEqual(['00:00:00 intro', '00:01:12 oven', '00:10:05 costs'])
    expect(chapterLines(cutChapters(doc, EPISODE)!, false).split('\n')).toHaveLength(7)
    const json = JSON.parse(chaptersJson(doc, EPISODE, 'Bread and Salt'))
    expect(json).toMatchObject({ version: '1.2.0', title: 'The bakery', podcastName: 'Bread and Salt' })
    expect(json.chapters.slice(0, 2)).toEqual([{ startTime: 0, title: 'intro' }, { startTime: 72.5, title: 'oven' }])
    expect(chaptersPodlove(doc, EPISODE)).toContain('  <psc:chapter start="00:01:12.500" title="oven"/>\n')
  })

  it('hold any title a writer types, on one line', () => {
    const odd = at(show({ sections: [part('a', 'topic', 60, { title: ' Salt &\n"fire" <1> \u0007' })] }), { a: 0 })
    expect(chaptersPodlove(odd, EPISODE)).toContain('title="Salt &amp; &quot;fire&quot; &lt;1&gt; "')
    expect(chaptersText(odd, EPISODE).split('\n')).toHaveLength(2)
  })
})

it('the first time from the finished file says that the first chapter starts it', () => {
  const doc = show({ sections: [part('a', 'intro', 60), part('b', 'topic', 600)] })
  const times = (next: StudioDocument) => next.sections.map(({ cutAt }) => cutAt)
  expect(times(setCutTimes(doc, new Map([['b', 72]]), EPISODE))).toEqual([0, 72])
  expect(times(setCutTimes(at(doc, { a: 35 }), new Map([['b', 72]]), EPISODE))).toEqual([35, 72])
  expect(times(setCutTimes(doc, new Map([['b', null]]), EPISODE))).toEqual([undefined, undefined])
  expect(times(setCutTimes(setChapter(doc, 'a', false, EPISODE), new Map([['b', 72]]), EPISODE))).toEqual([undefined, 72])
})

describe('a chapter nobody had written a part for', () => {
  const episode = () => at(show({ sections: [part('a', 'intro', 60), part('b', 'topic', 600), part('br', 'break', 90), part('c', 'topic', 600), part('d', 'outro', 60)] }), { a: 0, b: 72, c: 900 })
  const made = (doc: StudioDocument, title: string, time: number) => addChapter(doc, EPISODE, 150, { id: 'new', title, time })
  const order = (doc: StudioDocument) => doc.sections.map(({ id }) => id)

  it('is a part after the one it starts in, with that one’s job, and every other time stands', () => {
    const next = made(episode(), '  What flour   costs ', 400.5)
    expect(order(next)).toEqual(['a', 'b', 'new', 'br', 'c', 'd'])
    expect(next.sections[2]).toEqual({ id: 'new', title: 'What flour costs', body: '', role: 'topic', cutAt: 400.5, plannedSeconds: 362 })
    expect(next.sections[1]!.plannedSeconds).toBe(238)
    expect(chaptersOf(next, EPISODE, 150).rows.filter(({ chapter }) => chapter).map(({ time }) => time)).toEqual([0, 72, 400.5, 900, 1500])
  })

  it('leaves the estimates after it, where only its own time is known', () => {
    const doc = show({ sections: [part('a', 'topic', 600), part('b', 'topic', 600), part('c', 'topic', 600)] })
    const next = made(doc, 'New', 780)
    expect(next.sections.map(({ plannedSeconds }) => plannedSeconds)).toEqual([600, 180, 420, 600])
    expect(chaptersOf(next, EPISODE, 150).rows.map(({ time }) => time)).toEqual([0, 600, 780, 1200])
  })

  it('in the intro has no job, before the first is first, and in an empty episode is alone', () => {
    expect(made(episode(), 'Cold open', 30).sections[1]).toEqual({ id: 'new', title: 'Cold open', body: '', cutAt: 30, plannedSeconds: 35 })
    expect(order(made(at(episode(), { a: 35 }), 'Cold open', 0))[0]).toBe('new')
    expect(order(made(show({ sections: [] }), 'Alone', 0))).toEqual(['new'])
  })
})
