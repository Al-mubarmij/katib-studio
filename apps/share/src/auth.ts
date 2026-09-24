/**
 * Accounts on the server (S-2, ADR 0236 §4 and §5): Better Auth 1.7.5, mounted at
 * `/api/auth/*`, over the Worker's existing D1 binding. Checked against the installed
 * package's own source and better-auth.com/docs/concepts/database (2026-09-23):
 * `database: env.DB` is Better Auth's built-in D1 support (it recognises the binding by
 * shape and uses its own D1 dialect; no wrapper, no interactive transactions). The
 * tables are `migrations/0002_accounts.sql`, never created at runtime.
 *
 * Built per request from plain values (`buildAuth(deps)`), the way `index.ts` builds
 * `PagesCore`, so a test hands in a D1-shaped SQLite database and a recording email
 * sender and exercises the same configuration the Worker runs.
 *
 * Five settings are explicit because Better Auth decides them from `NODE_ENV`, which a
 * Worker does not set: the secret (passed in, never Better Auth's development default),
 * rate limiting on and kept in D1 (the docs call memory unfit for serverless), `Secure`
 * cookies, the origin check on, and the client address read from `CF-Connecting-IP`
 * (Better Auth reads only `X-Forwarded-For` by default, which would put every caller in
 * one rate-limit bucket).
 *
 * Sign-in is by a six-digit code sent by email (the email OTP plugin), and by Google when
 * its two secrets are set; without them Google is simply not offered. Google's default
 * scopes are `openid`, `email` and `profile`: name and email, nothing more.
 *
 * The switch (`signInSwitch.ts`): while it is `allow-list`, an address off the list goes
 * through Better Auth's own code flow unchanged (a code is stored, tries are counted, it
 * expires), except that no email is sent and the code it types is replaced with one that
 * can never match. So every answer it gets is the answer a wrong code gets, including the
 * lockout after three tries, and the list cannot be probed. `validateUserInfo` refuses an
 * address off the list for every sign-in method, which is what keeps Google closed. A change
 * of address (ADR 0237 C-2) to an address off the list is refused the same way.
 *
 * Every new session (S-5) turns the person's pending invitations into memberships
 * (`claimPending`, `projectsStore.ts`): a project shared with an address that had no account
 * reaches that person the first time they sign in with it, the address proven by the sign-in
 * itself (a code sent to it, or Google's own verified address).
 */

import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { emailOTP } from 'better-auth/plugins/email-otp'
import type { EmailSender } from './email'
import { ownsSharedProjectsMessage, releaseProjectsBeforeAccountDeletion, type ProjectStore } from './projectsStore'
import { buildSignInCodeEmail, parseEmailLang, SIGN_IN_CODE_MINUTES } from './signInCodeEmail'
import type { SignInSwitch } from './signInSwitch'

/** The studio's parent domain: a session cookie set for it reaches `app.` and `share.` alike. */
export const COOKIE_PARENT_DOMAIN = 'katibstudio.com'

export const AUTH_BASE_PATH = '/api/auth'

/** Never equal to a stored code: an address off the allow-list types this instead of its own. */
const NEVER_A_CODE = ''

export interface GoogleCredentials {
  clientId: string
  clientSecret: string
}

export interface AuthDeps {
  /** The D1 binding (`env.DB`), or in a test a D1-shaped SQLite database. */
  database: D1Database
  /** `BETTER_AUTH_SECRET`. The caller refuses to build without one. */
  secret: string
  /** `BETTER_AUTH_URL`, the server's own address: `https://share.katibstudio.com`. */
  baseURL: string
  /** The studio's origins (`ALLOWED_ORIGINS`), trusted for sign-in and its redirects. */
  trustedOrigins: string[]
  signInSwitch: SignInSwitch
  emailSender: EmailSender
  /** The address the sign-in code comes from, on a domain onboarded to Email Service. */
  emailFrom: string
  /** Both Google secrets, or nothing: Google is offered only when both are set. */
  google: GoogleCredentials | null
  projects: ProjectStore
  /** S-8: removes a project's data from the server (its object and its history), for the
   *  projects a person owns alone when their account goes. Absent in tests that do not ask. */
  purgeProject?: (projectId: string) => Promise<boolean>
  /** `ctx.waitUntil` in the Worker: the code email is sent after the answer, as Better Auth advises. */
  runInBackground?: (promise: Promise<unknown>) => void
}

/**
 * `katibstudio.com` when the server runs under it, so the session cookie is shared with
 * the studio on `app.katibstudio.com`; nothing (a host-only cookie) for local development
 * on `localhost`, where a cookie for another domain would be refused.
 */
