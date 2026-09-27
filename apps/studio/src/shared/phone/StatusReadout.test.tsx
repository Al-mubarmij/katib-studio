import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { WordCountSheet, WordCounter, nearestPlace, isCounterPlace, type CounterPlace } from './StatusReadout'

/**
 * Word count and the counter on a phone (ADR 0247; the phone design's §6.14;
 * `a-status-readout.md`): a short sheet of the desk's status facts, titled by the format, and
 * a counter of the lead figure that the writer turns on, taps and drags to a corner.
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

function render(node: ReactNode) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
}

const ROWS = [
  { label: 'Language', value: 'Automatic' },
  { label: 'Saved', value: '10:42' },
  { label: 'Length', value: '4 min run' },
  { label: 'Words', value: '576' },
  { label: 'Reading', value: '≈ 3 min' },
]

describe('Word count (§6.14)', () => {
  it('is a sheet titled by the format, a row per figure, the label leading and the value trailing', async () => {
    render(<WordCountSheet open onClose={() => {}} title="Video script" rows={ROWS} />)
    const sheet = document.querySelector('.phone-word-count')
    expect(sheet?.querySelector('.phone-sheet__title')?.textContent).toBe('Video script')
    const rows = [...(sheet?.querySelectorAll('li') ?? [])]
    expect(rows.map((row) => row.querySelector('.phone-item__line1')?.textContent)).toEqual(ROWS.map((row) => row.label))
    expect(rows.map((row) => row.querySelector('.phone-item__value')?.textContent)).toEqual(ROWS.map((row) => row.value))
    await expectAxeClean(document.body)
  })

  it('"Close" closes it', () => {
    const onClose = vi.fn()
    render(<WordCountSheet open onClose={onClose} title="Selection" rows={ROWS.slice(3)} />)
    const close = document.querySelector<HTMLButtonElement>('.phone-sheet__close')
    expect(close?.getAttribute('aria-label')).toBe('Close')
    act(() => close?.click())
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe('the counter (§6.14)', () => {
  function counter(place: CounterPlace = 'bottom', onOpen = vi.fn(), onPlace = vi.fn()) {
    render(<WordCounter figure="4 min run" place={place} onPlace={onPlace} expanded={false} onOpen={onOpen} />)
    return { button: document.querySelector<HTMLButtonElement>('.phone-counter')!, onOpen, onPlace }
  }

  it('shows the lead figure, as a button that opens Word count', async () => {
    const { button, onOpen } = counter()
    expect(button.textContent).toBe('4 min run')
    expect(button.getAttribute('aria-haspopup')).toBe('dialog')
    expect(button.classList.contains('phone-counter--bottom')).toBe(true)
    act(() => button.click())
    expect(onOpen).toHaveBeenCalledOnce()
    await expectAxeClean(document.body)
  })

  it('stands where it was put', () => {
    const { button } = counter('top-end')
    expect(button.classList.contains('phone-counter--top-end')).toBe(true)
  })
})

describe('the corner a drag lands in', () => {
  const W = 390
  const H = 844
  it('picks the corner nearest the finger, the bottom middle between the lower corners', () => {
    expect(nearestPlace(20, 40, W, H, false)).toBe('top-start')
    expect(nearestPlace(370, 40, W, H, false)).toBe('top-end')
    expect(nearestPlace(20, 800, W, H, false)).toBe('bottom-start')
    expect(nearestPlace(370, 800, W, H, false)).toBe('bottom-end')
    expect(nearestPlace(195, 800, W, H, false)).toBe('bottom')
  })

  it('reads start and end from the right in a right-to-left window', () => {
    expect(nearestPlace(370, 40, W, H, true)).toBe('top-start')
    expect(nearestPlace(20, 800, W, H, true)).toBe('bottom-end')
  })

  it('knows a stored place from anything else', () => {
    expect(isCounterPlace('top-end')).toBe(true)
    expect(isCounterPlace('middle')).toBe(false)
    expect(isCounterPlace(undefined)).toBe(false)
  })
})
