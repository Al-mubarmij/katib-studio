/**
 * storagePersistence — the studio's wrapper over `navigator.storage`'s persistence API
 * (ADR 0112, `docs/studio/research/local-first-data-safety.md` §1). Two feature-detected
 * primitives — a silent `persisted()` read (never prompts) and a `persist()` request
 * (may prompt, in Firefox) — plus the ONE gated orchestration `StudioProvider` calls
 * from its `save()` success path, so the possibly-prompting request only ever happens
 * once per app lifetime (Dexie's own "don't nag" guidance, cited in the corpus entry).
 *
 * `navigator.storage` is not universally present (an opaque origin, storage disabled, a
 * browser too old) — feature-detected the same way `shared/persistence/index.ts` feature-
 * detects `indexedDB`, so "unsupported" is representable and never confused with
 * "checked and denied".
 *
 * ADR 0114 adds two more feature-detected reads over the SAME `navigator.storage`
 * object — `readStorageEstimate()` (the `estimate()` call the Preferences ▸ Backups
 * pane shows plain used/available figures from) — and the two plain-English sentence
 * builders (`storagePersistedSentence`, `formatStorageEstimate`) that the status bar's
 * `BasisCard` and the Preferences fact row both read, so the ONE honest sentence per
 * fact cannot drift between the two surfaces that show it (`local-first-data-safety.md`
 * §4). Kept in this file rather than a new one: same feature-detection shape, same
 * `navigator.storage` object, one concern ("what does this browser tell us about our
 * storage") rather than two.
 */

/** `false` is a real, honest answer ("best-effort", subject to storage-pressure eviction) —
 *  never conflated with a browser that has no `navigator.storage` API at all. */
export type StoragePersisted = boolean | 'unsupported'

/** `null` on top of `StoragePersisted` means "not yet checked" — the boot-time value
 *  before the silent read resolves. */
export type StoragePersistedStatus = StoragePersisted | null

/** The localStorage flag gating the one possibly-prompting call to once per app
 *  lifetime — same key-prefix idiom as `crashBackup.ts`'s `katib.backup.<id>`. */
const PERSIST_REQUESTED_KEY = 'katib.storage.persistRequested'

function storageManager(): StorageManager | undefined {
  if (typeof navigator === 'undefined') return undefined
  return navigator.storage
}

/** A silent read of the current grant — never prompts, safe to call at boot. */
export async function checkPersisted(): Promise<StoragePersisted> {
  const storage = storageManager()
  if (!storage || typeof storage.persisted !== 'function') return 'unsupported'
  try {
    return await storage.persisted()
  } catch {
    return 'unsupported'
  }
}

/** The possibly-prompting request itself (Firefox shows a real permission dialog). */
export async function requestPersist(): Promise<StoragePersisted> {
  const storage = storageManager()
  if (!storage || typeof storage.persist !== 'function') return 'unsupported'
  try {
    return await storage.persist()
  } catch {
    return 'unsupported'
  }
}

/**
 * Asked at each start, and each time the page is seen again (ACCT-5; ADR 0248's amendment of
 * ADR 0112 and ADR 0114; the phone design's Part 9): the request where the browser decides it
 * without a prompt, Dexie's `tryPersistWithoutPromtingUser` (dexie.org/docs/StorageManager).
 * Already kept, or no such API: that answer. The permission reads `granted`: the request is
 * made, and is silent. It reads `prompt` (Firefox would ask the writer; Chromium has not
 * decided yet) or `denied`: nothing is asked, and the first Save's own request stands
 * (`requestPersistOnce`). The permission cannot be read by this name (Safari, checked in
 * WebKit 2026-10-09: the query throws): Safari never prompts for it, so the request is made.
 */
export async function persistWithoutPrompting(): Promise<StoragePersisted> {
  const current = await checkPersisted()
  if (current !== false) return current
  let state: PermissionState | null = null
  try {
    state = (await navigator.permissions.query({ name: 'persistent-storage' })).state
  } catch {
    // Not a name this browser's permissions know.
  }
  if (state !== null && state !== 'granted') return false
  // A browser that reads the state but cannot be asked still says what it read.
  const answer = await requestPersist()
  return answer === 'unsupported' ? false : answer
}

function hasRequestedPersist(): boolean {
  try {
    return localStorage.getItem(PERSIST_REQUESTED_KEY) === 'true'
  } catch {
    return false
  }
}

function markPersistRequested(): void {
  try {
    localStorage.setItem(PERSIST_REQUESTED_KEY, 'true')
  } catch {
    // Best-effort, like crashBackup.ts's writes: if this can't be recorded, the worst
    // case is one extra persist() prompt in a later app lifetime — never a lost save.
  }
}

