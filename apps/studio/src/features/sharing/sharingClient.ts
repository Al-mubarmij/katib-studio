/**
 * Talking to the server about sharing (S-5, ADR 0236 §1 points 2, 3 and 10): the routes in
 * `apps/share/src/sharingRoutes.ts`, S-3's `POST /api/projects`, since S-7 a shared
 * document's version history (`historyRoutes.ts`), since S-8 the members' own acts (an
 * ownership transfer and its answer, leaving), since S-12 the owner's Trash (Move to trash,
 * Restore, Delete forever), and since MB-3 a material's kept file (`materialFileRoutes.ts`),
 * called with plain `fetch`
 * and `credentials: "include"` exactly as `features/account/accountClient.ts` calls Better
 * Auth's, from the same server address, and like it reached only through a dynamic `import()`
 * (the Share dialog, the library's shared projects, the "You need access" window, the
 * Version history of a shared document, and `materialFileActs.ts`), so none of
 * it rides in the entry chunk for a writer who never shares.
 *
 * The studio's chrome is English, so every email the server sends on its behalf is asked for
 * in English (`lang: 'en'`), as the sign-in code's is.
 *
 * Nothing here is written to the browser's storage: every answer is held by its caller, in
 * memory, for as long as its window or page is open.
 *
 * The two routes that carry a document, `POST /api/projects` and one version of a document's
 * history, say the protocol this studio speaks (G-1; ADR 0240 §1, D-1), so a server that cannot
 * serve it answers 426 or 503 instead of a document it cannot read. A 426 is the socket's 4426
 * by another road: this studio asks for the new app at once.
 */

import type { HistoryPage, HistoryPerson, HistoryVersion, HistoryVersionContent, ProjectCreateBody } from '@katib/core/sharedProject'
// The frames' own entry, not the whole shared project's: this chunk loads on demand and
// needs only the number (the size row "Sharing client chunk").
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject/frames'
import { LIMITS_ON_USE, type StorageOnTheAccount } from '@katib/core/sharedProject/limits'
import type { Chosen } from '@katib/core/sharedProject/reach'
import { checkForAppUpdate } from '@/shared/pwa/registerStudioSw'
import type { DayMove } from '@katib/core/movedDay'

/** The studio's server, from the same configuration the account corner reads. */
export const SERVER_URL = (import.meta.env.VITE_SHARE_SERVER_URL as string | undefined) ?? 'https://share.katibstudio.com'

/** The three roles a person is given (the owner's only by a transfer, S-8). */
export type ShareRole = 'editor' | 'commenter' | 'viewer'
export type PersonRole = 'owner' | ShareRole
/** What anyone who has the link gets, with an account or without one (S-13): nothing (`off`, "Restricted"), or a role. */
export type LinkAccess = 'off' | ShareRole

export const SHARE_ROLES: readonly ShareRole[] = ['editor', 'commenter', 'viewer']

/** One of the person's shared projects, as their library lists it. */
export interface SharedProjectListing {
  id: string
  name: string
  role: PersonRole
  ownerId: string
  ownerName: string
  /** Milliseconds since the epoch: when the project last changed on the server. */
  updatedAt: number
  /** When it was shared with this person (S-12: "Shared with me", the most recent first). */
  sharedAt: number
  /** When its owner moved it to their Trash, or `null` (S-12). */
  trashedAt: number | null
  /** How many people are in it, the owner among them (S-12). */
  members: number
  /** The project type's id, as the project's own record named it when it was shared, or `null`
   *  (S-12b; `a-shared-item-in-the-file-list.md` row 5, "The document type."). */
  type: string | null
}

/** What somebody has of the project, and their last day on it, each `null` for no limit (C9-12). */
export interface Limits {
  pages: Chosen | null
  untilDay: string | null
}
/** The same as the server lists them: neither for whoever has the whole project for good. */
type Limited = Partial<Limits> & {
  /** Their last day has passed: they have nothing now, and their row stays to be asked back. */
  ended?: boolean
}

export interface ProjectPerson extends Limited {
  userId: string
  name: string
  email: string
  role: PersonRole
}

