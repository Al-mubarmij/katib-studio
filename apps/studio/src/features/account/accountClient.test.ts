/**
 * Every call in `accountClient.ts`, against a faked `fetch` (S-4 brief's own proof) —
 * checking the exact request (method, credentials, body) and how each answer is read,
 * including the plain-worded mapping of Better Auth's own codes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  deleteAccount,
  exportAccountData,
  fetchSession,
  fetchSwitch,
  sendSignInCode,
  signInWithCode,
  signInWithGoogle,
  signOut,
  updateName,
} from './accountClient'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

// `accountClient.ts` only ever calls `fetch` with a plain template-string URL, never a
// `Request`/`URL` object — narrowed here so `String(call[0])` below is a safe read, not
// a guess at how a `Request` might stringify.
type Fetch = (input: string, init?: RequestInit) => Promise<Response>
let fetchMock: ReturnType<typeof vi.fn<Fetch>>

beforeEach(() => {
  fetchMock = vi.fn<Fetch>()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** The most recent call's URL (as a plain string) and init, typed rather than `any`. */
function lastCall(): { url: string; init: RequestInit } {
  const call = fetchMock.mock.calls.at(-1)
  if (!call) throw new Error('fetch was never called')
  return { url: call[0], init: call[1] ?? {} }
}

function bodyOf(init: RequestInit): unknown {
  return typeof init.body === 'string' ? JSON.parse(init.body) : undefined
}

describe('fetchSwitch', () => {
  it('reads GET /api/switch with credentials, and both fields', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ signIn: 'open', google: true }))
    expect(await fetchSwitch()).toEqual({ signIn: 'open', google: true })
    const { url, init } = lastCall()
    expect(url).toBe('https://share.katibstudio.com/api/switch')
    expect(init).toEqual({ credentials: 'include' })
  })

  it('reads closed, without Google, as the safe default on any failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500))
    expect(await fetchSwitch()).toEqual({ signIn: 'allow-list', google: false })
    fetchMock.mockRejectedValue(new Error('offline'))
    expect(await fetchSwitch()).toEqual({ signIn: 'allow-list', google: false })
  })
})

describe('fetchSession', () => {
  it('reads the signed-in person from GET /api/auth/get-session', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ user: { id: 'u1', name: 'Amina', email: 'amina@example.com' } }))
    expect(await fetchSession()).toEqual({ id: 'u1', name: 'Amina', email: 'amina@example.com' })
    expect(lastCall().url).toBe('https://share.katibstudio.com/api/auth/get-session')
  })

  it('reads null for signed out, a bad answer or a network failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse(null))
    expect(await fetchSession()).toBeNull()
    fetchMock.mockResolvedValue(jsonResponse({}, 401))
    expect(await fetchSession()).toBeNull()
    fetchMock.mockRejectedValue(new Error('offline'))
    expect(await fetchSession()).toBeNull()
  })
})

describe('sendSignInCode', () => {
  it('posts the email and the sign-in type, English in the query string', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true }))
    expect(await sendSignInCode('writer@example.com')).toEqual({ ok: true })
    const { url, init } = lastCall()
    expect(url).toBe('https://share.katibstudio.com/api/auth/email-otp/send-verification-otp?lang=en')
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('include')
    expect(bodyOf(init)).toEqual({ email: 'writer@example.com', type: 'sign-in' })
  })

  it('answers a plain fallback message on failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 429))
    expect(await sendSignInCode('writer@example.com')).toEqual({ ok: false, message: 'The code could not be sent. Try again.' })
  })
})

describe('signInWithCode', () => {
  it('signs in on a real user answer', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ user: { id: 'u1', name: 'Amina', email: 'amina@example.com' } }))
    const outcome = await signInWithCode('amina@example.com', '123456')
    expect(outcome).toEqual({ ok: true, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } })
    expect(bodyOf(lastCall().init)).toEqual({ email: 'amina@example.com', otp: '123456' })
  })

  it('turns a wrong code into a plain sentence, never Better Auth\'s own jargon', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: 'INVALID_OTP', message: 'Invalid OTP' }, 400))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, message: 'That code is wrong.' })
  })

  it('turns an expired code and too many tries into their own plain sentences', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: 'OTP_EXPIRED', message: 'OTP expired' }, 400))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, message: 'That code has expired. Send a new one.' })
    fetchMock.mockResolvedValue(jsonResponse({ code: 'TOO_MANY_ATTEMPTS' }, 403))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, message: 'Too many tries. Send a new code.' })
  })
})

describe('signInWithGoogle', () => {
  it('posts the provider and the callback, and answers the address to go to', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ url: 'https://accounts.google.com/o/oauth2/v2/auth?x=1' }))
    const outcome = await signInWithGoogle('https://app.katibstudio.com/?preview=shared')
    expect(outcome).toEqual({ ok: true, url: 'https://accounts.google.com/o/oauth2/v2/auth?x=1' })
    const { url, init } = lastCall()
    expect(url).toBe('https://share.katibstudio.com/api/auth/sign-in/social')
    expect(bodyOf(init)).toEqual({ provider: 'google', callbackURL: 'https://app.katibstudio.com/?preview=shared' })
  })

  it('answers a plain message when Google is not offered, never Better Auth\'s own "Provider not found"', async () => {
    // The real body Better Auth answers with (checked live, installed source): the
    // code AND its own message — `KNOWN_CODES` must win over the server's `message`.
    fetchMock.mockResolvedValue(jsonResponse({ code: 'PROVIDER_NOT_FOUND', message: 'Provider not found' }, 404))
    expect(await signInWithGoogle('https://app.katibstudio.com/')).toEqual({
      ok: false,
      message: 'Google sign-in is not available right now.',
    })
  })
})

describe('signOut', () => {
  it('posts to sign-out and never throws, even offline', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true }))
    await expect(signOut()).resolves.toBeUndefined()
    expect(lastCall().url).toBe('https://share.katibstudio.com/api/auth/sign-out')
    fetchMock.mockRejectedValue(new Error('offline'))
    await expect(signOut()).resolves.toBeUndefined()
  })
})

describe('updateName', () => {
  it('posts the new name only', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ status: true }))
    expect(await updateName('Yusuf')).toEqual({ ok: true })
    expect(bodyOf(lastCall().init)).toEqual({ name: 'Yusuf' })
  })
})

describe('deleteAccount', () => {
  it('posts an empty body and reports the server\'s own reason when it refuses', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { code: 'OWNS_SHARED_PROJECT', message: 'You own a shared project that other people are in. Give it to one of them or stop sharing it, then delete your account.' },
        400,
      ),
    )
    const outcome = await deleteAccount()
    expect(outcome).toEqual({
      ok: false,
      message: 'You own a shared project that other people are in. Give it to one of them or stop sharing it, then delete your account.',
    })
    expect(bodyOf(lastCall().init)).toEqual({})
  })

  it('succeeds on the server\'s own success answer', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true, message: 'User deleted' }))
    expect(await deleteAccount()).toEqual({ ok: true })
  })
})

describe('exportAccountData', () => {
  it('reads the export as JSON', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ account: { id: 'u1' }, memberships: [] }))
    expect(await exportAccountData()).toEqual({ account: { id: 'u1' }, memberships: [] })
  })

  it('throws on a failed answer, for the caller\'s own try/catch', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'signed-out' }, 401))
    await expect(exportAccountData()).rejects.toThrow()
  })
})
