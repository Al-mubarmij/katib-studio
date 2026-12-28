import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { stageOf } from './episodes'
import {
  addDays,
  addMonths,
  dayNotesOf,
  dayWordsIn,
  dayOf,
  fromOf,
  hourOf,
  ideaOf,
  inOrder,
  isDay,
  isPinned,
  makesOf,
  setDay,
  setFrom,
  setHour,
  setMakes,
  setPinned,
  setPostStage,
  timeZoneOf,
  todayIn,
  weekStartsOf,
  weeksOf,
  withDayNote,
  withIdea,
  withTimeZone,
  withWeekStarts,
  wordingOn,
} from './posts'

const post = (id: string, over: Partial<StudioDocument> = {}): StudioDocument => ({
  id,
  title: id,
  formatId: 'format.instagram-post',
  status: 'draft',
  sections: [{ id: `${id}-a`, title: 'Caption', body: 'Words' }],
  createdAt: '2026-12-25T00:00:00.000Z',
  updatedAt: '2026-12-25T00:00:00.000Z',
  ...over,
})

describe('the days of a month', () => {
  it('draws whole weeks from the day a week starts on', () => {
    const sunday = weeksOf('2027-03', 0)
    expect(sunday).toHaveLength(5)
    expect(sunday[0]![0]).toBe('2027-02-28')
    expect(sunday.at(-1)!.at(-1)).toBe('2027-04-03')
    expect(weeksOf('2027-03', 6)[0]![0]).toBe('2027-02-27')
    expect(weeksOf('2027-03', 1)[0]).toEqual(['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04', '2027-03-05', '2027-03-06', '2027-03-07'])
  })

  it('draws no week a month has no day in', () => {
    // February 2027 starts on a Monday and is four weeks long.
    expect(weeksOf('2027-02', 1)).toHaveLength(4)
    for (const starts of [0, 1, 6] as const)
      for (let month = '2026-01'; month < '2028-12'; month = addMonths(month, 1)) {
        const weeks = weeksOf(month, starts)
        expect(weeks.every((week) => week.length === 7 && week.some((day) => day.startsWith(month)))).toBe(true)
        expect(weeks.flat().filter((day) => day.startsWith(month)).at(-1)).toBe(addDays(`${addMonths(month, 1)}-01`, -1))
      }
  })

  it('goes over the ends of months and years', () => {
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addMonths('2027-01', -1)).toBe('2026-12')
    expect(addMonths('2027-12', 1)).toBe('2028-01')
  })

  it('takes only a day there is', () => {
    expect(isDay('2027-02-28')).toBe(true)
    for (const wrong of ['2027-02-29', '2027-2-1', '14 March', 20270314, null]) expect(isDay(wrong)).toBe(false)
  })

  it('says what today is where the project is, and never throws on a zone it cannot read', () => {
    const late = new Date('2027-03-13T22:30:00Z')
    expect(todayIn('Asia/Riyadh', late)).toBe('2027-03-14')
    expect(todayIn('America/New_York', late)).toBe('2027-03-13')
    expect(isDay(todayIn('Nowhere/At all', late))).toBe(true)
  })
})

describe('the words for a day', () => {
  it('are the project’s language and the numerals it shows', () => {
    const english = dayWordsIn('en', null)
    expect([english.month('2027-03'), english.number('2027-03-04'), english.weekday('2027-03-14', true), english.rtl]).toEqual(['March 2027', '4', 'S', false])
    const arabic = dayWordsIn('ar', { metadata: { numerals: 'arab' } })
    expect([arabic.month('2027-03'), arabic.number('2027-03-14'), arabic.hour('20:00'), arabic.rtl]).toEqual(['مارس ٢٠٢٧', '١٤', '٢٠:٠٠', true])
    expect(arabic.day('2027-03-14')).toContain('الأحد')
    expect(dayWordsIn('ar', null).month('2027-03')).toBe('مارس 2027')
    expect(dayWordsIn('ar', { metadata: { numerals: 'context' } }).number('2027-03-14')).toBe('١٤')
  })
})

