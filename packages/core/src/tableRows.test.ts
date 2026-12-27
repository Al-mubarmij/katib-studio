import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import { partTitle, rowAs, rowsCounted, unitAt, unitsOf, unitTitle, withRowsNamed } from './numberedRows'
import { formatPlanned } from './plannedLength'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { addRow, asSaid, readSeconds, renameSaidBy, rowsDivided, rowsJoined, rowsPut, saidBy, sayersOffered, setRowSeconds, setSaidBy, tableReadout, tableRows, wholeRow } from './tableRows'
import type { Format } from './types'

const FORMAT = {
  id: 'film',
  lengthUnit: 'words',
  structureTemplate: [
    { role: 'seen', label: 'Seen', labels: { ar: 'المشهد' }, said: 'never', rows: { many: 'Shots', count: ['shot', 'shots'], across: { roles: ['on-screen', 'said'], one: 'Shot', oneIn: { ar: 'اللقطة' }, times: { head: 'Time' } } } },
    { role: 'on-screen', label: 'On screen', labels: { ar: 'النص الظاهر على الشاشة' }, said: 'never' },
    { role: 'said', label: 'Said', labels: { ar: 'ما يُقال' }, said: 'read' },
    { role: 'caption', label: 'Caption', max: 1, said: 'never' },
  ],
} as unknown as Format
const LABELS: Record<string, string> = { seen: 'Seen', 'on-screen': 'On screen', said: 'Said', caption: 'Caption' }
const part = (id: string, role: string, body = '', more: Partial<Section> = {}): Section => ({ id, role, title: LABELS[role] ?? '', body, ...more })
/** A row from its three cells' words; null leaves the part out. */
const row = (name: string, [seen, screen, said]: (string | null)[], more: Partial<Section> = {}) => [
  ...(seen === null ? [] : [part(`${name}1`, 'seen', seen)]),
  ...(screen == null ? [] : [part(`${name}2`, 'on-screen', screen)]),
  ...(said == null ? [] : [part(`${name}3`, 'said', said, more)]),
]
const doc = (...parts: (Section | Section[])[]): StudioDocument => ({ id: 'doc', title: 'A reel', formatId: 'film', status: 'draft', sections: parts.flat(), createdAt: '', updatedAt: '' })
const CAPTION = part('c', 'caption', 'Order by Tuesday.')
let minted = 0
const stamp = () => ({ mintId: () => `new-${(minted += 1)}` })
const table = (made: StudioDocument) => unitsOf(made.sections, FORMAT).map((unit) => unit.map(({ body }) => body))

describe('a row of a table is the order of its parts (ADR 0258)', () => {
  it('starts where a part is not in a later column than the one before it', () => {
    const film = doc(row('a', ['Clock', '11:58', '']), row('b', [null, '12:00', null]), row('d', ['Phone', null, 'Tomorrow']), CAPTION, row('e', [null, null, 'After']))
    expect(unitsOf(film.sections, FORMAT).map((unit) => unit.map(({ id }) => id))).toEqual([['a1', 'a2', 'a3'], ['b2'], ['d1', 'd3'], ['c'], ['e3']])
    expect(rowsCounted(film, FORMAT)).toBe('4 shots')
    expect(unitAt(film.sections, FORMAT, 'd3')).toMatchObject({ before: [{ id: 'b2' }], unit: [{ id: 'd1' }, { id: 'd3' }], after: [{ id: 'c' }] })
    expect(unitAt(film.sections, FORMAT, 'nowhere')).toBeNull()
  })

  it('names each part by its row and its column, and the row by its number', () => {
    const film = doc(row('a', ['', '', '']), [part('b1', 'seen'), part('b2', 'on-screen', '', { title: 'The turn' })], CAPTION)
    expect(film.sections.map((section) => partTitle(section, film.sections, FORMAT))).toEqual(['Shot 1, Seen', 'Shot 1, On screen', 'Shot 1, Said', 'Shot 2, Seen', 'The turn', 'Caption'])
    expect(film.sections.map((section) => unitTitle(section, film.sections, FORMAT))).toEqual(['Shot 1', 'Shot 1', 'Shot 1', 'Shot 2', 'Shot 2', 'Caption'])
    expect(rowAs(film.sections[4]!, film.sections, FORMAT)).toEqual({ name: 'Shot 2', words: 'The turn' })
    const arabic = doc(part('a1', 'seen', '', { title: 'المشهد' }), part('a3', 'said', '', { title: 'ما يُقال' }))
    expect(withRowsNamed(arabic, FORMAT).sections.map(({ title }) => title)).toEqual(['اللقطة 1، المشهد', 'اللقطة 1، ما يُقال'])
  })
})

