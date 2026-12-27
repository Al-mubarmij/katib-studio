/**
 * TWO PEOPLE IN ONE FILM (ADR 0258): a row of its table is three parts in a line, and a move of it is three
 * moves, the last part's first (`StudioProvider`'s `moveLive`, `sharedManuscript.ts`). Whatever the other
 * person does at the same moment, and in whatever order the two people's changes reach the server, every
 * row stands whole: no part is left behind, and none is there twice.
 *
 * The studios, the server and its storage are the real ones, as in `projectRoom.test.ts`.
 */
import { describe, expect, it } from 'vitest'
import { canvasSchema } from '@katib/core/canvasSchema'
import { readProjectSeed } from './projectRoom'
import { loadDatabaseSync } from './testSupport/sqliteD1'
import { endOfParagraph, Harness, makeDoc, sectionOrder, sectionRange, sectionText, sqliteProjectSql, type, type Pipe } from './testSupport/projectRoomFakes'

const DatabaseSync = await loadDatabaseSync()
const PARTS = ['a', 'b', 'c'] as const
const partsOf = (row: string) => PARTS.map((part) => part + row)

async function film(): Promise<{ harness: Harness; ana: Pipe; ben: Pipe }> {
  const harness = new Harness(sqliteProjectSql(DatabaseSync!).sql)
  const reading = readProjectSeed({
    name: 'Rawa',
    documents: [{ documentId: 'reel', doc: makeDoc(['1', '2', '3', '4', '5'].flatMap((row) => partsOf(row).map((id) => ({ id, text: id })))).toJSON() }],
    collections: { project: { rawa: { title: 'Rawa' } }, projectDocuments: { reel: { order: 'a0' } } },
  })
  if (!reading.ok) throw new Error('the seed should read')
  await harness.core.create('rawa', 'ana', reading.seed)
  const ana = harness.open('ana', 'ana', 'editor')
  const ben = harness.open('ben', 'ben', 'editor')
  await harness.settle()
  return { harness, ana, ben }
}

type Act = (pipe: Pipe) => void
const pageOf = (pipe: Pipe) => pipe.client.documentState('reel')!.doc
/** A row to before another's first part, or to the end. */
const move = (row: string, before: string | null): Act => (pipe) => {
  partsOf(row).reduceRight<string | null>((at, id) => {
    pipe.client.moveSection('reel', id, at)
    return id
  }, before && `a${before}`)
}
const remove = (row: string): Act => (pipe) => {
  const state = pipe.client.documentState('reel')!
  const tr = state.tr
  for (const id of partsOf(row)) {
    const { from, to } = sectionRange(tr.doc, id)!
    tr.delete(from, to)
  }
  pipe.client.dispatch('reel', tr)
}
const add = (row: string, after: string): Act => (pipe) => {
  const state = pipe.client.documentState('reel')!
  const tr = state.tr
  let at = sectionRange(tr.doc, `c${after}`)!.to
  for (const id of partsOf(row)) {
    const part = canvasSchema.node('section', { id }, [canvasSchema.node('heading'), canvasSchema.node('paragraph')])
    tr.insert(at, part)
    at += part.nodeSize
  }
  pipe.client.dispatch('reel', tr)
}

/** The rows as they stand, each whole or the test fails. */
function rowsOf(pipe: Pipe): string[] {
  const ids = sectionOrder(pageOf(pipe))
  const rows: string[] = []
  for (let at = 0; at < ids.length; at += 3) {
    const row = ids[at]!.slice(1)
    expect(ids.slice(at, at + 3), ids.join(' ')).toEqual(partsOf(row))
    rows.push(row)
  }
  expect(new Set(rows).size).toBe(rows.length)
  return rows
}

/** Every order in which two people's changes can reach the server, up to three of each. */
const ORDERS = Array.from({ length: 64 }, (_, bits) => [...bits.toString(2).padStart(6, '0')]).filter((order) => order.filter((one) => one === '1').length === 3)
async function one(harness: Harness, pipe: Pipe): Promise<void> {
  const text = pipe.toServer.shift()
  if (text !== undefined) await harness.core.onMessage(pipe.socket, text)
}

