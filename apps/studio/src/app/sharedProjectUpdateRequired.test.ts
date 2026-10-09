/**
 * A studio too old for the server (G-1; ADR 0240 §1, D-1): the server has been deployed with a
 * newer protocol, and every socket this studio opens is closed at once with 4426. The project
 * stays open, offline, and every change made in it is kept in this device's copy; the studio
 * does not keep reconnecting. After the reload, the new studio opens the project from that copy
 * and the changes reach the server (S-12's own path).
 *
 * The shared projects' door with the canvas's own codec, joined to `apps/share`'s
 * `ProjectRoomCore` on `node:sqlite` through `FakeProjectServer`, as the other shared-project
 * tests join it; the Worker's refusal is a socket that opens and closes at once with the code,
 * as `closedSocket` answers. Skips itself where this Node has no `node:sqlite`.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, SHARED_PROJECT_PROTOCOL, snapshotHasUnsent, UPDATE_REQUIRED_CLOSE_CODE } from '@katib/core/sharedProject'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import type { SharedProjectsDoor } from '@/features/sharing/sharedProjectsEngine'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'

const AT = '2026-09-25T10:00:00.000Z'
const SHARED_ID = 'srv-1'
const PERSON = { userId: 'ana', name: 'Ana', role: 'owner' as const }

const DOCUMENT: StudioDocument = {
  id: 'd1',
  title: 'Script',
  formatId: 'format.long-video',
  status: 'draft',
  sections: [
    { id: 'd1-s1', title: 'Opening', body: 'The first words.' },
    { id: 'd1-s2', title: 'End', body: 'The last words.' },
  ],
  projectId: 'p1',
  createdAt: AT,
  updatedAt: AT,
}
const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

type Listener = (event: { code?: number; data?: unknown }) => void

interface InnerSocket {
  readonly readyState: number
  addEventListener(type: string, listener: Listener): void
  send(text: string): void
  close(): void
}

/** The Worker's answer to a studio it cannot serve: the socket opens, then closes with `code`. */
function refusedSocket(code: number): InnerSocket {
  const listeners = new Map<string, Listener[]>()
  const socket = {
    readyState: 0,
    addEventListener(type: string, listener: Listener) {
      listeners.set(type, [...(listeners.get(type) ?? []), listener])
    },
    send() {},
    close() {
      socket.readyState = 3
    },
  }
  const fire = (type: string, event: { code?: number }) => {
    for (const listener of listeners.get(type) ?? []) listener(event)
  }
  setTimeout(() => {
    socket.readyState = 1
    fire('open', {})
    socket.readyState = 3
    fire('close', { code })
  }, 0)
  return socket
}

/** The studio's sockets: through to the server, or, once the server has moved on, refused. */
function sockets(server: FakeProjectServer, state: { refuseWith: number | null }, urls: string[]): typeof WebSocket {
  const Real = server.socketsFor(PERSON)
  class Socket {
    static readonly CONNECTING = 0
    static readonly OPEN = 1
    static readonly CLOSING = 2
    static readonly CLOSED = 3
    private readonly inner: InnerSocket
    constructor(url: string) {
      urls.push(url)
      this.inner = state.refuseWith === null ? new Real(url) : refusedSocket(state.refuseWith)
    }
    get readyState(): number {
      return this.inner.readyState
    }
    addEventListener(type: string, listener: Listener): void {
      this.inner.addEventListener(type, listener)
    }
    send(text: string): void {
      this.inner.send(text)
    }
    close(): void {
      this.inner.close()
    }
  }
  return Socket as unknown as typeof WebSocket
}

const doors: SharedProjectsDoor[] = []

function door(own: StudioStorage, WebSocketImpl: typeof WebSocket): SharedProjectsDoor {
  const opened = createDoor(own, () => {}, { serverUrl: 'https://share.test', WebSocketImpl, backoffMs: () => 10 })
  doors.push(opened)
  return opened
}

afterEach(() => {
  for (const opened of doors.splice(0)) opened.live.keepOnly(null)
})

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function until(done: () => boolean | Promise<boolean>, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!(await done()) && Date.now() < deadline) await wait(5)
  if (!(await done())) throw new Error(`never happened: ${what}`)
}

describe.skipIf(!hasSqlite)('a studio too old for the server (G-1)', () => {
  it('keeps the project open offline with its changes, stops reconnecting, and sends them after the reload', async () => {
    const seed = buildProjectSeed({ project: PROJECT, documents: [DOCUMENT], takes: {}, cuts: {}, savedLines: [] }, (doc) => manuscriptCodec.toManuscript(doc).toJSON())
    const server = (await FakeProjectServer.create(SHARED_ID, PERSON.userId, seed))!
    const own = createMemoryStorage()
    const state: { refuseWith: number | null } = { refuseWith: null }
    const urls: string[] = []
    const studio = door(own, sockets(server, state, urls))

    const outcome = await studio.live.open(SHARED_ID, PERSON.userId, PERSON.name)
    expect(outcome.ok).toBe(true)
    expect(urls).toEqual([`wss://share.test/api/projects/${SHARED_ID}/live?protocol=${SHARED_PROJECT_PROTOCOL}`])
    expect(studio.live.saveState('d1')).toBe('saved')

    // The server is deployed with a newer protocol: the connection drops, and the socket this
    // studio opens again is closed at once with 4426.
    state.refuseWith = UPDATE_REQUIRED_CLOSE_CODE
    await server.drop(PERSON.userId)
    server.restore(PERSON.userId)
    await until(() => urls.length === 2, 'the socket opened again')
    await wait(100)
    expect(urls).toHaveLength(2) // and never again: the backoff here is 10 ms
    expect(studio.live.saveState('d1')).toBe('offline')

    // A change made now stays here, and in this device's copy.
    const before = (await studio.documents.get('d1'))!
    await studio.documents.save({ ...before, sections: before.sections.map((section, index) => (index === 0 ? { ...section, body: `${section.body} Kept.` } : section)) })
    expect((await studio.documents.get('d1'))!.sections[0]!.body).toBe('The first words. Kept.')
    expect(studio.live.saveState('d1')).toBe('offline')
    expect(studio.live.saveDetail('d1')!.waiting).toBeGreaterThan(0)
    await until(async () => {
      const copy = await own.sharedCopies.get(PERSON.userId, SHARED_ID)
      return copy?.snapshot != null && snapshotHasUnsent(copy.snapshot)
    }, "the change in this device's copy")
    expect(server.core.currentDocument('d1')!.doc.textContent).not.toContain('Kept.')
    studio.live.keepOnly(null)

    // The reload: the new app, which the server serves, opens the project from the copy.
    state.refuseWith = null
    const reloaded = door(own, sockets(server, state, urls))
    expect((await reloaded.live.open(SHARED_ID, PERSON.userId, PERSON.name)).ok).toBe(true)
    await until(() => server.core.currentDocument('d1')!.doc.textContent.includes('Kept.'), 'the change on the server')
    await until(() => reloaded.live.saveState('d1') === 'saved', 'everything saved')
  })
})
