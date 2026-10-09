/**
 * Two studios in one shared project (S-6a brief, "The proof"): each is the real editor page on
 * a real `StudioProvider`, over the shared projects' door (`withSharedProjects` + the canvas's
 * own codec), joined to the real project server — `apps/share`'s `ProjectRoomCore` on
 * `node:sqlite` — through a fake socket (`features/sharing/testing/fakeProjectServer.ts`,
 * built on S-3's own fakes). Ana types and Ben's page shows it; Ana comments, renames the
 * document, files a take, and Ben's studio has each; Ana moves a section and both pages show
 * the new order; the footer stays Saved while the words go; the connection drops and the footer
 * says Offline; it comes back and each studio has what the other did meanwhile. A shared
 * document is never dirty and Save does nothing to it (the menu row's reason is proved in
 * `disabledSaysWhy.test.ts`, with the rest of the File menu's).
 *
 * Typing goes through each page's own `EditorView`, as every canvas test in this suite types
 * (`view.dispatch(tr.insertText(…))`); the views are found by recording the ones the page
 * builds. Skips itself where this Node has no `node:sqlite`, as the server's own suites do.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, collectionsView, projectDocumentIds } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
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

const AT = '2026-09-24T10:00:00.000Z'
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
      { id: `${id}-s3`, title: 'End', body: 'The last words.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

/** The body the owner's studio sent when the project was first shared (S-5). */
function seed() {
  return buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', 'Script'), document_('d2', 'Notes')], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
}

interface Studio {
  readonly name: string
  readonly userId: string
  readonly host: HTMLElement
  readonly root: Root
  readonly door: StudioStorage
  latest: StudioValue | null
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

/** Flushes until `done` holds; a wall-clock backstop, as the suite's other waits have. */
async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

/** A studio signed in as this person, with the shared project open on its first document. */
async function openStudio(server: FakeProjectServer, name: string, userId: string, role: 'owner' | 'editor'): Promise<Studio> {
  const door = withSharedProjects(createMemoryStorage(), (own, emit) =>
    Promise.resolve(
      createDoor(own, emit, { serverUrl: 'https://share.test', WebSocketImpl: server.socketsFor({ userId, name, role }), backoffMs: () => 10 }),
    ),
  )
  const host = document.createElement('div')
  document.body.append(host)
  const studio: Studio = { name, userId, host, root: createRoot(host), door, latest: null }
  mounted.push(studio)
  function Probe() {
    studio.latest = useStudio()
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
    const outcome = await door.live.open(SHARED_ID, userId)
    if (!outcome.ok) throw new Error(`${name} could not open the project`)
    documentId = outcome.documentId
  })
  expect(documentId).toBe('d1')
  await act(async () => {
    await studio.latest!.openDocument(documentId!)
  })
  await until(() => host.querySelector('.pc-editor') !== null && viewOf(studio) !== null, `${name}'s page`)
  return studio
}

function viewOf(studio: Studio): EditorView | null {
  return views.filter((view) => !view.isDestroyed && studio.host.contains(view.dom)).at(-1) ?? null
}

/** Types at the end of a section's words, on this studio's own page. */
function type(studio: Studio, sectionId: string, text: string) {
  const view = viewOf(studio)!
  let at = -1
  view.state.doc.forEach((node, offset) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) at = offset + node.nodeSize - 2
  })
  if (at < 0) throw new Error(`no section ${sectionId}`)
  act(() => {
    view.dispatch(view.state.tr.insertText(text, at))
  })
}

function page(studio: Studio): string {
  return studio.host.querySelector('.pc-editor')?.textContent ?? ''
}

function pageOrder(studio: Studio): string[] {
  return [...studio.host.querySelectorAll('.pc-editor [data-section-id]')].map((el) => el.getAttribute('data-section-id') ?? '')
}

function footer(studio: Studio): string {
  return studio.host.querySelector('.ed-statusbar-saved')?.textContent ?? ''
}

function body(studio: Studio, sectionId: string): string {
  return studio.latest!.activeDocument!.sections.find((section) => section.id === sectionId)?.body ?? ''
}

