/**
 * Limits on use, never on who may sign up (G-2; ADR 0240 point 4, as ADR 0248 amends it), with
 * the numbers' sources. Plain, no Cloudflare type: `sharingRoutes.ts`, `projectRoutes.ts` and the
 * project's object (`projectRoom.ts`) ask these, over the counts `projectsStore.ts` keeps
 * (`0009_limits.sql`). The words the studio says for each answer are the pattern record's,
 * `docs/studio/reference/patterns/a-limit-on-use.md`.
 *
 *  - Invitations: 50 in any 24 hours while an account is under a month old, 500 after. GitHub:
 *    "To prevent abuse, you can only create 50 organization invitations within a 24-hour period.
 *    If your organization is more than one month old or on a paid plan, the limit is 500
 *    invitations per 24 hour period." Each address a Send reaches counts one, and so does each
 *    access request and each ownership offer: each sends an email from the studio's address.
 *  - A project: up to 100 people, the owner among them, and up to 100 invitations waiting,
 *    Better Auth's own `membershipLimit` and `invitationLimit`.
 *  - Sharing: a person may first share 20 of their projects with someone else in an hour, the
 *    studio's own cap for the reader's link (`pagesCore.ts`). A project counts once, when someone
 *    other than its owner is first added to it; a project moved to the account, with only its
 *    owner in it, never counts (ADR 0248 point 9).
 *  - Storage: 15 GB across the projects a person owns, Google's "up to 15 GB of cloud storage at
 *    no charge". Typing in an existing document is never refused for it: the limit stops new
 *    projects, new documents and new files.
 *  - Version history: every version for 30 days; after that, unnamed versions are merged until
 *    100 older ones are left per document; a named version is never merged (Docs' merge and its
 *    exemption for named versions, Drive's 30 days and 100 versions).
 */

export const HOUR_MS = 3_600_000
export const DAY_MS = 24 * HOUR_MS

export const LIMITS = {
  /** Invitations in any 24 hours, in an account's first month (GitHub). */
  invitationsFirstMonth: 50,
  /** Invitations in any 24 hours, after it (GitHub). */
  invitations: 500,
  /** An account's first month: 30 days. */
  firstMonthMs: 30 * DAY_MS,
  /** People with access to one project, the owner among them (Better Auth's `membershipLimit`). */
  peoplePerProject: 100,
  /** Invitations waiting on one project (Better Auth's `invitationLimit`). */
  waitingPerProject: 100,
  /** Projects a person first shares with someone else in one hour (the studio's own 20). */
  sharesAnHour: 20,
  /** What the projects a person owns may hold on the server: 15 GB (Google), in bytes. */
  storageBytes: 15 * 1024 ** 3,
  /** Every version of a document is kept this long (Drive's 30 days). */
  historyKeepsEveryMs: 30 * DAY_MS,
  /** Older unnamed versions kept per document once merged (Drive's 100). */
  historyOlderKept: 100,
  /** The hourly buckets the daily purge keeps: two days, generously, as the reader's link does. */
  countsKeptHours: 48,
} as const

/** The hour a time falls in, as the counts are kept. */
export function hourOf(ms: number): number {
  return Math.floor(ms / HOUR_MS)
}

/** The invitations a person may send in any 24 hours: fewer in the account's first month. An
 *  account whose age cannot be read is treated as new. */
export function invitationsAllowed(accountCreatedAt: number | null, now: number): number {
  if (accountCreatedAt === null || now - accountCreatedAt < LIMITS.firstMonthMs) return LIMITS.invitationsFirstMonth
  return LIMITS.invitations
}

/** A time Better Auth wrote in its `date` columns (an ISO string, or milliseconds), or `null`. */
export function readAccountTime(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value !== 'string' || value.trim() === '') return null
  if (/^\d+$/.test(value.trim())) return Number(value.trim())
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? null : parsed
}

/** The answer a route gives when a limit is reached (the studio reads `error`). */
export type LimitRefusal = 'sharing-quota' | 'project-full' | 'storage-full'

/** Bytes a string takes as UTF-8, as the server stores and sends it. */
export function utf8Bytes(text: string): number {
  return new TextEncoder().encode(text).length
}
