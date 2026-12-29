import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { overRoom, roomOf, roomSentence, setRoom } from './room'
import { splitSectionAt } from './sectionSplit'
import { joinSectionWithNext } from './sectionJoin'

const sheet = (...bodies: string[]): StudioDocument => ({
id: 'd1', title: 'Checkout', formatId: 'format.microcopy', status: 'draft', createdAt: '2027-03-01T00:00:00.000Z', updatedAt: '2027-03-01T00:00:00.000Z',
  sections: bodies.map((body, at) => ({ id: `s${at + 1}`, title: `key_${at + 1}`, body })),
})

describe('the room a string has (ADR 0259)', () => {
  it('counts what is left and what is over, in each language, as a reader counts', () => {
    expect(roomSentence('Skip this week', 18)).toBe('4 characters left of 18.')
    expect(roomSentence('تخطَّ هذا الأسبوع', 18)).toBe('3 characters left of 18.')
    expect(roomSentence('Skip this week’s delivery', 18)).toBe('7 characters too many of 18.')
    expect(overRoom('Skip this week', 18)).toBe(0)
    expect(overRoom('Skip this week’s delivery', 18)).toBe(7)
  })

  it('leaves out what somebody else fills in, and names it', () => {
    expect(roomSentence('Next box: {date}', 18)).toBe('8 characters left of 18, and {date}.')
    expect(overRoom('Next box: {a_very_long_name_of_a_field}', 18)).toBe(0)
  })

  it('is a whole number above none, and goes when it is emptied', () => {
    const doc = sheet('Skip this week')
    const roomed = setRoom(doc, 's1', 18)
    expect(roomOf(roomed.sections[0]!)).toBe(18)
    expect(setRoom(roomed, 's1', 18)).toBe(roomed)
    expect(setRoom(roomed, 's1', null).sections[0]).toEqual(doc.sections[0])
    expect(roomOf({ room: 'x' as never })).toBeNull()
    expect(roomOf({ room: -4 })).toBeNull()
  })

  it('stays with the first string when one is divided and joined again, and goes where the two had different ones', () => {
    const two = splitSectionAt(setRoom(sheet('Skip this week'), 's1', 18), 's1', 4, { mintId: () => 'b' })
    expect(two.sections.map((section) => roomOf(section))).toEqual([18, null])
    expect(roomOf(joinSectionWithNext(two, 's1').sections[0]!)).toBe(18)
    const unlike = setRoom(setRoom(sheet('One', 'Two'), 's1', 9), 's2', 4)
    expect(roomOf(joinSectionWithNext(unlike, 's1').sections[0]!)).toBeNull()
  })
})
