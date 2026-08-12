import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Section } from '@katib/core'
import { ThreadsCard } from './InspectorTab'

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
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('the selected section’s Threads card', () => {
  it('adds from the keyboard, removes by chip, and cancels with Escape', () => {
    const changed = vi.fn<(sectionId: string, threads: string[]) => void>()

    function Harness() {
      const [section, setSection] = useState<Section>({
        id: 's1',
        title: 'Hook',
        body: '',
        threads: ['Plot'],
      })
      return (
        <ThreadsCard
          section={section}
          suggestions={['Arc', 'Plot']}
          onSetThreads={(sectionId, threads) => {
            changed(sectionId, threads)
            setSection((current) => ({ ...current, threads }))
          }}
        />
      )
    }

    const mountEl = document.createElement('div')
    container = mountEl
    document.body.append(mountEl)
    root = createRoot(mountEl)
    act(() => root?.render(<Harness />))

    const plus = (): HTMLButtonElement => {
      const button = mountEl.querySelector<HTMLButtonElement>('.ed-thread-plus')
      if (!button) throw new Error('thread add button did not render')
      return button
    }
    const input = (): HTMLInputElement => {
      const field = mountEl.querySelector<HTMLInputElement>('.ed-thread-input')
      if (!field) throw new Error('thread input did not render')
      return field
    }
    const typeInto = (field: HTMLInputElement, value: string): void => {
      const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      if (!descriptor?.set) throw new Error('input value setter is unavailable')
      descriptor.set.call(field, value)
      field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
    }

    expect(mountEl.querySelector('.ed-thread-label')?.textContent).toBe('Plot')
    act(() => plus().click())
    expect(input()).toBe(document.activeElement)
    expect(mountEl.querySelectorAll('datalist option')).toHaveLength(2)

    act(() => {
      typeInto(input(), 'Arc')
    })
    act(() => {
      const field = input()
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(changed).toHaveBeenLastCalledWith('s1', ['Plot', 'Arc'])
    expect([...mountEl.querySelectorAll('.ed-thread-label')].map((el) => el.textContent)).toEqual([
      'Plot',
      'Arc',
    ])

    const removePlot = mountEl.querySelector<HTMLButtonElement>(
      '[aria-label="Remove thread Plot from Hook"]',
    )
    act(() => removePlot?.click())
    expect(changed).toHaveBeenLastCalledWith('s1', ['Arc'])

    act(() => plus().click())
    act(() => {
      const field = input()
      typeInto(field, 'Cancelled')
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(mountEl.querySelector('.ed-thread-input')).toBeNull()
    expect(mountEl.textContent).not.toContain('Cancelled')
  })
})
