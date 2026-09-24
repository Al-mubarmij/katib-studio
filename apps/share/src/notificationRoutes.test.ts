/**
 * The studio's Notifications window on the server (S-9): `GET|PUT /api/account/notifications`,
 * reached through `handleAccountRequest` as the Worker reaches it, with real Better Auth over a
 * D1-shaped SQLite database carrying every migration, as `accounts.test.ts` builds it. The
 * choice is the signed-in person's own, "Replies and mentions" until they make one; "Download
 * your data" carries it; deleting the account takes it too. Skips itself where `node:sqlite` is
 * missing.
 */

import { describe, expect, it } from 'vitest'
import { handleAccountRequest, type AccountRouteDeps } from './accountRoutes'
import { buildAuth } from './auth'
import { RecordingEmailSender } from './email'
import { D1NoticeStore, D1ProjectStore } from './projectsStore'
import { readSignInSwitch } from './signInSwitch'
import { count } from './testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const STUDIO = 'https://app.katibstudio.com'
const SERVER = 'https://share.katibstudio.com'
const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'
const SESSION_COOKIE = '__Secure-better-auth.session_token'
const WRITER = 'writer@example.com'
const AT = 1_790_000_000_000

function build() {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  const sender = new RecordingEmailSender()
  const signInSwitch = readSignInSwitch({ SIGN_IN_ALLOW: WRITER })
  const deps: AccountRouteDeps = {
    allowedOrigins: [STUDIO],
    signInSwitch,
    buildAuth: () =>
      buildAuth({
        database: db,
        secret: TEST_SECRET,
        baseURL: SERVER,
        trustedOrigins: [STUDIO],
        signInSwitch,
        emailSender: sender,
        emailFrom: 'no-reply@katibstudio.com',
        google: null,
        projects: new D1ProjectStore(db),
      }),
    googleOffered: false,
    projects: new D1ProjectStore(db),
    notifications: new D1NoticeStore(db),
    nowMs: () => AT,
  }

  async function call(path: string, options: { method?: string; body?: unknown; cookie?: string } = {}) {
    const url = new URL(`${SERVER}${path}`)
    const headers = new Headers({ 'CF-Connecting-IP': '203.0.113.1', Origin: STUDIO })
    if (options.cookie) headers.set('Cookie', options.cookie)
    if (options.body !== undefined) headers.set('Content-Type', 'application/json')
    const request = new Request(url, {
      method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
    const response = await handleAccountRequest(request, url, deps)
    if (!response) throw new Error(`not an account route: ${path}`)
    const text = await response.text()
    return { status: response.status, headers: response.headers, json: text ? JSON.parse(text) : null }
  }

  async function signIn(): Promise<{ cookie: string; userId: string }> {
    await call('/api/auth/email-otp/send-verification-otp', { body: { email: WRITER, type: 'sign-in' } })
    const code = /\b(\d{6})\b/.exec([...sender.sent].reverse().find((sent) => sent.to === WRITER)!.text)![1]!
    const result = await call('/api/auth/sign-in/email-otp', { body: { email: WRITER, otp: code } })
    const setCookie = result.headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))!
    return { cookie: setCookie.split(';')[0]!, userId: result.json.user.id }
  }

  return { sqlite, call, signIn }
}

describe.skipIf(!DatabaseSync)('the Notifications window (S-9, /api/account/notifications)', () => {
  it('refuses a signed-out request, and answers a preflight', async () => {
    const { call } = build()
    expect((await call('/api/account/notifications')).status).toBe(401)
    expect((await call('/api/account/notifications', { method: 'PUT', body: { comments: 'all' } })).status).toBe(401)
    const preflight = await call('/api/account/notifications', { method: 'OPTIONS' })
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('Access-Control-Allow-Methods')).toContain('PUT')
  })

  it('answers "Replies and mentions" until the person chooses, and saves their choice', async () => {
    const { call, signIn, sqlite } = build()
    const { cookie, userId } = await signIn()
    expect(await call('/api/account/notifications', { cookie })).toMatchObject({ status: 200, json: { comments: 'replies', lang: 'en' } })

    const saved = await call('/api/account/notifications', { method: 'PUT', body: { comments: 'all', lang: 'ar' }, cookie })
    expect(saved).toMatchObject({ status: 200, json: { comments: 'all', lang: 'ar' } })
    expect(await call('/api/account/notifications', { cookie })).toMatchObject({ json: { comments: 'all', lang: 'ar' } })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM notification_choice WHERE user_id = ? AND updated_at = ${AT}`, userId)).toBe(1)

    expect(await call('/api/account/notifications', { method: 'PUT', body: { comments: 'none' }, cookie })).toMatchObject({ json: { comments: 'none', lang: 'en' } })
    expect((await call('/api/account/notifications', { method: 'PUT', body: { comments: 'some' }, cookie })).status).toBe(400)
    expect((await call('/api/account/notifications', { method: 'POST', body: { comments: 'all' }, cookie })).status).toBe(405)
    expect(await call('/api/account/notifications', { cookie })).toMatchObject({ json: { comments: 'none' } })
  })

  it('is in "Download your data", and goes with the account', async () => {
    const { call, signIn, sqlite } = build()
    const { cookie, userId } = await signIn()
    await call('/api/account/notifications', { method: 'PUT', body: { comments: 'all', lang: 'en' }, cookie })
    expect((await call('/api/account/export', { cookie })).json.notifications).toEqual({ comments: 'all', lang: 'en' })

    expect((await call('/api/auth/delete-user', { body: {}, cookie })).status).toBe(200)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE id = ?`, userId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM notification_choice WHERE user_id = ?`, userId)).toBe(0)
  })
})