describe('when each row starts and how long it is', () => {
  const film = doc(row('a', ['Clock', '11:58', ''], { plannedSeconds: 3 }), row('b', ['Hala', '2 minutes', 'Two minutes left'], { plannedSeconds: 5 }), row('d', ['Phone', 'Tomorrow', 'one two three four'], {}), row('e', ['Bag', 'Only', '']), row('f', ['End', '', ''], { plannedSeconds: 2 }), CAPTION)

  it('adds the seconds up, counts words for one with none, and says nothing after one with no length', () => {
    const rows = tableRows(film, FORMAT, 120)
    expect(rows.map(({ start, seconds, about }) => [start, seconds, about])).toEqual([[0, 3, false], [3, 5, false], [8, 2, false], [10, null, true], [null, 2, true]])
    expect(rows[1]).toMatchObject({ planned: 5 })
    expect(rows[1]!.words).toBeGreaterThan(0)
    expect(rows[1]!.words).toBeLessThan(5)
    expect(tableReadout(film, FORMAT, 120)).toBe('5 shots · ≈ 0:12, 1 with no length')
    // The page's own figure is its words, since the table has said the length.
    expect(formatPlanned(film, FORMAT, 12, 1)).toBe('12 words')
  })

  it('makes every later row start later when one grows', () => {
    const grown = setRowSeconds(film, FORMAT, 'a2', 9, stamp())
    expect(grown.sections[2]).toMatchObject({ id: 'a3', plannedSeconds: 9 })
    expect(tableRows(grown, FORMAT, 120).map(({ start }) => start)).toEqual([0, 9, 14, 16, null])
    expect(setRowSeconds(grown, FORMAT, 'a1', 9, stamp())).toBe(grown)
    expect(setRowSeconds(grown, FORMAT, 'a1', null, stamp()).sections[2]).not.toHaveProperty('plannedSeconds')
  })

  it('says a length whole when every row has one, and none where no row does', () => {
    expect(tableReadout(doc(row('a', ['', '', ''], { plannedSeconds: 22 })), FORMAT, 120)).toBe('1 shot · 0:22')
    expect(tableReadout(doc(row('a', ['', '', ''])), FORMAT, 120)).toBe('1 shot')
    expect(tableReadout(doc(CAPTION), { ...FORMAT, structureTemplate: [FORMAT.structureTemplate[3]!] } as Format, 120)).toBeNull()
  })

  it('reads the seconds typed, in any digits', () => {
    expect(['6', '٦', '0:06', '1:05', '4.6', '', 'six', '-3', '90000'].map(readSeconds)).toEqual([6, 6, 6, 65, 5, null, null, null, null])
  })

  it('gives the length to the said part of a row that has none, and makes the row whole', () => {
    const made = setRowSeconds(doc(row('a', ['Clock', null, null]), CAPTION), FORMAT, 'a1', 4, stamp())
    expect(made.sections.map(({ role, title, plannedSeconds }) => [role, title, plannedSeconds])).toEqual([['seen', 'Seen', undefined], ['on-screen', 'On screen', undefined], ['said', 'Said', 4], ['caption', 'Caption', undefined]])
  })
})

