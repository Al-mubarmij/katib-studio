// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LineByLine, type LineByLineProps } from './LineByLine'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root
const draw = (props: Partial<LineByLineProps>) => act(() => root.render(<LineByLine label="Points" lines={['one', 'two', 'three']} from={-1} onLeave={() => {}} {...props} />))
const words = (part: string) => document.querySelector(`.line-by-line__${part}`)?.textContent ?? null
const button = (name: string) => [...document.querySelectorAll('button')].find((one) => one.textContent === name || one.getAttribute('aria-label') === name)!
const press = (key: string, on: EventTarget = document) => act(() => void on.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })))

describe('one line at a time (ADR 0262 point 8)', () => {
  beforeEach(() => {
    root = createRoot(document.body.appendChild(document.createElement('div')))
  })
  afterEach(() => {
    act(() => root.unmount())
    document.body.replaceChildren()
  })

  it('shows the name first and does not count it, and stops at either end', () => {
    draw({ name: 'Cooking', lines: ['one', 'two'] })
    expect([words('now'), words('next'), words('at')]).toEqual(['Cooking', 'one', ''])
    press('ArrowUp')
    expect(words('now')).toBe('Cooking')
    for (const key of [' ', 'ArrowRight', 'PageDown']) press(key)
    expect([words('now'), words('next'), words('at')]).toEqual(['two', null, '2 of 2'])
    expect(button('Next').disabled).toBe(true)
  })

  it('takes a list with no name, opens at a line, and says where it was left', () => {
    const left = vi.fn()
    draw({ from: 1, onLeave: left })
    expect([words('now'), words('at')]).toEqual(['two', '2 of 3'])
    act(() => document.querySelector<HTMLElement>('.line-by-line__stage')!.click())
    act(() => button('Close').click())
    expect(left).toHaveBeenCalledWith(2)
  })

  it('leaves the space bar to a button that has the focus', () => {
    draw({ from: 0 })
    press(' ', button('Next'))
    expect(words('now')).toBe('one')
  })
})
