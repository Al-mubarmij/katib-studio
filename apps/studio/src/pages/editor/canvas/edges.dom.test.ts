/**
 * TYPING AT THE EDGE OF FORMATTED AND ANNOTATED WORDS, ON THE REAL CANVAS (ADR 0245).
 *
 * The two families keep two rules (`reference/patterns/typing-at-the-edge-of-formatted-
 * text.md`, `typing-at-the-edge-of-an-annotated-range.md`). Formatting keeps the engine's
 * own: a run continues at its end and at a paragraph's very start, not at its start in
 * mid-line, and Enter starts the next paragraph plain (ADR 0245 §1, unchanged, pinned
 * here). A record about words never takes text typed at its edge (§2). Core pins that rule
 * on bodies (`textRange.test.ts`, `rangeComments.test.ts`); here, every change is handed to
 * core's `updateSection`, one write per transaction, the road `ProseCanvas`'s `onChange`
 * takes. Both describes drive the canvas the way a browser does:
 *
 *  · a letter is the `insertText` that ProseMirror's own DOM reader reaches for a typed
 *    character (constraint 7: a synthetic key never reaches ProseMirror in a real browser,
 *    so typing is not faked as keydowns);
 *  · Enter is a keydown carrying its `key`, `code` and `keyCode`, which ProseMirror's
 *    keymap answers with `splitBlock`;
 *  · a paste is a `paste` event carrying clipboard data, which ProseMirror parses and
 *    inserts itself.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { undo } from 'prosemirror-history'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { addRangeComment, updateSection, type StudioDocument, type TextMark } from '@katib/core'
import { CLEAR_TEXT_FORMATTING_LABEL, CLEAR_TEXT_FORMATTING_SHORTCUT } from '@/shared/commandFacts'
import { formatShortcut } from '@/shared/shortcutLabel'
import { bodyPointPosition } from './find'
import { canvasPlugins } from './keymap'
import { docToProse, proseToSections } from './sync'
import { NO_COLOUR } from './swatches'
import {
  clearFormattingTransaction,
  handleCanvasPaste,
  markToggleTransaction,
  readActiveMarks,
} from './useProseCanvas'

/** jsdom has no layout; `splitBlock`'s `scrollIntoView` measures. Flat rects, restored after. */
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

const NOW = '2026-09-26T00:00:00.000Z'
const SECTION = 's'

let restoreGeometry: (() => void) | null = null
beforeAll(() => {
  restoreGeometry = stubLayoutGeometry()
})
afterAll(() => {
  restoreGeometry?.()
  restoreGeometry = null
})

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
})

/**
 * A one-section document with a comment on `[start, end)` of its body, mounted on the
 * canvas. Every transaction that changes the page is written back through
 * `updateSection` with the canvas's own body and marks, as `ProseCanvas` does.
 */
function open(body: string, start: number, end: number, marks: TextMark[] = []) {
  let studio: StudioDocument = addRangeComment(
    {
      id: 'doc', title: 'Essay', formatId: 'long', status: 'draft',
      sections: [{ id: SECTION, title: 'One', body, marks }], createdAt: NOW, updatedAt: NOW,
    },
    SECTION, start, end, 'Check this', { commentId: 'c1', anchorId: 'a1', now: NOW },
  )
  const mountEl = document.createElement('div')
  document.body.append(mountEl)
  const editor: EditorView = new EditorView(mountEl, {
    state: EditorState.create({
      doc: docToProse({ title: 'Essay', sections: [{ id: SECTION, title: 'One', body, marks }] }),
      plugins: canvasPlugins(),
    }),
    handlePaste: (pasteView, event) => handleCanvasPaste(pasteView.state, event),
    dispatchTransaction(this: EditorView, tr) {
      this.updateState(this.state.apply(tr))
      if (!tr.docChanged) return
      const section = proseToSections(this.state.doc).sections.find((s) => s.id === SECTION)
      if (section) studio = updateSection(studio, SECTION, { body: section.body, marks: section.marks })
    },
  })
  view = editor
  return {
    editor,
    body: () => studio.sections[0]?.body,
    marks: () => studio.sections[0]?.marks ?? [],
    anchor: () => studio.comments?.[0]?.anchor,
  }
}

