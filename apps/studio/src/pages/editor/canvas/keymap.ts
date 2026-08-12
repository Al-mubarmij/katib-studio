/**
 * What the canvas will and will not do to the keyboard (ADR 0014, stage 1).
 *
 * Stage 1 is the FOUNDATION: the writer can type, and that is all. Every key that would
 * change the SHAPE of the piece — make a section, merge two, lift one out — is quietly
 * refused here, because the code that keeps the stored model in step with such a move
 * is stage 2. Refusing is honest: nothing happens, and nothing is corrupted.
 *
 * Pure — no React, no view — so these rules are unit-tested rather than clicked at.
 */
import { baseKeymap } from 'prosemirror-commands'
import { history, redo, undo } from 'prosemirror-history'
import { keymap } from 'prosemirror-keymap'
import { Plugin, TextSelection, type Command } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'

/** The one invitation on the page — the first place there is nothing to read. */
export const PLACEHOLDER = 'Write…'

/** An empty paragraph is just its open and close tokens. */
const EMPTY_PARAGRAPH_SIZE = 2

/**
 * Enter in the title or a heading walks DOWN into the writing instead of starting a new
 * one — the familiar "Enter from the title takes me to the body". Making a heading (and
 * therefore a section) inside the canvas is stage 2.
 */
export const enterMovesOn: Command = (state, dispatch) => {
  const { $from, empty } = state.selection
  if (!empty) return false
  const here = $from.parent.type.name
  if (here !== 'title' && here !== 'heading') return false
  if (dispatch) {
    const after = Math.min($from.after($from.depth), state.doc.content.size)
    dispatch(state.tr.setSelection(TextSelection.near(state.doc.resolve(after), 1)).scrollIntoView())
  }
  return true
}

/** Backspace must not pull a paragraph up into a heading, or a section into the one above. */
export const keepSectionsWhole: Command = (state) => {
  const { $from, empty } = state.selection
  if (!empty || $from.parentOffset !== 0) return false
  const here = $from.parent.type.name
  if (here === 'title' || here === 'heading') return true
  // Index 0 inside a section is the heading, so index 1 is the first paragraph.
  return $from.index($from.depth - 1) <= 1
}

/** The same guard the other way round, for Delete at the end of a block. */
export const keepSectionsWholeForward: Command = (state) => {
  const { $from, empty } = state.selection
  if (!empty || $from.parentOffset !== $from.parent.content.size) return false
  const here = $from.parent.type.name
  if (here === 'title' || here === 'heading') return true
  return $from.index($from.depth - 1) >= $from.node($from.depth - 1).childCount - 1
}

/** Claim a key and do nothing with it — for the base keymap's structural moves. */
export const refuse: Command = () => true

/**
 * "Write…" on the FIRST empty paragraph and nowhere else. A page of blank sections
 * should read as a quiet page, not a column of the same nudge repeated.
 */
export const placeholderPlugin = new Plugin({
  props: {
    decorations(state) {
      const found: number[] = []
      state.doc.descendants((node, pos) => {
        if (found.length > 0) return false
        if (node.type.name !== 'paragraph') return true
        if (node.content.size === 0) found.push(pos)
        return false
      })
      const at = found[0]
      if (at === undefined) return null
      return DecorationSet.create(state.doc, [
        Decoration.node(at, at + EMPTY_PARAGRAPH_SIZE, { 'data-placeholder': PLACEHOLDER }),
      ])
    },
  },
})

/**
 * The canvas's plugin stack, freshly built each time a page is (re)mounted so a new
 * document never inherits the last one's undo history.
 */
export function canvasPlugins(): Plugin[] {
  return [
    history(),
    keymap({
      // Bound HERE, not through the app's command registry, because inside a text
      // editor undo means "take back what I typed" at text grain. Stage 3 folds this
      // into one visible history with the provider's undo stack (ADR 0014); until then
      // the canvas keeps its own, and the app-wide ⌘Z still drives the provider
      // whenever focus is outside the canvas.
      'Mod-z': undo,
      'Mod-y': redo,
      'Mod-Shift-z': redo,
      Enter: enterMovesOn,
      Backspace: keepSectionsWhole,
      Delete: keepSectionsWholeForward,
      // The base keymap's join/lift moves are structural — stage 2 owns those.
      'Alt-ArrowUp': refuse,
      'Alt-ArrowDown': refuse,
      'Mod-BracketLeft': refuse,
    }),
    keymap(baseKeymap),
    placeholderPlugin,
  ]
}
