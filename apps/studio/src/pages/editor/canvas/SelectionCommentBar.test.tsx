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
import { TEXT_MARK_KINDS, type TextMarkKind } from '@katib/core'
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
  screenNoteLabels?: { onScreenText: string; quoteCard: string; shotList: string }
  onAddShotRow?: () => void
  unavailableReason?: string
  onToggleMark?: (kind: TextMarkKind, value?: string) => void
  activeMarks?: readonly { kind: TextMarkKind; value?: string }[]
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
        onAddShotRow={props.onAddShotRow}
        screenNoteLabels={props.screenNoteLabels}
        unavailableReason={props.unavailableReason}
        onToggleMark={props.onToggleMark}
        activeMarks={props.activeMarks}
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
    for (const button of buttons) {
      // ADR 0047 §2: `aria-disabled`, NEVER the native attribute. These three used the
      // attribute until F5's walkthrough, which meant they took no pointer events and
      // so could never show the reason they were greyed.
      expect(button.getAttribute('aria-disabled')).toBe('true')
      expect(button.disabled).toBe(false)
      // The reason is reachable from the control itself, not only from the note below.
      expect(button.title).toBe(REASON)
    }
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
    const live = document.body.querySelector<HTMLButtonElement>('.pc-comment-bar-btn')
    expect(live?.disabled).toBe(false)
    expect(live?.getAttribute('aria-disabled')).toBeNull()
    // A live control carries no reason — the tooltip must not claim one.
    expect(live?.title).toBe('')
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
      onAddShotRow: () => undefined,
      screenNoteLabels: { onScreenText: 'On-screen text', quoteCard: 'Quote card', shotList: 'Shot list' },
    })
    expect(labels()).toEqual(['Add comment', 'On-screen text', 'Quote card', 'Shot list'])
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

/**
 * THE FORMATTING ROW (ADR 0035 §7) — Bear's and Ulysses' shape, on the bar this studio
 * already had. What a unit can pin is the contract: all five kinds, the selection kept
 * alive, a swatch list for the two valued ones, and — the one that matters — the row
 * staying LIVE on a selection the three anchored actions cannot take.
 */
describe('the formatting row on the selection bar', () => {
  it('offers all six kinds, in the one declared order', () => {
    render({ getRect: () => RECT, onToggleMark: () => undefined })
    const faces = [...document.querySelectorAll('.pc-format-btn')].map((el) =>
      el.getAttribute('aria-label'),
    )
    expect(faces).toEqual(['Bold', 'Italic', 'Underline', 'Strikethrough', 'Highlight', 'Text colour'])
    expect(faces).toHaveLength(TEXT_MARK_KINDS.length)
  })

  it('fires the plain kinds straight away, and keeps the writer’s selection', () => {
    const onToggleMark = vi.fn()
    render({ getRect: () => RECT, onToggleMark })
    const bold = document.querySelector<HTMLButtonElement>('.pc-format-btn--bold')!
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    act(() => { bold.dispatchEvent(down) })
    expect(down.defaultPrevented).toBe(true)
    act(() => bold.click())
    // The plain kinds carry no swatch, so the value they act with is `undefined`.
    expect(onToggleMark).toHaveBeenCalledWith('bold', undefined)
  })

  it('offers the NAMED swatch grid from the split button\'s caret half (F5; ADR 0048 addendum)', () => {
    const onToggleMark = vi.fn()
    render({ getRect: () => RECT, onToggleMark })
    // The wide half applies the pack's default straight away — Word's and Docs' own
    // split button. The grid is what the ▾ half is for.
    const caret = [...document.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.getAttribute('aria-label') === 'Choose a highlight colour',
    )!
    act(() => caret.click())
    expect(onToggleMark).not.toHaveBeenCalled()
    // A grid of CHIPS, each named by its accessible name/tooltip — not a text row (the
    // standard shape, per the audit: Word/CKEditor/TinyMCE all name a swatch this way).
    const swatches = [...document.querySelectorAll<HTMLButtonElement>('.pc-swatch')]
    expect(swatches.map((el) => el.getAttribute('aria-label'))).toEqual([
      'Green',
      'Blue',
      'Teal',
      'Purple',
    ])
    expect(swatches.every((el) => el.querySelector('.pc-swatch-chip'))).toBe(true)
    act(() => swatches[0]!.click())
    expect(onToggleMark).toHaveBeenCalledWith('highlight', 'green')
  })

  it('draws a mark that covers the whole selection as pressed', () => {
    render({ getRect: () => RECT, onToggleMark: () => undefined, activeMarks: [{ kind: 'bold' }] })
    expect(
      document.querySelector('.pc-format-btn--bold')?.getAttribute('aria-pressed'),
    ).toBe('true')
    expect(
      document.querySelector('.pc-format-btn--italic')?.getAttribute('aria-pressed'),
    ).toBe('false')
  })

  it('stays LIVE over a cross-section selection while the three anchored actions grey', () => {
    // The whole point of the separation: a formatting mark is not anchored — each section
    // keeps its own spans over its own string — so a boundary has nothing to break.
    render({
      getRect: () => RECT,
      onToggleMark: () => undefined,
      onAddOnScreenText: () => undefined,
      onAddQuoteCard: () => undefined,
      unavailableReason: 'These need words inside one section.',
    })
    expect(
      [...document.querySelectorAll<HTMLButtonElement>('.pc-comment-bar-btn')].every(
        (el) => el.getAttribute('aria-disabled') === 'true' && !el.disabled,
      ),
    ).toBe(true)
    expect(
      [...document.querySelectorAll<HTMLButtonElement>('.pc-format-btn')].some(
        (el) => el.disabled || el.getAttribute('aria-disabled') === 'true',
      ),
    ).toBe(false)
  })

  it('is absent entirely when the canvas offers no formatting route', () => {
    render({ getRect: () => RECT })
    expect(document.querySelector('.pc-format-row')).toBeNull()
  })
})
