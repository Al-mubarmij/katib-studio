/**
 * What the canvas will and will not do to the keyboard (ADR 0014, stages 1–2).
 *
 * Moved here from `pages/editor/canvas/keymap.ts` by T1-3b (ADR 0235), for the co-writing
 * link's guest page, which S-10 removed: everything in this file is pure structural-safety
 * logic with no dependency on the studio's own chrome (find highlights, the Focus lens, the
 * "@" menu) — those two plugins (`atMenuPlugin`, `chromePlugin`) stay in
 * `pages/editor/canvas/keymap.ts`, which composes them with `baseCanvasPlugins()` below into
 * the full `canvasPlugins()` the studio's own page uses.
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
 *    RE-EXAMINED AND KEPT, 2026-09-03 (ADR 0166 §8). The named acts these two refusals
 *    were waiting on now exist — a section divides at the caret (⌥⌘K) and joins with the
 *    one after it (⌥⇧⌘K) — so the obvious next move was to hand Enter and Backspace to
 *    them, the way a block editor does. The corpus says otherwise, and it is unanimous:
 *    of the tools that carry a unit like a section, NOT ONE binds the division to a bare
 *    Enter or the join to a bare Backspace. Ulysses splits a sheet on ⇧⌘B, Scrivener on a
 *    K chord, memoQ on Ctrl+T, Descript on a typed "/"; the joins are ⇧⌘M, Ctrl+J and a
 *    right-click, and Final Draft's "new scene" is ⌘⇧Enter — Enter with a modifier, never
 *    alone (`research/splitting-and-joining-text-units.md` §11). Enter belongs to the
 *    paragraph in every one of them. And Backspace at a section's start is ambiguous in a
 *    way the two chords are not: on a written section it would mean join, on an empty one
 *    delete, and the writer holding the key cannot tell which they are about to get —
 *    which is the very loss this refusal was written to prevent.
 *
 *    A NUMBERED ROW IS THE EXCEPTION (ADR 0258 §11): in a carousel's slide, Return on an
 *    empty line starts the next slide and Backspace takes an empty one away. The type's own
 *    page answers those two keys before this file (`calendar/slideRows.ts`).
 *
 *  · Delete at the end of a section refuses for the same reason, in the other direction.
 *
 *    BOTH REFUSALS HOLD FOR EVERY SIZE OF DELETE (VD-1, ADR 0257). A word or a line at a
 *    time (⌥⌫, ⌥⌦, ⌘⌫, and a phone's Backspace held down) is the same act. At the edge the
 *    modified keys carry the same two guards. From further in, the browser picks the range,
 *    and WebKit's word ends past the punctuation: ⌥⌦ before a section's last full stop took
 *    the heading below with it, and undo did not give it back. `deletesStayInside` cuts such
 *    a range at the caret's own paragraph or heading.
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
import { baseKeymap, chainCommands, splitBlockAs } from 'prosemirror-commands'
import { history, redoDepth, undoDepth } from 'prosemirror-history'
import { keymap } from 'prosemirror-keymap'
import type { Node as PMNode } from 'prosemirror-model'
import { Plugin, Selection, TextSelection, type Command, type EditorState } from 'prosemirror-state'
import { canvasSchema } from './schema'

/**
 * The one destination every "leave this name and walk into the writing" move shares:
 * the node right after the one the caret is in — the first heading after the title, or
 * the first body paragraph after a heading (a section is `heading paragraph+`, so that
 * is always what comes next). `enterMovesOn`, the ArrowDown and Tab moves below all
 * dispatch through here, so the destination can only ever be defined once.
 */
const walkIntoBody: Command = (state, dispatch) => {
  const { $from } = state.selection
  if (dispatch) {
    const after = Math.min($from.after($from.depth), state.doc.content.size)
    dispatch(state.tr.setSelection(TextSelection.near(state.doc.resolve(after), 1)).scrollIntoView())
  }
  return true
}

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
  return walkIntoBody(state, dispatch)
}

/**
 * Enter in a title on an Android phone. ProseMirror leaves the key to Chrome there and reads what it
 * did from the page, and in a title Chrome puts a line break: the words meant for under the title
 * joined it. The key is taken before the page changes, and answered once what was typed last is read,
 * after the 20 ms ProseMirror itself waits.
 */
const titleEnterOnAndroid = new Plugin({
  props: {
    handleDOMEvents: {
      beforeinput: (view, event) => {
        if (event.inputType !== 'insertParagraph' || !/Android/.test(navigator.userAgent) || !enterMovesOn(view.state)) return false
        event.preventDefault()
        setTimeout(() => {
          if (!view.isDestroyed) enterMovesOn(view.state, view.dispatch)
        }, 20)
        return true
      },
    },
  },
})

