/**
 * Every project on every device (ACCT-6; ADR 0248 point 1, ADR 0249 point 8): each project in
 * the person's list is kept in this device's copy, fetched in the background, so it opens with
 * no connection though it was never opened here; and it is fetched again only when the list's
 * change time for it moved. Its copy says what it holds, for its card (ACCT-3). The shared
 * projects' door with the canvas's own codec, joined to `apps/share`'s `ProjectRoomCore` on
 * `node:sqlite` through `FakeProjectServer`, as the other shared-project tests join it. Skips
 * itself where this Node has no `node:sqlite`.
 *
 * And where a person's access to a project ended here (S-8), its fence (`sharedCopies.end`): a
 * list asked for before it ended keeps nothing of the project, though the server here lets the
 * connection in (`core.updateAccess`, as a connection let in before the Worker's own check saw
 * the removal would be); a list asked for after it that names the project, or the server letting
 * the person in, makes it theirs again.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import type { SharedProjectsDoor } from '@/features/sharing/sharedProjectsEngine'
import type { SharedCopyListing } from '@/shared/persistence/sharedCopiesStore'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'

const AT = '2026-09-25T10:00:00.000Z'
const LATER = '2026-09-26T08:00:00.000Z'
const SHARED_ID = 'srv-1'
const ANA = { userId: 'ana', name: 'Ana', role: 'owner' as const }
const BEN = { userId: 'ben', name: 'Ben', role: 'editor' as const }

const DOCUMENT: StudioDocument = {
  id: 'd1',
  title: 'نص الحلقة',
  formatId: 'format.long-video',
  status: 'draft',
  sections: [{ id: 'd1-s1', title: 'الافتتاحية', body: 'ارتفع النهر في الليل.' }],
  projectId: 'p1',
  createdAt: AT,
  updatedAt: AT,
}
const PROJECT: Project = { id: 'p1', title: 'الحلقة ١٢', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

/** The project as the person's list names it, changed on the server at `updatedAt`. */
function listing(updatedAt: number): SharedCopyListing {
  return { id: SHARED_ID, name: PROJECT.title, role: 'owner', ownerId: ANA.userId, ownerName: ANA.name, updatedAt, sharedAt: 1, trashedAt: null, members: 2, type: null }
}