/** An address that has no account yet, waiting for its first sign-in ("Invited"). */
export interface WaitingAddress extends Limited {
  id: string
  email: string
  role: ShareRole
}

export interface ProjectPeople {
  name: string
  /** The caller's own role: what they may change in the dialog. */
  role: PersonRole
  generalAccess: LinkAccess
  people: ProjectPerson[]
  waiting: WaitingAddress[]
  /** Who an ownership transfer waits for (S-8), or `null`. */
  transfer: { userId: string } | null
}

export interface AccessRequest {
  userId: string
  name: string
  email: string
  /** What the person asking wrote with it, or `''` (S-16). */
  note: string
}

export type Outcome<T = undefined> = { ok: true; value: T } | { ok: false; message: string }

export type LinkAnswer =
  | { kind: 'access'; role: PersonRole; name: string }
  | { kind: 'no-access' }
  | { kind: 'not-found' }
  | { kind: 'failed' }

const ROLES: readonly string[] = ['owner', 'editor', 'commenter', 'viewer']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPersonRole(value: unknown): value is PersonRole {
  return typeof value === 'string' && ROLES.includes(value)
}

function isShareRole(value: unknown): value is ShareRole {
  return isPersonRole(value) && value !== 'owner'
}

function isLinkAccess(value: unknown): value is LinkAccess {
  return value === 'off' || isShareRole(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function projectPath(projectId: string, rest = ''): string {
  return `/api/projects/${encodeURIComponent(projectId)}${rest}`
}

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  return fetch(`${SERVER_URL}${path}`, {
    method,
    credentials: 'include',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
}

/** `send` on a route that carries a document, with the protocol this studio speaks (G-1). The
 *  server's 426 (this studio is older than it serves) has it ask for the new app at once. */
async function sendDocument(method: string, path: string, body?: unknown): Promise<Response> {
  const response = await send(method, `${path}${path.includes('?') ? '&' : '?'}protocol=${SHARED_PROJECT_PROTOCOL}`, body)
  if (response.status === 426) checkForAppUpdate()
  return response
}

/**
 * The sentence for a limit on use the server reached (G-2; ADR 0240 point 4, as ADR 0248 amends
 * it), from its answer's `error`, or `null` for any other answer. The words are the pattern
 * record's, `reference/patterns/a-limit-on-use.md`, each number the one the server counts
 * (`@katib/core/sharedProject/limits`).
 */
export function limitMessage(body: unknown): string | null {
  const error = isRecord(body) ? body.error : null
  if (error === 'sharing-quota') return 'Sorry, you have exceeded your sharing quota. Try again later.'
  if (error === 'project-full') return `You can share a project with up to ${LIMITS_ON_USE.peoplePerProject} people.`
  if (error === 'storage-full') return `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`
  if (error === 'file-too-large') return `This file is over the ${LIMITS_ON_USE.fileMegabytes} MB limit.`
  return null
}

/** A change that answers `{ ok: true }` or an error; one plain sentence for any failure, and a
 *  limit's own sentence when a limit stopped it (G-2). */
async function change(method: string, path: string, body: unknown, failed: string): Promise<Outcome> {
  try {
    const response = await send(method, path, body)
    if (response.ok) return { ok: true, value: undefined }
    return { ok: false, message: limitMessage(await readJson(response)) ?? failed }
  } catch {
    return { ok: false, message: failed }
  }
}

/** The person's list as the server answers it: their projects, and the room the ones they own
 *  take on the account (ACCT-7), `null` from a server that does not say. */
export interface MyList {
  projects: SharedProjectListing[]
  storage: StorageOnTheAccount | null
}

/** `GET /api/projects` — the person's shared projects, or `null` when the server cannot be asked. */
export async function fetchMyProjects(): Promise<SharedProjectListing[] | null> {
  return (await fetchMyList())?.projects ?? null
}

/** `GET /api/projects` — the list with the room, or `null` when the server cannot be asked. */
export async function fetchMyList(): Promise<MyList | null> {
  try {
    const response = await send('GET', '/api/projects')
    if (!response.ok) return null
    const body = await readJson(response)
    if (!isRecord(body) || !Array.isArray(body.projects)) return null
    const room = body.storage
    const storage =
      isRecord(room) && typeof room.usage === 'number' && typeof room.limit === 'number' && room.usage >= 0 && room.limit > 0
        ? { usage: room.usage, limit: room.limit }
        : null
    const projects = body.projects
      .filter(
        (item): item is Record<string, unknown> & Pick<SharedProjectListing, 'id' | 'name' | 'role' | 'ownerId' | 'ownerName' | 'updatedAt'> =>
          isRecord(item) &&
          isString(item.id) &&
          isString(item.name) &&
          isPersonRole(item.role) &&
          isString(item.ownerId) &&
          isString(item.ownerName) &&
          typeof item.updatedAt === 'number',
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        role: item.role,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        updatedAt: item.updatedAt,
        sharedAt: typeof item.sharedAt === 'number' ? item.sharedAt : item.updatedAt,
        trashedAt: typeof item.trashedAt === 'number' ? item.trashedAt : null,
        members: typeof item.members === 'number' ? item.members : 1,
        type: typeof item.type === 'string' && item.type !== '' ? item.type : null,
      }))
    return { projects, storage }
  } catch {
    return null
  }
}

/** `GET /api/projects/:id` — the person's role on the project of a link, or why there is none. */
export async function fetchLinkAccess(projectId: string): Promise<LinkAnswer> {
  try {
    const response = await send('GET', projectPath(projectId))
    if (response.status === 403) return { kind: 'no-access' }
    if (response.status === 404) return { kind: 'not-found' }
    const body = await readJson(response)
    if (response.ok && isRecord(body) && isPersonRole(body.role) && isString(body.name)) return { kind: 'access', role: body.role, name: body.name }
    return { kind: 'failed' }
  } catch {
    return { kind: 'failed' }
  }
}

/** Why a project did not reach the server (ACCT-2): `unreachable` when no answer came, the
 *  server failed or this studio must update first, to be tried again; the others its refusal. */
export type CreateRefusal = 'unreachable' | 'storage-full' | 'too-large' | 'refused'

/** The server's answer to a project sent to it: its id there, or why not, with Share's sentence. */
export type CreateAnswer = { ok: true; value: string } | { ok: false; message: string; reason: CreateRefusal }

/** `POST /api/projects` — the project made on the account, with its create key; its id there. */
export async function createSharedProject(seed: ProjectCreateBody): Promise<CreateAnswer> {
  const failed = 'The project could not be shared. Try again.'
  try {
    const response = await sendDocument('POST', '/api/projects', seed)
    const body = await readJson(response)
    if (response.ok && isRecord(body) && isString(body.id)) return { ok: true, value: body.id }
    const limit = limitMessage(body)
    if (limit) return { ok: false, message: limit, reason: isRecord(body) && body.error === 'storage-full' ? 'storage-full' : 'refused' }
    if (response.status === 413) return { ok: false, message: 'This project is too large to share.', reason: 'too-large' }
    const later = response.status >= 500 || response.status === 426 || response.status === 401
    return { ok: false, message: failed, reason: later ? 'unreachable' : 'refused' }
  } catch {
    return { ok: false, message: failed, reason: 'unreachable' }
  }
}

/** `GET /api/projects/:id/people`. */
export async function fetchPeople(projectId: string): Promise<ProjectPeople | null> {
  try {
    const response = await send('GET', projectPath(projectId, '/people'))
    if (!response.ok) return null
    const body = await readJson(response)
    if (!isRecord(body) || !isString(body.name) || !isPersonRole(body.role) || !isLinkAccess(body.generalAccess)) return null
    if (!Array.isArray(body.people) || !Array.isArray(body.pending)) return null
    return {
      name: body.name,
      role: body.role,
      generalAccess: body.generalAccess,
      people: body.people.filter(
        (item): item is ProjectPerson => isRecord(item) && isString(item.userId) && isString(item.name) && isString(item.email) && isPersonRole(item.role),
      ),
      waiting: body.pending.filter(
        (item): item is WaitingAddress => isRecord(item) && isString(item.id) && isString(item.email) && isShareRole(item.role),
      ),
      transfer: isRecord(body.transfer) && isString(body.transfer.userId) ? { userId: body.transfer.userId } : null,
    }
  } catch {
    return null
  }
}

export interface AddPeopleInput {
  emails: string[]
  role: ShareRole
  notify: boolean
  note: string
  /** Not the whole project for good. `timeZone` is the project's, whose day it is. */
  limits?: Limits & { timeZone: string }
}

/** Why a last day was not taken: it is over already, in the project's own time. */
const DAY_PASSED = 'That day has passed.'

/** `POST /api/projects/:id/people`. An address the server cannot read is named back. */
export async function addPeople(projectId: string, { role, limits, ...input }: AddPeopleInput): Promise<Outcome> {
  const failed = 'The people could not be added. Try again.'
  try {
    const response = await send('POST', projectPath(projectId, '/people'), {
      ...input,
      // Not where a server from before limits reads a role: it answers no rather than give the whole.
      ...(limits ? { limited: { role, ...limits } } : { role }),
      lang: 'en',
    })
    if (response.ok) return { ok: true, value: undefined }
    const body = await readJson(response)
    if (isRecord(body) && body.error === 'bad-email' && isString(body.email)) {
      return { ok: false, message: `${body.email} is not an email address.` }
    }
    if (isRecord(body) && body.error === 'day-passed') return { ok: false, message: DAY_PASSED }
    return { ok: false, message: limitMessage(body) ?? failed }
  } catch {
    return { ok: false, message: failed }
  }
}

export function changeRole(projectId: string, userId: string, role: ShareRole): Promise<Outcome> {
  return change('PUT', projectPath(projectId, `/people/${encodeURIComponent(userId)}`), { role }, 'The role could not be changed. Try again.')
}

/** Which pages somebody has, and until when: a member's, or an invited address's. */
export async function changeLimits(projectId: string, whose: { userId: string } | { id: string }, limits: Limits & { timeZone: string }): Promise<Outcome> {
  const failed = 'Access could not be changed. Try again.'
  try {
    const response = await send('PUT', projectPath(projectId, 'userId' in whose ? `/people/${encodeURIComponent(whose.userId)}` : `/pending/${encodeURIComponent(whose.id)}`), { limits })
    if (response.ok) return { ok: true, value: undefined }
    const body = await readJson(response)
    return { ok: false, message: isRecord(body) && body.error === 'day-passed' ? DAY_PASSED : failed }
  } catch {
    return { ok: false, message: failed }
  }
}

export function removeAccess(projectId: string, userId: string): Promise<Outcome> {
  // No email goes to the person removed (ADR 0236 §1 point 10), so nothing is worded for one.
  return change('DELETE', projectPath(projectId, `/people/${encodeURIComponent(userId)}`), undefined, 'Access could not be removed. Try again.')
}

export function changeWaitingRole(projectId: string, waitingId: string, role: ShareRole): Promise<Outcome> {
  return change('PUT', projectPath(projectId, `/pending/${encodeURIComponent(waitingId)}`), { role }, 'The role could not be changed. Try again.')
}

export function removeWaiting(projectId: string, waitingId: string): Promise<Outcome> {
  return change('DELETE', projectPath(projectId, `/pending/${encodeURIComponent(waitingId)}`), undefined, 'Access could not be removed. Try again.')
}

export function setLinkAccess(projectId: string, access: LinkAccess): Promise<Outcome> {
  return change('PUT', projectPath(projectId, '/general-access'), { access }, 'General access could not be changed. Try again.')
}

/** `GET /api/projects/:id/requests` — only for someone who may share; `[]` otherwise. */
export async function fetchRequests(projectId: string): Promise<AccessRequest[]> {
  try {
    const response = await send('GET', projectPath(projectId, '/requests'))
    if (!response.ok) return []
    const body = await readJson(response)
    if (!isRecord(body) || !Array.isArray(body.requests)) return []
    return body.requests.filter(
      (item): item is AccessRequest => isRecord(item) && isString(item.userId) && isString(item.name) && isString(item.email) && isString(item.note),
    )
  } catch {
    return []
  }
}

/** `notify`: the request's Notify box (S-16); unticked, the person gets no email. */
export function approveRequest(projectId: string, userId: string, role: ShareRole, notify = true): Promise<Outcome> {
  return change('POST', projectPath(projectId, `/requests/${encodeURIComponent(userId)}/approve`), { role, notify, lang: 'en' }, 'The request could not be answered. Try again.')
}

export function declineRequest(projectId: string, userId: string): Promise<Outcome> {
  return change('POST', projectPath(projectId, `/requests/${encodeURIComponent(userId)}/decline`), {}, 'The request could not be answered. Try again.')
}

/** `POST /api/projects/:id/requests` — "Request access", with the note to the owner (S-12). */
export function requestAccess(projectId: string, note = ''): Promise<Outcome> {
  return change('POST', projectPath(projectId, '/requests'), note === '' ? { lang: 'en' } : { lang: 'en', note }, 'The request could not be sent. Try again.')
}

// ---------------------------------------------------------------------------
// Members (S-8)
// ---------------------------------------------------------------------------

/** `POST /api/projects/:id/transfer` — the owner asks a member to become the owner. */
export function transferOwnership(projectId: string, userId: string): Promise<Outcome> {
  return change('POST', projectPath(projectId, '/transfer'), { userId, lang: 'en' }, 'Ownership could not be transferred. Try again.')
}

/** `DELETE /api/projects/:id/transfer` — the owner takes the request back. */
export function cancelTransfer(projectId: string): Promise<Outcome> {
  return change('DELETE', projectPath(projectId, '/transfer'), undefined, 'The transfer could not be cancelled. Try again.')
}

/** `POST /api/projects/:id/transfer/accept|decline` — the person asked answers. */
export function answerTransfer(projectId: string, accept: boolean): Promise<Outcome> {
  return change('POST', projectPath(projectId, `/transfer/${accept ? 'accept' : 'decline'}`), {}, 'Your answer could not be sent. Try again.')
}

/** `POST /api/projects/:id/leave`. */
export function leaveProject(projectId: string): Promise<Outcome> {
  return change('POST', projectPath(projectId, '/leave'), {}, 'You could not leave the project. Try again.')
}

/** `POST /api/projects/:id/trash` — the owner's Move to trash (S-12): the others keep their access. */
export function trashSharedProject(projectId: string): Promise<Outcome> {
  return change('POST', projectPath(projectId, '/trash'), {}, 'The project could not be moved to the Trash. Try again.')
}

/** `POST /api/projects/:id/restore` — the owner's Restore (S-12), shared as it was. */
export function restoreSharedProject(projectId: string): Promise<Outcome> {
  return change('POST', projectPath(projectId, '/restore'), {}, 'The project could not be restored. Try again.')
}

/** `DELETE /api/projects/:id` — Delete forever, from the owner's Trash (S-12): gone for everyone,
 *  with no email to anyone (ADR 0236 §1 point 10). */
export function deleteSharedProject(projectId: string): Promise<Outcome> {
  return change('DELETE', projectPath(projectId), undefined, 'The project could not be deleted. Try again.')
}

// ---------------------------------------------------------------------------
// Version history (S-7): `apps/share/src/historyRoutes.ts`
// ---------------------------------------------------------------------------

function versionsPath(projectId: string, documentId: string, rest = ''): string {
  return projectPath(projectId, `/documents/${encodeURIComponent(documentId)}/versions${rest}`)
}

function isHistoryVersion(value: unknown): value is HistoryVersion {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.at === 'number' &&
    (value.name === null || isString(value.name)) &&
    Array.isArray(value.editors) &&
    value.editors.every(isString)
  )
}

