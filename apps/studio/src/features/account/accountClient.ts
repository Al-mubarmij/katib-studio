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
 * (`pages/account/SignInWindow.tsx`, `pages/account/AccountWindow.tsx`) — the on-demand
 * idiom of ADR 0188. It says no words to the person: each answer is a kind (`Refusal`), and
 * the window says it in its pattern record's words (ADR 0237). So none of this
 * reaches a writer who never signs in: the always-mounted corner is the tiny
 * `useAccountState.ts` hook, not this file.
 *
 * The server's own address, from `VITE_SHARE_SERVER_URL`, with the deployed server as the
 * default (the co-writing relay's idiom, ADR 0235, copied for a plain HTTPS origin).
 */

const SERVER_URL = (import.meta.env.VITE_SHARE_SERVER_URL as string | undefined) ?? 'https://share.katibstudio.com'

export interface AccountPerson {
  id: string
  name: string
  email: string
}

export interface SwitchState {
  /** `unreachable` (S-12): the server could not be reached at all, so the studio may be offline. */
  signIn: 'open' | 'allow-list' | 'unreachable'
  google: boolean
}

/**
 * Why Better Auth refused, read from its own answer (`code`, and for a change of address
 * to the same one, its `message`). The client says no words of its own: the window that
 * called says each refusal in the words of its pattern record (ADR 0237), where
 * `precedents.test.ts` can read them. `failed` is every other refusal, and the network.
 */
export type Refusal = 'invalid-email' | 'same-email' | 'wrong-code' | 'expired-code' | 'too-many-tries' | 'failed'

export type ActionOutcome = { ok: true } | { ok: false; refusal: Refusal }
export type SignInOutcome = { ok: true; person: AccountPerson } | { ok: false; refusal: Refusal }
export type GoogleOutcome = { ok: true; url: string } | { ok: false }
/** `ownsSharedProject` is the server's own sentence when it refuses because the person owns
 *  a shared project others are in (`apps/share/src/auth.ts`), shown as the server says it
 *  until ADR 0236's S-12; `null` for any other failure. */
export type DeleteOutcome = { ok: true } | { ok: false; ownsSharedProject: string | null }

/** Better Auth's codes (`@better-auth/core`'s `BASE_ERROR_CODES`, the email OTP plugin's
 *  `EMAIL_OTP_ERROR_CODES`, installed source). */
const REFUSALS: Record<string, Refusal> = {
  INVALID_EMAIL: 'invalid-email',
  INVALID_OTP: 'wrong-code',
  OTP_EXPIRED: 'expired-code',
  TOO_MANY_ATTEMPTS: 'too-many-tries',
}

/** The one refusal the plugin answers with no code: a change to the address already held
 *  (`/email-otp/request-email-change`, installed source). */
const SAME_EMAIL = 'Email is the same'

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

function refusalOf(body: unknown): Refusal {
  const answer = answerOf(body)
  if (answer.code && REFUSALS[answer.code]) return REFUSALS[answer.code]!
  if (answer.message === SAME_EMAIL) return 'same-email'
  return 'failed'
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
 *  offered. An answer that is not one reads as closed: the corner shows nothing rather than
 *  guess. No answer at all is `unreachable` (S-12): the studio may be offline, and opens as the
 *  person last signed in on this device, if any (`useAccountState.ts`). */
export async function fetchSwitch(): Promise<SwitchState> {
  try {
    const response = await fetch(`${SERVER_URL}/api/switch`, { credentials: 'include' })
    if (!response.ok) return { signIn: 'allow-list', google: false }
    const body = await readJson(response)
    return { signIn: stringField(body, 'signIn') === 'open' ? 'open' : 'allow-list', google: booleanField(body, 'google') }
  } catch {
    return { signIn: 'unreachable', google: false }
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
    return { ok: false, refusal: refusalOf(await readJson(response)) }
  } catch {
    return { ok: false, refusal: 'failed' }
  }
}

/** `POST /api/auth/sign-in/email-otp`. */
export async function signInWithCode(email: string, otp: string): Promise<SignInOutcome> {
  try {
    const response = await post('/api/auth/sign-in/email-otp', { email, otp })
    const body = await readJson(response)
    const person = response.ok ? personFrom(body) : null
    if (person) return { ok: true, person }
    return { ok: false, refusal: refusalOf(body) }
  } catch {
    return { ok: false, refusal: 'failed' }
  }
}

/** `POST /api/auth/sign-in/social` — the address to go to, never followed here: the
 *  caller (`SignInWindow.tsx`) sets `window.location.href` to it once this resolves. */
export async function signInWithGoogle(callbackURL: string): Promise<GoogleOutcome> {
  try {
    const response = await post('/api/auth/sign-in/social', { provider: 'google', callbackURL })
    const body = await readJson(response)
    const url = response.ok ? stringField(body, 'url') : undefined
    return url ? { ok: true, url } : { ok: false }
  } catch {
    return { ok: false }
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

/** `POST /api/auth/update-user` — the name only; the address changes by a code (below). */
export async function updateName(name: string): Promise<ActionOutcome> {
  try {
    const response = await post('/api/auth/update-user', { name })
    if (response.ok) return { ok: true }
    return { ok: false, refusal: refusalOf(await readJson(response)) }
  } catch {
    return { ok: false, refusal: 'failed' }
  }
}

/** `POST /api/auth/email-otp/request-email-change` — a code to the NEW address (ADR 0237 C-2;
 *  the email OTP plugin's `changeEmail`, `apps/share/src/auth.ts`), in English as the sign-in
 *  code is. */
export async function requestEmailChange(newEmail: string): Promise<ActionOutcome> {
  try {
    const response = await post('/api/auth/email-otp/request-email-change?lang=en', { newEmail })
    if (response.ok) return { ok: true }
    return { ok: false, refusal: refusalOf(await readJson(response)) }
  } catch {
    return { ok: false, refusal: 'failed' }
  }
}

/** `POST /api/auth/email-otp/change-email` — the code from the new address changes it; the
 *  server sets the session cookie again with the new address. */
export async function changeEmail(newEmail: string, otp: string): Promise<ActionOutcome> {
  try {
    const response = await post('/api/auth/email-otp/change-email', { newEmail, otp })
    if (response.ok) return { ok: true }
    return { ok: false, refusal: refusalOf(await readJson(response)) }
  } catch {
    return { ok: false, refusal: 'failed' }
  }
}

/** The code the server's refusal carries when the person owns a shared project others are in. */
const OWNS_SHARED_PROJECT = 'OWNS_SHARED_PROJECT'

/** `POST /api/auth/delete-user` — no body the studio needs to send; the person is the one
 *  the session cookie names. The phrase typed to confirm never leaves the browser — it
 *  only unlocks this button (`AccountWindow.tsx`). */
export async function deleteAccount(): Promise<DeleteOutcome> {
  try {
    const response = await post('/api/auth/delete-user', {})
    const body = await readJson(response)
    if (response.ok) return { ok: true }
    const answer = answerOf(body)
    return { ok: false, ownsSharedProject: answer.code === OWNS_SHARED_PROJECT ? (answer.message ?? null) : null }
  } catch {
    return { ok: false, ownsSharedProject: null }
  }
}

/** `GET /api/account/export` — "Start export". Throws on failure; the caller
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
  try {
    const response = await fetch(`${SERVER_URL}/api/account/notifications`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comments, lang: 'en' }),
    })
    return response.ok ? { ok: true } : { ok: false, refusal: 'failed' }
  } catch {
    return { ok: false, refusal: 'failed' }
  }
}
