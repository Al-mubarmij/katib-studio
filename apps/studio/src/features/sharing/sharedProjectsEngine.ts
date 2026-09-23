/**
 * The door to projects on the studio's server (S-6a; ADR 0236 §4, "Each device's copy"). A
 * shared project's documents, its project record, and its takes, cuts and saved lines are read
 * from that project's `SharedProjectClient` and written to it; everything else, and every
 * project that is not open through the server, is the writer's own door's (`own`), untouched.
 * `sharedProjectsDoor.ts` routes to this file by id, once it has been loaded; nothing of it
 * reaches a writer who never opens a shared project.
 *
 * READING is `@katib/core/sharedProject`'s `read.ts`, the exact inverse of the seed S-5 sent,
 * with each manuscript read off the canvas's own document (`ManuscriptCodec.read`, the
 * studio's `snapshotProse`). WRITING goes out at once: record changes for everything beside
 * the manuscript (`read.ts`'s `*Changes`), and for the manuscript either the canvas's own
 * transactions (`LiveManuscript`, the text as it is typed) or, for a change made outside the
 * canvas, the canvas's own patch planner turned into one transaction on the shared state. A
 * section move is never a delete and an insert here: it goes to the server as what the person
 * meant (`moveSection`), and the server's steps bring it back (ADR 0236 §4, "Moves").
 *
 * WHAT ARRIVES from someone else is told to the provider as a `LiveChange`, one per kind of
 * thing it touches (a document, the list of documents, the projects, takes, cuts, saved lines,
 * the saving state), and to the one canvas on a document as the new state.
 *
 * Nothing here is written to the browser's storage but the writer's own view state: which
 * document they last had open in each shared project (`own.viewState`).
 */
import type { Node as PMNode } from 'prosemirror-model'
import type { EditorState, Plugin, Transaction } from 'prosemirror-state'
import { documentWordCount, type DocTakes, type DocumentSummary, type Project, type SavedLine, type StudioDocument } from '@katib/core'
import {
  cutsChanges,
  documentChanges,
  newClientId,
  newRecordId,
  projectChanges,
  projectDocumentIds,
  projectEntryChanges,
  readCuts,
  readDocument,
  readProject,
  readSavedLines,
  readTakes,
  removeDocumentChanges,
  savedLinesChanges,
  sharedProjectRecordId,
  SharedProjectClient,
  takesChanges,
  type Manuscript,
  type RecordOp,
  type SharedProjectEvent,
} from '@katib/core/sharedProject'
import type { Cut } from '@/shared/persistence/cutsStore'
import type { LiveChange, LiveManuscript, LiveOpenOutcome, LiveSaveState, StudioStorage } from '@/shared/persistence/studioStorage'
import { ProjectConnection } from './projectConnection'
import { SERVER_URL } from './sharingClient'

/** One section move, as the server takes it: this section before that one, or at the end. */
export interface SectionMove {
  sectionId: string
  before: string | null
}

/** The canvas's own translation between a document and its manuscript (`pages/share/sharedManuscript.ts`). */
export interface ManuscriptCodec {
  /** A document's manuscript, as the canvas builds it, with no scene markers. */
  toManuscript: (document: StudioDocument) => PMNode
  /** A manuscript's title and sections, as the canvas reads them. */
  read: (doc: PMNode) => Manuscript
  /** The transaction that brings `state` to `document`'s manuscript, and the moves it leaves to the server. */
  patch: (state: EditorState, document: StudioDocument) => { tr: Transaction | null; moves: readonly SectionMove[] }
}

export interface SharedProjectsEngineOptions {
  codec: ManuscriptCodec
  serverUrl?: string
  WebSocketImpl?: typeof WebSocket
  backoffMs?: (attempt: number) => number
}

/** The parts of the door this file answers for a shared project. */
export type SharedProjectsDoor = Pick<StudioStorage, 'documents' | 'projects' | 'takes' | 'cuts' | 'savedLines'> & {
  live: Omit<StudioStorage['live'], 'subscribe'>
}

