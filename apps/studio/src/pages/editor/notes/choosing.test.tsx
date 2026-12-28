// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { HOME_TYPE_ID, PROJECT_TYPE_KEY, type DocumentSummary, type Project } from '@katib/core'
import { hadOpen, hasOld, oldNote } from './openOld'
import { useChoosing, type Choosing } from './useChoosing'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
let root: Root | null = null
afterEach(() => act(() => root?.unmount()))
/** The hook as a list draws it, `current` being what it said last. */
function listOf(rows: readonly { id: string }[], openId: string | null) {
  const result = {} as { current: Choosing }
  function List({ now }: { now: readonly { id: string }[] }) {
    result.current = useChoosing(now, openId)
    return null
  }
  root = createRoot(document.createElement('div'))
  const draw = (now: readonly { id: string }[]) => act(() => root!.render(<List now={now} />))
  draw(rows)
  return { result, draw }
}

const rows = ['a', 'b', 'c', 'd'].map((id) => ({ id }))
const PLAIN = { metaKey: false, ctrlKey: false, shiftKey: false }
const COMMAND = { ...PLAIN, metaKey: true }
const SHIFT = { ...PLAIN, shiftKey: true }

describe('notes chosen in their list (ADR 0262 point 6)', () => {
  it('⌘ and a press adds one after the open note, and a plain press opens again', () => {
    const { result } = listOf(rows, 'c')
    act(() => void result.current.press('a', COMMAND))
    expect(result.current.ids).toEqual(['c', 'a'])
    act(() => void result.current.press('c', COMMAND))
    expect(result.current.ids).toEqual(['a'])
    let chose = true
    act(() => void (chose = result.current.press('b', PLAIN)))
    expect(chose).toBe(false)
    expect(result.current.way).toBeNull()
  })

  it('Shift takes what is between, from the open note, in the direction it was reached', () => {
    const { result } = listOf(rows, 'c')
    act(() => void result.current.press('a', SHIFT))
    expect(result.current.ids).toEqual(['c', 'b', 'a'])
    act(() => result.current.reach('d'))
    expect(result.current.ids).toEqual(['c', 'd'])
  })

  it('by marks a press chooses until Cancel, in the order pressed, and the last taken off leaves the marks', () => {
    const { result } = listOf(rows, 'c')
    act(() => result.current.start())
    act(() => void result.current.press('d', PLAIN))
    act(() => void result.current.press('a', PLAIN))
    expect(result.current.ids).toEqual(['d', 'a'])
    act(() => result.current.toggle('d'))
    act(() => result.current.toggle('a'))
    expect(result.current).toMatchObject({ way: 'marks', ids: [] })
    act(() => result.current.all())
    expect(result.current.ids).toEqual(['a', 'b', 'c', 'd'])
  })

  it('one that left the list is not chosen', () => {
    const { result, draw } = listOf(rows, null)
    act(() => result.current.all())
    draw(rows.slice(1))
    expect(result.current.ids).toEqual(['b', 'c', 'd'])
  })
})

describe('an old note (ADR 0262 point 6)', () => {
  const home = { id: 'home', title: 'Notebook', documentIds: [], createdAt: '', updatedAt: '', metadata: { [PROJECT_TYPE_KEY]: HOME_TYPE_ID } } as unknown as Project
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
  const note = (id: string, days: number, out = false) => ({ id, title: id, formatId: 'format.note', projectId: 'home', updatedAt: ago(days), ...(out && { publishedAt: ago(days) }) }) as DocumentSummary
  const studio = (documents: DocumentSummary[], openId = 'open') => ({ documents, projects: [home], activeDocument: { id: openId } }) as never

  it('is never the open one, nor one that is out, nor one of today while there is another', () => {
    const all = studio([note('open', 3), note('out', 9, true), note('today', 0), note('old', 40)])
    for (const at of [0, 0.5, 0.99]) expect(oldNote(all, () => at)).toBe('old')
    expect(oldNote(studio([note('open', 3), note('today', 0)]))).toBe('today')
    expect(hasOld(studio([note('open', 3), note('out', 9, true)]))).toBe(false)
    expect(oldNote(studio([note('open', 3)]))).toBeUndefined()
  })

  it('is not one a moment ago; when all were, the one seen longest ago', () => {
    const all = studio([note('p', 2), note('q', 3), note('r', 4)])
    hadOpen('q')
    hadOpen('p')
    for (const at of [0, 0.5, 0.99]) expect(oldNote(all, () => at)).toBe('r')
    hadOpen('r')
    expect(oldNote(all)).toBe('q')
  })
})