/**
 * The ONE gesture-tied call `StudioProvider` makes, from `save()`'s success branch.
 *
 * Re-checks `persisted()` fresh first — this answers the race where the boot-time
 * check's own promise has not resolved yet by the time the first Save succeeds (the
 * spec's own recommended fix, cheaper than plumbing the boot promise through). If
 * storage is already persisted, or the browser supports none of this, there is nothing
 * to request. Otherwise it asks AT MOST once per app lifetime: a denial is recorded
 * honestly and never re-asked, so a writer who dismissed Firefox's prompt once never
 * sees it again.
 */
export async function requestPersistOnce(): Promise<StoragePersisted> {
  const current = await checkPersisted()
  if (current !== false) return current
  if (hasRequestedPersist()) return false
  markPersistRequested()
  return requestPersist()
}

/* ---- the honest storage-status surface (ADR 0114) ---------------------------- */

/** A real reading of `navigator.storage.estimate()` — bytes used, bytes available. */
export interface StorageEstimateInfo {
  usedBytes: number
  quotaBytes: number
}

/** 'unsupported' when the browser has no `estimate()`, or it did not answer both
 *  numbers — never a guessed or zeroed figure standing in for a missing one. */
export type StorageEstimateResult = StorageEstimateInfo | 'unsupported'

/** A silent read of the current usage/quota. Never prompts — `estimate()` never does. */
export async function readStorageEstimate(): Promise<StorageEstimateResult> {
  const storage = storageManager()
  if (!storage || typeof storage.estimate !== 'function') return 'unsupported'
  try {
    const { usage, quota } = await storage.estimate()
    if (usage === undefined || quota === undefined) return 'unsupported'
    return { usedBytes: usage, quotaBytes: quota }
  } catch {
    return 'unsupported'
  }
}

/**
 * The ONE honest sentence for what `StoragePersistedStatus` means, read by both the
 * status bar's `BasisCard` and the Preferences ▸ Backups fact row (ADR 0114) — plain
 * English, no colour, no verdict (ADR 0004), and never overselling `persist()`: a
 * `true` protects against storage-pressure eviction only, which is the honest claim,
 * not "your data is safe" (the corpus entry's own explicit warning, §1).
 */
export function storagePersistedSentence(status: StoragePersistedStatus): string {
  if (status === true) {
    return 'Your work is protected from being cleared automatically to free up space in this browser.'
  }
  if (status === false) {
    // It used to stop at "See Help", which left the owner's own question unanswered
    // (2026-09-03: "why is there and when will it disappear"). The writer is told what
    // moves it, because that IS knowable: browsers decide this themselves, and one of
    // Chrome's named criteria is whether the site has been installed as an app
    // (`research/local-first-data-safety.md` §1, web.dev's own list) — which this studio
    // ships (ADR 0113). Worded as what browsers COUNT, never as a promise that
    // installing grants it: the decision stays theirs, and overselling `persist()` is
    // the one thing the corpus entry warns about by name.
    // Said as a fact, never as a risk: no "may clear", no "lose" (the owner, 2026-09-27,
    // ADR 0162 point 6). What moves it stays, because that is the owner's own question.
    return 'Not yet. Browsers decide this themselves, and installing the studio as an app is one of the things they count.'
  }
  if (status === 'unsupported') {
    return 'This browser does not report whether your storage is protected.'
  }
  return 'Not checked yet.'
}

/** Rounds to whole megabytes; a real, non-zero amount under 1 MB reads as "<1 MB"
 *  rather than a misleading "0 MB". The phone's Backups row reads it too. */
export function approxMB(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  if (mb > 0 && mb < 1) return '<1 MB'
  return `${Math.round(mb)} MB`
}

/** Whole gigabytes down to 1 GB; below that, megabytes — a browser's own storage
 *  settings pages round the same way rather than printing "0 GB". */
export function approxGB(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024)
  if (gb < 1) return approxMB(bytes)
  return `${Math.round(gb)} GB`
}

/**
 * The plain-labeled sentence the Preferences ▸ Backups pane shows for `estimate()` —
 * "about" on the available figure because a quota is the browser's own estimate, never
 * a hard promise (ADR 0004: no fake precision). Never a percentage bar or colour.
 */
export function formatStorageEstimate(result: StorageEstimateResult): string {
  if (result === 'unsupported') {
    return 'This browser does not report how much storage is used or available.'
  }
  return `${approxMB(result.usedBytes)} used, of about ${approxGB(result.quotaBytes)} available.`
}
