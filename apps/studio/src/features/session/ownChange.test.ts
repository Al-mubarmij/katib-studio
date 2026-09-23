import { describe, expect, it } from 'vitest'
import { rebaseChange } from './ownChange'

/**
 * UNDO TAKES BACK ONLY YOUR OWN CHANGE (S-6b; ADR 0236 §4): the rule in `ownChange.ts`, on
 * the shapes the edit ledger holds. `from` is where the step leaves, `to` where it goes.
 */
describe('rebaseChange', () => {
  it('answers the value itself when the step changed nothing', () => {
    const current = { title: 'Now', sections: [{ id: 's1', body: 'Hi' }] }
    const same = { title: 'A', sections: [{ id: 's1', body: 'x' }] }
    expect(rebaseChange(current, same, { ...same })).toBe(current)
  })

  it('sets back only the properties the step changed, and keeps everyone else\'s', () => {
    const before = { title: 'Draft', status: 'draft', notes: 'mine' }
    const after = { title: 'Draft', status: 'final', notes: 'mine' }
    const current = { title: 'Renamed by Ben', status: 'final', notes: 'mine' }
    expect(rebaseChange(current, after, before)).toEqual({ title: 'Renamed by Ben', status: 'draft', notes: 'mine' })
  })

  it('takes a list with ids element by element: a removed one goes, an added one comes back in place', () => {
    const before = [{ id: 'a', v: 1 }, { id: 'b', v: 2 }, { id: 'c', v: 3 }]
    const after = [{ id: 'a', v: 1 }, { id: 'c', v: 3 }]
    // Someone else added `d` and changed `a` since.
    const current = [{ id: 'a', v: 9 }, { id: 'c', v: 3 }, { id: 'd', v: 4 }]
    expect(rebaseChange(current, after, before)).toEqual([{ id: 'a', v: 9 }, { id: 'b', v: 2 }, { id: 'c', v: 3 }, { id: 'd', v: 4 }])
    // And the other way: the step added `b`; undoing it takes only `b` away.
    expect(rebaseChange([{ id: 'a', v: 9 }, { id: 'b', v: 2 }, { id: 'd', v: 4 }], before, after)).toEqual([{ id: 'a', v: 9 }, { id: 'd', v: 4 }])
  })

  it('leaves gone what someone else removed, even when the step had changed it', () => {
    const before = [{ id: 'a', body: 'one' }, { id: 'b', body: 'two' }]
    const after = [{ id: 'a', body: 'one!' }, { id: 'b', body: 'two' }]
    expect(rebaseChange([{ id: 'b', body: 'two' }], after, before)).toEqual([{ id: 'b', body: 'two' }])
  })

  it('puts a reordered list back in the step\'s order, around anyone else\'s additions', () => {
    const before = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    const after = [{ id: 'c' }, { id: 'a' }, { id: 'b' }]
    const current = [{ id: 'c' }, { id: 'x' }, { id: 'a' }, { id: 'b' }]
    expect(rebaseChange(current, after, before).map((element) => element.id)).toEqual(['a', 'x', 'b', 'c'])
  })

  it('takes a changed element property by property', () => {
    const before = [{ id: 's1', title: 'Opening', body: 'Words.' }]
    const after = [{ id: 's1', title: 'Cold open', body: 'Words.' }]
    const current = [{ id: 's1', title: 'Cold open', body: 'Words. And Ben\'s.' }]
    expect(rebaseChange(current, after, before)).toEqual([{ id: 's1', title: 'Opening', body: 'Words. And Ben\'s.' }])
  })

  it('takes a list without ids, and any other value, whole', () => {
    expect(rebaseChange({ tags: ['x', 'y', 'z'] }, { tags: ['x', 'y'] }, { tags: ['x'] })).toEqual({ tags: ['x'] })
    expect(rebaseChange({ n: 5 }, { n: 2 }, { n: 1 })).toEqual({ n: 1 })
    const current = { kept: 1 }
    expect(rebaseChange(current, { kept: 1, extra: 'added' }, { kept: 1 })).toEqual({ kept: 1 })
  })
})
