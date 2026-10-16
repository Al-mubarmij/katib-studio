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
 * itself (a code sent to it, Google's own verified address, or an invitation's Open).
 *
 * The invitation's Open (S-18; `docs/studio/reference/patterns/journeys/invited-by-email.md`)
 * is Better Auth's magic link, read in the installed plugin's own code
 * (`better-auth/dist/plugins/magic-link/index.mjs`, 1.7.5): `GET /magic-link/verify` consumes
 * the token atomically, so a link signs in once and only the address it was minted for; it
 * makes the account when the address has none (no name, as Google's visitor is never asked one;
 * `validateUserInfo` still keeps an address off the allow-list out), then redirects to
 * `newUserCallbackURL` for a new account and `callbackURL` otherwise, and to `errorCallbackURL`
 * with `?error=INVALID_TOKEN` for a link used already or out of date. Sign-in itself stays the
 * code: the plugin's own route that emails a link to any address asked (`/sign-in/magic-link`)
 * is closed over HTTP (`disabledPaths`, which only the router reads), and a link is minted only
 * by `invitationLinks` below, for an invitation, through the server's own call. The plugin
 * hands each link to `sendMagicLink`, which sends nothing: it passes the link back to the mint
 * that asked for it, by that mint's own random id. Only the token's SHA-256 digest is stored
 * (`storeToken: 'hashed'`), and no token is ever logged.
 *
 * Since PH-0 (ADR 0247 point 10) the verify route above is never reached over HTTP: the Open,
 * read with a GET by a phone behind the wall or by a mail scanner, is answered by
 * `accountRoutes.ts` with the studio's landing, spending nothing, and the studio spends it with a
 * request of its own (`POST /api/invitation/open`), which asks this route inside the Worker with
 * the token alone. So the redirects to `callbackURL` and `newUserCallbackURL` above are no
 * longer followed; the link still carries them, and `errorCallbackURL` is where it lands.
 */

import { betterAuth } from 'better-auth'
import { createAuthMiddleware } from 'better-auth/api'
import { emailOTP } from 'better-auth/plugins/email-otp'
import { magicLink } from 'better-auth/plugins/magic-link'
import type { EmailSender } from './email'
import { logBetterAuth, logFailure } from './failureLog'
import { releaseProjectsBeforeAccountDeletion, type ProjectStore } from './projectsStore'
import { buildSignInCodeEmail, parseEmailLang, SIGN_IN_CODE_MINUTES } from './signInCodeEmail'
import type { SignInSwitch } from './signInSwitch'

/** The studio's parent domain: a session cookie set for it reaches `app.` and `share.` alike. */
export const COOKIE_PARENT_DOMAIN = 'katibstudio.com'

export const AUTH_BASE_PATH = '/api/auth'

/** Never equal to a stored code: an address off the allow-list types this instead of its own. */
const NEVER_A_CODE = ''

/** How long an invitation's Open signs its invitee in (S-18): Slack's number, "Invitations and
 *  invite links will expire after 30 days." After it, the Open lands on the code step instead. */
export const INVITATION_LINK_DAYS = 30

/** The magic-link plugin's route that emails a link to any address asked: closed (see the head). */
export const MAGIC_LINK_REQUEST_PATH = '/sign-in/magic-link'

/** The key, in the plugin's `metadata`, that names the mint a link belongs to. */
const MINT_ID = 'mintId'

/**
 * Each invitation's Open between the plugin making it and `invitationLinks` taking it back, by
 * the mint's own random id; an entry lives only for the one awaited call. A link the plugin
 * makes for any other caller finds no entry here and goes nowhere.
 */
const mintedLinks = new Map<string, string>()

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
          await deps.emailSender.send(buildSignInCodeEmail({ to: email, code: otp, lang, fromAddress: deps.emailFrom })).catch((error: unknown) => {
            logFailure('sign-in-code-email', error)
            throw error
          })
        },
      }),
      // The invitation's Open (S-18; see the head): minted only by `invitationLinks`, never sent
      // from here.
      magicLink({
        expiresIn: INVITATION_LINK_DAYS * 24 * 60 * 60,
        storeToken: 'hashed',
        sendMagicLink({ url, metadata }) {
          const id: unknown = metadata?.[MINT_ID]
          if (typeof id === 'string' && mintedLinks.has(id)) mintedLinks.set(id, url)
        },
      }),
    ],
    disabledPaths: [MAGIC_LINK_REQUEST_PATH],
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
        // Every project the person owns goes with the account (S-12), once the studio's
        // confirmation has named the ones others are in.
        async beforeDelete(user) {
          await releaseProjectsBeforeAccountDeletion(deps.projects, user.id, deps.purgeProject)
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
    // G-3 (ADR 0240 §2): Better Auth's own lines reach Workers Logs without an error's message.
    logger: { log: logBetterAuth },
  })
}

export type Auth = ReturnType<typeof buildAuth>

/** The signed-in person behind a request, as the project server needs them (S-3; the email
 *  since S-5, for the sharing routes' emails and their "is this you" checks). */
export interface SignedInPerson {
  id: string
  name: string
  email: string
  /** The profile picture the account holds (Better Auth's `image`, which Google sign-in fills
   *  from the profile's `picture`), or none (S-16). */
  image?: string | null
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
      return session ? { id: session.user.id, name: session.user.name, email: session.user.email, image: session.user.image ?? null } : null
    },
  }
}

/** What an invitation's Open is minted for (S-18). */
export interface InvitationLinkInput {
  /** The one address the link signs in. */
  email: string
  /** Where it lands, for a new account and an existing one alike: the project's link. */
  callbackURL: string
  /** Where it lands when it can no longer sign anyone in: the project's link naming the address. */
  errorCallbackURL: string
}

export interface InvitationLinks {
  /** The Open for one address, or `null` when none can be made (the switch keeps the address
   *  out, or the database refused); the email then carries the project's link as before. */
  mint(input: InvitationLinkInput): Promise<string | null>
}

/**
 * Mints invitations' Opens through Better Auth's own server-side call, `auth.api.signInMagicLink`,
 * which stores the token's digest with its 30 days and hands the link to `sendMagicLink` (see the
 * head). An address the switch does not allow gets none, as it gets no code.
 */
export function invitationLinks(auth: Auth, signInSwitch: SignInSwitch): InvitationLinks {
  return {
    async mint({ email, callbackURL, errorCallbackURL }) {
      if (!signInSwitch.allows(email)) return null
      const id = crypto.randomUUID()
      mintedLinks.set(id, '')
      try {
        await auth.api.signInMagicLink({
          body: { email, callbackURL, newUserCallbackURL: callbackURL, errorCallbackURL, metadata: { [MINT_ID]: id } },
          headers: new Headers(),
        })
        return mintedLinks.get(id) || null
      } catch {
        return null
      } finally {
        mintedLinks.delete(id)
      }
    },
  }
}
