/**
 * The keyboard rules, checked (ADR 0014 stage 1).
 *
 * Stage 1 lets the writer type and nothing else. These tests pin the refusals: no key
 * may merge two sections, pull a paragraph into a heading, or start a new section —
 * because the code that would keep the saved model in step with such a move does not
 * exist yet. A refusal that quietly stopped working would corrupt real documents.
 */
import { describe, expect, it } from 'vitest'
import { splitBlock } from 'prosemirror-commands'
import { type Node as PMNode } from 'prosemirror-model'
import { AllSelection, EditorState, TextSelection, type Transaction } from 'prosemirror-state'
import { DecorationSet } from 'prosemirror-view'
import { attrString } from './schema'
import {
  canvasPlugins,
  enterMovesOn,
  keepSectionsWhole,
  keepSectionsWholeForward,
  placeholderPlugin,
  PLACEHOLDER,
  PLACEHOLDER_HERE_CLASS,
  progressiveSelectAll,
} from './keymap'
import { docToProse } from './sync'

const PAGE = {
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'first\n\nsecond' },
    { id: 'b', title: 'Turn', body: 'third' },
  ],
}

/** Every block that can hold a caret, in reading order. */
function blocks(pmDoc: PMNode): { name: string; pos: number; node: PMNode }[] {
  const out: { name: string; pos: number; node: PMNode }[] = []
  pmDoc.descendants((node, pos) => {
    if (!node.isTextblock) return true
    out.push({ name: node.type.name, pos, node })
    return false
  })
  return out
}

/** A state with the caret at the start (or end) of the nth caret-holding block. */
function caretIn(nth: number, where: 'start' | 'end' | 'middle' = 'start'): EditorState {
  const pmDoc = docToProse(PAGE)
  const block = blocks(pmDoc)[nth]
  if (!block) throw new Error(`no block ${nth}`)
  const inner = block.pos + 1
  const at =
    where === 'start'
      ? inner
      : where === 'end'
        ? inner + block.node.content.size
        : inner + Math.floor(block.node.content.size / 2)
  const state = EditorState.create({ doc: pmDoc, plugins: canvasPlugins() })
  return state.apply(state.tr.setSelection(TextSelection.create(pmDoc, at)))
}

/** Run a command, collecting whatever it dispatched. */
function run(
  command: (s: EditorState, d?: (tr: Transaction) => void) => boolean,
  state: EditorState,
): { handled: boolean; next: EditorState } {
  const dispatched: Transaction[] = []
  const handled = command(state, (tr) => dispatched.push(tr))
  const tr = dispatched[0]
  return { handled, next: tr ? state.apply(tr) : state }
}

// 0 title · 1 heading "Hook" · 2 para "first" · 3 para "second" · 4 heading "Turn" · 5 para "third"
const TITLE = 0
const FIRST_HEADING = 1
const FIRST_PARA = 2
const SECOND_PARA = 3
const LAST_PARA = 5

describe('Enter', () => {
  it('from the title walks into the first heading instead of making a section', () => {
    const { handled, next } = run(enterMovesOn, caretIn(TITLE, 'end'))
    expect(handled).toBe(true)
    expect(next.selection.$from.parent.type.name).toBe('heading')
    expect(next.selection.$from.parent.textContent).toBe('Hook')
    expect(next.doc.childCount).toBe(3) // title + the same two sections
  })

  it('from a heading walks down into that section’s first paragraph', () => {
    const { handled, next } = run(enterMovesOn, caretIn(FIRST_HEADING, 'end'))
    expect(handled).toBe(true)
    expect(next.selection.$from.parent.textContent).toBe('first')
  })

  it('is left alone inside body prose, so a paragraph still splits normally', () => {
    expect(run(enterMovesOn, caretIn(FIRST_PARA, 'middle')).handled).toBe(false)
  })
})

describe('Enter at the very bottom of a section', () => {
  it('starts a new PARAGRAPH there, and never a new section', () => {
    const before = caretIn(SECOND_PARA, 'end')
    // Nothing claims the key first…
    expect(enterMovesOn(before)).toBe(false)
    // …so the ordinary split runs, and it stays inside the section it started in.
    const { handled, next } = run(splitBlock, before)
    expect(handled).toBe(true)
    expect(next.doc.childCount).toBe(before.doc.childCount) // title + the same two sections
    const section = next.selection.$from.node(1)
    expect(section.type.name).toBe('section')
    expect(attrString(section, 'id')).toBe('a')
  })
})

