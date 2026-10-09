import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NOTICE_WINDOW_MS, NoticeBanner, NoticeToast, type ToastNotice } from './NoticeToast'

/**
 * The studio's one passing message (ADR 0237 C-4), against its record,
 * `docs/studio/reference/patterns/notices-that-pass.md`: one toast at a time, one clock of
 * ten seconds that stops on the pointer, on focus and while the window lacks focus, an
 * action that closes the toast, Esc, F8, and a live region there from the first render.
 */

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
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
  vi.useRealTimers()
})

/** The provider's slot in miniature: one notice, replaced by the next, cleared by Dismiss. */
let show: (notice: ToastNotice | null) => void = () => undefined
function Slot({ first, onDismissed }: { first: ToastNotice | null; onDismissed?: () => void }) {
  const [notice, setNotice] = useState<ToastNotice | null>(first)
  show = setNotice
  return (
    <>
      <button type="button" className="probe-page-control">Page</button>
      <NoticeToast
        notice={notice}
        onDismiss={() => {
          onDismissed?.()
          setNotice(null)
        }}
      />
    </>
  )
}

const toast = () => host.querySelector<HTMLElement>('.toast')
const action = () => host.querySelector<HTMLButtonElement>('.toast__action')
const dismiss = () => host.querySelector<HTMLButtonElement>('.toast__dismiss')

/** React synthesises pointerenter/leave from pointerover/pointerout at the root. */
function pointer(el: Element, type: 'pointerover' | 'pointerout') {
  act(() => {
    el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, relatedTarget: document.body }))
  })
}

