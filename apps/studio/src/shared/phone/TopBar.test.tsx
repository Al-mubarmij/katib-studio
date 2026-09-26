import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { TopBar } from './TopBar'

/**
 * A screen's top bar on a phone (ADR 0247 point 2; `the-navigation-stack.md` Elements 1 and 2):
 * Back at the leading corner, the previous screen's title beside its chevron and in its
 * accessible name; the screen's own title as its heading; the screen's acts at the trailing end.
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

describe('the top bar (ADR 0247 point 2)', () => {
  it('on the root screen: the title as the heading, no Back, the acts at the end', async () => {
    const el = mount(
      <TopBar title="Library" actions={<button type="button">More</button>} />,
    )
    const heading = el.querySelector('h1')
    expect(heading?.textContent).toBe('Library')
    expect(el.querySelector('.phone-bar__back')).toBeNull()
    expect(el.querySelector('.phone-bar__acts')?.textContent).toBe('More')
    await expectAxeClean(el)
  })

  it('on a pushed screen: Back names the previous screen, and goes back', async () => {
    const onBack = vi.fn()
    const el = mount(
      <TopBar
        title="Trash"
        back={{ label: 'Library', accessibleName: 'Back to your projects', onBack }}
      />,
    )
    const back = el.querySelector<HTMLButtonElement>('.phone-bar__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to your projects')
    expect(back?.textContent).toBe('Library')
    // The chevron is drawn, not written: no "←" or "Back" in the words.
    expect(back?.querySelector('svg')).not.toBeNull()
    act(() => back?.click())
    expect(onBack).toHaveBeenCalledOnce()
    await expectAxeClean(el)
  })

  it('isolates a title in the writer\'s own language', () => {
    const el = mount(
      <TopBar
        title="حلقة عن الأندلس"
        back={{ label: 'حلقة عن الأندلس', accessibleName: 'Back to “حلقة عن الأندلس”', onBack: () => {} }}
      />,
    )
    expect(el.querySelector('h1 bdi')?.textContent).toBe('حلقة عن الأندلس')
    expect(el.querySelector('.phone-bar__back bdi')?.textContent).toBe('حلقة عن الأندلس')
  })
})
