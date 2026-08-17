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
import {
  LONG_VIDEO_DELIVERABLES_PROFILE,
  deliverableNodeFor,
  screenNoteSpecFor,
} from '@katib/packs'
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
  onAddOnScreenText?: () => void
  onAddQuoteCard?: () => void
  screenNoteLabels?: { onScreenText: string; quoteCard: string }
  unavailableReason?: string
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
        onAddOnScreenText={props.onAddOnScreenText}
        onAddQuoteCard={props.onAddQuoteCard}
        screenNoteLabels={props.screenNoteLabels}
        unavailableReason={props.unavailableReason}
      />,
    ),
  )
  return { root }
}

/** The text on every button in the bar, in order. */
function labels(): string[] {
  return [...document.body.querySelectorAll('.pc-comment-bar-btn')].map(
    (button) => button.textContent?.trim() ?? '',
  )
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

/**
 * A SELECTION THAT REACHES TOO FAR (N1, QA 4).
 *
 * Selecting across a section break produced no bar at all — no button, no disabled
 * state, no word of explanation — so the writer simply got nothing and no way to know
 * why. All three actions are single-Section by their own models (ADR 0019/0025), and the
 * command registry's own rule for a command that does not apply is that it is GREYED,
 * never hidden. The bar now follows it.
 */
describe('a selection that crosses a section break', () => {
  const REASON = 'These need words inside one section — this selection crosses a section break.'

  it('still shows the bar, with every action greyed and one sentence saying why', () => {
    const { root } = render({
      getRect: () => RECT,
      onAddOnScreenText: () => undefined,
      onAddQuoteCard: () => undefined,
      unavailableReason: REASON,
    })
    const buttons = [...document.body.querySelectorAll<HTMLButtonElement>('.pc-comment-bar-btn')]
    expect(buttons).toHaveLength(3)
    expect(buttons.every((button) => button.disabled)).toBe(true)
    expect(document.body.querySelector('.pc-comment-bar-why')?.textContent).toBe(REASON)
    act(() => root.unmount())
  })

  it('cannot start anything while it says so', () => {
    const onAddComment = vi.fn()
    const { root } = render({ getRect: () => RECT, onAddComment, unavailableReason: REASON })
    act(() => document.body.querySelector<HTMLButtonElement>('.pc-comment-bar-btn')!.click())
    expect(onAddComment).not.toHaveBeenCalled()
    act(() => root.unmount())
  })

  it('says nothing at all when the selection is a usable one', () => {
    const { root } = render({ getRect: () => RECT })
    expect(document.body.querySelector('.pc-comment-bar-why')).toBeNull()
    expect(document.body.querySelector<HTMLButtonElement>('.pc-comment-bar-btn')?.disabled).toBe(false)
    act(() => root.unmount())
  })
})

/**
 * The bar is one of four doors onto the same two commands (Edit menu, palette, tree row,
 * this). The walkthrough of 2026-08-16 found it was the only one calling on-screen text
 * "Lower third" — the pack's word for one KIND of screen note — while the menu row, the
 * tree row and the view it lands in all say "On-screen text". One command must not be
 * spelled two ways depending on which door was used.
 */
describe('the on-screen-text and quote-card buttons', () => {
  it('names each action with the pack’s label for it', () => {
    const { root } = render({
      getRect: () => RECT,
      onAddOnScreenText: () => undefined,
      onAddQuoteCard: () => undefined,
      screenNoteLabels: { onScreenText: 'On-screen text', quoteCard: 'Quote card' },
    })
    expect(labels()).toEqual(['Add comment', 'On-screen text', 'Quote card'])
    act(() => root.unmount())
  })

  it('falls back to the same words when the project type declares no deliverables', () => {
    const { root } = render({
      getRect: () => RECT,
      onAddOnScreenText: () => undefined,
      onAddQuoteCard: () => undefined,
    })
    expect(labels()).toEqual(['Add comment', 'On-screen text', 'Quote card'])
    act(() => root.unmount())
  })

  it('takes its word from the node it opens, which is the word the tree row uses', () => {
    // The pack keeps a category and a kind apart on purpose: the NODE (and so the tree
    // row, the view heading and the Edit menu row) is "On-screen text", while "Lower
    // third" stays the pack's vocabulary for one KIND of screen note — the Editor-handoff
    // page prints its script cue, and the deliverable's help text uses it descriptively.
    // The bar names the action, so it takes the node's word.
    expect(deliverableNodeFor(LONG_VIDEO_DELIVERABLES_PROFILE, 'deliverable.on-screen-text')?.label).toBe(
      'On-screen text',
    )
    expect(screenNoteSpecFor(LONG_VIDEO_DELIVERABLES_PROFILE, 'lower-third')?.label).toBe('Lower third')
  })

  it('runs the same command the Edit menu row does', () => {
    const onAddOnScreenText = vi.fn()
    const { root } = render({ getRect: () => RECT, onAddOnScreenText })
    const button = [...document.body.querySelectorAll<HTMLButtonElement>('.pc-comment-bar-btn')].find(
      (candidate) => candidate.textContent?.trim() === 'On-screen text',
    )
    expect(button).toBeDefined()
    act(() => button!.click())
    expect(onAddOnScreenText).toHaveBeenCalledTimes(1)
    act(() => root.unmount())
  })
})
