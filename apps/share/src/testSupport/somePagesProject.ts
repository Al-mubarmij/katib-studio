/**
 * A project where Sami is invited to some of Noura's pages (C9-12, ADR 0259 point 10). A sentence
 * stands in every place that is not his, each collection there is among them, and everything his
 * socket and his requests are ever answered is kept as text (`nothingLeft`).
 *
 * The routes, the database and the project's object are the real ones; who somebody is comes from a
 * header, since signing in has its own tests. A new collection is planted by its name alone, so it is
 * in these tests from the day it is added.
 */

import { expect } from 'vitest'
import { SHARED_COLLECTIONS, SHARED_PROJECT_PROTOCOL, SharedProjectClient, type RecordProperties } from '@katib/core/sharedProject'
import { endOfDay, type Chosen } from '@katib/core/sharedProject/reach'
import { handleRoomCatchUpRequest } from '../catchUpRoutes'
import { handleRoomDeleteRequest } from '../deletedMaterialRoutes'
import { RecordingEmailSender } from '../email'
import { handleRoomHistoryRequest } from '../historyRoutes'
import { handleRoomFileRequest } from '../materialFileRoutes'
import { accessFrom } from '../projectRoles'
import { handleRoomAccessRequest } from '../projectRoom'
import { handleProjectRequest, PROJECT_HEADERS, type ProjectRouteDeps } from '../projectRoutes'
import { D1NoticeStore, D1ProjectStore, D1SharingStore } from '../projectsStore'
import type { SharingRouteDeps } from '../sharingRoutes'
import { insertMember, insertProject, insertUser } from './projectFixtures'
import { Harness, makeDoc, sqliteProjectSql, type Pipe } from './projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './sqliteD1'

export const DatabaseSync = await loadDatabaseSync()
export const STUDIO = 'https://app.katibstudio.com'
export const AT = 1_790_000_000_000
export const PROJECT = 'p1'

/** What must reach nobody it is not for. */
export const PLANT = 'The fee is four thousand eight hundred riyals'
/** What stands beside it on his own pages, and must arrive: a test that sees nothing proves nothing. */
export const HIS = 'The first line of the film'
/** The ids of what he was not given: each is in the planted records somewhere. */
export const HELD = ['page-cost', 'page-trashed', 'folder-money', 'material-invoice', 'file-invoice']

export const PAGES: Record<string, { text: string; folder?: string }> = {
  'page-film': { text: HIS },
  'page-mail': { text: `${HIS} two`, folder: 'folder-mail' },
  'page-cost': { text: PLANT, folder: 'folder-money' },
  'page-plan': { text: PLANT },
}

