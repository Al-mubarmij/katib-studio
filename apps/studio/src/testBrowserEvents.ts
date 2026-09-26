import { act } from 'react'

/**
 * EVENTS THE WAY A BROWSER SENDS THEM, for a component test.
 *
 * `element.click()` is one `click` event and nothing else, and a keydown built with only
 * a `key` has a `keyCode` of 0. A browser sends neither. A press is `mousedown`, then
 * `mouseup`, then `click`, each with the pointer's coordinates, and the `mousedown` moves
 * focus unless something prevents it; a keydown carries the legacy `keyCode` beside its
 * `key`, and ProseMirror claims Escape and Enter by that code. A surface that listens on
 * `mousedown` (a menu that closes on a press outside it, a kebab that keeps the keyboard's
 * place) or reads `keyCode` passes a test of the short form and fails in the browser, so
 * a test sends the long form, from here.
 *
 * The selection is the browser's to report, so a press ends with `selectionchange`.
 */

/** What a press can land on and take focus: the elements a browser focuses on mousedown. */
const FOCUSABLE =
  '[tabindex], button, a[href], input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]'

interface PressAt {
  clientX?: number
  clientY?: number
  metaKey?: boolean
  shiftKey?: boolean
}

function press(element: Element, detail: number, at: PressAt): void {
  const init = {
    bubbles: true,
    cancelable: true,
    button: 0,
    detail,
    clientX: at.clientX ?? 120,
    clientY: at.clientY ?? 450,
    metaKey: at.metaKey ?? false,
    shiftKey: at.shiftKey ?? false,
  }
  const down = new MouseEvent('mousedown', init)
  act(() => {
    element.dispatchEvent(down)
  })
  if (!down.defaultPrevented) {
    act(() => {
      element.closest<HTMLElement>(FOCUSABLE)?.focus()
    })
  }
  act(() => {
    element.dispatchEvent(new MouseEvent('mouseup', init))
    element.dispatchEvent(new MouseEvent('click', init))
  })
  act(() => {
    document.dispatchEvent(new Event('selectionchange'))
  })
}

/** One press of the primary button: mousedown, focus unless prevented, mouseup, click. */
export function browserClick(element: Element | null | undefined, at: PressAt = {}): void {
  if (!element) throw new Error('nothing to click')
  press(element, 1, at)
}

/** Two presses, then `dblclick`: the order a browser sends a double-click in. */
export function browserDoubleClick(element: Element | null | undefined, at: PressAt = {}): void {
  if (!element) throw new Error('nothing to double-click')
  press(element, 1, at)
  press(element, 2, at)
  act(() => {
    element.dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        button: 0,
        detail: 2,
        clientX: at.clientX ?? 120,
        clientY: at.clientY ?? 450,
      }),
    )
  })
}

/** The legacy codes a browser still sends beside `key`. */
const KEY_CODES: Record<string, number> = {
  Backspace: 8,
  Tab: 9,
  Enter: 13,
  Escape: 27,
  ' ': 32,
  End: 35,
  Home: 36,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Delete: 46,
}

const codeOf = (key: string): string =>
  key === ' ' ? 'Space' : key.length === 1 ? `Key${key.toUpperCase()}` : key

/** A key pressed on an element: keydown with its `keyCode`, then keyup. */
export function pressKey(
  element: Element | null | undefined,
  key: string,
  modifiers: { shiftKey?: boolean; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean } = {},
): KeyboardEvent {
  if (!element) throw new Error('nothing to press a key on')
  const keyCode = KEY_CODES[key] ?? key.toUpperCase().charCodeAt(0)
  const init = { key, code: codeOf(key), keyCode, which: keyCode, bubbles: true, cancelable: true, ...modifiers }
  const down = new KeyboardEvent('keydown', init)
  act(() => {
    element.dispatchEvent(down)
  })
  act(() => {
    element.dispatchEvent(new KeyboardEvent('keyup', init))
  })
  return down
}

/**
 * A file dragged in from the computer, one event of the drag as a browser sends it:
 * jsdom has no `DataTransfer`, so the event carries the parts a page reads. `types` says
 * what is carried ("Files" for files from the computer). A browser keeps the files
 * themselves unreadable until the drop, so `files` is empty on every event but `drop`,
 * and a page that reads them on `dragover` fails here as it would in the browser.
 */
export function dropFiles(
  element: Element | null | undefined,
  files: readonly File[],
  type: 'dragenter' | 'dragover' | 'dragleave' | 'drop',
  types: readonly string[] = ['Files'],
): Event {
  if (!element) throw new Error('nothing to drag over')
  const event = new MouseEvent(type, { bubbles: true, cancelable: type !== 'dragleave', clientX: 120, clientY: 450 })
  Object.defineProperty(event, 'dataTransfer', {
    value: { types, files: type === 'drop' ? files : [], dropEffect: 'none', effectAllowed: 'all' },
  })
  act(() => {
    element.dispatchEvent(event)
  })
  return event
}
