/**
 * ONE KEPT CONNECTION TO AN INDEXEDDB DATABASE, and what happens when the browser takes it away
 * (roadmap row L13; `docs/studio/research/a-failed-or-dropped-indexeddb-connection.md`).
 *
 * Both of the studio's databases (`db.ts`, `sharedCopiesStore.ts`) open once and reuse the
 * connection. Until L13 each kept the PROMISE of that open for the tab's whole life, so three
 * things a browser really does left the tab unable to read anything until a reload:
 *
 *  - the open failed once (the promise kept was a rejected one);
 *  - the browser ended the connection itself, as Safari sometimes does (idb-keyval's own
 *    note; WebKit bug 273827), so the promise kept held a connection that throws on every use;
 *  - another tab, running a newer studio, asked to upgrade the database (this tab held its
 *    connection, so the other tab's open waited for good).
 *
 * What it does now, each as the libraries it was read against do it:
 *
 *  - a failed open is forgotten, so the next call opens again (idb-keyval's `createStore`);
 *  - a connection the browser ended is forgotten on its `close` event (idb-keyval; Dexie's
 *    `idbdb.onclose`), so the next call opens again;
 *  - on `versionchange` the connection is closed, so the other tab's upgrade goes on (Dexie's
 *    default subscriber; tldraw's `blocking()`);
 *  - an open kept waiting by another tab's connection fails, with a name the caller can tell
 *    (Firestore's `request.onblocked`), and is not kept: the connection it later gets is closed;
 *  - work that fails because the connection is gone closes it, opens again and runs once more
 *    (Firestore's `runTransaction`, which closes and reopens on a failed transaction).
 *
 * Every piece of work passed to `run` is one transaction that can run twice: IndexedDB aborts a
 * failed transaction whole, so a second run starts from what was there before the first.
 */
import { openDB, type DBSchema, type IDBPDatabase, type OpenDBCallbacks } from 'idb'

/** The name of the error an open gives when another tab's connection keeps it waiting. */
export const BLOCKED_BY_ANOTHER_TAB = 'BlockedByAnotherTab'

export interface KeptConnection<Schema extends DBSchema> {
  /** The connection, opened on the first call and after any loss. */
  open: () => Promise<IDBPDatabase<Schema>>
  /** Runs `work` on the connection; when the connection turns out to be gone, once more on a new one. */
  run: <Result>(work: (db: IDBPDatabase<Schema>) => Promise<Result>) => Promise<Result>
}

/** The database is newer than this tab's studio: another tab upgraded it (a `VersionError`). */
export function isNewerDatabase(error: unknown): boolean {
  return nameOf(error) === 'VersionError'
}

/** Another tab's older studio holds the database, so this one cannot open it. */
export function isBlockedByAnotherTab(error: unknown): boolean {
  return nameOf(error) === BLOCKED_BY_ANOTHER_TAB
}

/** The browser refuses this site its storage (its own setting, or a private window). */
export function isStorageRefused(error: unknown): boolean {
  return nameOf(error) === 'SecurityError'
}

function nameOf(error: unknown): string {
  return typeof error === 'object' && error !== null && 'name' in error && typeof error.name === 'string' ? error.name : ''
}

/**
 * The connection is gone, or the browser's own database process is: `InvalidStateError` is
 * what `transaction()` throws on a closed connection (the IndexedDB specification), and
 * `UnknownError` is what WebKit and Chrome give when the database behind it is lost (WebKit bug
 * 273827, "Connection to Indexed Database server lost"; Dexie retries the same name on open).
 */
function isConnectionLost(error: unknown): boolean {
  const name = nameOf(error)
  return name === 'InvalidStateError' || name === 'UnknownError'
}

export function keepConnection<Schema extends DBSchema>(
  name: string,
  version: number,
  upgrade: NonNullable<OpenDBCallbacks<Schema>['upgrade']>,
): KeptConnection<Schema> {
  let kept: Promise<IDBPDatabase<Schema>> | undefined

  function forget(connection: Promise<IDBPDatabase<Schema>>): void {
    if (kept === connection) kept = undefined
  }

  /** Forgets the connection and closes it, whenever it comes. */
  function drop(connection: Promise<IDBPDatabase<Schema>>): void {
    forget(connection)
    connection.then(
      (db) => db.close(),
      () => {},
    )
  }

  function open(): Promise<IDBPDatabase<Schema>> {
    if (kept) return kept
    let blocked: (error: Error) => void = () => {}
    const waiting = new Promise<never>((_, reject) => {
      blocked = reject
    })
    const opening = openDB<Schema>(name, version, {
      upgrade,
      blocked() {
        const error = new Error(`${name} is held open at an older version by another tab`)
        error.name = BLOCKED_BY_ANOTHER_TAB
        blocked(error)
      },
      blocking() {
        drop(connection)
      },
      terminated() {
        forget(connection)
      },
    })
    const connection: Promise<IDBPDatabase<Schema>> = Promise.race([opening, waiting])
    kept = connection
    connection.catch(() => {
      forget(connection)
      // An open that was kept waiting still succeeds once the other tab closes: that connection
      // is nobody's, and must not hold the database in its turn.
      opening.then(
        (db) => db.close(),
        () => {},
      )
    })
    return connection
  }

  async function run<Result>(work: (db: IDBPDatabase<Schema>) => Promise<Result>): Promise<Result> {
    const connection = open()
    try {
      return await work(await connection)
    } catch (error) {
      if (!isConnectionLost(error)) throw error
      drop(connection)
      return work(await open())
    }
  }

  return { open, run }
}
