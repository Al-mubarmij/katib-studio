# Performance & resilience — grounding and build spec (2026-08-26)

_The ONE batched grounding pass for the studio's PERFORMANCE & RESILIENCE phase. Research is in three new corpus entries — [`../research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md) (Units 1 and 4), [`../research/editor-large-document-performance.md`](../research/editor-large-document-performance.md) (Unit 2), [`../research/error-boundaries-and-recovery-ui.md`](../research/error-boundaries-and-recovery-ui.md) (Unit 3) — read them for sources, dates, and honest confidence levels; this file is the build spec derived from them: per unit, the real source(s), the exact pattern to transcribe, the studio seam it lands on (file:line), and the guard obligations. Build agents implement from this file with NO per-feature re-research. Nothing below has been implemented; do not treat any line as already shipped. This phase builds on the already-shipped ADR 0113 (PWA) and ADR 0115 (backup folder) work — it does not redo either._

_Studio facts this spec assumes, confirmed directly by the orchestrator and re-confirmed by this pass: one JS bundle, `dist/assets/index-*.js` = 1,150.59 KB / 346.66 KB gzip (measured 2026-08-26); no `build.rollupOptions` in `vite.config.ts`; no `React.lazy`/`Suspense`/dynamic `import()` anywhere in `apps/studio/src`; no router — `AppShell.tsx:480-487` state-switches `EditorPage`/`LibraryPage`; `EditorPage.tsx` is 4,277 lines and is the ONLY tree that imports ProseMirror (`src/pages/editor/canvas/*`); no `ErrorBoundary`/`componentDidCatch` anywhere in the tree; `errorNotice()`/`Notice` (`src/features/session/notice.ts`) is the studio's existing, proven async-failure surface, used at 20+ sites in `StudioProvider.tsx`; `indexeddbRepo.ts`'s `db.put()` (line 51) has no error handling of any kind._

_Scope boundary, stated per the de-personalization rule: everything in this spec is universal to any writer using the studio in a browser — none of it is YouTube-specific or project-type-specific, so nothing here needs a pack/format data gate._

---

## 0. Sequencing recommendation

Four units, ordered by dependency and by how much of each is settled research vs. open measurement:

