/**
 * THE "@" TRIGGER, CHECKED (ADR 0145).
 *
 * The plugin holds a POSITION and a QUERY and nothing else, so most of it is document
 * arithmetic and can be proved against a plain `EditorState` with no view at all. The
 * three things that genuinely need a real view — the keystroke that OPENS a menu
 * (`handleTextInput`), the keys an open one claims (`handleKeyDown`), and the `<bdi>`
 * element the trigger text is really drawn inside — get one.
 *
 * What each case is protecting, in the order they appear: that `@` in the middle of a
 * word (an email address) never opens anything; that the menu closes itself the moment
 * the document stops supporting it, rather than describing a document that no longer
 * exists; that Escape leaves the typed characters exactly where they are, which is the
 * writer's route to a literal `@`; and that the typed text is wrapped in a real `<bdi>`,
 * which is the whole of this feature's answer to the documented RTL flip (the visual
 * proof, in three real engines, is `e2e/atMenu.spec.ts`).
 */
import { describe, expect, it, afterEach } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { canvasPlugins } from './keymap'
import {
  AT_TRIGGER_CLASS,
  HELD_RANGE_CLASS,
  atMenuKey,
  atMenuTrigger,
  atWordStart,
  cancelTransaction,
  commitTransaction,
  readTrigger,
  type AtMenuBox,
} from './atTrigger'
import { docToProse } from './sync'

const PAGE = {
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'first line\n\nsecond line' },
    { id: 'b', title: 'Turn', body: 'third' },
  ],
}

function fresh(): EditorState {
  return EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins() })
}

/** Where a named block's text begins. */
function blockStart(state: EditorState, name: string): number {
  let at = -1
  state.doc.descendants((node, pos) => {
    if (at >= 0) return false
    if (node.type.name === name) at = pos + 1
    return at < 0
  })
  return at
}

/** A state with the caret `offset` characters into the first body paragraph. */
function inFirstParagraph(offset: number): { state: EditorState; pos: number } {
  const state = fresh()
  const pos = blockStart(state, 'paragraph') + offset
  return {
    state: state.apply(state.tr.setSelection(TextSelection.create(state.doc, pos))),
    pos,
  }
}

/** Open a menu the way the trigger keystroke does — either trigger character. */
function typeTrigger(state: EditorState, at: number, char: '@' | '/' = '@'): EditorState {
  const tr = state.tr.insertText(char, at, at)
  tr.setMeta(atMenuKey, { open: at })
  tr.setSelection(TextSelection.create(tr.doc, at + 1))
  return state.apply(tr)
}

/** Type more characters into an open menu's filter. */
function typeMore(state: EditorState, text: string): EditorState {
  const at = state.selection.head
  const tr = state.tr.insertText(text, at, at)
  tr.setSelection(TextSelection.create(tr.doc, at + text.length))
  return state.apply(tr)
}

describe('where a trigger may start', () => {
  it('opens at the very start of a body paragraph', () => {
    const { state, pos } = inFirstParagraph(0)
    expect(atWordStart(state, pos)).toBe(true)
  })

  it('opens after a space — the start of a word', () => {
    // 'first line' — offset 6 is just after the space.
    const { state, pos } = inFirstParagraph(6)
    expect(atWordStart(state, pos)).toBe(true)
  })

  it('REFUSES in the middle of a word, so an email address types normally', () => {
    const { state, pos } = inFirstParagraph(3)
    expect(atWordStart(state, pos)).toBe(false)
  })

  it('refuses in the document title and in a section heading — those are names, not writing', () => {
    const state = fresh()
    expect(atWordStart(state, blockStart(state, 'title'))).toBe(false)
    expect(atWordStart(state, blockStart(state, 'heading'))).toBe(false)
  })
})