describe('what a post says of its place', () => {
  it('keeps no key for what it does not say, and the same post where nothing changes', () => {
    const plain = post('one')
    const said = setPinned(setMakes(setHour(setDay(plain, '2027-03-14'), '20:00'), 'Omar'), true)
    expect(said).toMatchObject({ day: '2027-03-14', hour: '20:00', makes: 'Omar', pinned: true })
    expect(setDay(said, '2027-03-14')).toBe(said)
    expect(setPinned(setMakes(setHour(setDay(said, null), null), ' '), false)).toEqual(plain)
    expect(setDay(plain, null)).toBe(plain)
  })

  it('reads a damaged value as none', () => {
    const broken = post('one', { day: 'soon', hour: '25:00', makes: 3, pinned: 'yes' } as never)
    expect([dayOf(broken), hourOf(broken), makesOf(broken), isPinned(broken)]).toEqual([null, null, '', false])
  })

  it('takes its stage from its own list, and the first keeps no key', () => {
    const stages = [
      { id: 'draft', label: 'Draft', count: ['draft', 'drafts'] },
      { id: 'approved', label: 'Approved', count: ['approved', 'approved'] },
    ] as const
    const plain = post('one')
    const approved = setPostStage(plain, 'approved', stages)
    expect(stageOf(approved, stages).id).toBe('approved')
    expect(setPostStage(approved, 'draft', stages)).toEqual(plain)
    expect(setPostStage(plain, 'sent', stages)).toBe(plain)
  })

  it('goes out by the day, then the hour, with those that say neither last', () => {
    const posts = [post('none'), post('late', { day: '2027-03-14', hour: '20:00' }), post('some time', { day: '2027-03-14' }), post('early', { day: '2027-03-14', hour: '09:00' }), post('before', { day: '2027-03-01' })]
    expect(inOrder(posts).map(({ id }) => id)).toEqual(['before', 'early', 'late', 'some time', 'none'])
  })

  it('carries an idea on every section, beside its other keywords', () => {
    const ideas = ['Roasted to order', 'What it costs']
    const two = post('one', { sections: [{ id: 'a', title: 'Caption', body: '', threads: ['Ramadan'] }, { id: 'b', title: 'Alt text', body: '' }] })
    const carried = withIdea(two, 'What it costs', ideas)
    expect(carried.sections.map(({ threads }) => threads)).toEqual([['What it costs', 'Ramadan'], ['What it costs']])
    expect(ideaOf(carried, ideas)).toBe('What it costs')
    expect(withIdea(carried, 'What it costs', ideas)).toBe(carried)
    expect(withIdea(withIdea(carried, 'Roasted to order', ideas), null, ideas)).toEqual(two)
  })
})

describe('a bio and the day it is used from', () => {
  const part = (id: string, from?: string) => ({ id, role: 'bio-x', title: 'X', body: id, ...(from && { from }) })
  const doc = { ...post('profile'), sections: [part('new', '2027-03-14'), part('now'), part('eid', '2027-03-30')] } as StudioDocument

  it('is the last to have begun, and before any has, the one with no day', () => {
    const on = (day: string) => wordingOn(doc.sections, day)?.id
    expect([on('2027-03-01'), on('2027-03-14'), on('2027-03-29'), on('2028-01-01')]).toEqual(['now', 'new', 'new', 'eid'])
    // Every one with a day: before the first of them, the account has the first there is.
    expect(wordingOn([part('new', '2027-03-14')], '2027-03-01')?.id).toBe('new')
    expect(wordingOn([], '2027-03-01')).toBeUndefined()
  })

  it('takes a day and lets go of it, keeps no key for none, and reads a damaged one as none', () => {
    const set = setFrom(doc, 'now', '2027-03-20')
    expect(set.sections.map(fromOf)).toEqual(['2027-03-14', '2027-03-20', '2027-03-30'])
    expect(setFrom(set, 'now', null)).toEqual(doc)
    expect(setFrom(doc, 'now', null)).toBe(doc)
    expect(setFrom(doc, 'now', 'soon')).toBe(doc)
    expect(fromOf({ from: 'soon' })).toBeNull()
  })
})

describe('what a project says of its days', () => {
  const project = { metadata: { projectTypeId: 'project.campaign' } }

  it('keeps a note on a day, and nothing once it is taken away', () => {
    const noted = withDayNote(withDayNote(project, '2027-03-14', ' We open '), '2027-03-12', 'Left open')
    expect(dayNotesOf(noted)).toEqual({ '2027-03-14': 'We open', '2027-03-12': 'Left open' })
    expect(withDayNote(noted, '2027-03-14', 'We open')).toBe(noted)
    expect(withDayNote(withDayNote(noted, '2027-03-14', ''), '2027-03-12', ' ')).toEqual(project)
    expect(withDayNote(project, '2027-03-14', '')).toBe(project)
  })

  it('keeps the day a week starts on and the time zone, and lets go of both', () => {
    const set = withTimeZone(withWeekStarts(project, 0), 'Asia/Riyadh')
    expect([weekStartsOf(set), timeZoneOf(set)]).toEqual([0, 'Asia/Riyadh'])
    expect(withTimeZone(withWeekStarts(set, null), null)).toEqual(project)
    expect(weekStartsOf({ metadata: { weekStarts: 3 } })).toBeNull()
    expect(dayNotesOf({ metadata: { dayNotes: { someday: 'x', '2027-03-14': 4 } } })).toEqual({})
  })
})
