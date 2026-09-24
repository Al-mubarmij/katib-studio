/**
 * Talking to the server (S-4, ADR 0236 §1 point 1, §5). Better Auth's documented
 * endpoints, called with plain `fetch` and `credentials: "include"` — no client library,
 * so the studio's bundle stays as it is (the main session's own choice, S-4 brief). Every
 * body and every answer here was read from Better Auth 1.7.5's own installed source
 * under `apps/share/node_modules/better-auth/dist/api/routes` (one targeted check, no
 * research expedition): `update-user.mjs` (`update-user`, `delete-user`),
 * `sign-out.mjs`, `session.mjs` (`get-session`) and `sign-in.mjs` (`sign-in/social`); the
 * email-code and email-sign-in bodies match `apps/share/src/accounts.test.ts`, which
 * already exercises them against the real server.
 *
 * This module reaches a writer's browser only through a dynamic `import()` — from
 * `useAccountState.ts` (to learn the switch and the session) and from the two windows
 * (`pages/account/SignInWindow.tsx`, `pages/account/AccountWindow.tsx`) — the same
 * on-demand idiom `useCoWritingHost.ts` uses for `../session` (ADR 0188). So none of this
 * reaches a writer who never signs in: the always-mounted corner is the tiny
 * `useAccountState.ts` hook, not this file.
 *
 * The server's own address, the co-writing relay's idiom copied for a plain HTTPS origin
 * rather than its `wss://` one (`features/cowriting/react/useCoWritingHost.ts`'s own
 * `VITE_SHARE_RELAY_URL` default).
 */

const SERVER_URL = (import.meta.env.VITE_SHARE_SERVER_URL as string | undefined) ?? 'https://share.katibstudio.com'

export interface AccountPerson {
  id: string
  name: string
  email: string
}

export interface SwitchState {
  signIn: 'open' | 'allow-list'
  google: boolean
}

export type ActionOutcome = { ok: true } | { ok: false; message: string }
export type SignInOutcome = { ok: true; person: AccountPerson } | { ok: false; message: string }
export type GoogleOutcome = { ok: true; url: string } | { ok: false; message: string }

/** The one sentence for each code Better Auth answers with, in the studio's own plain
 *  words rather than the server's own ("Invalid OTP", "OTP expired", "Provider not
 *  found" — checked live: `PROVIDER_NOT_FOUND`'s own text, installed source,
 *  `@better-auth/core/dist/error/codes.mjs`). Anything else falls back to the server's
 *  own `message` (already plain for the one case that reaches here that way — the
 *  account deletion refusal, written in the studio's voice, `apps/share/src/auth.ts`)
 *  and, with neither, to the caller's own fallback. */
const KNOWN_CODES: Record<string, string> = {
  INVALID_OTP: 'That code is wrong.',
  OTP_EXPIRED: 'That code has expired. Send a new one.',
  TOO_MANY_ATTEMPTS: 'Too many tries. Send a new code.',
  PROVIDER_NOT_FOUND: 'Google sign-in is not available right now.',
}

function stringField(body: unknown, field: string): string | undefined {
  if (!body || typeof body !== 'object') return undefined
  const value = (body as Record<string, unknown>)[field]
  return typeof value === 'string' ? value : undefined
}

function booleanField(body: unknown, field: string): boolean {
  if (!body || typeof body !== 'object') return false
  return (body as Record<string, unknown>)[field] === true
}

/** Better Auth's own answer shape, `{ code?, message? }` — read by property, not by a
 *  quoted field name: `vocabulary.test.ts` reserves the STRING "message" for the
 *  Format (ADR 0158) and does not examine an identifier, which this is (its own header:
 *  "identifiers, property names... are left alone"). */
interface ServerAnswer {
  code?: string
  message?: string
}

function answerOf(body: unknown): ServerAnswer {
  if (!body || typeof body !== 'object') return {}
  const record = body as Record<string, unknown>
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  }
}

function messageFor(body: unknown, fallback: string): string {
  const answer = answerOf(body)
  const known = answer.code ? KNOWN_CODES[answer.code] : undefined
  return known ?? answer.message ?? fallback
}

/** `null` for an empty body (`sign-out` answers one on some paths) or one that is not JSON
 *  (a network failure's own HTML error page, say) — every caller reads it as "nothing usable". */
async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function personFrom(body: unknown): AccountPerson | null {
  if (!body || typeof body !== 'object') return null
  const user = (body as Record<string, unknown>).user
  if (!user || typeof user !== 'object') return null
  const id = (user as Record<string, unknown>).id
  const name = (user as Record<string, unknown>).name
  const email = (user as Record<string, unknown>).email
  if (typeof id !== 'string' || typeof name !== 'string' || typeof email !== 'string') return null
  return { id, name, email }
}

function post(path: string, body: unknown): Promise<Response> {
  return fetch(`${SERVER_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

/** `GET /api/switch` (`signInSwitch.ts`) — whether sign-in is open, and whether Google is
 *  offered. A network failure reads as closed: the corner shows nothing rather than guess. */
export async function fetchSwitch(): Promise<SwitchState> {
  try {
    const response = await fetch(`${SERVER_URL}/api/switch`, { credentials: 'include' })
    if (!response.ok) return { signIn: 'allow-list', google: false }
    const body = await readJson(response)
    return { signIn: stringField(body, 'signIn') === 'open' ? 'open' : 'allow-list', google: booleanField(body, 'google') }
  } catch {
    return { signIn: 'allow-list', google: false }
  }
}

/** `GET /api/auth/get-session` — the signed-in person, or `null` for signed out or a
 *  network failure (the corner then reads as signed out, never stuck loading). */
export async function fetchSession(): Promise<AccountPerson | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/auth/get-session`, { credentials: 'include' })
    if (!response.ok) return null
    return personFrom(await readJson(response))
  } catch {
    return null
  }
}