describe('a live trigger, and what ends it', () => {
  it('reports the filter text as the writer types it', () => {
    const { state, pos } = inFirstParagraph(0)
    let live = typeTrigger(state, pos)
    expect(atMenuTrigger(live)).toEqual({ from: pos, to: pos + 1, query: '', char: '@' })
    live = typeMore(live, 'int')
    expect(atMenuTrigger(live)).toEqual({ from: pos, to: pos + 4, query: 'int', char: '@' })
  })

  it('keeps a query with a space in it — a source is called "Interview transcript"', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'interview tr')
    expect(atMenuTrigger(live)?.query).toBe('interview tr')
  })

  it('keeps an ARABIC query — a source name is not always Latin', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'تقرير')
    expect(atMenuTrigger(live)?.query).toBe('تقرير')
  })

  it('closes when the caret walks back behind the "@"', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'int')
    const moved = live.apply(live.tr.setSelection(TextSelection.create(live.doc, pos)))
    expect(atMenuTrigger(moved)).toBeNull()
  })

  it('closes when the "@" itself is deleted', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeTrigger(state, pos)
    const back = live.apply(live.tr.delete(pos, pos + 1))
    expect(atMenuTrigger(back)).toBeNull()
  })

  it('closes when the writer simply keeps writing a sentence', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'x'.repeat(61))
    expect(atMenuTrigger(live)).toBeNull()
  })

  it('closes on a selection, because a menu answers to one caret', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'int')
    const ranged = live.apply(live.tr.setSelection(TextSelection.create(live.doc, pos, pos + 4)))
    expect(atMenuTrigger(ranged)).toBeNull()
  })

  it('never re-opens on a caret that merely lands beside an "@" already in the text', () => {
    const { state, pos } = inFirstParagraph(0)
    const typed = typeMore(typeTrigger(state, pos), 'int')
    const closed = typed.apply(cancelTransaction(typed))
    expect(atMenuTrigger(closed)).toBeNull()
    // The "@int" is still there; putting the caret back at its end changes nothing.
    const back = closed.apply(closed.tr.setSelection(TextSelection.create(closed.doc, pos + 4)))
    expect(atMenuTrigger(back)).toBeNull()
    // The arithmetic still says the position COULD carry one — which is exactly why the
    // menu is opened by a keystroke and never by a caret landing somewhere.
    expect(readTrigger(back, pos)).not.toBeNull()
  })
})

describe('the two ways a menu ends', () => {
  it('COMMIT takes the typed "@" and its filter back out of the writing', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'int')
    const trigger = atMenuTrigger(live)!
    const after = live.apply(commitTransaction(live, trigger))
    expect(after.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(atMenuTrigger(after)).toBeNull()
  })

  it('CANCEL leaves the literal "@" exactly as typed — the writer\'s route to one', () => {
    const { state, pos } = inFirstParagraph(0)
    const live = typeMore(typeTrigger(state, pos), 'int')
    const after = live.apply(cancelTransaction(live))
    expect(after.doc.textBetween(pos, pos + 4)).toBe('@int')
    expect(atMenuTrigger(after)).toBeNull()
  })
})

