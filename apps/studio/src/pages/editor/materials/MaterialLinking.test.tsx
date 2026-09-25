import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MaterialView } from './MaterialReader'

/**
 * ADR 0020's link-completion path, relocated (ADR 0040 Addendum, then its second
 * addendum): the dock card that used to hold this — a selection in its Notes box, then
 * a button — is gone with the rest of the dock's edit form (and, since the second
 * addendum, the dock's whole Materials section). The Notes box's SUCCESSOR is
 * `MaterialView`'s own body (the pane's own version of this same flow, now editable
 * too, is covered directly in `MaterialReader.test.tsx`, next to the rest of the pane's
 * own behaviour), so this file drives `MaterialView` the way this coverage always
 * meant to: select words in the body, complete the link, and land focus somewhere
 * sensible either way. Filed alongside `MaterialReader.tsx` now rather than one level
 * up, since it is entirely about that component.
 */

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
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
  // jsdom implements neither `scrollIntoView` at all — the completed/jumped-to link
  // row's own reveal calls it.
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
})

const NOOP = () => undefined

function mountView(overrides: Partial<Parameters<typeof MaterialView>[0]> = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const props = {
    material: { id: 'm', title: 'Interview', sources: [], body: 'a👩🏽‍💻 evidence' },
    onEdit: NOOP,
    passageLinks: [],
    markedPassages: [],
    keywordSuggestions: [],
    onMarkPassage: NOOP,
    onUnmarkPassage: NOOP,
    onInsertPassage: NOOP,
    insertUnavailableReason: null,
    documentWord: 'script',
    passageTarget: { sectionId: 's', start: 0, end: 10, quote: 'manuscript' },
    onCancelPassageTarget: NOOP,
    onLinkPassage: () => null,
    onJumpPassage: NOOP,
    onUnlinkPassage: NOOP,
    onReadBeside: NOOP,
    onAddSource: NOOP,
    onEditSource: NOOP,
    onRemoveSource: NOOP,
    onMoveSource: NOOP,
    focusToken: 0,
    besideOpen: false,
    ...overrides,
  }
  act(() => {
    root.render(<MaterialView {...props} />)
  })
  return { host, root }
}

describe('link completion moved to the material\'s own page (ADR 0020, ADR 0040 Addendum)', () => {
  it('enables the explicit link action only for a valid grapheme-safe selection, and passes it on', () => {
    const link = vi.fn()
    const { host, root } = mountView({ onLinkPassage: link })

    // The banner names the pending manuscript words — the SAME words, the SAME
    // sentence, the pane's own header banner uses (ADR 0031's one-voice rule).
    const banner = [...host.querySelectorAll('.mr-target p')].map((p) => p.textContent)
    expect(banner).toContain('Linking from the script')
    expect(banner.some((text) => text?.includes('manuscript'))).toBe(true)

    const textarea = host.querySelector<HTMLTextAreaElement>('.mr-text')!
    const button = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Link selection',
    )!
    expect(button.disabled).toBe(true)

    // A selection that splits the combining emoji sequence must not count.
    textarea.setSelectionRange(1, 2)
    act(() => {
      textarea.focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      textarea.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    expect(button.disabled).toBe(true)

    textarea.setSelectionRange(1, 8)
    act(() => {
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      textarea.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    expect(button.disabled).toBe(false)
    act(() => button.click())
    expect(link).toHaveBeenCalledWith('m', 1, 8)
    act(() => root.unmount())
  })

  it('focuses the newly created link\'s own row after successful completion', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)

    function Harness() {
      const [target, setTarget] = useState<{
        sectionId: string
        start: number
        end: number
        quote: string
      } | null>({ sectionId: 's', start: 0, end: 10, quote: 'manuscript' })
      const [links, setLinks] = useState<Parameters<typeof MaterialView>[0]['passageLinks']>([])
      return (
        <MaterialView
          material={{ id: 'm', title: 'Interview', sources: [], body: 'source evidence' }}
          documentWord="script"
          onEdit={NOOP}
          passageLinks={links}
          markedPassages={[]}
          keywordSuggestions={[]}
          onMarkPassage={NOOP}
          onUnmarkPassage={NOOP}
          onInsertPassage={NOOP}
          insertUnavailableReason={null}
          passageTarget={target}
          onCancelPassageTarget={NOOP}
          onAddSource={NOOP}
          onEditSource={NOOP}
          onRemoveSource={NOOP}
          onMoveSource={NOOP}
          onLinkPassage={(materialId, start, end) => {
            const link = {
              id: 'new-link',
              createdAt: '2026-08-13T00:00:00.000Z',
              material: { id: 'ma', materialId, start, end, quote: 'source', prefix: '', suffix: ' evidence', state: 'attached' as const },
              manuscript: { id: 'sa', sectionId: 's', start: 0, end: 10, quote: 'manuscript', prefix: '', suffix: ' words', state: 'attached' as const },
            }
            setLinks([link])
            setTarget(null)
            return link.id
          }}
          onJumpPassage={NOOP}
          onUnlinkPassage={NOOP}
          onReadBeside={NOOP}
          focusToken={0}
          besideOpen={false}
        />
      )
    }

    act(() => root.render(<Harness />))
    const textarea = host.querySelector<HTMLTextAreaElement>('.mr-text')!
    textarea.setSelectionRange(0, 6)
    act(() => {
      textarea.focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      textarea.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    act(() => {
      ;[...host.querySelectorAll<HTMLButtonElement>('button')]
        .find((b) => b.textContent === 'Link selection')!
        .click()
    })
    expect(document.activeElement?.closest('[data-passage-link-id]')?.getAttribute('data-passage-link-id')).toBe(
      'new-link',
    )
    act(() => root.unmount())
  })

  it('returns focus to the reading surface itself after Cancel dismisses the pending target', () => {
    const { host, root } = mountView()
    const textarea = host.querySelector<HTMLTextAreaElement>('.mr-text')!
    const cancel = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Cancel',
    )!
    act(() => cancel.click())
    expect(document.activeElement).toBe(textarea)
    act(() => root.unmount())
  })
})
