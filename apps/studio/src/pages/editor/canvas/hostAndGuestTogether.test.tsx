/**
 * T1-3c (ADR 0235): the two halves proven together — nothing faked at the seam
 * between them. The real `useCoWritingHost` on a real mounted manuscript canvas
 * (real `canvasSchema`/`canvasPlugins()` from `@/shared/canvas`, reached through
 * this folder's own `useProseCanvas.ts` and mounted the exact way
 * `onViewReady.test.tsx` does), and the real `GuestApp`, joined through a real
 * `InMemoryRelay` with `WebSocket` stubbed globally — neither side takes a
 * `WebSocketImpl` of its own (`GuestApp.tsx`/`useCoWritingHost.ts` both reach for the
 * global), so one stub reaches both halves at once.
 *
 * Lives HERE, in `pages/editor/canvas/`, not under `features/cowriting/` — FSD (ADR
 * 0002) lets a `pages/` file import from `features/`, never the other way, and this
 * file needs both `useProseCanvas.ts` (this folder) and `useCoWritingHost`/`GuestApp`
 * (`features/cowriting/`). `onViewReady.test.tsx`, right beside it, hits the same
 * boundary for the same reason.
 *
 * WHAT THIS FILE DOES NOT ATTEMPT: dispatching text INTO the guest's own page by
 * simulating DOM input events. `canvas.dom.test.ts`'s own `type()` helper already
 * documents why that path is closed in this environment: "A synthetic keydown could
 * not be used: ... synthetic keys do not reach ProseMirror at all" — every real
 * "typing" assertion anywhere in this codebase instead calls
 * `view.dispatch(view.state.tr.insertText(...))` on a real `EditorView` reference.
 * The host's view is reachable here (`onViewReady`); the guest's is not — `GuestPage`
 * builds and owns it privately, by design, with no seam for anything outside it. So
 * "typing on either side appears on the other" is proven two ways, each for real,
 * neither invented for this file:
 *
 *  - HOST types -> GUEST sees it: proven directly BELOW, dispatching on the host's
 *    own `EditorView` and reading the guest's rendered DOM.
 *  - GUEST types -> the HOST's provider receives it as a document change: proven by
 *    composing two already-real, already-passing proofs rather than reaching into
 *    `GuestPage`'s private view. `session.test.ts` (on the real schema, this same
 *    unit) proves a guest's steps reach the host's authority and land on the HOST's
 *    `EditorView` via `view.dispatch(tr.setMeta(COWRITING_REMOTE_META, true))`.
 *    `onViewReady.test.tsx` (right beside this file) proves ANY transaction reaching
 *    that same view without `SYNC_META` — which this one is; `COWRITING_REMOTE_META`
 *    is a different key entirely, `patch.ts` never sees it — flows OUT to the
 *    provider exactly like typing. Chained, those two facts are the same claim this
 *    file could otherwise only prove by inventing a DOM mechanism the rest of the
 *    suite already treats as unreliable.
 */
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EditorView } from 'prosemirror-view'
import { TextSelection } from 'prosemirror-state'
import { parseLiveLink } from '@katib/core/liveSession'
import { useCoWritingHost, type CoWritingHost } from '@/features/cowriting/react/useCoWritingHost'
import { GuestApp } from '@/features/cowriting/react/GuestApp'
import { newRelay, tick } from '@/features/cowriting/testing/harness'
import { useProseCanvas, type CanvasSource } from './useProseCanvas'
import { type CanvasChrome } from './chrome'

const RELAY_URL = 'wss://relay.test'
const APP_ORIGIN = 'https://app.test'

const CHROME: CanvasChrome = {
  find: null,
  focus: false,
  sections: new Map(),
  handlers: { onAddAfter: () => {}, onRemove: () => {}, onPick: () => {} },
}

const DOC: CanvasSource = {
  id: 'doc-1',
  title: 'Essay',
  sections: [{ id: 'a', title: 'Hook', body: 'first line' }],
}

let hostContainer: HTMLDivElement
let guestContainer: HTMLDivElement
let hostRoot: Root | null = null
let guestRoot: Root | null = null
const hostHandle: { current: CoWritingHost | null } = { current: null }
const hostView: { current: EditorView | null } = { current: null }