describe('Backspace', () => {
  it('refuses at the very start of an EMPTY section — removal is the explicit ×', () => {
    // A blank section is exactly where a stray Backspace would be most tempting, and
    // where silently swallowing one would lose a section with no cut recorded.
    const pmDoc = docToProse({
      title: 'T',
      sections: [
        { id: 'a', title: 'Hook', body: 'words' },
        { id: 'b', title: '', body: '' },
      ],
    })
    const state = EditorState.create({ doc: pmDoc, plugins: canvasPlugins() })
    const empty = blocks(pmDoc).filter((b) => b.node.content.size === 0)
    for (const block of empty) {
      const at = state.apply(state.tr.setSelection(TextSelection.create(pmDoc, block.pos + 1)))
      expect(keepSectionsWhole(at)).toBe(true)
    }
    expect(empty.length).toBeGreaterThan(1) // its heading AND its one empty paragraph
  })

  it('refuses at the start of a heading — sections do not merge yet', () => {
    expect(keepSectionsWhole(caretIn(FIRST_HEADING, 'start'))).toBe(true)
  })

  it('refuses at the start of the first paragraph — prose does not climb into the title', () => {
    expect(keepSectionsWhole(caretIn(FIRST_PARA, 'start'))).toBe(true)
  })

  it('allows the ordinary case: joining two paragraphs inside one section', () => {
    expect(keepSectionsWhole(caretIn(SECOND_PARA, 'start'))).toBe(false)
  })

  it('allows a plain delete-a-character in the middle of a line', () => {
    expect(keepSectionsWhole(caretIn(FIRST_PARA, 'middle'))).toBe(false)
  })
})

describe('Delete', () => {
  it('refuses at the end of a heading', () => {
    expect(keepSectionsWholeForward(caretIn(FIRST_HEADING, 'end'))).toBe(true)
  })

  it('refuses at the end of a section’s last paragraph', () => {
    expect(keepSectionsWholeForward(caretIn(SECOND_PARA, 'end'))).toBe(true)
    expect(keepSectionsWholeForward(caretIn(LAST_PARA, 'end'))).toBe(true)
  })

  it('allows the ordinary case: joining two paragraphs inside one section', () => {
    expect(keepSectionsWholeForward(caretIn(FIRST_PARA, 'end'))).toBe(false)
  })
})

