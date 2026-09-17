/**
 * What the canvas will and will not do to the keyboard (ADR 0014, stages 1–2).
 *
 * Moved here from `pages/editor/canvas/keymap.ts` by T1-3b (ADR 0235): everything in
 * this file is pure structural-safety logic with no dependency on the studio's own
 * chrome (find highlights, the Focus lens, the "@" menu) — those two plugins
 * (`atMenuPlugin`, `chromePlugin`) stay in `pages/editor/canvas/keymap.ts`, which
 * composes them with `baseCanvasPlugins()` below into the full `canvasPlugins()` the
 * studio's own page uses. The guest's own page (`features/cowriting/react/GuestPage.tsx`)
 * has no chrome and no "@" menu to speak of, so `baseCanvasPlugins()` alone — the SAME
 * refusals, history and placeholder the writer's page runs — is exactly what it needs,
 * with no `features/` file importing `pages/` to get it (FSD, ADR 0002).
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
import { AllSelection, Plugin, TextSelection, type Command, type EditorState } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { canvasSchema } from './schema'

/** The one invitation on the page — the first place there is nothing to read. */
export const PLACEHOLDER = 'Write…'

/** An empty paragraph is just its open and close tokens. */
const EMPTY_PARAGRAPH_SIZE = 2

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

/**
 * ⌘A, SCOPED PROGRESSIVELY (C-013) — the shape every structured editor gives select-all
 * once there is more than one kind of textblock to protect: Notion widens block → all,
 * Word widens cell → table → document. Nothing bound `Mod-a` here before, so the base
 * keymap's own `selectAll` ran first and unconditionally — an `AllSelection` over the
 * WHOLE document, title included, which is how ⌘A then typing in a heading used to
 * overwrite the document's title.
 *
 * First press selects exactly the current textblock's own text — the heading, the title,
 * or the one paragraph the caret is in, never its neighbours. Second press, only once the
 * selection already spans exactly that textblock, widens to the whole document; from any
 * other selection (including one that already crosses several blocks) the next ⌘A steps
 * back down to "just the current textblock" rather than skipping straight to "everything".
 */
export const progressiveSelectAll: Command = (state, dispatch) => {
  const { $from, $to } = state.selection
  if (!$from.parent.isTextblock) return false
  const depth = $from.depth
  const blockStart = $from.start(depth)
  const blockEnd = $from.end(depth)
  const wholeBlockSelected =
    $from.sameParent($to) && $from.pos === blockStart && $to.pos === blockEnd
  if (dispatch) {
    const selection = wholeBlockSelected
      ? new AllSelection(state.doc)
      : TextSelection.create(state.doc, blockStart, blockEnd)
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

/** Claim a key and do nothing with it — for the base keymap's structural moves. */
export const refuse: Command = () => true

/** The empty paragraph HOLDING THE CARET, among possibly several blank sections (C-015). */
export const PLACEHOLDER_HERE_CLASS = 'pc-para--here'

/**
 * "Write…" on every SECTION that is entirely blank — not just the document's first,
 * which is all this used to mark (C-015). A page of several untouched sections used to
 * read as one quiet invitation and then a column of silent voids; now each one says the
 * same thing, because each one is equally nothing to read yet.
 *
 * It stops at a section whose body is a SINGLE empty paragraph — the whole section has
 * nothing in it. An empty paragraph sitting between two written ones (C-017's honest
 * blank line) is a different thing entirely and gets no invitation: "Write…" beside real
 * prose would read as a note about the writing, not an invitation to start it.
 *
 * SELECTION-AWARE, the other half of C-015: on a page with more than one blank section,
 * whichever one is actually holding the caret carries `PLACEHOLDER_HERE_CLASS` as well,
 * so the writer can see — before typing a single character — which blank section the
 * next keystroke lands in. The native caret already blinks there; the class is what lets
 * the stylesheet make that ONE placeholder read differently from its quiet neighbours.
 */
export const placeholderPlugin = new Plugin({
  props: {
    decorations(state) {
      const { doc, selection } = state
      const decorations: Decoration[] = []
      doc.forEach((section, sectionOffset) => {
        if (section.type.name !== 'section' || section.childCount !== 2) return
        const body = section.child(1)
        if (body.type.name !== 'paragraph' || body.content.size !== 0) return
        const at = sectionOffset + 1 + section.child(0).nodeSize
        const here = selection.empty && selection.from === at + 1
        const attrs: Record<string, string> = { 'data-placeholder': PLACEHOLDER }
        if (here) attrs.class = PLACEHOLDER_HERE_CLASS
        // The `here` tag rides in the decoration's spec too (the same idiom `chrome.ts`
        // uses for the Focus lens's lit block), so which paragraph is "here" can be
        // proved from the plugin's own output without rendering a real view.
        decorations.push(
          Decoration.node(at, at + EMPTY_PARAGRAPH_SIZE, attrs, here ? { here: true } : undefined),
        )
      })
      if (decorations.length === 0) return null
      return DecorationSet.create(doc, decorations)
    },
  },
})

/**
 * The structural-safety plugin stack alone: the refusals above, history, and the
 * placeholder — everything `canvasPlugins()` (`pages/editor/canvas/keymap.ts`) builds
 * that does NOT depend on the studio's own chrome or "@" menu. This is what the guest's
 * own page runs (`features/cowriting/react/GuestPage.tsx`): the same keyboard rules that
 * protect the shared document's shape, with no chrome to draw and no menu to open.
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
      Enter: enterMovesOn,
      // The soft break (ADR 0036 §4). It sits ABOVE the base keymap deliberately: the
      // base map binds Shift-Enter to the same split Enter does, which inside an
      // `isolating` section would either do nothing or cut a heading in two.
      'Shift-Enter': insertSoftBreak,
      // A heading's two other exits (C-014) — same destination as Enter, above.
      ArrowDown: headingArrowDownMovesOn,
      Tab: headingTabMovesOn,
      // Scoped before the base keymap's unconditional whole-document one (C-013).
      'Mod-a': progressiveSelectAll,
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
