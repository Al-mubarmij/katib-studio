import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Tooltip, resetTooltipWarmth } from './Tooltip'

/**
 * The studio's one tooltip (ADR 0142) — its own contract, in jsdom.
 *
 * What CAN be asserted here: the delay mechanics (with fake timers), the skip window
 * between neighbouring triggers, show-on-focus, hide on blur and on Escape, and the
 * `aria-describedby` wiring including the case where the tooltip merely repeats the
 * control's own name. What CANNOT: the measured POSITION — jsdom gives every element a
 * zero-sized rect, so `useFloating`'s flip-above arithmetic is real-browser work
 * and lives in `e2e/tooltip.spec.ts`, named here rather than faked with a stub rect.
 */

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  resetTooltipWarmth()
})

afterEach(() => {
  act(() => root?.unmount())
  host.remove()
  root = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.useRealTimers()
})

/** React synthesises pointerenter/leave from pointerover/pointerout at the root. */
function pointer(el: Element, type: 'pointerover' | 'pointerout' | 'pointerdown', pointerType = 'mouse', buttons = 0) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, relatedTarget: document.body, buttons })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  act(() => {
    el.dispatchEvent(event)
  })
}

/** The bubble, wherever in `document.body` the portal put it. */
const bubble = () => document.querySelector('.w-tooltip')

const trigger = () => host.querySelector('button')!

function renderTooltip(label: string | undefined, extra: Record<string, unknown> = {}) {
  act(() =>
    root!.render(
      <Tooltip label={label}>
        <button type="button" {...extra}>
          Go
        </button>
      </Tooltip>,
    ),
  )
}