export function cookieDomainFor(baseURL: string): string | undefined {
  const host = new URL(baseURL).hostname
  return host === COOKIE_PARENT_DOMAIN || host.endsWith(`.${COOKIE_PARENT_DOMAIN}`) ? COOKIE_PARENT_DOMAIN : undefined
}

export function buildAuth(deps: AuthDeps) {
  const cookieDomain = cookieDomainFor(deps.baseURL)
  return betterAuth({
    appName: 'Katib Studio',
    baseURL: deps.baseURL,
    basePath: AUTH_BASE_PATH,
    secret: deps.secret,
    database: deps.database,
    trustedOrigins: deps.trustedOrigins,
    socialProviders: deps.google
      ? { google: { clientId: deps.google.clientId, clientSecret: deps.google.clientSecret } }
      : {},
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: SIGN_IN_CODE_MINUTES * 60,
        // Only the code's SHA-256 digest is stored, as `0001_pages.sql` stores its tokens.
        storeOTP: 'hashed',
        // A change of address (ADR 0237 C-2, `account-settings.md` rows 15 to 22): the plugin's
        // own two routes, `/email-otp/request-email-change` (a code to the NEW address) and
        // `/email-otp/change-email` (that code changes it). The current address is not asked
        // for a code first: the session is the proof, as One Login's own check before the change
        // is its password, which the studio does not have.
        changeEmail: { enabled: true },
        async sendVerificationOTP({ email, otp, type }, ctx) {
          // Two emails: the sign-in code, and the code for a change of address, which goes to
          // the new address in the same words (no pattern record gives an email of its own for
          // it yet). The plugin's other purposes (verifying an address, resetting a password)
          // send nothing.
          if (type !== 'sign-in' && type !== 'change-email') return
          if (!deps.signInSwitch.allows(email)) return
          const lang = parseEmailLang(ctx?.request ? new URL(ctx.request.url).searchParams.get('lang') : null)
          await deps.emailSender.send(buildSignInCodeEmail({ to: email, code: otp, lang, fromAddress: deps.emailFrom }))
        },
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        // A sign-in, or a change to an address, off the list: the code typed can never match.
        const field = ctx.path === '/sign-in/email-otp' ? 'email' : ctx.path === '/email-otp/change-email' ? 'newEmail' : null
        if (field === null) return
        const body = (ctx.body ?? {}) as Record<string, unknown>
        const email = typeof body[field] === 'string' ? body[field] : ''
        if (deps.signInSwitch.allows(email)) return
        return { context: { body: { ...body, otp: NEVER_A_CODE } } }
      }),
    },
    user: {
      validateUserInfo: ({ user }) =>
        deps.signInSwitch.allows(typeof user.email === 'string' ? user.email : '') ? undefined : { error: 'sign_in_not_open' },
      deleteUser: {
        enabled: true,
        async beforeDelete(user) {
          const outcome = await releaseProjectsBeforeAccountDeletion(deps.projects, user.id, deps.purgeProject)
          if (!outcome.ok) {
            throw APIError.fromStatus('BAD_REQUEST', {
              code: 'OWNS_SHARED_PROJECT',
              message: ownsSharedProjectsMessage(outcome.projects),
            })
          }
        },
      },
    },
    databaseHooks: {
      session: {
        create: {
          async after(session) {
            try {
              await deps.projects.claimPending(session.userId, Date.now())
            } catch {
              // The sign-in stands; the invitations are claimed at the next one.
            }
          },
        },
      },
    },
    rateLimit: { enabled: true, storage: 'database' },
    advanced: {
      useSecureCookies: true,
      disableOriginCheck: false,
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
      ...(cookieDomain ? { crossSubDomainCookies: { enabled: true, domain: cookieDomain } } : {}),
      ...(deps.runInBackground ? { backgroundTasks: { handler: deps.runInBackground } } : {}),
    },
    telemetry: { enabled: false },
  })
}

export type Auth = ReturnType<typeof buildAuth>

/** The signed-in person behind a request, as the project server needs them (S-3; the email
 *  since S-5, for the sharing routes' emails and their "is this you" checks). */
export interface SignedInPerson {
  id: string
  name: string
  email: string
}

export interface SessionReader {
  /** The person whose Better Auth session cookie this request carries; `null` when none. */
  personFor(request: Request): Promise<SignedInPerson | null>
}

/**
 * Reads the session cookie through Better Auth's own server-side call, `auth.api.getSession`
 * (better-auth.com/docs/concepts/session-management), so the project server trusts exactly
 * what `/api/auth/get-session` would answer: an expired or signed-out session is nobody.
 */
export function sessionReader(auth: Auth): SessionReader {
  return {
    async personFor(request) {
      const session = await auth.api.getSession({ headers: request.headers })
      return session ? { id: session.user.id, name: session.user.name, email: session.user.email } : null
    },
  }
}
