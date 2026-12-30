/** A day that moved, as one person is told of it (ADR 0259 point 7). */
import { describe, expect, it } from 'vitest'
import type { RangeComment, StudioDocument } from './document'
import { concerns, isNamedIn, movedSince, withMoved, type DayMove } from './movedDay'

const post = (day: string | null, over: Partial<StudioDocument> = {}) => ({ id: 'post', title: 'The opening', formatId: 'format.x-post', sections: [], ...(day ? { day } : {}), ...over }) as unknown as StudioDocument
const move = (id: number, userId: string, from: string | null, to: string | null, at = id * 10): DayMove => ({ id, pageId: 'post', userId, name: userId, at, from: { day: from, hour: null }, to: { day: to, hour: null } })
const told = (day: string | null, moves: DayMove[], since = 0) => {
  const moved = movedSince(post(day), 'reem', since, moves)
  return moved && [moved.from.day, moved.to.day, moved.by]
}

describe('the one move somebody is told of', () => {
  it('goes from the day they knew to the day it has, whatever lies between', () => {
    expect(told('2027-03-04', [move(1, 'noura', '2027-03-01', '2027-03-04')])).toEqual(['2027-03-01', '2027-03-04', ['noura']])
    expect(told('2027-03-09', [move(1, 'noura', '2027-03-01', '2027-03-04'), move(2, 'lina', '2027-03-04', '2027-03-07'), move(3, 'noura', '2027-03-07', '2027-03-09')])).toEqual(['2027-03-01', '2027-03-09', ['noura', 'lina']])
  })
  it('is none when it was moved back, or when it is their own', () => {
    expect(told('2027-03-01', [move(1, 'noura', '2027-03-01', '2027-03-04'), move(2, 'lina', '2027-03-04', '2027-03-01')])).toBeNull()
    expect(told('2027-03-04', [move(1, 'reem', '2027-03-01', '2027-03-04')])).toBeNull()
  })
  it('begins at their own last move, which is the day they knew', () => {
    expect(told('2027-03-09', [move(1, 'noura', '2027-03-01', '2027-03-04'), move(2, 'reem', '2027-03-04', '2027-03-07'), move(3, 'noura', '2027-03-07', '2027-03-09')])).toEqual(['2027-03-07', '2027-03-09', ['noura']])
    expect(told('2027-03-07', [move(1, 'noura', '2027-03-01', '2027-03-04'), move(2, 'reem', '2027-03-04', '2027-03-07')])).toBeNull()
  })
  it('counts from when they last opened the page, by the order the moves arrived in', () => {
    const moves = [move(2, 'noura', '2027-03-04', '2027-03-09', 20), move(1, 'noura', '2027-03-01', '2027-03-04', 10)]
    expect(told('2027-03-09', moves, 15)).toEqual(['2027-03-04', '2027-03-09', ['noura']])
    expect(told('2027-03-09', moves, 20)).toBeNull()
  })
  it('says nothing until the server has been asked of the day that stands now', () => {
    expect(told('2027-03-12', [move(1, 'noura', '2027-03-01', '2027-03-04')])).toBeNull()
  })
  it('tells of a day given and a day taken off, and of an hour', () => {
    expect(told('2027-03-04', [move(1, 'noura', null, '2027-03-04')])).toEqual([null, '2027-03-04', ['noura']])
    expect(told(null, [move(1, 'noura', '2027-03-04', null)])).toEqual(['2027-03-04', null, ['noura']])
    const hours: DayMove = { ...move(1, 'noura', '2027-03-04', '2027-03-04'), from: { day: '2027-03-04', hour: '13:00' }, to: { day: '2027-03-04', hour: '18:00' } }
    expect(movedSince(post('2027-03-04', { hour: '18:00' }), 'reem', 0, [hours])?.from.hour).toBe('13:00')
  })
})

describe('whom it concerns', () => {
  const everybody = ['Reem Alharbi', 'Sami', 'نورة العتيبي', 'Sara Ali', 'Sara Omar']
  it('is whoever the page names as making it, by the whole name or a first name nobody shares', () => {
    expect(isNamedIn('Reem', 'Reem Alharbi', everybody)).toBe(true)
    expect(isNamedIn('reem alharbi and Sami', 'Reem Alharbi', everybody)).toBe(true)
    expect(isNamedIn('Sami, Jeddah', 'Reem Alharbi', everybody)).toBe(false)
    expect(isNamedIn('Reemas studio', 'Reem Alharbi', everybody)).toBe(false)
    expect(isNamedIn('Sara', 'Sara Ali', everybody)).toBe(false)
    expect(isNamedIn('Sara Ali', 'Sara Ali', everybody)).toBe(true)
    expect(isNamedIn('سامي ونورة', 'نورة العتيبي', everybody)).toBe(true)
    expect(isNamedIn('', 'Sami', everybody)).toBe(false)
    expect(isNamedIn('Sami', '', everybody)).toBe(false)
  })
  it('and whoever has a question on it still to answer', () => {
    const comment = (over: object) => ({ id: 'c', state: 'open', body: '?', createdAt: '2027-03-01', author: { id: 'noura', name: 'Noura' }, for: { id: 'reem', name: 'Reem' }, anchor: { sectionId: '' }, ...over }) as unknown as RangeComment
    const has = (...comments: RangeComment[]) => concerns(post('2027-03-04', { comments }), { id: 'reem', name: 'Reem Alharbi' }, everybody)
    expect(has(comment({}))).toBe(true)
    expect(has(comment({ state: 'resolved' }))).toBe(false)
    expect(has(comment({ for: { id: 'sami', name: 'Sami' } }))).toBe(false)
    expect(has(comment({ replies: [{ id: 'r', body: 'Yes', createdAt: '2027-03-02', author: { id: 'reem', name: 'Reem' } }] }))).toBe(false)
    expect(has()).toBe(false)
  })
  it('has it as a line of their own, and the rest with what else changed', () => {
    const moves = [move(1, 'noura', '2027-03-01', '2027-03-04')]
    const list = { forYou: [], changed: [{ pageId: 'post', at: 5, wrote: ['noura'], comments: [], answers: [] }] }
    const see = (page: StudioDocument, at: () => number | null = () => 0) => withMoved(list, [page], { id: 'reem', name: 'Reem Alharbi' }, everybody, at, moves)
    const maker = see(post('2027-03-04', { makes: 'Reem' }))
    expect(maker.forYou.map(({ kind, key }) => [kind, key])).toEqual([['moved', 'moved post']])
    expect(maker.changed).toEqual(list.changed)
    const other = see(post('2027-03-04'))
    expect(other.forYou).toEqual([])
    expect(other.changed).toMatchObject([{ pageId: 'post', at: 10, wrote: ['noura'], moved: { from: { day: '2027-03-01' } } }])
    expect(see(post('2027-03-04'), () => null)).toEqual(list)
  })
})
