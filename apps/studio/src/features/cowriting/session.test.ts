/**
 * Integration tests for the public surface (`hostCoWriting`/`joinCoWriting`/
 * `CoWritingSession`) — real `EditorView`s in jsdom, the real `prosemirror-collab`/
 * `prosemirror-history` machinery, over the in-memory relay (`testing/inMemoryRelay.ts`).
 * The schema and undo/keymap plugins are `testing/testSchema.ts`'s, not literally
 * `canvasSchema`/`canvasPlugins()` — see that file's header for why (the FSD layer guard,
 * `apps/studio/eslint.config.js`, refuses `features/` importing `pages/`, with no
 * exception for test files) and the build report for the deviation.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { undo } from 'prosemirror-history'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { newSessionId, newSessionKeyBytes, parseLiveLink } from '@katib/core/liveSession'
import {
  COWRITING_REMOTE_META,
  hostCoWriting,
  joinCoWriting,
  type CoWritingSession,
} from './session'
import { capturingWebSocketImpl, mkView, newRelay, stubLayoutGeometry, tick } from './testing/harness'
import { testDoc, testPlugins, testSchema, textOf } from './testing/testSchema'
import type { InMemoryRelay } from './testing/inMemoryRelay'

let restoreLayout: () => void
beforeAll(() => {
  restoreLayout = stubLayoutGeometry()
})
afterAll(() => restoreLayout())

const views: EditorView[] = []
const sessions: CoWritingSession[] = []
afterEach(() => {
  for (const session of sessions.splice(0)) session.end()
  for (const view of views.splice(0)) view.destroy()
})

function trackView(view: EditorView): EditorView {
  views.push(view)
  return view
}

function trackSession(session: CoWritingSession): CoWritingSession {
  sessions.push(session)
  return session
}

const RELAY_URL = 'wss://relay.test'
const APP_ORIGIN = 'https://app.test'

async function host(relay: InMemoryRelay, name = 'Host', wsImpl?: typeof WebSocket): Promise<CoWritingSession> {
  return trackSession(
    await hostCoWriting({
      relayUrl: RELAY_URL,
      name,
      appOrigin: APP_ORIGIN,
      WebSocketImpl: wsImpl ?? relay.webSocketImpl(),
    }),
  )
}

async function join(
  relay: InMemoryRelay,
  hostSession: CoWritingSession,
  name = 'Guest',
  wsImpl?: typeof WebSocket,
): Promise<{ session: CoWritingSession; seed: unknown }> {
  const parsed = parseLiveLink(hostSession.link!)
  if (!parsed) throw new Error('host link did not parse')
  const { session, seed } = await joinCoWriting({
    relayUrl: RELAY_URL,
    name,
    sessionId: parsed.sessionId,
    keyBytes: parsed.keyBytes,
    WebSocketImpl: wsImpl ?? relay.webSocketImpl(),
  })
  return { session: trackSession(session), seed: seed.doc }
}

function attachGuest(session: CoWritingSession, seedDoc: unknown): EditorView {
  const doc = testSchema.nodeFromJSON(seedDoc)
  const view = trackView(mkView(doc, [...testPlugins(), ...session.plugins()]))
  session.attach(view)
  return view
}

function attachHost(session: CoWritingSession, doc = testDoc(['hello world'])): EditorView {
  const view = trackView(mkView(doc, testPlugins()))
  session.attach(view)
  return view
}

function type(view: EditorView, text: string, pos: number): void {
  view.dispatch(view.state.tr.insertText(text, pos))
}

function docsConverge(...views: EditorView[]): void {
  const first = views[0]!.state.doc.toJSON() as unknown
  for (const view of views.slice(1)) expect(view.state.doc.toJSON()).toEqual(first)
}

describe('two sessions converge', () => {
  it('typing on both sides lands on both, and matches exactly', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['start']))
    await tick()

    const { session: guestSession, seed } = await join(relay, hostSession)
    const guestView = attachGuest(guestSession, seed)
    await tick()

    type(hostView, 'X', hostView.state.doc.content.size - 1)
    await tick()
    type(guestView, 'Y', guestView.state.doc.content.size - 1)
    await tick()

    docsConverge(hostView, guestView)
    expect(textOf(hostView.state.doc)[0]).toContain('X')
    expect(textOf(hostView.state.doc)[0]).toContain('Y')
  })
})

describe('three sessions converge', () => {
  it('host and two guests all land on the same document', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['abc']))
    await tick()

    const g1 = await join(relay, hostSession, 'G1')
    const g1View = attachGuest(g1.session, g1.seed)
    await tick()

    const g2 = await join(relay, hostSession, 'G2')
    const g2View = attachGuest(g2.session, g2.seed)
    await tick()

    type(hostView, '1', hostView.state.doc.content.size - 1)
    await tick()
    type(g1View, '2', g1View.state.doc.content.size - 1)
    await tick()
    type(g2View, '3', g2View.state.doc.content.size - 1)
    await tick()

    docsConverge(hostView, g1View, g2View)
    const body = textOf(hostView.state.doc)[0]!
    expect(body).toContain('1')
    expect(body).toContain('2')
    expect(body).toContain('3')
  })
})

describe('a guest who joins late', () => {
  it('gets the current page and then converges with further typing', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['original']))
    await tick()
    type(hostView, '!', hostView.state.doc.content.size - 1)
    await tick()

    const { session: guestSession, seed } = await join(relay, hostSession, 'Late')
    expect(testSchema.nodeFromJSON(seed).toJSON()).toEqual(hostView.state.doc.toJSON())
    const guestView = attachGuest(guestSession, seed)
    await tick()

    type(guestView, '?', guestView.state.doc.content.size - 1)
    await tick()
    docsConverge(hostView, guestView)
  })
})

describe('concurrent typing in one paragraph', () => {
  it('both insertions survive and every party converges', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['ab']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession)
    const guestView = attachGuest(guestSession, seed)
    await tick()

    // Both type at the same position before either round trip settles.
    type(hostView, '[H]', 2)
    type(guestView, '[G]', 2)
    await tick()

    docsConverge(hostView, guestView)
    const body = textOf(hostView.state.doc)[0]!
    expect(body).toContain('[H]')
    expect(body).toContain('[G]')
  })
})

describe('a rejected batch is rebased and lands', () => {
  it('two guests racing the same host converge with both edits kept', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['xy']))
    await tick()
    const a = await join(relay, hostSession, 'A')
    const aView = attachGuest(a.session, a.seed)
    await tick()
    const b = await join(relay, hostSession, 'B')
    const bView = attachGuest(b.session, b.seed)
    await tick()

    // A and B both type from the SAME starting version, without waiting on each other —
    // one of the two submissions is guaranteed to be rejected by the authority and must
    // recover (via the ordinary rebase path, or the fallback resync — either way, both
    // writers' words must still be present afterwards).
    type(aView, 'A', 2)
    type(bView, 'B', 2)
    await tick()
    await tick()

    docsConverge(hostView, aView, bView)
    const body = textOf(hostView.state.doc)[0]!
    expect(body).toContain('A')
    expect(body).toContain('B')
  })
})

describe('a step that cannot apply', () => {
  it('makes the guest ask for the page again and recover', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['hello']))
    await tick()

    const { WebSocketImpl: guestWs, sockets } = capturingWebSocketImpl(relay)
    const { session: guestSession, seed } = await join(relay, hostSession, 'Guest', guestWs)
    const guestView = attachGuest(guestSession, seed)
    await tick()

    // The guest's socket drops — a real network failure, not a hand-crafted frame — and
    // the host keeps writing while it is gone. When the guest reconnects, its own
    // `receiveTransaction`/version bookkeeping is too far behind for the ordinary step
    // path: `applyConfirmedToOwnAuthorityView`'s version check (or, on the very first
    // confirmed frame after reconnect, the transport's own auto `need-doc`) must recover
    // it with a fresh document rather than leave it stuck or corrupt it.
    expect(sockets).toHaveLength(1)
    sockets[0]!.close()
    await tick()
    type(hostView, ' one', hostView.state.doc.content.size - 1)
    await tick()
    type(hostView, ' two', hostView.state.doc.content.size - 1)
    await tick()

    // Give the transport's own backoff its real delay before the reconnect fires.
    await new Promise((resolve) => setTimeout(resolve, 700))
    await tick()

    docsConverge(hostView, guestView)
  })
})

describe('membership', () => {
  it('the host ending the session ends the guest with host-ended', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    attachHost(hostSession)
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession)
    attachGuest(guestSession, seed)
    await tick()

    hostSession.end()
    await tick()

    expect(hostSession.snapshot().status).toBe('ended')
    expect(hostSession.snapshot().endReason).toBe('you-ended')
    expect(guestSession.snapshot().status).toBe('ended')
    expect(guestSession.snapshot().endReason).toBe('host-ended')
  })

  it('a guest leaving shows up in the host’s people', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    attachHost(hostSession)
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession, 'Leaver')
    attachGuest(guestSession, seed)
    await tick()

    expect(hostSession.snapshot().people.some((p) => p.name === 'Leaver')).toBe(true)

    guestSession.end()
    await tick()

    expect(hostSession.snapshot().people.some((p) => p.name === 'Leaver')).toBe(false)
  })

  it('a sixth joiner is refused as full', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    attachHost(hostSession)
    await tick()
    for (let i = 0; i < 4; i += 1) {
      const { session } = await join(relay, hostSession, `G${i}`)
      void session
      await tick()
    }
    await expect(join(relay, hostSession, 'One too many')).rejects.toMatchObject({ reason: 'full' })
  })

  it('joining a session that was never hosted (or has already ended) rejects as no-session', async () => {
    const relay = newRelay()
    await expect(
      joinCoWriting({
        relayUrl: RELAY_URL,
        name: 'Nobody home',
        sessionId: newSessionId(),
        keyBytes: newSessionKeyBytes(),
        WebSocketImpl: relay.webSocketImpl(),
      }),
    ).rejects.toMatchObject({ reason: 'no-session' })
  })
})

describe('reconnect', () => {
  it('a guest whose socket drops reconnects and converges', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['reconnect me']))
    await tick()

    const { WebSocketImpl: guestWs, sockets: guestSockets } = capturingWebSocketImpl(relay)
    const { session: guestSession, seed } = await join(relay, hostSession, 'Guest', guestWs)
    const guestView = attachGuest(guestSession, seed)
    await tick()

    guestSockets[0]!.close()
    await new Promise((resolve) => setTimeout(resolve, 700))
    await tick()

    type(hostView, ' — back', hostView.state.doc.content.size - 1)
    await tick()
    docsConverge(hostView, guestView)
  })

  it('a host whose socket drops reconnects and the guest keeps converging with it', async () => {
    const relay = newRelay()
    const { WebSocketImpl: hostWs, sockets: hostSockets } = capturingWebSocketImpl(relay)
    const hostSession = await host(relay, 'Host', hostWs)
    const hostView = attachHost(hostSession, testDoc(['host reconnect']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession)
    const guestView = attachGuest(guestSession, seed)
    await tick()

    hostSockets[0]!.close()
    await new Promise((resolve) => setTimeout(resolve, 700))
    await tick()

    type(guestView, ' — hi', guestView.state.doc.content.size - 1)
    await tick()
    docsConverge(hostView, guestView)
  })
})

describe('names and carets', () => {
  it('arrive and update as people join and move their selection', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['selection test']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession, 'Sara')
    attachGuest(guestSession, seed)
    await tick()

    const guestOnHost = hostSession.snapshot().people.find((p) => !p.isYou)
    expect(guestOnHost?.name).toBe('Sara')

    guestSession.setName('Sara K.')
    await tick()
    expect(hostSession.snapshot().people.find((p) => !p.isYou)?.name).toBe('Sara K.')

    // Move the host's own selection; the guest's snapshot for the host should update.
    const pos = Math.min(3, hostView.state.doc.content.size)
    hostView.dispatch(hostView.state.tr.setSelection(TextSelection.near(hostView.state.doc.resolve(pos))))
    await tick()
    const hostOnGuest = guestSession.snapshot().people.find((p) => !p.isYou)
    expect(hostOnGuest?.anchor).not.toBeNull()
  })

  it('a guest who arrives sees the writer by name, without the writer doing anything', async () => {
    // The relay tells the OTHERS about a newcomer, never the newcomer about the others, so
    // the writer's `hello` is the newcomer's only word of who was already there. A walk
    // through the real relay found the guest's list holding only the guest.
    const relay = newRelay()
    const hostSession = await host(relay)
    attachHost(hostSession, testDoc(['who is here']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession, 'Sara')
    attachGuest(guestSession, seed)
    await tick()

    const others = guestSession.snapshot().people.filter((p) => !p.isYou)
    expect(others).toHaveLength(1)
    expect(others[0]?.isHost).toBe(true)
    expect(others[0]?.name).not.toBe('')
  })

  it("the writer's caret is shown where the writer is, after the writer types", async () => {
    // A selection travels straight through the relay while the typing it follows goes
    // through the authority, so a bare position lands on a page without that typing and
    // is pushed forward again when the typing arrives (seen in a real browser: a caret two
    // sections below the person). The frame now names its confirmed version and is sent
    // only once the sender's own typing is confirmed.
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['first line', 'second line']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession, 'Reader')
    const guestView = attachGuest(guestSession, seed)
    await tick()

    const endOfFirst = hostView.state.doc.child(0).nodeSize - 1
    hostView.dispatch(hostView.state.tr.setSelection(TextSelection.create(hostView.state.doc, endOfFirst)))
    hostView.dispatch(hostView.state.tr.insertText(' plus twenty eight chars!!'))
    // Presence is throttled to ten frames a second; let the throttle window pass.
    await new Promise((resolve) => setTimeout(resolve, 150))
    for (let i = 0; i < 6; i += 1) await tick()

    const hostOnGuest = guestSession.snapshot().people.find((p) => !p.isYou)
    expect(guestView.state.doc.textContent).toBe(hostView.state.doc.textContent)
    expect(hostOnGuest?.head).toBe(hostView.state.selection.head)
    expect(hostOnGuest?.anchor).toBe(hostView.state.selection.anchor)
  })

  it('the writer hands out colours: every person a different one, a freed one reused', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    attachHost(hostSession)
    await tick()
    const a = await join(relay, hostSession, 'A')
    attachGuest(a.session, a.seed)
    const b = await join(relay, hostSession, 'B')
    attachGuest(b.session, b.seed)
    for (let i = 0; i < 4; i += 1) await tick()

    const onHost = hostSession.snapshot().people
    const colours = onHost.map((p) => p.colorIndex)
    expect(new Set(colours).size).toBe(3)
    expect(onHost.find((p) => p.isYou)?.colorIndex).toBe(0)
    // Every side agrees with the writer's table.
    const byPeerOnHost = new Map(onHost.map((p) => [p.peer, p.colorIndex]))
    for (const person of a.session.snapshot().people) expect(person.colorIndex).toBe(byPeerOnHost.get(person.peer))
    for (const person of b.session.snapshot().people) expect(person.colorIndex).toBe(byPeerOnHost.get(person.peer))

    const freed = a.session.snapshot().people.find((p) => p.isYou)?.colorIndex
    a.session.end()
    for (let i = 0; i < 3; i += 1) await tick()
    const c = await join(relay, hostSession, 'C')
    attachGuest(c.session, c.seed)
    for (let i = 0; i < 4; i += 1) await tick()
    expect(c.session.snapshot().people.find((p) => p.isYou)?.colorIndex).toBe(freed)
  })

  it('colorIndex always lands in the five colours the CSS maps (ADR 0235 §2, T1-4)', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    attachHost(hostSession)
    await tick()
    // Host + four guests is the session's own cap (ADR 0235 §2: five people) —
    // `cowriting.css` maps `data-color-index` 0-4 onto exactly five existing highlight
    // tokens (`carets.ts`'s header), so every colour this engine ever hands out must
    // land in that range, never a wider hash space with nothing to draw it.
    for (const name of ['A', 'B', 'C', 'D']) {
      const { session: guestSession, seed } = await join(relay, hostSession, name)
      attachGuest(guestSession, seed)
      await tick()
    }
    const people = hostSession.snapshot().people
    expect(people).toHaveLength(5)
    for (const who of people) {
      expect(who.colorIndex).toBeGreaterThanOrEqual(0)
      expect(who.colorIndex).toBeLessThanOrEqual(4)
    }
  })
})

describe('snapshot() identity', () => {
  it('is stable between changes and changes only when something changed', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const first = hostSession.snapshot()
    const second = hostSession.snapshot()
    expect(first).toBe(second)

    // Attaching alone changes nothing the snapshot reports (no new person, no status
    // change, no selection yet) — it must still read as the SAME object.
    const hostView = attachHost(hostSession)
    await tick()
    expect(hostSession.snapshot()).toBe(second)

    // A real change — the writer's own selection moves as a side effect of typing —
    // must produce a genuinely different object, stable again until the next change.
    type(hostView, '!', hostView.state.doc.content.size - 1)
    const third = hostSession.snapshot()
    expect(third).not.toBe(second)
    const fourth = hostSession.snapshot()
    expect(fourth).toBe(third)
  })
})

describe('undo (a real prosemirror-history stack under collab)', () => {
  it('A undoes only A’s own typing after B has typed, never B’s', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession)
    const guestView = attachGuest(guestSession, seed)
    await tick()

    type(hostView, 'AAA', 1)
    await tick()
    type(guestView, 'BBB', guestView.state.doc.content.size - 1)
    await tick()

    const before = textOf(hostView.state.doc)[0]!
    expect(before.includes('AAA')).toBe(true)
    expect(before.includes('BBB')).toBe(true)

    undo(hostView.state, (tr) => hostView.dispatch(tr))
    await tick()

    const after = textOf(hostView.state.doc)[0]!
    expect(after.includes('AAA')).toBe(false)
    expect(after.includes('BBB')).toBe(true)
    docsConverge(hostView, guestView)
  })
})

describe('COWRITING_REMOTE_META', () => {
  it('is set on a transaction that applied a remote step, never on local typing', async () => {
    const relay = newRelay()
    const hostSession = await host(relay)
    const hostView = attachHost(hostSession, testDoc(['tag me']))
    await tick()
    const { session: guestSession, seed } = await join(relay, hostSession)

    // The inspector must be the view's dispatchTransaction BEFORE `attach()` runs, so
    // `attach()` wraps IT as the "original" it calls through to — setting a new
    // `dispatchTransaction` afterwards would instead REPLACE the session's own wrapper
    // and silently stop the guest from syncing at all.
    const flags: boolean[] = []
    const mount = document.createElement('div')
    document.body.append(mount)
    const guestView: EditorView = new EditorView(mount, {
      state: EditorState.create({
        doc: testSchema.nodeFromJSON(seed),
        plugins: [...testPlugins(), ...guestSession.plugins()],
      }),
      dispatchTransaction: (tr) => {
        if (tr.docChanged) flags.push(tr.getMeta(COWRITING_REMOTE_META) === true)
        guestView.updateState(guestView.state.apply(tr))
      },
    })
    trackView(guestView)
    guestSession.attach(guestView)
    await tick()

    // A remote change (the host's own typing, arrived as a confirmed step) is tagged.
    type(hostView, '!', hostView.state.doc.content.size - 1)
    await tick()
    expect(flags.some(Boolean)).toBe(true)

    // The guest's OWN fresh typing is never tagged — only an applied remote step is.
    flags.length = 0
    type(guestView, '?', guestView.state.doc.content.size - 1)
    expect(flags).toEqual([false])
  })
})
