import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { useLongPress } from './useLongPress'
import { SwipeRow } from './SwipeRow'

/**
 * A row's two touch gestures (ADR 0247 point 9): touch and hold opens its menu
 * (`a-long-press-menu-on-a-row.md`), and a swipe towards the leading edge shows its act at
 * the trailing end, a full swipe running the last act at once (`swipe-actions-on-a-row.md`).
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  vi.useRealTimers()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: Parameters<Root['render']>[0]) {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
  return container
}

function pointer(target: Element, type: string, clientX: number, clientY: number, pointerType = 'touch') {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY, button: 0 })
  Object.assign(event, { pointerId: 7, pointerType, isPrimary: true })
  act(() => {
    target.dispatchEvent(event)
  })
  return event
}

function Held({ onLongPress, onOpen }: { onLongPress: (point: { x: number; y: number }) => void; onOpen: () => void }) {
  const press = useLongPress(onLongPress)
  return (
    <button type="button" ref={press} onClick={onOpen}>
      Open The Andalus episode
    </button>
  )
}

describe('touch and hold (a-long-press-menu-on-a-row.md)', () => {
  it('opens the menu after the hold, where the finger is, and the lift does not open the row', () => {
    vi.useFakeTimers()
    const onLongPress = vi.fn()
    const onOpen = vi.fn()
    const el = mount(<Held onLongPress={onLongPress} onOpen={onOpen} />)
    const row = el.querySelector('button')!
    pointer(row, 'pointerdown', 40, 20)
    act(() => { vi.advanceTimersByTime(499) })
    expect(onLongPress).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(1) })
    expect(onLongPress).toHaveBeenCalledWith({ x: 40, y: 20 })
    pointer(row, 'pointerup', 40, 20)
    act(() => row.click())
    expect(onOpen).not.toHaveBeenCalled()
    // The next plain tap opens it as usual.
    act(() => row.click())
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it('is a finger\'s gesture: a mouse press, a short tap or a moved finger opens no menu', () => {
    vi.useFakeTimers()
    const onLongPress = vi.fn()
    const el = mount(<Held onLongPress={onLongPress} onOpen={() => {}} />)
    const row = el.querySelector('button')!
    pointer(row, 'pointerdown', 40, 20, 'mouse')
    act(() => { vi.advanceTimersByTime(800) })
    pointer(row, 'pointerdown', 40, 20)
    act(() => { vi.advanceTimersByTime(200) })
    pointer(row, 'pointerup', 40, 20)
    act(() => { vi.advanceTimersByTime(800) })
    pointer(row, 'pointerdown', 40, 20)
    pointer(row, 'pointermove', 40, 40)
    act(() => { vi.advanceTimersByTime(800) })
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('keeps the browser\'s own menu away from a held row', () => {
    const el = mount(<Held onLongPress={() => {}} onOpen={() => {}} />)
    const row = el.querySelector('button')!
    pointer(row, 'pointerdown', 40, 20)
    const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    act(() => {
      row.dispatchEvent(menu)
    })
    expect(menu.defaultPrevented).toBe(true)
  })
})

function Row({ fullSwipe, onTrash, onRestore }: { fullSwipe: boolean; onTrash: () => void; onRestore?: () => void }) {
  return (
    <ul>
      <SwipeRow
        className="phone-row"
        fullSwipe={fullSwipe}
        acts={[
          ...(onRestore ? [{ id: 'restore', label: 'Restore', onAct: onRestore }] : []),
          { id: 'trash', label: 'Move to trash', onAct: onTrash, destructive: true },
        ]}
      >
        <button type="button" className="phone-row__open">
          The Andalus episode
        </button>
      </SwipeRow>
    </ul>
  )
}

/** Give the row a width, as layout would, since jsdom has none. */
function sized(el: HTMLElement, width = 375): HTMLElement {
  const row = el.querySelector<HTMLElement>('.swipe-row')!
  row.getBoundingClientRect = () => ({ width, height: 48, top: 0, bottom: 48, left: 0, right: width, x: 0, y: 0, toJSON: () => ({}) })
  const acts = el.querySelector<HTMLElement>('.swipe-row__acts')!
  const count = acts.querySelectorAll('button').length
  acts.getBoundingClientRect = () => ({ width: 88 * count, height: 48, top: 0, bottom: 48, left: width - 88 * count, right: width, x: width - 88 * count, y: 0, toJSON: () => ({}) })
  return row
}

