/**
 * What the canvas will and will not do to the keyboard (ADR 0014, stages 1–2).
 *
 * The writer can type. Every key that would change the SHAPE of the piece — make a
 * section, merge two, lift one out — is quietly refused here. Refusing is honest:
 * nothing happens, and nothing is corrupted.
 *
 * THE REFUSALS, AND WHY EACH ONE IS DELIBERATE (stage 2 keeps all of them):
 *
 *  · Enter at the very end of a section's last paragraph starts a new PARAGRAPH in that
 *    same section — never a new section. Sections are a decision about the piece, not a
 *    thing you fall into by holding Enter at the bottom of the page; the deliberate way
 *    to make one is the "+" in the section's tool row (or Insert ▸ Section), which is a
 *    provider action with a name, an undo and a place in the binder. The section node is
 *    `isolating`, so the split cannot escape it either.
 *
 *  · Backspace at the very start of a section — including a completely EMPTY one —
 *    refuses. Deleting a section is a real event: it goes to the Cuts tray and offers an
 *    undo toast. A key that silently swallowed a section, with the cut never recorded,
 *    would be the one place in the studio where something is genuinely lost. Removal is
 *    the explicit "×" in the tool row this stage.
 *
 *  · Delete at the end of a section refuses for the same reason, in the other direction.
 *
 *  · Alt-Arrow / Mod-[ (the base keymap's join and lift moves) are structural too, and
 *    reordering already has an honest home: dragging a row in the binder.
 *
 * WHAT N7 ADDED, and it is a KEY rather than a change to one of the refusals above
 * (ADR 0036 §4): ⇧⏎ inserts a line break INSIDE the paragraph — the standard second key
 * in Word, Google Docs, Scrivener and Ulysses, for lines that belong together. Enter
 * still does exactly what it did. The break is stored as a single `\n` inside the
 * paragraph's plain string, which is a shape `splitBody` has always allowed: it cuts on
 * `\n{2,}`, so a blank line is still what makes a paragraph.
 *
 * Pure — no React, no view — so these rules are unit-tested rather than clicked at.
 */
import { baseKeymap } from 'prosemirror-commands'
import { history, redoDepth, undoDepth } from 'prosemirror-history'
import { keymap } from 'prosemirror-keymap'
import { Plugin, TextSelection, type Command, type EditorState } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { chromePlugin, type ChromeBox } from './chrome'
import { canvasSchema } from './schema'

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

/**
 * ⇧⏎ — a soft line break, and only inside body prose.
 *
 * In the title or a heading it REFUSES rather than falling through: a section title is
 * one line, and the base keymap would otherwise split the heading node in half, which is
 * the structural edit every other refusal in this file exists to prevent.
 */
export const insertSoftBreak: Command = (state, dispatch) => {
  const { $from } = state.selection
  const here = $from.parent.type.name
  if (here === 'title' || here === 'heading') return true
  if (here !== 'paragraph') return false
  if (dispatch) {
    dispatch(
      state.tr
        .replaceSelectionWith(canvasSchema.nodes.hardBreak.create())
        .scrollIntoView(),
    )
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
 *
 * `chrome` is the studio's live box of "what to draw over the page" — find highlights,
 * the Focus lens, the per-section tool rows (see chrome.ts). It is optional so the
 * keyboard rules can still be tested on their own, with nothing drawn.
 */
export function canvasPlugins(chrome?: ChromeBox): Plugin[] {
  return [
    ...(chrome ? [chromePlugin(chrome)] : []),
    // The canvas keeps a history — undo inside the writing has to work at text grain,
    // and put the caret back where the words were. What it does NOT do is claim ⌘Z:
    // since stage 3 that shortcut belongs to the app's command registry like every
    // other one, and the studio decides which of the two ledgers holds the last thing
    // that happened (`features/session/undoRoute.ts`). One shortcut, one menu row, one
    // visible timeline — and no chord bound twice on the same keypress.
    history(),
    keymap({
      Enter: enterMovesOn,
      // The soft break (ADR 0036 §4). It sits ABOVE the base keymap deliberately: the
      // base map binds Shift-Enter to the same split Enter does, which inside an
      // `isolating` section would either do nothing or cut a heading in two.
      'Shift-Enter': insertSoftBreak,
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

/**
 * How many steps the canvas can take back, and put forward again — the two numbers the
 * studio needs to read the two undo ledgers as one timeline (see `undoRoute.ts`).
 *
 * Wrapped here because prosemirror-history types both of them as `any`, and a number
 * that has lost its type is one that can quietly become something else on the way.
 */
export const canvasUndoDepth = (state: EditorState): number => Number(undoDepth(state))
export const canvasRedoDepth = (state: EditorState): number => Number(redoDepth(state))