/** The writer's own view state: the document they last had open in each shared project. */
const LAST_DOCUMENT_KEY = 'katib.sharedProjects.lastDocument'

/** One shared project open through the server. */
interface Held {
  readonly sharedId: string
  readonly userId: string
  readonly client: SharedProjectClient
  readonly connection: ProjectConnection
  readonly joined: Promise<boolean>
  resolveJoined: (joined: boolean) => void
  /** Has joined at least once: its records and documents are the server's. */
  live: boolean
  projectId: string | null
  /** Closed once nothing of this studio's is waiting to reach the server. */
  closing: boolean
  readonly canvasPlugins: Map<string, readonly Plugin[]>
  readonly bindings: Map<string, Binding>
  /** Each document as last written or read, so a field that did not change is passed over. */
  readonly lastWritten: Map<string, StudioDocument>
  /** The documents whose `lastWritten` is still what the project holds: nothing has arrived
   *  for them since, so reading one answers the very value the studio wrote. */
  readonly fresh: Set<string>
  lastProject: Project | undefined
  /** New documents the server has not sent back yet, and the frame that asked for each. */
  readonly pendingAdds: Map<string, StudioDocument>
  readonly addRefs: Map<number, string>
  /** Each document's title as last told to the library. */
  readonly titles: Map<string, string>
  unsubscribe: () => void
}

/** The manuscript of one document, for the one canvas on it. */
class Binding implements LiveManuscript {
  attached = false
  lastState: EditorState | null = null
  private dispatching = false
  private readonly listeners = new Set<(state: EditorState) => void>()

  constructor(
    private readonly held: Held,
    private readonly documentId: string,
    private readonly remember: (documentId: string) => void,
  ) {}

  attach = (plugins: readonly Plugin[]): EditorState => {
    this.held.canvasPlugins.set(this.documentId, plugins)
    this.attached = true
    this.remember(this.documentId)
    const state = this.held.client.reconfigure(this.documentId)!
    this.lastState = state
    return state
  }

  dispatch = (tr: Transaction): EditorState => {
    // The client tells this file what changed while it applies the canvas's own
    // transaction; that is not news to the canvas, which is about to show it.
    this.dispatching = true
    let next: EditorState
    try {
      next = this.held.client.dispatch(this.documentId, tr)
    } finally {
      this.dispatching = false
    }
    this.lastState = next
    return next
  }

  subscribe = (listener: (state: EditorState) => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  detach = (): void => {
    this.held.canvasPlugins.delete(this.documentId)
    this.attached = false
    this.lastState = null
    this.held.client.reconfigure(this.documentId)
  }

  /** The shared state moved other than by this canvas's own `dispatch`. */
  follow(): void {
    if (!this.attached || this.dispatching) return
    const state = this.held.client.documentState(this.documentId)
    if (!state || state === this.lastState) return
    this.lastState = state
    for (const listener of [...this.listeners]) listener(state)
  }
}

function summarise(document: StudioDocument): DocumentSummary {
  return {
    id: document.id,
    title: document.title,
    formatId: document.formatId,
    status: document.status,
    updatedAt: document.updatedAt,
    wordCount: documentWordCount(document),
    projectId: document.projectId,
    ...(document.ancestry === undefined ? {} : { ancestry: document.ancestry }),
    ...(document.sequenceStep === undefined ? {} : { sequenceStep: document.sequenceStep }),
  }
}

/** The document a record in one of a document's collections belongs to: its id's first part. */
function documentOfRecord(recordId: string): string {
  const colon = recordId.indexOf(':')
  return colon === -1 ? recordId : recordId.slice(0, colon)
}

const PROJECT_LEVEL = new Set(['project', 'sharedMaterials'])

export function createSharedProjectsDoor(
  own: StudioStorage,
  emit: (change: LiveChange) => void,
  options: SharedProjectsEngineOptions,
): SharedProjectsDoor {
  const { codec } = options
  const helds = new Map<string, Held>()
  const socketBase = (options.serverUrl ?? SERVER_URL).replace(/^http/, 'ws').replace(/\/+$/, '')

  // ---- the writer's own view state --------------------------------------------------------

  function lastDocuments(): Record<string, string> {
    try {
      const parsed = JSON.parse(own.viewState.get(LAST_DOCUMENT_KEY) ?? '{}') as unknown
      return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, string>) : {}
    } catch {
      return {}
    }
  }

