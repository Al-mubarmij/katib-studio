/**
 * The owner's restore route (G-4; ADR 0240 §3), its edges: the Worker's own 404 without the right
 * key, 400 for a body that is not exactly one of `at` and `bookmark` or a time the recovery cannot
 * reach, the object's three calls in order, and one log line with the project's id and the time
 * asked, never the content. `restore.test.ts` runs a whole restore.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { COPY_KEPT_MS } from './backupCopy'
import { handleRestoreRequest, handleRoomRestoreRequest, PROJECT_BRING_BACK_URL, PROJECT_RESTART_URL, PROJECT_RESTORE_TO_URL, readRestoreTarget } from './restoreRoutes'
import { loggedText } from './testSupport/loggedText'

const KEY = 'admin-key-for-tests-3b7e'
const PROJECT = 'project-1'
const NOW = 1_790_000_000_000

function recordingRooms(answers: Partial<Record<string, () => Response | Promise<Response>>> = {}) {
  const asked: { name: unknown; url: string; body: string }[] = []
  const rooms = {
    idFromName: (name: string) => name,
    get: (name: unknown) => ({
      fetch: async (request: Request) => {
        asked.push({ name, url: request.url, body: await request.text() })
        const answer = answers[request.url]
        if (answer) return answer()
        if (request.url === PROJECT_RESTORE_TO_URL) return Response.json({ undo: 'undo-bookmark' })
        if (request.url === PROJECT_RESTART_URL) throw new Error('The Durable Object was reset.')
        return Response.json({ history: 3, files: 1, fromCopy: 0 })
      },
    }),
  }
  return { rooms, asked }
}

function ask(body: unknown, init: { key?: string | null; method?: string; project?: string } = {}) {
  const url = `https://share.katibstudio.com/admin/projects/${init.project ?? PROJECT}/restore`
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (init.key !== null) headers.Authorization = `Bearer ${init.key ?? KEY}`
  const method = init.method ?? 'POST'
  return { request: new Request(url, { method, headers, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) }), url: new URL(url) }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('POST /admin/projects/:id/restore', () => {
  it('is the Worker\'s own 404 without ADMIN_KEY, with a wrong or missing key, and to anything but a POST', async () => {
    const { rooms, asked } = recordingRooms()
    const cases: [ReturnType<typeof ask>, string | undefined][] = [
      [ask({ at: NOW }), undefined],
      [ask({ at: NOW }, { key: 'wrong' }), KEY],
      [ask({ at: NOW }, { key: '' }), KEY],
      [ask({ at: NOW }, { key: null }), KEY],
      [ask(null, { method: 'GET' }), KEY],
    ]
    for (const [{ request, url }, secret] of cases) {
      expect(await handleRestoreRequest(request, url, { secret, rooms, nowMs: () => NOW })).toBeNull()
    }
    expect(asked).toEqual([])
  })

  it('answers 400 to a body that is not exactly one of at and bookmark, or a time it cannot reach', async () => {
    const { rooms, asked } = recordingRooms()
    const bodies: unknown[] = [
      {},
      { at: NOW, bookmark: 'b' },
      { at: 'yesterday' },
      { at: NOW + 1 },
      { at: NOW - COPY_KEPT_MS - 1 },
      { at: 1.5 },
      { bookmark: '' },
      { when: NOW },
      [NOW],
      'not json',
    ]
    for (const body of bodies) {
      const { request, url } = ask(body)
      const answer = (await handleRestoreRequest(request, url, { secret: KEY, rooms, nowMs: () => NOW }))!
      expect(answer.status, JSON.stringify(body)).toBe(400)
    }
    expect(asked).toEqual([])
  })

  it('asks the project\'s object to restore, restart and bring back, in that order, and answers the undo bookmark', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const { rooms, asked } = recordingRooms()
    const { request, url } = ask({ at: NOW - 60_000 })
    const answer = (await handleRestoreRequest(request, url, { secret: KEY, rooms, nowMs: () => NOW }))!
    expect(answer.status).toBe(200)
    expect(await answer.json()).toEqual({ undo: 'undo-bookmark', broughtBack: { history: 3, files: 1, fromCopy: 0 } })
    expect(asked.map((call) => [call.name, call.url])).toEqual([
      [PROJECT, PROJECT_RESTORE_TO_URL],
      [PROJECT, PROJECT_RESTART_URL],
      [PROJECT, PROJECT_BRING_BACK_URL],
    ])
    expect(JSON.parse(asked[0]!.body)).toEqual({ at: NOW - 60_000 })
    expect(log.mock.calls).toEqual([[{ restore: PROJECT, asked: new Date(NOW - 60_000).toISOString() }]])
  })

  it('passes a bookmark on as it is, and logs only that a bookmark was asked', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const { rooms, asked } = recordingRooms()
    const { request, url } = ask({ bookmark: 'undo-bookmark-0001' })
    expect((await handleRestoreRequest(request, url, { secret: KEY, rooms, nowMs: () => NOW }))!.status).toBe(200)
    expect(JSON.parse(asked[0]!.body)).toEqual({ bookmark: 'undo-bookmark-0001' })
    expect(loggedText(log.mock.calls)).not.toContain('undo-bookmark-0001')
  })

  it('answers 502 and asks nothing more when the object cannot restore', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const { rooms, asked } = recordingRooms({ [PROJECT_RESTORE_TO_URL]: () => new Response('no', { status: 500 }) })
    const { request, url } = ask({ at: NOW })
    expect((await handleRestoreRequest(request, url, { secret: KEY, rooms, nowMs: () => NOW }))!.status).toBe(502)
    expect(asked).toHaveLength(1)
  })
})

describe('the object\'s side', () => {
  it('sets the bookmark for the time asked for its next session, and answers the one that undoes it', async () => {
    const calls: string[] = []
    const storage = {
      getBookmarkForTime: async (at: number) => (calls.push(`for ${at}`), 'target'),
      onNextSessionRestoreBookmark: async (bookmark: string) => (calls.push(`next ${bookmark}`), 'undo'),
    }
    const deps = { storage, abort: () => void calls.push('abort'), bringBack: async () => null }
    const restoreTo = (body: unknown) => handleRoomRestoreRequest(new Request(PROJECT_RESTORE_TO_URL, { method: 'POST', body: JSON.stringify(body) }), deps)
    expect(await (await restoreTo({ at: NOW }))!.json()).toEqual({ undo: 'undo' })
    expect(await (await restoreTo({ bookmark: 'earlier' }))!.json()).toEqual({ undo: 'undo' })
    expect((await restoreTo({ at: NOW, bookmark: 'b' }))!.status).toBe(400)
    expect(calls).toEqual([`for ${NOW}`, 'next target', 'next earlier'])

    await handleRoomRestoreRequest(new Request(PROJECT_RESTART_URL, { method: 'POST' }), deps)
    expect(calls.at(-1)).toBe('abort')
    expect((await handleRoomRestoreRequest(new Request(PROJECT_BRING_BACK_URL, { method: 'POST' }), deps))!.status).toBe(404)
    // Anything else is not this file's.
    expect(await handleRoomRestoreRequest(new Request('https://project-room.internal/purge', { method: 'POST' }), deps)).toBeNull()
    expect(await handleRoomRestoreRequest(new Request(PROJECT_RESTORE_TO_URL), deps)).toBeNull()
  })

  it('reads a body strictly', () => {
    expect(readRestoreTarget({ at: NOW })).toEqual({ at: NOW })
    expect(readRestoreTarget({ bookmark: 'b' })).toEqual({ bookmark: 'b' })
    expect(readRestoreTarget({ bookmark: 'x'.repeat(1025) })).toBeNull()
    expect(readRestoreTarget(null)).toBeNull()
  })
})