/**
 * Enter at a paragraph's end starts the next one as this one is set: its direction, which "carries
 * to the next paragraph" in Pages, and with it the Arabic it is in and "Do not check" (ADR 0257
 * VD-18). Left to itself ProseMirror starts a plain one. Inside the words it copies them already.
 */
const nextParagraphAsThis = splitBlockAs(({ type, attrs }, atEnd) => {
  const { dir, lang, unchecked } = attrs as Record<string, unknown>
  return atEnd && type.name === 'paragraph' ? { type, attrs: { dir, lang, unchecked } } : null
})

/**
 * ArrowDown from a heading walks into that section's first body paragraph — a heading
 * has no exit otherwise (C-014). `Enter` already goes there (`enterMovesOn`, above); this
 * is the same move for a writer who reaches the end of the title with the arrow key
 * instead. It only fires once going down would actually LEAVE the heading —
 * `view.endOfTextblock('down')` is ProseMirror's own answer to that, measured against the
 * heading's real (possibly wrapped) layout — so a caret on an early line of a heading
 * that happens to wrap keeps moving within it exactly as native ArrowDown would. Left to
 * itself, native ArrowDown across the heading's flex row (the role marker sitting beside
 * the text) is unreliable; this makes the move deterministic instead of hoping the
 * browser's line math agrees with the layout.
 */
export const headingArrowDownMovesOn: Command = (state, dispatch, view) => {
  const { $from, empty } = state.selection
  if (!empty || $from.parent.type.name !== 'heading') return false
  if (!view || !view.endOfTextblock('down')) return false
  return walkIntoBody(state, dispatch)
}

/**
 * Tab in a heading walks into that section's first body paragraph, the same destination
 * ArrowDown and Enter reach — rather than doing what Tab does everywhere else in the
 * canvas and carrying DOM focus out of the manuscript entirely (C-014). Body paragraphs
 * keep Tab's ordinary meaning untouched: it is still the keyboard's way OUT of the
 * editor there, the accessibility escape a rich-text surface has to keep (WCAG 2.1.1).
 */
export const headingTabMovesOn: Command = (state, dispatch) => {
  const { $from, empty } = state.selection
  if (!empty || $from.parent.type.name !== 'heading') return false
  return walkIntoBody(state, dispatch)
}

/** Where the document's name ends: 0 when the document does not open with one. */
function nameEnd(doc: PMNode): number {
  const first = doc.firstChild
  return first && first.type.name === 'title' ? first.nodeSize : 0
}

/**
 * The writing's first position: the start of the first textblock after the document's name.
 * The name is the `title` node, which the page does not draw (`titleOffPage.ts`).
 */
export function writingStart(doc: PMNode): number {
  const found = Selection.findFrom(doc.resolve(nameEnd(doc)), 1, true)
  return found ? found.from : nameEnd(doc)
}

/** The writing's last position: the end of the last textblock. */
export function writingEnd(doc: PMNode): number {
  return Selection.atEnd(doc).to
}

/** The whole writing, and nothing of the document's name: what every Select all selects. */
export function selectTheWriting(doc: PMNode): TextSelection {
  return TextSelection.create(doc, writingStart(doc), writingEnd(doc))
}

/**
 * ⌘A, SCOPED PROGRESSIVELY (C-013) — the shape every structured editor gives select-all
 * once there is more than one kind of textblock to protect: Notion widens block → all,
 * Word widens cell → table → document. Nothing bound `Mod-a` here before, so the base
 * keymap's own `selectAll` ran first and unconditionally — an `AllSelection` over the
 * WHOLE document, title included, which is how ⌘A then typing in a heading used to
 * overwrite the document's title.
 *
 * First press selects exactly the current textblock's own text — the heading or the one
 * paragraph the caret is in, never its neighbours. Second press, only once the selection
 * already spans exactly that textblock, widens to the whole writing: every section, and
 * never the document's name, which is not a line of the page (`titleOffPage.ts`). Once the
 * whole writing is selected, ⌘A keeps it, as Word and Docs do. From any other selection
 * (including one that already crosses several blocks) the next ⌘A steps back down to
 * "just the current textblock" rather than skipping straight to "everything".
 */
