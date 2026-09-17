/**
 * Shared test plumbing for this folder — a jsdom `EditorView` builder and the tick
 * function every async test needs (WebCrypto's `subtle.encrypt`/`decrypt`, what
 * `sealFrame`/`openFrame` await, resolve on Node's libuv thread pool: a genuine
 * macrotask, never reached by chaining `Promise.resolve()` alone).
 */
import { EditorState, type Plugin } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { type Node as PMNode } from 'prosemirror-model'
import { InMemoryRelay } from './inMemoryRelay'

/** jsdom has no layout engine; anything that calls `getBoundingClientRect`/
 *  `getClientRects` (directly or through `coordsAtPos`/`scrollIntoView`) needs this
 *  stubbed first — the same helper `collabSpike.spike.test.ts` and `canvas.dom.test.ts`
 *  use for the same reason. */
export function stubLayoutGeometry(): () => void {
  const ZERO_RECT = {
    x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}),
  } as DOMRect
  const NO_RECTS = Object.assign([] as DOMRect[], { item: () => null }) as unknown as DOMRectList
  const protos = [Element.prototype, Range.prototype] as unknown as Record<string, unknown>[]
  const saved = protos.map((proto) => ({
    proto,
    getClientRects: proto.getClientRects,
    getBoundingClientRect: proto.getBoundingClientRect,
  }))
  for (const proto of protos) {
    proto.getClientRects = () => NO_RECTS
    proto.getBoundingClientRect = () => ZERO_RECT
  }
  return () => {
    for (const entry of saved) {
      entry.proto.getClientRects = entry.getClientRects
      entry.proto.getBoundingClientRect = entry.getBoundingClientRect
    }
  }
}

export async function tick(): Promise<void> {
  for (let i = 0; i < 6; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    for (let j = 0; j < 5; j += 1) await Promise.resolve()
  }
}

/** A real `EditorView`, mounted in jsdom, over the given doc and plugins. */
export function mkView(doc: PMNode, plugins: Plugin[]): EditorView {
  const mount = document.createElement('div')
  document.body.append(mount)
  return new EditorView(mount, { state: EditorState.create({ doc, plugins }) })
}

export function newRelay(): InMemoryRelay {
  return new InMemoryRelay()
}

/** A minimal structural stand-in for the `WebSocket` surface `transport.ts` touches —
 *  just enough to force-close a captured socket the way a real dropped connection would,
 *  from OUTSIDE the transport, without reaching into any of `session.ts`'s own private
 *  state. */
export interface CapturedSocket {
  close(): void
}

/**
 * Wraps a relay's own `WebSocketImpl` so a test can grab the actual socket a
 * `CoWritingTransport` opens and force-close IT directly — the legitimate way to
 * simulate "the connection dropped": the transport's own `close` listener fires exactly
 * as it would for a real network failure, and its existing backoff/reconnect logic (never
 * a test-only code path) takes over from there.
 */
export function capturingWebSocketImpl(relay: InMemoryRelay): {
  WebSocketImpl: typeof WebSocket
  sockets: CapturedSocket[]
} {
  const Base = relay.webSocketImpl()
  const sockets: CapturedSocket[] = []
  class Capturing extends (Base as unknown as { new (url: string): WebSocket & CapturedSocket }) {
    constructor(url: string) {
      super(url)
      sockets.push(this)
    }
  }
  return { WebSocketImpl: Capturing as unknown as typeof WebSocket, sockets }
}