function readPeople(value: unknown): HistoryPerson[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is HistoryPerson => isRecord(item) && isString(item.userId) && isString(item.name) && typeof item.color === 'number')
}

/** `GET …/versions`: a page of one document's versions, newest first; `null` when the server
 *  cannot be asked. `before` is the `next` of the page before. */
export async function fetchVersions(projectId: string, documentId: string, before: number | null = null): Promise<HistoryPage | null> {
  try {
    const response = await send('GET', versionsPath(projectId, documentId, before === null ? '' : `?before=${before}`))
    if (!response.ok) return null
    const body = await readJson(response)
    if (!isRecord(body) || !Array.isArray(body.versions)) return null
    return {
      versions: body.versions.filter(isHistoryVersion),
      named: Array.isArray(body.named) ? body.named.filter(isHistoryVersion) : null,
      next: typeof body.next === 'number' ? body.next : null,
      people: readPeople(body.people),
    }
  } catch {
    return null
  }
}

/** `GET …/versions/:id`: one version whole, or `null` when it could not be had. */
export async function fetchVersion(projectId: string, documentId: string, versionId: number): Promise<HistoryVersionContent | null> {
  try {
    const response = await sendDocument('GET', versionsPath(projectId, documentId, `/${versionId}`))
    if (!response.ok) return null
    const body = await readJson(response)
    if (!isRecord(body) || !isHistoryVersion(body.version) || !isRecord(body.doc) || !isRecord(body.records)) return null
    const previous = body.previous
    const steps = body.steps
    return {
      version: body.version,
      doc: body.doc,
      records: body.records as HistoryVersionContent['records'],
      previous: isRecord(previous) && typeof previous.id === 'number' && typeof previous.at === 'number' && isRecord(previous.doc) ? { id: previous.id, at: previous.at, doc: previous.doc } : null,
      steps:
        isRecord(steps) && Array.isArray(steps.steps) && Array.isArray(steps.authors) && steps.steps.length === steps.authors.length && steps.authors.every((author) => author === null || isString(author))
          ? { steps: steps.steps as unknown[], authors: steps.authors as (string | null)[] }
          : null,
      people: readPeople(body.people),
    }
  } catch {
    return null
  }
}