function key(name: string) {
  act(() => {
    (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
  })
}

const passing: ToastNotice = { kind: 'info', text: 'Link copied.' }

describe('the live region (record row 7)', () => {
  it('is in the page from the first render, empty and polite, with no name of its own', () => {
    act(() => root!.render(<NoticeToast notice={null} onDismiss={() => undefined} />))
    const region = host.querySelector('.toast-region')
    expect(region?.getAttribute('role')).toBe('status')
    expect(region?.getAttribute('aria-live')).toBe('polite')
    expect(region?.hasAttribute('aria-label')).toBe(false)
    expect(region?.textContent).toBe('')
  })
})

describe('one toast at a time (record rows 1 to 6, step 2)', () => {
  it('shows the words, one action, and Dismiss drawn as an icon', () => {
    const run = vi.fn()
    act(() => root!.render(<Slot first={{ kind: 'info', text: 'Moved "Draft" to Trash', action: { label: 'Undo', run } }} />))
    expect(host.querySelector('.toast__text')?.textContent).toBe('Moved "Draft" to Trash')
    expect(action()?.textContent).toBe('Undo')
    expect(dismiss()?.getAttribute('aria-label')).toBe('Dismiss')
    expect(dismiss()?.textContent).toBe('')
    expect(dismiss()?.querySelector('svg')).not.toBeNull()
  })

  it('closes when the action is pressed, and runs it', () => {
    const order: string[] = []
    act(() =>
      root!.render(
        <Slot
          first={{ kind: 'info', text: 'Moved "Draft" to Trash', action: { label: 'Undo', run: () => order.push('run') } }}
          onDismissed={() => order.push('closed')}
        />,
      ),
    )
    act(() => action()!.click())
    expect(toast()).toBeNull()
    expect(order).toEqual(['closed', 'run'])
  })

  it('closes on Dismiss', () => {
    act(() => root!.render(<Slot first={passing} />))
    act(() => dismiss()!.click())
    expect(toast()).toBeNull()
  })

  it('is replaced by the next one, never stacked beside it', () => {
    act(() => root!.render(<Slot first={passing} />))
    act(() => show({ kind: 'info', text: 'Restored from Trash.' }))
    expect(host.querySelectorAll('.toast')).toHaveLength(1)
    expect(host.querySelector('.toast__text')?.textContent).toBe('Restored from Trash.')
  })
})

describe('the one clock (record step 3)', () => {
  it('goes by itself after ten seconds', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={passing} />))
    act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS - 1) })
    expect(toast()).not.toBeNull()
    act(() => { vi.advanceTimersByTime(1) })
    expect(toast()).toBeNull()
  })

  it('holds a toast with an action on the same clock, when that act has another way', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={{ kind: 'info', text: 'Moved "Draft" to Trash', action: { label: 'Undo', run: () => undefined } }} />))
    act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS) })
    expect(toast()).toBeNull()
  })

  it('stops while the pointer is over it, and runs again from the full time once it leaves', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={passing} />))
    act(() => { vi.advanceTimersByTime(6_000) })
    pointer(toast()!, 'pointerover')
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(toast()).not.toBeNull()
    pointer(toast()!, 'pointerout')
    act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS - 1) })
    expect(toast()).not.toBeNull()
    act(() => { vi.advanceTimersByTime(1) })
    expect(toast()).toBeNull()
  })

  it('is not held on a phone by a pointer left where the last tap was (ADR 0247 P2G)', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query !== '(hover: hover)', media: query }))
    try {
      act(() => root!.render(<Slot first={passing} />))
      pointer(toast()!, 'pointerover')
      act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS) })
      expect(toast()).toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('is held on an iPad by a Pencil held over it, and not by a pen that touched it (ADR 0252)', () => {
    vi.useFakeTimers()
    // An iPad with no mouse: its first pointer is a finger, so `(hover: hover)` is no.
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query !== '(hover: hover)', media: query }))
    const pen = (type: 'pointerover' | 'pointerout', buttons: number) => {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true, relatedTarget: document.body, buttons })
      Object.defineProperty(event, 'pointerType', { value: 'pen' })
      act(() => {
        toast()!.dispatchEvent(event)
      })
    }
    try {
      act(() => root!.render(<Slot first={passing} />))
      pen('pointerover', 0)
      act(() => { vi.advanceTimersByTime(60_000) })
      expect(toast()).not.toBeNull()
      pen('pointerout', 0)
      // A pen put down on it has a button down: a touch, which holds nothing.
      pen('pointerover', 1)
      act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS) })
      expect(toast()).toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('stops while focus is in it, and runs again once focus leaves', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={passing} />))
    act(() => dismiss()!.focus())
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(toast()).not.toBeNull()
    act(() => host.querySelector<HTMLButtonElement>('.probe-page-control')!.focus())
    act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS) })
    expect(toast()).toBeNull()
  })

  it('stops while the window does not have focus, and runs again when it comes back', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={passing} />))
    act(() => { window.dispatchEvent(new Event('blur')) })
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(toast()).not.toBeNull()
    act(() => { window.dispatchEvent(new Event('focus')) })
    act(() => { vi.advanceTimersByTime(NOTICE_WINDOW_MS) })
    expect(toast()).toBeNull()
  })

  it('counts from the window losing focus before the toast arrived, since the region was already there', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={null} />))
    act(() => { window.dispatchEvent(new Event('blur')) })
    act(() => show(passing))
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(toast()).not.toBeNull()
    act(() => { window.dispatchEvent(new Event('focus')) })
  })

  it('keeps a failure, and a toast whose action has no other way, until they are dismissed', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={{ kind: 'error', text: 'Sorry, that document could not be opened.' }} />))
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(toast()).not.toBeNull()
    act(() => show({ kind: 'info', text: 'Line forgotten.', sticky: true, action: { label: 'Undo', run: () => undefined } }))
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(toast()).not.toBeNull()
  })

  it('keeps a progress line until its job ends and its owner takes it down', () => {
    vi.useFakeTimers()
    act(() => root!.render(<Slot first={{ kind: 'info', text: 'Preparing the Word file…', progress: true }} />))
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(host.querySelector('.toast__text')?.textContent).toBe('Preparing the Word file…')
    act(() => show(null))
    expect(toast()).toBeNull()
  })
})

