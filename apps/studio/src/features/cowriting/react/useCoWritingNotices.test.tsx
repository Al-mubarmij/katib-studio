/**
 * The three notices ADR 0235 decides for the writer's own side (T1-4): "{name} is
 * here.", "{name} left.", "Writing together ended." — driven by re-rendering a harness
 * with successive snapshots, the same "holder" idiom `useCoWritingHost.test.tsx` uses,
 * rather than a real engine (this unit owns the notice text and the diffing, not the
 * transport).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCoWritingNotices } from './useCoWritingNotices'
import type { CoWritingHost } from './useCoWritingHost'
import type { CoWritingSnapshot } from '../session'

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function fakeHost(snapshot: CoWritingSnapshot | null): CoWritingHost {
  return { snapshot, link: null, start: () => Promise.resolve(), end: () => {}, onViewReady: () => {} }
}

function Harness({ snapshot, showNotice }: { snapshot: CoWritingSnapshot | null; showNotice: (n: { text: string }) => void }) {
  useCoWritingNotices(fakeHost(snapshot), showNotice)
  return null
}

function render(snapshot: CoWritingSnapshot | null, showNotice: (n: { text: string }) => void) {
  if (!root) root = createRoot(container)
  act(() => root!.render(<Harness snapshot={snapshot} showNotice={showNotice} />))
}

describe('useCoWritingNotices (ADR 0235, T1-4)', () => {
  it('says nothing while no session exists', () => {
    const showNotice = vi.fn()
    render(null, showNotice)
    expect(showNotice).not.toHaveBeenCalled()
  })

  it('announces a peer once they have a name, not the instant they appear with none', () => {
    const showNotice = vi.fn()
    // `onPeerJoined` seeds an empty name before `hello` enriches it (session.ts) — the
    // notice must wait, never say "{blank} is here."
    render({ status: 'live', endReason: null, people: [{ peer: 'p1', name: '', colorIndex: 0, isHost: false, isYou: false, anchor: null, head: null }] }, showNotice)
    expect(showNotice).not.toHaveBeenCalled()

    render(
      { status: 'live', endReason: null, people: [{ peer: 'p1', name: 'Sara', colorIndex: 0, isHost: false, isYou: false, anchor: null, head: null }] },
      showNotice,
    )
    expect(showNotice).toHaveBeenCalledTimes(1)
    expect(showNotice).toHaveBeenCalledWith({ kind: 'info', text: 'Sara is here.' })
  })

  it('never announces the writer\'s own entry (isYou)', () => {
    const showNotice = vi.fn()
    render(
      { status: 'live', endReason: null, people: [{ peer: 'me', name: 'Amina', colorIndex: 0, isHost: true, isYou: true, anchor: null, head: null }] },
      showNotice,
    )
    expect(showNotice).not.toHaveBeenCalled()
  })

  it('says a peer left, by the name it last knew them by', () => {
    const showNotice = vi.fn()
    const sara = { peer: 'p1', name: 'Sara', colorIndex: 0, isHost: false, isYou: false, anchor: null, head: null }
    render({ status: 'live', endReason: null, people: [sara] }, showNotice)
    showNotice.mockClear()

    render({ status: 'live', endReason: null, people: [] }, showNotice)
    expect(showNotice).toHaveBeenCalledTimes(1)
    expect(showNotice).toHaveBeenCalledWith({ kind: 'info', text: 'Sara left.' })
  })

  it('says the session ended exactly once, on the live-to-gone transition', () => {
    const showNotice = vi.fn()
    render({ status: 'live', endReason: null, people: [] }, showNotice)
    showNotice.mockClear()

    render(null, showNotice)
    expect(showNotice).toHaveBeenCalledTimes(1)
    expect(showNotice).toHaveBeenCalledWith({ kind: 'info', text: 'Writing together ended.' })

    // A session that never started (already null on the FIRST render) says nothing —
    // "ended" only makes sense for one that was actually live.
    showNotice.mockClear()
    render(null, showNotice)
    expect(showNotice).not.toHaveBeenCalled()
  })

  it('starts clean for a fresh session — no stale peer carried over from a previous one', () => {
    const showNotice = vi.fn()
    const sara = { peer: 'p1', name: 'Sara', colorIndex: 0, isHost: false, isYou: false, anchor: null, head: null }
    render({ status: 'live', endReason: null, people: [sara] }, showNotice)
    render(null, showNotice) // ends
    showNotice.mockClear()

    // A new session, a new peer with the SAME id — must be announced again, not
    // silently assumed already-known from the last session's table.
    render({ status: 'live', endReason: null, people: [sara] }, showNotice)
    expect(showNotice).toHaveBeenCalledWith({ kind: 'info', text: 'Sara is here.' })
  })
})
