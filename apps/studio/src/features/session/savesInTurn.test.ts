import { describe, expect, it } from 'vitest'
import { savesInTurn } from './savesInTurn'

const type = (letter: string) => (text: string) => text + letter
const aMoment = () => new Promise((done) => setTimeout(done, 0))

/** A store whose saves end when the test says. */
function slowStore() {
  const held: Record<string, string> = {}
  const ends: (() => void)[] = []
  const saved: string[] = []
  const add = savesInTurn<string>(async (id, edit) => {
    const next = edit(held[id] ?? '')
    await new Promise<void>((end) => ends.push(end))
    held[id] = next
    saved.push(`${id} ${next}`)
    return true
  })
  const endOne = async () => {
    ends.shift()?.()
    await aMoment()
  }
  return { saved, add, endOne }
}

describe('savesInTurn', () => {
  it('saves the first letter at once and the rest of a sentence together', async () => {
    const { saved, add, endOne } = slowStore()
    const answers = [...'Because her shop is closing'].map((letter) => add('a', type(letter)))
    await endOne()
    await endOne()
    expect(saved).toEqual(['a B', 'a Because her shop is closing'])
    expect(await Promise.all(answers)).toEqual(answers.map(() => true))
  })

  it('keeps two documents apart', async () => {
    const { saved, add, endOne } = slowStore()
    void add('a', type('1'))
    void add('b', type('2'))
    void add('a', type('3'))
    for (let i = 0; i < 3; i += 1) await endOne()
    expect(saved).toEqual(['a 1', 'b 2', 'a 13'])
  })

  it('says a save was not made, and goes on with the next', async () => {
    const add = savesInTurn<string>((id) => (id === 'a' ? Promise.reject(new Error('full')) : Promise.resolve(true)))
    expect(await Promise.all([add('a', type('1')), add('b', type('2'))])).toEqual([false, true])
    expect(await add('b', type('3'))).toBe(true)
  })
})
