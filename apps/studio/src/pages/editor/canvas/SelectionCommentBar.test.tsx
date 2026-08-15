/**
 * The contextual "Add comment" button, on its own (ADR 0019).
 *
 * The where-it-floats is the browser's geometry and is checked in a live walkthrough; what
 * a unit can pin is the contract: a discoverable, labelled button appears when there is a
 * selection to anchor to, it starts the comment through the one shared handler, it keeps
 * the selection alive by swallowing its own mousedown, and it shows nothing at all when
 * there is no valid selection.
 */
import { act, createRef } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SelectionCommentBar } from './SelectionCommentBar'
import { type SelectionRect } from './useProseCanvas'

const RECT: SelectionRect = { top: 100, bottom: 120, left: 200, right: 260 }

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

function render(props: {
  getRect: () => SelectionRect | null
  onAddComment?: () => void
}) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const scrollRef = createRef<HTMLDivElement>()
  act(() =>
    root.render(
      <SelectionCommentBar
        token="a:2:6"
        getRect={props.getRect}
        scrollRef={scrollRef}
        onAddComment={props.onAddComment ?? (() => undefined)}
      />,
    ),
  )
  return { root }
}

describe('the contextual Add comment button', () => {
  it('raises a labelled button over a valid selection and starts the comment on click', () => {
    const onAddComment = vi.fn()
    const { root } = render({ getRect: () => RECT, onAddComment })

    const button = document.body.querySelector<HTMLButtonElement>('.pc-comment-bar-btn')
    expect(button).not.toBeNull()
    expect(button?.getAttribute('aria-label')).toBe('Add comment')
    expect(button?.textContent).toContain('Add comment')

    act(() => button!.click())
    expect(onAddComment).toHaveBeenCalledTimes(1)
    act(() => root.unmount())
  })

  it('keeps the selection alive by swallowing the button’s mousedown', () => {
    const { root } = render({ getRect: () => RECT })
    const button = document.body.querySelector<HTMLButtonElement>('.pc-comment-bar-btn')!

    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    act(() => {
      button.dispatchEvent(event)
    })
    expect(event.defaultPrevented).toBe(true)
    act(() => root.unmount())
  })

  it('shows nothing when there is no valid selection to anchor to', () => {
    const { root } = render({ getRect: () => null })
    expect(document.body.querySelector('.pc-comment-bar-btn')).toBeNull()
    act(() => root.unmount())
  })
})
