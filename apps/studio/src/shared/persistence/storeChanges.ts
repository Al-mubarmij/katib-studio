/**
 * EVERY STORE TELLS ITS CHANGES (ACCT-3's live query, made the rule for every store the studio
 * shows; `reference/sync-mechanisms-grounding-2026-09-28.md` Part 1 A). A store that holds the
 * writer's work, or this device's copy of a project on the account, tells whoever watches once a
 * write to it is done: in this tab, and in this browser's other tabs over one channel
 * (`BroadcastChannel`, as the sign-out is told, `useAccountState.ts`), open only while someone
 * here watches. What the studio shows of a store reads it again when it is told, as Replicache's
 * subscriptions, Firestore's `onSnapshot` and PowerSync's watch queries re-run against their
 * local store: whatever wrote it, this tab's own act, a background write, or another tab.
 *
 * A change names its store and, where there is one, the item; never why it was written, and no
 * view by name. A listener hears whether the write was made in another tab (`elsewhere`): this
 * tab's own writes already show where they were made, so a view that shows as it writes (the
 * page, the provider's lists) reads again only what another tab wrote.
 *
 * The storage door makes one feed and every store in it tells through it (`studioStorage.ts`);
 * nothing else tells a view of a change to a store.
 */

/** The stores of the writer's own work, and the record of each project's last automatic backup
 *  (`backupFolder`, `backupFolderStore.ts`), and which documents have a recording of a read
 *  (`recordings`, `recordingsStore.ts`). */
export type LocalStore = 'documents' | 'projects' | 'takes' | 'cuts' | 'versions' | 'trash' | 'projectTrash' | 'savedLines' | 'preferences' | 'backupFolder' | 'recordings'

/** Which store changed, and the item when the write names one. */
export type StoreChange =
  /** `id`: the document or project written, or the document whose takes were. */
  | { readonly store: LocalStore; readonly id?: string }
  /** This device's copy of a project on the account (`sharedCopiesStore.ts`); `sharedId: null`
   *  for every copy of the person's at once. */
  | { readonly store: 'sharedCopies'; readonly userId: string; readonly sharedId: string | null }

export type StoreChangeListener = (change: StoreChange, elsewhere: boolean) => void

export interface StoreChanges {
  /** A write is done: everyone watching hears of it, here after this task, in other tabs when
   *  the channel carries it. */
  tell: (change: StoreChange) => void
  /** Hears each change; the answer stops it. */
  watch: (listener: StoreChangeListener) => () => void
}

/** The channel this browser's tabs tell each other of a change to a store on. */
export const STORE_CHANGES_CHANNEL = 'katib-store-changes'

/**
 * One feed of changes: this tab's watchers, and with `acrossTabs` the other tabs' too. A tab
 * passes over what it sent itself. A watcher in this tab hears after the task that wrote, never
 * inside it, as the channel's own messages arrive, so a write made while a view is drawn never
 * draws it again in the middle.
 */
export function storeChanges(acrossTabs: boolean): StoreChanges {
  const listeners = new Set<StoreChangeListener>()
  const tab = `${Date.now()}:${Math.random()}`
  let channel: BroadcastChannel | null = null
  const hear = (change: StoreChange, elsewhere: boolean) => {
    for (const listener of [...listeners]) listener(change, elsewhere)
  }
  return {
    tell(change) {
      queueMicrotask(() => hear(change, false))
      if (!acrossTabs) return
      // The other tabs hear in a later task than the one that wrote. Firefox hands a write to
      // `localStorage` on to its other tabs as that task ends, so a tab told inside it can
      // still read the value before.
      setTimeout(() => {
        try {
          const out = new BroadcastChannel(STORE_CHANGES_CHANNEL)
          out.postMessage({ ...change, tab })
          out.close()
        } catch {
          // A browser with no channel: the other tabs read the store again when they next show it.
        }
      })
    },
    watch(listener) {
      listeners.add(listener)
      if (acrossTabs && channel === null) {
        try {
          channel = new BroadcastChannel(STORE_CHANGES_CHANNEL)
          // Only a change a tab of the studio sent, and never this tab's own. A store's name
          // this tab does not know, from a tab of a later version, is heard and passed over.
          channel.onmessage = ({ data }: MessageEvent<{ store?: unknown; tab?: unknown } | null>) => {
            if (typeof data?.store !== 'string' || typeof data.tab !== 'string' || data.tab === tab) return
            const { tab: _sender, ...change } = data
            hear(change as StoreChange, true)
          }
        } catch {
          channel = null
        }
      }
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0 && channel !== null) {
          channel.close()
          channel = null
        }
      }
    },
  }
}

/**
 * A read run one at a time: asked for while it runs, it runs once more when it is done, so a
 * burst of changes is read at most twice and an older read never lands after a newer one.
 */
export function oneAtATime(read: () => Promise<void>): () => void {
  let running = false
  let again = false
  const run = async () => {
    running = true
    try {
      do {
        again = false
        await read().catch(() => {})
      } while (again)
    } finally {
      running = false
    }
  }
  return () => {
    if (running) again = true
    else void run()
  }
}