1. **Error resilience (Unit 3, §3)** — no dependencies, smallest genuinely NEW code (one boundary component), highest safety value per line written. Do first.
2. **Bundle budget script (Unit 1, §1.4)** — no dependencies, a script not a feature; do alongside #1 so the budget exists BEFORE the code-splitting change it's meant to guard lands (a budget written after the fact can't prove anything about the change it should have gated).
3. **Code-splitting: `EditorPage`/`LibraryPage` lazy boundary (Unit 1, §1.1-§1.3)** — depends on #2 existing first (the budget script needs to be live to measure this change's own effect). The single highest-value change in this phase: it is the only one that actually reduces first-load bytes for the common case (a writer landing in the Library).
4. **Loading states for the new lazy boundary (Unit 4, §1.5)** — not a separate task, ships IN THE SAME CHANGE as #3 (a `Suspense` boundary needs a `fallback` from the moment it exists; there is no meaningful order between them).
5. **`vite:preloadError` handler (Unit 1, §1.3b)** — depends on #3 existing (there is nothing to fail-and-recover from before a real dynamic `import()` exists in the app). Small, do right after #3/#4 land.
6. **Editor large-document performance (Unit 2, §2)** — NOT a build task in this phase. This unit is a DISCOVERY landscape, deliberately not narrowed to a fix list (per CLAUDE.md's "research finds unknowns" rule) — the orchestrator's own separate measurement pass decides whether any of it is acted on this phase at all, and if so, which seam. §2 below is a REFERENCE MAP (pattern → studio seam it would land on IF measurement finds a real cost there), not a sequenced build item.

---

## 1. Unit 1 — Code-splitting and bundle budget

### 1.1 The lazy boundary itself

**Real pattern to copy:** React's own `React.lazy`/`Suspense` API (react.dev), at the exact non-router-seam shape confirmed shipped in tldraw's dotcom client (`LoginRedirectPage`, `apps/dotcom/client/src/routes.tsx`) — a component lazily loaded and Suspense-wrapped at a point chosen by APPLICATION STATE, not a URL. Full detail: `code-splitting-and-bundle-budgets.md` §2.

**Exact shipped seam:** `apps/studio/src/app/AppShell.tsx:480-487` —
```tsx
{studio.view === 'editor' ? (
  <EditorPage onCommandBridge={setEditorBridge} contextMenu={contextMenuSeam} />
) : (
  <LibraryPage />
)}
```
Change the STATIC `import { EditorPage, type EditorCommandBridge } from '@/pages/editor/EditorPage'` (`AppShell.tsx:24`) to `const EditorPage = lazy(() => import('@/pages/editor/EditorPage').then(m => ({ default: m.EditorPage })))` (named export, so the `.then` re-map is needed — `React.lazy` requires a default export) and wrap the conditional's `EditorPage` branch in `<Suspense fallback={...}>` (fallback content: §1.5). **`EditorCommandBridge` is a TYPE, not a value** — keep that import as a plain `import type`, only the component itself needs the lazy wrapper; do not lazy-load the whole module's type surface (it costs nothing at runtime already).

**Why this is the ONLY seam worth lazy-loading in this app, not one of several candidates:** confirmed by direct grep this pass — `EditorPage.tsx` is the sole importer of every ProseMirror package (`prosemirror-commands`, `prosemirror-history`, `prosemirror-keymap`, `prosemirror-model`, `prosemirror-state`, `prosemirror-view`) and everything under `src/pages/editor/canvas/*`. `MenuBar`/`MobileMenu` (also under `src/pages/editor/` but shared per the phase's own CONTEXT) do NOT touch ProseMirror and must stay in the main bundle exactly as they render on both screens today — do not lazy-load `MenuBar`/`MobileMenu` themselves, only `EditorPage`.

**Data/schema change:** none. This is a pure code-organization change.

**Guard obligations:**
- `patterns.test.ts`/`precedents.test.ts`: not applicable — `Suspense` is a React primitive, not a new interactive UI pattern or a writer-facing surface; no row needed in either table.
- **`pnpm --filter @katib/studio build` must be re-run and the output inspected** (not just trusted) — confirm `dist/assets/` now contains at least two JS chunks (the entry + an `EditorPage`-named or content-hashed chunk) before considering this done. A `React.lazy` call that resolves to a component still statically imported elsewhere in the same module graph will silently fail to split (the exact Excalidraw `manualChunks`-can't-help-a-static-import gotcha, `code-splitting-and-bundle-budgets.md` §1) — verify by reading the build output, not by reading the source and assuming it worked.
- The bundle-budget script (§1.4) is what turns "verify by reading the build output" into something the per-commit gate checks automatically going forward — build that FIRST (§0's sequencing) so this change's own success is provable by the gate, not just by eyeballing `dist/`.

### 1.2 `manualChunks` — recommended: skip for this phase

**Reasoned recommendation, not a settled convention:** §1.1 alone (splitting `EditorPage` off `LibraryPage`) is the change that actually helps the common case (a writer who lands in the Library and never opens ProseMirror at all that session). A `manualChunks` vendor split (e.g. separating ProseMirror into its own chunk from `EditorPage`'s own code) buys CACHING benefit across deploys (ProseMirror rarely changes, so its chunk's hash would stay stable across most redeploys) but nothing on FIRST load, since a writer who opens a document downloads ProseMirror either way. Given tldraw's dotcom client — a real, flagship, funded Vite+React app — ships with **no `manualChunks` at all** (`code-splitting-and-bundle-budgets.md` §1), this is a legitimate, precedented thing to skip for a first cut rather than a corner being cut. Revisit only if the bundle-budget script (§1.4) or real measurement shows the `EditorPage` chunk itself is large enough that separating ProseMirror's own caching lifecycle from the studio's own frequently-changing editor code would meaningfully help repeat-visit load times.

### 1.3 Failed dynamic import after a redeploy — `vite:preloadError`

**Real pattern to copy:** Vite's own documented `vite:preloadError` window event (vite.dev/guide/build.html, live since Vite 4.4, confirmed current for the studio's pinned `vite@^6.1.0`). Full detail and the reasoning on PWA-precache interaction: `code-splitting-and-bundle-budgets.md` §4.

**Exact shipped seam — reuse the studio's OWN existing sticky-notice pattern for an almost identical problem, not Vite's bare example:** `apps/studio/src/shared/pwa/registerStudioSw.ts` already exists specifically to isolate one `virtual:pwa-register` concern into one small file (its own header comment states this convention explicitly); add a SECOND small exported function in the same file, `registerPreloadErrorRecovery(onPreloadError: () => void)`, wrapping `window.addEventListener('vite:preloadError', ...)`. Call it from `StudioProvider.tsx` right beside the existing `registerStudioSw(...)` call (`StudioProvider.tsx:1518-1535`), inside the SAME `useEffect` or a sibling one, with a handler that mirrors `onNeedRefresh`'s own exact shape (`:1520-1527`):
```ts
registerPreloadErrorRecovery(() => {
  setNotice({
    kind: 'error',
    text: 'Katib Studio has been updated. Reload to get the latest version.',
    action: { label: 'Reload', run: () => window.location.reload() },
    sticky: true,
  })
})
```
This deliberately does NOT call `window.location.reload()` unconditionally the way Vite's own docs example does — ADR 0003/ADR 0011 ("nothing may silently replace what the writer is looking at," already quoted in this exact file's own header comment for the `onNeedRefresh` case) applies identically here: a writer mid-sentence should see a dismissable, sticky notice offering the reload, not an unannounced page reload that could interrupt an in-progress edit. Do not call `event.preventDefault()` unless a caller genuinely wants to suppress the console error entirely — letting it also log is useful signal.

**Data/schema change:** none.

**Guard obligations:**
- No `precedents.test.ts` row: reuses the EXISTING `Notice`/`NoticeToast` surface verbatim (the same reasoning `data-safety-grounding-2026-08-25.md` §2 already applied to the update-available notice) — not a new surface.
- `vocabulary.test.ts`: reuses "Reload" — check this word is not already reserved for a different meaning elsewhere in the table before shipping the label verbatim (a five-minute look, not a research question).
- **This cannot be tested by `pnpm --filter @katib/studio test` (vitest/jsdom) in any meaningful way** — triggering a genuine `vite:preloadError` requires a real failed network fetch of a real hashed chunk URL, which only exists after a real `vite build`. The honest test is: manually verify in a real browser against `vite preview` after deleting/renaming one hashed chunk file in `dist/assets/` post-build, confirm the notice appears. Record this as a manual verification step in the commit, not a false claim of automated coverage — consistent with `cross-browser-e2e-drivers.md`'s own honesty about what Playwright's real-driver suite can and cannot automate for service-worker-adjacent behavior.

### 1.4 Bundle-budget enforcement

**Real pattern to copy:** `size-limit`'s `@size-limit/file` check (actively maintained, v13.0.3 published 2026-07-30 — confirmed against bundlewatch's own, less active release cadence). Full detail: `code-splitting-and-bundle-budgets.md` §5.

**Exact new files/config:**
- `apps/studio/package.json` — add `size-limit` and `@size-limit/file` to `devDependencies` (alongside the existing dev-tooling block, `package.json:30-52`); add a new script **`"size": "size-limit"`** to the `scripts` block (`package.json:7-14`, which today lists `dev`/`build`/`preview`/`typecheck`/`lint:css`/`lint`/`test`).
- A new `apps/studio/.size-limit.json` (or a `size-limit` key inside `package.json` — either is size-limit's own supported shape; a standalone file matches this repo's existing convention of separate config files for separate tools, e.g. `eslint.config.js`, rather than growing `package.json`) — entries must use a GLOB, not a literal hash, because Vite's filenames are content-hashed and change every build:
  ```json
  [
    { "path": "dist/assets/index-*.js", "limit": "<budget>" },
    { "path": "dist/assets/index-*.css", "limit": "<budget>" }
  ]
  ```

**Guard obligations — the load-bearing one for this whole phase:**
- **This MUST be its own pnpm script and its own gate STEP, run after `build` and never folded into `pnpm --filter @katib/studio test`** — confirmed directly: vitest runs with NO build step (`vite.config.ts`'s own `test` block never invokes `vite build`), so `dist/` does not exist when `test` runs; a budget check that reads `dist/` inside a vitest test would either false-pass on stale/missing output or need to shell out to `vite build` itself inside a test run, which is not what `test` is for. The correct wiring is a NEW line in `CLAUDE.md`'s own per-commit gate sequence — insert `pnpm --filter @katib/studio run size` immediately after `pnpm --filter @katib/studio build` and before `pnpm run studio:feature-register`, since `size-limit` needs `dist/` to already exist (built by the step immediately before it) and should run before the register/`git diff --check` steps that follow.
- `precedents.test.ts`/`vocabulary.test.ts`/`patterns.test.ts`: not applicable — this is tooling config, not a writer-facing surface or word.

**Open decision — the exact byte budget (research does not settle this, only the METHOD):**
- **Recommend:** set the initial limit slightly ABOVE the current measured size at the moment §1.1's split lands (e.g. current entry-chunk size + ~10% headroom), not an aspirational smaller number invented without a real target. The point of a budget gate at this stage is to catch REGRESSION from here forward, not to force an immediate size cut this phase doesn't otherwise call for. Re-tighten the number later if a future phase deliberately reduces the bundle further. Confidence: high on the METHOD (measure-then-gate, not guess-then-gate); the orchestrator sets the exact number once §1.1's real post-split size is known, which this research pass cannot know in advance.

### 1.5 Loading states for the new `Suspense` boundary

**Real pattern to copy:** real apps show two different real fallback shapes depending on expected load time — a bare `<Suspense>` (nothing, tldraw's `LoginRedirectPage`) for a near-instant resolve, or a genuinely shown spinner/skeleton for a real wait. Full detail, including the real, shipped **300ms delay-before-spinner** precedent (Excalidraw's `TTDDialogInput.tsx`): `code-splitting-and-bundle-budgets.md` §6.

**Recommendation for THIS seam specifically:** `EditorPage` is a large, substantive screen switch (opening a whole document), not a small dialog panel — the honest expectation for a writer clicking to open a project is a brief, REAL load, so use a plain, immediate `fallback`, not Excalidraw's delayed-spinner technique (that technique exists specifically to avoid a flash for SUB-300ms waits, which doesn't fit a full-screen navigation the writer just deliberately triggered). Reuse whatever loading/spinner visual convention the studio already ships elsewhere (check `shared/` or `packages/ui` for an existing spinner component before building a new one — this pass did not locate one and confirm its exact name; a build agent should grep for one before inventing a fallback visual from scratch, per the "one pattern, one implementation" rule, ADR 0046).

**First-load `index.html`:** no change needed — `apps/studio/index.html`'s existing `<div id="root"></div>` already matches the real, confirmed convention (Excalidraw's own production `index.html` is equally empty; `code-splitting-and-bundle-budgets.md` §6). Do not add a splash screen; the research found no real precedent for one in this app category.

