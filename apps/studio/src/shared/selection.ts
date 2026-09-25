import { useEffect, useState } from 'react'

/**
 * The writer's current selection — "the words I have highlighted right now".
 *
 * One command needs this: Save this line. The awkward part is WHEN it is asked. Run
 * from the keyboard while writing, the selection is live and the answer is easy. Run
 * from a menu or the ⌘K palette, the writing surface has already lost focus by the
 * time the command runs — so a live read would answer "nothing" for a writer who can
 * still see their own highlight on screen.
 *
 * So this module keeps the LAST selection made in the writing surface, the way a text
 * editor's toolbar does. Two rules keep that memory honest:
 *
 *  1. Only the writing surface counts — a `<textarea>` (the section body) or the
 *     model-backed canvas (a contenteditable). One-line fields are ignored on purpose:
 *     a document title, a search box or the palette's own query is not a line you
 *     wrote, and must never be offered as one.
 *  2. It is remembered, never invented: with nothing ever selected the answer is the
 *     empty string, and the caller says so plainly instead of guessing.
 */

/** The last selection made inside the writing surface. */
let remembered = ''

/** Is this node part of the writing surface (a body textarea, or the canvas)? */
function isWritingSurface(node: Node | null): boolean {
  const el =
    node === null
      ? null
      : node.nodeType === Node.ELEMENT_NODE
        ? (node as Element)
        : node.parentElement
  if (!el) return false
  if (el instanceof HTMLTextAreaElement) return true
  return el.closest('[contenteditable="true"]') !== null
}

/** What is selected in the writing surface RIGHT NOW, or '' if that isn't where focus is. */
function liveSelection(): string {
  const active = document.activeElement
  // A textarea keeps its own selection range, which `window.getSelection()` does not
  // report in every browser — so ask the element itself.
  if (active instanceof HTMLTextAreaElement) {
    const { selectionStart, selectionEnd, value } = active
    if (selectionStart === null || selectionEnd === null) return ''
    return value.slice(selectionStart, selectionEnd)
  }
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed) return ''
  if (!isWritingSurface(selection.anchorNode)) return ''
  return selection.toString()
}

/**
 * Start remembering selections. Called once by the app shell; returns the function
 * that stops (so the effect can clean up after itself).
 *
 * `selectionchange` covers the canvas and, in current browsers, textareas too;
 * `keyup`/`mouseup` are the belt-and-braces for the textarea path in browsers that
 * only fire the event at the element. All three are passive listeners doing one
 * string read, so they cost nothing while typing.
 */
export function watchSelection(): () => void {
  const capture = () => {
    const text = liveSelection().trim()
    if (text.length > 0) remembered = text
  }
  document.addEventListener('selectionchange', capture)
  document.addEventListener('keyup', capture)
  document.addEventListener('mouseup', capture)
  return () => {
    document.removeEventListener('selectionchange', capture)
    document.removeEventListener('keyup', capture)
    document.removeEventListener('mouseup', capture)
  }
}

/**
 * The selected words: what is highlighted now, or the last thing that was. Returns ''
 * when the writer has never selected anything in the page — the caller must say so
 * rather than saving something they did not choose.
 */
export function selectedText(): string {
  const live = liveSelection().trim()
  if (live.length > 0) {
    remembered = live
    return live
  }
  return remembered
}

/**
 * Whether there are words to keep — the rule `selectedText` answers, as React state, so
 * Edit ▸ Save this line and Craft's own button can be greyed with their reason until
 * there are (ADR 0047). It re-renders only when the answer changes, which in practice
 * is once: the last selection is remembered.
 */
export function useHasSelectedText(): boolean {
  const [has, setHas] = useState(() => selectedText().length > 0)
  useEffect(() => {
    const check = () => setHas(selectedText().length > 0)
    document.addEventListener('selectionchange', check)
    document.addEventListener('keyup', check)
    document.addEventListener('mouseup', check)
    return () => {
      document.removeEventListener('selectionchange', check)
      document.removeEventListener('keyup', check)
      document.removeEventListener('mouseup', check)
    }
  }, [])
  return has
}