/** Counts the sockets a studio opens. */
function counted(server: FakeProjectServer, person: typeof ANA | typeof BEN, opened: string[]): typeof WebSocket {
  const Real = server.socketsFor(person)
  return class extends (Real as unknown as new (url: string) => object) {
    constructor(url: string) {
      super(url)
      opened.push(url)
    }
  } as unknown as typeof WebSocket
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

const bodyOf = async (studio: SharedProjectsDoor) => (await studio.documents.get('d1'))?.sections[0]?.body

describe.skipIf(!hasSqlite)('every project on every device (ACCT-6)', () => {
  it('keeps a project never opened here, and it opens with no connection', async () => {
    const seed = buildProjectSeed({ project: PROJECT, documents: [DOCUMENT], takes: {}, cuts: {}, savedLines: [] }, (doc) => manuscriptCodec.toManuscript(doc).toJSON())
    const server = (await FakeProjectServer.create(SHARED_ID, ANA.userId, seed))!
    const own = createMemoryStorage()
    const opened: string[] = []
    const studio = door(own, counted(server, ANA, opened))

    studio.live.keepEvery(ANA.userId, ANA.name, [listing(100)], Date.now())
    await until(async () => (await own.sharedCopies.get(ANA.userId, SHARED_ID))?.keptAt === 100, 'the project kept here')
    const copy = (await own.sharedCopies.get(ANA.userId, SHARED_ID))!
    expect(copy.snapshot).not.toBeNull()
    expect(copy.listing).toEqual(listing(100))
    // With what it holds, for its card in the library (ACCT-3).
    expect(copy.contents).toEqual({ documentCount: 1, lastWorkedAt: AT })
    // Fetched for the copy alone: nothing of it is open, and no page was told of it.
    expect(studio.live.content(SHARED_ID)).toBeNull()
    expect(await studio.projects.list()).toEqual([])
    expect(opened).toHaveLength(1)

    // Offline, a studio opens it from this device's copy, the Arabic writing whole.
    await server.drop(ANA.userId)
    const offline = door(own, counted(server, ANA, []))
    expect((await offline.live.open(SHARED_ID, ANA.userId, ANA.name)).ok).toBe(true)
    expect(await bodyOf(offline)).toBe('ارتفع النهر في الليل.')
  })

  it("fetches it again only when the list's change time moved, and then holds what changed", async () => {
    const seed = buildProjectSeed({ project: PROJECT, documents: [DOCUMENT], takes: {}, cuts: {}, savedLines: [] }, (doc) => manuscriptCodec.toManuscript(doc).toJSON())
    const server = (await FakeProjectServer.create(SHARED_ID, ANA.userId, seed))!
    const own = createMemoryStorage()
    const opened: string[] = []
    const studio = door(own, counted(server, ANA, opened))
    studio.live.keepEvery(ANA.userId, ANA.name, [listing(100)], Date.now())
    await until(async () => (await own.sharedCopies.get(ANA.userId, SHARED_ID))?.keptAt === 100, 'the project kept here')

    // The same list again: nothing is fetched.
    studio.live.keepEvery(ANA.userId, ANA.name, [listing(100)], Date.now())
    await wait(100)
    expect(opened).toHaveLength(1)

    // A copy kept before its card read what it holds has it read now, from the copy alone.
    const before = (await own.sharedCopies.get(ANA.userId, SHARED_ID))!
    await own.sharedCopies.update(ANA.userId, SHARED_ID, { snapshot: before.snapshot }, false)
    expect((await own.sharedCopies.get(ANA.userId, SHARED_ID))!.contents).toBeUndefined()
    studio.live.keepEvery(ANA.userId, ANA.name, [listing(100)], Date.now())
    await until(async () => (await own.sharedCopies.get(ANA.userId, SHARED_ID))?.contents !== undefined, 'what it holds, read')
    expect((await own.sharedCopies.get(ANA.userId, SHARED_ID))!.contents).toEqual({ documentCount: 1, lastWorkedAt: AT })
    expect(opened).toHaveLength(1)

    // Someone writes in it on their own device; the next list names a later change time.
    const other = door(createMemoryStorage(), server.socketsFor(BEN))
    expect((await other.live.open(SHARED_ID, BEN.userId, BEN.name)).ok).toBe(true)
    const theirs = (await other.documents.get('d1'))!
    await other.documents.save({ ...theirs, updatedAt: LATER, sections: [{ ...theirs.sections[0]!, body: 'ارتفع النهر في الليل. ثم هدأ.' }] })
    await other.live.sendNow()
    await until(() => server.core.currentDocument('d1')!.doc.textContent.includes('ثم هدأ.'), 'their words on the server')

    studio.live.keepEvery(ANA.userId, ANA.name, [listing(200)], Date.now())
    await until(async () => (await own.sharedCopies.get(ANA.userId, SHARED_ID))?.keptAt === 200, 'the project kept again')
    expect(opened).toHaveLength(2)
    // Its card's time is now when Ben wrote.
    expect((await own.sharedCopies.get(ANA.userId, SHARED_ID))!.contents).toEqual({ documentCount: 1, lastWorkedAt: LATER })
    await server.drop(ANA.userId)
    const offline = door(own, counted(server, ANA, []))
    expect((await offline.live.open(SHARED_ID, ANA.userId, ANA.name)).ok).toBe(true)
    expect(await bodyOf(offline)).toBe('ارتفع النهر في الليل. ثم هدأ.')
  })

  it('is not open while it is only being kept: an act that needs it open opens it, finds its documents, and it stays open (S-12)', async () => {
    const seed = buildProjectSeed({ project: PROJECT, documents: [DOCUMENT], takes: {}, cuts: {}, savedLines: [] }, (doc) => manuscriptCodec.toManuscript(doc).toJSON())
    const server = (await FakeProjectServer.create(SHARED_ID, ANA.userId, seed))!
    const base = createMemoryStorage()
    // The keeper is held at its copy's write, with the project arrived and not yet let go.
    let reached = false
    let letThrough!: () => void
    const gate = new Promise<void>((resolve) => {
      letThrough = resolve
    })
    const own: StudioStorage = {
      ...base,
      sharedCopies: {
        ...base.sharedCopies,
        update: async (userId, sharedId, change, create) => {
          if (change.snapshot) {
            reached = true
            await gate
          }
          return base.sharedCopies.update(userId, sharedId, change, create)
        },
      },
    }
    const studio = door(own, counted(server, ANA, []))
    studio.live.keepEvery(ANA.userId, ANA.name, [listing(100)], Date.now())
    await until(() => reached, 'the project arrived for its copy')

    // Kept only: no page shows it and the studio's stores hold nothing of it, so it is not
    // open, and Duplicate or Rename opens it before it reads it.
    expect(studio.live.content(SHARED_ID)).toBeNull()
    expect((await studio.documents.list()).map((summary) => summary.id)).toEqual([])
    expect((await studio.live.open(SHARED_ID, ANA.userId, ANA.name)).ok).toBe(true)
    expect(studio.live.content(SHARED_ID)!.documents.map((document) => document.id)).toEqual(['d1'])
    expect((await studio.documents.list()).map((summary) => summary.id)).toEqual(['d1'])
    expect(await bodyOf(studio)).toBe('ارتفع النهر في الليل.')

    // The keeper's copy is written now, and the keeper lets nothing go: the project is the
    // writer's until the act is done with it.
    letThrough()
    await until(async () => (await base.sharedCopies.get(ANA.userId, SHARED_ID))?.keptAt === 100, 'its copy written')
    for (let turn = 0; turn < 20; turn += 1) await wait(5)
    expect(studio.live.content(SHARED_ID)!.documents.map((document) => document.id)).toEqual(['d1'])
    expect((await studio.documents.list()).map((summary) => summary.id)).toEqual(['d1'])
    studio.live.release(SHARED_ID)
    expect(studio.live.content(SHARED_ID)).toBeNull()
  })
})

describe.skipIf(!hasSqlite)('access ended, fenced on this device (S-8, S-12)', () => {
  const benListing = (updatedAt: number): SharedCopyListing => ({ ...listing(updatedAt), role: 'editor' })
  const copyOf = (own: StudioStorage) => own.sharedCopies.get(BEN.userId, SHARED_ID)

  /** Ben keeps the project, opens it, and is removed while it is open: its copy goes. */
  async function removedWhileOpen() {
    const seed = buildProjectSeed({ project: PROJECT, documents: [DOCUMENT], takes: {}, cuts: {}, savedLines: [] }, (doc) => manuscriptCodec.toManuscript(doc).toJSON())
    const server = (await FakeProjectServer.create(SHARED_ID, ANA.userId, seed))!
    const own = createMemoryStorage()
    const opened: string[] = []
    const studio = door(own, counted(server, BEN, opened))
    // The list asked for while he was still in it.
    const askedBefore = Date.now()
    studio.live.keepEvery(BEN.userId, BEN.name, [benListing(100)], askedBefore)
    await until(async () => (await copyOf(own))?.keptAt === 100, 'the project kept here')
    expect((await studio.live.open(SHARED_ID, BEN.userId, BEN.name)).ok).toBe(true)
    server.core.updateAccess({ requestsWaiting: 0, generalAccess: 'off', members: { [ANA.userId]: 'owner' } })
    await until(async () => (await own.sharedCopies.endedAt(BEN.userId, SHARED_ID)) !== null, 'its copy gone, its fence standing')
    return { server, own, opened, studio, askedBefore }
  }

  it('keeps nothing of it from a list asked for before the access ended, and keeps it again from one asked for after', async () => {
    const { server, own, opened, studio, askedBefore } = await removedWhileOpen()
    expect(await copyOf(own)).toBeUndefined()
    const sockets = opened.length

    // The list read before he was removed arrives now, still naming the project: nothing is
    // fetched, though this server would let the connection in, and nothing is kept.
    studio.live.keepEvery(BEN.userId, BEN.name, [benListing(100)], askedBefore)
    for (let turn = 0; turn < 60; turn += 1) await wait(5)
    expect(opened).toHaveLength(sockets)
    expect(await copyOf(own)).toBeUndefined()
    expect(await own.sharedCopies.endedAt(BEN.userId, SHARED_ID)).not.toBeNull()
    // Nor does any write reach it, whichever part of the studio begins it.
    expect(await own.sharedCopies.update(BEN.userId, SHARED_ID, { personName: BEN.name, listing: benListing(100) }, true)).toBe(false)

    // Added back: a list asked for now names it, and it is kept again.
    server.core.updateAccess({ requestsWaiting: 0, generalAccess: 'off', members: { [ANA.userId]: 'owner', [BEN.userId]: 'editor' } })
    studio.live.keepEvery(BEN.userId, BEN.name, [benListing(200)], Date.now())
    await until(async () => (await copyOf(own))?.keptAt === 200, 'the project kept again')
    expect((await copyOf(own))!.snapshot).not.toBeNull()
    expect(await own.sharedCopies.endedAt(BEN.userId, SHARED_ID)).toBeNull()
  })

  it('makes it theirs again when the server lets them in: its copy is kept as it changes', async () => {
    const { server, own, studio } = await removedWhileOpen()
    server.core.updateAccess({ requestsWaiting: 0, generalAccess: 'off', members: { [ANA.userId]: 'owner', [BEN.userId]: 'editor' } })
    // Opened from the invitation's link, before any list is read again.
    expect((await studio.live.open(SHARED_ID, BEN.userId, BEN.name)).ok).toBe(true)
    await until(async () => (await copyOf(own))?.snapshot != null, 'its copy written again')
    expect(await own.sharedCopies.endedAt(BEN.userId, SHARED_ID)).toBeNull()
  })
})
