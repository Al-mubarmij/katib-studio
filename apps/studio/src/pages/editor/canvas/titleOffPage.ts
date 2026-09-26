/**
 * THE DOCUMENT'S NAME IS NOT A LINE OF THE PAGE (the owner's ruling, 2026-09-26).
 *
 * The page used to open on the document's name ("Script", «النص») as an editable first
 * line in the display serif, with a rule under it. The owner: it is contextual, it is big,
 * it takes room nothing justifies, and it looks made up. The precedents agree: Google Docs,
 * Word, Pages and Scrivener show a document's name in the title bar, the top bar or the
 * binder, and never repeat it as a line of the page. The studio shows it in the bar above
 * the page (after the project's name on the desk, as the title of a tablet's or a phone's
 * top bar) and in the Navigator's row, so the page now starts with the writing.
 *
 * THE DATA IS UNCHANGED. The schema keeps `doc → title section+`, and the `title` node still
 * holds the name: a shared project keeps a document's name in its manuscript
 * (`sharedProject/collections.ts`, `title: 'manuscript'`), in every checkpoint and step on the
 * server and in every copy on a writer's machine, all written at canvas schema 1 (ADR 0240).
 * Taking the node out would need a schema 2, an upgrade over every stored document and step,
 * and a new home for the name on the wire. Not drawing it needs none of that, so only the
 * page changes, here:
 *
 *  · The node is drawn as nothing: a node view with an empty, hidden box and no content hole,
 *    so the browser has no text to show, find, select or put a caret in.
 *  · The selection never rests in it. Whatever moves the selection (an arrow key, ⌘↑ or
 *    Ctrl+Home, the browser's own caret, an undo that remembers an old caret, a select-all
 *    from any door) is followed by one more step that puts any end of it that landed in the
 *    name at the writing's first position. Select all therefore selects the writing only, and
 *    typing over it leaves the name as it was.
 *
 * Renaming lives where the name is shown: a click on the name in the desk's bar, File ▸
 * Rename… and the palette turn the bar's name into a field, as Figma renames a file where
 * its name shows (`ProjectBar.tsx`); on a tablet or a phone the top bar's title becomes the
 * field (`a-document-menu-in-the-title.md`, row 2); the Navigator row's own Rename… renames
 * in the row (VS Code's Explorer, the Finder, Scrivener's binder).
 */
import { AllSelection, Plugin, TextSelection, type EditorState } from 'prosemirror-state'
import type { NodeView } from 'prosemirror-view'
import { selectTheWriting, writingStart } from '@/shared/canvas/keymap'

/**
 * The selection `state` should hold instead of its own, or null when it already keeps out
 * of the name. Exported for the tests: it is the whole rule.
 */
export function selectionOffTheName(state: EditorState): TextSelection | null {
  const { doc, selection } = state
  const first = doc.firstChild
  if (!first || first.type.name !== 'title') return null
  if (selection instanceof AllSelection) return selectTheWriting(doc)
  if (selection.from >= first.nodeSize) return null
  const start = writingStart(doc)
  const anchor = selection.anchor < start ? start : selection.anchor
  const head = selection.head < start ? start : selection.head
  return TextSelection.create(doc, anchor, head)
}

/** The name's node, drawn as an empty box nobody sees or reaches. */
function nameOffPageView(): NodeView {
  const dom = document.createElement('div')
  dom.hidden = true
  dom.contentEditable = 'false'
  return {
    dom,
    // The same node with a new name: nothing to draw, so the box stays.
    update: (node) => node.type.name === 'title',
    ignoreMutation: () => true,
    stopEvent: () => true,
  }
}

/**
 * The plugin: the name's node drawn as nothing, and the selection kept out of it. Every page
 * that draws a manuscript carries it: the canvas (`canvasPlugins`) and a past version's page
 * (`VersionLens.tsx`).
 */
export function titleOffPagePlugin(): Plugin {
  return new Plugin({
    appendTransaction(_transactions, _before, state) {
      const next = selectionOffTheName(state)
      return next ? state.tr.setSelection(next).setMeta('addToHistory', false) : null
    },
    props: {
      nodeViews: { title: nameOffPageView },
    },
  })
}
