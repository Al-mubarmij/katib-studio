/**
 * A document deleted inside a shared project (S-12,
 * `restoring-a-deleted-page-inside-a-shared-item.md`): it leaves the project for everyone and
 * stays on the server, among the project's deleted documents, never in the deleter's own
 * Trash; any editor restores it (the provider's `deletedDocumentsOf` and
 * `restoreDeletedDocument`, which File ▸ Show deleted documents reads), or the deleter with the
 * notice's Undo; a viewer sees them and cannot. The window itself is proved in
 * `pages/share/DeletedDocumentsWindow.test.tsx`, and its place in the File menu through the
 * shell in `openSharedProject.test.tsx`.
 *
 * The harness is `sharedProjectLive.test.tsx`'s: the real editor page on a real
 * `StudioProvider`, over the shared projects' door, joined to `apps/share`'s `ProjectRoomCore`
 * on `node:sqlite` through a fake socket. Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, collectionsView, projectDocumentIds } from '@katib/core/sharedProject'
import type { ProjectRole } from '@katib/core/sharedProject/roles'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { createMemoryStorage, type DeletedDocument, type StudioStorage } from '@/shared/persistence/studioStorage'
import { useDeletedDocuments } from '@/pages/share/useDeletedDocuments'
import { EditorPage } from '@/pages/editor/EditorPage'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'

const views = vi.hoisted(() => [] as EditorView[])
vi.mock('prosemirror-view', async (importOriginal) => {
  const actual = await importOriginal<typeof ProseMirrorView>()
  class RecordedView extends actual.EditorView {
    constructor(...args: ConstructorParameters<typeof actual.EditorView>) {
      super(...args)
      views.push(this)
    }
  }
  return { ...actual, EditorView: RecordedView }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-25T10:00:00.000Z'
const SHARED_ID = 'srv-1'

function document_(id: string, title: string): StudioDocument {
  return {
    id,
    title,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: `${id}-s1`, role: 'hook', title: 'Opening', body: 'The first words.' },
      { id: `${id}-s2`, title: 'Middle', body: 'The middle words.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

function seed() {
  return buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', 'Script'), document_('d2', 'Notes')], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
}

interface Studio {
  readonly host: HTMLElement
  readonly root: Root
  readonly door: StudioStorage
  latest: StudioValue | null
  /** The project's deleted documents as File ▸ Show deleted documents lists them. */
  deleted: readonly DeletedDocument[]
}

const mounted: Studio[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  views.length = 0
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  for (const studio of mounted.splice(0)) {
    act(() => studio.root.unmount())
    studio.door.live.keepOnly(null)
    studio.host.remove()
  }
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
  })
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

