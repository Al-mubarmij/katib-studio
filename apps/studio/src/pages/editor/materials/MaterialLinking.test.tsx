import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lazyViewReady } from '@/testLazyReady'
import { MaterialView } from './MaterialReader'
import { selectInPage } from './pageText'

/**
 * ADR 0020's link-completion path on the material's own page. The body is a rendered
 * page since ADR 0244 §3, not a `<textarea>`: a selection in it is a DOM range, turned
 * into offsets into `material.body` by `pageText.ts`, by the grapheme rule the text box
 * used. This file drives `MaterialView` the way a writer does: select words in the body,
 * complete the link, and land focus somewhere sensible either way.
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

/** Select words in the page the way a mouse or the keyboard does: a DOM range, then the event. */
function select(page: HTMLElement, start: number, end: number): void {
  act(() => {
    selectInPage(page, start, end)
    document.dispatchEvent(new Event('selectionchange'))
  })
}
const pageIn = (host: HTMLElement): HTMLElement => host.querySelector<HTMLElement>('.mr-page')!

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
    onAddSource: NOOP,
    onEditSource: NOOP,
    onRemoveSource: NOOP,
    onMoveSource: NOOP,
    onRemove: NOOP,
    fileActs: { open: NOOP, download: NOOP, replace: NOOP },
    focusToken: 0,
    ...overrides,
  }
  act(() => {
    root.render(<MaterialView {...props} />)
  })
  return { host, root }
}

describe('link completion moved to the material\'s own page (ADR 0020, ADR 0040 Addendum)', () => {
  it('enables the explicit link action only for a valid grapheme-safe selection, and passes it on', async () => {
    const link = vi.fn()
    const { host, root } = mountView({ onLinkPassage: link })
    // The band is fetched the first time it shows (`actsOnWords.tsx`).
    await lazyViewReady(() => host, '.mr-target')

    // The banner names the pending manuscript words — the SAME words, the SAME
    // sentence, the pane's own header banner uses (ADR 0031's one-voice rule).
    const banner = [...host.querySelectorAll('.mr-target p')].map((p) => p.textContent)
    expect(banner).toContain('Linking from the script')
    expect(banner.some((text) => text?.includes('manuscript'))).toBe(true)

    const page = pageIn(host)
    // A page, not a text box (ADR 0244 §3).
    expect(host.querySelector('textarea')).toBeNull()
    expect(page.getAttribute('role')).toBe('textbox')
    expect(page.getAttribute('aria-readonly')).toBe('true')
    const button = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Link selection',
    )!
    expect(button.disabled).toBe(true)

    // A selection that splits the combining emoji sequence must not count.
    select(page, 1, 2)
    expect(button.disabled).toBe(true)

    select(page, 1, 8)
    expect(button.disabled).toBe(false)
    act(() => button.click())
    expect(link).toHaveBeenCalledWith('m', 1, 8)
    act(() => root.unmount())
  })

  it('focuses the newly created link\'s own row after successful completion', async () => {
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
          onRemove={NOOP}
          fileActs={{ open: NOOP, download: NOOP, replace: NOOP }}
          focusToken={0}
        />
      )
    }

    act(() => root.render(<Harness />))
    await lazyViewReady(() => host, '.mr-target')
    select(pageIn(host), 0, 6)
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

  it('returns focus to the reading surface itself after Cancel dismisses the pending target', async () => {
    const { host, root } = mountView()
    await lazyViewReady(() => host, '.mr-target')
    const page = pageIn(host)
    const cancel = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Cancel',
    )!
    act(() => cancel.click())
    expect(document.activeElement).toBe(page)
    act(() => root.unmount())
  })
})
