/**
 * THE DOCUMENT'S NAME IS NOT A LINE OF THE PAGE (`titleOffPage.ts`): the node stays in the
 * document, drawn as nothing, and no selection rests in it.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { AllSelection, EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { canvasPlugins } from './keymap'
import { buildCanvasPatch, planCanvasPatch } from './patch'
import { docToProse, snapshotProse } from './sync'
import { selectionOffTheName } from './titleOffPage'

const PAGE = {
  title: 'نص حلقة الأندلس',
  sections: [
    { id: 'a', title: 'Hook', body: 'first\n\nsecond' },
    { id: 'b', title: 'Turn', body: 'third' },
  ],
}

const views: EditorView[] = []
afterEach(() => {
  for (const view of views.splice(0)) view.destroy()
  document.body.innerHTML = ''
})

function mount(): EditorView {
  const host = document.createElement('div')
  document.body.append(host)
  const view = new EditorView(host, { state: EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins() }) })
  views.push(view)
  return view
}

describe('the page draws no line for the document\'s name', () => {
  it('keeps the name in the document and draws an empty hidden box for it', () => {
    const view = mount()
    expect(view.state.doc.child(0).type.name).toBe('title')
    expect(view.state.doc.child(0).textContent).toBe(PAGE.title)
    const box = view.dom.firstElementChild as HTMLElement
    expect(box.hidden).toBe(true)
    expect(box.textContent).toBe('')
    expect(view.dom.querySelector('h1, .pc-title')).toBeNull()
    expect(view.dom.textContent).not.toContain('الأندلس')
  })

  it('takes a new name from the studio into the node, and still draws nothing', () => {
    const view = mount()
    const tr = buildCanvasPatch(view.state, planCanvasPatch(snapshotProse(view.state.doc), { ...PAGE, title: 'The Andalus script' }))
    view.dispatch(tr!)
    expect(view.state.doc.child(0).textContent).toBe('The Andalus script')
    expect(view.dom.textContent).not.toContain('Andalus')
    expect(snapshotProse(view.state.doc).title).toBe('The Andalus script')
  })
})

describe('no selection rests in the name', () => {
  it('moves a caret put in the name to the first heading\'s start', () => {
    const view = mount()
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 3)))
    const { $from, empty } = view.state.selection
    expect(empty).toBe(true)
    expect($from.parent.type.name).toBe('heading')
    expect($from.parent.textContent).toBe('Hook')
    expect($from.parentOffset).toBe(0)
  })

  it('keeps a range\'s end in the writing and brings its other end out of the name', () => {
    const view = mount()
    const doc = view.state.doc
    const inFirstPara = doc.child(0).nodeSize + 2 + 'Hook'.length + 2 + 3
    view.dispatch(view.state.tr.setSelection(TextSelection.create(doc, inFirstPara, 2)))
    const selection = view.state.selection
    expect(selection.anchor).toBe(inFirstPara)
    expect(selection.head).toBe(doc.child(0).nodeSize + 2)
    expect(doc.textBetween(selection.from, selection.to)).toBe('Hookfir')
  })

  it('turns a whole-document selection into the whole writing', () => {
    const view = mount()
    view.dispatch(view.state.tr.setSelection(new AllSelection(view.state.doc)))
    expect(view.state.selection).not.toBeInstanceOf(AllSelection)
    expect(view.state.doc.textBetween(view.state.selection.from, view.state.selection.to, '|')).toBe('Hook|first|second|Turn|third')
  })

  it('leaves a selection already in the writing as it is, and needs no step for it', () => {
    const view = mount()
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, view.state.doc.child(0).nodeSize + 4)))
    expect(selectionOffTheName(view.state)).toBeNull()
  })

  it('puts what is typed after a caret was put in the name into the first heading', () => {
    const view = mount()
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 2)))
    view.dispatch(view.state.tr.insertText('X'))
    expect(view.state.doc.child(0).textContent).toBe(PAGE.title)
    expect(view.state.doc.child(1).child(0).textContent).toBe('XHook')
  })
})