  function rememberLast(sharedId: string, documentId: string): void {
    const all = lastDocuments()
    if (all[sharedId] === documentId) return
    own.viewState.set(LAST_DOCUMENT_KEY, JSON.stringify({ ...all, [sharedId]: documentId }))
  }

  // ---- which shared project holds what -----------------------------------------------------

  function liveHelds(): Held[] {
    return [...helds.values()].filter((held) => held.live)
  }

  function inProject(held: Held, documentId: string): boolean {
    return held.pendingAdds.has(documentId) || projectDocumentIds(held.client).includes(documentId)
  }

  /** The shared project that knows this document: in it, on its way into it, or taken out of it. */
  function holderOfId(documentId: string): Held | null {
    for (const held of liveHelds()) {
      if (held.pendingAdds.has(documentId) || held.client.documentState(documentId) || inProject(held, documentId)) return held
    }
    return null
  }

  function holderOfDocument(document: StudioDocument): Held | null {
    return holderOfId(document.id) ?? liveHelds().find((held) => held.projectId !== null && held.projectId === document.projectId) ?? null
  }

  function holderOfProject(projectId: string): Held | null {
    return liveHelds().find((held) => held.projectId === projectId) ?? null
  }

  function heldDocumentIds(): Set<string> {
    const ids = new Set<string>()
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) ids.add(id)
      for (const id of held.client.documentIds()) ids.add(id)
      for (const id of held.pendingAdds.keys()) ids.add(id)
    }
    return ids
  }

  function newKey(held: Held): () => string {
    return () => newRecordId(held.client.clientId)
  }

  function send(held: Held, ops: readonly RecordOp[]): void {
    if (ops.length > 0) held.client.changeRecords(ops)
  }

  // ---- reading -----------------------------------------------------------------------------

  function read(held: Held, documentId: string): StudioDocument | null {
    const pending = held.pendingAdds.get(documentId)
    if (pending) return pending
    const state = held.client.documentState(documentId)
    if (!state || !inProject(held, documentId)) return null
    const written = held.lastWritten.get(documentId)
    if (written && held.fresh.has(documentId)) return written
    const document = readDocument(held.client, documentId, codec.read(state.doc))
    if (document) {
      held.lastWritten.set(documentId, document)
      held.fresh.add(documentId)
    }
    return document
  }

  function summaries(held: Held): DocumentSummary[] {
    const ids = [...projectDocumentIds(held.client), ...[...held.pendingAdds.keys()]]
    const out: DocumentSummary[] = []
    for (const id of new Set(ids)) {
      const document = read(held, id)
      if (!document) continue
      held.titles.set(id, document.title)
      out.push(summarise(document))
    }
    return out
  }

  function projectOf(held: Held): Project | null {
    const project = readProject(held.client, held.sharedId)
    if (project) held.lastProject = project
    return project
  }

  // ---- writing -----------------------------------------------------------------------------

  /** Brings a document's shared manuscript to `document`: moves as intents, the rest as steps. */
  function patchManuscript(held: Held, document: StudioDocument): void {
    const state = held.client.documentState(document.id)
    if (!state) return
    const { tr, moves } = codec.patch(state, document)
    for (const move of moves) held.client.moveSection(document.id, move.sectionId, move.before)
    if (tr) {
      held.client.dispatch(document.id, tr)
      held.bindings.get(document.id)?.follow()
    }
  }

  function write(document: StudioDocument, options: { manuscript: boolean }): boolean {
    const held = holderOfDocument(document)
    if (!held) return false
    const { client } = held
    if (held.pendingAdds.has(document.id)) {
      held.pendingAdds.set(document.id, document)
    } else if (!client.documentState(document.id)) {
      held.addRefs.set(client.addDocument(document.id, codec.toManuscript(document)), document.id)
      held.pendingAdds.set(document.id, document)
    } else if (options.manuscript || !held.bindings.get(document.id)?.attached) {
      patchManuscript(held, document)
    }
    const ops = documentChanges(client, document, newKey(held), held.lastWritten.get(document.id))
    if (document.projectId === held.projectId) ops.push(...projectEntryChanges(client, document.id, newKey(held)))
    send(held, ops)
    held.lastWritten.set(document.id, document)
    held.fresh.add(document.id)
    return true
  }

  // ---- what arrives ------------------------------------------------------------------------

  function followAll(held: Held): void {
    for (const binding of held.bindings.values()) binding.follow()
  }

  function onDocumentArrived(held: Held, documentId: string): void {
    const pending = held.pendingAdds.get(documentId)
    if (!pending) return
    held.pendingAdds.delete(documentId)
    for (const [ref, id] of [...held.addRefs]) if (id === documentId) held.addRefs.delete(ref)
    // What was typed while the document was on its way goes after it.
    patchManuscript(held, pending)
    emit({ kind: 'documents' })
  }

  function onRecords(held: Held, changed: readonly { collection: string; id: string }[]): void {
    if (changed.length === 0) {
      held.fresh.clear()
      emit({ kind: 'projects' })
      emit({ kind: 'documents' })
      emit({ kind: 'savedLines' })
      for (const documentId of projectDocumentIds(held.client)) {
        emit({ kind: 'document', documentId })
        emit({ kind: 'takes', documentId })
        emit({ kind: 'cuts', documentId })
      }
      return
    }
    const documents = new Set<string>()
    const takes = new Set<string>()
    const cuts = new Set<string>()
    let projects = false
    let list = false
    let savedLines = false
    for (const { collection, id } of changed) {
      if (PROJECT_LEVEL.has(collection)) projects = true
      else if (collection === 'projectDocuments') {
        projects = true
        list = true
      } else if (collection === 'document') {
        documents.add(id)
        list = true
      } else if (collection === 'takes') takes.add(documentOfRecord(id))
      else if (collection === 'cuts') cuts.add(documentOfRecord(id))
      else if (collection === 'savedLines') savedLines = true
      else documents.add(documentOfRecord(id))
    }
    if (projects) emit({ kind: 'projects' })
    if (list) emit({ kind: 'documents' })
    if (savedLines) emit({ kind: 'savedLines' })
    for (const documentId of documents) {
      held.fresh.delete(documentId)
      emit({ kind: 'document', documentId })
    }
    for (const documentId of takes) emit({ kind: 'takes', documentId })
    for (const documentId of cuts) emit({ kind: 'cuts', documentId })
  }

  function onEvent(held: Held, event: SharedProjectEvent): void {
    switch (event.type) {
      case 'status':
        if (event.status === 'live' && !held.live) {
          held.live = true
          held.projectId = sharedProjectRecordId(held.client)
          held.resolveJoined(true)
        }
        emit({ kind: 'saveState' })
        return
      case 'project':
        held.fresh.clear()
        held.projectId = sharedProjectRecordId(held.client)
        for (const documentId of [...held.pendingAdds.keys()]) if (held.client.documentState(documentId)) onDocumentArrived(held, documentId)
        followAll(held)
        return
      case 'document': {
        held.fresh.delete(event.documentId)
        onDocumentArrived(held, event.documentId)
        held.bindings.get(event.documentId)?.follow()
        emit({ kind: 'document', documentId: event.documentId })
        const title = held.titles.get(event.documentId)
        const now = read(held, event.documentId)?.title
        if (title === undefined || now !== title) emit({ kind: 'documents' })
        return
      }
      case 'document-removed':
        held.fresh.delete(event.documentId)
        emit({ kind: 'documents' })
        emit({ kind: 'document', documentId: event.documentId })
        return
      case 'records':
        if (event.remote) onRecords(held, event.changed)
        return
      case 'unconfirmed':
        followAll(held)
        emit({ kind: 'saveState' })
        if (event.count === 0 && held.closing) close(held)
        return
      case 'refused': {
        const documentId = event.ref === null ? undefined : held.addRefs.get(event.ref)
        if (documentId !== undefined) {
          held.addRefs.delete(event.ref!)
          held.pendingAdds.delete(documentId)
          emit({ kind: 'documents' })
        }
        return
      }
      default:
        return
    }
  }

  // ---- opening and closing -----------------------------------------------------------------

  function start(sharedId: string, userId: string): Held {
    let resolveJoined: (joined: boolean) => void = () => {}
    const joined = new Promise<boolean>((resolve) => {
      resolveJoined = resolve
    })
    const canvasPlugins = new Map<string, readonly Plugin[]>()
    const client = new SharedProjectClient({ clientId: newClientId(userId), plugins: (documentId) => canvasPlugins.get(documentId) ?? [] })
    const held: Held = {
      sharedId,
      userId,
      client,
      connection: new ProjectConnection({
        url: `${socketBase}/api/projects/${encodeURIComponent(sharedId)}/live`,
        client,
        WebSocketImpl: options.WebSocketImpl,
        backoffMs: options.backoffMs,
        onClose: () => {
          if (!held.live) held.resolveJoined(false)
          emit({ kind: 'saveState' })
        },
      }),
      joined,
      resolveJoined: (value) => resolveJoined(value),
      live: false,
      projectId: null,
      closing: false,
      canvasPlugins,
      bindings: new Map(),
      lastWritten: new Map(),
      fresh: new Set(),
      lastProject: undefined,
      pendingAdds: new Map(),
      addRefs: new Map(),
      titles: new Map(),
      unsubscribe: () => {},
    }
    held.unsubscribe = client.subscribe((event) => onEvent(held, event))
    helds.set(sharedId, held)
    held.connection.connect()
    return held
  }

  function close(held: Held): void {
    if (helds.get(held.sharedId) !== held) return
    helds.delete(held.sharedId)
    held.unsubscribe()
    held.connection.close()
    held.resolveJoined(false)
    if (held.live) {
      emit({ kind: 'projects' })
      emit({ kind: 'documents' })
      emit({ kind: 'saveState' })
    }
  }

  async function open(sharedId: string, userId: string): Promise<LiveOpenOutcome> {
    let held = helds.get(sharedId)
    if (held && held.userId !== userId) {
      close(held)
      held = undefined
    }
    held ??= start(sharedId, userId)
    held.closing = false
    const joined = await held.joined
    const projectId = joined ? sharedProjectRecordId(held.client) : null
    if (!joined || projectId === null) {
      close(held)
      return { ok: false, reason: 'failed' }
    }
    emit({ kind: 'projects' })
    emit({ kind: 'documents' })
    emit({ kind: 'savedLines' })
    const ids = projectDocumentIds(held.client)
    const last = lastDocuments()[sharedId]
    return { ok: true, projectId, documentId: last !== undefined && ids.includes(last) ? last : (ids[0] ?? null) }
  }

  function keepOnly(sharedId: string | null): void {
    for (const held of [...helds.values()]) {
      if (held.sharedId === sharedId) continue
      held.closing = true
      if (held.client.unconfirmed() === 0) close(held)
    }
  }

  // ---- the door ----------------------------------------------------------------------------

  function saveState(documentId: string): LiveSaveState | null {
    const held = holderOfId(documentId)
    if (!held) return null
    if (held.client.status() !== 'live') return 'offline'
    return held.client.unconfirmed() > 0 || held.pendingAdds.size > 0 ? 'saving' : 'saved'
  }

  function binding(documentId: string): LiveManuscript | null {
    const held = holderOfId(documentId)
    if (!held || !held.client.documentState(documentId) || !inProject(held, documentId)) return null
    let found = held.bindings.get(documentId)
    if (!found) {
      found = new Binding(held, documentId, (id) => rememberLast(held.sharedId, id))
      held.bindings.set(documentId, found)
    }
    return found
  }

  /** Every held document's takes (or cuts), by document, beside the writer's own. */
  function heldTakes(): Record<string, DocTakes> {
    const out: Record<string, DocTakes> = {}
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) {
        const filed = readTakes(held.client, id)
        if (filed.anchors.length > 0 || filed.takes.length > 0) out[id] = filed
      }
    }
    return out
  }

  function heldCuts(): Record<string, Cut[]> {
    const out: Record<string, Cut[]> = {}
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) {
        const list = readCuts<Cut>(held.client, id)
        if (list.length > 0) out[id] = list
      }
    }
    return out
  }

  /** The writer's own entries for the documents a shared project now answers for, kept as they are. */
  function ownPart<T>(state: Record<string, T>, held: ReadonlySet<string>, mine: Record<string, T>): Record<string, T> {
    const out: Record<string, T> = {}
    for (const [id, value] of Object.entries(state)) if (held.has(id)) out[id] = value
    for (const [id, value] of Object.entries(mine)) if (!held.has(id)) out[id] = value
    return out
  }

  function writeTakes(documentId: string, filed: DocTakes): boolean {
    const held = holderOfId(documentId)
    if (!held) return false
    send(held, takesChanges(held.client, documentId, filed, newKey(held)))
    return true
  }

  function writeCuts(documentId: string, list: readonly Cut[]): boolean {
    const held = holderOfId(documentId)
    if (!held) return false
    send(held, cutsChanges(held.client, documentId, list, newKey(held)))
    return true
  }

  function listCuts(documentId: string): Cut[] | null {
    const held = holderOfId(documentId)
    return held ? readCuts<Cut>(held.client, documentId) : null
  }

  function removeCutFromShared(cutId: string): boolean {
    for (const held of liveHelds()) {
      for (const id of projectDocumentIds(held.client)) {
        const list = readCuts<Cut>(held.client, id)
        if (!list.some((cut) => cut.id === cutId)) continue
        send(held, cutsChanges(held.client, id, list.filter((cut) => cut.id !== cutId), newKey(held)))
        return true
      }
    }
    return false
  }

  function heldSavedLines(): SavedLine[] {
    return liveHelds().flatMap((held) => readSavedLines(held.client))
  }

  function writeSavedLines(lines: readonly SavedLine[], ownWrite: (lines: readonly SavedLine[]) => void): void {
    const held = heldDocumentIds()
    for (const project of liveHelds()) {
      const ops = projectDocumentIds(project.client).flatMap((id) => savedLinesChanges(project.client, id, lines, newKey(project)))
      send(project, ops)
    }
    const kept = own.savedLines.readSavedLines().filter((line) => held.has(line.docId))
    ownWrite([...lines.filter((line) => !held.has(line.docId)), ...kept])
  }

  return {
    documents: {
      async list() {
        const mine = await own.documents.list()
        const shared = liveHelds()
        if (shared.length === 0) return mine
        const ids = heldDocumentIds()
        const projects = new Set(shared.map((held) => held.projectId))
        const kept = mine.filter((summary) => !ids.has(summary.id) && !(summary.projectId !== undefined && projects.has(summary.projectId)))
        return [...kept, ...shared.flatMap(summaries)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
      },
      async get(id) {
        const held = holderOfId(id)
        if (!held) return own.documents.get(id)
        return read(held, id) ?? undefined
      },
      async save(document) {
        if (write(document, { manuscript: true })) return
        await own.documents.save(document)
      },
      async delete(id) {
        const held = holderOfId(id)
        if (!held) return own.documents.delete(id)
        held.pendingAdds.delete(id)
        send(held, removeDocumentChanges(held.client, id))
        emit({ kind: 'documents' })
      },
    },
    projects: {
      async list() {
        const mine = await own.projects.list()
        const shared = liveHelds()
        if (shared.length === 0) return mine
        const projects = shared.map(projectOf).filter((project): project is Project => project !== null)
        const ids = new Set(projects.map((project) => project.id))
        return [...mine.filter((project) => !ids.has(project.id)), ...projects]
      },
      async save(project) {
        const held = holderOfProject(project.id)
        if (!held) return own.projects.save(project)
        send(held, projectChanges(held.client, project, newKey(held), held.lastProject))
        held.lastProject = project
      },
      async delete(id) {
        if (!holderOfProject(id)) return own.projects.delete(id)
        throw new Error('A shared project is not deleted from here.')
      },
    },
    takes: {
      readTakes: (docId) => {
        const held = holderOfId(docId)
        return held ? readTakes(held.client, docId) : own.takes.readTakes(docId)
      },
      writeTakes: (docId, filed) => {
        if (!writeTakes(docId, filed)) own.takes.writeTakes(docId, filed)
      },
      clearTakes: (docId) => {
        if (!writeTakes(docId, { anchors: [], takes: [] })) own.takes.clearTakes(docId)
      },
      readTakesState: () => ({ ...own.takes.readTakesState(), ...heldTakes() }),
      writeTakesStateVerified: (state) => {
        const held = heldDocumentIds()
        for (const [docId, filed] of Object.entries(state)) if (held.has(docId)) writeTakes(docId, filed)
        own.takes.writeTakesStateVerified(ownPart(own.takes.readTakesState(), held, state))
      },
      writeTakesVerified: (docId, filed) => {
        if (!writeTakes(docId, filed)) own.takes.writeTakesVerified(docId, filed)
      },
    },
    cuts: {
      appendCut: (cut) => {
        const list = listCuts(cut.docId)
        if (!list || !writeCuts(cut.docId, [cut, ...list])) own.cuts.appendCut(cut)
      },
      appendCutVerified: (cut) => {
        const list = listCuts(cut.docId)
        if (!list || !writeCuts(cut.docId, [cut, ...list])) own.cuts.appendCutVerified(cut)
      },
      listCuts: (docId) => listCuts(docId) ?? own.cuts.listCuts(docId),
      removeCut: (cutId) => {
        if (!removeCutFromShared(cutId)) own.cuts.removeCut(cutId)
      },
      removeCutVerified: (cutId) => {
        if (!removeCutFromShared(cutId)) own.cuts.removeCutVerified(cutId)
      },
      clearCuts: (docId) => {
        if (!writeCuts(docId, [])) own.cuts.clearCuts(docId)
      },
      readCutsState: () => ({ ...own.cuts.readCutsState(), ...heldCuts() }),
      writeCutsStateVerified: (state) => {
        const held = heldDocumentIds()
        for (const [docId, list] of Object.entries(state)) if (held.has(docId)) writeCuts(docId, list)
        own.cuts.writeCutsStateVerified(ownPart(own.cuts.readCutsState(), held, state))
      },
      replaceCutsVerified: (docId, list) => {
        if (!writeCuts(docId, list)) own.cuts.replaceCutsVerified(docId, list)
      },
      replaceCutsVerifiedAtomic: (docId, list) => {
        if (!writeCuts(docId, list)) own.cuts.replaceCutsVerifiedAtomic(docId, list)
      },
    },
    savedLines: {
      readSavedLines: () => {
        const held = heldDocumentIds()
        if (held.size === 0) return own.savedLines.readSavedLines()
        return [...own.savedLines.readSavedLines().filter((line) => !held.has(line.docId)), ...heldSavedLines()]
      },
      writeSavedLines: (lines) => writeSavedLines(lines, (kept) => own.savedLines.writeSavedLines(kept)),
      writeSavedLinesVerified: (lines) => writeSavedLines(lines, (kept) => own.savedLines.writeSavedLinesVerified(kept)),
    },
    live: {
      saveState,
      write,
      moveSection(documentId, sectionId, before) {
        const held = holderOfId(documentId)
        if (!held || !held.client.documentState(documentId)) return false
        held.client.moveSection(documentId, sectionId, before)
        return true
      },
      manuscript: binding,
      read(documentId) {
        const held = holderOfId(documentId)
        return held ? read(held, documentId) : null
      },
      open,
      keepOnly,
    },
  }
}