/** `PUT …/versions/:id/name`; `current`, the document as it is now, kept as a version and named
 *  (S-14), or kept with the name it has when `name` is empty. */
export function nameVersion(projectId: string, documentId: string, versionId: number | 'current', name: string): Promise<Outcome> {
  return change('PUT', versionsPath(projectId, documentId, `/${versionId}/name`), { name }, 'The version could not be named. Try again.')
}

/** `POST …/versions/:id/restore`, named as the person's studio names it ("Restored from …"). */
export function restoreVersion(projectId: string, documentId: string, versionId: number, name: string): Promise<Outcome> {
  return change('POST', versionsPath(projectId, documentId, `/${versionId}/restore`), { name }, 'The version could not be restored. Try again.')
}

// ---------------------------------------------------------------------------
// A material's kept file (MB-3; ADR 0244 §1, ADR 0249 points 1 and 8):
// `apps/share/src/materialFileRoutes.ts`
// ---------------------------------------------------------------------------

function materialFilePath(projectId: string, key: string): string {
  return projectPath(projectId, `/materials/files/${encodeURIComponent(key)}`)
}

/** Where a material's kept file is, for a player that asks the server for the part it plays next (C9-3). */
export const materialFileAddress = (projectId: string, key: string): string => `${SERVER_URL}${materialFilePath(projectId, key)}`