describe('the keyboard (record rows 6 and 7, step 5)', () => {
  it('closes on Esc while focus is in it, and gives focus back', () => {
    act(() => root!.render(<Slot first={{ kind: 'info', text: 'Moved "Draft" to Trash', action: { label: 'Undo', run: () => undefined } }} />))
    const page = host.querySelector<HTMLButtonElement>('.probe-page-control')!
    act(() => page.focus())
    key('F8')
    expect(document.activeElement).toBe(action())
    key('Escape')
    expect(toast()).toBeNull()
    expect(document.activeElement).toBe(page)
  })

  it('leaves Esc to the page while focus is elsewhere', () => {
    act(() => root!.render(<Slot first={passing} />))
    act(() => host.querySelector<HTMLButtonElement>('.probe-page-control')!.focus())
    key('Escape')
    expect(toast()).not.toBeNull()
  })

  it('moves focus with F8 only to a toast that has an action, and never on its own', () => {
    act(() => root!.render(<Slot first={passing} />))
    const page = host.querySelector<HTMLButtonElement>('.probe-page-control')!
    act(() => page.focus())
    key('F8')
    expect(document.activeElement).toBe(page)
    act(() => show({ kind: 'info', text: 'Moved "Draft" to Trash', action: { label: 'Undo', run: () => undefined } }))
    expect(document.activeElement).toBe(page)
  })

  it('gives focus back when the action it moved to is pressed', () => {
    act(() => root!.render(<Slot first={{ kind: 'info', text: 'Moved "Draft" to Trash', action: { label: 'Undo', run: () => undefined } }} />))
    const page = host.querySelector<HTMLButtonElement>('.probe-page-control')!
    act(() => page.focus())
    key('F8')
    act(() => action()!.click())
    expect(toast()).toBeNull()
    expect(document.activeElement).toBe(page)
  })
})

describe('the banner (record step 6)', () => {
  const failed: ToastNotice = {
    kind: 'error',
    text: 'Sorry, your changes could not be saved.',
    action: { label: 'Try again', run: () => undefined },
  }
  const banner = () => host.querySelector<HTMLElement>('.notice-banner')

  it('says a failure that puts the work at risk as an alert, with its next step and no Dismiss', () => {
    act(() => root!.render(<NoticeBanner banner={failed} />))
    expect(banner()?.getAttribute('role')).toBe('alert')
    expect(banner()?.querySelector('.notice-banner__text')?.textContent).toBe('Sorry, your changes could not be saved.')
    expect([...banner()!.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Try again'])
  })

  it('stays when its action is pressed and on no clock; its owner takes it down', () => {
    vi.useFakeTimers()
    const run = vi.fn()
    act(() => root!.render(<NoticeBanner banner={{ ...failed, action: { label: 'Try again', run } }} />))
    act(() => banner()!.querySelector('button')!.click())
    expect(run).toHaveBeenCalledOnce()
    act(() => {
      vi.advanceTimersByTime(NOTICE_WINDOW_MS * 3)
    })
    expect(banner()).not.toBeNull()
    act(() => root!.render(<NoticeBanner banner={null} />))
    expect(banner()).toBeNull()
  })

  it('is out of reach behind an open dialog, like the rest of the shell', () => {
    act(() => root!.render(<NoticeBanner banner={failed} inert />))
    expect(banner()?.hasAttribute('inert')).toBe(true)
  })

  it('is never replaced by a toast: each has its own place', () => {
    act(() =>
      root!.render(
        <>
          <NoticeBanner banner={failed} />
          <Slot first={null} />
        </>,
      ),
    )
    act(() => show({ kind: 'info', text: 'Line saved.' }))
    expect(toast()?.querySelector('.toast__text')?.textContent).toBe('Line saved.')
    expect(banner()?.querySelector('.notice-banner__text')?.textContent).toBe('Sorry, your changes could not be saved.')
    act(() => dismiss()!.click())
    expect(toast()).toBeNull()
    expect(banner()).not.toBeNull()
  })
})

describe("the region's foot", () => {
  it("holds a page's own row under the toast, inside the one region", () => {
    let foot: HTMLDivElement | null = null
    act(() => root!.render(<NoticeToast notice={{ kind: 'info', text: 'Line saved.' }} onDismiss={() => undefined} footRef={(element) => { foot = element }} />))
    const region = host.querySelector('.toast-region')!
    expect(foot).not.toBeNull()
    expect(foot!.parentElement).toBe(region)
    expect(region.lastElementChild).toBe(foot)
  })
})
