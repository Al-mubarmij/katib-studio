/**
 * Every call in `accountClient.ts`, against a faked `fetch` (S-4 brief's own proof) —
 * checking the exact request (method, credentials, body) and how each answer is read,
 * including the kind each of Better Auth's own refusals is read as. The client says no
 * words: the windows say each kind in their pattern records' words (ADR 0237 C-2).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  changeEmail,
  deleteAccount,
  exportAccountData,
  fetchSession,
  fetchSwitch,
  requestEmailChange,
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

  it('reads closed, without Google, as the safe default on a failed answer', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500))
    expect(await fetchSwitch()).toEqual({ signIn: 'allow-list', google: false })
  })

  it('reads no answer at all as unreachable, without Google (S-12: the studio may be offline)', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))
    expect(await fetchSwitch()).toEqual({ signIn: 'unreachable', google: false })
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

  it('reads an address Better Auth refuses as one, and anything else as a failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: 'INVALID_EMAIL', message: 'Invalid email' }, 400))
    expect(await sendSignInCode('writer')).toEqual({ ok: false, refusal: 'invalid-email' })
    fetchMock.mockResolvedValue(jsonResponse({}, 429))
    expect(await sendSignInCode('writer@example.com')).toEqual({ ok: false, refusal: 'failed' })
    fetchMock.mockRejectedValue(new Error('offline'))
    expect(await sendSignInCode('writer@example.com')).toEqual({ ok: false, refusal: 'failed' })
  })
})

describe('signInWithCode', () => {
  it('signs in on a real user answer', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ user: { id: 'u1', name: 'Amina', email: 'amina@example.com' } }))
    const outcome = await signInWithCode('amina@example.com', '123456')
    expect(outcome).toEqual({ ok: true, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } })
    expect(bodyOf(lastCall().init)).toEqual({ email: 'amina@example.com', otp: '123456' })
  })

  it('reads a wrong code, an expired code and too many tries each as its own kind', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: 'INVALID_OTP', message: 'Invalid OTP' }, 400))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, refusal: 'wrong-code' })
    fetchMock.mockResolvedValue(jsonResponse({ code: 'OTP_EXPIRED', message: 'OTP expired' }, 400))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, refusal: 'expired-code' })
    fetchMock.mockResolvedValue(jsonResponse({ code: 'TOO_MANY_ATTEMPTS' }, 403))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, refusal: 'too-many-tries' })
    fetchMock.mockRejectedValue(new Error('offline'))
    expect(await signInWithCode('a@example.com', '000000')).toEqual({ ok: false, refusal: 'failed' })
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

  it('answers not ok when Google is not offered, carrying none of Better Auth\'s own words', async () => {
    // The real body Better Auth answers with (checked live, installed source).
    fetchMock.mockResolvedValue(jsonResponse({ code: 'PROVIDER_NOT_FOUND', message: 'Provider not found' }, 404))
    expect(await signInWithGoogle('https://app.katibstudio.com/')).toEqual({ ok: false })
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

describe('requestEmailChange and changeEmail (ADR 0237 C-2)', () => {
  it('posts the new address for a code, English in the query string, then the address and the code', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ success: true }))
    expect(await requestEmailChange('new@example.com')).toEqual({ ok: true })
    let call = lastCall()
    expect(call.url).toBe('https://share.katibstudio.com/api/auth/email-otp/request-email-change?lang=en')
    expect(call.init.credentials).toBe('include')
    expect(bodyOf(call.init)).toEqual({ newEmail: 'new@example.com' })

    expect(await changeEmail('new@example.com', '123456')).toEqual({ ok: true })
    call = lastCall()
    expect(call.url).toBe('https://share.katibstudio.com/api/auth/email-otp/change-email')
    expect(bodyOf(call.init)).toEqual({ newEmail: 'new@example.com', otp: '123456' })
  })

  it('reads the same address, an address that is not one, and each code refusal as its kind', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Email is the same' }, 400))
    expect(await requestEmailChange('a@example.com')).toEqual({ ok: false, refusal: 'same-email' })
    fetchMock.mockResolvedValue(jsonResponse({ code: 'INVALID_EMAIL', message: 'Invalid email' }, 400))
    expect(await requestEmailChange('a')).toEqual({ ok: false, refusal: 'invalid-email' })
    fetchMock.mockResolvedValue(jsonResponse({ code: 'OTP_EXPIRED', message: 'OTP expired' }, 400))
    expect(await changeEmail('new@example.com', '123456')).toEqual({ ok: false, refusal: 'expired-code' })
  })
})

describe('deleteAccount', () => {
  it('posts an empty body and reports the server\'s own reason when it refuses', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { code: 'OWNS_SHARED_PROJECT', message: 'You own “Episode 12”, which other people are in. Transfer ownership or delete it, then delete your account.' },
        400,
      ),
    )
    const outcome = await deleteAccount()
    expect(outcome).toEqual({
      ok: false,
      ownsSharedProject: 'You own “Episode 12”, which other people are in. Transfer ownership or delete it, then delete your account.',
    })
    expect(bodyOf(lastCall().init)).toEqual({})
  })

  it('carries no sentence for any other failure', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: 'SOMETHING_ELSE', message: 'Something else' }, 500))
    expect(await deleteAccount()).toEqual({ ok: false, ownsSharedProject: null })
    fetchMock.mockRejectedValue(new Error('offline'))
    expect(await deleteAccount()).toEqual({ ok: false, ownsSharedProject: null })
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
