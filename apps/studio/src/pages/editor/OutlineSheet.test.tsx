import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { OutlineSheet, filterLabel, type OutlineEntry, type OutlineSheetProps } from './OutlineSheet'

/**
 * The Outline on a phone (ADR 0247; the phone design's §6.10;
 * `jumping-through-a-long-document.md`, `reordering-in-a-list-by-touch.md`): every section in
 * one list, the length at its head, one filter, a tap to go there and an edit mode to reorder.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  document.body.innerHTML = ''
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const ENTRIES: OutlineEntry[] = [
  { id: 'a', line: { role: 'Hook', tags: ['Setup'], facts: ['2 takes'] }, title: 'A word you already know', opening: 'Every morning', length: '0:24' },
  { id: 'b', line: { role: '', tags: [], facts: [] }, title: 'Where the word starts', opening: 'In Yemen', length: '0:41' },
  { id: 'c', line: { role: 'Payoff beat', tags: ['Payoff'], facts: ['Short', '1 source'] }, title: 'The sound change', opening: 'Qahwa', length: '0:38' },
]

function mount(props: Partial<OutlineSheetProps> = {}) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const all: OutlineSheetProps = {
    onClose: vi.fn(),
    entries: ENTRIES,
    shown: null,
    currentId: 'c',
    headLine: '4 min run · 576 words',
    filter: null,
    choices: { shorts: true, keywords: ['etymology'] },
    onFilter: vi.fn(),
    onPick: vi.fn(),
    onOpenWordCount: vi.fn(),
    onMove: vi.fn(),
    onSectionMenu: vi.fn(),
    ...props,
  }
  act(() => root?.render(<OutlineSheet {...all} />))
  return all
}

const rows = () => [...document.querySelectorAll<HTMLLIElement>('.phone-outline__row')]
const button = (name: string) => [...document.querySelectorAll('button')].find((b) => b.textContent === name || b.getAttribute('aria-label') === name)

describe('the Outline (§6.10)', () => {
  it('is a sheet named "Outline", its length at the head, the lead figure in the ink', async () => {
    mount()
    expect(document.querySelector('.phone-sheet__title')?.textContent).toBe('Outline')
    const head = document.querySelector('.phone-outline__length')
    expect(head?.textContent).toBe('4 min run · 576 words')
    expect(head?.querySelector('.phone-outline__length-rest')?.textContent).toBe(' · 576 words')
    expect(document.querySelector('.phone-outline__filter')?.textContent).toBe('All sections')
    expect(button('Edit')).toBeDefined()
    await expectAxeClean(document.body)
  })

  it('holds a row per section: the small line, the title, the opening words and the length', () => {
    mount()
    expect(rows()).toHaveLength(3)
    const [first, second, third] = rows()
    expect(first?.querySelector('.phone-outline__small-line')?.textContent).toBe('Hook · Setup · 2 takes')
    expect(first?.querySelector('.phone-outline__title')?.textContent).toBe('A word you already know')
    expect(first?.querySelector('.phone-outline__opening')?.textContent).toBe('Every morning')
    expect(first?.querySelector('.phone-outline__section-length')?.textContent).toBe('0:24')
    // No small line: the title leads, a row of two lines.
    expect(second?.classList.contains('phone-outline__row--lined')).toBe(false)
    expect(second?.querySelector('.phone-item__line1')?.textContent).toBe('Where the word starts')
    // The section in view is the current row.
    expect(third?.classList.contains('is-current')).toBe(true)
  })

  it('a tap on a row goes to its section', () => {
    const props = mount()
    act(() => rows()[1]?.querySelector<HTMLButtonElement>('.phone-item__main')?.click())
    expect(props.onPick).toHaveBeenCalledWith('b')
  })

  it('the head line opens Word count', () => {
    const props = mount()
    act(() => document.querySelector<HTMLButtonElement>('.phone-outline__length')?.click())
    expect(props.onOpenWordCount).toHaveBeenCalledOnce()
  })

  it('Edit shows a reorder handle on each row and Done takes them away', async () => {
    mount()
    act(() => button('Edit')?.click())
    const handles = [...document.querySelectorAll('.phone-outline__handle')]
    expect(handles.map((handle) => handle.getAttribute('aria-label'))).toEqual(ENTRIES.map((entry) => `Reorder “${entry.title}”`))
    // While reordering, a tap on a row does not leave the list.
    expect(rows()[0]?.querySelector('button.phone-item__main')).toBeNull()
    await expectAxeClean(document.body)
    act(() => button('Done')?.click())
    expect(document.querySelectorAll('.phone-outline__handle')).toHaveLength(0)
  })

  it('while a filter is on, the head line counts its reach and Edit is not offered', () => {
    mount({ filter: { kind: 'short' }, shown: new Set(['c']) })
    expect(rows()).toHaveLength(1)
    expect(document.querySelector('.phone-outline__length')?.textContent).toBe('1 of 3 sections')
    expect(document.querySelector('.phone-outline__filter')?.textContent).toBe('Marked as a Short')
    expect(button('Edit')).toBeUndefined()
  })

  it('names each filter in the desk’s words', () => {
    expect(filterLabel(null)).toBe('All sections')
    expect(filterLabel({ kind: 'short' })).toBe('Marked as a Short')
    expect(filterLabel({ kind: 'linked' })).toBe('Linked to a source')
    expect(filterLabel({ kind: 'bare' })).toBe('No source linked')
    expect(filterLabel({ kind: 'keyword', keyword: 'etymology' })).toBe('etymology')
  })

  it('reads an Arabic row right to left', () => {
    mount({ entries: [{ id: 'x', line: { role: '', tags: [], facts: [] }, title: 'كلمة تعرفها', opening: 'كل صباح', length: '0:20' }], currentId: 'x' })
    expect(rows()[0]?.getAttribute('dir')).toBe('rtl')
  })
})
