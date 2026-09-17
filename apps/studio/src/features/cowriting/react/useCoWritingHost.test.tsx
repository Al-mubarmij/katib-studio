/**
 * The writer's own side of a session (T1-3b, ADR 0235): `start` attaches the engine to
 * the live view exactly once, `end` detaches, leaving the document (or losing its view)
 * ends whatever was running on it. `../session` is mocked throughout — the engine
 * (T1-3a) is a sibling unit and does not exist yet — against `FakeCoWritingSession`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import type { EditorView } from 'prosemirror-view'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCoWritingHost, type CoWritingHost } from './useCoWritingHost'
import { FakeCoWritingSession } from './fakeCoWritingSession'

vi.mock('@/features/cowriting/session', () => ({ hostCoWriting: vi.fn() }))
import * as sessionModule from '../session'
const hostCoWriting = vi.mocked(sessionModule.hostCoWriting)

const FAKE_VIEW_A = { id: 'view-a' } as unknown as EditorView
const FAKE_VIEW_B = { id: 'view-b' } as unknown as EditorView

let container: HTMLDivElement
let root: Root | null = null
const holder: { current: CoWritingHost | null } = { current: null }

function Harness({ documentId }: { documentId: string | null }) {
  holder.current = useCoWritingHost({ documentId })
  return null
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  hostCoWriting.mockReset()
  holder.current = null
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(documentId: string | null = 'doc-1') {
  root = createRoot(container)
  act(() => root!.render(<Harness documentId={documentId} />))
}

describe('start', () => {
  it('attaches the engine to the live view exactly once', async () => {
    const fake = new FakeCoWritingSession({ role: 'host', link: 'https://app/…' })
    hostCoWriting.mockResolvedValue(fake)
    mount()
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))

    await act(async () => {
      await holder.current!.start('Amina')
    })

    expect(fake.attachedViews).toEqual([FAKE_VIEW_A])
    expect(holder.current!.link).toBe('https://app/…')
  })

  it('refuses with no open document — nothing to attach to', async () => {
    mount()
    await expect(holder.current!.start('Amina')).rejects.toThrow(/no open document/i)
    expect(hostCoWriting).not.toHaveBeenCalled()
  })

  it('a second `start` while one is already running does not call the engine twice', async () => {
    const fake = new FakeCoWritingSession({ role: 'host' })
    let resolveHost!: (session: FakeCoWritingSession) => void
    hostCoWriting.mockReturnValue(
      new Promise((resolve) => {
        resolveHost = resolve
      }),
    )
    mount()
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))

    const first = holder.current!.start('Amina')
    const second = holder.current!.start('Amina')
    resolveHost(fake)
    await act(async () => {
      await Promise.all([first, second])
    })

    expect(hostCoWriting).toHaveBeenCalledTimes(1)
    expect(fake.attachedViews).toEqual([FAKE_VIEW_A])
  })
})

describe('end', () => {
  it('detaches and clears the snapshot', async () => {
    const fake = new FakeCoWritingSession({ role: 'host' })
    hostCoWriting.mockResolvedValue(fake)
    mount()
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))
    await act(async () => {
      await holder.current!.start('Amina')
    })

    act(() => holder.current!.end())

    expect(fake.endCount).toBe(1)
    expect(fake.detachCount).toBe(1)
    expect(holder.current!.snapshot).toBeNull()
    expect(holder.current!.link).toBeNull()
  })

  it('is a no-op with no session running', () => {
    mount()
    expect(() => holder.current!.end()).not.toThrow()
  })
})

describe('leaving the document ends it', () => {
  it('closing the document (documentId → null) ends whatever session was running', async () => {
    const fake = new FakeCoWritingSession({ role: 'host' })
    hostCoWriting.mockResolvedValue(fake)
    mount('doc-1')
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))
    await act(async () => {
      await holder.current!.start('Amina')
    })

    act(() => root!.render(<Harness documentId={null} />))

    expect(fake.endCount).toBe(1)
    expect(fake.detachCount).toBe(1)
  })

  it('opening a different document ends the session bound to the old one', async () => {
    const fake = new FakeCoWritingSession({ role: 'host' })
    hostCoWriting.mockResolvedValue(fake)
    mount('doc-1')
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))
    await act(async () => {
      await holder.current!.start('Amina')
    })

    act(() => root!.render(<Harness documentId="doc-2" />))

    expect(fake.endCount).toBe(1)
  })

  it('unmounting the editor (onViewReady(null)) ends the session the same way', async () => {
    const fake = new FakeCoWritingSession({ role: 'host' })
    hostCoWriting.mockResolvedValue(fake)
    mount()
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))
    await act(async () => {
      await holder.current!.start('Amina')
    })

    act(() => holder.current!.onViewReady(null))

    expect(fake.endCount).toBe(1)
    expect(fake.detachCount).toBe(1)
  })

  it('a session mid-connect never attaches once the document changed underneath it', async () => {
    const fake = new FakeCoWritingSession({ role: 'host' })
    let resolveHost!: (session: FakeCoWritingSession) => void
    hostCoWriting.mockReturnValue(
      new Promise((resolve) => {
        resolveHost = resolve
      }),
    )
    mount('doc-1')
    act(() => holder.current!.onViewReady(FAKE_VIEW_A))
    const starting = holder.current!.start('Amina')

    // The writer closed doc-1 and opened doc-2 — a fresh view — before the engine
    // answered.
    act(() => root!.render(<Harness documentId="doc-2" />))
    act(() => holder.current!.onViewReady(FAKE_VIEW_B))

    await act(async () => {
      resolveHost(fake)
      await starting
    })

    expect(fake.attachedViews).toEqual([])
    expect(fake.endCount).toBe(1)
    expect(fake.detachCount).toBe(1)
  })
})
