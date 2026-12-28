/**
 * The move at sign-in, through the shared projects' door (ACCT-3; ADR 0248 point 4): a project of
 * this browser's Trash reaches the account's Trash, whole, and is let go here only once the server
 * holds every document it sent; the default project, home of writing made before projects
 * existed, goes under an id of its own on the account; Share, asked for a project the move has
 * just taken, finds it there; and a project whose answer was lost is sent again with the same
 * create key, which the server makes once (`projectRoutes.test.ts`). The
 * door with the canvas's own codec, joined to `apps/share`'s `ProjectRoomCore` on `node:sqlite`
 * through `FakeProjectServer`, made from what the studio sends. Skips itself where this Node has no
 * `node:sqlite`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HOME_CREATE_KEY, type Project, type StudioDocument } from '@katib/core'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import type { SharedProjectsDoor } from '@/features/sharing/sharedProjectsEngine'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { createDoor } from '@/pages/share/sharedManuscript'

const AT = '2026-09-25T10:00:00.000Z'
const ANA = { userId: 'ana', name: 'Ana', role: 'owner' as const }
const PERSON = { id: ANA.userId, name: ANA.name }

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

function document(id: string, body: string, projectId?: string): StudioDocument {
  return {
    id,
    title: `نص ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'الافتتاحية', body }],
    ...(projectId === undefined ? {} : { projectId }),
    createdAt: AT,
    updatedAt: AT,
  }
}

/** The server as the studio meets it: `POST /api/projects` makes the project's object from what
 *  was sent (or, `lose` times, makes it and loses the answer), and sockets reach that object.
 *  `unnamed`: its documents do not say which project they are in. */
function theServer(lose = 0, unnamed = false) {
  const made: { server: FakeProjectServer | null; bodies: Record<string, unknown>[] } = { server: null, bodies: [] }
  let lost = 0
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (new URL(url).pathname === '/api/projects' && init?.method === 'POST') {
      const body = JSON.parse(init.body as string, unnamed ? (key, value: unknown) => (key === 'projectId' ? undefined : value) : undefined) as Record<string, unknown>
      made.bodies.push(body)
      made.server ??= await FakeProjectServer.create('srv-1', ANA.userId, body)
      if (lost < lose) {
        lost += 1
        throw new TypeError('Failed to fetch')
      }
      return new Response(JSON.stringify({ id: 'srv-1' }), { status: 201 })
    }
    return new Response(JSON.stringify({ error: 'not-found' }), { status: 404 })
  })
  const Sockets = class {
    static readonly CONNECTING = 0
    static readonly OPEN = 1
    static readonly CLOSING = 2
    static readonly CLOSED = 3
    constructor(url: string) {
      return new (made.server!.socketsFor(ANA))(url)
    }
  } as unknown as typeof WebSocket
  return { made, Sockets }
}

const doors: SharedProjectsDoor[] = []

function door(own: StudioStorage, WebSocketImpl: typeof WebSocket): SharedProjectsDoor {
  const opened = createDoor(own, () => {}, { serverUrl: 'https://share.test', WebSocketImpl, backoffMs: () => 10 })
  doors.push(opened)
  return opened
}

afterEach(() => {
  for (const opened of doors.splice(0)) opened.live.keepOnly(null)
  vi.unstubAllGlobals()
})

