/**
 * Limits on use, never on who may sign up (G-2; ADR 0240 point 4, as ADR 0248 and ADR 0249
 * amend it): the one module every such number lives in. The server asks them
 * (`apps/share/src/limits.ts`, which keeps the server's own helpers beside them), and the
 * studio builds every sentence that states one from them (`sharingClient.ts`'s
 * `limitMessage`, `StudioProvider.tsx`'s `refusalText`), in the words of
 * `docs/studio/reference/patterns/a-limit-on-use.md`, whose lines say "[number]" where a
 * number goes. Plain values, no platform, so both ends import them.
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

const DAY = 24 * 3_600_000

/** The storage limit as the studio says it, in GB; `storageBytes` counts it. */
const STORAGE_GB = 15

export const LIMITS_ON_USE = {
  /** Invitations in any 24 hours, in an account's first month (GitHub). */
  invitationsFirstMonth: 50,
  /** Invitations in any 24 hours, after it (GitHub). */
  invitations: 500,
  /** An account's first month: 30 days. */
  firstMonthMs: 30 * DAY,
  /** People with access to one project, the owner among them (Better Auth's `membershipLimit`). */
  peoplePerProject: 100,
  /** Invitations waiting on one project (Better Auth's `invitationLimit`). */
  waitingPerProject: 100,
  /** Projects a person first shares with someone else in one hour (the studio's own 20). */
  sharesAnHour: 20,
  /** What the projects a person owns may hold on the server, in GB as the studio says it (Google's 15). */
  storageGigabytes: STORAGE_GB,
  /** The same limit in bytes, as the server counts it: a GB is 1024³ bytes. */
  storageBytes: STORAGE_GB * 1024 ** 3,
  /** Every version of a document is kept this long (Drive's 30 days). */
  historyKeepsEveryMs: 30 * DAY,
  /** Older unnamed versions kept per document once merged (Drive's 100). */
  historyOlderKept: 100,
  /** The saved versions a document brings when its project moves to the account (ACCT-1;
   *  ADR 0248 point 4): as many as this browser keeps of one (`versionsStore.ts`'s 50), named
   *  ones first (`versionsBrought`, `seed.ts`). */
  versionsBroughtPerDocument: 50,
  /** The hourly buckets the daily purge keeps: two days, generously, as the reader's link does. */
  countsKeptHours: 48,
} as const