/** A one-section page carrying formatting spans; `marks()` reads them back off the canvas. */
function openFormatted(body: string, marks: TextMark[]) {
  const mountEl = document.createElement('div')
  document.body.append(mountEl)
  const editor = new EditorView(mountEl, {
    state: EditorState.create({
      doc: docToProse({ title: 'Essay', sections: [{ id: SECTION, title: 'One', body, marks }] }),
      plugins: canvasPlugins(),
    }),
    handlePaste: (pasteView, event) => handleCanvasPaste(pasteView.state, event),
  })
  view?.destroy()
  view = editor
  const section = () => proseToSections(editor.state.doc).sections.find((s) => s.id === SECTION)
  return {
    editor,
    body: () => section()?.body,
    marks: () => section()?.marks,
    pressed: () => readActiveMarks(editor.state).map((mark) => mark.kind),
  }
}

function caretAt(editor: EditorView, offset: number): void {
  const pos = bodyPointPosition(editor.state.doc, SECTION, offset)
  if (pos === null) throw new Error(`no body offset ${offset}`)
  editor.focus()
  editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, pos)))
}

/** Type at the caret, one character per transaction, as the DOM reader does. */
function type(editor: EditorView, text: string): void {
  for (const char of text) {
    const pos = editor.state.selection.from
    editor.dispatch(editor.state.tr.insertText(char, pos, pos))
  }
}

/** A real Enter: the keydown a keyboard delivers, with the `keyCode` ProseMirror reads. */
function pressEnter(editor: EditorView): void {
  editor.dom.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true }),
  )
}

/** A plain-text paste event, the clipboard surface ProseMirror reads. */
function paste(editor: EditorView, text: string): void {
  const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: (kind: string) => (kind === 'text/plain' || kind === 'Text' ? text : '') },
  })
  editor.dom.dispatchEvent(event)
}

/**
 * ADR 0245 §1: formatting is unchanged. These pin what the engine already did, each row of
 * `typing-at-the-edge-of-formatted-text.md`'s caret states that had no test of its own, so
 * a later change to the record rule cannot move formatting with it.
 */
