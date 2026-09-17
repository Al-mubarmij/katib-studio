/**
 * `ProseCanvasWiring.onViewReady` (T1-3b, ADR 0235) — the one seam a co-writing session
 * needs to reach the writer's own live page (see that field's own comment in
 * `useProseCanvas.ts`).
 *
 * The second half proves the claim in the same comment: a transaction the engine
 * dispatches into the view — carrying no `SYNC_META` — flows OUT to the provider
 * exactly like typing (marks the host's document dirty, so Save captures it), and the
 * existing echo guard swallows the round trip cleanly with no rebuild and no loop. This
 * is the EXISTING mechanism (`dispatchTransaction`'s `SYNC_META` check), not new code —
 * this test is what proves nothing else needed to change.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import type { EditorView } from 'prosemirror-view'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useProseCanvas, type ProseCanvasWiring, type CanvasSource } from './useProseCanvas'
import { type CanvasChrome } from './chrome'

const CHROME: CanvasChrome = {
  find: null,
  focus: false,
  sections: new Map(),
  handlers: { onAddAfter: () => {}, onRemove: () => {}, onPick: () => {} },
}

const DOC: CanvasSource = {
  id: 'doc-1',
  title: 'Essay',
  sections: [{ id: 'a', title: 'Hook', body: 'first line' }],
}

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function Harness({
  doc,
  onChange,
  onViewReady,
}: {
  doc: CanvasSource | null
  onChange: ProseCanvasWiring['onChange']
  onViewReady: ProseCanvasWiring['onViewReady']
}) {
  const { mountRef } = useProseCanvas({
    doc,
    marker: () => '',
    onChange,
    chrome: CHROME,
    onHistoryUndo: () => {},
    onHistoryRedo: () => {},
    onViewReady,
  })
  return <div ref={mountRef} />
}

function mount(doc: CanvasSource | null, onChange: ProseCanvasWiring['onChange'], onViewReady: ProseCanvasWiring['onViewReady']) {
  root = createRoot(container)
  act(() => root!.render(<Harness doc={doc} onChange={onChange} onViewReady={onViewReady} />))
}

describe('onViewReady', () => {
  it('hands up the live EditorView the moment the page mounts, and null the moment it unmounts', () => {
    const seen: (EditorView | null)[] = []
    mount(DOC, () => {}, (view) => seen.push(view))

    expect(seen).toHaveLength(1)
    expect(seen[0]).not.toBeNull()
    expect(seen[0]!.dom).toBeInstanceOf(HTMLElement)

    act(() => root!.unmount())
    root = null
    expect(seen).toHaveLength(2)
    expect(seen[1]).toBeNull()
  })

  it('fires again with a fresh view when the document changes, and null in between', () => {
    const seen: (EditorView | null)[] = []
    mount(DOC, () => {}, (view) => seen.push(view))
    const firstView = seen[0]

    const otherDoc: CanvasSource = { id: 'doc-2', title: 'Other', sections: [{ id: 'b', title: 'X', body: 'y' }] }
    act(() => root!.render(<Harness doc={otherDoc} onChange={() => {}} onViewReady={(v) => seen.push(v)} />))

    expect(seen).toEqual([firstView, null, expect.anything()])
    expect(seen[2]).not.toBe(firstView)
  })
})

describe('a remote transaction (no SYNC_META) — the seam the co-writing engine will use', () => {
  it('flows OUT to the provider exactly like typing, marking the document dirty', () => {
    const onChange = vi.fn()
    let view: EditorView | null = null
    mount(DOC, onChange, (v) => {
      view = v
    })

    act(() => {
      const tr = view!.state.tr.insertText(' more', view!.state.doc.content.size - 3)
      // No SYNC_META — the same shape a `prosemirror-collab`-style plugin dispatching a
      // remote peer's step produces. `dispatchTransaction`'s existing guard treats
      // anything without SYNC_META as "the writer typed", exactly as it always has.
      view!.dispatch(tr)
    })

    expect(onChange).toHaveBeenCalledTimes(1)
    const [outDoc] = onChange.mock.calls[0] as [CanvasSource]
    expect(outDoc.sections[0]?.body).toContain('more')
  })

  it('does not rebuild or loop when that same document is handed back IN', () => {
    const onChange = vi.fn()
    let view: EditorView | null = null
    let doc = DOC
    const rerender = () => act(() => root!.render(<Harness doc={doc} onChange={onChange} onViewReady={(v) => (view = v)} />))
    mount(DOC, onChange, (v) => {
      view = v
    })

    act(() => {
      const tr = view!.state.tr.insertText(' more', view!.state.doc.content.size - 3)
      view!.dispatch(tr)
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    const [outDoc] = onChange.mock.calls[0] as [CanvasSource]

    // The studio's own round trip: the provider hands the very document `onChange` just
    // produced straight back in as the new `doc` prop — precisely what happens today for
    // the writer's own typing, and precisely what a co-writing session's remote step
    // would ALSO cause once it flows through the same provider seam.
    doc = { id: DOC.id, title: outDoc.title, sections: outDoc.sections }
    const selectionBefore = view!.state.selection.from
    rerender()

    // The echo guard recognised it: no second push OUT, and the page was not rebuilt
    // under the caret (rebuilding would replace the selection via `patch.ts`, moving it
    // to a fresh, non-identical position derived from a full reparse).
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(view!.state.selection.from).toBe(selectionBefore)
  })
})