function swipe(target: Element, from: number, to: number) {
  pointer(target, 'pointerdown', from, 24)
  const steps = 6
  for (let i = 1; i <= steps; i++) pointer(target, 'pointermove', from + ((to - from) * i) / steps, 24)
  pointer(target, 'pointerup', to, 24)
}

describe('a swipe act (swipe-actions-on-a-row.md)', () => {
  it('hides its act from the keyboard and screen readers until the row is swiped open', async () => {
    const el = mount(<Row fullSwipe onTrash={() => {}} />)
    sized(el)
    const acts = el.querySelector('.swipe-row__acts')!
    expect(acts.hasAttribute('inert')).toBe(true)
    swipe(el.querySelector('.phone-row__open')!, 345, 215)
    expect(acts.hasAttribute('inert')).toBe(false)
    expect(el.querySelector('.swipe-row')?.classList.contains('is-open')).toBe(true)
    await expectAxeClean(el)
  })

  it('runs the act from its button, and the row closes', () => {
    const onTrash = vi.fn()
    const el = mount(<Row fullSwipe onTrash={onTrash} />)
    sized(el)
    swipe(el.querySelector('.phone-row__open')!, 345, 215)
    const act_ = [...el.querySelectorAll<HTMLButtonElement>('.swipe-row__acts button')].find((b) => b.textContent === 'Move to trash')
    act(() => act_?.click())
    expect(onTrash).toHaveBeenCalledOnce()
    expect(el.querySelector('.swipe-row')?.classList.contains('is-open')).toBe(false)
  })

  it('a full swipe runs the last act at once, where the row allows it', () => {
    const onTrash = vi.fn()
    const el = mount(<Row fullSwipe onTrash={onTrash} />)
    sized(el)
    swipe(el.querySelector('.phone-row__open')!, 345, 10)
    expect(onTrash).toHaveBeenCalledOnce()
  })

  it('a row whose last act cannot be undone opens instead of acting on a full swipe', () => {
    const onTrash = vi.fn()
    const el = mount(<Row fullSwipe={false} onTrash={onTrash} onRestore={() => {}} />)
    sized(el)
    swipe(el.querySelector('.phone-row__open')!, 345, 10)
    expect(onTrash).not.toHaveBeenCalled()
    expect(el.querySelector('.swipe-row')?.classList.contains('is-open')).toBe(true)
  })

  it('closes on a swipe back, and a short or upright move leaves it shut', () => {
    const el = mount(<Row fullSwipe onTrash={() => {}} />)
    sized(el)
    const open = el.querySelector('.phone-row__open')!
    swipe(open, 345, 215)
    swipe(open, 215, 345)
    expect(el.querySelector('.swipe-row')?.classList.contains('is-open')).toBe(false)
    swipe(open, 345, 330)
    expect(el.querySelector('.swipe-row')?.classList.contains('is-open')).toBe(false)
    pointer(open, 'pointerdown', 300, 10)
    pointer(open, 'pointermove', 290, 80)
    pointer(open, 'pointerup', 290, 80)
    expect(el.querySelector('.swipe-row')?.classList.contains('is-open')).toBe(false)
  })

  it('a swipe does not also open the row', () => {
    const onOpen = vi.fn()
    const el = mount(
      <ul>
        <SwipeRow className="phone-row" fullSwipe acts={[{ id: 'trash', label: 'Move to trash', onAct: () => {} }]}>
          <button type="button" className="phone-row__open" onClick={onOpen}>
            The Andalus episode
          </button>
        </SwipeRow>
      </ul>,
    )
    sized(el)
    const open = el.querySelector<HTMLButtonElement>('.phone-row__open')!
    swipe(open, 345, 215)
    act(() => open.click())
    expect(onOpen).not.toHaveBeenCalled()
  })
})
