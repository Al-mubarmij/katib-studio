/**
 * The owner's restore of one project (G-4; ADR 0240 §3): `POST /admin/projects/:id/restore`, with
 * `Authorization: Bearer <ADMIN_KEY>` and a body of `{ "at": <milliseconds> }` or
 * `{ "bookmark": "<bookmark>" }`, run from the runbook (`reference/runbook-restore-2026-10-16.md`)
 * with curl. A wrong key, an empty one, or no `ADMIN_KEY` secret at all is the Worker's own 404,
 * as `/health?key=` answers one (`healthRoutes.ts`, Microsoft's Health Endpoint Monitoring).
 *
 * Each project's object is SQLite-backed, and Cloudflare keeps 30 days of it: "the following
 * point-in-time-recovery (PITR) API methods are available to restore a Durable Object's embedded
 * SQLite database to any point in time in the past 30 days", `getBookmarkForTime`,
 * `onNextSessionRestoreBookmark`, after which "the application should typically invoke
 * `ctx.abort()` to restart the Durable Object" (developers.cloudflare.com/durable-objects/api/
 * sqlite-storage-api/, read 2026-09-25). There is no wrangler command and no dashboard control for
 * it, so only the object's own code can run it, and "The PITR API is not supported in local
 * development". The Worker asks the object three things, one request each, so the answer is sent
 * before the restart and nothing hangs on timing:
 *
 *  1. `restore-to`: the bookmark for the time asked (or the bookmark given), set for the next
 *     session; the answer is the bookmark that undoes it, which `onNextSessionRestoreBookmark`
 *     returns;
 *  2. `restart`: `ctx.abort()`, which fails the request that asked; everyone connected is closed
 *     and rejoins the restored project;
 *  3. `bring-back`: the restored object, in its new session, brings back from the copy every
 *     snapshot its history names and every file under its id (`backupCopy.ts`).
 *
 * The answer is `{ undo, broughtBack }`. With `undo` as the bookmark, the same call puts the project
 * back as it was. One line in Workers Logs a use: the project's id and the time asked, never the
 * content. D1 is not rolled back: the project keeps its people as they are now.
 */

import { jsonResponse } from './accountRoutes'
import { bringBackFromCopy, COPY_KEPT_MS, type BringBackDeps, type BroughtBack } from './backupCopy'
import { logFailure } from './failureLog'
import { keyMatches } from './healthRoutes'
import { isId } from '@katib/core/sharedProject'

/** Where the Worker asks the project's object (only the binding reaches these). */
export const PROJECT_RESTORE_TO_URL = 'https://project-room.internal/restore-to'
export const PROJECT_RESTART_URL = 'https://project-room.internal/restart'
export const PROJECT_BRING_BACK_URL = 'https://project-room.internal/bring-back'

const RESTORE_PATH = /^\/admin\/projects\/([^/]+)\/restore$/

/** What a restore is asked for: a time in the last 30 days, or a bookmark an earlier answer gave. */
export type RestoreTarget = { at: number } | { bookmark: string }

/** The body, checked strictly: exactly one of `at` (whole milliseconds) and `bookmark`. */
export function readRestoreTarget(value: unknown): RestoreTarget | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const body = value as Record<string, unknown>
  const keys = Object.keys(body)
  if (keys.length !== 1) return null
  if (keys[0] === 'at') return typeof body.at === 'number' && Number.isSafeInteger(body.at) ? { at: body.at } : null
  if (keys[0] === 'bookmark') {
    const bookmark = body.bookmark
    return typeof bookmark === 'string' && bookmark !== '' && bookmark.length <= 1024 ? { bookmark } : null
  }
  return null
}

/** A time the objects' recovery can reach: not in the future, and within its 30 days. */
export function withinRecovery(target: RestoreTarget, nowMs: number): boolean {
  return !('at' in target) || (target.at <= nowMs && target.at >= nowMs - COPY_KEPT_MS)
}

export interface RestoreRooms {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(request: Request): Promise<Response> }
}

export interface RestoreRouteDeps {
  /** `ADMIN_KEY`, a secret. Unset or empty: there is no restore route. */
  secret: string | undefined
  rooms: RestoreRooms
  nowMs(): number
}

function bearer(request: Request): string | null {
  const header = request.headers.get('Authorization')
  if (header === null || !header.startsWith('Bearer ')) return null
  return header.slice('Bearer '.length)
}