export const progressiveSelectAll: Command = (state, dispatch) => {
  const { $from, $to } = state.selection
  if (!$from.parent.isTextblock) return false
  const writing = selectTheWriting(state.doc)
  if (state.selection.from === writing.from && state.selection.to === writing.to) return true
  const depth = $from.depth
  const blockStart = $from.start(depth)
  const blockEnd = $from.end(depth)
  const wholeBlockSelected =
    $from.sameParent($to) && $from.pos === blockStart && $to.pos === blockEnd
  if (dispatch) {
    const selection = wholeBlockSelected ? writing : TextSelection.create(state.doc, blockStart, blockEnd)
    dispatch(state.tr.setSelection(selection))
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

/**
 * What a delete the browser asks for may take, when it asks for too much: null when `from` to
 * `to` stays in one paragraph or heading, or runs between two paragraphs of one section,
 * which Backspace may join too. Any other range is cut at the edges of the caret's own block.
 */
export function deleteInside(state: EditorState, from: number, to: number): { from: number; to: number } | null {
  const $from = state.doc.resolve(from)
  const $to = state.doc.resolve(to)
  if ($from.sameParent($to)) return null
  const inOneSection =
    $from.parent.type.name === 'paragraph' &&
    $to.parent.type.name === 'paragraph' &&
    $from.node($from.depth - 1) === $to.node($to.depth - 1)
  if (inOneSection) return null
  const { $head } = state.selection
  const start = Math.max(from, $head.start())
  const end = Math.min(to, $head.end())
  return { from: start, to: Math.max(start, end) }
}

/** Holds a browser's own delete to `deleteInside`; every other input goes on as it was. */
export const deletesStayInside = new Plugin({
  props: {
    handleDOMEvents: {
      beforeinput: (view, event) => {
        if (!event.inputType.startsWith('delete') || !event.cancelable || view.composing) return false
        if (!view.state.selection.empty) return false
        const range = event.getTargetRanges()[0]
        if (!range || !view.dom.contains(range.startContainer) || !view.dom.contains(range.endContainer)) return false
        const kept = deleteInside(
          view.state,
          view.posAtDOM(range.startContainer, range.startOffset),
          view.posAtDOM(range.endContainer, range.endOffset),
        )
        if (!kept) return false
        event.preventDefault()
        if (kept.to > kept.from) view.dispatch(view.state.tr.delete(kept.from, kept.to).scrollIntoView())
        return true
      },
    },
  },
})

const BACKSPACE_KEYS = ['Backspace', 'Shift-Backspace', 'Mod-Backspace', 'Alt-Backspace', 'Ctrl-h']
const DELETE_KEYS = ['Delete', 'Mod-Delete', 'Alt-Delete', 'Ctrl-Alt-Backspace', 'Ctrl-d', 'Alt-d']

/** Claim a key and do nothing with it — for the base keymap's structural moves. */
export const refuse: Command = () => true

/**
 * The structural-safety plugin stack alone: the refusals above and history — everything `canvasPlugins()` (`pages/editor/canvas/keymap.ts`) builds
 * that does NOT depend on the studio's own chrome or "@" menu: the keyboard rules that
 * protect the document's shape, with no chrome to draw and no menu to open.
 */
export function baseCanvasPlugins(): Plugin[] {
  return [
    // The canvas keeps a history — undo inside the writing has to work at text grain,
    // and put the caret back where the words were. What it does NOT do is claim ⌘Z:
    // since stage 3 that shortcut belongs to the app's command registry like every
    // other one, and the studio decides which of the two ledgers holds the last thing
    // that happened (`features/session/undoRoute.ts`). One shortcut, one menu row, one
    // visible timeline — and no chord bound twice on the same keypress.
    history(),
    keymap({
      Enter: chainCommands(enterMovesOn, nextParagraphAsThis),
      // The soft break (ADR 0036 §4). It sits ABOVE the base keymap deliberately: the
      // base map binds Shift-Enter to the same split Enter does, which inside an
      // `isolating` section would either do nothing or cut a heading in two.
      'Shift-Enter': insertSoftBreak,
      // A heading's two other exits (C-014) — same destination as Enter, above.
      ArrowDown: headingArrowDownMovesOn,
      Tab: headingTabMovesOn,
      // Scoped before the base keymap's unconditional whole-document one (C-013).
      'Mod-a': progressiveSelectAll,
      // Every key the base keymap gives its Backspace and its Delete (the head comment).
      ...Object.fromEntries(BACKSPACE_KEYS.map((key) => [key, keepSectionsWhole])),
      ...Object.fromEntries(DELETE_KEYS.map((key) => [key, keepSectionsWholeForward])),
      // The base keymap's join/lift moves are structural — stage 2 owns those.
      'Alt-ArrowUp': refuse,
      'Alt-ArrowDown': refuse,
      'Mod-BracketLeft': refuse,
    }),
    keymap(baseKeymap),
    titleEnterOnAndroid,
    deletesStayInside,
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
