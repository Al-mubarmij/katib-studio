/**
 * `remoteCaretsPlugin` — the other people's carets and selections in a shared project,
 * against a REAL mounted `EditorView` in jsdom: nothing about ProseMirror's own decoration
 * rendering is mocked. Moved here with `carets.ts` when S-10 removed the co-writing link
 * (ADR 0236 §3); the two studios of `app/sharedProjectPeople.test.tsx` prove the same
 * carets on the real shared page.
 *
 * What this proves: the plugin draws nothing for an empty table; a lone caret renders
 * the widget with its `data-peer`/`data-color-index` and the name text inside
 * `.people-caret-name`; a real selection ALSO draws `.people-selection`; updates land only
 * through the plugin's own meta (`set`/`remove`); and a stored position is mapped through a
 * transaction rather than rebuilt from a stale copy (the file's own header claim).
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { Schema, type Node as PMNode } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { REMOTE_CARETS_META, remoteCaretsPlugin, type RemoteCaretState } from './carets'

/** The smallest real schema: the plugin is schema-agnostic, so a paragraph of text is enough. */
const schema = new Schema({
  nodes: {
    doc: { content: 'paragraph+' },
    paragraph: { content: 'text*', toDOM: () => ['p', 0] as const, parseDOM: [{ tag: 'p' }] },
    text: {},
  },
})

function paragraph(text: string): PMNode {
  return schema.node('doc', null, [schema.node('paragraph', null, schema.text(text))])
}

/** jsdom has no layout engine; decorations reach `getClientRects` through the view's own
 *  selection and scroll handling (the same stub `canvas.dom.test.ts` keeps for itself). */
function stubLayoutGeometry(): () => void {
  const ZERO_RECT = {
    x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}),
  } as DOMRect
  const NO_RECTS = Object.assign([] as DOMRect[], { item: () => null }) as unknown as DOMRectList
  const protos = [Element.prototype, Range.prototype] as unknown as Record<string, unknown>[]
  const saved = protos.map((proto) => ({
    proto,
    getClientRects: proto.getClientRects,
    getBoundingClientRect: proto.getBoundingClientRect,
  }))
  for (const proto of protos) {
    proto.getClientRects = () => NO_RECTS
    proto.getBoundingClientRect = () => ZERO_RECT
  }
  return () => {
    for (const entry of saved) {
      entry.proto.getClientRects = entry.getClientRects
      entry.proto.getBoundingClientRect = entry.getBoundingClientRect
    }
  }
}

let restoreLayout: () => void
beforeAll(() => {
  restoreLayout = stubLayoutGeometry()
})
afterAll(() => restoreLayout())

const views: EditorView[] = []
afterEach(() => {
  for (const view of views.splice(0)) {
    view.destroy()
    view.dom.parentElement?.remove()
  }
})

function mount(table: Map<string, RemoteCaretState>): EditorView {
  const host = document.createElement('div')
  document.body.append(host)
  const view = new EditorView(host, {
    state: EditorState.create({ doc: paragraph('hello world'), plugins: [remoteCaretsPlugin(() => table)] }),
  })
  views.push(view)
  return view
}

describe('remoteCaretsPlugin', () => {
  it('draws nothing for an empty table', () => {
    const view = mount(new Map())
    expect(view.dom.querySelector('.people-caret')).toBeNull()
    expect(view.dom.querySelector('.people-selection')).toBeNull()
  })

  it('a lone caret (anchor === head) draws only the widget, with its person, colour and name', () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 2, anchor: 3, head: 3 }]]))
    const caret = view.dom.querySelector('.people-caret')
    expect(caret).not.toBeNull()
    expect(caret?.getAttribute('data-peer')).toBe('p1')
    expect(caret?.getAttribute('data-color-index')).toBe('2')
    expect(caret?.querySelector('.people-caret-name')?.textContent).toBe('Amal')
    expect(view.dom.querySelector('.people-selection')).toBeNull()
  })

  it('a real selection (anchor !== head) also draws the inline selection wash', () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 1, anchor: 1, head: 4 }]]))
    const selection = view.dom.querySelector('.people-selection')
    expect(selection).not.toBeNull()
    expect(selection?.getAttribute('data-peer')).toBe('p1')
    expect(selection?.getAttribute('data-color-index')).toBe('1')
    // The caret still lands at the selection's own head.
    expect(view.dom.querySelector('.people-caret')).not.toBeNull()
  })

  it("updates land only through the plugin's own meta: a set draws it, a remove takes it off the page", () => {
    const view = mount(new Map())
    view.dispatch(
      view.state.tr.setMeta(REMOTE_CARETS_META, {
        kind: 'set',
        peer: 'p1',
        state: { name: 'Sara', colorIndex: 3, anchor: 2, head: 2 },
      }),
    )
    expect(view.dom.querySelector('.people-caret')?.getAttribute('data-color-index')).toBe('3')

    view.dispatch(view.state.tr.setMeta(REMOTE_CARETS_META, { kind: 'remove', peer: 'p1' }))
    expect(view.dom.querySelector('.people-caret')).toBeNull()
  })

  it("the name stands in a <bdi>, so it never sets its paragraph's direction", () => {
    const view = mount(new Map([['p1', { name: 'أمل', colorIndex: 0, anchor: 1, head: 1 }]]))
    const name = view.dom.querySelector('.people-caret-name')!
    expect(name.textContent).toBe('أمل')
    expect([...name.childNodes].map((node) => node.nodeName)).toEqual(['BDI'])
  })

  it("a person's position is MAPPED through a transaction, never rebuilt from a stale copy", () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 0, anchor: 5, head: 5 }]]))
    // Two characters land before the person's own last-known position.
    view.dispatch(view.state.tr.insertText('xx', 1))
    const table = REMOTE_CARETS_META.getState(view.state)
    expect(table?.get('p1')?.anchor).toBe(7)
  })

  it('clamps a stored position back inside the document once it shrinks under it', () => {
    const view = mount(new Map([['p1', { name: 'Amal', colorIndex: 0, anchor: 9, head: 9 }]]))
    view.dispatch(view.state.tr.delete(1, view.state.doc.content.size - 1))
    const table = REMOTE_CARETS_META.getState(view.state)
    const stored = table?.get('p1')
    expect(stored).toBeDefined()
    expect(stored!.anchor).toBeGreaterThanOrEqual(0)
    expect(stored!.anchor).toBeLessThanOrEqual(view.state.doc.content.size)
  })
})
