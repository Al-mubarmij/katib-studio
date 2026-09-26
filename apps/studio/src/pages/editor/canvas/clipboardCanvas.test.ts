/**
 * CUT, COPY, PASTE, DELETE, SELECT ALL — the Edit menu's and the right-click menu's new
 * rows (ADR 0237, `reference/patterns/the-edit-menu.md`, `reference/patterns/the-text-
 * context-menu.md`), proved against a REAL `EditorView` the way `canvas.dom.test.ts`
 * proves the rest of this folder: a real document, a real mount, and jsdom standing in
 * for the browser's own clipboard commands.
 */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import {
  canReadClipboard,
  copyCanvasSelection,
  cutCanvasSelection,
  deleteCanvasSelection,
  pasteIntoCanvas,
  selectAllOnCanvasView,
  useClipboardReadable,
} from './useProseCanvas'
import { canvasPlugins } from './keymap'
import { docToProse } from './sync'

const PAGE = {
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'a hook line\n\nand a hook echo' },
    { id: 'b', title: 'Turn', body: 'third para' },
  ],
}

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/**
 * jsdom implements no clipboard commands at all — `document.execCommand` is simply
 * absent, not a no-op stub — so `vi.spyOn` has nothing to wrap. This defines it as a
 * plain mock for the span of one test, the way `stubLayoutGeometry` in
 * `canvas.dom.test.ts` stands in for jsdom's own missing layout engine.
 */
function stubExecCommand(): ReturnType<typeof vi.fn> {
  const fn = vi.fn().mockReturnValue(true)
  ;(document as unknown as { execCommand: typeof fn }).execCommand = fn
  return fn
}

/** A real, mounted view over `PAGE`, with the caret or a selection set. */
function mount(select?: { from: number; to: number }): EditorView {
  const mountEl = document.createElement('div')
  document.body.append(mountEl)
  let state = EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins() })
  if (select) {
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, select.from, select.to)))
  }
  const editor = new EditorView(mountEl, { state })
  view = editor
  return editor
}

/** The first body paragraph's start and end — a real, non-empty selection to act on. */
function firstParagraphRange(editor: EditorView): { from: number; to: number } {
  let from = -1
  let to = -1
  editor.state.doc.descendants((node, pos) => {
    if (from !== -1) return false
    if (node.type.name === 'paragraph') {
      from = pos + 1
      to = pos + node.content.size + 1
    }
    return from === -1
  })
  return { from, to }
}

describe('canReadClipboard', () => {
  it('is true when the browser exposes navigator.clipboard.readText', () => {
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.resolve('') } })
    expect(canReadClipboard()).toBe(true)
  })

  it('is false when there is no readable clipboard at all', () => {
    vi.stubGlobal('navigator', {})
    expect(canReadClipboard()).toBe(false)
  })
})

describe('useClipboardReadable', () => {
  const permission = (state: PermissionState) => ({
    state,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })

  /** Mount the hook alone and let the permission query settle. */
  async function readableAfterQuery(): Promise<boolean> {
    const actEnvironment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    actEnvironment.IS_REACT_ACT_ENVIRONMENT = true
    let readable: boolean | null = null
    function Probe() {
      readable = useClipboardReadable()
      return null
    }
    const root = createRoot(document.createElement('div'))
    await act(async () => {
      root.render(createElement(Probe))
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    act(() => root.unmount())
    actEnvironment.IS_REACT_ACT_ENVIRONMENT = false
    return readable!
  }

  it('turns false once the browser says the clipboard read is denied', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { readText: () => Promise.resolve('') },
      permissions: { query: () => Promise.resolve(permission('denied')) },
    })
    expect(await readableAfterQuery()).toBe(false)
  })

  it('stays true where the permission is only a prompt away', async () => {
    const query = vi.fn(() => Promise.resolve(permission('prompt')))
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.resolve('') }, permissions: { query } })
    expect(await readableAfterQuery()).toBe(true)
    expect(query).toHaveBeenCalled()
  })

  it('stays true where the browser names no such permission', async () => {
    const query = vi.fn(() => Promise.reject(new TypeError('unknown permission')))
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.resolve('') }, permissions: { query } })
    expect(await readableAfterQuery()).toBe(true)
    expect(query).toHaveBeenCalled()
  })
})

describe('copy and cut, through the browser\'s own clipboard command', () => {
  it('copy calls execCommand("copy") over a real selection, after focusing the view', () => {
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    const exec = stubExecCommand()
    const focus = vi.spyOn(editor, 'focus')
    copyCanvasSelection(editor)
    expect(focus).toHaveBeenCalled()
    expect(exec).toHaveBeenCalledWith('copy')
  })

  it('cut calls execCommand("cut") the same way', () => {
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    const exec = stubExecCommand()
    cutCanvasSelection(editor)
    expect(exec).toHaveBeenCalledWith('cut')
  })

  it('neither runs the browser command over an empty selection (nothing chosen to cut or copy)', () => {
    const editor = mount()
    const exec = stubExecCommand()
    copyCanvasSelection(editor)
    cutCanvasSelection(editor)
    expect(exec).not.toHaveBeenCalled()
  })

  it('does nothing at all, silently, with no view mounted', () => {
    const exec = stubExecCommand()
    expect(() => copyCanvasSelection(null)).not.toThrow()
    expect(() => cutCanvasSelection(null)).not.toThrow()
    expect(exec).not.toHaveBeenCalled()
  })
})