describe('the "Write…" placeholder (C-015)', () => {
  const decorationsFor = (state: EditorState) =>
    placeholderPlugin.props.decorations?.call(placeholderPlugin, state)

  it('marks every section that is entirely blank, not just the first', () => {
    const pmDoc = docToProse({
      title: 'T',
      sections: [
        { id: 'a', title: 'Written', body: 'has words' },
        { id: 'b', title: 'Blank', body: '' },
        { id: 'c', title: 'Also blank', body: '' },
      ],
    })
    const state = EditorState.create({ doc: pmDoc, plugins: canvasPlugins() })
    const set = decorationsFor(state)
    expect(set).toBeInstanceOf(DecorationSet)
    if (!(set instanceof DecorationSet)) return
    const found = set.find()
    // Both blank sections carry the invitation now — not only the document's first.
    expect(found).toHaveLength(2)
    const emptyParas = blocks(pmDoc).filter((b) => b.name === 'paragraph' && b.node.content.size === 0)
    expect(found.map((d) => d.from).sort()).toEqual(emptyParas.map((b) => b.pos).sort())
  })

  it('says nothing at all once every paragraph has words', () => {
    const state = EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins() })
    expect(decorationsFor(state)).toBeNull()
  })

  it('leaves an empty paragraph BETWEEN two written ones unmarked — that section is not blank (C-017)', () => {
    const pmDoc = docToProse({
      title: 'T',
      sections: [
        { id: 'a', title: 'Hook', body: 'first\n\nsecond' },
        { id: 'b', title: 'Blank', body: '' },
      ],
    })
    let state = EditorState.create({ doc: pmDoc, plugins: canvasPlugins() })
    // Split section a's second paragraph at its very start: it now holds an empty
    // paragraph between two written ones — an honest blank line, not an empty section.
    const secondPara = blocks(state.doc).find((b) => b.node.textContent === 'second')
    if (!secondPara) throw new Error('no second paragraph')
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, secondPara.pos + 1)))
    const { handled, next } = run(splitBlock, state)
    expect(handled).toBe(true)

    const emptyParas = blocks(next.doc).filter((b) => b.name === 'paragraph' && b.node.content.size === 0)
    // Section a's own mid-section gap, plus section b's one empty paragraph.
    expect(emptyParas).toHaveLength(2)

    const set = decorationsFor(next)
    expect(set).toBeInstanceOf(DecorationSet)
    if (!(set instanceof DecorationSet)) return
    const found = set.find()
    // Only section b — a whole blank section — carries the invitation.
    expect(found).toHaveLength(1)
    const sectionB = next.doc.child(2) // title · section a · section b
    expect(attrString(sectionB, 'id')).toBe('b')
  })

  it('tags the ONE blank section holding the caret as "here", and no other', () => {
    const pmDoc = docToProse({
      title: 'T',
      sections: [
        { id: 'a', title: 'Blank one', body: '' },
        { id: 'b', title: 'Blank two', body: '' },
      ],
    })
    const emptyParas = blocks(pmDoc).filter((b) => b.name === 'paragraph' && b.node.content.size === 0)
    const secondBlank = emptyParas[1]
    if (!secondBlank) throw new Error('expected two blank paragraphs')
    let state = EditorState.create({ doc: pmDoc, plugins: canvasPlugins() })
    state = state.apply(state.tr.setSelection(TextSelection.create(pmDoc, secondBlank.pos + 1)))

    const set = decorationsFor(state)
    expect(set).toBeInstanceOf(DecorationSet)
    if (!(set instanceof DecorationSet)) return
    const found = set.find()
    expect(found).toHaveLength(2)
    const here = found.filter((d) => (d.spec as { here?: boolean }).here)
    expect(here).toHaveLength(1)
    expect(here[0]?.from).toBe(secondBlank.pos)
  })

  it('carries no "here" tag at all while the caret is nowhere near an empty paragraph', () => {
    const state = EditorState.create({
      doc: docToProse({
        title: 'T',
        sections: [
          { id: 'a', title: 'Hook', body: 'words' },
          { id: 'b', title: 'Blank', body: '' },
        ],
      }),
      plugins: canvasPlugins(),
    })
    const set = decorationsFor(state)
    expect(set).toBeInstanceOf(DecorationSet)
    if (!(set instanceof DecorationSet)) return
    expect(set.find().some((d) => (d.spec as { here?: boolean }).here)).toBe(false)
  })

  it('carries the wording in the code, not hidden in a stylesheet', () => {
    expect(PLACEHOLDER).toBe('Write…')
    expect(PLACEHOLDER_HERE_CLASS).toBe('pc-para--here')
  })
})

describe('⌘A, scoped progressively (C-013)', () => {
  it('first press in a heading selects only that heading’s own text', () => {
    const { handled, next } = run(progressiveSelectAll, caretIn(FIRST_HEADING, 'middle'))
    expect(handled).toBe(true)
    expect(next.doc.textBetween(next.selection.from, next.selection.to)).toBe('Hook')
    // Not the whole document — the title and the rest of the piece are untouched.
    expect(next.selection).not.toBeInstanceOf(AllSelection)
  })

  it('first press in the title selects only the title’s own text', () => {
    const { handled, next } = run(progressiveSelectAll, caretIn(TITLE, 'middle'))
    expect(handled).toBe(true)
    expect(next.doc.textBetween(next.selection.from, next.selection.to)).toBe('Essay')
  })

  it('first press in a body paragraph selects only that paragraph, never its neighbour', () => {
    const { handled, next } = run(progressiveSelectAll, caretIn(FIRST_PARA, 'middle'))
    expect(handled).toBe(true)
    expect(next.doc.textBetween(next.selection.from, next.selection.to)).toBe('first')
  })

  it('a second press, once the WHOLE textblock is already selected, widens to the whole document', () => {
    const first = run(progressiveSelectAll, caretIn(FIRST_HEADING, 'middle')).next
    const { handled, next } = run(progressiveSelectAll, first)
    expect(handled).toBe(true)
    expect(next.selection).toBeInstanceOf(AllSelection)
  })

  it('a press from an ordinary caret (not a whole-block selection) never jumps straight to "everything"', () => {
    const { next } = run(progressiveSelectAll, caretIn(SECOND_PARA, 'middle'))
    expect(next.selection).not.toBeInstanceOf(AllSelection)
  })
})
