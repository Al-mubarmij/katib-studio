# Katib Studio inefficiency audit, 2026-09-25

Read-only audit of `main` at HEAD `35b23019` (clean tree). Auditor: Opus 5.5 subagent. No repository file was edited, no dev server or browser was run, nothing was committed or installed. Every scratch script and raw result sits beside this file in the scratchpad.

**How the numbers were taken, and how far to trust them.** The machine was shared and heavily loaded the whole time: load average 9 to 37 on 8 cores, mean 18 during the test timing pass. Every test time below is inflated by that load. Use the numbers to compare things with each other, not as absolute speeds. The typing numbers come from a real mounted studio (`StudioProvider` + `AppShell`) in jsdom, with React's development build, driven through the real ProseMirror view. They include React's render work and the app's own JS. They leave out browser layout and paint. React's production build is faster, so treat the absolute milliseconds as an upper bound. The scaling from small to large documents is the reliable part. "Not measured" means exactly that.

## Ranked findings

Effort: XS = under an hour · S = half a day · M = one to two days · L = several days.

| # | Finding | What it costs | Evidence | Fix, in one line | Effort |
|---|---|---|---|---|---|
| 1 | Every keystroke re-renders the whole studio | Typing: 4.2 ms per key at 240 words, 6.8 ms at 20k words, **18.4 ms median / 39.8 ms p90 at 40k words (80 sections)**. React render alone goes from 2.9 ms to 11.7 ms per key. On a slow Mac in Safari this is dropped frames while typing | `StudioProvider.tsx:1289` is the one context; its value at `:6142-6548` has 198 fields; `:1962` sets `activeDocument` on every key; 56 `useStudio()` call sites in 28 files; zero `React.memo`, `useDeferredValue` or `startTransition` in `apps/studio/src`; `AppShell.tsx:448-563` rebuilds every menu per key (open B19) | Split the context into a stable actions context and small state slices, then memoize the big panels (tree, menu bar, Inspector) | L (a first slice is M) |
| 2 | Version history, Trash, Cuts and Takes each keep the whole library in one localStorage key | **One 20k-word script saved 50 times = 5.78 M characters, about the whole ~5 MB localStorage quota a browser gives one site.** After that, new versions stop being recorded with no message. The crash backup then cannot be written either, so `protectVisibleWork` refuses to open another document while there are unsaved changes. Every Save and every open parses the whole key: 12 ms for one such script, 297 ms for eight (modelled in Node) | `versionsStore.ts:12,16,25-60` (one key, 50 full snapshots per document, errors swallowed at `:47-51`); `core/version.ts:59` (`structuredClone(doc)`); `crashBackup.ts` `writeBackup`; `StudioProvider.tsx:1833-1843`; `:2889` (open parses every document's history to read one id) | Move versions, Trash and Cuts into IndexedDB stores keyed by document, and read only the open document's rows | M–L |
| 3 | A test that fails 2 runs out of 3 at HEAD, and first tests that pay for lazy loading inside the 5 s limit | The gate must be green before every commit, so a flaky test blocks or delays commits. `AccountFlow.test.tsx` failed in 2 of 3 isolated runs. The slowest single test (`sharedProjectMembers`, 4,082 ms) is the first in its file and runs against the default 5 s timeout | `AccountFlow.test.tsx:227-238` (settle waits for 3 flushes with no DOM change), `:369-372` fails; the account code loads its client with `import()` (`useAccountState.ts:95,106`), which the DOM check cannot see. In 28 of the 227 files with three or more tests, the first test is the slowest one | Wait for the named condition (`until(() => findButton('Sign in'))`) instead of "DOM quiet", and load the lazy chunks in a per-file `beforeAll` | S |
| 4 | The after-each-edit accessibility hook takes about 30 s and fails on its own under load | **29.8 s for one edit to an unchanged 20-line file, and it failed: `patterns.test.ts`'s first test timed out at 5,383 ms.** Typed ESLint on that one file alone: 13.4 s. The hook runs after every Write or Edit under `apps/studio` or `packages/ui` | `.claude/settings.json` PostToolUse; `tools/studio-a11y-check.mjs:63-72`; `eslint.config.js:17` (type-aware linting builds the whole TS program to lint one file); `patterns.test.ts:669-677` (`everyFile()` parses every source file) is called three times, at `:681`, `:746`, `:763` | Parse once per run (memoize `everyFile()`), lint the edited file with an a11y-only config that needs no type information, and give the guard a timeout of its own | S |
| 5 | The test suite spends most of its time on set-up, not on tests | Summed over 242 files run one at a time (load 18): transform 197 s, collect 267 s, jsdom set-up 121 s, **tests 119 s**. 74 files that never touch the DOM still pay for jsdom: 34 s. Nine guards each load the TypeScript compiler again | `vite.config.ts:105` (`environment: 'jsdom'` for every file); no `@vitest-environment node` anywhere; 9 guard files import `typescript`; 7 guards re-parse the whole tree (see §5) | Run no-DOM files in the `node` environment (a second Vitest project or a per-file docblock), and move the static guards into one project that shares one parsed source index | S–M |
| 6 | The start-up chunk is at 96% of its budget and carries editor-only code | Entry chunk 628 kB minified, **187.5 kB gzip against a 195 kB budget**. The Library, which is what a writer sees first, also downloads publish recipes, deliverable specs, packaging profiles and core's export and deliverables code. First open of a project then waits for about 140 kB gzip more (editor + ProseMirror + CSS), with no prefetch | Build output (§6); string-literal match of the built `index-*.js` against source modules: `publishRecipeVocab.ts`, `deliverableSpecs.ts`, `core/export.ts` and `core/deliverables.ts` literals are all in the entry; `AppShell.tsx:60` loads the editor only on demand, and nothing prefetches it | Load the export, publish and deliverables paths from the provider and command registry with `import()`, and prefetch `EditorPage` when the browser is idle after the Library paints | M (prefetch: XS) |
| 7 | The Library list reads every full document after every Save | Each `refreshLibrary` (21 call sites, including the end of every Save at `StudioProvider.tsx:5745`) loads all documents from IndexedDB and counts every word. Modelled cost for 30 documents of 20k words: about 18 ms to copy them out plus 28 ms to count words, on the main thread | `indexeddbRepo.ts:41-47` (`db.getAll` then `summarise` on each); `StudioProvider.tsx:2279-2292` | Keep a summaries store (or a summary field) that Save updates for the one document it wrote | M |
| 8 | The project tree does quadratic work on every render, and renders on every keystroke | 8.9% of the CPU profile at 80 sections. For each row it filters all rows (`rows.filter`, `findIndex`, `rows.find`), and each row gets a new ref callback, so React detaches and re-attaches every row ref on every render | `ProjectTree.tsx:284-293`, `:300` | Build the sibling groups once per render, use a stable ref callback, and memoize the component | S |
| 9 | Every keystroke reads and parses the library's Cuts from localStorage | One `localStorage.getItem` plus `JSON.parse` of every document's Cuts on each key: 0.47 ms at 0.58 M characters (modelled), growing with the library | `EditorPage.tsx:2759-2762` depends on `activeDocument` (a new object every key) and calls `cuts(id)` → `cutsStore.ts:116-123,155`. `historyVersions` right above it (`:2752-2756`) was already fixed this way in ADR 0153 | Key the memo on `activeDocument.id` plus the cuts revision | XS |
| 10 | Save serializes the whole document twice for a check that can never pass, and parses the versions key twice | Two full-document `JSON.stringify` calls plus two full parses of the versions key on every Save | `StudioProvider.tsx:5663,5676-5677`: `stamped.updatedAt` is always new, so the "skip if nothing changed" test never skips. Save is only enabled when there are unsaved changes (`commands.ts:762`), so the branch has no case left. No test covers it | Delete the check, or compare without `updatedAt`, and read the version list once | XS |
| 11 | The canvas builds a whole-document fingerprint string on every keystroke that it almost never reads | 0.19 ms per key at 20k words and 0.50 ms at 40k (measured). The two B19 leftovers are still open | `useProseCanvas.ts:744` computes `canvasSignature(snapshot)` (`sync.ts:391-421`, `JSON.stringify` of the whole document) on every key; the fast path at `:866` returns before `:868`, the only reader. `ProseCanvas.tsx:417-464` still runs `sameTextMarks` and two `JSON.stringify` per section (B19) | Compute the string only on the slow path, from `lastSnapshotRef` | S |
| 12 | Dead code, and word count computed three different ways | 17 exported values are referenced nowhere; about 44 production exports are used only by tests. Trash counts title plus body words and Library counts body words, so the same document shows two different counts | Dead-export scan (§12, each confirmed with `grep -a`: one occurrence only); `core/runtime.ts:58-62` versus `trashStore.ts:66` and `studioStorage.ts:603,856` | Delete the 17, review the test-only 44, and make every count call `documentWordCount` | S |
| 13 | Two components each do the work of a dozen | `StudioProvider` is one 5,180-line function (`:1386-6567`: 188 `useCallback`, 28 `useState`, 27 `useRef`, 24 `useEffect`). `EditorPage` is one 5,158-line function (`:984-6142`: 60 `useState`, 102 `useCallback`, 40 `useMemo`, 32 `useEffect`, 20 `useRef`). Both run in full on every keystroke. No lint rule limits file or function size | `wc -l`; hook counts by grep | Extract hooks per concern (library, storage and versions, shared projects, undo, tree, find); this is also the way into #1 | L |
| 14 | Test scaffolding copied across files | 45 hand-written `DocumentRepository` stubs, although `createMemoryStorage()` exists (used by 11 files); 17 private source-tree walkers; 4 separate import-graph parsers; 21 private `flush`/`until`/`settle` helpers; 99 files set `IS_REACT_ACT_ENVIRONMENT` by hand | grep counts (§14) | One shared test-support module: memory storage, mount, until, and a memoized source index | M |
| 15 | Shared-project tests wait on real time | Five files take 5–12 s each. A fixed 400 ms sleep; 5 ms polling loops; real presence and stamp timers | `sharedProjectPeople.test.tsx:481`; `sharedProjectMembers.test.tsx:124-133`; `sharedProjectsEngine.ts:141,144`; `useSharedProjectActions.ts:36-39,79` | Inject the clock, or use fake timers for the throttle windows | M |

Also noted, not ranked: the service worker precaches all 78 files (2.87 MB, including every on-demand chunk and all fonts) on the first visit, so splitting code saves parse time but not bytes on a first visit. It runs after registration, so it does not hold up first paint. Not measured in a browser.

---

## 1. Every keystroke re-renders the whole studio

**What happens on one keystroke.** `useProseCanvas.ts:721-762` handles the transaction and calls `onChange`. `ProseCanvas.tsx:417-464` turns it into `editSection`. That goes through `applyEdit` → `commitSnapshot`, and `StudioProvider.tsx:1962` calls `setActiveDocument(next.doc)`. The context value (`:6142-6548`, 198 fields, 198 dependencies) is rebuilt, and every `useStudio()` consumer renders again. That includes components that read nothing about the document:

- `AccountWindow` reads only `showNotice`.
- `PeopleHere` reads only `livePeople` and `goToPerson`.
- `RolePill` and `CommentReplies` read a few fields each.

No component in `apps/studio/src` is wrapped in `React.memo`, and nothing uses `useDeferredValue`, `startTransition` or `useSyncExternalStore` (grep, 0 hits). So the whole tree renders on every key:

- `AppShell` builds `ctx` (`AppShell.tsx:448-541`, which depends on `studio`), then `buildMenus` (`:558`) and `buildShortcutRows` (`:563`) over the whole command registry. This is open question B19.
- `EditorPage` runs its whole 5,158-line body. Of its 40 memos, at least 18 depend on `activeDocument` and recompute:
  - `deliverables`, `chapterClock`, `materialUsage`, `packaging`, `arabicManuscript`, `hasArabic`
  - `documentStanding`, `projectDocuments`, `sequenceRows`, `publishScopeDocuments`, `treeRows`
  - `matches` (a whole-document find on every key while the find bar holds a query), `threads`, `keywordSuggestions`, `promiseRows`
  - `noMaterialSectionIds`, `noTranslationSectionIds`, `documentCuts` (§9)
- `ProjectTree` renders every row (§8). The Inspector, the formatting toolbar, the tooltips and the icons all render again.

**Measured** (scratch harness `bench/typing.bench-test.ts`, run through the studio's own Vitest config; 200 keys after 10 warm-up keys, caret at the end of the last section; results in `bench/typing-result.json`):

| Manuscript | Median per key | p90 | React render per key | DOM nodes |
|---|---|---|---|---|
| 6 sections, 240 words | 4.23 ms | 6.22 ms | 2.93 ms | 564 |
| 20 sections, 6,000 words | 5.50 ms | 8.19 ms | 4.00 ms | 928 |
| 40 sections, 20,000 words | 6.84 ms | 9.45 ms | 3.83 ms | 1,448 |
| 80 sections, 40,000 words | 18.41 ms | 39.78 ms | 11.66 ms | 2,488 |

There is exactly one React commit per key. The React render work is the largest single share. The whole canvas-side document walk (`snapshotProse`) is 0.25 ms even at 40k words.

A CPU profile of 150 keys at 40 sections (`bench/typing.cpuprofile`) puts about half the time in React's render and reconciliation. Time spent inside app functions: `EditorPage` 10.4%, `ProjectTree` 8.9%, `AppShellInner` 2.9%, `StudioProvider` 2.3%, `FormattingToolbar` 2.3%, `Tooltip` 2.3%, `InspectorTab` 1.5%, `canvasSignature` 1.6%, `documentIsPredominantlyArabic` 1.7%, `buildMenus` 0.8%. React's development-only checks (`validateProperty`, `jsxDEV`) inflate React's share here compared with production.

**What ADR 0153 already settled.** It fixed retention, not the re-render. Its "Honest limits" section says the context value is "reborn every keystroke by design", and B19 records the menu rebuild as churn left in place. The numbers above are the cost of that decision on long documents.

**The fix, in steps:**

1. Move the ~150 stable action callbacks into their own context. Its value never changes, so a consumer that reads only actions stops rendering on typing.
2. Split the state into slices: library, active document, save state, shared-project presence.
3. Wrap `ProjectTree`, `MenuBar`, the Inspector and the status bar in `React.memo`, with props that stay stable during typing. Tree rows depend on section titles, not bodies.
4. Optionally, pass `useDeferredValue(activeDocument)` to the surfaces that are not the page.
5. Close B19 as it is already specced.

Re-run this harness as the acceptance check.

## 2. Version history, Trash, Cuts and Takes live in single localStorage keys

- `versionsStore.ts:12` puts every document's history in the one key `katib.versions.v1`, capped at 50 versions per document (`:16`). Each version is a full `structuredClone` of the document (`core/version.ts:59`).
- `readAll` (`:25-45`) parses the whole key and runs `migrateLegacyMaterials` over every version. `appendVersion` (`:55-60`) reads it all, then writes it all.
- A failed write is swallowed (`:47-51`): "version history is best-effort by design".
- Trash (`katib.trash.v1`, whole documents), Cuts (`katib.cuts.v1`), Takes and Saved Lines follow the same pattern and share the same origin quota. Only documents and projects are in IndexedDB (`db.ts`).

**Modelled** in Node (`storagecost.mjs`, not a browser):

| Library | Size of the versions key | Parse | Stringify |
|---|---|---|---|
| One 20k-word script × 50 snapshots | 5.78 M characters | 12 ms | 6 ms |
| 3 such scripts | 17.3 M characters | 50 ms | 17 ms |
| 8 such scripts | 46.2 M characters | 297 ms | 70 ms |

Browsers give one site roughly 5 MB of localStorage (varies by browser; not measured here). So one long script with a full history already reaches the ceiling. A 2–3k-word script is about 16k characters, or 0.8 M characters for 50 versions, so five such documents reach it too.

What happens after that:

1. Version history silently stops growing.
2. `writeBackup` fails, so `protectVisibleWork` (`StudioProvider.tsx:1833-1843`) refuses to open another document or close with unsaved work: "Could not open another document because your visible changes could not be protected."
3. Trash writes go through `writeJsonVerified`, which throws.

Meanwhile every open (`StudioProvider.tsx:2889`: `listVersions(id)[0]?.id`) and every Save (`:5676`, then `appendVersion`) parses the whole library's history on the main thread.

No record names this as a known limit (checked `decisions/`, `open-questions/`).

**Fix.** Add IndexedDB stores `versions` (keyed by `[docId, id]`, with an index on `docId`), `trash` and `cuts`, and migrate once on open. Reads then touch one document's rows, and quota errors surface through the existing IndexedDB quota path (`isQuotaExceededError`).

## 3. A flaky account test and first tests that pay for lazy loading

- **`AccountFlow.test.tsx`** failed once in the sequential pass and once in 2 re-runs, all at HEAD: "the corner — visibility > shows 'Sign in' once the switch answers open".
  - `mount` (`:246-259`) calls `settle` (`:227-238`), which returns once `document.body.innerHTML` has not changed for 3 consecutive `setTimeout(0)` flushes.
  - The corner fetches its client through `import('../accountClient')` (`useAccountState.ts:95,106`). A first-time module load in Vitest can take longer than three ticks, and during that time the DOM does not change, so `settle` returns early.
  - The first test in the describe block (`:364`) has the switch closed, so it renders nothing and does not wait for the import.
  - Fix: wait for the thing the test asserts (`until(() => findButton('Sign in') !== undefined, …)`, a helper already in the file at `:240`), or load `accountClient` in a `beforeAll`.
- **First tests pay for lazy loading.** In 28 of the 227 files with three or more tests, the first test is the slowest and takes over 200 ms, because it pays the first transform of the lazy editor chunks inside its own 5 s timer.
  - `sharedProjectMembers.test.tsx:265`: 4,082 ms.
  - `EditorComparison.integration.test.tsx`: 1,763 ms.
  - `wayBackAndMarking`: 1,337 ms.
  - `testLazyReady.ts` explains why warming modules in `setupFiles` breaks `vi.mock`. A per-file `beforeAll(() => import('@/pages/editor/EditorPage'))` runs after that file's hoisted mocks, so it does not have that problem.

## 4. The after-each-edit accessibility hook

`.claude/settings.json` runs `tools/studio-a11y-check.mjs` after every Write or Edit of a file under `apps/studio` or `packages/ui`. It runs two steps, one after the other:

1. `eslint --max-warnings 0 <file>` (`:63-66`).
2. `vitest run src/app/patterns.test.ts` (`:69-72`).

Measured on an unchanged `src/app/App.tsx`:

- **29.8 s wall, exit 2**. The guard's first test timed out at 5,383 ms (load 20), so the hook reported a failure for an edit that changed nothing.
- ESLint alone on the same file: 13.4 s wall, 7.2 s user CPU (load 37). The config uses `parserOptions.project` (`eslint.config.js:17`), so linting one file builds the whole TypeScript program. The hook only needs the jsx-a11y rules, and none of those need type information.
- `patterns.test.ts` walks and parses every `.ts`/`.tsx` file in `apps/studio/src` and `packages/ui/src` (450 files, 6.3 MB) with the TypeScript compiler in `everyFile()` (`:669-677`). It does that once in each of three tests (`:681`, `:746`, `:763`). In the sequential pass those three tests took 2,084, 1,125 and 1,391 ms. One shared parse makes it about 3× faster.

**Fix:**

- Memoize `everyFile()` at module level.
- In the hook, check only the edited file for offences, plus the table's own stale-exception checks.
- Lint with a small untyped config (`eslint --no-config-lookup -c a11y-only.config.js`), or add `--cache`.
- Give the guard a timeout of its own.

For an agent making 50 edits in a session, this is roughly 10–25 minutes of waiting.

## 5. The test suite spends most of its time on set-up

The sequential pass (`timings/summary.tsv`, one JSON report per file) ran all 242 files, one at a time: 3,337 tests; 241 files passed and 1 failed (§3).

| Phase, summed over all files | Seconds |
|---|---|
| transform | 197.5 |
| collect | 267.4 |
| environment (jsdom) | 120.7 |
| prepare | 36.7 |
| tests | 118.9 |

In a real full run, transforms are shared between workers, so the 197 s mostly disappears there. Collect (evaluating each file's module graph again, because files are isolated) and environment (one jsdom per file) are paid in full for every file. The whole suite was not run, as instructed, so the whole-suite wall time is not measured.

- `vite.config.ts:105` sets `environment: 'jsdom'` for every file, and no file opts out.
- 74 files contain no reference to `document`, `window`, `localStorage`, `HTMLElement`, `createRoot`, `render(`, `navigator` or the like. That is a heuristic, listed in `nodom.txt`. Those files spent 33.8 s in jsdom set-up.
- Nine guard files import `typescript`, and each pays the compiler's load cost again in collect: `vocabulary` 1.25 s, `windowControlsLoadAtStart` 1.13 s, `storageDoor` 0.78 s, `titleAttribute` 0.59 s, `standingProse` 0.59 s, `patterns` 0.47 s.
- Seven guards each parse the whole source tree again:
  - `patterns` ×3
  - `titleAttribute` ×2 (`:175`, `:185`)
  - `standingProse` ×2 (`:474`, `:485`)
  - `gestures`
  - `vocabulary` (four roots, 9.4 MB)
  - `storageDoor`
  - `windowControlsLoadAtStart`, which also walks the import graph again for each checked file (`:245`).

**Fix:**

1. Two Vitest projects: `node` for guards and pure-logic files, `jsdom` for the rest.
2. The guards share one memoized "source index" module (each file parsed once per worker), and that project runs with `isolate: false`, so the index is shared across guard files too.

Estimated saving: a fifth to a quarter of the suite's CPU. Not measured as a whole-suite run.

Slowest files in the sequential pass, total seconds (transform / collect / tests):

| File | Total | Transform | Collect | Tests |
|---|---|---|---|---|
| `EditorComparison.integration` | 15.1 | 6.0 | 7.9 | 2.2 |
| `sharedProjectMembers` | 12.0 | 3.7 | 2.6 | 8.2 |
| `MaterialsBesidePane.integration` | 9.4 | 2.7 | 4.1 | 4.0 |
| `ReadAndRecord.integration` | 9.0 | 2.5 | 3.0 | 5.1 |
| `PackagingView` | 8.9 | 1.7 | 2.1 | 5.7 |
| `sharedProjectPeople` | 8.7 | 2.3 | 2.0 | 5.7 |
| `InsertSourcePassage.integration` | 8.6 | 3.0 | 4.5 | 2.1 |
| `patterns` | 5.8 | 0.1 | 0.5 | 4.6 |

## 6. The start-up chunk is nearly full and carries editor-only code

The build (`pnpm --filter @katib/studio build`, run once: 13.8 s, exit 0) produced:

- `index-Be3xsqnq.js`: 628.36 kB minified, 187.49 kB gzip, against a 195 kB budget (`.size-limit.json`). Vite also warns that it is over 500 kB minified.
- `EditorPage`: 245.5 kB, 76.2 kB gzip.
- `prosemirror`: 208.2 kB, 64.4 kB gzip.
- CSS: `index` 14.1 kB gzip, `EditorPage` 14.5 kB gzip.

**What is in the entry.** Two methods were used. First, a scratch esbuild bundle with a metafile. esbuild removes less unused code than Rollup, so its figures are an upper bound. Its whole start-up closure is 785 kB minified: core 269 kB, studio 207 kB, react-dom 181 kB, packs 99 kB. Second, each source module's string literals were matched against the real built entry chunk.

Modules whose literals are mostly in `index-*.js`, with esbuild-minified sizes:

| Module | Size |
|---|---|
| `StudioProvider` | 56 kB |
| `commands.ts` | 25 kB |
| `packs/publishRecipeVocab` | 22 kB |
| `icons.tsx` | 21 kB |
| `packs/formats` | 21 kB |
| `core/publish` | 18 kB |
| `core/documentDeliverables` | 14 kB |
| `core/deliverables` | 14 kB |
| `packs/deliverableSpecs` | 10 kB |
| `packs/publishRecipes` | 10 kB |
| `core/export` | 9 kB |
| `core/packaging` | 8 kB |
| `packs/briefProfiles` | 6 kB |
| `packs/deliverablesVocab` | 5 kB |
| `packs/packagingProfiles` | 5 kB |

About 90 modules in all, roughly 430 kB minified by the esbuild count. Spot checks confirmed literals such as `publish.script.teleprompter`, `deliverable.shot-list`, `export.script-sources` and `registry.invalid-registry` in the built entry. None of that is needed to draw the Library.

**Fix.** Reach the provider's and the registry's export, publish and deliverables helpers through `import()`. Move pack data that only the editor needs behind the editor chunk. After the Library paints, call `requestIdleCallback(() => import('@/pages/editor/EditorPage'))`: `AppShell.tsx:60` never prefetches it, so the first open of a project waits for about 140 kB gzip on a cold cache.

**Gain.** A faster first paint of the Library, and headroom under a budget with only 7.5 kB gzip left. Load time was not measured in a browser.

## 7. The Library list loads every document after every Save

- `indexeddbRepo.ts:41-47`: `list()` runs `db.getAll(DOCUMENTS_STORE)` (every full document) and then `summarise` on each, which calls `documentWordCount`.
- `refreshLibrary` (`StudioProvider.tsx:2279-2292`) calls it. `refreshLibrary` is called from 21 places, including at the end of every Save (`:5745`), create, delete and restore.
- On each call it also parses both Trash keys (`trashSummaries`, `projectTrashSummaries`), which hold full documents.

Modelled for a 30-document library of 20k-word scripts: `structuredClone` of all of them takes 17.7 ms (a stand-in for IndexedDB deserialization), and word-counting all of them takes 27.6 ms (the word-count cache helps once warm). A browser was not measured.

**Fix.** Keep a small summaries store, or a summary kept beside each document, that Save and delete update for the one document they touch.

## 8. ProjectTree: quadratic work on every keystroke

`ProjectTree.tsx:284-293`:

- For every row, `rows.filter(...)` collects that row's siblings, then `siblings.findIndex`, then `rows.find(draggingId)`. That is O(rows²) per render. With 80 sections that is about 100 rows, so about 10,000 filter steps on every keystroke.
- `ref={(el) => registerRow(row.id, el)}` (`:300`) is a new function on every render, so React detaches and re-attaches every row's ref each time.
- The tree renders on every key because of §1. The CPU profile puts 8.9% of typing time inside `ProjectTree`.

**Fix.** Before the `map`, build one `Map` from group to ordered ids. Pass a stable ref callback per id. Wrap the component in `React.memo`, fed with rows that stay stable while typing (`buildProjectTree` needs section titles, not bodies).

## 9. Cuts are read from localStorage on every keystroke

`EditorPage.tsx:2759-2762`:

```ts
const documentCuts = useMemo(
  () => (activeDocument ? cuts(activeDocument.id) : []),
  [activeDocument, cuts],
)
```

`cuts` is `listCuts`: `cutsStore.ts:116-123` does `localStorage.getItem('katib.cuts.v1')` and parses every document's Cuts. `activeDocument` is a new object on every key, so the memo recomputes on every key. The memo just above it (`historyVersions`, `:2752-2756`) was re-keyed to the document id by ADR 0153 for exactly this reason; this one was missed. Modelled: 0.47 ms per key at 0.58 M characters (5 documents × 50 cuts).

**Fix.** Depend on `activeDocument?.id` and `cuts`; `cuts` already changes identity when `cutsRev` changes.

## 10. Save's dead de-duplication check

`StudioProvider.tsx:5663` sets `stamped = { ...doc, updatedAt: nowIso() }`, and `:5676-5677` then runs `JSON.stringify(latest.snapshot) !== JSON.stringify(stamped)`. The snapshot carries the previous save's `updatedAt`, so the two strings always differ and the "skip a stray ⌘S" branch never skips. It could only matter on a Save with no changes, and `file.save` is disabled unless the document has unsaved changes (`commands.ts:762`). No test covers it.

The cost: two full-document serializations, plus `listVersions` and `appendVersion` each parsing the whole versions key (§2), on every Save.

**Fix.** Remove the check, or compare without `updatedAt`. Read the list once and pass it to the append.

## 11. The unused fingerprint string on every keystroke, and the two open B19 items

- `useProseCanvas.ts:744`: `echoRef.current = canvasSignature(snapshot)` runs on every keystroke. `canvasSignature` (`sync.ts:391-421`) is a `JSON.stringify` of the whole document that also normalizes every section's marks and directions again. Its only reader is `:868`, which runs only when the `canvasSnapshotsMatch` fast path at `:866` has not already returned, and on ordinary typing it has.
- Measured cost of the string: 0.006 ms at 240 words, 0.19 ms at 20k words, 0.50 ms at 40k words.
- Fix: set `echoRef` lazily. Store the snapshot, and compute the signature from `lastSnapshotRef` only on the slow path.
- B19 (`open-questions/B-left-open-on-purpose.md:136-158`) is still open, and both of its items still hold:
  - `buildMenus` and `buildShortcutRows` run on every key (`AppShell.tsx:558,563`, because `ctx` depends on `studio`).
  - `ProseCanvas.onChange` still runs `sameTextMarks` and a `JSON.stringify` of the directions for every section (`ProseCanvas.tsx:440-445`, the stringify at `:444`).

## 12. Dead code, and three word counts

**Exported values that appear exactly once in the repository** (their own declaration). Confirmed with `grep -rao` over `apps/*/src` and `packages/*/src`:

- `atTrigger.ts` `commitAtMenu`
- `icons.tsx` `DuplicateIcon`
- `selection.ts` `clearRememberedSelection`
- `core/arabicText.ts` `hasArabicScript`
- `core/backCatalogueImport.ts` `isImportableFilename`
- `core/briefImport.ts` `briefImportFoundNothing`
- `core/craftInstruments.ts` `constraintActive`
- `core/documentDeliverables.ts` `SCREEN_NOTE_KINDS`, `isBlankShotRow`, `isBlankTerm`
- `core/pace.ts` `ARABIC_SPEAKING_RATE_KINDS`
- `core/publish.ts` `publishableItems`
- `core/textMarks.ts` `VALUED_TEXT_MARK_KINDS`, `shiftTextMarks`
- `packs/deliverableSpecs.ts` `languageOptionFor`, `registerLabel`
- `packs/projectTypes.ts` `showsRootNode`

About 44 more production exports are referenced only by tests. Examples: `core/project.ts` `removeDocumentFromProject`, `reorderProjectDocuments`; `core/sectionSplit.ts` `canSplitSectionAt`, `canJoinSectionWithNext`; `packs/registry.ts` `findFormat`. The full list is in the output of `deadexports.cjs`. Some are deliberate test seams, so review them rather than delete them all. The scan is conservative: a name mentioned in a comment counts as used.

**Word count.** `core/runtime.ts:58-62` counts section bodies only (`split(/\s+/)`). `trashStore.ts:66` and the memory storage (`studioStorage.ts:603`, `:856`) count title plus body with `/u`. So Trash and Library can show different counts for the same document. That breaks "one fact, one home". Fix: use `documentWordCount` everywhere.

A side note for anyone scripting checks: plain `grep` skips `packages/core/src/publish.ts` without saying so (it reads the file as binary); `grep -a` finds its contents.

## 13. Two components that each do many jobs

**`StudioProvider.tsx`** is 6,574 lines. The component is one function from `:1386` to `:6567`, with 188 `useCallback`, 28 `useState`, 27 `useRef`, 24 `useEffect` and 14 `useMemo`. It exposes a 790-line `StudioValue` interface (`:497-1287`). It owns all of these:

- library and projects
- Trash
- the version graph
- takes and cuts
- saved lines
- crash backup and the backup folder
- storage persistence
- undo and redo
- export and import
- shared-project live state
- the tutorial
- notices
- the service-worker prompt

**`EditorPage.tsx`** is 6,142 lines. The component is one function from `:984` to the end of the file, with 60 `useState`, 102 `useCallback`, 40 `useMemo`, 32 `useEffect` and 20 `useRef`.

Other large files: `commands.ts` 2,805 lines, `InspectorTab.tsx` 2,533, `DeliverablesView.tsx` 1,658, `MaterialReader.tsx` 1,643.

On every keystroke, every hook in both components runs. `useCallback` allocates its closure on every render even when it returns the cached one. Nothing in lint or the guards limits size. This is the structural cause behind §1, and splitting by concern (one custom hook or provider per concern) is how §1 gets done.

## 14. Test scaffolding copied across files

- 45 test files write their own `DocumentRepository` stub (`implements DocumentRepository`), while `createMemoryStorage()` (`studioStorage.ts:663`) exists and is used by 11 files.
- 17 files have their own source-tree walker (`sourceFiles`, `walk`, or `readdirSync(dir…)`).
- 4 separate static-import parsers: `startupChunks.test.ts`, `windowControlsLoadAtStart.test.ts`, `ktbOnDemand.test.ts` (which overlaps `startupChunks`' own ktb row) and `storageDoor.test.ts`.
- 21 files define their own `flush`, `until` or `settle`. Some are fixed-count "quiet DOM" heuristics, and that is the flake class in §3.
- 17 stub `IntersectionObserver` by hand, and 99 set `IS_REACT_ACT_ENVIRONMENT` by hand.

**Fix.** One `src/testSupport/` module with memory storage, mount, `until` and the memoized source index from §5. This makes §3 and §5 cheaper to fix and harder to regress.

## 15. Shared-project tests wait on real time

- `sharedProjectMembers`, `sharedProjectPeople`, `sharedProjectLive`, `sharedProjectHistory`, `sharedProjectComments` and `openSharedProject` run the real share server core over `node:sqlite` in-process, with real timers:
  - presence every 100 ms, stamps every 3,000 ms (`sharedProjectsEngine.ts:141,144`)
  - the settle loop polls every 50 ms, up to 5 s (`useSharedProjectActions.ts:36-39,79`)
  - `until` loops poll every 5 ms
  - a fixed 400 ms sleep (`sharedProjectPeople.test.tsx:481`)
- 26 tests raise their own timeouts (up to 60 s).
- These six files took 4.1–12.0 s each.

**Fix.** Inject a clock into the engine, which already accepts `backoffMs`, or use `vi.useFakeTimers({ shouldAdvanceTime: true })` for the throttle windows.

---

## What was not measured

- Real-browser typing latency, layout and paint, and Safari in particular. The harness is jsdom with React's development build.
- Memory over a long session. ADR 0153's probes need a real browser. Nothing in the gate would catch a retention regression apart from `SmoothPage.integration.test.tsx`'s bridge-identity test. The known bounded parts: the undo stack is capped at 100 steps (`undoStack.ts:34`), and the content caches are capped at about 6.25 MB by byte budgets (ADR 0153).
- IndexedDB and localStorage timings in a browser. §2, §7 and §9 are modelled in Node.
- Whole-suite wall time, not run, as instructed. Core and share test suites, typecheck, and the size-limit run.

## Raw data (scratchpad)

- `timings/summary.tsv`, and `timings/*.json` / `*.log`: one Vitest run per test file.
- `timings/agg.py`: aggregation. `nodom.txt`: the no-DOM heuristic list.
- `bench/typing.bench-test.ts`, `bench/vitest.config.mts`, `bench/typing-result.json`, `bench/typing.cpuprofile`, `bench/prof.cjs`.
- `esb/bundle.mjs`, `esb/attribute.cjs`, `esb/out/meta.json`: entry-chunk attribution.
- `storagecost.mjs`, `deadexports.cjs`, `build.log`.
