import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HistoryStack, landOnDocument, takeLanding, useHistoryLayer, type HistoryLike } from './historyStack'

/**
 * The stack's history (ADR 0247 point 1; `the-navigation-stack.md` Differences row 6): every
 * push is one browser history entry, and the browser's own Back pops one screen.
 *
 * A fake history stands in for the browser's: a list of entries and an index, whose `go`
 * answers with a `popstate` later, as a browser's does (the traversal is queued, never
 * synchronous). `flush` runs what is queued: the stack's own batching and the traversals.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class FakeHistory implements HistoryLike {
  entries: unknown[] = [null]
  index = 0
  scrollRestoration?: ScrollRestoration
  private queued: (() => void)[] = []
  readonly events = new EventTarget()

  get state(): unknown {
    return this.entries[this.index]
  }
  get length(): number {
    return this.entries.length
  }
  pushState(data: unknown): void {
    this.entries = this.entries.slice(0, this.index + 1)
    this.entries.push(data)
    this.index++
  }
  go(delta: number): void {
    this.queued.push(() => this.traverse(delta))
  }
  /** The person presses the browser's Back (or Forward, with a positive delta). */
  press(delta: number): void {
    this.traverse(delta)
  }
  private traverse(delta: number): void {
    const next = Math.max(0, Math.min(this.entries.length - 1, this.index + delta))
    if (next === this.index) return
    this.index = next
    this.events.dispatchEvent(Object.assign(new Event('popstate'), { state: this.state }))
  }
  /** Run the queued traversals, one by one, as the browser's task queue would. */
  runQueued(): void {
    while (this.queued.length > 0) this.queued.shift()?.()
  }
}

function setup() {
  const history = new FakeHistory()
  const microtasks: (() => void)[] = []
  const stack = new HistoryStack(history, history.events, (task) => microtasks.push(task))
  const runMicrotasks = () => {
    while (microtasks.length > 0) microtasks.shift()?.()
  }
  const flush = () => {
    for (let round = 0; round < 10; round++) {
      runMicrotasks()
      history.runQueued()
    }
  }
  return { history, stack, flush, runMicrotasks }
}