describe('the acts on a row whole', () => {
  const film = doc(row('a', ['A', 'a', 'aa'], { plannedSeconds: 3 }), row('b', ['B', 'b', 'bb'], { plannedSeconds: 4, speaker: 'هالة' }), CAPTION)

  it('adds a row under the one a part is in, or after the last', () => {
    expect(table(addRow(film, FORMAT, 'a2', stamp()))).toEqual([['A', 'a', 'aa'], ['', '', ''], ['B', 'b', 'bb'], ['Order by Tuesday.']])
    expect(table(addRow(film, FORMAT, null, stamp()))).toEqual([['A', 'a', 'aa'], ['B', 'b', 'bb'], ['', '', ''], ['Order by Tuesday.']])
    expect(table(addRow(doc(CAPTION), FORMAT, null, stamp()))).toEqual([['', '', ''], ['Order by Tuesday.']])
    const arabic = addRow(doc(part('c', 'caption')), FORMAT, null, { ...stamp(), language: 'ar' })
    expect(arabic.sections.map(({ title }) => title).slice(0, 3)).toEqual(['المشهد', 'النص الظاهر على الشاشة', 'ما يُقال'])
    // The parts it has say the language, whatever the project's is.
    expect(addRow(film, FORMAT, null, { ...stamp(), language: 'ar' }).sections[6]).toMatchObject({ title: 'Seen' })
  })

  it('fills a row that has a part missing, in its own column, and leaves a whole one alone', () => {
    const made = wholeRow(doc(row('a', [null, 'a', null]), row('b', ['B', 'b', 'bb'])), FORMAT, 'a2', stamp())
    expect(made.sections.map(({ role }) => role)).toEqual(['seen', 'on-screen', 'said', 'seen', 'on-screen', 'said'])
    expect(table(made)[0]).toEqual(['', 'a', ''])
    expect(wholeRow(film, FORMAT, 'a1', stamp())).toBe(film)
    expect(wholeRow(film, FORMAT, 'c', stamp())).toBe(film)
  })

  it.each([
    ['the first', 'a1', ['A', '', ''], ['', 'a', 'aa']],
    ['the middle', 'a2', ['', 'a', ''], ['A', '', 'aa']],
    ['the last', 'a3', ['', '', 'aa'], ['A', 'a', '']],
  ])('divides at %s column: the words after the place start the new row, in their own column', (_name, id, moved, stays) => {
    const divided = splitSectionAt(film, id, 0, { mintId: () => 'half' })
    const made = rowsDivided(divided, FORMAT, id, 'half', stamp())
    expect(table(made)).toEqual([stays, moved, ['B', 'b', 'bb'], ['Order by Tuesday.']])
    expect(made.sections.find((section) => section.id === 'half')).toMatchObject({ title: LABELS[made.sections.find((section) => section.id === 'half')!.role!] })
    // The time stays with the row it was given to, and both halves are said by whoever said the words.
    expect(tableRows(made, FORMAT, 120).map(({ planned }) => planned)).toEqual([3, undefined, 4])
    expect(table(rowsDivided(divided, FORMAT, id, 'half', { ...stamp(), between: true }))).toEqual([stays, ['', '', ''], moved, ['B', 'b', 'bb'], ['Order by Tuesday.']])
  })

  it('joins two rows column by column, adding their times, and keeps who said it', () => {
    const join = (now: StudioDocument, id: string) => joinSectionWithNext(now, id, { writtenApart: true })
    const made = rowsJoined(film, FORMAT, 'a2', join)
    expect(table(made)).toEqual([['A\n\nB', 'a\n\nb', 'aa\n\nbb'], ['Order by Tuesday.']])
    expect(made.sections[2]).toMatchObject({ id: 'a3', plannedSeconds: 7, speaker: 'هالة' })
    // A part the first row has not is the second's.
    expect(table(rowsJoined(doc(row('a', ['A', null, 'aa']), row('b', ['B', 'b', null])), FORMAT, 'a1', join))).toEqual([['A\n\nB', 'b', 'aa']])
    // What follows is no row: there is nothing to join.
    expect(rowsJoined(film, FORMAT, 'b1', join)).toBe(film)
  })

  it('puts copied rows after the one a part is in, or in place of an empty one, with their seconds and who says them', () => {
    const film = doc(row('a', ['Clock', '11:58', 'Two minutes left.']), row('b', ['', '', '']), CAPTION)
    const copied = [
      { cells: [{ role: 'on-screen', body: '12:00', marks: [{ kind: 'bold' as const, start: 0, end: 2 }] }, { role: 'said', body: 'After that?' }], seconds: 4, speaker: ' Hala ' },
      { cells: [{ role: 'seen', body: 'A bag.' }, { role: 'to-tap', body: 'Link: order' }], seconds: -1 },
    ]
    const after = rowsPut(film, FORMAT, 'a2', copied, stamp())
    expect(table(after)).toEqual([['Clock', '11:58', 'Two minutes left.'], ['', '12:00', 'After that?'], ['A bag.', '', 'Link: order'], ['', '', ''], ['Order by Tuesday.']])
    expect(after.sections[4]!.marks).toEqual([{ kind: 'bold', start: 0, end: 2 }])
    expect(after.sections[5]).toMatchObject({ role: 'said', title: 'Said', plannedSeconds: 4, speaker: 'Hala' })
    expect(after.sections[8]).not.toHaveProperty('plannedSeconds')
    expect(new Set(after.sections.map(({ id }) => id)).size).toBe(13)
    // Over the empty one, which goes.
    expect(table(rowsPut(film, FORMAT, 'b3', copied, stamp())).slice(1)).toEqual([['', '12:00', 'After that?'], ['A bag.', '', 'Link: order'], ['Order by Tuesday.']])
    for (const place of ['c', 'nowhere']) expect(rowsPut(film, FORMAT, place, copied, stamp())).toBe(film)
    expect(rowsPut(film, FORMAT, 'a1', [], stamp())).toBe(film)
  })

  it('a row divided and joined again is the row it was', () => {
    const divided = rowsDivided(splitSectionAt(film, 'a3', 1, { mintId: () => 'half' }), FORMAT, 'a3', 'half', stamp())
    expect(table(rowsJoined(divided, FORMAT, 'a1', (now, id) => joinSectionWithNext(now, id)))).toEqual(table(film))
  })
})

