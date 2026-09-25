/**
 * The deep health check (G-3, ADR 0240 §2): the key, the four checks with their 3-second limit,
 * the answer's shape, and the checks over a D1-shaped SQLite database carrying every migration
 * (`service_check` among them), a fake project object and fake buckets. The Worker's own
 * wiring of it, and the bare `/health`, are `index.test.ts`'s.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  bindingHealthChecks,
  handleHealthRequest,
  HEALTH_CHECK_MS,
  HEALTH_PARTS,
  keyMatches,
  PROJECT_HEALTH_URL,
  SERVICE_CHECK_NAME,
  type HealthChecks,
  type HealthPart,
} from './healthRoutes'
import { loggedText } from './testSupport/loggedText'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const KEY = 'health-key-for-tests-5d1c'
const AT = 1_790_000_000_000

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function passing(): HealthChecks {
  return { d1: async () => {}, object: async () => {}, history: async () => {}, pages: async () => {} }
}

/** The check with `checks`, with the secret `KEY` unless `server` gives another, or none. */
async function ask(query: string, checks: HealthChecks = passing(), server: { secret?: string; method?: string } = {}) {
  const url = new URL(`https://share.katibstudio.com/health${query}`)
  const secret = 'secret' in server ? server.secret : KEY
  return handleHealthRequest(new Request(url, { method: server.method ?? 'GET' }), url, { secret, checks, nowMs: () => AT })
}

describe('the key', () => {
  it('matches only the secret, and never an empty key or a missing secret', () => {
    expect(keyMatches(KEY, KEY)).toBe(true)
    expect(keyMatches(`${KEY}x`, KEY)).toBe(false)
    expect(keyMatches(KEY.slice(0, -1), KEY)).toBe(false)
    expect(keyMatches('', KEY)).toBe(false)
    expect(keyMatches(null, KEY)).toBe(false)
    expect(keyMatches('', '')).toBe(false)
    expect(keyMatches(KEY, undefined)).toBe(false)
  })

  it('leaves a wrong or empty key, no secret, or another method to the Worker\'s 404', async () => {
    expect(await ask('?key=wrong')).toBeNull()
    expect(await ask('?key=')).toBeNull()
    expect(await ask(`?key=${KEY}`, passing(), { secret: undefined })).toBeNull()
    expect(await ask(`?key=${KEY}`, passing(), { secret: '' })).toBeNull()
    expect(await ask(`?key=${KEY}`, passing(), { method: 'POST' })).toBeNull()
  })

  it('runs no check without the right key', async () => {
    const checks = passing()
    const called = vi.fn(async () => {})
    await ask('?key=wrong', { ...checks, d1: called })
    expect(called).not.toHaveBeenCalled()
  })
})

describe('the answer', () => {
  it('is 200 with every check "ok", and the time, when every part answers', async () => {
    const response = (await ask(`?key=${KEY}`))!
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await response.json()).toEqual({ ok: true, checks: { d1: 'ok', object: 'ok', history: 'ok', pages: 'ok' }, at: AT })
  })

  it('is 503 naming only the part that failed, for each part on its own, with no error text', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const part of HEALTH_PARTS) {
      const checks = { ...passing(), [part]: async () => { throw new Error(`D1_ERROR: writer@example.com ${part}`) } }
      const response = (await ask(`?key=${KEY}`, checks))!
      expect(response.status, part).toBe(503)
      const text = await response.text()
      const expected = Object.fromEntries(HEALTH_PARTS.map((each) => [each, each === part ? 'failed' : 'ok'])) as Record<HealthPart, string>
      expect(JSON.parse(text), part).toEqual({ ok: false, checks: expected, at: AT })
      expect(text).not.toContain('D1_ERROR')
      expect(text).not.toContain('@')
    }
  })

  it('counts a check that throws before it returns a promise', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const checks = { ...passing(), pages: (() => { throw new Error('no bucket') }) as () => Promise<void> }
    expect(await (await ask(`?key=${KEY}`, checks))!.json()).toMatchObject({ ok: false, checks: { pages: 'failed' } })
  })

  it('counts a check still running after 3 seconds as failed, and the others answer', async () => {
    vi.useFakeTimers()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const checks = { ...passing(), object: () => new Promise<void>(() => {}) }
    const pending = ask(`?key=${KEY}`, checks)
    await vi.advanceTimersByTimeAsync(HEALTH_CHECK_MS - 1)
    let settled = false
    void pending.then(() => { settled = true })
    await Promise.resolve()
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    const response = (await pending)!
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ ok: false, checks: { d1: 'ok', object: 'failed', history: 'ok', pages: 'ok' }, at: AT })
  })

  it('logs each failed check by its part and the error\'s code, never the message', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const checks = { ...passing(), history: async () => { throw Object.assign(new Error('bucket of writer@example.com'), { code: 'R2_DOWN' }) } }
    await ask(`?key=${KEY}`, checks)
    expect(log).toHaveBeenCalledWith({ failure: 'health-history', projectId: null, name: 'Error', code: 'R2_DOWN' })
    expect(loggedText(log.mock.calls)).not.toContain('@')
  })
})