describe('the history stack (ADR 0247 point 1)', () => {
  it('writes one history entry per push, keeping the address', () => {
    const { history, stack, flush } = setup()
    stack.open(() => {})
    flush()
    expect(history.length).toBe(2)
    stack.open(() => {})
    flush()
    expect(history.length).toBe(3)
    expect(history.index).toBe(2)
  })

  it('pops the top layer, and only it, on the browser\'s Back', () => {
    const { history, stack, flush } = setup()
    const project = vi.fn()
    const document = vi.fn()
    stack.open(project)
    stack.open(document)
    flush()
    history.press(-1)
    flush()
    expect(document).toHaveBeenCalledOnce()
    expect(project).not.toHaveBeenCalled()
    expect(stack.size).toBe(1)
    history.press(-1)
    flush()
    expect(project).toHaveBeenCalledOnce()
    expect(stack.size).toBe(0)
  })

  it('takes its entry back out when the app closes a layer itself, so the next Back is not dead', () => {
    const { history, stack, flush } = setup()
    const screen = vi.fn()
    stack.open(screen)
    const closeSheet = stack.open(() => {})
    flush()
    expect(history.index).toBe(2)
    closeSheet()
    flush()
    expect(history.index).toBe(1)
    // The app's own close is no Back: the screen under it stays.
    expect(screen).not.toHaveBeenCalled()
    history.press(-1)
    flush()
    expect(screen).toHaveBeenCalledOnce()
  })

  it('reuses the entry when one layer closes and another opens in the same moment', () => {
    const { history, stack, flush } = setup()
    const closeMenu = stack.open(() => {})
    flush()
    // A row of a menu opens a window: the menu closes and the window opens in one act.
    closeMenu()
    const window = vi.fn()
    stack.open(window)
    flush()
    expect(history.length).toBe(2)
    expect(history.index).toBe(1)
    history.press(-1)
    flush()
    expect(window).toHaveBeenCalledOnce()
    expect(stack.size).toBe(0)
  })

  it('holds a push until its own Back has landed, so the two never cross', () => {
    const { history, stack, flush, runMicrotasks } = setup()
    const closeMenu = stack.open(() => {})
    flush()
    closeMenu()
    // The Back is under way (the traversal is queued, not yet landed) when the next opens.
    runMicrotasks()
    const window = vi.fn()
    stack.open(window)
    flush()
    expect(history.index).toBe(1)
    expect(history.length).toBe(2)
    history.press(-1)
    flush()
    expect(window).toHaveBeenCalledOnce()
  })

  it('closes two layers with one traversal when the app closes both', () => {
    const { history, stack, flush } = setup()
    const closeWindow = stack.open(() => {})
    const closePage = stack.open(() => {})
    flush()
    const go = vi.spyOn(history, 'go')
    closePage()
    closeWindow()
    flush()
    expect(go).toHaveBeenCalledOnce()
    expect(go).toHaveBeenCalledWith(-2)
    expect(history.index).toBe(0)
  })

  it('steps back off a dead entry the browser\'s Forward lands on', () => {
    const { history, stack, flush } = setup()
    const close = stack.open(() => {})
    flush()
    close()
    flush()
    expect(history.index).toBe(0)
    history.press(1)
    flush()
    expect(history.index).toBe(0)
  })

  it('pops every layer above where a long press on Back lands', () => {
    const { history, stack, flush } = setup()
    const calls: string[] = []
    stack.open(() => calls.push('project'))
    stack.open(() => calls.push('document'))
    stack.open(() => calls.push('sheet'))
    flush()
    history.press(-3)
    flush()
    expect(calls).toEqual(['sheet', 'document', 'project'])
  })

  it('calls the browser\'s own queueMicrotask plainly, as a browser requires', async () => {
    // A browser's `queueMicrotask` throws "Illegal invocation" when called with any `this`
    // but the window; jsdom's does not, so this stand-in does what the browser does.
    const queued = vi.fn(function (this: unknown, task: () => void) {
      if (this !== undefined && this !== globalThis) throw new TypeError('Illegal invocation')
      task()
    })
    vi.stubGlobal('queueMicrotask', queued)
    try {
      const history = new FakeHistory()
      const stack = new HistoryStack(history, history.events)
      expect(() => stack.open(() => {})).not.toThrow()
      expect(queued).toHaveBeenCalled()
      expect(history.length).toBe(2)
    } finally {
      vi.unstubAllGlobals()
    }
    await Promise.resolve()
  })

  it('never lets the browser move the page as an entry goes: its scroll restoration is off', () => {
    const history = new FakeHistory()
    history.scrollRestoration = 'auto'
    new HistoryStack(history, history.events, () => {})
    expect(history.scrollRestoration).toBe('manual')
  })
})

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('useHistoryLayer', () => {
  function Sheet({ stack }: { stack: HistoryStack }) {
    const [open, setOpen] = useState(false)
    useHistoryLayer(open, () => setOpen(false), stack)
    return (
      <div>
        <button type="button" onClick={() => setOpen(true)}>
          Open
        </button>
        {open ? (
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        ) : null}
      </div>
    )
  }

  it('opens a layer while open, closes on the browser\'s Back, and gives the entry back on its own close', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const { history, stack, flush } = setup()
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(<Sheet stack={stack} />))
    const open = () => container?.querySelector<HTMLButtonElement>('button')
    act(() => open()?.click())
    act(() => flush())
    expect(history.index).toBe(1)
    act(() => history.press(-1))
    act(() => flush())
    expect(container.textContent).not.toContain('Close')
    expect(history.index).toBe(0)

    act(() => open()?.click())
    act(() => flush())
    expect(history.index).toBe(1)
    const close = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Close')
    act(() => close?.click())
    act(() => flush())
    expect(history.index).toBe(0)
    expect(stack.size).toBe(0)
  })
})

describe('a project opened at a place opens two deep (§1.4)', () => {
  it('lands the document a search result named, once, and no other', () => {
    expect(takeLanding('doc-1')).toBe(false)
    landOnDocument('doc-1')
    expect(takeLanding('doc-2')).toBe(false)
    // Read once: the next opening of either lands on the project's screen.
    expect(takeLanding('doc-1')).toBe(false)
    landOnDocument('doc-1')
    expect(takeLanding('doc-1')).toBe(true)
    expect(takeLanding('doc-1')).toBe(false)
  })
})
