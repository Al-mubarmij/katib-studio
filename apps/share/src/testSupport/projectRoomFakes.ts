/**
 * The project server's tests run the real `ProjectRoomCore` over the real queries on
 * `node:sqlite`, with studios that are real `SharedProjectClient`s from `@katib/core`, joined
 * to it by in-process pipes. Each pipe holds what is in flight in each direction, so a test
 * decides exactly when a message arrives: two people's changes can cross on the way, a
 * connection can drop with messages still unsent, and the core can be thrown away and built
 * again between two messages, as hibernation does. Not a `.test.ts` file: no assertions here.
 */

import type { DatabaseSync } from 'node:sqlite'
import type { Node as PMNode } from 'prosemirror-model'
import { canvasSchema, type CanvasVersioning } from '@katib/core/canvasSchema'
import { HISTORY_QUIET_MS, SHARED_PROJECT_PROTOCOL, SharedProjectClient, type ProjectRole, type ProjectStanding } from '@katib/core/sharedProject'
import type { Access } from '@katib/core/sharedProject/reach'
import {
  ProjectRoomCore,
  type HistoryBucket,
  type FilePart,
  type MaterialFileBucket,
  type ProjectAlarms,
  type ProjectPerson,
  type ProjectSocket,
} from '../projectRoom'
import { ProjectRoomStore, type ProjectSql, type SqlValue } from '../projectRoomStore'
import type { CommentNotice } from '../commentNotices'

type DatabaseSyncClass = typeof import('node:sqlite').DatabaseSync