describe.skipIf(!DatabaseSync)('the checks over the bindings', () => {
  function build(roomStatus = 200) {
    const sqlite = migratedSqlite(DatabaseSync!)
    const asked: { name: unknown; url: string; method: string }[] = []
    const heads: string[] = []
    const bucket = (name: string, fails = false) => ({
      async head(key: string) {
        heads.push(`${name}:${key}`)
        if (fails) throw new Error('unreachable')
        return null
      },
    })
    const rooms = {
      idFromName: (name: string) => ({ name }),
      get: (id: unknown) => ({
        async fetch(request: Request) {
          asked.push({ name: (id as { name: string }).name, url: request.url, method: request.method })
          return new Response('ok', { status: roomStatus })
        },
      }),
    }
    return { sqlite, asked, heads, bucket, rooms }
  }

  it('reads and writes D1, asks the service-check object, and heads the key in both buckets', async () => {
    const { sqlite, asked, heads, bucket, rooms } = build()
    const checks = bindingHealthChecks({ db: d1OverSqlite(sqlite), rooms, history: bucket('history'), pages: bucket('pages') }, () => AT)
    const response = (await handleHealthRequest(new Request(`https://share.katibstudio.com/health?key=${KEY}`), new URL(`https://share.katibstudio.com/health?key=${KEY}`), { secret: KEY, checks, nowMs: () => AT }))!
    expect(await response.json()).toEqual({ ok: true, checks: { d1: 'ok', object: 'ok', history: 'ok', pages: 'ok' }, at: AT })
    expect(sqlite.prepare('SELECT id, at FROM service_check').all()).toEqual([{ id: 1, at: AT }])
    expect(asked).toEqual([{ name: SERVICE_CHECK_NAME, url: PROJECT_HEALTH_URL, method: 'GET' }])
    expect(heads.sort()).toEqual([`history:${SERVICE_CHECK_NAME}`, `pages:${SERVICE_CHECK_NAME}`])
  })

  it('keeps one row however often it runs', async () => {
    const { sqlite, bucket, rooms } = build()
    let now = AT
    const checks = bindingHealthChecks({ db: d1OverSqlite(sqlite), rooms, history: bucket('history'), pages: bucket('pages') }, () => now)
    await checks.d1()
    now += 300_000
    await checks.d1()
    expect(sqlite.prepare('SELECT id, at FROM service_check').all()).toEqual([{ id: 1, at: AT + 300_000 }])
  })

  it('fails D1 when its write is refused, the object when it answers an error, and a bucket that cannot be reached', async () => {
    const { sqlite, bucket, rooms } = build(500)
    sqlite.exec('DROP TABLE service_check')
    const checks = bindingHealthChecks({ db: d1OverSqlite(sqlite), rooms, history: bucket('history', true), pages: bucket('pages') }, () => AT)
    await expect(checks.d1()).rejects.toThrow()
    await expect(checks.object()).rejects.toMatchObject({ code: 'HTTP_500' })
    await expect(checks.history()).rejects.toThrow()
    await expect(checks.pages()).resolves.toBeUndefined()
  })
})
