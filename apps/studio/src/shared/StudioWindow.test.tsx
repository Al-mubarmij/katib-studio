/**
 * THE STUDIO WINDOW's chrome (N6, ADR 0034).
 *
 * A window that says `aria-modal="true"` is making a promise to a screen reader, and
 * three of the assertions below are that promise kept: the keyboard cannot walk out of
 * it, Escape closes it, and it hands the keyboard back where it found it — the same
 * discipline the command palette has followed since Phase 1.
 *
 * The fourth is a regression the N6 walkthrough caught. The shell's own comment said
 * focus should land on the first real control and "deliberately not the close button" —
 * and it landed on the close button, because Close is first in document order. That is
 * a window where Enter dismisses the thing you just opened.
 */
import { act, useLayoutEffect } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { StudioWindow } from './StudioWindow'

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  // React flushes passive effects inside `act` only when told it is in an act
  // environment — set and cleared per test, the way `SmoothPage.integration.test.tsx`
  // already does it. Without it the mount effect that places focus has not run by the
  // time the assertion reads `document.activeElement`, and that effect is the subject.
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host.remove()
  root = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function render(onClose = () => {}) {
  // `await act(async …)` rather than the sync form: React flushes PASSIVE effects on
  // the async exit, and the mount effect that places focus is the whole subject here.
  await act(async () => {
    await Promise.resolve()
    root?.render(
      <StudioWindow open title="Preferences" onClose={onClose} variant="preferences">
        <div className="sw-inner">
          <button type="button" className="first-real">
            First real control
          </button>
          <button type="button" className="last-real">
            Last real control
          </button>
        </div>
      </StudioWindow>,
    )
  })
}

const panel = () => host.querySelector<HTMLElement>('.sw-panel')!

describe('the studio window', () => {
  it('renders nothing at all when closed', () => {
    act(() => {
      root?.render(
        <StudioWindow open={false} title="Preferences" onClose={() => {}} variant="preferences">
          <span />
        </StudioWindow>,
      )
    })
    expect(host.querySelector('.sw-panel')).toBeNull()
  })

  it('names itself to a screen reader and says it is modal', async () => {
    await render()
    expect(panel().getAttribute('role')).toBe('dialog')
    expect(panel().getAttribute('aria-modal')).toBe('true')
    expect(panel().getAttribute('aria-label')).toBe('Preferences')
  })

  it('puts the keyboard on the first control INSIDE the body, never on Close', async () => {
    await render()
    expect(document.activeElement?.className).toContain('first-real')
    expect(document.activeElement?.className).not.toContain('sw-close')
  })

  it('gives the keyboard back to wherever it came from', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const onClose = vi.fn(() => {
      // The owner closes it, as every real owner does.
      root?.render(
        <StudioWindow open={false} title="Preferences" onClose={onClose} variant="preferences">
          <span />
        </StudioWindow>,
      )
    })
    await render(onClose)
    expect(document.activeElement).not.toBe(opener)
    act(() => host.querySelector<HTMLButtonElement>('.sw-close')!.click())
    expect(onClose).toHaveBeenCalledOnce()
    // The restore is deferred one frame (ADR 0126: the target is inside the `inert`
    // shell until the close re-render commits) — flush that frame before asserting.
    await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
    expect(document.activeElement).toBe(opener)
    opener.remove()
  })

  it('gives it back when a key moved it as the window opened', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    // A Tab in the instant the window is there and React has not come back to it: it lands on Close.
    function Pressed({ open }: { open: boolean }) {
      useLayoutEffect(() => {
        if (open) host.querySelector<HTMLButtonElement>('.sw-close')?.focus()
      }, [open])
      return (
        <StudioWindow open={open} title="Preferences" onClose={() => {}} variant="preferences">
          <button type="button">First</button>
        </StudioWindow>
      )
    }
    act(() => root?.render(<Pressed open />))
    expect(document.activeElement?.className).toContain('sw-close')
    act(() => root?.render(<Pressed open={false} />))
    await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
    expect(document.activeElement).toBe(opener)
    opener.remove()
  })

  it('gives the keyboard back when a control inside closes it, as Share\'s Done does (ADR 0236, row T1)', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const close = () =>
      root?.render(
        <StudioWindow open={false} title="Preferences" onClose={() => {}} variant="preferences">
          <span />
        </StudioWindow>,
      )
    await act(async () => {
      await Promise.resolve()
      root?.render(
        <StudioWindow open title="Preferences" onClose={() => {}} variant="preferences">
          <button type="button" className="done" onClick={close}>
            Done
          </button>
        </StudioWindow>,
      )
    })
    expect(document.activeElement?.className).toBe('done')
    act(() => host.querySelector<HTMLButtonElement>('.done')!.click())
    await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
    expect(document.activeElement).toBe(opener)
    opener.remove()
  })

  it('closes on Escape', async () => {
    const onClose = vi.fn()
    await render(onClose)
    act(() => {
      panel().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('traps Tab, because saying `aria-modal` and then letting it out would be a lie', async () => {
    await render()
    const first = host.querySelector<HTMLElement>('.sw-close')!
    const last = host.querySelector<HTMLElement>('.last-real')!
    act(() => last.focus())
    act(() => {
      panel().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    })
    expect(document.activeElement).toBe(first)
    act(() => {
      panel().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
      )
    })
    expect(document.activeElement).toBe(last)
  })

  it('is axe-clean', async () => {
    await render()
    await expectAxeClean(host)
  })

  it('dismisses on the scrim itself, and never on a click inside the panel', async () => {
    const onClose = vi.fn()
    await render(onClose)
    act(() => {
      host.querySelector('.sw-inner')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onClose).not.toHaveBeenCalled()
    act(() => {
      host
        .querySelector('.sw-backdrop')!
        .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledOnce()
  })
})
