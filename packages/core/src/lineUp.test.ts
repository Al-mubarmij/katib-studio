import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { callsOf, lengthOfPart, moveIn, putIn, rowsOf, runOf, setCall, standingFor, takeOut } from './lineUp'
import { wordsMark } from './rehearsal'
import { runtimeMinutesForText } from './runtime'

const words = (n: number) => Array.from({ length: n }, () => 'said').join(' ')
/** What the studio's one clock says of a hundred and fifty of them. */
const CLOCK = Math.round(runtimeMinutesForText(words(150), 150) * 60)
const page = (sections: Partial<Section>[]) =>
  ({ id: 'p', formatId: 'format.any', title: 'Page', status: 'draft', createdAt: '', updatedAt: '', sections: sections.map((section, at) => ({ id: `s${at}`, title: '', body: '', ...section })) }) as unknown as StudioDocument
const order = (...of: string[]) => of.reduce((doc, one) => putIn(doc, one, `row-${one}`), page([{}]))
const names = (doc: StudioDocument) => rowsOf(doc).map(({ of }) => of)

describe('an order of parts written on another page (ADR 0262 SU-2)', () => {
  it('takes one at the end, before a row, and only once', () => {
    let doc = order('a', 'b')
    expect(names(doc)).toEqual(['a', 'b'])
    doc = putIn(doc, 'c', 'row-c', 'row-b')
    expect(names(doc)).toEqual(['a', 'c', 'b'])
    expect(putIn(doc, 'c', 'row-c2')).toBe(doc)
    expect(doc.sections.every(({ title, body }) => title === '' && body === '')).toBe(true)
  })

  it('is one part where two people each put it in, and goes whole when it is taken out', () => {
    const twice = page([{}, { id: 'x', standsFor: 'a' }, { id: 'y', standsFor: 'a' }, { id: 'z', standsFor: 'b' }])
    expect(rowsOf(twice)).toEqual([{ id: 'x', of: 'a' }, { id: 'z', of: 'b' }])
    const out = takeOut(twice, 'a')
    expect(names(out)).toEqual(['b'])
    expect(takeOut(out, 'a')).toBe(out)
    // The page is never left with no section.
    expect(takeOut(out, 'b').sections).toHaveLength(1)
  })

  it('is moved as sections are', () => {
    expect(names(moveIn(order('a', 'b', 'c'), 'row-c', 'row-a'))).toEqual(['c', 'a', 'b'])
    expect(names(moveIn(order('a', 'b', 'c'), 'row-a', 'row-c'))).toEqual(['b', 'c', 'a'])
    // The second row two people made of one goes with the first that moves past it.
    const twice = page([{}, { id: 'x', standsFor: 'a' }, { id: 'y', standsFor: 'b' }, { id: 'z', standsFor: 'a' }, { id: 'w', standsFor: 'c' }])
    expect(names(moveIn(twice, 'x', 'w'))).toEqual(['b', 'c', 'a'])
  })

  it('says when each starts and when all of it ends, and leaves room for one that is gone', () => {
    const jokes = page([
      { id: 'a', body: words(100), read: { seconds: 80, words: 100, on: '2026-12-01', mark: wordsMark(words(100)) } },
      { id: 'b', body: words(150) },
    ]).sections
    const { rows, ends, about } = runOf(order('a', 'gone', 'b'), jokes, 150)
    expect(rows.map(({ start, length, part }) => [start, length?.seconds ?? null, part?.id ?? null])).toEqual([[0, 80, 'a'], [80, null, null], [80, CLOCK, 'b']])
    expect([ends, about]).toEqual([80 + CLOCK, true])
  })

  it('takes a part’s length from its read, then from the pace of that read, then from its words', () => {
    const read = { seconds: 100, words: 100, on: '2026-12-01', mark: wordsMark(words(100)) }
    const [same, longer, never, empty] = page([{ body: words(100), read }, { body: words(110), read }, { body: words(150) }, {}]).sections
    expect(lengthOfPart(same!, 150)).toEqual({ seconds: 100, about: false })
    expect(lengthOfPart(longer!, 150)).toEqual({ seconds: 110, about: true })
    expect(lengthOfPart(never!, 150)).toEqual({ seconds: CLOCK, about: true })
    expect(lengthOfPart(empty!, 150)).toBeNull()
  })

  it('tells where the part one calls back to stands', () => {
    let jokes = page([{ id: 'a', body: 'one' }, { id: 'b', body: 'two' }, { id: 'c', body: 'three' }])
    jokes = setCall(setCall(jokes, 'c', 'a', true), 'c', 'b', true)
    expect(callsOf(jokes.sections[2]!)).toEqual(['a', 'b'])
    expect(setCall(jokes, 'c', 'c', true)).toBe(jokes)
    const told = (...of: string[]) => runOf(order(...of), jokes.sections, 150).rows.find(({ of }) => of === 'c')!.calls.map((call) => call.told)
    expect(told('a', 'b', 'c')).toEqual(['before', 'before'])
    expect(told('a', 'c', 'b')).toEqual(['before', 'later'])
    expect(told('b', 'c')).toEqual(['absent', 'before'])
    expect(callsOf(setCall(jokes, 'c', 'a', false).sections[2]!)).toEqual(['b'])
    // One that is gone from its page is nobody's to wait for.
    expect(runOf(order('c'), jokes.sections.slice(1), 150).rows[0]!.calls).toEqual([{ to: 'b', told: 'absent' }])
  })

  it('points a copy at its own parts, and a copied order at the same ones', () => {
    let at = 0
    const stamp = { now: '', id: 'copy', sectionId: () => `new${(at += 1)}` }
    const jokes = duplicateDocument(setCall(page([{ id: 'a' }, { id: 'b' }]), 'b', 'a', true), stamp)
    expect(callsOf(jokes.sections[1]!)).toEqual([jokes.sections[0]!.id])
    expect(names(duplicateDocument(order('a', 'b'), stamp))).toEqual(['a', 'b'])
    expect(standingFor({ id: 'r', title: '', body: '', standsFor: 'a' } as Section, (id) => `now-${id}`).standsFor).toBe('now-a')
  })
})
