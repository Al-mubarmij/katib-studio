/**
 * The guard between the page and the studio, with React in the loop (D-B12).
 *
 * The page writes each change out and the studio hands the document back. The page can
 * take a second change before React has shown it the first, so the first comes back
 * late, when the page is already past it. That late document is the page's own write,
 * and the page must stay as it is. Before this was held, the page took it for an outside
 * change: it went back one change and the caret went to the start of the paragraph,
 * which is how Arabic typed through an input method in Firefox ended up out of order.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type CanvasChrome } from './chrome'
import { type CanvasDoc } from './sync'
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
let written: CanvasDoc[] = []

function Page({ doc }: { doc: CanvasSource }) {
  const canvas = useProseCanvas({
    doc,
    marker,
    chrome: CHROME,
    autoFocus: false,
    onChange: (next) => written.push(next),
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
  written = []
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

const show = (doc: CanvasSource) => act(() => root!.render(<Page doc={doc} />))
const bodyOnPage = (): string => host!.querySelector('[data-section-id="a"] .pc-para')?.textContent ?? ''
/** The studio's document after it has taken one of the page's writes. */
const afterWrite = (out: CanvasDoc): CanvasSource => ({ ...START, title: out.title, sections: out.sections })

/** One change made on the page: the first letter of section a's body goes. */
function deleteFirstLetter(): void {
  act(() => {
    handle!.focusBodyRange('a', 0, 1)
    handle!.deleteSelection()
  })
}

describe('the document a page opens on', () => {
  it('is left alone when the studio hands the same words back in a new object', () => {
    const opened: CanvasSource = {
      id: 'doc',
      title: 'Essay',
      sections: [
        { id: 'a', title: 'Hook', role: 'hook', body: 'one line\n\nثم سطر عربي\n\n\n\nand a third' },
        { id: 'b', title: '', body: '' },
      ],
    }
    show(opened)
    const paragraph = host!.querySelector('[data-section-id="a"] .pc-para')
    // A patch would have put new elements on the page.
    show({ ...opened, sections: opened.sections.map((section) => ({ ...section })) })
    expect(host!.querySelector('[data-section-id="a"] .pc-para')).toBe(paragraph)
    expect(written).toHaveLength(0)
  })
})

describe('the page’s own writes coming back', () => {
  it('stays as it is when an earlier write comes back after a later one was made', () => {
    show(START)
    deleteFirstLetter()
    deleteFirstLetter()
    expect(written).toHaveLength(2)
    expect(bodyOnPage()).toBe('c hook')
    const caret = handle!.readInsertPoint()

    // React shows the page its first write only now, with the second already made.
    show(afterWrite(written[0]!))
    expect(bodyOnPage()).toBe('c hook')
    expect(handle!.readInsertPoint()).toEqual(caret)

    show(afterWrite(written[1]!))
    expect(bodyOnPage()).toBe('c hook')
    expect(handle!.readInsertPoint()).toEqual(caret)
    // Nothing went back out: the page patched nothing.
    expect(written).toHaveLength(2)
  })

  it('still takes an outside change made while its own writes are on their way', () => {
    show(START)
    deleteFirstLetter()
    deleteFirstLetter()
    const outside: CanvasSource = {
      ...START,
      sections: [{ id: 'a', title: 'Hook', body: 'a take swapped in' }, START.sections[1]!],
    }
    show(outside)
    expect(bodyOnPage()).toBe('a take swapped in')
  })

  it('takes an outside change that puts back a write the page has seen come back', () => {
    show(START)
    deleteFirstLetter()
    const first = afterWrite(written[0]!)
    show(first)
    deleteFirstLetter()
    show(afterWrite(written[1]!))
    expect(bodyOnPage()).toBe('c hook')
    // A restore to the earlier words, after both writes came back: an outside change.
    show({ ...first })
    expect(bodyOnPage()).toBe('bc hook')
  })
})
