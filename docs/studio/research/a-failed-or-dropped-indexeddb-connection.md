# A failed or dropped IndexedDB connection: what the libraries do, and what the studio did

**Provenance:** Opus 5.5 · subagent · 2026-10-09

**Index summary:** grounds roadmap row L13. Six code bases read at their source on 2026-10-09 (idb, idb-keyval, Dexie, tldraw, Excalidraw, Firestore's web SDK) on four questions: a failed open, a connection the browser ends, `versionchange` and `blocked`, and retry. They agree on four things the studio did none of: a failed open is never kept; a connection the browser closes is forgotten and opened again; a tab closes its connection when another asks to upgrade; work that fails on a lost connection is run again on a new one. Part 3 is the reproduction of the invitee's path and of each weak point, in Chromium and WebKit, desk and phone.

_Why this was read: on 2026-09-28 a real invitee to a shared project saw "Sorry, your documents could not be loaded." The owner had the sentence hidden the same day (commit 86c71c5c) and the cause left as row L13. The corpus held nothing on how an IndexedDB connection fails after it has opened: `local-first-data-safety.md` covers eviction, persistence and quota, and `../reference/sync-mechanisms-grounding-2026-09-28.md` covers the server side._

## 1. Sources

All read as source text on 2026-10-09, from each project's default branch unless a version is given. Nothing here is quoted at length; names of functions and the browsers' own error strings are given so a later reader can find the lines.

| Source | Where | What it is |
|---|---|---|
| idb 8.0.3 | `node_modules/idb/build/index.js`, `README.md`; `src/entry.ts` at github.com/jakearchibald/idb | The wrapper the studio uses (`openDB`) |
| idb-keyval | `src/index.ts` at github.com/jakearchibald/idb-keyval, `createStore` | The key-value store Excalidraw uses; same author as idb |
| Dexie | `src/classes/dexie/dexie-open.ts`, `src/classes/dexie/dexie.ts` at github.com/dexie/Dexie.js | The most used IndexedDB wrapper |
| tldraw | `packages/editor/src/lib/utils/sync/LocalIndexedDb.ts`, `TLLocalSyncClient.ts` at github.com/tldraw/tldraw | A local-first editor of the studio's own size, on idb |
| Excalidraw | `excalidraw-app/data/LocalData.ts`, `excalidraw-app/data/localStorage.ts` at github.com/excalidraw/excalidraw | A local-first editor on `localStorage` and idb-keyval |
| Firestore web SDK | `packages/firestore/src/local/simple_db.ts` at github.com/firebase/firebase-js-sdk | Google's own IndexedDB layer, for offline persistence |
| WebKit bug 273827 | bugs.webkit.org/show_bug.cgi?id=273827 | "REGRESSION (iOS 17.4): IndexedDB failing with 'UnknownError: Connection to Indexed Database server lost.'" |
| WebKit bug 197050 | bugs.webkit.org/show_bug.cgi?id=197050 | "IndexedDB: An internal error was encountered in the Indexed Database server" |
| Dexie issue 2186 | github.com/dexie/Dexie.js/issues/2186 (closed 2025-08-18) | After the browser's `close` event Dexie still called itself open; fixed by closing on it |
| Dexie issue 543 | github.com/dexie/Dexie.js/issues/543 | `UnknownError` on open; the retry in `dexie-open.ts` cites it |
| The IndexedDB specification | w3c.github.io/IndexedDB | `transaction()` on a closed connection throws `InvalidStateError`; a connection closed abnormally fires `close` |

## 2. What each does

### 2.1 An open that fails

- **idb** does nothing of its own: `openDB` returns the promise of the request, and rejects with the request's error. What the caller keeps is the caller's business. The studio kept the promise.
- **idb-keyval** keeps the promise of the open in a variable and clears that variable when the promise rejects, so the next call opens again (`createStore`, the second argument of `dbp.then`).
- **Dexie** records the error, then calls its own `_close()`, which resets the connection and the ready promise so that a later `open()` starts fresh (the comment on that call in `dexie-open.ts` says so). It also retries inside one open: an `UnknownError` is tried again a bounded number of times (its counter is named for pull request 1398, with a note that Chrome gives this error after site data is cleared), and a `VersionError` is tried again with no version.
- **Firestore** keeps the database object only after the open succeeds (`ensureDb`), so a failed open keeps nothing. It gives each failure its own message: `VersionError` (a newer SDK wrote this database), `InvalidStateError` (a private window with no IndexedDB), and `blocked` (another tab is open).
- **tldraw** keeps the promise for the life of one `LocalIndexedDb` object and passes a failed load to its `onLoadError`; the object is made again with the editor, so a failure lasts until the editor remounts.
- **Excalidraw** opens through idb-keyval, so it has idb-keyval's behaviour.

**Verdict: confirmed.** No library keeps a rejected open. The studio's `getDb()` did (`dbPromise ??= openDB(…)`), and so did `sharedCopiesStore.ts`'s `opened ??= openDB(…)`.

### 2.2 A connection the browser ends

The browser can close a connection the page did not close: the user clears site data, the storage is evicted, or the browser's own database process goes. WebKit bug 273827 is that last case, reported from iOS 17.4 on: the error is an `UnknownError` whose message says the connection to the database server was lost and asks for a page refresh. The report is marked resolved as a configuration change; a comment of 2025-03-04 ties the errors to background services failing on iOS and iPadOS, and a later one says it still happens. The report does not say when in a page's life it strikes. The specification's sign of it is the `close` event on the connection, and after it every `transaction()` throws `InvalidStateError`.

- **idb** offers a `terminated` callback, wired to that `close` event, and does nothing unless the caller passes one. The studio passed none.
- **idb-keyval** clears its kept promise on the connection's `close` event. Its own comment says Safari sometimes closes the connection and that it hopes the event is fired.
- **Dexie** sets `idbdb.onclose` to run its own close with auto-open left on, so the next operation opens again (the fix for issue 2186).
- **Firestore** does not wait for the event: any failed transaction closes the database object and the loop opens it again (2.4).
- **tldraw** has no handler for `close`; a failed write shows an alert and reloads the page.

**Verdict: confirmed.** idb-keyval and Dexie forget the connection on `close`; Firestore reopens on the first failure. The studio kept a closed connection for the tab's life.

### 2.3 `versionchange` and `blocked`

When a tab opens the database at a higher version, every other open connection gets `versionchange`. Until they all close, the new tab's open waits and gets `blocked`.

- **Dexie** closes its connection on `versionchange` by default, with auto-open left on, and logs why. Its comment recommends that many apps reload at that moment, because the tab is now running older code than the database.
- **tldraw** passes `blocking()` to `openDB` and closes the connection there, noting that holding it would stall the other tab for good; this tab's next write then fails into the alert-and-reload path. On a schema mismatch between tabs it reloads itself, and inside a five-second guard it reports "close other tabs and reload" through `onLoadError` instead.
- **Firestore** lets the app register a `versionchange` listener, and rejects an open that gets `blocked` with a message telling the person to close the other tabs and reload.
- **idb** offers `blocking` and `blocked` and does nothing by itself. **idb-keyval** never raises its version, so it has neither.

**Verdict: confirmed.** A tab closes on `versionchange` (Dexie, tldraw). The tab that is now older either reloads (tldraw) or is told to (Dexie's advice, Firestore's message). A blocked open is an error with its own words (Firestore), not a wait. The studio's database went from version 3 to 4 on 2026-09-26 with no handler for either, so a tab left open on version 3 kept every newer tab waiting.

### 2.4 Retry

- **Firestore** runs each transaction in a loop of at most three attempts. On any failure that is not one of its own errors it closes the database object, opens it again and runs the transaction again (`runTransaction`, `TRANSACTION_RETRY_COUNT`).
- **Dexie** retries inside the open only (2.1); an operation that finds the database closed opens it again through auto-open.
- **idb-keyval**, **idb**, **tldraw**, **Excalidraw**: no retry of an operation. idb-keyval's next call opens again.

**Verdict: mixed.** One retry on a new connection is Firestore's mechanism; the others rely on the next call. The studio takes Firestore's form with one extra attempt, because each of its reads and writes is one transaction that IndexedDB aborts whole on failure.

### 2.5 `localStorage` that the browser refuses

A browser set to keep no site data throws a `SecurityError` on any use of `localStorage`.

- **Excalidraw** wraps every read and write of `localStorage` in a `try`, logs the error and goes on with nothing read (`localStorage.ts`; the comment at each says access was not possible). Only a full quota on save sets a flag the interface shows.

**Verdict: confirmed, one source.** A read of `localStorage` that fails is logged and treated as nothing stored; it is not shown.

## 3. The reproduction (2026-10-09)

Playwright 1.62, the built bundle on a port of its own, the share server's stand-in (`apps/studio/e2e/shareStandIn.ts`). The invitee's path: the writer makes a project on the server and shares it; the invited person opens `/?project=<id>` signed out, signs in with the code, and lands in the project. Run on a desk in Chromium and WebKit and on a phone in both (Pixel 7, iPhone 13), with and without a project of the invited person's own in the browser.

**The plain path did not fail.** Seven runs were made on the studio at 30398824 (every pairing but desk WebKit with a project of their own): in each the project opened, the console held no error and no message showed. The eighth pairing ran after the fix, with the same result.

Each weak point was then forced on that same browser. What the studio at 30398824 did:

| Forced | Chromium | WebKit | What showed |
|---|---|---|---|
| The browser ends the connection, then Back to the Library | fails | fails | Console: `The library could not be read InvalidStateError: … The database connection is closing.` The documents' read only, so before the sentence was hidden this showed "Sorry, your documents could not be loaded." alone. It stayed failed until a reload. |
| The first open fails (WebKit's lost-server error) | fails | fails | Console: the same line with `UnknownError`. On screen: "Sorry, your projects could not be loaded." |
| A document with no change time and no sections | fails | fails | Console: `TypeError` reading `reduce` of `sections`. On screen: the projects sentence. The whole library unread. |
| `katib.trash.v1` is not JSON | fails | fails | Console: `SyntaxError`. On screen: the projects sentence. |
| `localStorage` refused | fails | fails | Console: `SecurityError`. On screen: the projects sentence. Phone and desk the same. |
| Another tab opens the database one version up | blocked | blocked | The other tab's open never finished. Nothing on this tab. |

Two things follow from the table.

1. **Every weak point named in the row is real**, in both engines.
2. **Only one of them matches what the invitee saw.** A failure at load fails both reads, the documents' and the projects', and the projects' sentence is the one left on screen; it is still shown today. The sentence the invitee saw was the documents' one, which is raised alone only when the library is read again after load: on Back to the Library, and on every change that arrives in a shared project (`StudioProvider.tsx`, the `documents` case of `live.subscribe`). A person in a shared project has their library re-read whenever anyone else changes it; a writer alone does not. So a connection lost after the page loaded is the one path that produces that sentence by itself, and a shared project is where it is most likely to be hit.

**What was not reproduced:** a browser ending the connection by itself. Playwright's WebKit is the engine without iOS's process management, and the drop was produced in the page (the connection closed and sent its `close` event). Which browser the invitee used is not recorded. That their browser lost the connection is the likeliest reading of the evidence, not a measurement from their device.

## 4. What the studio does now (L13)

| Class | Before | After | Taken from |
|---|---|---|---|
| A failed open | Kept until reload | Forgotten; the next call opens again | idb-keyval, Dexie |
| A connection the browser ends | Kept until reload | Forgotten on `close`; work that finds it gone runs once more on a new one | idb-keyval, Dexie; Firestore's loop |
| Another tab upgrading | Held the other tab waiting for good | Closes on `versionchange` | Dexie, tldraw |
| This tab older than the database | "could not be loaded" | "A new version of Katib Studio is ready." with Reload to update, the notice ADR 0113 already raises | Dexie's advice, tldraw's reload; the studio's rule that a reload is the writer's act |
| An older tab that will not close | Waited for good, nothing said | The open fails with its own name; the writer is asked to close the other tabs, with Try again | Firestore |
| A rejected recovery | Kept until reload | Not kept; does not stop the read | Same rule as the open |
| One unreadable record | The whole library unread | Left out of the list, left in the store, named in the console | No source: the studio's own; see below |
| `localStorage` refused, or the Trash unreadable | The whole library unread | The library reads; the console keeps the error | Excalidraw |

One row has no source. None of the six lists records of a shape it does not check, so none shows what to do with one that will not read. Skipping it and keeping it is the studio's own choice: a read deletes nothing and rewrites nothing.

Both of the studio's databases get this: `katib-studio` (`db.ts`) and `katib-shared-copies` (`sharedCopiesStore.ts`), through one holder, `apps/studio/src/shared/persistence/keptConnection.ts`.