function plain(body: string, status: number): Response {
  return new Response(`${body}\n`, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
}

/** The restore's answer, or `null` (the Worker's own 404) for anything but a POST with the right key. */
export async function handleRestoreRequest(request: Request, url: URL, deps: RestoreRouteDeps): Promise<Response | null> {
  const match = RESTORE_PATH.exec(url.pathname)
  if (!match || request.method !== 'POST') return null
  if (!keyMatches(bearer(request), deps.secret)) return null
  let projectId: string
  try {
    projectId = decodeURIComponent(match[1]!)
  } catch {
    return plain('Not a project id.', 400)
  }
  if (!isId(projectId)) return plain('Not a project id.', 400)
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return plain('Send {"at": <milliseconds>} or {"bookmark": "<bookmark>"}.', 400)
  }
  const target = readRestoreTarget(body)
  if (!target || !withinRecovery(target, deps.nowMs())) return plain('Send {"at": <milliseconds>} within the last 30 days, or {"bookmark": "<bookmark>"}.', 400)

  console.log({ restore: projectId, asked: 'at' in target ? new Date(target.at).toISOString() : 'bookmark' })
  const room = deps.rooms.get(deps.rooms.idFromName(projectId))
  let undo: string
  try {
    const answer = await room.fetch(new Request(PROJECT_RESTORE_TO_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(target) }))
    if (!answer.ok) return plain('The project could not be restored.', 502)
    undo = ((await answer.json()) as { undo: string }).undo
  } catch (error) {
    logFailure('project-restore', error, projectId)
    return plain('The project could not be restored.', 502)
  }
  try {
    // The object restarts on `ctx.abort()`, which fails this request: that is the restart.
    await room.fetch(new Request(PROJECT_RESTART_URL, { method: 'POST' }))
  } catch {
    // Expected.
  }
  let broughtBack: BroughtBack | null = null
  try {
    const answer = await room.fetch(new Request(PROJECT_BRING_BACK_URL, { method: 'POST' }))
    if (answer.ok) broughtBack = (await answer.json()) as BroughtBack
  } catch (error) {
    logFailure('project-restore', error, projectId)
  }
  return jsonResponse({ undo, broughtBack }, broughtBack ? 200 : 500)
}

// ---------------------------------------------------------------------------
// In the project's object
// ---------------------------------------------------------------------------

/** The three calls of SQLite-backed storage a restore makes (`DurableObjectStorage`'s own). */
export interface PointInTimeStorage {
  getBookmarkForTime(timestamp: number): Promise<string>
  onNextSessionRestoreBookmark(bookmark: string): Promise<string>
}

export interface RoomRestoreDeps {
  storage: PointInTimeStorage
  /** `ctx.abort()`: the object restarts, and the restore set for its next session runs. */
  abort(reason: string): void
  /** `bringBackFromCopy` over this object's restored storage and its buckets; `null` when the
   *  restored object holds no project (a time before it was made). */
  bringBack(): Promise<BroughtBack | null>
}

/** What the restored object brings back: every snapshot its history names and its files, or `null`
 *  when it holds no project. The object passes its own core and buckets (`index.ts`). */
export async function bringBackProject(
  core: { snapshotKeys(): { projectId: string; keys: string[] } | null; deleteAgain(): Promise<void> },
  parts: Omit<BringBackDeps, 'projectId' | 'historyKeys'>,
): Promise<BroughtBack | null> {
  const named = core.snapshotKeys()
  if (!named) return null
  const broughtBack = await bringBackFromCopy({ ...parts, projectId: named.projectId, historyKeys: named.keys })
  // The copy keeps a deleted file for 30 days: one deleted for good before the time restored to
  // does not come back with the others (C9-4).
  await core.deleteAgain()
  return broughtBack
}

/** The object's side of the three calls, or `null` for any other request. */
export async function handleRoomRestoreRequest(request: Request, deps: RoomRestoreDeps): Promise<Response | null> {
  if (request.method !== 'POST') return null
  const url = new URL(request.url)
  if (url.pathname === '/restore-to') {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return plain('Not a restore.', 400)
    }
    // The Worker checked the time against the last 30 days; the object checks the shape.
    const asked = readRestoreTarget(body)
    if (!asked) return plain('Not a restore.', 400)
    try {
      const bookmark = 'bookmark' in asked ? asked.bookmark : await deps.storage.getBookmarkForTime(asked.at)
      const undo = await deps.storage.onNextSessionRestoreBookmark(bookmark)
      return jsonResponse({ undo }, 200)
    } catch {
      return plain('The project could not be restored.', 500)
    }
  }
  if (url.pathname === '/restart') {
    deps.abort('restore')
    return plain('restarting', 200)
  }
  if (url.pathname === '/bring-back') {
    try {
      const broughtBack = await deps.bringBack()
      return broughtBack ? jsonResponse(broughtBack, 200) : plain('No project here.', 404)
    } catch {
      return plain('The copy could not be read back.', 500)
    }
  }
  return null
}
