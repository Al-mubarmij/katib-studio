import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { browserClick } from '@/testBrowserEvents'
import { hearDimmedReasons } from '@/shared/dimmedReason'
import { DockedToolbar } from './DockedToolbar'

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  act(() => {
    root = createRoot(host)
  })
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const REASON = 'Put the cursor in the section that should receive the words.'
const buttonNamed = (label: string): HTMLButtonElement =>
  [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === label)!

describe('a dimmed act on the docked toolbar says why when tapped (ADR 0247 P2G)', () => {
  it('says its reason as the notice, runs nothing, and is described by it', () => {
    const said = vi.fn()
    const stop = hearDimmedReasons(said)
    const insert = vi.fn()
    act(() => {
      root.render(
        <DockedToolbar
          start={{ label: 'Keyword', onPress: vi.fn() }}
          end={{ label: 'Insert into the writing', onPress: insert, disabled: true, reason: REASON }}
        />,
      )
    })
    const dimmed = buttonNamed('Insert into the writing')
    expect(dimmed.getAttribute('aria-disabled')).toBe('true')
    const described = document.getElementById(dimmed.getAttribute('aria-describedby') ?? '')
    expect(described?.textContent).toBe(REASON)
    browserClick(dimmed)
    expect(insert).not.toHaveBeenCalled()
    expect(said).toHaveBeenCalledWith(REASON)
    stop()
  })

  it('says nothing for a dimmed act whose label says why, nor for one that runs', () => {
    const said = vi.fn()
    const stop = hearDimmedReasons(said)
    const next = vi.fn()
    act(() => {
      root.render(<DockedToolbar start={{ label: 'Previous shot', onPress: vi.fn(), disabled: true }} end={{ label: 'Next shot', onPress: next }} />)
    })
    browserClick(buttonNamed('Previous shot'))
    browserClick(buttonNamed('Next shot'))
    expect(said).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledTimes(1)
    expect(buttonNamed('Previous shot').hasAttribute('aria-describedby')).toBe(false)
    stop()
  })
})
