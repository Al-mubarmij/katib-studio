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