describe('through a real editor view', () => {
  let view: EditorView | null = null
  afterEach(() => {
    view?.destroy()
    view = null
  })

  function mount(box?: AtMenuBox): EditorView {
    const el = document.createElement('div')
    document.body.append(el)
    const editor = new EditorView(el, {
      state: EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins(undefined, box) }),
    })
    view = editor
    return editor
  }

  /** Ask the view for a prop the same way ProseMirror's own event handling does. */
  function textInput(editor: EditorView, at: number, text: string): boolean {
    // The fifth argument is ProseMirror's own "what would have happened" fallback
    // transaction; this plugin never reaches for it, and neither does this probe.
    return (
      editor.someProp('handleTextInput', (f) =>
        f(editor, at, at, text, () => editor.state.tr),
      ) ?? false
    )
  }

  function caretTo(editor: EditorView, pos: number): void {
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, pos)))
  }

  it('typing "@" at a word start opens a menu, and the character is still inserted', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    expect(textInput(editor, pos, '@')).toBe(true)
    expect(atMenuTrigger(editor.state)).toEqual({ from: pos, to: pos + 1, query: '', char: '@' })
    expect(editor.state.doc.textBetween(pos, pos + 1)).toBe('@')
  })

  it('typing "/" at a word start opens a menu that knows its own character (register row 51)', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    expect(textInput(editor, pos, '/')).toBe(true)
    expect(atMenuTrigger(editor.state)).toEqual({ from: pos, to: pos + 1, query: '', char: '/' })
    expect(editor.state.doc.textBetween(pos, pos + 1)).toBe('/')
  })

  it('typing "/" inside a word — a fraction, a URL path — opens nothing and types normally', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(3)
    caretTo(editor, pos)
    expect(textInput(editor, pos, '/')).toBe(false)
    expect(atMenuTrigger(editor.state)).toBeNull()
  })

  it('CANCEL leaves the literal "/" exactly as typed — the writer\'s route to one', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '/')
    editor.dispatch(cancelTransaction(editor.state))
    expect(editor.state.doc.textBetween(pos, pos + 1)).toBe('/')
    expect(atMenuTrigger(editor.state)).toBeNull()
  })

  it('typing "@" inside a word opens nothing and takes the ordinary path', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(3)
    caretTo(editor, pos)
    expect(textInput(editor, pos, '@')).toBe(false)
    expect(atMenuTrigger(editor.state)).toBeNull()
  })

  it('draws the typed trigger inside a real <bdi> — the bidi isolate, in the DOM', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '@')
    editor.dispatch(editor.state.tr.insertText('int', pos + 1, pos + 1))

    const bdi = editor.dom.querySelector(`bdi.${AT_TRIGGER_CLASS}`)
    expect(bdi).not.toBeNull()
    expect(bdi!.textContent).toBe('@int')
    expect(bdi!.tagName.toLowerCase()).toBe('bdi')
  })

  it('draws no <bdi> at all once the menu is closed', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '@')
    expect(editor.dom.querySelector(`bdi.${AT_TRIGGER_CLASS}`)).not.toBeNull()
    editor.dispatch(cancelTransaction(editor.state))
    expect(editor.dom.querySelector(`bdi.${AT_TRIGGER_CLASS}`)).toBeNull()
  })

  /**
   * ── HELD MODE: THE SELECTION SURVIVES ITS TRIGGER (ADR 0145 addendum 2) ─────────
   *
   * The owner's report was "@ loses the highlighted text". The answer is VS Code's own
   * `editor.autoSurround`: a meaningful character typed over a selection WRAPS it rather
   * than replacing it. So the trigger opens a HELD menu — the words stay, the selection
   * stays (the registry commands read it), and the filter the writer types lives in the
   * plugin's own state instead of in the script.
   */
  function selectRange(editor: EditorView, from: number, to: number): void {
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, from, to)))
  }

  /** Send a keydown the way ProseMirror does, and say whether the plugin claimed it. */
  function keyDown(editor: EditorView, key: string): boolean {
    return (
      editor.someProp('handleKeyDown', (f) => f(editor, new KeyboardEvent('keydown', { key }))) ??
      false
    )
  }

  it('typing "@" OVER a selection HOLDS the words instead of replacing them', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    expect(keyDown(editor, '@')).toBe(true)
    // Not one character of the script moved, and the selection is still the writer's.
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(editor.state.selection.from).toBe(pos)
    expect(editor.state.selection.to).toBe(pos + 5)
    expect(atMenuTrigger(editor.state)).toEqual({
      from: pos,
      to: pos + 5,
      query: '',
      char: '@',
      held: true,
    })
  })

  it('typing "/" over a selection holds it too, and remembers which character opened it', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    expect(keyDown(editor, '/')).toBe(true)
    expect(atMenuTrigger(editor.state)?.char).toBe('/')
    expect(atMenuTrigger(editor.state)?.held).toBe(true)
  })

  it('printable keys FILTER a held menu — they never type over the held words', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    for (const key of ['c', 'o', 'm']) expect(keyDown(editor, key)).toBe(true)
    expect(atMenuTrigger(editor.state)?.query).toBe('com')
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(editor.state.selection.to).toBe(pos + 5)
  })

  it('Backspace pops the held filter, and on an empty one closes without deleting the words', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    keyDown(editor, 'c')
    expect(keyDown(editor, 'Backspace')).toBe(true)
    expect(atMenuTrigger(editor.state)?.query).toBe('')
    // The second one closes the menu rather than eating the selection.
    expect(keyDown(editor, 'Backspace')).toBe(true)
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
  })

  it('COMMIT on a held menu deletes NOTHING and keeps the selection — the act runs on the live words', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    const trigger = atMenuTrigger(editor.state)!
    editor.dispatch(commitTransaction(editor.state, trigger))
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(editor.state.selection.from).toBe(pos)
    expect(editor.state.selection.to).toBe(pos + 5)
  })

  it('a selection moved elsewhere closes a held menu — the words it was holding are gone', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    caretTo(editor, pos + 8)
    expect(atMenuTrigger(editor.state)).toBeNull()
  })

  it('paints the held range and hangs the dim trigger in a <bdi> at its end', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    keyDown(editor, 'c')
    expect(editor.dom.querySelector(`.${HELD_RANGE_CLASS}`)).not.toBeNull()
    const ghost = editor.dom.querySelector(`bdi.${AT_TRIGGER_CLASS}`)
    expect(ghost).not.toBeNull()
    expect(ghost!.textContent).toBe('@c')
  })

  /**
   * ── THE DOUBLE-TAP LITERAL (caret mode) ────────────────────────────────────────
   *
   * Kin to Fountain's `\*` escape and every template language's `{{`: the first `@` is a
   * ghost (a request, not yet a character), so typing it again collapses the pair into
   * one plain `@`. Escape still works; this is the faster route.
   */
  it('typing the trigger again on an empty filter cancels the menu and inserts NOTHING extra', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '@')
    expect(textInput(editor, pos + 1, '@')).toBe(true)
    expect(atMenuTrigger(editor.state)).toBeNull()
    // One plain "@", and the ghost class went with the menu.
    expect(editor.state.doc.textBetween(pos, pos + 6)).toBe('@first')
    expect(editor.dom.querySelector(`bdi.${AT_TRIGGER_CLASS}`)).toBeNull()
  })

  it('the same double-tap types a literal "/"', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '/')
    expect(textInput(editor, pos + 1, '/')).toBe(true)
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 6)).toBe('/first')
  })

  it('a trigger character typed into a NON-empty filter is an ordinary character', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '@')
    editor.dispatch(editor.state.tr.insertText('int', pos + 1, pos + 1))
    // Mid-word by then, so it takes the ordinary path and the menu is not cancelled.
    expect(textInput(editor, pos + 4, '@')).toBe(false)
    expect(atMenuTrigger(editor.state)?.query).toBe('int')
  })

  it('hands navigation keys to the open menu, and nothing while it is closed', () => {
    const seen: string[] = []
    const box: AtMenuBox = {
      onKey: (key) => {
        seen.push(key)
        return key !== 'x'
      },
    }
    const editor = mount(box)
    const ask = (key: string) =>
      editor.someProp('handleKeyDown', (f) => f(editor, new KeyboardEvent('keydown', { key }))) ??
      false

    expect(ask('ArrowDown')).toBe(false)
    expect(seen).toEqual([])

    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '@')
    expect(ask('ArrowDown')).toBe(true)
    expect(ask('x')).toBe(false)
    expect(seen).toEqual(['ArrowDown', 'x'])
  })

  /**
   * ── THE INLINE ENTRY FLOW (unit 2, ADR 0145 addendum 3) ────────────────────────
   *
   * Tab on an act that carries text of its own opens an ENTRY: the annotation is typed
   * right there in the line, accumulating in plugin state — never in the script — and
   * Enter lifts it out into the record. Fountain's own rule (notes typed mid-line never
   * reach the printed page) and VS Code's snippet tab-stops (Tab in, Enter/Tab out) are
   * the precedents; `reference/inline-syntax-design-2026-08-28.md` part 1.2 is the design.
   */
  function enterEntry(editor: EditorView, actId: string): void {
    editor.dispatch(editor.state.tr.setMeta(atMenuKey, { enterEntry: { actId } }))
  }

  it('an entry on a held menu: typed characters become the annotation, never the script', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    expect(atMenuTrigger(editor.state)?.entry).toEqual({ actId: 'edit.addComment', text: '' })
    for (const key of ['t', 'o', 'o', ' ', 'd', 'r', 'y']) expect(keyDown(editor, key)).toBe(true)
    expect(atMenuTrigger(editor.state)?.entry?.text).toBe('too dry')
    // Not one character reached the writing, and the held selection is still armed.
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(editor.state.selection.from).toBe(pos)
    expect(editor.state.selection.to).toBe(pos + 5)
  })

  it('Enter commits the entry: the record callback fires, the script and selection stay', () => {
    const committed: [string, string][] = []
    const box: AtMenuBox = {
      onKey: null,
      onEntryCommit: (actId, text) => {
        committed.push([actId, text])
      },
    }
    const editor = mount(box)
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    for (const key of ['f', 'i', 'x']) keyDown(editor, key)
    expect(keyDown(editor, 'Enter')).toBe(true)
    expect(committed).toEqual([['edit.addComment', 'fix']])
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(editor.state.selection.from).toBe(pos)
    expect(editor.state.selection.to).toBe(pos + 5)
  })

  it('Tab commits too — the snippet convention’s other exit', () => {
    const committed: string[] = []
    const box: AtMenuBox = {
      onKey: null,
      onEntryCommit: (_actId, text) => {
        committed.push(text)
      },
    }
    const editor = mount(box)
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    keyDown(editor, 'x')
    expect(keyDown(editor, 'Tab')).toBe(true)
    expect(committed).toEqual(['x'])
    expect(atMenuTrigger(editor.state)).toBeNull()
  })

  it('Enter with nothing typed abandons — no record, nothing changed', () => {
    const committed: string[] = []
    const box: AtMenuBox = {
      onKey: null,
      onEntryCommit: (_actId, text) => {
        committed.push(text)
      },
    }
    const editor = mount(box)
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    expect(keyDown(editor, 'Enter')).toBe(true)
    expect(committed).toEqual([])
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
  })

  it('Escape abandons the entry; over held words the words simply stay', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    keyDown(editor, 'x')
    expect(keyDown(editor, 'Escape')).toBe(true)
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(editor.state.selection.to).toBe(pos + 5)
  })

  it('Backspace pops the annotation; on an empty one it closes without touching the words', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    keyDown(editor, 'a')
    expect(keyDown(editor, 'Backspace')).toBe(true)
    expect(atMenuTrigger(editor.state)?.entry?.text).toBe('')
    expect(keyDown(editor, 'Backspace')).toBe(true)
    expect(atMenuTrigger(editor.state)).toBeNull()
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
  })

  it('caret mode: commit takes the trigger and filter out of the writing before the record lands', () => {
    const committed: [string, string][] = []
    const box: AtMenuBox = {
      onKey: null,
      onEntryCommit: (actId, text) => {
        committed.push([actId, text])
      },
    }
    const editor = mount(box)
    const { pos } = inFirstParagraph(0)
    caretTo(editor, pos)
    textInput(editor, pos, '@')
    editor.dispatch(editor.state.tr.insertText('held', pos + 1, pos + 1))
    enterEntry(editor, 'edit.addHeldBeat')
    for (const key of ['s', 'i', 't']) expect(keyDown(editor, key)).toBe(true)
    // The annotation went into state, not the script: the doc still reads "@held".
    expect(editor.state.doc.textBetween(pos, pos + 5)).toBe('@held')
    keyDown(editor, 'Enter')
    expect(committed).toEqual([['edit.addHeldBeat', 'sit']])
    // The typed trigger and filter came back out, as every commit promises.
    expect(editor.state.doc.textBetween(pos, pos + 10)).toBe('first line')
    expect(atMenuTrigger(editor.state)).toBeNull()
  })

  it('draws the entry ghost dim, in a <bdi>, with the opening paren', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    for (const key of ['c', 'o', 'm']) keyDown(editor, key)
    enterEntry(editor, 'edit.addComment')
    for (const key of ['n', 'o', 't']) keyDown(editor, key)
    const ghosts = [...editor.dom.querySelectorAll(`bdi.${AT_TRIGGER_CLASS}`)]
    expect(ghosts.length).toBeGreaterThan(0)
    expect(ghosts.map((el) => el.textContent).join('')).toBe('@com(not')
    // The held words stay painted while the annotation is being typed over them.
    expect(editor.dom.querySelector(`.${HELD_RANGE_CLASS}`)).not.toBeNull()
  })

  it('claims the arrow keys while an entry is open — Enter and Escape are the exits', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']) {
      expect(keyDown(editor, key)).toBe(true)
    }
    // Claimed as no-ops: the entry survived and the selection did not walk away.
    expect(atMenuTrigger(editor.state)?.entry).toBeDefined()
    expect(editor.state.selection.to).toBe(pos + 5)
  })

  it('an outside document change ends the entry rather than describing a document that is gone', () => {
    const editor = mount()
    const { pos } = inFirstParagraph(0)
    selectRange(editor, pos, pos + 5)
    keyDown(editor, '@')
    enterEntry(editor, 'edit.addComment')
    const end = editor.state.doc.content.size - 2
    editor.dispatch(editor.state.tr.insertText('!', end, end))
    expect(atMenuTrigger(editor.state)).toBeNull()
  })
})