describe('Tooltip', () => {
  it('waits out the open delay before a hovered tooltip appears', () => {
    vi.useFakeTimers()
    renderTooltip('Link source passage')
    pointer(trigger(), 'pointerover')
    expect(bubble()).toBeNull()
    act(() => {
      vi.advanceTimersByTime(399)
    })
    expect(bubble()).toBeNull()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(bubble()?.textContent).toBe('Link source passage')
    expect(bubble()?.getAttribute('role')).toBe('tooltip')
  })

  it('a pointer merely crossing the control never summons one', () => {
    vi.useFakeTimers()
    renderTooltip('Match case')
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(120)
    })
    pointer(trigger(), 'pointerout')
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(bubble()).toBeNull()
  })

  it('holds the tooltip for a moment after the pointer leaves, then drops it', () => {
    vi.useFakeTimers()
    renderTooltip('Next match')
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(bubble()).not.toBeNull()
    pointer(trigger(), 'pointerout')
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(bubble()).not.toBeNull()
    act(() => {
      vi.advanceTimersByTime(60)
    })
    expect(bubble()).toBeNull()
  })

  it('shows at once on the neighbouring control while the app is still warm', () => {
    vi.useFakeTimers()
    // Two triggers, the way a toolbar has them.
    act(() =>
      root!.render(
        <>
          <Tooltip label="Previous match">
            <button type="button" id="a">
              ↑
            </button>
          </Tooltip>
          <Tooltip label="Next match">
            <button type="button" id="b">
              ↓
            </button>
          </Tooltip>
        </>,
      ),
    )
    const a = host.querySelector('#a')!
    const b = host.querySelector('#b')!

    pointer(a, 'pointerover')
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(bubble()?.textContent).toBe('Previous match')

    pointer(a, 'pointerout')
    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(bubble()).toBeNull()

    // The next one along shows with no delay at all.
    pointer(b, 'pointerover')
    expect(bubble()?.textContent).toBe('Next match')
  })

  it('goes cold again once the skip window has passed', () => {
    vi.useFakeTimers()
    renderTooltip('Restart')
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(400)
    })
    pointer(trigger(), 'pointerout')
    act(() => {
      vi.advanceTimersByTime(150 + 300)
    })
    pointer(trigger(), 'pointerover')
    expect(bubble()).toBeNull()
  })

  it('shows on keyboard focus with no delay, and hides on blur', () => {
    renderTooltip('Properties')
    act(() => trigger().focus())
    expect(bubble()?.textContent).toBe('Properties')
    act(() => trigger().blur())
    expect(bubble()).toBeNull()
  })

  it('shows for the keyboard on a check box inside the label it is on, where the box has the ring', () => {
    // The browser's own answer: only the focused element is `:focus-visible`, never its label.
    const matches = vi
      .spyOn(Element.prototype, 'matches')
      .mockImplementation(function (this: Element, selector: string) {
        return selector === ':focus-visible' && this === document.activeElement
      })
    act(() =>
      root!.render(
        <Tooltip label="YouTube tests up to 3 titles.">
          <label>
            <input type="checkbox" /> A/B test
          </label>
        </Tooltip>,
      ),
    )
    act(() => host.querySelector('input')!.focus())
    expect(bubble()?.textContent).toBe('YouTube tests up to 3 titles.')
    matches.mockRestore()
  })

  it('Escape hides it, and it stays down until the pointer leaves', () => {
    vi.useFakeTimers()
    renderTooltip('Show or hide the shelf')
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(bubble()).not.toBeNull()
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(bubble()).toBeNull()

    // Still hovering: it does not come straight back.
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(bubble()).toBeNull()

    // Leaving and returning does bring it back.
    pointer(trigger(), 'pointerout')
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(bubble()).not.toBeNull()
  })

  it('nothing shows for a touch pointer', () => {
    vi.useFakeTimers()
    renderTooltip('Add material')
    pointer(trigger(), 'pointerover', 'touch')
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(bubble()).toBeNull()
  })

  it('a pen held over the control is a hover: the name shows, and goes when the pen leaves (ADR 0252)', () => {
    vi.useFakeTimers()
    renderTooltip('Add material')
    pointer(trigger(), 'pointerover', 'pen')
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(bubble()?.textContent).toBe('Add material')
    pointer(trigger(), 'pointerout', 'pen')
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(bubble()).toBeNull()
  })

  it('a pen touching the control is a touch: nothing shows (ADR 0252)', () => {
    vi.useFakeTimers()
    renderTooltip('Add material')
    // WebKit gives a pen on the glass a button down from its first event.
    pointer(trigger(), 'pointerover', 'pen', 1)
    pointer(trigger(), 'pointerdown', 'pen', 1)
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(bubble()).toBeNull()
  })

  it('describes the trigger while it is showing, and points at nothing when it is not', () => {
    renderTooltip('Link the passage you selected')
    expect(trigger().getAttribute('aria-describedby')).toBeNull()
    act(() => trigger().focus())
    const describedBy = trigger().getAttribute('aria-describedby')
    expect(describedBy).not.toBeNull()
    expect(document.getElementById(describedBy!)).toBe(bubble())
    act(() => trigger().blur())
    expect(trigger().getAttribute('aria-describedby')).toBeNull()
  })

  it('does not describe a control with the very name the tooltip repeats', () => {
    renderTooltip('Properties', { 'aria-label': 'Properties' })
    act(() => trigger().focus())
    expect(bubble()?.textContent).toBe('Properties')
    // The name is already said once; describing it with the same string says it twice.
    expect(trigger().getAttribute('aria-describedby')).toBeNull()
  })

  it('keeps a description the trigger already had, and adds its own beside it', () => {
    renderTooltip('Why this is greyed', { 'aria-describedby': 'existing-note' })
    act(() => trigger().focus())
    const ids = trigger().getAttribute('aria-describedby')!.split(' ')
    expect(ids[0]).toBe('existing-note')
    expect(document.getElementById(ids[1]!)).toBe(bubble())
  })

  it('an empty label leaves the trigger completely untouched', () => {
    vi.useFakeTimers()
    renderTooltip(undefined)
    pointer(trigger(), 'pointerover')
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(bubble()).toBeNull()
    expect(trigger().getAttribute('aria-describedby')).toBeNull()
  })

  it('still runs the trigger’s own handlers', () => {
    const onFocus = vi.fn()
    const onPointerDown = vi.fn()
    renderTooltip('Close', { onFocus, onPointerDown })
    act(() => trigger().focus())
    expect(onFocus).toHaveBeenCalledTimes(1)
    pointer(trigger(), 'pointerdown')
    expect(onPointerDown).toHaveBeenCalledTimes(1)
  })

  it('pressing the control puts the hint away', () => {
    renderTooltip('More actions')
    act(() => trigger().focus())
    expect(bubble()).not.toBeNull()
    pointer(trigger(), 'pointerdown')
    expect(bubble()).toBeNull()
  })

  /**
   * WCAG 2.2 SC 1.4.13, "Content on Hover or Focus" (2026-09-25 fix). Sources fetched
   * for the fix: the Understanding page
   * (https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), which
   * states the three conditions below verbatim, and the WAI-ARIA APG Tooltip pattern
   * (https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/), which states the Hoverable
   * behaviour operationally ("remains open as long as the cursor is over the trigger or
   * the tooltip").
   */
  describe('WCAG 2.2 SC 1.4.13 — content on hover or focus', () => {
    it('Hoverable: the pointer can move from the trigger onto the bubble without it disappearing', () => {
      vi.useFakeTimers()
      renderTooltip('Right-align')
      pointer(trigger(), 'pointerover')
      act(() => {
        vi.advanceTimersByTime(400)
      })
      expect(bubble()).not.toBeNull()
      // Leaves the trigger — CLOSE_DELAY starts counting down.
      pointer(trigger(), 'pointerout')
      act(() => {
        vi.advanceTimersByTime(100)
      })
      // The pointer arrives on the bubble itself before that timer would have fired —
      // before the fix this was unreachable at all (`pointer-events: none`).
      pointer(bubble()!, 'pointerover')
      // Long past CLOSE_DELAY: it is still up, because the pointer never actually left
      // both elements.
      act(() => {
        vi.advanceTimersByTime(2000)
      })
      expect(bubble()).not.toBeNull()
    })

    it('Persistent: it closes once the pointer has left both the trigger and the bubble', () => {
      vi.useFakeTimers()
      renderTooltip('Right-align')
      pointer(trigger(), 'pointerover')
      act(() => {
        vi.advanceTimersByTime(400)
      })
      pointer(trigger(), 'pointerout')
      pointer(bubble()!, 'pointerover')
      // Resting on the bubble holds it open indefinitely...
      act(() => {
        vi.advanceTimersByTime(5000)
      })
      expect(bubble()).not.toBeNull()
      // ...and only leaving the bubble too starts the same close delay the trigger uses.
      pointer(bubble()!, 'pointerout')
      act(() => {
        vi.advanceTimersByTime(149)
      })
      expect(bubble()).not.toBeNull()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(bubble()).toBeNull()
    })

    it('Dismissible: Escape closes it without moving the pointer or the keyboard focus', () => {
      renderTooltip('Right-align')
      act(() => trigger().focus())
      expect(bubble()).not.toBeNull()
      expect(document.activeElement).toBe(trigger())
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      })
      expect(bubble()).toBeNull()
      // Nothing about WHERE the keyboard or the pointer are had to change to dismiss it.
      expect(document.activeElement).toBe(trigger())
    })
  })
})
