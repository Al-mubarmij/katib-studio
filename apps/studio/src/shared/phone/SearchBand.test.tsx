import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { DockedToolbar } from './DockedToolbar'
import { SearchBand } from './SearchBand'

/**
 * The search band (the phone design's §3.7) and the docked toolbar (§3.8): a search field that
 * pins and shows Cancel once used, Cancel clearing it; a bar of a record's Previous and Next
 * at the screen's foot, a dimmed end doing nothing.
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
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
  return container
}

function Band({ onCancel }: { onCancel: () => void }) {
  const [value, setValue] = useState('')
  return (
    <SearchBand label="Search all your writing" placeholder="Search all your writing…" value={value} onChange={setValue} onCancel={onCancel} />
  )
}

describe('the search band (§3.7)', () => {
  it('is a search landmark whose field takes the search keyboard; Cancel shows once it is used and clears it', async () => {
    const onCancel = vi.fn()
    const el = mount(<Band onCancel={onCancel} />)
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!
    expect(el.querySelector('[role="search"]')).not.toBeNull()
    expect(input.getAttribute('enterkeyhint')).toBe('search')
    expect(input.getAttribute('dir')).toBe('auto')
    expect(el.querySelector('.phone-search__cancel')).toBeNull()
    act(() => input.focus())
    expect(el.querySelector('.phone-search')?.classList.contains('is-active')).toBe(true)
    const cancel = el.querySelector<HTMLButtonElement>('.phone-search__cancel')
    expect(cancel?.textContent).toBe('Cancel')
    await expectAxeClean(el)
    act(() => cancel?.click())
    expect(onCancel).toHaveBeenCalledOnce()
    expect(input.value).toBe('')
  })
})

describe('the docked toolbar (§3.8)', () => {
  it('holds a record\'s Previous and Next; a dimmed end does nothing', async () => {
    const previous = vi.fn()
    const next = vi.fn()
    const el = mount(
      <DockedToolbar
        label="Shots"
        start={{ label: 'Previous shot', onPress: previous, disabled: true }}
        end={{ label: 'Next shot', onPress: next }}
      />,
    )
    const [start, end] = [...el.querySelectorAll<HTMLButtonElement>('.phone-docked__act')]
    expect(start?.getAttribute('aria-disabled')).toBe('true')
    act(() => start?.click())
    act(() => end?.click())
    expect(previous).not.toHaveBeenCalled()
    expect(next).toHaveBeenCalledOnce()
    expect(el.querySelector('.phone-docked-room')).not.toBeNull()
    await expectAxeClean(el)
  })
})