describe('typing at the edge of formatted text, on the canvas (ADR 0245 §1)', () => {
  it('typing at the end of a run continues it, in mid-line and at the paragraph\'s end — English', () => {
    const midLine = openFormatted('The falcon dives fast.', [{ kind: 'bold', start: 11, end: 16 }])
    caretAt(midLine.editor, 16)
    expect(midLine.pressed()).toEqual(['bold'])
    type(midLine.editor, 'xy')
    expect(midLine.body()).toBe('The falcon divesxy fast.')
    expect(midLine.marks()).toEqual([{ kind: 'bold', start: 11, end: 18 }])

    const lineEnd = openFormatted('The falcon dives', [{ kind: 'highlight', start: 11, end: 16, value: 'green' }])
    caretAt(lineEnd.editor, 16)
    type(lineEnd.editor, ' on')
    expect(lineEnd.marks()).toEqual([{ kind: 'highlight', start: 11, end: 19, value: 'green' }])
  })

  it('typing at the end of a run continues it, in mid-line and at the paragraph\'s end — Arabic', () => {
    const midLine = openFormatted('الصقر ينقض بسرعة', [{ kind: 'bold', start: 6, end: 10 }])
    caretAt(midLine.editor, 10)
    expect(midLine.pressed()).toEqual(['bold'])
    type(midLine.editor, 'وا')
    expect(midLine.body()).toBe('الصقر ينقضوا بسرعة')
    expect(midLine.marks()).toEqual([{ kind: 'bold', start: 6, end: 12 }])

    const lineEnd = openFormatted('الصقر ينقض', [{ kind: 'color', start: 6, end: 10, value: 'blue' }])
    caretAt(lineEnd.editor, 10)
    type(lineEnd.editor, ' الآن')
    expect(lineEnd.marks()).toEqual([{ kind: 'color', start: 6, end: 15, value: 'blue' }])
  })

  it('typing at a run\'s start in mid-line is plain — English and Arabic', () => {
    const english = openFormatted('The falcon dives fast.', [{ kind: 'italic', start: 11, end: 16 }])
    caretAt(english.editor, 11)
    expect(english.pressed()).toEqual([])
    type(english.editor, 'x')
    expect(english.marks()).toEqual([{ kind: 'italic', start: 12, end: 17 }])

    const arabic = openFormatted('الصقر ينقض بسرعة', [{ kind: 'italic', start: 6, end: 10 }])
    caretAt(arabic.editor, 6)
    expect(arabic.pressed()).toEqual([])
    type(arabic.editor, 'و')
    expect(arabic.marks()).toEqual([{ kind: 'italic', start: 7, end: 11 }])
  })

  it('typing at a paragraph\'s very start takes its first letter\'s formatting — English and Arabic', () => {
    const english = openFormatted('Dives are fast.', [{ kind: 'highlight', start: 0, end: 5, value: 'green' }])
    caretAt(english.editor, 0)
    expect(english.pressed()).toEqual(['highlight'])
    type(english.editor, 'x')
    expect(english.marks()).toEqual([{ kind: 'highlight', start: 0, end: 6, value: 'green' }])

    const arabic = openFormatted('ينقض الصقر', [{ kind: 'highlight', start: 0, end: 4, value: 'green' }])
    caretAt(arabic.editor, 0)
    expect(arabic.pressed()).toEqual(['highlight'])
    type(arabic.editor, 'و')
    expect(arabic.marks()).toEqual([{ kind: 'highlight', start: 0, end: 5, value: 'green' }])
  })

  it('Enter at the end of a run starts the new paragraph plain — English and Arabic', () => {
    const english = openFormatted('The falcon dives', [{ kind: 'bold', start: 11, end: 16 }])
    caretAt(english.editor, 16)
    pressEnter(english.editor)
    expect(english.pressed()).toEqual([])
    type(english.editor, 'Next')
    expect(english.body()).toBe('The falcon dives\n\nNext')
    expect(english.marks()).toEqual([{ kind: 'bold', start: 11, end: 16 }])

    const arabic = openFormatted('الصقر ينقض', [{ kind: 'bold', start: 6, end: 10 }])
    caretAt(arabic.editor, 10)
    pressEnter(arabic.editor)
    expect(arabic.pressed()).toEqual([])
    type(arabic.editor, 'التالي')
    expect(arabic.body()).toBe('الصقر ينقض\n\nالتالي')
    expect(arabic.marks()).toEqual([{ kind: 'bold', start: 6, end: 10 }])
  })

  it('a plain paste at the end of a run takes the run\'s formatting — English and Arabic', () => {
    const english = openFormatted('The falcon dives', [{ kind: 'underline', start: 11, end: 16 }])
    caretAt(english.editor, 16)
    paste(english.editor, ' more')
    expect(english.body()).toBe('The falcon dives more')
    expect(english.marks()).toEqual([{ kind: 'underline', start: 11, end: 21 }])

    const arabic = openFormatted('الصقر ينقض', [{ kind: 'underline', start: 6, end: 10 }])
    caretAt(arabic.editor, 10)
    paste(arabic.editor, ' أكثر')
    expect(arabic.body()).toBe('الصقر ينقض أكثر')
    expect(arabic.marks()).toEqual([{ kind: 'underline', start: 6, end: 15 }])
  })

  it('the pressed button turns a kind off before typing, at the end of a run — English and Arabic', () => {
    const english = openFormatted('The falcon dives', [{ kind: 'bold', start: 11, end: 16 }])
    caretAt(english.editor, 16)
    english.editor.dispatch(markToggleTransaction(english.editor.state, 'bold')!)
    expect(english.pressed()).toEqual([])
    type(english.editor, ' plain')
    expect(english.marks()).toEqual([{ kind: 'bold', start: 11, end: 16 }])

    const arabic = openFormatted('الصقر ينقض', [{ kind: 'bold', start: 6, end: 10 }])
    caretAt(arabic.editor, 10)
    arabic.editor.dispatch(markToggleTransaction(arabic.editor.state, 'bold')!)
    type(arabic.editor, ' عادي')
    expect(arabic.marks()).toEqual([{ kind: 'bold', start: 6, end: 10 }])
  })
})

