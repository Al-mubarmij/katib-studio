/**
 * THE STACK'S HISTORY (ADR 0247 point 1): on a phone every push is one browser history
 * entry, so Safari's Back, Android's back gesture and predictive back each go back one
 * screen, one sheet, one page of a window.
 *
 * The studio has one address and no router; nothing else in it uses the history API. So an
 * entry here holds no address of its own (`pushState` keeps the page's), only its depth,
 * `{ katibStack: n }`. What is open is the app's own state, as it always was; this module
 * keeps the browser's entries in step with it:
 *
 *  · A LAYER is anything the browser's Back should close: a pushed screen, a sheet, a menu,
 *    a window, a page inside a window. `open` adds one on top and returns its close.
 *  · The browser's Back fires `popstate` with a lower depth; every layer above it is popped,
 *    top first, and told through its `onBack`, which closes it in the app's state.
 *  · The app closing a layer itself (its Close, a tap on the scrim, a Back button) takes the
 *    entry back out with `history.go`, so the next Back is never dead.
 *
 * The browser's traversal is queued, not immediate: `go` answers with a `popstate` a task
 * later. A push made meanwhile would land on the wrong side of it, so while a traversal is
 * under way pushes wait, and the entries are brought level with the layers once it lands.
 * Changes are gathered for one microtask first, so a menu row that closes its menu and opens
 * a window in one act reuses the menu's entry and moves nothing.
 *
 * A layer's `onBack` must close it: a layer that stays open after its entry is popped keeps
 * no entry.
 *
 * Precedent: `reference/patterns/the-navigation-stack.md` (Differences row 6, "every push is
 * one browser history entry"), with Material's predictive back and Safari's Back as its
 * sources state them.
 */
import { useEffect, useRef } from 'react'

/** The part of `window.history` the stack uses. */
export interface HistoryLike {
  readonly state: unknown
  scrollRestoration?: ScrollRestoration
  pushState(data: unknown, unused: string): void
  go(delta: number): void
}

/** Where `popstate` arrives: the window. */
export interface PopTarget {
  addEventListener(type: 'popstate', listener: (event: Event) => void): void
  removeEventListener(type: 'popstate', listener: (event: Event) => void): void
}

interface Layer {
  onBack: () => void
}

const KEY = 'katibStack'

function depthOf(state: unknown): number {
  if (typeof state === 'object' && state !== null && KEY in state) {
    const value = (state as Record<string, unknown>)[KEY]
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0) return value
  }
  return 0
}

export class HistoryStack {
  private readonly layers: Layer[] = []
  /** The depth of the entry the browser is on, relative to where this stack started. */
  private depth = 0
  /** Where this stack started: the entry the page loaded on may already carry a depth. */
  private base: number
  /** Traversals this stack asked for and whose `popstate` has not landed yet. */
  private traversing = 0
  private syncQueued = false

  constructor(
    private readonly history: HistoryLike,
    private readonly target: PopTarget,
    // Wrapped, not passed bare: called as this field, the browser's own `queueMicrotask`
    // throws "Illegal invocation" (its `this` would be the stack, not the window).
    private readonly schedule: (task: () => void) => void = (task) => queueMicrotask(task),
  ) {
    this.base = depthOf(history.state)
    // An entry is a layer, not a place on the page, so going back to one never moves the page.
    // Left to the browser, Chrome puts the page back where it stood when the entry was left:
    // the Outline's jump to a section is undone as its sheet's entry goes.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    target.addEventListener('popstate', this.onPopState)
  }

  /** How many layers are open. */
  get size(): number {
    return this.layers.length
  }

  /** Open a layer on top. Returns its close, for when the app closes it itself. */
  open(onBack: () => void): () => void {
    const layer: Layer = { onBack }
    this.layers.push(layer)
    this.queueSync()
    return () => {
      const index = this.layers.indexOf(layer)
      if (index === -1) return
      this.layers.splice(index, 1)
      this.queueSync()
    }
  }

  dispose(): void {
    this.target.removeEventListener('popstate', this.onPopState)
  }

  private queueSync(): void {
    if (this.syncQueued) return
    this.syncQueued = true
    this.schedule(() => {
      this.syncQueued = false
      this.sync()
    })
  }

  /** Bring the browser's entries level with the open layers. */
  private sync(): void {
    if (this.traversing > 0) return
    const wanted = this.layers.length
    while (this.depth < wanted) {
      this.depth++
      this.history.pushState({ [KEY]: this.base + this.depth }, '')
    }
    if (this.depth > wanted) {
      this.traversing++
      this.history.go(wanted - this.depth)
    }
  }

  private readonly onPopState = (event: Event): void => {
    const absolute = depthOf((event as PopStateEvent).state)
    // An entry from before this stack began (a page reloaded partway down a stack): start
    // counting from it.
    if (absolute < this.base) this.base = absolute
    this.depth = absolute - this.base

    if (this.traversing > 0) {
      // This stack's own traversal landed. Whatever waited on it goes now.
      this.traversing--
      this.sync()
      return
    }
    // The browser's Back (or a jump down its history list): every layer above is popped.
    if (this.depth < this.layers.length) {
      const popped = this.layers.splice(this.depth)
      for (const layer of popped.reverse()) layer.onBack()
    }
    // The browser's Forward onto an entry no layer holds any more: step back off it.
    this.queueSync()
  }
}

let pageStack: HistoryStack | null = null

/**
 * A PROJECT OPENED AT A PLACE OPENS TWO DEEP (the phone design's §1.4). Opening a project shows
 * the project's own screen, the document last open marked; a search result names a place in a
 * document, so it opens on that document's screen with the project's screen under it ("The
 * item opens at the match, pushed on the stack; Back returns to the results",
 * `reference/patterns/search-on-a-phone.md`, step 3). The Library says so as it opens the
 * result; the project's screen reads it once, as it first shows that document.
 */
let landing: string | null = null

/** The document about to open lands on its own screen, over its project's. */
export function landOnDocument(documentId: string): void {
  landing = documentId
}

/** Whether this document, just opened, lands on its own screen; read once. */
export function takeLanding(documentId: string): boolean {
  const lands = landing === documentId
  landing = null
  return lands
}

/** The page's one stack, on the window's own history. */
export function pageHistoryStack(): HistoryStack | null {
  if (typeof window === 'undefined') return null
  pageStack ??= new HistoryStack(window.history, window)
  return pageStack
}

/**
 * Hold one history entry while `active`: the browser's Back calls `onBack` (which closes
 * the layer), and the layer's own close gives the entry back. `stack` is for a test; the
 * app uses the page's.
 */
export function useHistoryLayer(active: boolean, onBack: () => void, stack?: HistoryStack): void {
  const onBackRef = useRef(onBack)
  useEffect(() => {
    onBackRef.current = onBack
  })
  useEffect(() => {
    if (!active) return
    const target = stack ?? pageHistoryStack()
    if (!target) return
    return target.open(() => onBackRef.current())
  }, [active, stack])
}

/**
 * One history entry, as a part to render: a phone's menu drop holds one while it is open
 * (`ContextMenu.tsx`), fetched with this module where a phone first draws one.
 */
export function HistoryLayer({ onBack }: { onBack: () => void }): null {
  useHistoryLayer(true, onBack)
  return null
}