function HostHarness() {
  // A real studio page threads `onChange` straight back into the NEXT `doc` prop
  // (the provider's own state) — this harness must do the same, or the canvas's own
  // "something outside changed the document" patch effect sees a `doc` prop that
  // never moved, decides the writer's own just-typed words are a stale document, and
  // reverts them right back. Not a co-writing bug: a bare `onChange: () => {}` would
  // do this to ANY typing in this hook, co-writing session or none.
  const [doc, setDoc] = useState<CanvasSource>(DOC)
  const host = useCoWritingHost({ documentId: doc.id, relayUrl: RELAY_URL, appOrigin: APP_ORIGIN })
  hostHandle.current = host
  const { mountRef } = useProseCanvas({
    doc,
    marker: () => '',
    onChange: (next) => setDoc({ id: doc.id, title: next.title, sections: next.sections }),
    chrome: CHROME,
    onHistoryUndo: () => {},
    onHistoryRedo: () => {},
    onViewReady: (view) => {
      hostView.current = view
      host.onViewReady(view)
    },
  })
  return <div ref={mountRef} />
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  hostContainer = document.createElement('div')
  guestContainer = document.createElement('div')
  document.body.append(hostContainer, guestContainer)
  hostHandle.current = null
  hostView.current = null
})

afterEach(() => {
  act(() => hostRoot?.unmount())
  act(() => guestRoot?.unmount())
  hostRoot = null
  guestRoot = null
  hostContainer.remove()
  guestContainer.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

/** Starts a real host on a real mounted canvas, then joins a real guest to it
 *  through a real in-memory relay. Returns once the guest's page is showing. */
async function hostAndJoinedGuest() {
  const relay = newRelay()
  vi.stubGlobal('WebSocket', relay.webSocketImpl())

  hostRoot = createRoot(hostContainer)
  act(() => hostRoot!.render(<HostHarness />))
  await act(async () => {
    await hostHandle.current!.start('Host')
  })
  const link = hostHandle.current!.link
  if (!link) throw new Error('host never produced a link')
  const parsed = parseLiveLink(link)
  if (!parsed) throw new Error('host link did not parse')

  guestRoot = createRoot(guestContainer)
  act(() => guestRoot!.render(<GuestApp sessionId={parsed.sessionId} keyBytes={parsed.keyBytes} />))

  const input = guestContainer.querySelector('input')!
  Object.defineProperty(input, 'value', { value: 'Guest', configurable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
  const form = guestContainer.querySelector('form')!
  void act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))

  for (let i = 0; i < 8; i += 1) {
    await act(async () => {
      await tick()
    })
    if (guestContainer.querySelector('.pc-editor')) break
  }
}

describe('the host and a guest, joined for real, over a real relay', () => {
  it("the guest arrives and sees the host's page, and the host's typing appears on it", async () => {
    await hostAndJoinedGuest()

    expect(guestContainer.querySelector('.pc-editor')).not.toBeNull()
    expect(guestContainer.textContent).toContain('first line')

    act(() => {
      const view = hostView.current!
      const end = TextSelection.atEnd(view.state.doc)
      const tr = view.state.tr.setSelection(end).insertText(' plus host words')
      view.dispatch(tr)
    })
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await tick()
      })
    }

    expect(guestContainer.textContent).toContain('plus host words')
  })

  it('the host ending it shows the guest the ended screen, plainly', async () => {
    await hostAndJoinedGuest()
    expect(guestContainer.textContent).toContain('first line')

    act(() => {
      hostHandle.current!.end()
    })
    await act(async () => {
      await tick()
    })

    expect(guestContainer.querySelector('[role="status"]')?.textContent).toBe('The writer ended it.')
    expect(guestContainer.querySelector('.pc-editor')).toBeNull()
  })

  it("the guest leaving reads plainly to the guest, and shows up in the host's own snapshot", async () => {
    await hostAndJoinedGuest()

    // The host sees the guest arrive before the guest leaves.
    expect(hostHandle.current!.snapshot?.people.some((who) => who.name === 'Guest')).toBe(true)

    const leave = [...guestContainer.querySelectorAll('button')].find((b) => b.textContent === 'Leave')!
    void act(() => leave.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(guestContainer.querySelector('[role="status"]')?.textContent).toBe('You left.')

    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await tick()
      })
      if (hostHandle.current!.snapshot?.people.every((who) => who.name !== 'Guest')) break
    }

    expect(hostHandle.current!.snapshot?.people.some((who) => who.name === 'Guest')).toBe(false)
  })
})