**Guard obligations:**
- `precedents.test.ts`: if the fallback reuses an EXISTING spinner/loading component already in the census, no new row needed. If a NEW loading component is built for this specifically, it likely does not match `SURFACE_SUFFIX` (`View|Lens|Window|Page|Panel|Dock|Reader|Tab`) — confirmed by reading the guard's own regex this pass — so it is not mechanically required to carry a `Precedent:` line, but the CLAUDE.md "one surface, one named precedent" spirit still applies; add one anyway citing this corpus entry, since the guard's net not catching it is a gap in the net, not permission to skip the practice.

---

## 2. Unit 2 — Editor large-document performance (reference map, not a build task this phase)

Per §0: this unit does NOT ship code this phase. It is the landscape the orchestrator's own separate slow-path measurement should consult once it identifies a real, specific bottleneck. Full detail: `editor-large-document-performance.md`.

| If measurement finds… | The real, cited pattern to reach for | The studio seam it would land on |
|---|---|---|
| A specific plugin/feature recomputes decorations on every keystroke over the WHOLE document | Marijn Haverbeke's own technique: map the existing `DecorationSet` through `tr.mapping`, recompute only the changed range (`editor-large-document-performance.md` §1) | Whichever ProseMirror plugin in `src/pages/editor/canvas/*` owns that decoration set — identify by profiling, not by guessing |
| General typing/scroll sluggishness that scales with total document LENGTH (not a specific feature) | Viewport/DOM-node-count culling — the ONE finding independently corroborated from both ProseMirror's own forum AND CodeMirror/Obsidian's shipped `cm-gap` mechanism (§1-§2) | Would likely require a custom ProseMirror plugin hiding/collapsing far-off-screen section DOM — a genuinely bigger change; do not attempt without a real measured target, this is the heaviest option in the table |
| A specific derived VALUE (word count, derived-chapters, rhythm analysis, a cross-reference lookup) is expensive and recomputes on every keystroke, blocking input | `useDeferredValue(document.body)` + `memo` on the consuming component — React's own documented pattern, with a real working precedent (Excalidraw's `MermaidToExcalidraw.tsx`, `useDeferredValue(text)`) (§3) | Whichever `EditorPage.tsx`/derived-state hook computes that value — identify by profiling; `useDeferredValue` needs `memo` on the CONSUMER to actually skip work, not just wrapping the value read itself |
| A custom node view is added in the future and causes broad re-renders | A real, documented failure mode exists (ProseMirror forum, many-tables case) — `NodeView.update()` must correctly bail out for irrelevant changes | Not applicable today — the studio ships no node views (confirmed by grep this pass); recorded so a FUTURE node view is built correctly from the start |