/** Something of every collection on a page: its own, and one of his own page that names what is held. */
export function planted(): Record<string, Record<string, RecordProperties>> {
  const out: Record<string, Record<string, RecordProperties>> = {}
  for (const collection of SHARED_COLLECTIONS) {
    out[collection] = {
      'page-cost:x': { id: 'cost-thing', documentId: 'page-cost', body: PLANT, [PLANT]: PLANT, order: 'a0' },
      'page-trashed:x': { id: 'trashed-thing', documentId: 'page-trashed', body: PLANT, order: 'a1' },
      // On his page, with words of a page that is not his.
      // A part's fields are each their own, so there the words and the name are in one.
      'page-film:names-cost': { id: 'names-cost', documentId: 'page-film', ...(collection === 'sections' ? { from: { pageId: 'page-cost', words: PLANT } } : { pageId: 'page-cost', body: PLANT }), order: 'a2' },
      'page-film:names-material': { id: 'names-material', documentId: 'page-film', material: { materialId: 'material-invoice', quote: PLANT }, order: 'a3' },
      nobody: { id: 'of-nobody', body: PLANT },
    }
  }
  const page = (id: string, fields: Record<string, unknown> = {}) => ({ formatId: 'format.video', updatedAt: '2026-12-01T00:00:00.000Z', notes: id.startsWith('page-film') ? HIS : PLANT, ...fields })
  return {
    ...out,
    project: {
      [PROJECT]: {
        title: 'Bayt Oud',
        createdAt: '2026-11-01T00:00:00.000Z',
        brief: PLANT,
        fields: [PLANT],
        note: PLANT,
        [PLANT]: PLANT,
        metadata: { projectTypeId: 'project.copywriting', timeZone: 'Asia/Riyadh', liveDocumentId: 'page-cost', goal: PLANT, dayNotes: { '2026-12-01': PLANT }, outKeys: { s1: PLANT }, brief: PLANT, liveDocument: { liveId: 'page-cost' }, reasonNobodyDecided: PLANT },
        'folder:folder-mail': 'Emails',
        'folderAt:folder-mail': 'a0',
        'folder:folder-money': PLANT,
        'folderAt:folder-money': 'a1',
        'inFolder:page-mail': 'folder-mail',
        'inFolder:page-cost': 'folder-money',
        'other:page-film': { page: 'page-cost', by: PLANT },
        // What went out by name and what came back (C9-11), on his page too; and a line nobody has decided.
        ...Object.fromEntries(['outKey:s1', 'adName:page-film', 'refused:page-film x', 'figure:page-film Cost', 'owed:x', 'sender:en', 'field:name', 'dayNote:2026-12-02', 'folderOf:page-film'].map((line) => [line, PLANT])),
      },
    },
    projectDocuments: { 'page-film': { order: 'a0' }, 'page-mail': { order: 'a1' }, 'page-cost': { order: 'a2' }, 'page-plan': { order: 'a3' } },
    document: {
      'page-film': page('page-film', { ancestry: { kind: 'duplicate', sourceDocumentId: 'page-cost', sourceTitle: PLANT, duplicatedAt: 'x' }, sectionLinks: { s1: { sourceSectionId: 's1', sourceTitle: PLANT, sourceText: PLANT, linkedAt: 'x' } }, fromIdea: PLANT, goesTo: { page: 'page-cost', name: PLANT }, [PLANT]: PLANT }),
      'page-mail': page('page-film-mail'),
      'page-cost': page('page-cost'),
      'page-plan': page('page-plan'),
      'page-trashed': page('page-trashed'),
    },
    sharedMaterials: { 'material-invoice': { id: 'material-invoice', title: PLANT, body: PLANT, sources: [], file: { name: PLANT, key: 'file-invoice', type: 'application/pdf', size: 4 }, order: 'a0' } },
    // To him by name, of his own page: held back all the same.
    handOvers: { over1: { id: 'over1', at: 'x', for: PLANT, items: ['pages'], language: 'en', pages: { 'page-film': 'page-film:a' } } },
    wentOut: { 'page-film:a': { id: 'page-film:a', page: 'page-film', documentId: 'page-film', title: PLANT, parts: [{ id: 's1', label: 'Hook', words: PLANT }] } },
    deletedMaterials: { gone1: { id: 'gone1', title: PLANT, by: { name: PLANT } } },
    facts: { fact1: { id: 'fact1', createdAt: 'x', state: 'settled', name: PLANT, 'wording:a': { words: PLANT, at: 'x', language: 'en' }, why: PLANT } },
    materials: { ...out.materials, 'page-film:own': { id: 'own', documentId: 'page-film', title: HIS, body: HIS, sources: [], file: { name: 'shots.pdf', key: 'file-shots', type: 'application/pdf', size: 4 }, order: 'a0' } },
    comments: {
      ...out.comments,
      'page-film:c1': comment('c1', 'page-film', HIS),
      'page-cost:c2': comment('c2', 'page-cost', PLANT),
      'fact1:c3': { ...comment('c3', 'page-cost', PLANT), documentId: undefined, factId: 'fact1' },
    },
    versions: {
      ...out.versions,
      'page-film:v1': { id: 'v1', documentId: 'page-film', label: HIS, createdAt: 'x', snapshot: { id: 'page-film', title: HIS, sections: [], notes: HIS, sectionLinks: { s1: { sourceText: PLANT } }, materials: [{ id: 'm', pageId: 'page-cost', body: PLANT }], links: [{ id: 'l', materialId: 'material-invoice', quote: PLANT }] } },
    },
  } as Record<string, Record<string, RecordProperties>>
}

export function comment(id: string, documentId: string, body: string) {
  return { id, documentId, body, anchor: { sectionId: 's1', start: 0, end: 3, quote: body.slice(0, 20) }, author: { id: 'noura', name: 'Noura' }, state: 'open', for: { id: 'sami', name: 'Sami' }, createdAt: 'x', updatedAt: 'x', order: 'a0' }
}

export const SOME: Chosen = { pages: ['page-film'], folders: ['folder-mail'] }

