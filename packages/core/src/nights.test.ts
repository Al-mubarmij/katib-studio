import { describe, expect, it } from 'vitest'
import { updateSection, type Section, type StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { deleteTake, keepTake, linesIn, tellTake } from './lineTakes'
import { putIn, takeOut } from './lineUp'
import { addToPart, asNewPart, asTake, byNight, dayOfNight, isSamePlace, linesToTakeOf, mark, newLines, nightsOfParts, ofTheNight, outcomeOf, placesOf, publishedOn, sameName, setPublishedOn, takeOff, tellIn, tellsOf, toldAs, toldAt, toldRows, type WhereTo } from './nights'
import { changePage, undone, type PageChange } from './projectPlaces'

const page = (id: string, sections: Partial<Section>[], more: Partial<StudioDocument> = {}) =>
  ({ id, formatId: 'format.any', title: '', status: 'draft', createdAt: '', updatedAt: '', ...more, sections: sections.map((section, at) => ({ id: `${id}${at}`, title: '', body: '', ...section })) }) as unknown as StudioDocument
const ids = (of = 'new') => {
  let n = 0
  return () => `${of}${(n += 1)}`
}
const nameOf = ({ title }: Section) => title

/** Three jokes, the second with a line that has another ending. */
const jokes = () => {
  const plain = page('jokes', [{ id: 'a', title: 'The wifi', body: 'My mother calls.' }, { id: 'b', title: 'The satnav', body: 'Turn left.\n\nHe said “good”.' }, { id: 'c', title: 'العرس', body: 'عرس ود خالتي.' }])
  const at = plain.sections[1]!.body.indexOf('He said')
  const kept = keepTake(plain, 'b', at, plain.sections[1]!.body.length, { mintId: ids(), at: '2026-12-01T00:00:00.000Z' })!
  return updateSection(kept.doc, 'b', { body: 'Turn left.\n\nShe said “recalculating”.' })
}
const partsOf = (doc: StudioDocument) => new Map(doc.sections.map((part) => [part.id, part]))
const set = ['a', 'b', 'c'].reduce((doc, of) => putIn(doc, of, `row-${of}`), page('set', [{}], { title: 'Thursday ten' }))
const night = (from = jokes()) => toldAs(page('gig', [{}], { title: 'The Cellar Door', day: '2026-12-17' }), set, partsOf(from), nameOf, ids())

describe('a night (ADR 0262 SU-3)', () => {
  it('has the parts of the order as they stood, with the take of each line that was told', () => {
    const gig = night()
    expect(toldRows(gig).map(({ title, standsFor, body }) => [title, standsFor, body])).toEqual([['The wifi', 'a', ''], ['The satnav', 'b', ''], ['العرس', 'c', '']])
    expect(gig.toldFrom).toEqual({ id: 'set', title: 'Thursday ten' })
    expect(toldRows(gig).map((row) => tellsOf(row).map(({ words }) => words))).toEqual([[], ['She said “recalculating”.'], []])
    expect(ofTheNight(gig)?.id).toBe('gig0')
  })

  it('keeps what it said when the part is renamed, changed, cut or deleted, its take deleted or another told, and the order changed', () => {
    const gig = night()
    let now = jokes()
    const [line] = linesIn(now.sections[1]!)
    now = tellTake(now, 'b', line!.id, line!.takes[0]!.id)
    now = deleteTake(now, linesIn(now.sections[1]!)[0]!, line!.takes[1]!.id)
    now = updateSection(now, 'a', { title: 'The router' })
    takeOut(set, 'a')
    // The night reads nothing but itself.
    expect(toldRows(gig)[0]!.title).toBe('The wifi')
    expect(tellsOf(toldRows(gig)[1]!)[0]!.words).toBe('She said “recalculating”.')
    expect(nightsOfParts([gig]).get('b')![0]!.row.title).toBe('The satnav')
  })

  it('takes a mark, another in its place, and the same again takes it back', () => {
    let gig = night()
    const [row] = toldRows(gig)
    gig = mark(gig, row!.id, 'laugh')
    expect(outcomeOf(toldRows(gig)[0]!)).toBe('laugh')
    gig = mark(gig, row!.id, 'not-told')
    expect(outcomeOf(toldRows(gig)[0]!)).toBe('not-told')
    gig = mark(gig, row!.id, 'not-told')
    expect('outcome' in toldRows(gig)[0]!).toBe(false)
    // A damaged one is no mark.
    expect(outcomeOf({ ...row!, outcome: 'great' as never })).toBeNull()
  })

  it('takes a part that was not in the order, once, and one off it', () => {
    const extra = { id: 'd', title: 'The dentist', body: 'Open.' }
    let gig = tellIn(night(), extra, 'The dentist', 'row')
    expect(tellIn(gig, extra, 'The dentist', 'row2')).toBe(gig)
    expect(toldRows(gig).map(({ standsFor }) => standsFor)).toEqual(['a', 'b', 'c', 'd'])
    gig = takeOff(gig, 'row')
    expect(toldRows(gig)).toHaveLength(3)
  })

  it('shows a part two people each put in once, or twice where both wrote', () => {
    const twice = (one: Partial<Section>, two: Partial<Section>) => toldRows(page('gig', [{}, { id: 'x', standsFor: 'a', ...one }, { id: 'y', standsFor: 'a', ...two }])).map(({ id }) => id)
    expect(twice({}, {})).toEqual(['x'])
    expect(twice({}, { body: 'Said by her' })).toEqual(['y'])
    expect(twice({ outcome: 'laugh' }, { body: 'Said by her' })).toEqual(['x', 'y'])
  })

  it('told from another order, keeps the rows that say something', () => {
    const gig = mark(night(), toldRows(night())[2]!.id, 'laugh')
    const other = putIn(page('other', [{}], { title: 'Friday' }), 'a', 'r')
    const now = toldAs(gig, other, partsOf(jokes()), nameOf, ids())
    expect(toldRows(now).map(({ standsFor }) => standsFor)).toEqual(['a', 'c'])
    expect(now.toldFrom?.title).toBe('Friday')
  })

  it('is of the day its first joke was told on, and after midnight of the day it was given', () => {
    expect(dayOfNight(new Date(2026, 11, 17, 23, 40), null)).toBe('2026-12-17')
    expect(dayOfNight(new Date(2026, 11, 18, 0, 20), '2026-12-17')).toBe('2026-12-17')
    expect(dayOfNight(new Date(2026, 11, 18, 0, 20), '2026-12-31')).toBe('2026-12-18')
    expect(dayOfNight(new Date(2026, 11, 18, 21, 0), '2026-12-17')).toBe('2026-12-18')
  })
})

describe('what came out new', () => {
  const wrote = (body: string) => {
    const gig = night()
    return updateSection(gig, toldRows(gig)[1]!.id, { body })
  }
  const where = (gig: StudioDocument, line = 0): WhereTo => {
    const row = toldRows(gig)[1]!
    return { night: gig, row, line: newLines(row)[line]!, mintId: ids('put') }
  }
  const made = (changes: PageChange[], ...pages: StudioDocument[]) => pages.map((one) => changePage(one, changes.find(({ id }) => id === one.id)!))

  it('is a line each, and none of the empty ones', () => {
    expect(newLines(toldRows(wrote('\n My mother’s in the back. \n\nقالت: خليك'))[1]!).map(({ words }) => words)).toEqual(['My mother’s in the back.', 'قالت: خليك'])
  })

  it('goes on the end of the joke, says so, and is taken back', () => {
    const [gig, on] = [wrote('First\nMy mother’s in the back.'), jokes()]
    const [page_, night_] = made(addToPart(where(gig, 1), on, on.sections[1]!), on, gig)
    expect(page_!.held.sections[1]!.body).toBe('Turn left.\n\nShe said “recalculating”.\n\nMy mother’s in the back.')
    expect(newLines(toldRows(night_!.held)[1]!).map(({ went }) => went && [went.to, went.part])).toEqual([null, ['part', 'b']])
    // The joke was written in since, and the line under it too: what was put there still goes, and no more.
    const since = updateSection(page_!.held, 'b', { body: `So: ${page_!.held.sections[1]!.body}` })
    expect(changePage(since, undone(page_!.done)).held.sections[1]!.body).toBe('So: Turn left.\n\nShe said “recalculating”.')
    const after = updateSection(night_!.held, toldRows(gig)[1]!.id, { body: 'Late first\nMy mother’s in the back.' })
    expect(newLines(toldRows(changePage(after, undone(night_!.done)).held)[1]!).every(({ went }) => went === null)).toBe(true)
  })

  it('goes into an empty joke with no lines before it', () => {
    const on = page('jokes', [{ id: 'b', title: 'The satnav', body: '' }])
    expect(made(addToPart(where(wrote('New')), on, on.sections[0]!), on)[0]!.held.sections[0]!.body).toBe('New')
  })

  it('is one more take of a line that has them, and the page tells the one it told', () => {
    const on = jokes()
    const of = linesToTakeOf(on.sections[1]!)
    expect(of.map(({ words, line }) => [words, line !== null])).toEqual([['She said “recalculating”.', true], ['Turn left.', false]])
    const [page_] = made(asTake(where(wrote('Even she gave up.')), on, on.sections[1]!, of[0]!, '2026-11-01T00:00:00.000Z'), on)
    expect(page_!.held.sections[1]!.body).toBe(on.sections[1]!.body)
    expect(linesIn(page_!.held.sections[1]!)[0]!.takes.map(({ words, told }) => [words, told])).toEqual([['He said “good”.', false], ['She said “recalculating”.', true], ['Even she gave up.', false]])
    expect(changePage(page_!.held, undone(page_!.done)).held).toEqual(on)
  })

  it('is the second take of a line that had one', () => {
    const on = jokes()
    const [page_] = made(asTake(where(wrote('Turn around.')), on, on.sections[1]!, linesToTakeOf(on.sections[1]!)[1]!, '2026-12-18T00:00:00.000Z'), on)
    const line = linesIn(page_!.held.sections[1]!).find(({ start }) => start === 0)!
    expect(line.takes.map(({ words, told }) => [words, told])).toEqual([['Turn left.', true], ['Turn around.', false]])
    expect(changePage(page_!.held, undone(page_!.done)).held).toEqual(on)
    // Told since, it is the page's, and taking the act back takes no words from it.
    const told = tellTake(page_!.held, 'b', line.id, line.takes[1]!.id)
    expect(changePage(told, undone(page_!.done)).held.sections[1]!.body).toContain('Turn around.')
  })

  it('is a joke of its own, which stays once it was written in', () => {
    const on = jokes()
    const [page_] = made(asNewPart(where(wrote('The dentist is my cousin.')), on), on)
    expect(page_!.held.sections.at(-1)).toMatchObject({ title: '', body: 'The dentist is my cousin.' })
    expect(changePage(page_!.held, undone(page_!.done)).held.sections).toHaveLength(3)
    const written = updateSection(page_!.held, page_!.held.sections.at(-1)!.id, { body: 'The dentist is my cousin. Open.' })
    expect(changePage(written, undone(page_!.done)).held).toBe(written)
  })

  it('points at the copy’s own joke in a copy', () => {
    const on = jokes()
    const [, gig] = made(addToPart(where(wrote('New')), on, on.sections[1]!), on, wrote('New'))
    const both = { ...gig!.held, sections: [...gig!.held.sections, on.sections[1]!] }
    const copy = duplicateDocument(both, { id: 'copy', now: '', sectionId: ids() })
    expect(newLines(copy.sections[2]!)[0]!.went!.part).toBe(copy.sections.at(-1)!.id)
    expect(copy.toldFrom).toEqual(gig!.held.toldFrom)
    // One written about the night, of no joke's, too.
    const own = { ...gig!.held, sections: [{ ...gig!.held.sections[0]!, body: 'New', 'went:own': { id: 'own', to: 'new', part: on.sections[1]!.id, start: 0, end: 3, quote: 'New', state: 'attached' } } as never, on.sections[1]!] }
    const ofIt = duplicateDocument(own, { id: 'copy', now: '', sectionId: ids() })
    expect(newLines(ofIt.sections[0]!)[0]!.went!.part).toBe(ofIt.sections[1]!.id)
  })
})

describe('a room', () => {
  const at = (id: string, title: string, day: string | undefined, marks: Record<string, string> = {}) =>
    page(id, [{}, ...['a', 'b'].map((of) => ({ standsFor: of, ...(marks[of] && { outcome: marks[of] as 'laugh' }) }))], { title, createdAt: id, ...(day && { day }) })

  it('is the same however its letters are written, and another for any other difference', () => {
    expect(isSamePlace('The Cellar Door', ' the  cellar door ')).toBe(true)
    expect(isSamePlace('قهوة أم كلثوم', 'قهوة ام كلثوم')).toBe(true)
    expect(isSamePlace('The Cellar Door', 'Cellar Door')).toBe(false)
    expect(isSamePlace('Bar Nour', 'بار نور')).toBe(false)
    expect(isSamePlace('', '')).toBe(false)
  })

  it('has heard what was told there up to today, and not what was marked as not told', () => {
    const nights = [at('1', 'Bar Nour', '2026-11-26', { a: 'laugh' }), at('2', 'bar nour', '2026-12-10', { b: 'not-told' }), at('3', 'Bar Nour', '2027-03-01'), at('4', 'Hamra', '2026-12-12'), at('5', 'Bar Nour', undefined)]
    expect([...toldAt(nights, 'BAR NOUR', '2026-12-28')]).toEqual([['a', '2026-12-10'], ['b', '2026-11-26']])
    expect(toldAt(nights, '', '2026-12-28').size).toBe(0)
  })

  it('is one of two names only when the writer says so, in every night and every order to be told there', () => {
    const nights = [at('1', 'Bar Nour', '2026-11-26'), at('2', 'بار نور', '2026-12-10'), at('3', 'Hamra', '2026-12-12')]
    const orders = [page('set', [{}], { title: 'Bar Nour', place: 'بار نور' })]
    const changes = sameName(nights, orders, 'بار نور', 'Bar Nour')
    expect(changes.map(({ id }) => id)).toEqual(['2', 'set'])
    const [gig, order] = [changePage(nights[1]!, changes[0]!), changePage(orders[0]!, changes[1]!)]
    expect([gig.held.title, order.held.place, order.held.title]).toEqual(['Bar Nour', 'Bar Nour', 'Bar Nour'])
    expect([changePage(gig.held, undone(gig.done)).held.title, changePage(order.held, undone(order.done)).held.place]).toEqual(['بار نور', 'بار نور'])
  })

  it('stands in a list by its last night, two on one night by the later made', () => {
    const nights = [at('1', 'Bar Nour', '2026-12-10'), at('2', 'Hamra', '2026-12-17'), at('3', 'bar nour', '2026-12-17')]
    expect(byNight(nights).map(({ id }) => id)).toEqual(['3', '2', '1'])
    expect(placesOf(nights)).toEqual(['bar nour', 'Hamra'])
    expect(nightsOfParts(nights).get('a')!.map(({ night: { id } }) => id)).toEqual(['3', '2', '1'])
  })
})

it('a joke published by itself has the day, and a damaged one has none', () => {
  const now = setPublishedOn(jokes(), 'a', '2026-11-02')
  expect(publishedOn(now.sections[0]!)).toBe('2026-11-02')
  expect(setPublishedOn(now, 'a', null)).toEqual(jokes())
  expect(publishedOn({ ...now.sections[0]!, publishedOn: 'soon' })).toBeNull()
})
