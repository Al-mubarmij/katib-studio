/**
 * The defect a real browser found (T1-3c, ADR 0235): opening a well-formed co-writing
 * link whose session does not exist (or is already full) must land the guest on the
 * ended screen within a second or two, in plain words — never a silent return to the
 * arrival form, never a reconnect loop, never a 15-second wait. Proven here with
 * NOTHING faked at the boundary between the two halves: the real engine
 * (`hostCoWriting`/`joinCoWriting`, unmocked) behind the real `GuestApp`, over a real
 * `InMemoryRelay`, with `WebSocket` stubbed globally the way `GuestApp` actually
 * reaches it (it takes no `WebSocketImpl` prop of its own — see `GuestApp.tsx`).
 *
 * The root cause this guards against: `joinCoWriting` never resolves with an
 * already-ended session for a relay refusal — it REJECTS with the real reason
 * (`session.test.ts`'s own "refused as full"/"refused as no-session" tests prove
 * that at the engine layer). `GuestApp.tsx` used to catch that rejection and always
 * show the one generic sentence, discarding which reason the relay actually gave —
 * fixed by reading `error instanceof CoWritingJoinError` in its catch block.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EditorView } from 'prosemirror-view'
import { newSessionId, newSessionKeyBytes, parseLiveLink } from '@katib/core/liveSession'
import { GuestApp } from './GuestApp'
import { hostCoWriting, joinCoWriting, type CoWritingSession } from '../session'
import { capturingWebSocketImpl, mkView, newRelay, stubLayoutGeometry, tick } from '../testing/harness'
import { testDoc, testPlugins } from '../testing/testSchema'

const RELAY_URL = 'wss://relay.test'
const APP_ORIGIN = 'https://app.test'

let restoreLayout: () => void
beforeAll(() => {
  restoreLayout = stubLayoutGeometry()
})
afterAll(() => restoreLayout())

let container: HTMLDivElement
let root: Root | null = null
const views: EditorView[] = []
const sessions: CoWritingSession[] = []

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
  vi.unstubAllGlobals()
  for (const session of sessions.splice(0)) session.end()
  for (const view of views.splice(0)) view.destroy()
})

function mount(sessionId: string, keyBytes: Uint8Array) {
  root = createRoot(container)
  act(() => root!.render(<GuestApp sessionId={sessionId} keyBytes={keyBytes} />))
}

function typeName(name: string) {
  const input = container.querySelector('input')!
  Object.defineProperty(input, 'value', { value: name, configurable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

/** Submits, then gives the real WebCrypto/network round trip room to settle — several
 *  real macrotasks (`tick`'s own header explains why a microtask chain alone is not
 *  enough), well short of `JOIN_TIMEOUT_MS` (15s). */
async function continueArrival() {
  const form = container.querySelector('form')!
  void act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  for (let i = 0; i < 8; i += 1) {
    await act(async () => {
      await tick()
    })
  }
}

describe('joining a co-writing link the real engine will refuse', () => {
  it('a link whose session was never hosted shows the ended screen quickly, once, with no reconnect loop', async () => {
    const relay = newRelay()
    const { WebSocketImpl, sockets } = capturingWebSocketImpl(relay)
    vi.stubGlobal('WebSocket', WebSocketImpl)

    mount(newSessionId(), newSessionKeyBytes())
    typeName('Amina')
    await continueArrival()

    expect(container.querySelector('[role="status"]')?.textContent).toBe('This invitation no longer works.')
    // No reconnect loop: exactly one socket was ever opened for this join attempt.
    expect(sockets).toHaveLength(1)
  })

  it('a full session refuses a fifth guest the same honest way', async () => {
    const relay = newRelay()
    const hostSession = await hostCoWriting({
      relayUrl: RELAY_URL,
      name: 'Host',
      appOrigin: APP_ORIGIN,
      WebSocketImpl: relay.webSocketImpl(),
    })
    sessions.push(hostSession)
    const hostView = mkView(testDoc(['hello world']), testPlugins())
    views.push(hostView)
    hostSession.attach(hostView)
    await tick()

    const parsed = parseLiveLink(hostSession.link!)
    if (!parsed) throw new Error('host link did not parse')
    for (let i = 0; i < 4; i += 1) {
      const filler = await joinCoWriting({
        relayUrl: RELAY_URL,
        name: `Filler ${i}`,
        sessionId: parsed.sessionId,
        keyBytes: parsed.keyBytes,
        WebSocketImpl: relay.webSocketImpl(),
      })
      sessions.push(filler.session)
      await tick()
    }

    const { WebSocketImpl, sockets } = capturingWebSocketImpl(relay)
    vi.stubGlobal('WebSocket', WebSocketImpl)

    mount(parsed.sessionId, parsed.keyBytes)
    typeName('One too many')
    await continueArrival()

    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      'Five people are already writing. Try again later.',
    )
    expect(sockets).toHaveLength(1)
  })
})