**No guard obligations for this unit this phase** — nothing ships without a real measured target to react to.

---

## 3. Unit 3 — Error resilience

### 3.1 The boundary component

**Real pattern to copy:** a hand-rolled class component (`static getDerivedStateFromError` + `componentDidCatch`), the convergent real choice of BOTH Excalidraw's `TopErrorBoundary.tsx` and tldraw's `RefreshErrorBoundary` — not the `react-error-boundary` package (real, maintained, but neither real precedent checked uses it, because both wanted bespoke fallback UI the package's generic `FallbackComponent` prop doesn't buy anything over hand-rolling for). Full detail: `error-boundaries-and-recovery-ui.md` §1-§2.

**New file:** `apps/studio/src/app/StudioErrorBoundary.tsx` (a new file; naming avoids `SURFACE_SUFFIX`'s matched suffixes on purpose per the guard note below, though see the recommendation to still cite a precedent). Minimum real shape, transcribed from the two real precedents' shared structure:
```tsx
export class StudioErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Studio crashed', error, errorInfo.componentStack)
  }
  render() {
    if (this.state.hasError) return <StudioCrashFallback onReload={() => window.location.reload()} />
    return this.props.children
  }
}
```
(No Sentry — this studio has no error-reporting service; `console.error` is the studio's own already-established precedent for "log it, don't make it the writer's problem," per `StudioProvider.tsx:1528-1533`'s own service-worker-registration-failure handling.)

**Placement — an open decision, not settled by research (both real precedents converge on "one, top-level," but this studio's own tree has a real structural choice research alone can't make):** `apps/studio/src/main.tsx`'s render tree is `<StrictMode><PreferencesProvider><StudioProvider repository={repository}><App /></StudioProvider></PreferencesProvider></StrictMode>`. Two real options, both matching the "one top-level boundary" precedent at different depths:
- **(a) Wrap `<App />` only** (inside both providers) — a crash inside `App`/`AppShell`/`EditorPage`/`LibraryPage` is caught; a crash inside `StudioProvider`'s own render (unlikely — it's mostly hooks/effects, and effects/async errors aren't caught by a boundary either way, per §3.3) is not.
- **(b) Wrap everything, outside `PreferencesProvider`** — matches Excalidraw's and tldraw's own literal placement (outside even their auth/config providers) more exactly, and means the fallback UI itself doesn't depend on `PreferencesProvider` or `StudioProvider` context being intact, which matters if either one's OWN render is what crashed.
**Recommend (b)** — it is the more conservative, more exactly-precedented choice, and the fallback's own needs (reading `dir`/language for RTL correctness, say) are simple enough to not truly need `PreferencesProvider`'s context; hardcode the fallback's own minimal chrome (LTR-safe, or read `document.documentElement.dir` directly, already set server-side in `index.html:7`) rather than depending on a provider that might be the very thing that crashed. Confidence: moderate — this is a real structural call the two source apps don't fully disambiguate (neither has this studio's exact two-provider shape), reasoned from "the fallback must not depend on the thing that might have broken."

### 3.2 The fallback UI's content

**Real pattern to copy — Excalidraw's `TopErrorBoundary`, the closer real precedent for a local-first browser-storage app** (tldraw's dotcom client is server-synced, so its own much simpler fallback isn't fully transferable — `error-boundaries-and-recovery-ui.md` §3). Concrete, transcribed pieces:
1. **A reload button** as the primary action.
2. **An honest, factual statement the studio CAN make truthfully** (unlike a generic "your data is safe" the corpus's `local-first-data-safety.md` §4 already warns against overclaiming): something to the effect of *"Your work is saved. Reloading will not lose it."* — true because of ADR 0011's durable-save contract, and because the crash-backup (`crashBackup.ts`) already exists as a second safety net even for unsaved changes. Do NOT copy Excalidraw's SPECIFIC wording verbatim (it's tuned to Excalidraw's own localStorage-only model); write this studio's own honest sentence reflecting ITS OWN actual guarantee.
3. **Recommended, NOT required this phase — a "clear local data and reload" secondary escape hatch with an explicit warning**, Excalidraw's item 2: genuinely useful for the rare case where corrupted local state itself causes a crash loop, but this is a MORE DESTRUCTIVE action than anything else in this fallback, and this studio's local storage holds far more (the whole document library, not one whiteboard) than Excalidraw's single-scene model — **flag this as an open decision for the owner rather than building it silently**: is a "clear everything and start over" button appropriate for a MULTI-PROJECT library app the way it is for a single-scene whiteboard? Recommend deferring it for a first cut (ship reload-only) and revisiting if a real crash-loop scenario is ever actually hit.
4. **Not recommended this phase — the raw-localStorage-dump `<textarea>` (Excalidraw's item 5) and the Sentry/GitHub-issue integration (items 3-4)**: this studio has no error-reporting service and no public issue tracker workflow for writers to use (the repo is local-only per `CLAUDE.md`'s own stated posture) — these pieces of Excalidraw's fallback solve a problem (help an anonymous web user report a bug to an open-source maintainer) this studio does not currently have. Skip them; note if that changes.

**Data/schema change:** none.

### 3.3 Async failures — confirm the existing pattern, no new mechanism

**Confirmed (settled React behavior + a direct 20-site codebase count, `error-boundaries-and-recovery-ui.md` §4):** an Error Boundary cannot catch a `Promise` rejection or an async function's thrown error — export/save/import failures need their own explicit handling regardless of §3.1's new boundary. **This studio already has the pattern, proven at scale** — `errorNotice()`/`Notice` (`notice.ts:29-31`), rendered via the existing `NoticeToast`, already used at 20+ real call sites in `StudioProvider.tsx`.

**The one real, concrete gap this phase should close, already flagged in the phase's own CONTEXT and independently corroborated by `local-first-data-safety.md` §5:** `apps/studio/src/shared/persistence/indexeddbRepo.ts`'s `save()` method (`:49-52`) —
```ts
async save(doc) {
  const db = await getDb()
  await db.put(DOCUMENTS_STORE, doc)  // line 51 — no try/catch, no error surfaced
}
```
has NO error handling at all — a quota failure or any other IndexedDB write error here currently propagates as an unhandled rejection, silently. **Fix by wiring into the EXISTING pattern, not a new one:** wrap in `try`/`catch`, and follow Excalidraw's own real, shipped precedent (`local-first-data-safety.md` §5) of checking `err.name === 'QuotaExceededError'` specifically, so the surfaced message can be accurate (`"You're running low on storage space"` vs. a generic `"Sorry, that change to the project could not be saved."` which `StudioProvider.tsx:1207` already uses for the general case one layer up — reuse that EXACT existing message for the non-quota case, add a quota-specific one only for the named error).

**Guard obligations for §3 as a whole:**
- `precedents.test.ts`: **`StudioErrorBoundary.tsx` does not match `SURFACE_SUFFIX`** (`View|Lens|Window|Page|Panel|Dock|Reader|Tab`), confirmed by reading the guard's own regex this pass — the census's mechanical net will not force a `Precedent:` line here. **Recommend adding one anyway** (citing `error-boundaries-and-recovery-ui.md`) in the new file's header comment, matching the spirit of "one surface, one named precedent" even where the net doesn't catch it — this is exactly the kind of surface (a writer-facing screen with real, transcribable form) the rule exists for, and its escaping the regex is a gap in the net, not evidence the rule doesn't apply.
- `vocabulary.test.ts`: if the fallback UI introduces new writer-facing copy (a heading, the reload button's label), check it doesn't collide with an existing reserved word before shipping — a quick table scan.
- The `indexeddbRepo.ts` fix should have a real test: mock `db.put` to reject with a `DOMException` named `QuotaExceededError` and assert the specific message surfaces via `setNotice`/`errorNotice` — `indexeddbRepo.test.ts` already exists (`apps/studio/src/shared/persistence/indexeddbRepo.test.ts`) and is the natural home for this, following whatever mocking convention it already uses for `db.put`.
- The boundary itself needs a real test forcing a child to throw and asserting the fallback renders with the reload button present and functional — React Testing Library's own documented pattern for testing error boundaries (a child component that throws conditionally, wrapped in the boundary, asserted via `getByRole`/`getByText`) is the standard shape; not independently re-sourced this pass (settled, uncontested testing-library convention).

---

## Cross-unit note: what this spec deliberately does NOT settle

- **The exact bundle byte budget** (§1.4) — set once §1.1's real post-split size is known; this research pass cannot know it in advance.
- **Whether the "clear local data and reload" destructive escape hatch belongs in the fallback UI** (§3.2 item 3) — a real product-scope question (multi-project library vs. single-scene whiteboard), flagged for the owner, not decided here.
- **The exact wording of the fallback's "your work is saved" sentence** (§3.2 item 2) — the FACTUAL CONTENT is settled (true because of ADR 0011 + crash-backup), the exact phrasing is a copy-writing decision, not a research one.
- **Unit 2 in general** — deliberately left as a reference map, not a build task, per §0 and per the discovery-research rule (CLAUDE.md: "research finds unknowns — do not pre-load the answer into the brief").

Checked 2026-08-26.
