/**
 * The shell's focus history (ADR 0189) — the rules the window depends on.
 *
 * What jsdom can judge here is the bookkeeping: what is remembered, what is refused, and
 * when the answer goes back to null. Whether the keyboard really lands where this says it
 * should is a real-browser claim and lives in `e2e/keyboard.spec.ts` (HANDOFF constraint
 * 7), which measured the defect this module closes.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { lastFocusedElement, watchFocusHistory } from './focusHistory'

let stop: (() => void) | null = null

afterEach(() => {
  stop?.()
  stop = null
  document.body.innerHTML = ''
})

function button(label: string): HTMLButtonElement {
  const el = document.createElement('button')
  el.textContent = label
  document.body.append(el)
  return el
}

describe('the shell remembers where the keyboard was', () => {
  it('holds the last control that took focus', () => {
    stop = watchFocusHistory()
    const first = button('File')
    const second = button('Help')
    first.focus()
    expect(lastFocusedElement()).toBe(first)
    second.focus()
    expect(lastFocusedElement()).toBe(second)
  })

  it('never holds the body, which is where focus goes when it is LOST rather than moved', () => {
    stop = watchFocusHistory()
    const trigger = button('Help')
    trigger.focus()
    trigger.blur()
    // The blur is exactly the moment a window that arrives late used to read.
    expect(document.activeElement).toBe(document.body)
    expect(lastFocusedElement()).toBe(trigger)
  })

  it('holds a control that was pressed but not focused, as Safari presses a button', () => {
    stop = watchFocusHistory()
    const create = button('New project')
    const icon = document.createElement('span')
    create.append(icon)
    icon.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(document.activeElement).toBe(document.body)
    expect(lastFocusedElement()).toBe(create)
    // A press on something that cannot hold the keyboard changes nothing.
    const text = document.createElement('p')
    document.body.append(text)
    text.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(lastFocusedElement()).toBe(create)
  })

  it('holds the pressed control when the press focuses the panel around it, and the panel when a key does', () => {
    stop = watchFocusHistory()
    const panel = document.createElement('div')
    panel.tabIndex = 0
    document.body.append(panel)
    const copy = button('Copy rules')
    panel.append(copy)
    copy.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    panel.focus()
    expect(lastFocusedElement()).toBe(copy)
    copy.dispatchEvent(new Event('pointerup', { bubbles: true }))
    panel.blur()
    panel.focus()
    expect(lastFocusedElement()).toBe(panel)
  })

  it('forgets a control that has left the page, rather than handing back a detached node', () => {
    stop = watchFocusHistory()
    const row = button('Studio help')
    row.focus()
    row.remove()
    expect(lastFocusedElement()).toBeNull()
  })

  it('refuses a control inside the window that is asking', () => {
    stop = watchFocusHistory()
    const panel = document.createElement('div')
    document.body.append(panel)
    const inside = document.createElement('button')
    panel.append(inside)
    inside.focus()
    expect(lastFocusedElement()).toBe(inside)
    expect(lastFocusedElement(panel)).toBeNull()
  })

  it('answers null before anything has been focused, and again once it stops watching', () => {
    expect(lastFocusedElement()).toBeNull()
    stop = watchFocusHistory()
    const trigger = button('File')
    trigger.focus()
    expect(lastFocusedElement()).toBe(trigger)
    stop()
    stop = null
    expect(lastFocusedElement()).toBeNull()
    trigger.focus()
    expect(lastFocusedElement()).toBeNull()
  })
})
