import { describe, expect, it, vi } from 'vitest'
import { jokeName } from '../jokes/jokeName'
import { found } from '../jokes/found'
import { listHtml, printList } from './printList'
import { keepPlace, placeOf } from './stagePlace'
import type { SetRow } from './useSet'

const part = (title: string, body: string) => ({ id: title || body, title, body })
const store = () => {
  const held = new Map<string, string>()
  return { get: (key: string) => held.get(key) ?? null, set: (key: string, value: string) => void held.set(key, value), remove: (key: string) => void held.delete(key) } as never
}

describe('what a joke is called', () => {
  it('its name, or the first six words it opens with', () => {
    expect(jokeName(part(' النت ', 'أمي كل ما يقطع النت'))).toBe('النت')
    expect(jokeName(part('', '\n\nخالي بيوصف الشوارع بمحلات قفلت من زمان جدا\nكلها'))).toBe('خالي بيوصف الشوارع بمحلات قفلت من…')
    expect(jokeName(part('', 'Two alarms.'))).toBe('Two alarms.')
    expect(jokeName(part('', ''))).toBe('Untitled joke')
  })
})

describe('Find in Jokes', () => {
  const jokes = [part('The wifi', 'My mother calls me.'), part('', 'أمّي بتتصل كل ما يقطع النت')]
  it('reads the name and the words, Arabic by its letters', () => {
    expect(found(jokes, 'WIFI')).toEqual([jokes[0]])
    expect(found(jokes, 'امي')).toEqual([jokes[1]])
    expect(found(jokes, '  ')).toBe(jokes)
    expect(found(jokes, 'gym')).toEqual([])
  })
})

describe('the place on stage', () => {
  const place = { set: 's', began: 1000, next: 'b', up: true }
  it('is kept for the night, for one set', () => {
    const kept = store()
    keepPlace(kept, place)
    expect(placeOf(kept, 's', 2000)).toEqual({ ...place, back: false })
    expect(placeOf(kept, 'another', 2000)).toBeNull()
    expect(placeOf(kept, 's', 1000 + 3 * 60 * 60 * 1000)).toBeNull()
    keepPlace(kept, null)
    expect(placeOf(kept, 's', 2000)).toBeNull()
  })
  it('a damaged one, or a device that is full, loses nothing but the place', () => {
    const kept = store() as { get: (key: string) => string | null; set: (key: string, value: string) => void }
    kept.set('katib.onStage.v1', '{')
    expect(placeOf(kept as never, 's')).toBeNull()
    expect(() => keepPlace({ ...kept, set: () => { throw new Error('full') } }, place)).not.toThrow()
  })
})

describe('the list for the floor', () => {
  it('has each name on its own side, as text and never as markup', () => {
    expect(listHtml(['النت', '<b>The gym</b>'], 40)).toBe('<ol class="st-printed" style="font-size:40pt"><li dir="auto">النت</li><li dir="auto">&lt;b&gt;The gym&lt;/b&gt;</li></ol>')
  })
  it('leaves out a joke that is gone, and prints nothing of an empty set', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    const row = (title: string, gone = false) => ({ id: title, of: title, title, line: '', start: '0:00', length: null, gone, calls: [], heard: false, facts: [] }) satisfies SetRow
    printList('Thursday', [row('The gym', true)])
    expect(print).not.toHaveBeenCalled()
    printList('Thursday', [row('The wifi'), row('The gym', true)])
    expect(print).toHaveBeenCalledTimes(1)
    expect(document.body.innerHTML).toContain('The wifi')
    expect(document.body.innerHTML).not.toContain('The gym')
    print.mockRestore()
  })
})
