/**
 * `remoteCaretsPlugin` — the other people's carets and selections (ADR 0235, T1-4),
 * against a REAL mounted `EditorView` in jsdom (the same discipline every test in this
 * folder holds to): nothing about ProseMirror's own decoration rendering is mocked.
 *
 * What this proves: the plugin draws nothing for an empty table; a lone caret renders
 * the widget with its `data-peer`/`data-color-index` and the name text inside
 * `.cowriting-caret-name`; a real selection ALSO draws `.cowriting-selection`; updates
 * land only through the plugin's own meta (`set`/`remove`); and a stored position is
 * mapped through a transaction rather than rebuilt from a stale copy (the file's own
 * header claim).
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import type { EditorView } from 'prosemirror-view'
import { COWRITING_CARETS_META, remoteCaretsPlugin, type RemoteCaretState } from './carets'
import { mkView, stubLayoutGeometry } from './testing/harness'
import { testDoc, testPlugins } from './testing/testSchema'

let restoreLayout: () => void
beforeAll(() => {
  restoreLayout = stubLayoutGeometry()
})
afterAll(() => restoreLayout())

const views: EditorView[] = []
afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
})

function mount(table: Map<string, RemoteCaretState>): EditorView {
  const view = mkView(testDoc(['hello world']), [...testPlugins(), remoteCaretsPlugin(() => table)])
  views.push(view)
  return view
}

describe('remoteCaretsPlugin (ADR 0235, T1-4)', () => {
  it('draws nothing for an empty table', () => {
    const view = mount(new Map())
    expect(view.dom.querySelector('.cowriting-caret')).toBeNull()
    expect(view.dom.querySelector('.cowriting-selection')).toBeNull()
  })

  it('a lone caret (anchor === head) draws only the widget, with its peer, colour and name', () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 2, anchor: 3, head: 3 }]]))
    const caret = view.dom.querySelector('.cowriting-caret')
    expect(caret).not.toBeNull()
    expect(caret?.getAttribute('data-peer')).toBe('p1')
    expect(caret?.getAttribute('data-color-index')).toBe('2')
    expect(caret?.querySelector('.cowriting-caret-name')?.textContent).toBe('Amal')
    expect(view.dom.querySelector('.cowriting-selection')).toBeNull()
  })

  it('a real selection (anchor !== head) also draws the inline selection wash', () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 1, anchor: 1, head: 4 }]]))
    const selection = view.dom.querySelector('.cowriting-selection')
    expect(selection).not.toBeNull()
    expect(selection?.getAttribute('data-peer')).toBe('p1')
    expect(selection?.getAttribute('data-color-index')).toBe('1')
    // The caret still lands at the selection's own head.
    expect(view.dom.querySelector('.cowriting-caret')).not.toBeNull()
  })

  it("updates land only through the plugin's own meta: a set draws it, a remove takes it off the page", () => {
    const view = mount(new Map())
    view.dispatch(
      view.state.tr.setMeta(COWRITING_CARETS_META, {
        kind: 'set',
        peer: 'p1',
        state: { name: 'Sara', colorIndex: 3, anchor: 2, head: 2 },
      }),
    )
    expect(view.dom.querySelector('.cowriting-caret')?.getAttribute('data-color-index')).toBe('3')

    view.dispatch(view.state.tr.setMeta(COWRITING_CARETS_META, { kind: 'remove', peer: 'p1' }))
    expect(view.dom.querySelector('.cowriting-caret')).toBeNull()
  })

  it("a peer's position is MAPPED through a transaction, never rebuilt from a stale copy", () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 0, anchor: 5, head: 5 }]]))
    // Two characters land before the peer's own last-known position.
    view.dispatch(view.state.tr.insertText('xx', 1))
    const table = COWRITING_CARETS_META.getState(view.state)
    expect(table?.get('p1')?.anchor).toBe(7)
  })

  it('clamps a stored position back inside the document once it shrinks under it', () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 0, anchor: 9, head: 9 }]]))
    view.dispatch(view.state.tr.delete(1, view.state.doc.content.size))
    const table = COWRITING_CARETS_META.getState(view.state)
    const stored = table?.get('p1')
    expect(stored).toBeDefined()
    expect(stored!.anchor).toBeGreaterThanOrEqual(0)
    expect(stored!.anchor).toBeLessThanOrEqual(view.state.doc.content.size)
  })
})