/** A fresh server holding the project, as S-5 left it. */
async function projectServer(): Promise<FakeProjectServer> {
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', seed())
  if (!server) throw new Error('node:sqlite went missing')
  return server
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('two studios in one shared project', () => {
  it('opens the whole project and keeps the text, the records and the order live between them', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    await until(() => footer(ana) === 'Saved' && footer(ben) === 'Saved', 'both saved')
    // The scene marker is drawn on a shared page too, and never sent: the server's copy has none.
    expect(ana.host.querySelector('.pc-marker')?.textContent).toBe('Hook')
    expect(JSON.stringify(server.core.currentDocument('d1')!.doc.toJSON())).not.toContain('"marker":"Hook"')

    // Ana types; Ben's page and Ben's document show it. A batch waiting for its turn is not
    // late, so the footer stays Saved (ADR 0249 point 2).
    type(ana, 'd1-s1', ' Ana was here.')
    expect(footer(ana)).toBe('Saved')
    await until(() => page(ben).includes('Ana was here.'), "Ana's words on Ben's page")
    expect(body(ben, 'd1-s1')).toBe('The first words. Ana was here.')
    await until(() => footer(ana) === 'Saved', "Ana's footer saved")
    expect(ana.latest!.dirty).toBe(false)

    // Ana comments on words; Ben's studio has the comment.
    act(() => ana.latest!.addRangeComment('d1-s2', 4, 10, 'Check this'))
    await until(() => ben.latest!.activeDocument!.comments?.some((comment) => comment.body === 'Check this') === true, 'the comment at Ben')

    // Ana renames the document; Ben's Navigator and Ben's library have the new name. It travels
    // in the manuscript's name node, which the page does not draw (`canvas/titleOffPage.ts`).
    await act(async () => {
      await ana.latest!.renameDocument('d1', 'The script')
    })
    await until(() => ben.latest!.activeDocument!.title === 'The script', 'the new name at Ben')
    await until(() => ben.latest!.documents.some((summary) => summary.id === 'd1' && summary.title === 'The script'), "the new name in Ben's library")
    await until(
      () => ben.host.querySelector('[role="tree"] [aria-current="page"] .pt-label')?.textContent === 'The script',
      "the new name in Ben's Navigator",
    )
    expect(ben.host.querySelector('.pc-title')).toBeNull()
    expect(page(ben)).not.toContain('The script')

    // Ana files a take of a section; Ben's studio has it.
    act(() => ana.latest!.addTake('d1-s3'))
    await until(() => ben.latest!.takes.takes.length === 1, 'the take at Ben')
    expect(ben.latest!.takes.anchors[0]!.sectionId).toBe('d1-s3')

    // Ana moves a section; the server makes the move, and both pages show the new order.
    act(() => ana.latest!.reorderSections('d1-s3', 'd1-s1'))
    const moved = ['d1-s3', 'd1-s1', 'd1-s2']
    await until(() => pageOrder(ana).join() === moved.join() && pageOrder(ben).join() === moved.join(), 'the new order on both pages')
    expect(ana.latest!.activeDocument!.sections.map((section) => section.id)).toEqual(moved)
    expect(ben.latest!.activeDocument!.sections.map((section) => section.id)).toEqual(moved)
    // Nothing was lost on the way: Ana's typing is still in the section that did not move.
    expect(body(ben, 'd1-s1')).toBe('The first words. Ana was here.')

    // Ana's connection drops. The footer says so; her typing waits; Ben goes on.
    await act(async () => {
      await server.drop('ana')
    })
    await until(() => footer(ana) === 'Offline', 'Offline at Ana')
    type(ana, 'd1-s2', ' Written offline.')
    type(ben, 'd1-s3', ' Ben meanwhile.')
    await flush()
    expect(footer(ana)).toBe('Offline')
    expect(page(ben)).not.toContain('Written offline.')

    // It comes back: each studio catches up with the other.
    server.restore('ana')
    await until(() => page(ana).includes('Ben meanwhile.') && page(ben).includes('Written offline.'), 'both caught up')
    await until(() => footer(ana) === 'Saved' && footer(ben) === 'Saved', 'both saved again')
    expect(body(ana, 'd1-s2')).toBe(body(ben, 'd1-s2'))
    expect(ana.latest!.activeDocument!.sections.map((section) => section.id)).toEqual(moved)

    // And the server holds all of it, saved as it changed.
    const onServer = manuscriptCodec.read(server.core.currentDocument('d1')!.doc)
    expect(onServer.title).toBe('The script')
    expect(onServer.sections.map((section) => section.id)).toEqual(moved)
    expect(onServer.sections.map((section) => section.body)).toEqual([
      'The last words. Ben meanwhile.',
      'The first words. Ana was here.',
      'The middle words. Written offline.',
    ])
    const records = server.store.liveRecords()
    expect(Object.values(records.comments ?? {}).map((comment) => comment.body)).toEqual(['Check this'])
    expect(Object.values(records.takes ?? {}).map((take) => take.kind).sort()).toEqual(['anchor', 'take'])
  }, 60_000)
})

describe.skipIf(!hasSqlite)('saving, for a shared project', () => {
  it('is never dirty, and Save has nothing to do; the writer\'s own document is as it was', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    expect(ana.latest!.liveSaveState).toBe('saved')
    type(ana, 'd1-s1', ' More.')
    expect(ana.latest!.dirty).toBe(false)
    await act(async () => {
      await ana.latest!.save()
    })
    expect(ana.latest!.saving).toBe(false)
    expect(ana.latest!.savedTick).toBe(0)
    await until(() => footer(ana) === 'Saved', 'saved')

    // A shared document deleted leaves the project on the server and stays there, among the
    // project's deleted documents, never in the deleter's own Trash (S-12); put back, it returns.
    const onServer = () => projectDocumentIds(collectionsView(server.store.liveRecords()))
    await act(async () => {
      await ana.latest!.deleteDocument('d2')
    })
    await until(() => onServer().join() === 'd1', 'd2 out of the project')
    await until(() => !ana.latest!.documents.some((summary) => summary.id === 'd2'), "d2 out of Ana's library")
    expect(ana.latest!.trashedDocuments.map((summary) => summary.id)).not.toContain('d2')
    expect(ana.latest!.deletedDocumentsOf('p1')).toEqual([expect.objectContaining({ id: 'd2', title: 'Notes' })])
    await act(async () => {
      await ana.latest!.restoreDeletedDocument('d2')
    })
    await until(() => onServer().join() === 'd1,d2', 'd2 back in the project')
    expect(ana.latest!.deletedDocumentsOf('p1')).toEqual([])

    // A document of the writer's own, in the same studio: no saving state, and dirty once
    // it changes, waiting for Save (ADR 0011).
    await act(async () => {
      await ana.door.documents.save({ ...document_('mine', 'Mine'), projectId: 'own' })
      await ana.latest!.openDocument('mine')
    })
    await until(() => ana.latest!.activeDocument?.id === 'mine', 'the writer\'s own document')
    expect(ana.latest!.liveSaveState).toBeNull()
    act(() => ana.latest!.renameActive('Mine, renamed'))
    expect(ana.latest!.dirty).toBe(true)
    expect(footer(ana)).toBe('Unsaved changes')
  }, 30_000)
})
