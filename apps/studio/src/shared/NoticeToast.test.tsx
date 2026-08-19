import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NoticeToast, type ToastNotice } from './NoticeToast'

/**
 * The studio's one toast (C-027): one JSX tree, one auto-dismiss timer, shared by
 * EditorPage and LibraryPage. This is that one component's own contract — the pages
 * only wire `notice`/`dismissNotice` from the provider into it.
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

describe('NoticeToast', () => {
  it('renders nothing when there is no notice and no extra rows', () => {
    act(() => root!.render(<NoticeToast notice={null} onDismiss={() => undefined} />))
    expect(host.querySelector('.toast-stack')).toBeNull()
  })

  it('shows the notice text, an action button when the notice carries one, and a working ✕', () => {
    const dismiss = vi.fn()
    const run = vi.fn()
    const notice: ToastNotice = { kind: 'info', text: 'Imported 3 documents', action: { label: 'Undo', run } }
    act(() => root!.render(<NoticeToast notice={notice} onDismiss={dismiss} />))
    expect(host.textContent).toContain('Imported 3 documents')
    act(() => host.querySelector<HTMLButtonElement>('.toast__undo')!.click())
    expect(run).toHaveBeenCalledTimes(1)
    act(() => host.querySelector<HTMLButtonElement>('.toast__dismiss')!.click())
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it('auto-dismisses a plain info notice on its own after the window elapses', () => {
    vi.useFakeTimers()
    const dismiss = vi.fn()
    const notice: ToastNotice = { kind: 'info', text: 'Saved' }
    act(() => root!.render(<NoticeToast notice={notice} onDismiss={dismiss} />))
    expect(dismiss).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(dismiss).toHaveBeenCalledTimes(1)
  })

  it('never auto-dismisses an error notice', () => {
    vi.useFakeTimers()
    const dismiss = vi.fn()
    const notice: ToastNotice = { kind: 'error', text: 'Sorry, that could not be saved.' }
    act(() => root!.render(<NoticeToast notice={notice} onDismiss={dismiss} />))
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('never auto-dismisses a notice explicitly marked sticky', () => {
    vi.useFakeTimers()
    const dismiss = vi.fn()
    const notice: ToastNotice = { kind: 'info', text: 'Moved "Untitled" to Trash', sticky: true }
    act(() => root!.render(<NoticeToast notice={notice} onDismiss={dismiss} />))
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(dismiss).not.toHaveBeenCalled()
  })

  it('still renders the stack for extra rows even with no notice of its own', () => {
    act(() =>
      root!.render(
        <NoticeToast notice={null} onDismiss={() => undefined}>
          <div className="toast">Section removed</div>
        </NoticeToast>,
      ),
    )
    expect(host.querySelector('.toast-stack')).not.toBeNull()
    expect(host.textContent).toContain('Section removed')
  })
})