/** `ProjectSql` over one in-memory `node:sqlite` database, as the Durable Object's own SQLite. */
export function sqliteProjectSql(DatabaseSyncCtor: DatabaseSyncClass): { sql: ProjectSql; db: DatabaseSync } {
  const db = new DatabaseSyncCtor(':memory:')
  const sql: ProjectSql = {
    exec<T>(query: string, ...bindings: SqlValue[]): T[] {
      return db.prepare(query).all(...bindings) as T[]
    },
    transaction<T>(fn: () => T): T {
      db.exec('BEGIN')
      try {
        const result = fn()
        db.exec('COMMIT')
        return result
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
  }
  return { sql, db }
}

export class FakeAlarms implements ProjectAlarms {
  at: number | null = null
  async get(): Promise<number | null> {
    return this.at
  }
  async set(scheduledTimeMs: number): Promise<void> {
    this.at = scheduledTimeMs
  }
  async clear(): Promise<void> {
    this.at = null
  }
}

export class FakeBucket implements HistoryBucket {
  readonly objects = new Map<string, { body: string; customMetadata: Record<string, string> }>()
  failing = false
  async put(key: string, body: string, customMetadata: Record<string, string>): Promise<void> {
    if (this.failing) throw new Error('R2 is down')
    this.objects.set(key, { body, customMetadata })
  }
  async get(key: string): Promise<string | null> {
    if (this.failing) throw new Error('R2 is down')
    return this.objects.get(key)?.body ?? null
  }
  /** Keys a page holds, R2's own 1,000 unless a test wants to see the paging. */
  pageSize = 1000
  async list(prefix: string, cursor: string | null): Promise<{ keys: string[]; cursor: string | null }> {
    if (this.failing) throw new Error('R2 is down')
    // R2's cursor is a place in the listing, not a count: deleting what a page listed does not
    // move it. Here it is the last key listed.
    const keys = [...this.objects.keys()].filter((key) => key.startsWith(prefix) && (cursor === null || key > cursor)).sort()
    const page = keys.slice(0, this.pageSize)
    return { keys: page, cursor: keys.length > this.pageSize ? page[page.length - 1]! : null }
  }
  async delete(keys: readonly string[]): Promise<void> {
    if (this.failing) throw new Error('R2 is down')
    for (const key of keys) this.objects.delete(key)
  }
}

/** MB-3's own bucket: a material's kept file, raw bytes and its content type, keyed the same
 *  way the device's own `materialFilesStore.ts` keys them. */
export class FakeFileBucket implements MaterialFileBucket {
  readonly objects = new Map<string, { bytes: ArrayBuffer; contentType: string }>()
  failing = false
  async has(key: string): Promise<boolean> {
    if (this.failing) throw new Error('R2 is down')
    return this.objects.has(key)
  }
  async put(key: string, bytes: ArrayBuffer, contentType: string): Promise<void> {
    if (this.failing) throw new Error('R2 is down')
    this.objects.set(key, { bytes, contentType })
  }
  async get(key: string): Promise<{ bytes: ArrayBuffer; contentType: string } | null> {
    if (this.failing) throw new Error('R2 is down')
    return this.objects.get(key) ?? null
  }
  async part(key: string, from: number, to: number): Promise<FilePart | null> {
    const held = await this.get(key)
    return held && { bytes: held.bytes.slice(from, to + 1), contentType: held.contentType, size: held.bytes.byteLength }
  }
  /** Keys a page holds, R2's own 1,000 unless a test wants to see the paging (`FakeBucket`'s way). */
  pageSize = 1000
  async list(prefix: string, cursor: string | null): Promise<{ keys: string[]; cursor: string | null }> {
    if (this.failing) throw new Error('R2 is down')
    const keys = [...this.objects.keys()].filter((key) => key.startsWith(prefix) && (cursor === null || key > cursor)).sort()
    const page = keys.slice(0, this.pageSize)
    return { keys: page, cursor: keys.length > this.pageSize ? page[page.length - 1]! : null }
  }
  async delete(keys: readonly string[]): Promise<void> {
    if (this.failing) throw new Error('R2 is down')
    for (const key of keys) this.objects.delete(key)
  }
}

/** The server end of one connection. What it sends waits in `toClient` until delivered. */
export class FakeSocket implements ProjectSocket {
  readonly toClient: string[] = []
  open = true
  closeCode: number | null = null
  private attachment: unknown
  /** Called with every message at the moment the server sends it. */
  onSend: ((text: string) => void) | null = null
  /** Called when the socket closes (S-8: the studio's own tests hear the server close it). */
  onClose: ((code: number) => void) | null = null

  send(data: string): void {
    if (!this.open) throw new Error("Can't call WebSocket send() after close()")
    this.onSend?.(data)
    this.toClient.push(data)
  }
  close(code?: number): void {
    const wasOpen = this.open
    this.open = false
    this.closeCode = code ?? 1000
    if (wasOpen) this.onClose?.(this.closeCode)
  }
  getAttachment(): unknown {
    return this.attachment === undefined ? undefined : structuredClone(this.attachment)
  }
  setAttachment(value: unknown): void {
    this.attachment = structuredClone(value)
  }
}

/** One studio joined to the server: its client, its socket, and what is in flight. */
export interface Pipe {
  readonly name: string
  readonly userId: string
  /** How they came in (S-13): by name unless a test says otherwise. */
  readonly standing: ProjectStanding
  readonly protocol: number
  readonly client: SharedProjectClient
  socket: FakeSocket
  toServer: string[]
}

export class Harness {
  readonly store: ProjectRoomStore
  readonly alarms = new FakeAlarms()
  readonly bucket = new FakeBucket()
  readonly fileBucket = new FakeFileBucket()
  readonly pipes: Pipe[] = []
  /** Every time the object told the list of projects it changed (S-5), and since G-2 what the
   *  project holds (`bytes`). */
  readonly touched: { projectId: string; at: number; bytes: number }[] = []
  /** G-2: the owner's projects are at their storage limit. */
  storageIsFull = false
  /** Every time the object told the list of projects its new name (S-12). */
  readonly renamed: { projectId: string; name: string }[] = []
  core: ProjectRoomCore
  now = 1_790_000_000_000
  private socketCount = 0
  /** Each batch of comment notices the object handed on to be emailed (S-9), after `withNotices()`. */
  readonly noticesSent: { projectId: string; notices: CommentNotice[] }[] = []
  /** Makes the next hand-off fail, as a database that cannot be read does. */
  noticesFailing = false
  private noticesOn = false
  /** The canvas schema's version and upgrade the object is built with (G-1); the schema's own
   *  unless `withCanvas` raises it, as a deploy of a new schema does. */
  private canvas: CanvasVersioning | null = null

  /** G-4: the buckets the core writes through when a test gives its own (the copy of
   *  `backupCopy.ts` over `bucket` and `fileBucket`); `bucket` and `fileBucket` otherwise. */
  constructor(
    readonly sql: ProjectSql,
    private readonly through: { history?: HistoryBucket; files?: MaterialFileBucket } = {},
  ) {
    this.store = new ProjectRoomStore(sql)
    this.core = this.buildCore()
  }

  private buildCore(): ProjectRoomCore {
    return new ProjectRoomCore({
      store: this.store,
      sockets: { sockets: () => this.pipes.map((pipe) => pipe.socket).filter((socket) => socket.open) },
      alarms: this.alarms,
      history: this.through.history ?? this.bucket,
      files: this.through.files ?? this.fileBucket,
      nowMs: () => this.now,
      newId: () => `socket-${(this.socketCount += 1)}`,
      touch: async (projectId, at, bytes) => {
        this.touched.push({ projectId, at, bytes })
      },
      storageFull: async () => this.storageIsFull,
      rename: async (projectId, name) => {
        this.renamed.push({ projectId, name })
      },
      ...(this.canvas ? { canvas: this.canvas } : {}),
      ...(this.noticesOn
        ? {
            notices: {
              send: async (projectId: string, notices: readonly CommentNotice[]) => {
                if (this.noticesFailing) throw new Error('D1 is down')
                this.noticesSent.push({ projectId, notices: [...notices] })
              },
            },
          }
        : {}),
    })
  }

  /** Turns comment emails on (S-9): the object keeps notices and hands them to `noticesSent`. */
  withNotices(): this {
    this.noticesOn = true
    this.core = this.buildCore()
    return this
  }

  /** A new schema deployed (G-1): the object is built again over the same storage, reading it
   *  with this version and upgrade. */
  withCanvas(canvas: CanvasVersioning): this {
    this.canvas = canvas
    this.core = this.buildCore()
    return this
  }

  /** What hibernation does: the object is thrown away and a fresh one built over the same storage. */
  rebuildCore(): void {
    this.core = this.buildCore()
  }

  /** A studio for this person, joined (its join frame waiting to be delivered). */
  open(
    name: string,
    userId: string,
    role: ProjectRole,
    client?: SharedProjectClient,
    {
      standing = 'member',
      protocol = SHARED_PROJECT_PROTOCOL,
      picture = null,
      requestsWaiting = 0,
      only = null,
      until = null,
    }: Partial<Pick<Access, 'only' | 'until'>> & { standing?: ProjectStanding; protocol?: number; picture?: string | null; requestsWaiting?: number } = {},
  ): Pipe {
    const socket = new FakeSocket()
    this.core.accept(socket, { userId, name, role, only, until, standing, protocol, picture, requestsWaiting } satisfies ProjectPerson)
    const studio = client ?? new SharedProjectClient({ clientId: `${userId}:${name}` })
    const pipe: Pipe = { name, userId, standing, protocol, client: studio, socket, toServer: [] }
    this.pipes.push(pipe)
    studio.connect((text) => pipe.toServer.push(text))
    return pipe
  }

  /** The history's time comes, two minutes after the last change (`HISTORY_QUIET_MS`), and its
   *  alarm runs, as the platform's would: the alarm that fired is gone, and the object sets
   *  the next one itself. */
  async historyDue(): Promise<void> {
    this.now += HISTORY_QUIET_MS
    this.alarms.at = null
    await this.core.onAlarm()
  }

  /** The connection drops: whatever was still in flight is lost. */
  async drop(pipe: Pipe): Promise<void> {
    pipe.socket.close(1006)
    pipe.toServer = []
    pipe.socket.toClient.length = 0
    pipe.client.disconnect()
    await this.core.onClose(pipe.socket)
  }

  /** The same studio connects again on a new socket. */
  reopen(pipe: Pipe, role: ProjectRole, { only = null, until = null }: Partial<Pick<Access, 'only' | 'until'>> = {}): void {
    const socket = new FakeSocket()
    socket.onSend = pipe.socket.onSend
    this.core.accept(socket, { userId: pipe.userId, name: pipe.name, role, only, until, standing: pipe.standing, protocol: pipe.protocol, picture: null, requestsWaiting: 0 })
    pipe.socket = socket
    pipe.toServer = []
    pipe.client.connect((text) => pipe.toServer.push(text))
  }

  /** Delivers what this studio has sent so far to the server, in order. */
  async up(pipe: Pipe): Promise<void> {
    while (pipe.toServer.length > 0) {
      const text = pipe.toServer.shift()!
      if (pipe.socket.open) await this.core.onMessage(pipe.socket, text)
    }
  }

  /** Delivers what the server has sent this studio so far. */
  down(pipe: Pipe): void {
    while (pipe.socket.toClient.length > 0) pipe.client.receive(pipe.socket.toClient.shift()!)
  }

  /** Runs every connection until nothing is left in flight anywhere. */
  async settle(): Promise<void> {
    for (let round = 0; round < 1000; round += 1) {
      let moved = false
      for (const pipe of this.pipes) {
        if (!pipe.socket.open) continue
        if (pipe.toServer.length > 0) {
          moved = true
          await this.up(pipe)
        }
      }
      for (const pipe of this.pipes) {
        if (!pipe.socket.open) continue
        if (pipe.socket.toClient.length > 0) {
          moved = true
          this.down(pipe)
        }
      }
      if (!moved) return
    }
    throw new Error('the harness did not settle')
  }
}

const s = canvasSchema

/** A manuscript: a title and sections, each a heading and one paragraph. */
export function makeDoc(sections: readonly { id: string; text: string }[], title = 'A title'): PMNode {
  return s.node('doc', null, [
    s.node('title', null, title ? [s.text(title)] : []),
    ...sections.map(({ id, text }) =>
      s.node('section', { id }, [s.node('heading', null, [s.text(`Heading ${id}`)]), s.node('paragraph', null, text ? [s.text(text)] : [])]),
    ),
  ])
}

/** Where a section starts and ends in the document, or `null`. */
export function sectionRange(doc: PMNode, sectionId: string): { from: number; to: number } | null {
  let range: { from: number; to: number } | null = null
  doc.forEach((node, offset) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) range = { from: offset, to: offset + node.nodeSize }
  })
  return range
}

