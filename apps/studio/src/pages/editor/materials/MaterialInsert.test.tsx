import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { markPassage, updateMaterial, type MarkedPassage, type StudioDocument } from '@katib/core'
import { MaterialView } from './MaterialReader'

/**
 * ADR 0230 piece three: the writer is reading a source and presses one control on a
 * passage; the words go into the writing carrying their citation. Two entry points, one
 * act — the row of a marked passage, and the words selected in the body right now — so
 * this drives both the way a writer does and reads back what each one asks for.
 *
 * WHAT THIS FILE CANNOT SHOW, said rather than faked: a greyed button's reason rides the
 * shared `Tooltip`, and a disabled button takes no focus (the same limit
 * `InspectorTab.test.tsx` already records), so the sentence is read here through a
 * hover, with the tooltip's own 400ms pause wound forward. The look of it on a real
 * screen is the walkthrough's to see.
 */

const NOW = '2026-09-11T00:00:00.000Z'
const BODY = 'rainfall fell by a third and the price of water doubled'
const MATERIAL = { id: 'm', title: 'Interview one', sources: [], body: BODY }
const NOOP = () => undefined
const NOWHERE = 'Put the cursor in the section that should receive the words.'

const doc = (): StudioDocument => ({
  id: 'd', title: 'T', formatId: 'long', status: 'draft', createdAt: NOW, updatedAt: NOW,
  materials: [MATERIAL],
  sections: [{ id: 's', title: 'Opening', body: 'x' }],
})

/** One real mark, made by the same core act the provider calls. */
const markOf = (keyword: string, start: number, end: number): MarkedPassage =>
  markPassage(doc(), 'm', start, end, keyword, {
    passageId: 'p', anchorId: 'a', now: NOW,
  }).markedPassages![0]!

/** The same mark after the source was retyped out from under it. */
const detachedMark = (): MarkedPassage =>
  updateMaterial(
    markPassage(doc(), 'm', 0, 8, 'Water', { passageId: 'p', anchorId: 'a', now: NOW }),
    'm',
    { body: 'Completely different.' },
  ).markedPassages![0]!

let host: HTMLDivElement
let root: ReturnType<typeof createRoot>

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
})

function render(overrides: Partial<Parameters<typeof MaterialView>[0]> = {}) {
  act(() => {
    root.render(
      <MaterialView
        material={MATERIAL}
        documentWord="script"
        onEdit={NOOP}
        passageLinks={[]}
        passageTarget={null}
        onCancelPassageTarget={NOOP}
        onLinkPassage={() => null}
        onJumpPassage={NOOP}
        onUnlinkPassage={NOOP}
        markedPassages={[]}
        keywordSuggestions={[]}
        onMarkPassage={NOOP}
        onUnmarkPassage={NOOP}
        onInsertPassage={NOOP}
        insertUnavailableReason={null}
        onReadBeside={NOOP}
        besideOpen={false}
        focusToken={0}
        onAddSource={NOOP}
        onEditSource={NOOP}
        onRemoveSource={NOOP}
        onMoveSource={NOOP}
        {...overrides}
      />,
    )
  })
}

const body = (): HTMLTextAreaElement => host.querySelector<HTMLTextAreaElement>('.mr-text')!

/** The insert button in the selection bar, beside `+ keyword`. */
const selectionInsert = (): HTMLButtonElement =>
  [...host.querySelectorAll<HTMLButtonElement>('.mr-mark-selection button')].find(
    (button) => button.textContent === 'Insert into the writing',
  )!

/** The insert button on a marked passage's own row. */
const rowInsert = (): HTMLButtonElement =>
  [...host.querySelectorAll<HTMLButtonElement>('.mr-mark__actions button')].find(
    (button) => button.textContent === 'Insert into the writing',
  )!

/** Select words in the body the way a writer does, and let the surface hear it. */
function select(start: number, end: number) {
  const field = body()
  field.setSelectionRange(start, end)
  act(() => {
    field.focus()
    document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
    field.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
  })
}

/** Hover a control and wait out the tooltip's own pause; returns what the bubble says. */
function hoverSays(el: Element): string | undefined {
  const event = new MouseEvent('pointerover', { bubbles: true, cancelable: true, relatedTarget: document.body })
  Object.defineProperty(event, 'pointerType', { value: 'mouse' })
  act(() => {
    el.dispatchEvent(event)
  })
  act(() => {
    vi.advanceTimersByTime(400)
  })
  return document.querySelector('.w-tooltip')?.textContent ?? undefined
}

describe('a source passage goes into the writing, cited (ADR 0230)', () => {
  it('offers nothing to insert until words are selected, then names the words in hand', () => {
    vi.useFakeTimers()
    render()
    expect(selectionInsert().disabled).toBe(true)
    expect(hoverSays(selectionInsert())).toBe('Select words in this source first.')
    select(0, 8)
    expect(selectionInsert().disabled).toBe(false)
    expect(selectionInsert().getAttribute('aria-label')).toBe('Insert “rainfall” into the writing')
  })

  it('passes the selected words’ own offsets, so the words that land are the words picked', () => {
    const insert = vi.fn()
    render({ onInsertPassage: insert })
    select(0, 24)
    act(() => selectionInsert().click())
    expect(insert).toHaveBeenCalledWith('m', 0, 24)
  })

  it('carries the same act on every marked passage’s row, without a selection', () => {
    const insert = vi.fn()
    render({ markedPassages: [markOf('Water', 0, 8)], onInsertPassage: insert })
    expect(rowInsert().disabled).toBe(false)
    expect(rowInsert().getAttribute('aria-label')).toBe('Insert “rainfall” into the writing')
    act(() => rowInsert().click())
    expect(insert).toHaveBeenCalledWith('m', 0, 8)
  })

  it('greys a passage whose words are no longer in the source, and says so', () => {
    vi.useFakeTimers()
    render({ markedPassages: [detachedMark()] })
    expect(rowInsert().disabled).toBe(true)
    expect(hoverSays(rowInsert())).toBe('These words are not in the source any more.')
  })

  it('greys both entry points when there is nowhere in the writing to put the words', () => {
    vi.useFakeTimers()
    render({ markedPassages: [markOf('Water', 0, 8)], insertUnavailableReason: NOWHERE })
    select(0, 8)
    expect(selectionInsert().disabled).toBe(true)
    expect(rowInsert().disabled).toBe(true)
    expect(hoverSays(rowInsert())).toBe(NOWHERE)
  })
})