describe('what is said, and who says it', () => {
  const film = doc(row('a', ['A', 'a', '']), row('b', ['B', 'b', 'Two minutes left'], { speaker: ' هالة ' }), CAPTION)

  it('reads the said parts alone, each by its row', () => {
    expect(asSaid(film, FORMAT).sections.map(({ title, body }) => [title, body])).toEqual([['Shot 2', 'Two minutes left']])
    expect(asSaid(film, null)).toBe(film)
  })

  it('names, renames and offers who says it', () => {
    expect(film.sections.map(saidBy)).toEqual(['', '', '', '', '', 'هالة', ''])
    const named = setSaidBy(film, FORMAT, 'a1', '  Dana ', stamp())
    expect(named.sections[2]).toMatchObject({ speaker: 'Dana' })
    expect(setSaidBy(named, FORMAT, 'a2', 'Dana', stamp())).toBe(named)
    expect(setSaidBy(named, FORMAT, 'a2', ' ', stamp()).sections[2]).not.toHaveProperty('speaker')
    expect(sayersOffered(named, [{ word: 'Rawa' }, { word: 'Dana' }])).toEqual(['Dana', 'هالة', 'Rawa'])
    expect(renameSaidBy(named, 'Dana', 'دانة').sections.map(saidBy).filter(Boolean)).toEqual(['دانة', 'هالة'])
    expect(renameSaidBy(named, 'Nobody', 'X')).toBe(named)
    expect(saidBy({ speaker: 4 as unknown as string })).toBe('')
  })
})