/** A studio signed in as this person, with the shared project open on its first document. */
async function openStudio(server: FakeProjectServer, name: string, userId: string, role: ProjectRole): Promise<Studio> {
  const door = withSharedProjects(createMemoryStorage(), (inner, emit) =>
    Promise.resolve(
      createDoor(inner, emit, { serverUrl: 'https://share.test', WebSocketImpl: server.socketsFor({ userId, name, role }), backoffMs: () => 10 }),
    ),
  )
  const host = document.createElement('div')
  document.body.append(host)
  const studio: Studio = { host, root: createRoot(host), door, latest: null, deleted: [] }
  mounted.push(studio)
  function Probe() {
    studio.latest = useStudio()
    studio.deleted = useDeletedDocuments('p1', studio.latest.deletedDocumentsOf)
    return null
  }
  act(() => {
    studio.root.render(
      <StudioProvider storage={door}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await flush()
  let documentId: string | null = null
  await act(async () => {
    const outcome = await door.live.open(SHARED_ID, userId, name)
    if (!outcome.ok) throw new Error(`${name} could not open the project`)
    documentId = outcome.documentId
  })
  await act(async () => {
    await studio.latest!.openDocument(documentId!)
  })
  await until(() => host.querySelector('.pc-editor') !== null, `${name}'s page`)
  return studio
}

const notice = (studio: Studio) => studio.latest!.notice?.text ?? ''
const onServer = (server: FakeProjectServer) => projectDocumentIds(collectionsView(server.store.liveRecords()))

async function projectServer(): Promise<FakeProjectServer> {
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', seed())
  if (!server) throw new Error('node:sqlite went missing')
  return server
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('a document deleted inside a shared project (S-12)', () => {
  it("stays on the server for every editor to restore, and never in the deleter's own Trash", async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    await act(async () => {
      await ana.latest!.deleteDocument('d2')
    })
    // The title is isolated, so an Arabic title keeps its own direction (ADR 0237).
    expect(notice(ana)).toBe('Moved "\u2068Notes\u2069" to Trash')
    await until(() => onServer(server).join() === 'd1', 'd2 out of the project')
    // Kept on the server, its writing and all.
    expect(manuscriptCodec.read(server.core.currentDocument('d2')!.doc).sections.map((section) => section.body)).toContain('The middle words.')
    expect(ana.latest!.trashedDocuments.map((summary) => summary.id)).not.toContain('d2')
    expect(ana.latest!.deletedDocumentsOf('p1')).toEqual([expect.objectContaining({ id: 'd2', title: 'Notes' })])
    await until(() => ben.latest!.deletedDocumentsOf('p1').length === 1, "the deleted document at Ben's")
    expect(ben.latest!.deletedDocumentsOf('p1')).toEqual([expect.objectContaining({ id: 'd2', title: 'Notes' })])
    // S-12b: when it went, on its own record, and what it holds, to read, for everyone.
    await until(() => ben.latest!.deletedDocumentsOf('p1')[0]!.deletedAt !== '', "the time it went, at Ben's")
    const [kept] = ben.latest!.deletedDocumentsOf('p1')
    expect(Number.isNaN(Date.parse(kept!.deletedAt))).toBe(false)
    expect(kept!.document.sections.map((section) => section.body)).toContain('The middle words.')
    await until(() => !ben.latest!.documents.some((summary) => summary.id === 'd2'), "d2 out of Ben's library")

    // Ben restores what Ana deleted: it is back for everyone, where it was.
    await act(async () => {
      await ben.latest!.restoreDeletedDocument('d2')
    })
    await until(() => onServer(server).join() === 'd1,d2', 'd2 back in the project')
    await until(() => ana.latest!.documents.some((summary) => summary.id === 'd2' && summary.title === 'Notes'), "d2 back in Ana's library")
    expect(ana.latest!.deletedDocumentsOf('p1')).toEqual([])
    expect(ben.latest!.deletedDocumentsOf('p1')).toEqual([])
    // Back in the project, it is no longer marked deleted (S-12b).
    await until(() => server.store.liveRecords().document?.d2?.deletedAt === null, 'the mark cleared on the server')
  }, 60_000)

  it('arrives in the list of deleted documents on another device as it is deleted, and leaves it as it is restored', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    expect(ben.deleted).toEqual([])
    await act(async () => {
      await ana.latest!.deleteDocument('d2')
    })
    // Ben's list is read again as the delete arrives from the server, with nothing done at Ben's.
    await until(() => ben.deleted.some((deleted) => deleted.id === 'd2'), "the deleted document in Ben's list")
    await until(() => ben.deleted[0]!.deletedAt !== '', "the time it went, in Ben's list")
    await act(async () => {
      await ana.latest!.restoreDeletedDocument('d2')
    })
    await until(() => ben.deleted.length === 0, "Ben's list empty again")
  }, 60_000)

  it("comes back with the delete notice's Undo", async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    await act(async () => {
      await ana.latest!.deleteDocument('d2')
    })
    await until(() => onServer(server).join() === 'd1', 'd2 out of the project')
    const undo = [...ana.host.querySelectorAll<HTMLButtonElement>('.toast__action')].find((button) => button.textContent === 'Undo')!
    act(() => undo.click())
    await until(() => onServer(server).join() === 'd1,d2', 'd2 back in the project')
  }, 60_000)

  it('shows a viewer the deleted documents, and keeps them deleted when a viewer asks', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const vic = await openStudio(server, 'Vic', 'vic', 'viewer')
    await act(async () => {
      await ana.latest!.deleteDocument('d2')
    })
    await until(() => vic.latest!.deletedDocumentsOf('p1').length === 1, "the deleted document at Vic's")
    await act(async () => {
      await vic.latest!.restoreDeletedDocument('d2')
    })
    // The role greys the control; one that reaches the door anyway says why (ADR 0236 §1.8).
    await until(() => notice(vic) === 'You can view this project but not change it.', 'why')
    await flush()
    expect(onServer(server)).toEqual(['d1'])
  }, 60_000)
})
