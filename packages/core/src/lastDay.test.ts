import { describe, expect, it } from 'vitest'
import { updateSection, type Section, type StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { endsOf, isOver, minuteIn, untilsOf } from './lastDay'
import { firstEnds } from './firstEnds'
import { goneOut, setGoneOut } from './goneOut'
import { changePage, changesAt, finderFor, keepingAsItIs, passageUntil, placesIn, puttingBack, putAt, searchedPage, undone, untilAnother, type PageChange } from './projectPlaces'

const page = (bodies: Record<string, string>, more: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'd', title: 'Wednesday box', formatId: 'f', status: 'draft', notes: '', materials: [], promises: [],
  sections: Object.entries(bodies).map(([id, body]) => ({ id, title: '', body, threads: [], role: 'words' }) as unknown as Section),
  createdAt: '2027-03-15T08:00:00.000Z', updatedAt: '2027-03-15T08:00:00.000Z', ...more,
})
const AT = '2027-03-15T08:00:00.000Z'
let made = 0
const until = (ends: string, at = AT) => () => ({ id: `u${++made}`, at, ends })
/** Every place of these words becomes the others until the day. */
function replacing(doc: StudioDocument, from: string, to: string, ends?: string, at?: string): PageChange {
  const finder = finderFor(from)!
  return { id: doc.id, texts: changesAt(placesIn(searchedPage(doc), finder, null), (place) => putAt(place, finder, to, {}), ends ? until(ends, at) : undefined) }
}
const body = (doc: StudioDocument, id = 'a') => doc.sections.find((one) => one.id === id)!.body
const plain = (doc: StudioDocument) => JSON.parse(JSON.stringify(doc)) as unknown

describe('the last day', () => {
  it('is all of that day, or until its hour, in the project\'s own time', () => {
    expect(isOver('2027-03-21', '2027-03-21T23:59')).toBe(false)
    expect(isOver('2027-03-21', '2027-03-22T00:00')).toBe(true)
    expect(isOver('2027-03-16T12:00', '2027-03-16T11:59')).toBe(false)
    expect(isOver('2027-03-16T12:00', '2027-03-16T12:00')).toBe(true)
    const late = new Date('2027-03-21T21:30:00.000Z')
    expect(minuteIn('Asia/Riyadh', late)).toBe('2027-03-22T00:30')
    expect(minuteIn('America/New_York', late)).toBe('2027-03-21T17:30')
    expect(endsOf('2027-03-16', '12:00')).toBe('2027-03-16T12:00')
  })
})