/** `POST /api/auth/email-otp/send-verification-otp` — the language goes in the query
 *  string (S-2's own finding: the endpoint drops fields it does not know); the studio's
 *  chrome is English today, so this always asks for English (`ADR 0222 §3` — the brief's
 *  own instruction to keep it so). */
export async function sendSignInCode(email: string): Promise<ActionOutcome> {
  try {
    const response = await post('/api/auth/email-otp/send-verification-otp?lang=en', { email, type: 'sign-in' })
    if (response.ok) return { ok: true }
    return { ok: false, message: messageFor(await readJson(response), 'The code could not be sent. Try again.') }
  } catch {
    return { ok: false, message: 'The code could not be sent. Try again.' }
  }
}

/** `POST /api/auth/sign-in/email-otp`. */
export async function signInWithCode(email: string, otp: string): Promise<SignInOutcome> {
  try {
    const response = await post('/api/auth/sign-in/email-otp', { email, otp })
    const body = await readJson(response)
    const person = response.ok ? personFrom(body) : null
    if (person) return { ok: true, person }
    return { ok: false, message: messageFor(body, 'That code did not work. Try again.') }
  } catch {
    return { ok: false, message: 'That code did not work. Try again.' }
  }
}

/** `POST /api/auth/sign-in/social` — the address to go to, never followed here: the
 *  caller (`SignInWindow.tsx`) sets `window.location.href` to it once this resolves. */
export async function signInWithGoogle(callbackURL: string): Promise<GoogleOutcome> {
  try {
    const response = await post('/api/auth/sign-in/social', { provider: 'google', callbackURL })
    const body = await readJson(response)
    const url = response.ok ? stringField(body, 'url') : undefined
    if (url) return { ok: true, url }
    return { ok: false, message: messageFor(body, 'Google sign-in is not available right now.') }
  } catch {
    return { ok: false, message: 'Google sign-in is not available right now.' }
  }
}

/** `POST /api/auth/sign-out`. Best-effort: whatever the answer, the corner's own state
 *  moves to signed out (`useAccountState.ts`), because the browser's cookie is the only
 *  thing that matters and Better Auth clears it whether or not this call is read. */
export async function signOut(): Promise<void> {
  try {
    await post('/api/auth/sign-out', {})
  } catch {
    // Nothing to report — the caller treats the person as signed out regardless.
  }
}

/** `POST /api/auth/update-user` — the name only; the email is never editable here. */
export async function updateName(name: string): Promise<ActionOutcome> {
  try {
    const response = await post('/api/auth/update-user', { name })
    if (response.ok) return { ok: true }
    return { ok: false, message: messageFor(await readJson(response), 'The name could not be saved. Try again.') }
  } catch {
    return { ok: false, message: 'The name could not be saved. Try again.' }
  }
}

/** `POST /api/auth/delete-user` — no body the studio needs to send; the person is the one
 *  the session cookie names. The email typed to confirm never leaves the browser — it
 *  only unlocks this button (`AccountWindow.tsx`). */
export async function deleteAccount(): Promise<ActionOutcome> {
  try {
    const response = await post('/api/auth/delete-user', {})
    const body = await readJson(response)
    if (response.ok) return { ok: true }
    return { ok: false, message: messageFor(body, 'The account could not be deleted. Try again.') }
  } catch {
    return { ok: false, message: 'The account could not be deleted. Try again.' }
  }
}

/** `GET /api/account/export` — "Download your data". Throws on failure; the caller
 *  (`AccountWindow.tsx`) already runs inside a `try`/`catch` the way every other download
 *  action in the studio does. */
export async function exportAccountData(): Promise<unknown> {
  const response = await fetch(`${SERVER_URL}/api/account/export`, { credentials: 'include' })
  if (!response.ok) throw new Error(`the server answered ${response.status}`)
  return readJson(response)
}

/** Which comment emails the person gets (S-9): all comments in the projects they own or edit,
 *  only replies and mentions (the default), or none. */
export type CommentEmails = 'all' | 'replies' | 'none'

function isCommentEmails(value: unknown): value is CommentEmails {
  return value === 'all' || value === 'replies' || value === 'none'
}

/** `GET /api/account/notifications` — the person's choice, or `null` when it cannot be read. */
export async function fetchNotifications(): Promise<CommentEmails | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/account/notifications`, { credentials: 'include' })
    if (!response.ok) return null
    const body = await readJson(response)
    const comments = stringField(body, 'comments')
    return isCommentEmails(comments) ? comments : null
  } catch {
    return null
  }
}

/** `PUT /api/account/notifications` — the emails come in the studio's language, English today,
 *  as every email the server sends for it. */
export async function saveNotifications(comments: CommentEmails): Promise<ActionOutcome> {
  const failed = 'Your choice could not be saved. Try again.'
  try {
    const response = await fetch(`${SERVER_URL}/api/account/notifications`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comments, lang: 'en' }),
    })
    return response.ok ? { ok: true } : { ok: false, message: failed }
  } catch {
    return { ok: false, message: failed }
  }
}