/** The position just inside the end of a section's first paragraph. */
export function endOfParagraph(doc: PMNode, sectionId: string): number {
  const range = sectionRange(doc, sectionId)
  if (!range) throw new Error(`no section ${sectionId}`)
  const section = doc.nodeAt(range.from)!
  return range.from + 1 + section.child(0).nodeSize + 1 + section.child(1).content.size
}

export function sectionText(doc: PMNode, sectionId: string): string | null {
  const range = sectionRange(doc, sectionId)
  return range ? doc.nodeAt(range.from)!.child(1).textContent : null
}

export function sectionOrder(doc: PMNode): string[] {
  const ids: string[] = []
  doc.forEach((node) => {
    if (node.type.name === 'section') ids.push(String(node.attrs.id))
  })
  return ids
}

/** One keystroke: `text` typed at the end of a section's first paragraph. */
export function type(pipe: Pipe, documentId: string, sectionId: string, text: string): void {
  const state = pipe.client.documentState(documentId)!
  pipe.client.dispatch(documentId, state.tr.insertText(text, endOfParagraph(state.doc, sectionId)))
}

/** A whole section deleted, as a person selecting it and pressing Delete would. */
export function deleteSection(pipe: Pipe, documentId: string, sectionId: string): void {
  const state = pipe.client.documentState(documentId)!
  const range = sectionRange(state.doc, sectionId)!
  pipe.client.dispatch(documentId, state.tr.delete(range.from, range.to))
}
