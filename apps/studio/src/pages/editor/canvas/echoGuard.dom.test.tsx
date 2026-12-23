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
import type { StudioDocument } from '@katib/core'
import { undoPosition, readCanvasHistory, type CanvasHistory } from '@/features/session/undoRoute'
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
let history: CanvasHistory | null = null

function Page({ doc }: { doc: CanvasSource | null }) {
  const canvas = useProseCanvas({
    doc,
    marker,
    chrome: CHROME,
    autoFocus: false,
    onChange: (next) => written.push(next),
    onHistory: (next) => {
      history = next
    },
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

/**
 * The page's own history as the studio reads it (ADR 0014 stage 3, `undoRoute.ts`): one line of
 * places, whatever the editor lets go of and whenever the page itself comes and goes.
 */
describe('a place in the page’s history', () => {
  const at = () => undoPosition(readCanvasHistory(history)!)
  const page = (body: string): CanvasSource => ({ ...START, sections: [{ ...START.sections[0]!, body }, START.sections[1]!] })
  /** One of the studio's acts: a step of its own on the page, then React with the same document. */
  function acts(body: string): void {
    act(() => {
      history!.startBranch()
      expect(history!.land(page(body) as StudioDocument, true)).toBe(true)
    })
    show(page(body))
  }
  const undone = (position: number) => act(() => void history!.goTo(position))

  it('stays the same number past the editor’s cap, so each act is found where it was made', () => {
    show(START)
    const bodies = Array.from({ length: 130 }, (_, step) => `the hook, ${step}`)
    bodies.forEach((body, step) => {
      acts(body)
      expect(at()).toBe(step + 1)
    })
    expect(history!.undoDepth()).toBeLessThanOrEqual(120)
    expect(history!.undoDepth() + history!.forgotten()).toBe(130)
    for (const position of [129, 90, 60]) {
      undone(position)
      expect(bodyOnPage()).toBe(bodies[position - 1])
      expect(at()).toBe(position)
    }
    act(() => void history!.goTo(130))
    expect(bodyOnPage()).toBe(bodies.at(-1))
    // Before what was let go of there is nothing to go back to, and the page stays where it is.
    undone(5)
    expect(at()).toBe(history!.forgotten())
    expect(bodyOnPage()).toBe(bodies[history!.forgotten() - 1])
  })

  it('comes through the cut of the only section, which takes the page away, and its Undo', () => {
    const only = { ...START, sections: [START.sections[0]!] }
    show(only)
    const changed = { ...only, sections: [{ ...only.sections[0]!, body: 'changed' }] }
    act(() => {
      history!.startBranch()
      history!.land(changed as StudioDocument, true)
    })
    show(changed)
    act(() => root!.render(<Page doc={null} />))
    expect(history).toBeNull()
    show(changed)
    expect(at()).toBe(1)
    undone(0)
    expect(bodyOnPage()).toBe(START.sections[0]!.body)
  })

  it('goes on from where it was when the page is built anew without its history', () => {
    show(START)
    acts('changed')
    act(() => root!.render(<Page doc={null} />))
    show(page('changed somewhere else'))
    expect(at()).toBe(1)
    expect(history!.undoDepth()).toBe(0)
    acts('and here')
    expect(at()).toBe(2)
  })

  it('is not moved by a change with no step of its own', () => {
    show(START)
    acts('one two three four five six seven')
    show(page('one two three four five six eight'))
    expect(at()).toBe(1)
    expect(written).toHaveLength(0)
    expect(bodyOnPage()).toBe('one two three four five six eight')
  })
})