describe('words until a day', () => {
  const first = page({ a: 'It lands every Wednesday, by noon.\nWednesday again.', b: 'See you Wednesday.' })

  it('puts the new words at every place, keeps the usual ones, and gives them back in one step', () => {
    const { held, done, missed } = changePage(first, replacing(first, 'Wednesday', 'Thursday', '2027-03-21'))
    expect(missed).toBe(0)
    expect(body(held)).toBe('It lands every Thursday, by noon.\nThursday again.')
    expect(held.title).toBe('Thursday box')
    expect(untilsOf(held).map(({ words, now, ends, stands, changed }) => [words, now, ends, stands, changed])).toEqual(Array(4).fill(['Wednesday', 'Thursday', '2027-03-21', 'Thursday', false]))
    expect(firstEnds(held)).toBe('2027-03-21')

    const back = changePage(held, puttingBack(held, untilsOf(held)))
    expect(back.missed).toBe(0)
    expect(plain(back.held)).toEqual(plain(first))
    // Undo of Put back, and of the replacing.
    expect(plain(changePage(back.held, undone(back.done)).held)).toEqual(plain(held))
    expect(plain(changePage(held, undone(done)).held)).toEqual(plain(first))
    expect(plain(changePage(changePage(held, undone(done)).held, undone(undone(done))).held)).toEqual(plain(held))
  })

  it('moves with its words, and is asked about where they were written again', () => {
    let { held } = changePage(first, replacing(first, 'Wednesday', 'Thursday', '2027-03-21'))
    held = updateSection(held, 'a', { body: `Good news. ${body(held)}` })
    held = updateSection(held, 'b', { body: 'See you Friday.' })
    const untils = untilsOf(held)
    expect(untils.map(({ stands, changed, gone }) => [stands, changed, gone])).toEqual([['Thursday', false, false], ['Thursday', false, false], ['Thursday', false, false], ['Friday', true, false]])
    const { held: back } = changePage(held, puttingBack(held, untils))
    expect(body(back)).toBe('Good news. It lands every Wednesday, by noon.\nWednesday again.')
    expect(body(back, 'b')).toBe('See you Wednesday.')
    const kept = changePage(held, keepingAsItIs(held, untils.slice(3))).held
    expect(body(kept, 'b')).toBe('See you Friday.')
    expect(untilsOf(kept)).toHaveLength(3)
  })

  it('keeps the usual words of a place that is gone, and puts them after the rest', () => {
    const long = page({ b: 'The first of them is packed at dawn. See you Wednesday. The last of them leaves by noon.' })
    let { held } = changePage(long, replacing(long, 'See you Wednesday.', 'See you soon.', '2027-03-21'))
    held = updateSection(held, 'b', { body: 'Nothing this week, by order of the roaster.' })
    const [gone] = untilsOf(held)
    expect(gone).toMatchObject({ gone: true, words: 'See you Wednesday.' })
    expect(body(changePage(held, puttingBack(held, [gone!])).held, 'b')).toBe('Nothing this week, by order of the roaster.\nSee you Wednesday.')
  })

  it('is all of what is typed over it, a letter at a time, and nothing of what is typed after it', () => {
    const type = (doc: StudioDocument, at: number, text: string) => [...text].reduce((held, letter, n) => updateSection(held, 'b', { body: body(held, 'b').slice(0, at + n) + letter + body(held, 'b').slice(at + n) }), doc)
    const { held } = changePage(first, replacing(first, 'Wednesday', 'Thursday', '2027-03-21'))
    const at = body(held, 'b').indexOf('Thursday')
    const last = (doc: StudioDocument) => untilsOf(doc).at(-1)!
    // Typed on after it.
    expect(last(type(held, at + 8, ' at noon'))).toMatchObject({ stands: 'Thursday', changed: false })
    // Selected and typed over: the first letter takes the place of all of them.
    const over = (word: string) => type(updateSection(held, 'b', { body: body(held, 'b').replace('Thursday', word[0]!) }), at + 1, word.slice(1))
    expect(last(over('Saturday'))).toMatchObject({ stands: 'Saturday', changed: true })
    expect(last(over('Tuesday'))).toMatchObject({ stands: 'Tuesday', changed: true })
    expect(body(changePage(over('Saturday'), puttingBack(over('Saturday'), [last(over('Saturday'))])).held, 'b')).toBe('See you Wednesday.')
    // Taken out first, a letter at a time.
    let gone = held
    for (let end = at + 8; end > at; end--) gone = updateSection(gone, 'b', { body: body(gone, 'b').slice(0, end - 1) + body(gone, 'b').slice(end) })
    expect(last(type(gone, at, 'Saturday'))).toMatchObject({ stands: 'Saturday', changed: true })
  })

  it('joins new words with a day of their own to those that have one: the first usual words, the later day', () => {
    const one = changePage(first, replacing(first, 'Wednesday', 'Thursday', '2027-03-21')).held
    const two = changePage(one, replacing(one, 'every Thursday', 'this Friday', '2027-03-28')).held
    const [, joined, other] = untilsOf(two)
    expect(joined).toMatchObject({ words: 'every Wednesday', now: 'this Friday', ends: '2027-03-28' })
    expect(other).toMatchObject({ words: 'Wednesday', ends: '2027-03-21' })
    expect(plain(changePage(two, puttingBack(two, untilsOf(two))).held)).toEqual(plain(first))
    expect(plain(changePage(two, undone(changePage(one, replacing(one, 'every Thursday', 'this Friday', '2027-03-28')).done)).held)).not.toEqual(plain(two))
  })

  it('takes a change to the project into the words for now, and into the usual ones', () => {
    const { held } = changePage(first, replacing(first, 'See you Wednesday', 'See you Thursday at Noura\'s', '2027-03-21'))
    const now = changePage(held, replacing(held, 'Noura', 'Nora')).held
    expect(untilsOf(now)[0]).toMatchObject({ now: "See you Thursday at Nora's", changed: false })
    const usual = changePage(now, replacing(now, 'Wednesday', 'Tuesday')).held
    expect(untilsOf(usual)[0]).toMatchObject({ words: 'See you Tuesday' })
    expect(body(changePage(usual, puttingBack(usual, untilsOf(usual))).held, 'b')).toBe('See you Tuesday.')
  })

  it('is one place where two people who were apart both changed it, and goes back once', () => {
    const a = changePage(first, replacing(first, 'See you Wednesday', 'See you Thursday', '2027-03-21')).held
    const b = changePage(first, replacing(first, 'See you Wednesday', 'See you Friday', '2027-03-22', '2027-03-15T09:00:00.000Z')).held
    const pins = (doc: StudioDocument) => Object.entries(doc.sections[1]!).filter(([key]) => /^(until|usual|ends):/.test(key))
    const words = 'See you ThursdaySee you Friday.'
    const met: StudioDocument = { ...first, sections: [first.sections[0]!, { ...first.sections[1]!, body: words, ...Object.fromEntries(pins(a)), ...Object.fromEntries(pins(b).map(([key, value]) => [key, key.startsWith('until:') ? { ...(value as object), start: 16, end: 30, prefix: 'See you Thursday' } : value])) } as Section] }
    const [both, ...more] = untilsOf(met)
    expect(more).toHaveLength(0)
    expect(both).toMatchObject({ stands: 'See you ThursdaySee you Friday', words: 'See you Wednesday', ends: '2027-03-22' })
    expect(body(changePage(met, puttingBack(met, [both!])).held, 'b')).toBe('See you Wednesday.')
  })

  it('leaves a place somebody put back meanwhile, and says so', () => {
    const { held } = changePage(first, replacing(first, 'See you Wednesday', 'See you Thursday', '2027-03-21'))
    const mine = puttingBack(held, untilsOf(held))
    const theirs = changePage(held, mine).held
    const again = changePage(theirs, mine)
    expect(again.missed).toBe(1)
    expect(plain(again.held)).toEqual(plain(theirs))
  })

  it('takes another day for all of it, and gives the first back', () => {
    const { held } = changePage(first, replacing(first, 'Wednesday', 'Thursday', '2027-03-21'))
    const later = changePage(held, untilAnother(held, untilsOf(held), '2027-03-28T18:00'))
    expect(new Set(untilsOf(later.held).map(({ ends }) => ends))).toEqual(new Set(['2027-03-28T18:00']))
    expect(plain(changePage(later.held, undone(later.done)).held)).toEqual(plain(held))
  })

  it('holds one passage of the page as it stands, and what it says after the hour', () => {
    const doc = page({ a: 'The box is packed this week.' })
    const { held } = changePage(doc, passageUntil(doc, 'a', { start: 18, end: 27 }, { now: 'this week', words: 'next week', id: 'x', at: AT, ends: '2027-03-16T12:00' }))
    expect(body(held)).toBe('The box is packed this week.')
    expect(untilsOf(held)[0]).toMatchObject({ stands: 'this week', words: 'next week', changed: false })
    expect(body(changePage(held, puttingBack(held, untilsOf(held))).held)).toBe('The box is packed next week.')
  })

  it('goes with its words into a copy', () => {
    const doc = page({ a: 'It lands every Wednesday, by noon.' }, { packaging: { titles: [{ id: 't', text: 'Wednesday, at last' }], thumbnailTexts: [], description: '', tags: '', pinnedComment: '' } } as Partial<StudioDocument>)
    const { held } = changePage(doc, replacing(doc, 'Wednesday', 'Thursday', '2027-03-21'))
    let next = 0
    const copy = duplicateDocument(held, { id: 'copy', now: AT, sectionId: () => `s${++next}`, ownedId: () => `o${++next}` })
    expect(untilsOf(copy).map(({ stands, words, sectionId }) => [stands, words, sectionId])).toEqual([['Thursday', 'Wednesday', undefined], ['Thursday', 'Wednesday', undefined], ['Thursday', 'Wednesday', 's1']])
  })
})

describe('a page that has gone out', () => {
  const email = { goesOut: { id: 'sent', label: 'Sent' } }
  it('is marked with its day, and taken back to what it was', () => {
    const doc = page({ a: 'Hello' }, { status: 'final', day: '2027-03-20' })
    const sent = setGoneOut(doc, email, '2027-03-07')
    expect(sent.day).toBe('2027-03-07')
    expect(goneOut(sent, email)?.label).toBe('Sent')
    expect(setGoneOut({ ...doc, day: '2027-03-06' }, email, '2027-03-07').day).toBe('2027-03-06')
    expect(goneOut(setGoneOut(sent, email, null), email)).toBeNull()
    expect(goneOut(sent, {})).toBeNull()
  })
})
