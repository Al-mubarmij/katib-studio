import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { StatusReadout } from './StatusReadout'

/**
 * The status readout (ADR 0247 point 7; `a-status-readout.md`): one figure near the foot of
 * the page, and a tap opens a short sheet of the rest of the desk's status, closed by "Close".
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

function mount() {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      <StatusReadout figure="Reading ≈ 4 min" sheetTitle="YouTube video">
        <ul>
          <li>Saved 10:42</li>
          <li>Reading ≈ 4 min</li>
          <li>Runtime target</li>
        </ul>
      </StatusReadout>,
    ),
  )
}

const readout = () => document.querySelector<HTMLButtonElement>('.phone-status')

describe('the status readout (ADR 0247 point 7)', () => {
  it('shows the one figure, as a button that opens the rest', async () => {
    mount()
    expect(readout()?.textContent).toBe('Reading ≈ 4 min')
    expect(readout()?.getAttribute('aria-haspopup')).toBe('dialog')
    expect(readout()?.getAttribute('aria-expanded')).toBe('false')
    expect(document.querySelector('.phone-sheet')).toBeNull()
    await expectAxeClean(document.body)
  })

  it('a tap opens a short sheet of the rest, and "Close" closes it', async () => {
    mount()
    act(() => readout()?.click())
    const sheet = document.querySelector('.phone-sheet')
    expect(sheet?.textContent).toContain('Runtime target')
    expect(readout()?.getAttribute('aria-expanded')).toBe('true')
    const close = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Close' && b.classList.contains('phone-sheet__close'))
    expect(close).toBeDefined()
    await expectAxeClean(document.body)
    act(() => close?.click())
    expect(document.querySelector('.phone-sheet')).toBeNull()
  })
})
