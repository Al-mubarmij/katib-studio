/**
 * `CoWritingWindow` (ADR 0235, T1-4) — the writer's own two rendered states, against a
 * REAL `CoWritingHostProvider`/`useCoWritingHost` (nothing about React state or the
 * hook's own lifecycle is faked); only the engine's `hostCoWriting` factory is a fake
 * session, the same idiom `GuestApp.test.tsx` already uses for `joinCoWriting` on the
 * guest's side.
 *
 * `StudioProvider` is real too (an in-memory repository), because `CoWritingWindow`
 * reads `useStudio().showNotice` for "Invitation copied." — the same reuse
 * `PreferencesWindow.test.tsx` already relies on for the same reason.
 */
import { act, useEffect } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EditorView } from 'prosemirror-view'
import type { DocumentRepository, DocumentSummary, StudioDocument } from '@katib/core'
import { useStudio, StudioProvider } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { CoWritingHostProvider, useCoWritingHostContext } from '@/features/cowriting/react/CoWritingHostContext'
import { FakeCoWritingSession, liveSnapshot, person } from '@/features/cowriting/react/fakeCoWritingSession'
import { CoWritingWindow } from './CoWritingWindow'
import type * as SessionModule from '@/features/cowriting/session'

vi.mock('@/features/cowriting/session', async (importOriginal) => {
  const actual = await importOriginal<typeof SessionModule>()
  return { ...actual, hostCoWriting: vi.fn() }
})
import * as sessionModule from '@/features/cowriting/session'
const hostCoWriting = vi.mocked(sessionModule.hostCoWriting)

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([])
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  hostCoWriting.mockReset()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.restoreAllMocks()
})

/**
 * Stands in for `ProseCanvas.tsx` telling the host a live view exists — the real
 * precondition `useCoWritingHost.ts`'s own `start()` checks before it does anything.
 *
 * Depends on `onViewReady` ITSELF (stable — `useCoWritingHost.ts` wraps it in
 * `useCallback(..., [end])` with a fully stable `end`), never on the whole `host`
 * object, which is a fresh literal every render of `CoWritingHostProvider`: keying the
 * effect on `host` would re-fire on every state change inside the hook (starting,
 * ending) and call `onViewReady(null)` — which itself calls `end()` — the instant a
 * session started, immediately ending it again. `ProseCanvas.tsx` cannot make this
 * mistake because it calls `onViewReady` from a mount-keyed ref effect, never a plain
 * `[host]` dependency; this spy has to be equally careful to test the real contract.
 */
function ViewReadySpy() {
  const { onViewReady } = useCoWritingHostContext()
  useEffect(() => {
    onViewReady({} as EditorView)
    return () => onViewReady(null)
  }, [onViewReady])
  return null
}

/** The notice slot is a prop everywhere it renders (`NoticeToast.tsx`) — this test only
 *  needs to see what `showNotice` was called with, not re-test that renderer. */
function NoticeSpy() {
  const { notice } = useStudio()
  return <div data-testid="notice">{notice?.text ?? ''}</div>
}

function mount() {
  root = createRoot(container)
  act(() =>
    root!.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments() })}>
        <CoWritingHostProvider documentId="doc-1">
          <ViewReadySpy />
          <NoticeSpy />
          <CoWritingWindow open onClose={() => {}} />
        </CoWritingHostProvider>
      </StudioProvider>,
    ),
  )
}

function typeName(name: string) {
  const input = container.querySelector('input[type="text"]')!
  Object.defineProperty(input, 'value', { value: name, configurable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

async function submit() {
  const form = container.querySelector('form')!
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('CoWritingWindow — before a session exists', () => {
  it('shows the name field and Start, and nothing about a session', () => {
    mount()
    expect(container.querySelector('label')?.textContent).toBe('Your name')
    expect([...container.querySelectorAll('button')].some((b) => b.textContent === 'Start')).toBe(true)
    expect(container.querySelector('[aria-label="The invitation"]')).toBeNull()
    expect(container.querySelector('.cowriting-people')).toBeNull()
  })

  it('starts the session with the typed name once a view exists', async () => {
    const fake = new FakeCoWritingSession({
      role: 'host',
      link: 'https://app.katibstudio.com/?together=abc#key',
      snapshot: liveSnapshot([person({ peer: 'me', name: 'Amina', isYou: true })]),
    })
    hostCoWriting.mockResolvedValue(fake)
    mount()
    typeName('Amina')
    await submit()

    expect(hostCoWriting).toHaveBeenCalledTimes(1)
    expect(hostCoWriting.mock.calls[0]![0]).toMatchObject({ name: 'Amina' })
    expect(fake.attachedViews).toHaveLength(1)
  })
})

describe('CoWritingWindow — while a session is live', () => {
  async function mountLive() {
    const fake = new FakeCoWritingSession({
      role: 'host',
      link: 'https://app.katibstudio.com/?together=abc#key',
      snapshot: liveSnapshot([
        person({ peer: 'me', name: 'Amina', isYou: true }),
        person({ peer: 'them', name: 'Yusuf', colorIndex: 3 }),
      ]),
    })
    hostCoWriting.mockResolvedValue(fake)
    mount()
    typeName('Amina')
    await submit()
    return fake
  }

  it('shows the invitation, the sentence, the people here (swatch and name) and End for everyone', async () => {
    await mountLive()

    expect((container.querySelector('[aria-label="The invitation"]') as HTMLInputElement)?.value).toBe(
      'https://app.katibstudio.com/?together=abc#key',
    )
    expect(container.textContent).toContain(
      'Anyone who has this invitation can write on this page until you end it.',
    )
    const people = [...container.querySelectorAll('.cowriting-person')]
    expect(people).toHaveLength(2)
    expect(container.querySelector('.cowriting-swatch[data-color-index="3"]')).not.toBeNull()
    expect(container.textContent).toContain('Amina (you)')
    expect(container.textContent).toContain('Yusuf')
    expect([...container.querySelectorAll('button')].some((b) => b.textContent === 'End for everyone')).toBe(true)
    // The before-state form is gone.
    expect(container.querySelector('label')).toBeNull()
  })

  it('Copy invitation copies the link and reports it through the notice API', async () => {
    const fake = await mountLive()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

    const copy = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Copy invitation')!
    await act(async () => {
      copy.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await Promise.resolve()
    })

    expect(writeText).toHaveBeenCalledWith(fake.link)
    expect(container.querySelector('[data-testid="notice"]')?.textContent).toBe('Invitation copied.')
  })

  it('End for everyone ends the session and returns to the SAME before state', async () => {
    const fake = await mountLive()
    const end = [...container.querySelectorAll('button')].find((b) => b.textContent === 'End for everyone')!
    void act(() => end.dispatchEvent(new MouseEvent('click', { bubbles: true })))

    expect(fake.endCount).toBe(1)
    expect(fake.detachCount).toBe(1)
    // "After" draws nothing of its own (T1-4 brief) — back to the exact before markup.
    expect(container.querySelector('label')?.textContent).toBe('Your name')
    expect(container.querySelector('[aria-label="The invitation"]')).toBeNull()
    expect(container.querySelector('[data-testid="notice"]')?.textContent).toBe('Writing together ended.')
  })
})