/** What the page can be in the end, over every order; and that both hold the same. */
async function together(anas: Act, bens: Act): Promise<string[]> {
  const ends = new Set<string>()
  for (const order of ORDERS) {
    const { harness, ana, ben } = await film()
    anas(ana)
    bens(ben)
    for (const who of order) await one(harness, who === '1' ? ana : ben)
    await harness.settle()
    const rows = rowsOf(ana)
    expect(rowsOf(ben)).toEqual(rows)
    expect(pageOf(ana).eq(pageOf(ben))).toBe(true)
    ends.add(rows.join(''))
  }
  return [...ends].sort()
}

describe.skipIf(!DatabaseSync)('a film’s row, with somebody else in the film', () => {
  it('ends in one of the two places when both move it', async () => {
    expect(await together(move('2', '5'), move('2', '1'))).toEqual(['13425', '21345'])
  })

  it('is gone when one moves it and the other deletes it', async () => {
    expect(await together(move('2', '5'), remove('2'))).toEqual(['1345'])
  })

  it('stands whole when the row it was to go before is deleted', async () => {
    for (const end of await together(move('2', '5'), remove('5'))) expect([...end].sort().join('')).toBe('1234')
  })

  it('is not divided by a row somebody adds where it was, or where it goes', async () => {
    for (const [anas, bens] of [[move('2', '5'), add('6', '2')], [move('2', '5'), add('6', '4')], [move('4', '2'), add('6', '1')]] as const) {
      for (const end of await together(anas, bens)) expect([...end].sort().join('')).toBe('123456')
    }
  })

  it('stands beside the one somebody else adds in the same place, neither in the other', async () => {
    expect(await together(add('6', '2'), add('7', '2'))).toEqual(['1267345', '1276345'])
  })

  it('loses nothing to a selection of several rows somebody deletes as it moves', async () => {
    // From the words of a2 to the words of b3, typed over: one step, and row 3's last part is not in it.
    const across: Act = (pipe) => {
      const state = pipe.client.documentState('reel')!
      pipe.client.dispatch('reel', state.tr.delete(endOfParagraph(state.doc, 'a2'), endOfParagraph(state.doc, 'b3')))
    }
    for (const order of ORDERS) {
      const { harness, ana, ben } = await film()
      across(ana)
      move('3', null)(ben)
      for (const who of order) await one(harness, who === '1' ? ana : ben)
      await harness.settle()
      expect(pageOf(ana).eq(pageOf(ben))).toBe(true)
      const left = sectionOrder(pageOf(ana))
      expect(left).toEqual(expect.arrayContaining(['1', '4', '5'].flatMap(partsOf)))
      expect(left).toEqual(expect.arrayContaining(['a2', 'c3']))
    }
  })

  it('keeps its words when one writes in it and the other moves it', async () => {
    const { harness, ana, ben } = await film()
    type(ana, 'reel', 'c2', '!')
    type(ana, 'reel', 'a2', '?')
    move('2', null)(ben)
    await one(harness, ben)
    await one(harness, ana)
    await harness.settle()
    expect(rowsOf(ana)).toEqual(['1', '3', '4', '5', '2'])
    expect(['a2', 'b2', 'c2'].map((id) => sectionText(pageOf(ben), id))).toEqual(['a2?', 'b2', 'c2!'])
  })

  it('goes where each put it when one of them was offline', async () => {
    const { harness, ana, ben } = await film()
    await harness.drop(ben)
    move('2', '5')(ben)
    add('6', '1')(ben)
    type(ben, 'reel', 'b3', ' offline')
    move('2', '1')(ana)
    add('7', '1')(ana)
    remove('4')(ana)
    await harness.settle()
    harness.reopen(ben, 'editor')
    await harness.settle()
    const rows = rowsOf(ana)
    expect(rowsOf(ben)).toEqual(rows)
    expect([...rows].sort()).toEqual(['1', '2', '3', '5', '6', '7'])
    expect(rows.slice(-2)).toEqual(['2', '5'])
    expect(sectionText(pageOf(ana), 'b3')).toBe('b3 offline')
  })
})
