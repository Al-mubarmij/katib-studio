import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChipRadioGroup } from './ChipRadioGroup'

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
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const OPTIONS = [
  { id: 'draft', label: 'Draft' },
  { id: 'revising', label: 'Revising' },
  { id: 'final', label: 'Final' },
] as const

describe('ChipRadioGroup — a real native radio per chip', () => {
  it('renders one input[type=radio] per option, sharing one name, with only the value checked', () => {
    const markup = renderToStaticMarkup(
      <ChipRadioGroup legend="Status" name="status" options={OPTIONS} value="revising" onChange={() => undefined} />,
    )
    const host = document.createElement('div')
    host.innerHTML = markup
    const radios = [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
    expect(radios.map((r) => r.name)).toEqual(['status', 'status', 'status'])
    expect(radios.map((r) => r.value)).toEqual(['draft', 'revising', 'final'])
    expect(radios.map((r) => r.checked)).toEqual([false, true, false])
    expect(host.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe('Status')
  })

  it('calls onChange with the clicked option’s id', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    const onChange = vi.fn()
    act(() => {
      root?.render(
        <ChipRadioGroup legend="Status" name="status" options={OPTIONS} value="draft" onChange={onChange} />,
      )
    })
    const finalRadio = container.querySelector<HTMLInputElement>('input[value="final"]')!
    act(() => finalRadio.click())
    expect(onChange).toHaveBeenCalledWith('final')
  })

  /**
   * The whole point of a real `<input type="radio">`: the browser's own left/right
   * arrow-key group navigation comes free, with no keydown handler here to get wrong
   * (unlike the hand-rolled `role="radio"` buttons it replaces, which had none at all).
   * That navigation is UA widget behaviour, not DOM event dispatch — jsdom does not
   * implement it (the same family of gap as the studio-browser-key-events-gotcha and
   * the Return-key/`execCommand` findings already on record), so it is not asserted
   * here; it is a real-browser fact, verified manually rather than faked in jsdom.
   */
  it('keeps every chip on the SAME native name, which is what makes the browser group them', () => {
    const markup = renderToStaticMarkup(
      <ChipRadioGroup legend="Status" name="status" options={OPTIONS} value="draft" onChange={() => undefined} />,
    )
    const host = document.createElement('div')
    host.innerHTML = markup
    const names = new Set(
      [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')].map((r) => r.name),
    )
    expect(names.size).toBe(1)
  })
})