export type UploadFileRefusal = 'too-large' | 'storage-full' | 'refused' | 'unreachable'
export type UploadFileAnswer = { ok: true } | { ok: false; message: string; reason: UploadFileRefusal }

/**
 * `PUT …/materials/files/:key` — a material's file, sent once under the key its document
 * already names (`MaterialFile.key`). The same bytes sent again (a retry) succeed the same way:
 * kept once on the server, counted once.
 */
export async function uploadMaterialFile(projectId: string, key: string, bytes: ArrayBuffer, contentType: string): Promise<UploadFileAnswer> {
  const failed = 'That file could not be shared. Try again.'
  try {
    const response = await fetch(`${SERVER_URL}${materialFilePath(projectId, key)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': contentType || 'application/octet-stream' },
      body: bytes,
    })
    if (response.ok) return { ok: true }
    const body = await readJson(response)
    const limit = limitMessage(body)
    if (limit) return { ok: false, message: limit, reason: isRecord(body) && body.error === 'file-too-large' ? 'too-large' : 'storage-full' }
    const later = response.status >= 500 || response.status === 401
    return { ok: false, message: failed, reason: later ? 'unreachable' : 'refused' }
  } catch {
    return { ok: false, message: failed, reason: 'unreachable' }
  }
}

/**
 * `POST …/materials/delete` — materials deleted from a shared project for good (C9-4). `finished`
 * is false while the server still has its earlier versions and files to go over, which it does by
 * itself; `null` when it did not answer, or would not.
 */
export async function deleteMaterialsForGood(projectId: string, materials: readonly { id: string; files?: readonly string[] }[]): Promise<{ finished: boolean } | null> {
  try {
    const response = await send('POST', `/api/projects/${encodeURIComponent(projectId)}/materials/delete`, { materials })
    if (!response.ok) return null
    const body = await readJson(response)
    return { finished: isRecord(body) && body.finished === true }
  } catch {
    return null
  }
}

/**
 * `GET …/materials/files/:key` — a material's kept file, fetched on a device that holds no
 * copy of its bytes (a material opened, downloaded or replaced; ADR 0249 point 8); `null` for
 * any reason it could not be had (this device is offline, the file is gone from this project,
 * anything else).
 */
export async function fetchMaterialFile(projectId: string, key: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  try {
    const response = await send('GET', materialFilePath(projectId, key))
    if (!response.ok) return null
    const bytes = await response.arrayBuffer()
    return { bytes, type: response.headers.get('Content-Type') ?? '' }
  } catch {
    return null
  }
}

/** What the server knows for Catch up (ADR 0259 point 7): when this person last opened each page, who
 *  else wrote in each since, which questions somebody was reminded of today, and the members. */
export interface CatchUpAnswer {
  /** The server's clock as it answered. */
  now: number
  opened: Record<string, number>
  wrote: { documentId: string; userId: string; name: string; at: number }[]
  /** Whose day was moved, this person's own moves among them (`@katib/core/movedDay`). */
  moved: DayMove[]
  /** By `<comment id> <account id>`. */
  reminded: Record<string, number>
  /** `email` only of two members of one name. */
  people: { userId: string; name: string; role: PersonRole; email?: string }[]
}

/** `GET …/catch-up`, or `null` when it could not be had. */
export async function fetchCatchUp(projectId: string): Promise<CatchUpAnswer | null> {
  try {
    const response = await send('GET', projectPath(projectId, '/catch-up'))
    const body = response.ok ? await readJson(response) : null
    return isRecord(body) && isRecord(body.opened) && isRecord(body.reminded) && Array.isArray(body.wrote) && Array.isArray(body.people) ? ({ moved: [], ...body } as unknown as CatchUpAnswer) : null
  } catch {
    return null
  }
}

/** `POST …/opened`: this person has these pages open now. One that is not heard is told again the next
 *  time the page is opened or left. */
export function tellOpened(projectId: string, pages: readonly string[]): void {
  void fetch(`${SERVER_URL}${projectPath(projectId, '/opened')}`, {
    method: 'POST',
    credentials: 'include',
    // Heard after the window has gone.
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pages }),
  }).catch(() => undefined)
}

/** `POST …/remind`: one email to whom a question is for, or one to a person with every question they still
 *  owe. When it was sent and which questions it had, or why it was not. */
export async function remind(projectId: string, about: { commentId: string } | { personId: string }): Promise<{ at: number; questions: string[] } | { error: string; message: string | null }> {
  try {
    const response = await send('POST', projectPath(projectId, '/remind'), about)
    const body = await readJson(response)
    if (response.ok && isRecord(body) && typeof body.at === 'number') return { at: body.at, questions: Array.isArray(body.questions) ? body.questions.filter(isString) : [] }
    return { error: isRecord(body) && isString(body.error) ? body.error : '', message: limitMessage(body) }
  } catch {
    return { error: '', message: null }
  }
}