export async function build(options: { limits?: { only: Chosen | null; untilDay?: string }; role?: 'editor' | 'commenter' | 'viewer'; link?: 'off' | 'viewer' | 'editor' } = {}) {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  for (const id of ['noura', 'sami', 'hala']) insertUser(sqlite, id)
  insertProject(sqlite, PROJECT, 'noura', options.link ?? 'off')
  insertMember(sqlite, PROJECT, 'hala', 'editor')
  const store = new D1SharingStore(db)
  const only = options.limits ? options.limits.only : SOME
  const untilDay = options.limits?.untilDay ?? null
  await store.addMember(PROJECT, 'sami', options.role ?? 'editor', AT, { only, untilDay, until: untilDay === null ? null : endOfDay(untilDay, 'Asia/Riyadh') })

  const room = new Harness(sqliteProjectSql(DatabaseSync!).sql)
  room.now = AT
  await room.core.create(PROJECT, 'noura', {
    name: 'Bayt Oud',
    documents: [...Object.keys(PAGES), 'page-trashed'].map((documentId) => ({ documentId, doc: makeDoc([{ id: 's1', text: PAGES[documentId]?.text ?? PLANT }], documentId === 'page-film' ? HIS : documentId === 'page-mail' ? HIS : PLANT) })),
    collections: planted(),
    trashedAt: null,
  })
  for (const key of ['file-invoice', 'file-shots']) await room.core.putFile(key, new TextEncoder().encode(key === 'file-shots' ? HIS : PLANT).buffer as ArrayBuffer, 'application/pdf')
  await room.historyDue()

  const emails = new RecordingEmailSender()
  const opened: Pipe[] = []
  const deps: ProjectRouteDeps & { sharing: SharingRouteDeps } = {
    allowedOrigins: [STUDIO],
    sessions: { personFor: async (request: Request) => (request.headers.get('X-Person') ? { id: request.headers.get('X-Person')!, name: request.headers.get('X-Person')!, email: `${request.headers.get('X-Person')}@example.com` } : null) } as ProjectRouteDeps['sessions'],
    projects: new D1ProjectStore(db),
    projectIdFor: async () => 'x',
    closedSocket: (code) => new Response(null, { status: 200, headers: { 'X-Closed': String(code) } }),
    rooms: {
      idFromName: (name) => ({ name }),
      get: () => ({
        fetch: async (request: Request) => {
          for (const handle of [handleRoomHistoryRequest, handleRoomCatchUpRequest, handleRoomFileRequest, handleRoomDeleteRequest, handleRoomAccessRequest]) {
            const answer = await handle(room.core, request.clone() as Request)
            if (answer) return answer
          }
          // The object's own door (`index.ts`): whoever comes without their access does not come in.
          const access = accessFrom(request.headers)
          if (!access) return new Response(null, { status: 400 })
          const userId = request.headers.get(PROJECT_HEADERS.userId)!
          opened.push(room.open(`${userId}${opened.length}`, userId, access.role, next ?? undefined, { ...access, standing: request.headers.get(PROJECT_HEADERS.standing) as 'member' | 'link', protocol: Number(request.headers.get(PROJECT_HEADERS.protocol)) }))
          return new Response(null, { status: 200 })
        },
      }),
    },
    nowMs: () => room.now,
    sharing: undefined as never,
  }
  deps.sharing = { ...deps, store, emailSender: emails, emailFrom: 'no-reply@katibstudio.com', studioUrl: STUDIO, newId: () => crypto.randomUUID(), catchUp: new D1NoticeStore(db) } as unknown as SharingRouteDeps

  /** Everything Sami is ever answered. */
  const received: string[] = []
  let next: SharedProjectClient | null = null
  const call = async (person: string, method: string, path: string, body?: unknown) => {
    const url = new URL(`https://share.katibstudio.com/api/projects${path}`)
    const response = (await handleProjectRequest(new Request(url, { method, headers: { Origin: STUDIO, 'X-Person': person }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), url, deps))!
    const text = await response.text()
    if (person === 'sami') received.push(`${method} ${path} ${response.status} ${JSON.stringify([...response.headers])} ${text}`)
    let json: unknown = null
    try {
      json = JSON.parse(text)
    } catch {
      // a file
    }
    return { status: response.status, text, json: json as Record<string, unknown> }
  }
  const connect = async (person: string, { protocol = SHARED_PROJECT_PROTOCOL, client = null }: { protocol?: number; client?: SharedProjectClient | null } = {}): Promise<Pipe | null> => {
    const url = new URL(`https://share.katibstudio.com/api/projects/${PROJECT}/live?protocol=${protocol}`)
    const before = opened.length
    next = client
    const response = (await handleProjectRequest(new Request(url, { headers: { Origin: STUDIO, 'X-Person': person, Upgrade: 'websocket' } }), url, deps))!
    next = null
    const pipe = opened[before]
    if (!pipe) {
      received.push(`live ${response.status} ${response.headers.get('X-Closed')} ${await response.text()}`)
      return null
    }
    if (person === 'sami') pipe.socket.onSend = (text) => received.push(text)
    await room.settle()
    return pipe
  }
  const held = () => received.join('\n')
  const nothingLeft = () => {
    const text = held()
    // Where it stands, and not the whole of what was sent.
    for (const one of [PLANT, ...HELD]) expect(text.includes(one) && text.slice(Math.max(0, text.indexOf(one) - 200), text.indexOf(one) + 60)).toBe(false)
  }
  return { sqlite, db, store, room, emails, deps, call, connect, received, held, nothingLeft }
}

export const say = (pipe: Pipe, collection: string, id: string, properties: Record<string, unknown>, op: 'set' | 'create' = 'set') => pipe.client.changeRecords([{ op, collection, id, properties: properties as RecordProperties }])