describe('typing at the edge of a comment, on the canvas (ADR 0245 §2)', () => {
  it('a sentence typed at a comment\'s end stays outside it — English', () => {
    const page = open('The falcon dives', 11, 16)
    caretAt(page.editor, 16)
    type(page.editor, ' toward the river.')
    expect(page.body()).toBe('The falcon dives toward the river.')
    expect(page.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
  })

  it('a sentence typed at a comment\'s end stays outside it — Arabic', () => {
    const page = open('الصقر ينقض', 6, 10)
    caretAt(page.editor, 10)
    type(page.editor, ' على الفريسة')
    expect(page.body()).toBe('الصقر ينقض على الفريسة')
    expect(page.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('Enter at a comment\'s end starts a paragraph outside it — English and Arabic', () => {
    const english = open('The falcon dives', 11, 16)
    caretAt(english.editor, 16)
    pressEnter(english.editor)
    expect(english.body()).toBe('The falcon dives\n\n')
    type(english.editor, 'Next')
    expect(english.body()).toBe('The falcon dives\n\nNext')
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10)
    caretAt(arabic.editor, 10)
    pressEnter(arabic.editor)
    type(arabic.editor, 'التالي')
    expect(arabic.body()).toBe('الصقر ينقض\n\nالتالي')
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('Enter at the start of the paragraph after a comment starts a line outside it — English and Arabic', () => {
    // The new break repeats the one after the commented words, so the body reads the same
    // as Enter pressed at their end; either way the line is outside.
    const english = open('The falcon dives\n\nNext para.', 11, 16)
    caretAt(english.editor, 18)
    pressEnter(english.editor)
    expect(english.body()).toBe('The falcon dives\n\n\n\nNext para.')
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    caretAt(english.editor, 18)
    type(english.editor, 'Mid')
    expect(english.body()).toBe('The falcon dives\n\nMid\n\nNext para.')
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض\n\nالتالي', 6, 10)
    caretAt(arabic.editor, 12)
    pressEnter(arabic.editor)
    expect(arabic.body()).toBe('الصقر ينقض\n\n\n\nالتالي')
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('Shift+Enter at a comment\'s end starts a line outside it — English and Arabic', () => {
    const shiftEnter = (editor: EditorView) =>
      editor.dom.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, shiftKey: true, bubbles: true, cancelable: true }),
      )
    const english = open('The falcon dives', 11, 16)
    caretAt(english.editor, 16)
    shiftEnter(english.editor)
    type(english.editor, 'Next')
    expect(english.body()).toBe('The falcon dives\nNext')
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10)
    caretAt(arabic.editor, 10)
    shiftEnter(arabic.editor)
    type(arabic.editor, 'التالي')
    expect(arabic.body()).toBe('الصقر ينقض\nالتالي')
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('a paste at a comment\'s end stays outside it — English and Arabic', () => {
    const english = open('The falcon dives', 11, 16)
    caretAt(english.editor, 16)
    paste(english.editor, ' Pasted sentence here.')
    expect(english.body()).toBe('The falcon dives Pasted sentence here.')
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10)
    caretAt(arabic.editor, 10)
    paste(arabic.editor, ' جملة ملصقة.')
    expect(arabic.body()).toBe('الصقر ينقض جملة ملصقة.')
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('undo of words typed at a comment\'s end takes them away, and the comment never moved — English and Arabic', () => {
    const english = open('The falcon dives', 11, 16)
    caretAt(english.editor, 16)
    type(english.editor, ' on')
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    while (undo(english.editor.state, english.editor.dispatch)) {
      expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    }
    expect(english.body()).toBe('The falcon dives')
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10)
    caretAt(arabic.editor, 10)
    type(arabic.editor, ' الآن')
    while (undo(arabic.editor.state, arabic.editor.dispatch)) {
      expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
    }
    expect(arabic.body()).toBe('الصقر ينقض')
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('typed inside the commented words, the comment still follows them — English and Arabic', () => {
    const english = open('The falcon dives', 11, 16)
    caretAt(english.editor, 14)
    type(english.editor, 'x')
    expect(english.anchor()).toMatchObject({ start: 11, end: 17, quote: 'divxes', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10)
    caretAt(arabic.editor, 8)
    type(arabic.editor, 'ب')
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 11, quote: 'ينبقض', state: 'attached' })
  })
})

function select(editor: EditorView, from: number, to: number): void {
  const start = bodyPointPosition(editor.state.doc, SECTION, from)
  const end = bodyPointPosition(editor.state.doc, SECTION, to)
  if (start === null || end === null) throw new Error(`no body range ${from}..${to}`)
  editor.focus()
  editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, start, end)))
}

/**
 * ADR 0245 §4: a colour comes off through its own menu's "No colour" row. The row hands
 * `NO_COLOUR` down the one formatting route (`FormatMarkControls.test.tsx` pins the row);
 * this pins what the route then does to the words.
 */
describe('No colour, the way a colour comes off (ADR 0245 §4)', () => {
  it('over a selection it takes that colour off every word, whatever the swatch, and nothing else — English', () => {
    const page = openFormatted('The falcon dives fast.', [
      { kind: 'bold', start: 4, end: 16 },
      { kind: 'highlight', start: 4, end: 10, value: 'green' },
      { kind: 'highlight', start: 11, end: 16, value: 'blue' },
      { kind: 'color', start: 11, end: 16, value: 'red' },
    ])
    select(page.editor, 0, 22)
    page.editor.dispatch(markToggleTransaction(page.editor.state, 'highlight', NO_COLOUR)!)
    expect(page.marks()).toEqual([
      { kind: 'bold', start: 4, end: 16 },
      { kind: 'color', start: 11, end: 16, value: 'red' },
    ])
    page.editor.dispatch(markToggleTransaction(page.editor.state, 'color', NO_COLOUR)!)
    expect(page.marks()).toEqual([{ kind: 'bold', start: 4, end: 16 }])
    expect(page.body()).toBe('The falcon dives fast.')
  })

  it('over a selection it takes that colour off every word, whatever the swatch, and nothing else — Arabic', () => {
    const page = openFormatted('الصقر ينقض بسرعة', [
      { kind: 'italic', start: 0, end: 10 },
      { kind: 'color', start: 0, end: 5, value: 'teal' },
      { kind: 'color', start: 6, end: 10, value: 'purple' },
    ])
    select(page.editor, 0, 16)
    page.editor.dispatch(markToggleTransaction(page.editor.state, 'color', NO_COLOUR)!)
    expect(page.marks()).toEqual([{ kind: 'italic', start: 0, end: 10 }])
    expect(page.body()).toBe('الصقر ينقض بسرعة')
  })

  it('at a caret it clears that colour from the next letters, and leaves the other formatting on — English and Arabic', () => {
    const english = openFormatted('The falcon dives', [
      { kind: 'bold', start: 11, end: 16 },
      { kind: 'highlight', start: 11, end: 16, value: 'green' },
    ])
    caretAt(english.editor, 16)
    expect(english.pressed()).toEqual(['bold', 'highlight'])
    english.editor.dispatch(markToggleTransaction(english.editor.state, 'highlight', NO_COLOUR)!)
    expect(english.pressed()).toEqual(['bold'])
    type(english.editor, ' on')
    expect(english.marks()).toEqual([
      { kind: 'bold', start: 11, end: 19 },
      { kind: 'highlight', start: 11, end: 16, value: 'green' },
    ])

    const arabic = openFormatted('الصقر ينقض', [{ kind: 'color', start: 6, end: 10, value: 'blue' }])
    caretAt(arabic.editor, 10)
    expect(arabic.pressed()).toEqual(['color'])
    arabic.editor.dispatch(markToggleTransaction(arabic.editor.state, 'color', NO_COLOUR)!)
    expect(arabic.pressed()).toEqual([])
    type(arabic.editor, ' الآن')
    expect(arabic.marks()).toEqual([{ kind: 'color', start: 6, end: 10, value: 'blue' }])
  })

  it('never touches a comment on the same words — English and Arabic', () => {
    const english = open('The falcon dives', 11, 16, [{ kind: 'highlight', start: 11, end: 16, value: 'green' }])
    select(english.editor, 11, 16)
    english.editor.dispatch(markToggleTransaction(english.editor.state, 'highlight', NO_COLOUR)!)
    expect(english.marks()).toEqual([])
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10, [{ kind: 'color', start: 6, end: 10, value: 'red' }])
    select(arabic.editor, 6, 10)
    arabic.editor.dispatch(markToggleTransaction(arabic.editor.state, 'color', NO_COLOUR)!)
    expect(arabic.marks()).toEqual([])
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('refuses where there is nothing to colour: the document title', () => {
    const page = openFormatted('The falcon dives', [])
    page.editor.dispatch(page.editor.state.tr.setSelection(TextSelection.create(page.editor.state.doc, 1)))
    expect(markToggleTransaction(page.editor.state, 'highlight', NO_COLOUR)).toBeNull()
  })
})

/** Spans in one order, whatever order the canvas reads them back in. */
const inOrder = (marks: TextMark[] | undefined): TextMark[] =>
  [...(marks ?? [])].sort((a, b) => a.start - b.start || a.kind.localeCompare(b.kind))

/**
 * ADR 0245 §3: Clear text formatting takes all seven kinds off at once, over a selection
 * or at a caret, and is one undo step. The command row and its ⌘\ run this transaction
 * through the canvas handle's `clearFormatting`.
 */
describe('Clear text formatting, every kind off at once (ADR 0245 §3)', () => {
  const SEVEN: TextMark[] = [
    { kind: 'bold', start: 4, end: 16 },
    { kind: 'italic', start: 0, end: 3 },
    { kind: 'underline', start: 11, end: 16 },
    { kind: 'strikethrough', start: 17, end: 21 },
    { kind: 'emphasis', start: 4, end: 10 },
    { kind: 'highlight', start: 11, end: 16, value: 'green' },
    { kind: 'color', start: 0, end: 22, value: 'red' },
  ]

  it('over a selection all seven kinds come off its words, and only its words — English', () => {
    const page = openFormatted('The falcon dives fast.', SEVEN)
    select(page.editor, 4, 16)
    page.editor.dispatch(clearFormattingTransaction(page.editor.state)!)
    expect(inOrder(page.marks())).toEqual([
      { kind: 'color', start: 0, end: 4, value: 'red' },
      { kind: 'italic', start: 0, end: 3 },
      { kind: 'color', start: 16, end: 22, value: 'red' },
      { kind: 'strikethrough', start: 17, end: 21 },
    ])
    select(page.editor, 0, 22)
    page.editor.dispatch(clearFormattingTransaction(page.editor.state)!)
    expect(page.marks()).toEqual([])
    expect(page.body()).toBe('The falcon dives fast.')
  })

  it('over a selection all seven kinds come off its words, and only its words — Arabic', () => {
    const page = openFormatted('الصقر ينقض بسرعة', [
      { kind: 'bold', start: 0, end: 16 },
      { kind: 'color', start: 6, end: 10, value: 'teal' },
      { kind: 'emphasis', start: 11, end: 16 },
    ])
    select(page.editor, 6, 10)
    page.editor.dispatch(clearFormattingTransaction(page.editor.state)!)
    expect(inOrder(page.marks())).toEqual([
      { kind: 'bold', start: 0, end: 6 },
      { kind: 'bold', start: 10, end: 16 },
      { kind: 'emphasis', start: 11, end: 16 },
    ])
    expect(page.body()).toBe('الصقر ينقض بسرعة')
  })

  it('at a caret every pressed button lets go and the next letters are plain — English and Arabic', () => {
    const english = openFormatted('The falcon dives', [
      { kind: 'bold', start: 11, end: 16 },
      { kind: 'italic', start: 11, end: 16 },
      { kind: 'highlight', start: 11, end: 16, value: 'green' },
    ])
    caretAt(english.editor, 16)
    expect(english.pressed()).toEqual(['bold', 'italic', 'highlight'])
    english.editor.dispatch(clearFormattingTransaction(english.editor.state)!)
    expect(english.pressed()).toEqual([])
    type(english.editor, ' on')
    expect(english.body()).toBe('The falcon dives on')
    expect(inOrder(english.marks())).toEqual([
      { kind: 'bold', start: 11, end: 16 },
      { kind: 'highlight', start: 11, end: 16, value: 'green' },
      { kind: 'italic', start: 11, end: 16 },
    ])

    const arabic = openFormatted('الصقر ينقض', [
      { kind: 'bold', start: 6, end: 10 },
      { kind: 'color', start: 6, end: 10, value: 'blue' },
    ])
    caretAt(arabic.editor, 10)
    expect(arabic.pressed()).toEqual(['bold', 'color'])
    arabic.editor.dispatch(clearFormattingTransaction(arabic.editor.state)!)
    expect(arabic.pressed()).toEqual([])
    type(arabic.editor, ' الآن')
    expect(arabic.body()).toBe('الصقر ينقض الآن')
    expect(inOrder(arabic.marks())).toEqual([
      { kind: 'bold', start: 6, end: 10 },
      { kind: 'color', start: 6, end: 10, value: 'blue' },
    ])
  })

  it('is one undo step, and undo puts every kind back — English and Arabic', () => {
    const english = openFormatted('The falcon dives fast.', SEVEN)
    select(english.editor, 0, 22)
    english.editor.dispatch(clearFormattingTransaction(english.editor.state)!)
    expect(english.marks()).toEqual([])
    expect(undo(english.editor.state, english.editor.dispatch)).toBe(true)
    expect(inOrder(english.marks())).toEqual(inOrder(SEVEN))

    const arabic = openFormatted('الصقر ينقض', [
      { kind: 'underline', start: 0, end: 5 },
      { kind: 'highlight', start: 6, end: 10, value: 'blue' },
    ])
    select(arabic.editor, 0, 10)
    arabic.editor.dispatch(clearFormattingTransaction(arabic.editor.state)!)
    expect(arabic.marks()).toEqual([])
    expect(undo(arabic.editor.state, arabic.editor.dispatch)).toBe(true)
    expect(inOrder(arabic.marks())).toEqual([
      { kind: 'underline', start: 0, end: 5 },
      { kind: 'highlight', start: 6, end: 10, value: 'blue' },
    ])
  })

  it('never touches a comment on the same words — English and Arabic', () => {
    const english = open('The falcon dives', 11, 16, [
      { kind: 'bold', start: 11, end: 16 },
      { kind: 'highlight', start: 11, end: 16, value: 'green' },
    ])
    select(english.editor, 0, 16)
    english.editor.dispatch(clearFormattingTransaction(english.editor.state)!)
    expect(english.marks()).toEqual([])
    expect(english.anchor()).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    english.editor.destroy()

    const arabic = open('الصقر ينقض', 6, 10, [{ kind: 'italic', start: 6, end: 10 }])
    caretAt(arabic.editor, 10)
    arabic.editor.dispatch(clearFormattingTransaction(arabic.editor.state)!)
    type(arabic.editor, ' الآن')
    expect(arabic.marks()).toEqual([{ kind: 'italic', start: 6, end: 10 }])
    expect(arabic.anchor()).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('refuses where there is no writing to act on: a caret in the document title', () => {
    const page = openFormatted('The falcon dives', [{ kind: 'bold', start: 0, end: 3 }])
    page.editor.dispatch(page.editor.state.tr.setSelection(TextSelection.create(page.editor.state.doc, 1)))
    expect(clearFormattingTransaction(page.editor.state)).toBeNull()
  })

  it('its words and key are the record’s: Clear text formatting, ⌘\\ on a Mac, Ctrl+\\ elsewhere', () => {
    expect(CLEAR_TEXT_FORMATTING_LABEL).toBe('Clear text formatting')
    const agent = vi.spyOn(navigator, 'userAgent', 'get')
    try {
      agent.mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
      expect(formatShortcut(CLEAR_TEXT_FORMATTING_SHORTCUT)).toBe('⌘\\')
      agent.mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
      expect(formatShortcut(CLEAR_TEXT_FORMATTING_SHORTCUT)).toBe('Ctrl+\\')
    } finally {
      agent.mockRestore()
    }
  })
})

describe('Enter in a title on an Android phone', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('goes to the words under it, where Chrome would put a line break in the title', () => {
    vi.useFakeTimers()
    const { editor } = openFormatted('Words.', [])
    const inTitle = bodyPointPosition(editor.state.doc, SECTION, 0)! - 2
    const enter = () => {
      editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, inTitle)))
      expect(editor.state.selection.$from.parent.textContent).toBe('One')
      const event = new InputEvent('beforeinput', { inputType: 'insertParagraph', bubbles: true, cancelable: true })
      editor.dom.dispatchEvent(event)
      vi.advanceTimersByTime(20)
      return event.defaultPrevented
    }
    // Anywhere else the key itself was answered before this.
    expect(enter()).toBe(false)
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/140' })
    expect(enter()).toBe(true)
    expect(editor.state.selection.$from.parent.textContent).toBe('Words.')
    vi.useRealTimers()
  })
})
