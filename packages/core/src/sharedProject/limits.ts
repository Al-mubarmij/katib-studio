/**
 * Limits on use, never on who may sign up (G-2; ADR 0240 point 4, as ADR 0248 and ADR 0249
 * amend it): the one module every such number lives in. The server asks them
 * (`apps/share/src/limits.ts`, which keeps the server's own helpers beside them), and the
 * studio builds every sentence that states one from them (`sharingClient.ts`'s
 * `limitMessage`, `refusals.ts`'s `refusalText`), in the words of
 * `docs/studio/reference/patterns/a-limit-on-use.md`, whose lines say "[number]" where a
 * number goes. Plain values, no platform, so both ends import them.
 *
 * Sized to products of the studio's own size, not a giant's (ADR 0249 point 1; the sources are
 * `docs/studio/research/sizing-to-the-studios-own-budget.md`):
 *  - Storage: 1 GB across the projects a person owns, writing, versions and files counted
 *    together. Obsidian Sync Standard's "1 GB", where "Version history and attachments are also
 *    counted", and Craft Free's "1 GB storage". Only what the writer made counts: the versions
 *    the server keeps of their writing, never the server's own logs. Typing in an existing
 *    document is never refused for it: the limit stops new projects, new documents and new files.
 *    The person is told once when nine tenths of it is held ("Storage low") and once when all
 *    of it is (ACCT-7; ADR 0248 point 9). No product read gives its own figure for "low";
 *    tldraw warns at 75% and 90% of a file's size, and the nearer one leaves 100 MB here, room
 *    to finish a piece of writing, with four of the largest files still to go.
 *  - A material's file: at most 25 MB, Craft Free's "25 MB media upload limit" (tldraw's
 *    `ROOM_SIZE_LIMIT_MB = 25`). The server keeps files once MB-3 lands, and asks it there.
 *  - Version history: every version for 30 days, then only the named ones, which count toward
 *    the storage; Obsidian Sync Standard's "1 month", Craft's 30 days. Each document's latest
 *    version stays too: it is the document as it stands, what the next version is compared with.
 *  - A project: up to 20 people, the owner among them, and up to 20 invitations waiting.
 *    Obsidian: "The maximum number of collaborators on a shared vault is 20 users."
 *  - Invitations: 50 in any 24 hours, for everyone, GitHub's lower figure ("you can only create
 *    50 organization invitations within a 24-hour period"); none of the small products publishes
 *    one. Each address a Send reaches counts one, and so does each access request and each
 *    ownership offer: each sends an email from the studio's address.
 *  - Sharing: a person may first share 20 of their projects with someone else in an hour, the
 *    studio's own cap for the reader's link (`pagesCore.ts`). A project counts once, when someone
 *    other than its owner is first added to it; a project moved to the account, with only its
 *    owner in it, never counts (ADR 0248 point 9).
 */

const DAY = 24 * 3_600_000

/** The storage limit as the studio says it, in GB; `storageBytes` counts it. */
const STORAGE_GB = 1

/** The largest file a material holds, as the studio says it, in MB; `fileBytes` counts it. */
const FILE_MB = 25

export const LIMITS_ON_USE = {
  /** Invitations in any 24 hours (GitHub's 50). */
  invitations: 50,
  /** People with access to one project, the owner among them (Obsidian's 20). */
  peoplePerProject: 20,
  /** Invitations waiting on one project. */
  waitingPerProject: 20,
  /** Projects a person first shares with someone else in one hour (the studio's own 20). */
  sharesAnHour: 20,
  /** What the projects a person owns may hold on the server, in GB as the studio says it
   *  (Obsidian's and Craft's 1). */
  storageGigabytes: STORAGE_GB,
  /** The same limit in bytes, as the server counts it: a GB is 1024³ bytes. */
  storageBytes: STORAGE_GB * 1024 ** 3,
  /** The share of the storage held at which the person is told it is low (tldraw's 90%). */
  storageLowAt: 0.9,
  /** The largest file a material holds, in MB as the studio says it (Craft's 25). */
  fileMegabytes: FILE_MB,
  /** The same limit in bytes: an MB is 1024² bytes. */
  fileBytes: FILE_MB * 1024 ** 2,
  /** Every version of a document is kept this long; after it, only the named ones and the
   *  document's latest (Obsidian's month). */
  historyKeepsEveryMs: 30 * DAY,
  /** The saved versions a document brings when its project moves to the account (ACCT-1;
   *  ADR 0248 point 4): as many as this browser keeps of one (`versionsStore.ts`'s 50), named
   *  ones first (`versionsBrought`, `seed.ts`). */
  versionsBroughtPerDocument: 50,
  /** The hourly buckets the daily purge keeps: two days, generously, as the reader's link does. */
  countsKeptHours: 48,
} as const

/** What a person's projects hold on the server and what they may hold, in bytes: the two
 *  finished numbers the server gives with the person's list (`GET /api/projects`), in Google
 *  Drive's shape (`storageQuota.usage`, `storageQuota.limit`). */
export interface StorageOnTheAccount {
  usage: number
  limit: number
}

/** How full the account is, as the person is told it: nothing to say, low, or full. */
export type StorageLevel = 'room' | 'low' | 'full'

export function storageLevel({ usage, limit }: StorageOnTheAccount): StorageLevel {
  if (limit <= 0) return 'room'
  if (usage >= limit) return 'full'
  return usage >= limit * LIMITS_ON_USE.storageLowAt ? 'low' : 'room'
}

/** How many pages and folders together somebody is invited to: the choice travels with their
 *  connection, which holds 16 KiB. Past it, a folder holds any number. */
export const MOST_CHOSEN = 150

/** And the choice whole, as it is kept (`readChosen`): 150 ids the studio makes are under 6 KB. */
export const MOST_CHOSEN_BYTES = 8192
