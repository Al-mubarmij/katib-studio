/** Two of the three ways the caret was lost as the page took the keyboard (`caretBack.ts`). The third is
 *  the browser's own, and is checked in one, as these are (`e2e/firstWords.spec.ts`). */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type CanvasChrome } from './chrome'
import { useProseCanvas, type CanvasSource, type ProseCanvasHandle } from './useProseCanvas'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const START: CanvasSource = {
  id: 'doc',
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'abc hook' },
    { id: 'b', title: 'Turn', body: 'the turn' },
  ],
}

const CHROME: CanvasChrome = {
  find: null,
  focus: false,
  sections: new Map(),
  handlers: { onAddAfter: () => {}, onRemove: () => {}, onPick: () => {} },
}

const marker = () => ''
const nothing = () => {}

let handle: ProseCanvasHandle | null = null

function Page({ focus }: { focus: boolean }) {
  const canvas = useProseCanvas({
    doc: START,
    marker,
    chrome: { ...CHROME, focus },
    autoFocus: false,
    onChange: nothing,
    onHistoryUndo: nothing,
    onHistoryRedo: nothing,
  })
  handle = canvas
  return <div ref={canvas.mountRef} />
}

let root: Root | null = null
let host: HTMLElement | null = null
let restoreGeometry: (() => void) | null = null

/** jsdom has no layout; hand the calls ProseMirror measures with flat empty rects. */
function stubGeometry(): () => void {
  const rect = { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) } as DOMRect
  const rects = Object.assign([] as DOMRect[], { item: () => null }) as unknown as DOMRectList
  const protos = [Element.prototype, Range.prototype] as unknown as Record<string, unknown>[]
  const saved = protos.map((proto) => [proto, proto.getClientRects, proto.getBoundingClientRect] as const)
  for (const proto of protos) {
    proto.getClientRects = () => rects
    proto.getBoundingClientRect = () => rect
  }
  return () => {
    for (const [proto, getClientRects, getBoundingClientRect] of saved) {
      proto.getClientRects = getClientRects
      proto.getBoundingClientRect = getBoundingClientRect
    }
  }
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  restoreGeometry = stubGeometry()
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  restoreGeometry?.()
  root = null
  host = null
  handle = null
})

const show = (focus: boolean) => act(() => root!.render(<Page focus={focus} />))
/** The browser's own caret, at `offset` of section a's words; it says so later, in its own time. */
const put = (offset: number) => getSelection()!.collapse(host!.querySelector('[data-section-id="a"] .pc-para')!.firstChild, offset)
const page = () => host!.querySelector<HTMLElement>('.ProseMirror')!

describe('the caret stays where it was put', () => {
  it('when the page is drawn again before the browser has said where it is', () => {
    show(false)
    act(() => page().focus())
    put(5)
    show(true)
    expect(handle!.readInsertPoint()).toEqual({ sectionId: 'a', position: 5 })
  })
  it('when the press that gave the page the keyboard is told late', async () => {
    // The browser's own word of it does not come in time.
    const late = (event: Event) => event.isTrusted && event.stopImmediatePropagation()
    document.addEventListener('selectionchange', late, true)
    show(false)
    act(() => {
      page().dispatchEvent(new Event('touchstart', { bubbles: true }))
      page().focus()
    })
    put(5)
    // Longer than ProseMirror waits before it puts its own caret back.
    await act(() => new Promise((done) => setTimeout(done, 60)))
    document.removeEventListener('selectionchange', late, true)
    expect(getSelection()!.anchorOffset).toBe(5)
    expect(handle!.readInsertPoint()).toEqual({ sectionId: 'a', position: 5 })
  })
})
