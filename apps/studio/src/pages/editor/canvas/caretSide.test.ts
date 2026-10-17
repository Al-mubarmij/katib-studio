/**
 * The page answers "is the caret at the paragraph's edge?" for the text's own order from the
 * document, never by moving the browser's selection (`caretSide.ts`). The browser half, the
 * caret keeping its side of a seam in Firefox, is `e2e/arabicTypingQualification.spec.ts`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { canvasPlugins } from './keymap'
import { atTextblockEdge, keepCaretSide } from './caretSide'
import { docToProse } from './sync'

const PAGE = {
  title: 'نص',
  sections: [{ id: 'a', title: 'المقدمة', body: 'Katib Studio كتبت فيه' }],
}

let view: EditorView | null = null
let modify: ReturnType<typeof vi.fn>
afterEach(() => {
  view?.destroy()
  view = null
  delete (Selection.prototype as unknown as { modify?: unknown }).modify
})

/** The paragraph's first position, and the page mounted with the caret `at` letters into it. */
function mount(at: number, keep: boolean): { editor: EditorView; start: number; size: number } {
  const mountEl = document.createElement('div')
  document.body.append(mountEl)
  let state = EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins() })
  let start = -1
  let size = 0
  state.doc.descendants((node, pos) => {
    if (start === -1 && node.type.name === 'paragraph') {
      start = pos + 1
      size = node.content.size
    }
    return start === -1
  })
  state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, start + at)))
  const editor = new EditorView(mountEl, { state })
  if (keep) keepCaretSide(editor)
  view = editor
  editor.focus()
  // jsdom has no `Selection.modify`; ProseMirror reaches for it in a paragraph with Arabic in it.
  modify = vi.fn()
  ;(Selection.prototype as unknown as { modify: typeof modify }).modify = modify
  return { editor, start, size }
}

describe('keepCaretSide', () => {
  it('without it, ProseMirror moves the browser selection to answer, which is what loses the side', () => {
    const { editor } = mount(13, false)
    editor.endOfTextblock('backward')
    expect(modify).toHaveBeenCalled()
  })

  it('answers forward and backward from the document, and never moves the selection', () => {
    const { editor, size } = mount(13, true)
    expect(editor.endOfTextblock('backward')).toBe(false)
    expect(editor.endOfTextblock('forward')).toBe(false)
    expect(modify).not.toHaveBeenCalled()
    const at = (offset: number) => editor.state.apply(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, editor.state.selection.$head.start() + offset)))
    expect(editor.endOfTextblock('backward', at(0))).toBe(true)
    expect(editor.endOfTextblock('forward', at(0))).toBe(false)
    expect(editor.endOfTextblock('forward', at(size))).toBe(true)
    expect(editor.endOfTextblock('backward', at(size))).toBe(false)
    expect(modify).not.toHaveBeenCalled()
  })

  it('leaves the directions on the screen to ProseMirror', () => {
    const { editor } = mount(13, true)
    editor.endOfTextblock('left')
    expect(modify).toHaveBeenCalledWith('move', 'left', 'character')
  })
})

describe('atTextblockEdge', () => {
  it('is the paragraph start for backward and its end for forward', () => {
    const { editor, start, size } = mount(0, true)
    const state = (pos: number) => editor.state.apply(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, pos)))
    expect(atTextblockEdge(state(start), 'backward')).toBe(true)
    expect(atTextblockEdge(state(start + 1), 'backward')).toBe(false)
    expect(atTextblockEdge(state(start + size), 'forward')).toBe(true)
    expect(atTextblockEdge(state(start + size - 1), 'forward')).toBe(false)
  })
})