describe.skipIf(!hasSqlite)('the move at sign-in (ACCT-3)', () => {
  it("takes a project of this browser's Trash to the account's Trash whole, then lets it go here", async () => {
    const own = createMemoryStorage()
    const project: Project = { id: 'p1', title: 'الحلقة ١٢', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }
    await own.projects.save(project)
    const live = document('d1', 'ارتفع النهر في الليل.', 'p1')
    const earlier = document('d2', 'مشهد محذوف.', 'p1')
    await own.documents.save(live)
    await own.documents.save(earlier)
    await own.trash.moveToTrash(earlier, own.documents, '2026-09-20T08:00:00.000Z')
    await own.projectTrash.moveProjectToTrash(project, [live], ['d2'], own.documents, own.projects, '2026-09-21T08:00:00.000Z')
    const { made, Sockets } = theServer()
    const studio = door(own, Sockets)

    const moved = await studio.live.moveToAccount('p1', PERSON)
    expect(moved).toEqual({ ok: true, sharedId: 'srv-1' })
    expect(made.bodies[0]).toMatchObject({ trashedAt: '2026-09-21T08:00:00.000Z' })
    // The server holds both documents with their writing, the one deleted before as deleted.
    expect(made.server!.core.currentDocument('d1')!.doc.textContent).toContain('ارتفع النهر في الليل.')
    expect(made.server!.core.currentDocument('d2')!.doc.textContent).toContain('مشهد محذوف.')
    // Let go here: nothing of it is in this browser's Trash, and nothing of it was shown.
    expect(own.projectTrash.listProjectTrash()).toEqual([])
    expect(own.trash.listTrash()).toEqual([])
    expect(await studio.projects.list()).toEqual([])
  })

  it('keeps a project of the Trash here while the server cannot give it back', async () => {
    const own = createMemoryStorage()
    const project: Project = { id: 'p1', title: 'الحلقة ١٢', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }
    await own.projects.save(project)
    const live = document('d1', 'ارتفع النهر في الليل.', 'p1')
    await own.documents.save(live)
    await own.projectTrash.moveProjectToTrash(project, [live], [], own.documents, own.projects, '2026-09-21T08:00:00.000Z')
    const { made } = theServer()
    // Sockets that never open: the project is made, but never read back.
    const Unreached = class {
      readyState = 0
      addEventListener() {}
      removeEventListener() {}
      send() {}
      close() {}
    } as unknown as typeof WebSocket
    const studio = door(own, Unreached)
    const moved = await studio.live.moveToAccount('p1', PERSON)
    expect(moved.ok).toBe(false)
    expect(made.bodies).toHaveLength(1)
    expect(own.projectTrash.listProjectTrash().map((record) => record.id)).toEqual(['p1'])
    expect(own.trash.listTrash().map((record) => record.document.id)).toEqual(['d1'])
  }, 30_000)

  it('takes the Notebook to the account under the one id every device of the person gives it, and lets its writing go here (ADR 0262)', async () => {
    const own = createMemoryStorage()
    await own.documents.save(document('d-loose', 'كتابة من قبل المشاريع.'))
    const { made, Sockets } = theServer()
    const studio = door(own, Sockets)

    const moved = await studio.live.moveToAccount('default', PERSON)
    expect(moved).toEqual({ ok: true, sharedId: 'srv-1' })
    const key = made.bodies[0]!.createKey as string
    expect(key).toBe(HOME_CREATE_KEY)
    expect(Object.keys((made.bodies[0]!.collections as Record<string, Record<string, unknown>>).project ?? {})).toEqual([key])
    expect(made.server!.core.currentDocument('d-loose')!.doc.textContent).toContain('كتابة من قبل المشاريع.')
    expect(await own.documents.list()).toEqual([])
    expect(await own.projects.list()).toEqual([])
  })

  it('answers Share, asked for a project the move has just taken, with its place on the account', async () => {
    const own = createMemoryStorage()
    const project: Project = { id: 'p1', title: 'الحلقة ١٢', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }
    await own.projects.save(project)
    await own.documents.save(document('d1', 'ارتفع النهر في الليل.', 'p1'))
    const { made, Sockets } = theServer()
    const studio = door(own, Sockets)

    expect(await studio.live.moveToAccount('p1', PERSON)).toEqual({ ok: true, sharedId: 'srv-1' })
    expect(await own.projects.list()).toEqual([])
    // Share, opened on the project before it moved, asks for it after.
    expect(await studio.live.moveToAccount('p1', PERSON)).toEqual({ ok: true, sharedId: 'srv-1' })
    expect(made.bodies).toHaveLength(1)
  })

  it('reads a document that names no project as one of the project it is in, never of the Notebook (ADR 0262)', async () => {
    const own = createMemoryStorage()
    const project: Project = { id: 'p1', title: 'الحلقة ١٢', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }
    await own.projects.save(project)
    await own.documents.save(document('d1', 'ارتفع النهر في الليل.', 'p1'))
    const { Sockets } = theServer(0, true)
    const studio = door(own, Sockets)

    expect(await studio.live.moveToAccount('p1', PERSON)).toEqual({ ok: true, sharedId: 'srv-1' })
    const [there] = await studio.projects.list()
    expect((await studio.documents.get('d1'))!.projectId).toBe(there!.id)
    expect((await studio.documents.list())[0]!.projectId).toBe(there!.id)
  })

  it('sends a project whose answer was lost again with the same create key', async () => {
    const own = createMemoryStorage()
    const project: Project = { id: 'p1', title: 'الحلقة ١٢', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }
    await own.projects.save(project)
    await own.documents.save(document('d1', 'ارتفع النهر في الليل.', 'p1'))
    const { made, Sockets } = theServer(1)
    const studio = door(own, Sockets)

    expect((await studio.live.moveToAccount('p1', PERSON)).ok).toBe(false)
    expect(await studio.live.moveToAccount('p1', PERSON)).toEqual({ ok: true, sharedId: 'srv-1' })
    expect(made.bodies).toHaveLength(2)
    expect(made.bodies[1]!.createKey).toBe(made.bodies[0]!.createKey)
    expect(await own.projects.list()).toEqual([])
  })
})
