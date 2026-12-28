import { describe, expect, it } from 'vitest'
import { reorderSections, type Section, type StudioDocument } from './document'
import { isOnlyItsKind, partTitle, rowsCounted, withRowsNamed } from './numberedRows'
import { meaningOf, setPartNote } from './partNotes'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { startRowAt } from './startRow'
import type { Format } from './types'

const FORMAT = {
  id: 'rows',
  structureTemplate: [
    { role: 'slide', label: 'Slide', labels: { ar: 'الشريحة' }, rows: { many: 'Slides', count: ['slide', 'slides'] } },
    { role: 'caption', label: 'Caption', max: 1 },
  ],
} as unknown as Format
const slide = (id: string, body: string, more: Partial<Section> = {}): Section => ({ id, role: 'slide', title: 'Slide', body, ...more })
const doc = (...sections: Section[]): StudioDocument => ({ id: 'doc', title: 'A carousel', formatId: 'rows', status: 'draft', sections, createdAt: '', updatedAt: '' })
const CAPTION: Section = { id: 'c', role: 'caption', title: 'Caption', body: 'Order by Tuesday.' }
let minted = 0
const stamp = { mintId: () => `new-${(minted += 1)}`, slots: FORMAT.structureTemplate, title: 'Slide' }

describe('parts written as numbered rows (ADR 0258)', () => {
  const three = doc(slide('a', 'One'), slide('b', 'Two'), CAPTION, slide('d', 'Three'))

  it('are counted among their own kind, and every number follows a move', () => {
    const named = ({ sections }: StudioDocument) => Object.fromEntries(sections.map((section) => [section.id, partTitle(section, sections, FORMAT)]))
    expect(named(three)).toEqual({ a: 'Slide 1', b: 'Slide 2', c: 'Caption', d: 'Slide 3' })
    expect(named(reorderSections(three, 'd', 'a'))).toEqual({ d: 'Slide 1', a: 'Slide 2', b: 'Slide 3', c: 'Caption' })
  })

  it('are called by their number in a list, unless they have a title of their own', () => {
    const slides = [slide('a', ''), slide('b', '', { title: '' }), slide('d', '', { title: 'الشريحة' }), slide('e', '', { title: 'The cover' }), CAPTION, { id: 'f', title: 'Loose', body: '' }]
    expect(slides.map((section) => partTitle(section, slides, FORMAT))).toEqual(['Slide 1', 'Slide 2', 'الشريحة 3', 'The cover', 'Caption', 'Loose'])
    // One added with no title yet goes by the word the others have.
    const arabic = [slide('a', '', { title: 'الشريحة' }), slide('b', '', { title: '' })]
    expect(arabic.map((section) => partTitle(section, arabic, FORMAT))).toEqual(['الشريحة 1', 'الشريحة 2'])
    expect(withRowsNamed(doc(...slides), FORMAT).sections.map(({ title }) => title)).toEqual(['Slide 1', 'Slide 2', 'الشريحة 3', 'The cover', 'Caption', 'Loose'])
    expect(['slide', ' Slide ', '', 'الشريحة', 'Slide 1'].map((title) => isOnlyItsKind(title, FORMAT.structureTemplate[0]!))).toEqual([true, true, true, true, false])
  })

  it('go out with the day a bio is used from, in the bio’s own language', () => {
    const bios = [slide('a', 'Coffee', { role: 'bio-x', title: 'X' }), slide('b', 'Coffee in Riyadh', { role: 'bio-x', title: 'X', from: '2027-03-14' }), slide('c', 'قهوة', { role: 'bio-x', title: 'X', from: '2027-03-14' }), slide('d', '', { title: 'X', from: 'soon' })]
    expect(withRowsNamed(doc(...bios), { ...FORMAT, structureTemplate: [] }).sections.map(({ title }) => title)).toEqual(['X', 'X, from 14 March', 'X، من 14 مارس', 'X'])
  })

  it('leave a document whose Format has none as it is', () => {
    const plain = { ...FORMAT, structureTemplate: [FORMAT.structureTemplate[1]!] } as Format
    expect(withRowsNamed(three, plain)).toBe(three)
    expect(rowsCounted(three, plain)).toBe('')
    expect([rowsCounted(three, FORMAT), rowsCounted(doc(slide('a', ''), CAPTION), FORMAT), rowsCounted(doc(CAPTION), FORMAT)]).toEqual(['3 slides', '1 slide', ''])
  })
})

describe('Return on an empty line starts the next row', () => {
  const bodies = (made: StudioDocument) => made.sections.map(({ body }) => body)

  it('at the end of a row: the next is empty, and the empty line is gone', () => {
    const made = startRowAt(doc(slide('a', 'One\n\n'), CAPTION), 'a', 5, stamp)
    expect(bodies(made)).toEqual(['One', '', 'Order by Tuesday.'])
    expect(made.sections[1]).toMatchObject({ role: 'slide', title: 'Slide' })
  })

  it('in the middle of one: what is under the line goes to the next, with its bold and its break', () => {
    const body = 'Wednesday.\n\n\n\nThursday,\nAmman to Riyadh.'
    const made = startRowAt(doc(slide('a', body, { meaning: 'Two days.', handoffNote: 'A road.', marks: [{ kind: 'bold', start: 0, end: 9 }, { kind: 'bold', start: 14, end: 22 }] })), 'a', 12, stamp)
    expect(bodies(made)).toEqual(['Wednesday.', 'Thursday,\nAmman to Riyadh.'])
    expect(made.sections.map(({ marks }) => marks)).toEqual([[{ kind: 'bold', start: 0, end: 9 }], [{ kind: 'bold', start: 0, end: 8 }]])
    expect(made.sections.map(({ meaning, handoffNote }) => [meaning, handoffNote])).toEqual([['Two days.', 'A road.'], [undefined, undefined]])
  })

  it('does nothing in a part that is not there', () => {
    const one = doc(slide('a', 'One'))
    expect(startRowAt(one, 'zz', 0, stamp)).toBe(one)
  })
})

describe('what a slide means, for a person who cannot read it', () => {
  it('is kept as typed, and takes its key away when it is emptied', () => {
    const typed = setPartNote(doc(slide('a', 'ليش قهوتك طعمها قديم؟')), 'a', 'meaning', 'Why does your coffee taste old? ')
    expect(meaningOf(typed.sections[0]!)).toBe('Why does your coffee taste old? ')
    expect('meaning' in setPartNote(typed, 'a', 'meaning', ' ').sections[0]!).toBe(false)
    expect(meaningOf({ meaning: 4 } as never)).toBe('')
  })

  it('stays with the first of a divided slide, and joined slides keep both, in order', () => {
    const divided = splitSectionAt(doc(slide('a', 'OneTwo', { meaning: 'First' })), 'a', 3, stamp)
    expect(divided.sections.map(meaningOf)).toEqual(['First', ''])
    const joined = joinSectionWithNext(doc(slide('a', 'One', { meaning: 'First' }), slide('b', 'Two', { meaning: 'Second' })), 'a', { writtenApart: true })
    expect(meaningOf(joined.sections[0]!)).toBe('First\nSecond')
  })
})