describe('delete the selection, no clipboard touched', () => {
  it('removes the selected text', () => {
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    const exec = stubExecCommand()
    deleteCanvasSelection(editor)
    expect(editor.state.doc.textContent).not.toContain('a hook line')
    expect(exec).not.toHaveBeenCalled()
  })

  it('does nothing over an empty selection', () => {
    const editor = mount()
    const before = editor.state.doc.textContent
    deleteCanvasSelection(editor)
    expect(editor.state.doc.textContent).toBe(before)
  })
})

describe('select all, one press, the whole writing', () => {
  it('selects from the first section\'s heading to the last paragraph\'s end, and never the document\'s name', () => {
    const editor = mount()
    selectAllOnCanvasView(editor)
    const { selection, doc } = editor.state
    // The name's node is the document's first child, and the page does not draw it
    // (`titleOffPage.ts`): the writing starts inside the first section's heading.
    expect(selection.from).toBe(doc.child(0).nodeSize + 2)
    expect(selection.to).toBe(doc.content.size - 2)
    expect(doc.textBetween(selection.from, selection.to, '\n')).toBe('Hook\na hook line\nand a hook echo\nTurn\nthird para')
  })

  it('does nothing with no view mounted', () => {
    expect(() => selectAllOnCanvasView(null)).not.toThrow()
  })
})

describe('paste, as far as the browser allows', () => {
  it('inserts the clipboard\'s text at the selection when the browser grants it', async () => {
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.resolve('pasted words') } })
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    pasteIntoCanvas(editor)
    await vi.waitFor(() => expect(editor.state.doc.textContent).toContain('pasted words'))
  })

  it('leaves the writing exactly as it was when the browser refuses', async () => {
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.reject(new Error('refused')) } })
    const editor = mount()
    const before = editor.state.doc.textContent
    pasteIntoCanvas(editor)
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(editor.state.doc.textContent).toBe(before)
  })

  it('does nothing where this browser has no readable clipboard at all', () => {
    vi.stubGlobal('navigator', {})
    const editor = mount()
    const before = editor.state.doc.textContent
    pasteIntoCanvas(editor)
    expect(editor.state.doc.textContent).toBe(before)
  })

  it('does nothing with no view mounted', () => {
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.resolve('x') } })
    expect(() => pasteIntoCanvas(null)).not.toThrow()
  })

  it('splits pasted lines into paragraphs, as a keyboard paste does', async () => {
    vi.stubGlobal('navigator', { clipboard: { readText: () => Promise.resolve('first line\n\nsecond line') } })
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    const paragraphsBefore = countParagraphs(editor)
    pasteIntoCanvas(editor)
    await vi.waitFor(() => expect(editor.state.doc.textContent).toContain('second line'))
    expect(countParagraphs(editor)).toBe(paragraphsBefore + 1)
    expect(editor.state.doc.textContent).not.toContain('\n')
  })

  it('keeps the clipboard\'s formatting where the browser hands over its HTML', async () => {
    const item = {
      types: ['text/html', 'text/plain'],
      getType: (type: string) =>
        Promise.resolve(new Blob([type === 'text/html' ? '<p>a <strong>bold</strong> word</p>' : 'a bold word'])),
    }
    vi.stubGlobal('navigator', { clipboard: { read: () => Promise.resolve([item]), readText: () => Promise.resolve('a bold word') } })
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    pasteIntoCanvas(editor)
    await vi.waitFor(() => expect(editor.state.doc.textContent).toContain('a bold word'))
    expect(hasMarkOn(editor, 'bold')).toBe(true)
  })

  it('drops the formatting for paste without formatting', async () => {
    const read = vi.fn()
    vi.stubGlobal('navigator', { clipboard: { read, readText: () => Promise.resolve('plain words') } })
    const editor = mount()
    const range = firstParagraphRange(editor)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, range.from, range.to)))
    pasteIntoCanvas(editor, { plain: true })
    await vi.waitFor(() => expect(editor.state.doc.textContent).toContain('plain words'))
    expect(read).not.toHaveBeenCalled()
  })
})

function countParagraphs(view: EditorView): number {
  let count = 0
  view.state.doc.descendants((node) => {
    if (node.type.name === 'paragraph') count += 1
  })
  return count
}

function hasMarkOn(view: EditorView, word: string): boolean {
  let found = false
  view.state.doc.descendants((node) => {
    if (node.isText && node.text?.includes(word) && node.marks.length > 0) found = true
  })
  return found
}
