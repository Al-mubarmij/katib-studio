import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StudioWindow, WindowListRow, WindowPageBar, useWindowPages } from './windowPages'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { expectAxeClean } from '@/testA11y'

/**
 * THE STUDIO'S WINDOWS ON A PHONE (ADR 0247 point 3; `reference/patterns/a-window-on-a-phone.md`):
 * under 600px a window is a full-height sheet with a grabber that closes it, and a window with
 * a rail opens on its list, a row pushing its page with Back to the list. From 600 up, the
 * centred window as before (`StudioWindow.test.tsx`, which runs with no `matchMedia`).
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

function stubWidth(compact: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: compact && query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: React.ReactNode) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(node))
}

function click(element: Element | null | undefined) {
  if (!(element instanceof HTMLElement)) throw new Error('nothing to press')
  act(() => element.click())
}

/** A window with a rail of two pages, the shape Preferences and Help take. */
function TwoPages({ onClose }: { onClose: () => void }) {
  const pages = useWindowPages(true)
  const [page, setPage] = useState('One')
  return (
    <StudioWindow open title="Things" onClose={onClose} variant="preferences">
      <div ref={pages.rootRef}>
        {pages.phone && pages.pushed ? <WindowPageBar windowTitle="Things" heading={page} onBack={pages.pop} /> : null}
        {!pages.phone || !pages.pushed ? (
          <ul className="sw-list" aria-label="Pages">
            {['One', 'Two'].map((name) => (
              <li key={name}>
                <WindowListRow
                  id={`row-${name}`}
                  onOpen={() => {
                    setPage(name)
                    pages.push(`row-${name}`)
                  }}
                >
                  {name}
                </WindowListRow>
              </li>
            ))}
          </ul>
        ) : null}
        <p hidden={pages.phone && !pages.pushed}>{page}’s page</p>
      </div>
    </StudioWindow>
  )
}

describe('a window on a phone (ADR 0247 point 3)', () => {
  it('takes a history entry of its own while open, so the browser’s Back can close it', async () => {
    stubWidth(true)
    const depth = () => (window.history.state as { katibStack?: number } | null)?.katibStack ?? 0
    const before = depth()
    mount(
      <StudioWindow open title="Studio help" onClose={() => {}} variant="help">
        <p>Body</p>
      </StudioWindow>,
    )
    // The stack writes its entry a microtask later (`historyStack.ts`). First in this file:
    // the page's stack is one for the whole page, and a window closed by an earlier test
    // leaves its Back still on its way in jsdom.
    await act(async () => {
      await Promise.resolve()
    })
    expect(depth()).toBe(before + 1)
  })

  it('is a full-height sheet with a grabber that closes it, its title and Close unchanged', async () => {
    stubWidth(true)
    const onClose = vi.fn()
    mount(
      <StudioWindow open title="About Katib Studio" onClose={onClose} variant="about">
        <p>Body</p>
      </StudioWindow>,
    )
    const panel = document.querySelector('[role="dialog"]')
    expect(panel?.classList.contains('sw-panel--sheet')).toBe(true)
    expect(document.querySelector('.sw-backdrop')?.classList.contains('sw-backdrop--sheet')).toBe(true)
    expect(panel?.querySelector('h2')?.textContent).toBe('About Katib Studio')
    expect([...(panel?.querySelectorAll('button') ?? [])].map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual([
      'Drag handle',
      'Close',
    ])
    await expectAxeClean(host!)
    click(panel?.querySelector('[aria-label="Drag handle"]'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('stays the centred window from 600 up: no sheet, no grabber', () => {
    stubWidth(false)
    mount(
      <StudioWindow open title="Preferences" onClose={() => {}} variant="preferences">
        <p>Body</p>
      </StudioWindow>,
    )
    expect(document.querySelector('.sw-panel--sheet')).toBeNull()
    expect(document.querySelector('[aria-label="Drag handle"]')).toBeNull()
  })

  it('opens a window with a rail on its list; a row pushes its page with Back to the list', async () => {
    stubWidth(true)
    mount(<TwoPages onClose={() => {}} />)
    const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.sw-list__row')]
    expect(rows().map((row) => row.textContent)).toEqual(['One', 'Two'])
    expect(document.querySelector('p[hidden]')).not.toBeNull()
    click(rows()[1])
    const back = document.querySelector<HTMLButtonElement>('.sw-page-bar__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Things')
    expect(document.activeElement).toBe(back)
    expect(document.querySelector('.sw-page-bar h3')?.textContent).toBe('Two')
    expect(rows()).toHaveLength(0)
    expect(document.querySelector('p[hidden]')).toBeNull()
    await expectAxeClean(host!)
    click(back)
    expect(rows()).toHaveLength(2)
    expect(document.activeElement?.id).toBe('row-Two')
  })
})
