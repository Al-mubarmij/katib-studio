import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MaterialsTab } from './MaterialsTab'
import { type MaterialPassageLink } from '@katib/core'

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

describe('Material passage selection', () => {
  it('enables the explicit link action only for a valid grapheme-safe Notes selection', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const link = vi.fn()
    act(() => root.render(
      <MaterialsTab
        materials={[
          { id: 'm', title: 'Repeated', source: '', body: 'a👩🏽‍💻 evidence' },
          { id: 'm2', title: 'Repeated', source: '', body: 'other evidence' },
          { id: 'm3', title: '', source: '', body: 'blank evidence' },
          { id: 'm4', title: '   ', source: '', body: 'space blank evidence' },
        ]}
        onAdd={() => undefined} onEdit={() => undefined} onRemove={() => undefined}
        usage={{ materials: [], used: 0, unused: 0 }}
        links={[]} sections={[{ id: 's', title: 'One', body: 'manuscript words' }]}
        onJump={() => undefined} onUnlink={() => undefined}
        passageTarget={{ sectionId: 's', start: 0, end: 10, quote: 'manuscript' }}
        onLinkPassage={link}
      />,
    ))
    // The banner names the pending manuscript words. Its wording is now the one the
    // read-beside pane uses too, so a writer who started the link in one surface and
    // finishes it in the other is never told two different things (ADR 0031).
    const banner = [...host.querySelectorAll('.ed-material-passage-target p')].map((p) => p.textContent)
    expect(banner).toContain('Linking from the script')
    expect(banner).toContain('“manuscript”')
    expect([...host.querySelectorAll('button')].filter((item) => item.textContent === 'Cancel')).toHaveLength(1)
    const completionActions = [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Link selected source passage"]')]
    expect(completionActions).toHaveLength(4)
    expect(new Set(completionActions.map((item) => item.ariaLabel)).size).toBe(4)
    expect(completionActions.map((item) => item.ariaLabel)).toEqual([
      expect.stringContaining('Material 1: Repeated'),
      expect.stringContaining('Material 2: Repeated'),
      expect.stringContaining('Material 3: Untitled material'),
      expect.stringContaining('Material 4: Untitled material'),
    ])
    const textarea = host.querySelector('textarea')!
    const button = completionActions[0]!
    expect(button.disabled).toBe(true)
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

  it('focuses the newly created exact-link row after successful completion', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)

    function Harness() {
      const [target, setTarget] = useState<{ sectionId: string; start: number; end: number; quote: string } | null>({
        sectionId: 's', start: 0, end: 10, quote: 'manuscript',
      })
      const [links, setLinks] = useState<MaterialPassageLink[]>([])
      return <MaterialsTab
        materials={[{ id: 'm', title: 'Interview', source: '', body: 'source evidence' }]}
        onAdd={() => undefined} onEdit={() => undefined} onRemove={() => undefined}
        usage={{ materials: [], used: 0, unused: 0 }}
        links={[]} sections={[{ id: 's', title: 'One', body: 'manuscript words' }]}
        onJump={() => undefined} onUnlink={() => undefined}
        passageTarget={target}
        passageLinks={links}
        onLinkPassage={(materialId, start, end) => {
          const link: MaterialPassageLink = {
            id: 'new-link', createdAt: '2026-08-13T00:00:00.000Z',
            material: { id: 'ma', materialId, start, end, quote: 'source', prefix: '', suffix: ' evidence', state: 'attached' },
            manuscript: { id: 'sa', sectionId: 's', start: 0, end: 10, quote: 'manuscript', prefix: '', suffix: ' words', state: 'attached' },
          }
          setLinks([link])
          setTarget(null)
          return link.id
        }}
      />
    }

    act(() => root.render(<Harness />))
    const textarea = host.querySelector('textarea')!
    textarea.setSelectionRange(0, 6)
    act(() => {
      textarea.focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      textarea.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    act(() => host.querySelector<HTMLButtonElement>('[aria-label^="Link selected source passage"]')!.click())
    expect(document.activeElement?.closest('[data-passage-link-id]')?.getAttribute('data-passage-link-id')).toBe('new-link')
    act(() => root.unmount())
  })

  it('returns focus to Add material after Cancel dismisses the pending target', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)

    function Harness() {
      const [target, setTarget] = useState<{ sectionId: string; start: number; end: number; quote: string } | null>({
        sectionId: 's', start: 0, end: 10, quote: 'manuscript',
      })
      return <MaterialsTab
        materials={[{ id: 'm', title: '', source: '', body: 'source evidence' }]}
        onAdd={() => undefined} onEdit={() => undefined} onRemove={() => undefined}
        usage={{ materials: [], used: 0, unused: 0 }}
        links={[]} sections={[{ id: 's', title: 'One', body: 'manuscript words' }]}
        onJump={() => undefined} onUnlink={() => undefined}
        passageTarget={target}
        onCancelPassageTarget={() => setTarget(null)}
      />
    }

    act(() => root.render(<Harness />))
    act(() => [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Cancel')!.click())
    expect(document.activeElement).toBe(host.querySelector('.ed-materials-add'))
    act(() => root.unmount())
  })
})
