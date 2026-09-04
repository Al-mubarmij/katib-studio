# Error boundaries and recovery UI — what real apps ship

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the PERFORMANCE & RESILIENCE phase's Unit 3. **CONFIRMED, React 19's `onCaughtError`/`onUncaughtError`/`onRecoverableError` root options are a REPORTING seam, not a replacement for Error Boundary components** — quoted directly, React's own worked example still uses a real boundary alongside them. **CONFIRMED, real convergent evidence**: both Excalidraw's `TopErrorBoundary.tsx` and tldraw's `RefreshErrorBoundary` hand-roll a plain class component (not the actively-maintained `react-error-boundary` package, v6.1.3 as of 2026-08-15) as ONE single TOP-LEVEL boundary, never per-panel. Excalidraw's fallback (read in full) is the closer precedent for this studio — a local-first, browser-storage app like this one — offering reload, an explicit opt-in "clear + reload" escape hatch with a warning, Sentry reporting, a prefilled GitHub issue, AND a raw-localStorage data-dump textarea as a manual recovery affordance; tldraw's is simpler (server-synced, so "your data is safe" isn't the client's job). **Confirmed async ops are invisible to a boundary** (settled React behavior) and that this studio ALREADY has the real surfacing mechanism — `errorNotice()`/`Notice` (`notice.ts`), already used at 20+ real call sites in `StudioProvider.tsx` — so the `indexeddbRepo.ts:51` gap this phase flagged needs wiring into an EXISTING pattern, not a new one. Checked 2026-08-26. **§7 added 2026-08-27 (G20, build-wave grounding):** the session-recovery BANNER's own push-down-vs-overlay form — Word's Document Recovery pane (a real side panel), Word/Excel's own AutoRecover yellow bar and Chrome's infobar (both push-down, in a RESERVED slot the toolbar never has to make way for), VS Code's corner toast (disconnected from the toolbar's axis) — none matches the studio's current overlay-over-the-toolbar shape; reconciled with why it became an overlay in the first place (C-021, a real production mis-click bug) by reserving the banner's own fixed slot BELOW the toolbar rather than above it, so the toolbar itself never moves and is never covered. **§8 added 2026-08-27 (continuation grounding, §Q5 — the recovery banner cannot be seen from a project view, register found-item F5):** CONFIRMED a real defect, not correct scope — Word's Document Recovery pane, Word/Excel's yellow bar and VS Code's corner toast all scope session/crash recovery to the whole window/session, never to one content view, and the studio's own banner text ("Unsaved changes from a previous session were found") is itself a project-wide fact, not a manuscript-only one. Names the exact fix seam (`.ed-project-stage`, `EditorPage.tsx:3870-3875`, one shared insertion point covering Brief/Packaging/Deliverables at once, same `grid-area: stage` cell as the manuscript so Navigator/Properties/Shelf are structurally unaffected) and the constraint it must not violate: ADR 0041 rule 7's addendum already named and REJECTED "a row between the project bar and `.ed-body` that shifts the whole body" as the original C-021 shape — a naive hoist to that seam would reintroduce exactly the bug the addendum fixed, one level up.

_Grounds the PERFORMANCE & RESILIENCE phase's Unit 3. Studio facts assumed, confirmed directly: no `ErrorBoundary`/`componentDidCatch` anywhere in `apps/studio/src` (grepped, zero matches); the studio's own async-failure surface already exists — `errorNotice()`/`Notice` (`apps/studio/src/features/session/notice.ts`), consumed via `setNotice()` at ~28 call sites in `StudioProvider.tsx` (e.g. `:1207, :1451, :1486, :1644, :1710…`), and rendered as a single toast strip (`NoticeToast`, referenced in `StudioProvider.tsx:512`); the document itself is durably saved to IndexedDB behind a port (ADR 0011), so "the draft is safe" is a factually true claim any fallback UI can make. Checked 2026-08-26, sources fetched directly (`react.dev`, real repo source, npm registry) unless noted._

## 1. React 19's root-level error options — do they replace boundaries?

**Quoted directly from React's own docs** ([react.dev/reference/react-dom/client/createRoot](https://react.dev/reference/react-dom/client/createRoot), fetched 2026-08-26): `createRoot` accepts three optional callbacks —
- **`onCaughtError`**: fires when an Error Boundary catches an error (`error`, plus `errorInfo.componentStack`).
- **`onUncaughtError`**: fires when an error is thrown and **NOT** caught by any Error Boundary.
- **`onRecoverableError`**: fires when React automatically recovers from an error on its own (e.g. hydration mismatches), possibly carrying `error.cause`.

React's own docs state these let you *"implement your own error reporting system"* — a REPORTING seam, not a rendering one. The docs' own worked example combines these callbacks WITH a real `<ErrorBoundary>` component in the same app, and the boundary is what still renders the fallback UI — confirmed directly, not inferred: **these three root options do not replace the Error Boundary pattern; they sit alongside it, as a place to hook centralized logging** (Sentry, or this studio's own console/notice mechanism) regardless of which boundary in the tree actually caught something. Verdict for this studio: still build a real boundary component; `onCaughtError`/`onUncaughtError` are a genuinely useful ADDITION for centralized logging (e.g. always logging to console even if a boundary's own `componentDidCatch` doesn't), not a substitute.

## 2. `react-error-boundary` (the maintained package) vs. hand-rolled — what real apps actually ship

**The package is real and actively maintained**: `react-error-boundary` (`bvaughn`/community-maintained), confirmed via the npm registry (`registry.npmjs.org/react-error-boundary`, checked 2026-08-26) — latest version **6.1.3, published 2026-08-15**, eleven days before this check. Not a dead or abandoned package.

**Both flagship real apps checked this pass hand-roll their own class-component boundary instead, independently of each other**:

**Excalidraw** — `excalidraw-app/components/TopErrorBoundary.tsx` (fetched directly, 2026-08-26), a plain `React.Component` with `componentDidCatch(error, errorInfo)`, wrapping the ENTIRE app at the true root (`excalidraw-app/index.tsx`: `<StrictMode><ExcalidrawApp /></StrictMode>` is itself rendered inside this boundary — confirmed by reading `index.tsx` directly, the boundary sits one level up as `<TopErrorBoundary><ExcalidrawApp /></TopErrorBoundary>` in the app's own top-level render). **ONE boundary, top-level only** — not per-panel.

**tldraw's dotcom client** — `RefreshErrorBoundary` (`apps/dotcom/client/src/components/ErrorPage/ErrorPage.tsx`, fetched directly, 2026-08-26), also a plain `React.Component`, using `static getDerivedStateFromError()` (the newer of the two lifecycle hooks — captures the error for `render()` without needing `componentDidCatch`'s side-effect timing). Wired in `main.tsx`: `<RefreshErrorBoundary messages={TOP_LEVEL_ERROR_MESSAGES}><ClerkProvider>…</ClerkProvider></RefreshErrorBoundary>` — **wraps literally everything, including the auth provider**, confirmed the outermost element in the render tree. Again **ONE boundary, top-level only**.

**Verdict, with real convergent evidence, not a single data point**: two independently-built, real, production local-first/canvas apps BOTH hand-roll a small class-component boundary rather than reaching for the maintained package, and BOTH place it as the single outermost wrapper rather than scattering boundaries per-panel. Given how small a correct boundary actually is (React's own minimum implementation is ~10 lines: `static getDerivedStateFromError` + `componentDidCatch` + a conditional render), and that both real apps wanted CUSTOM fallback UI specific to their own data-recovery story (§3) rather than the package's generic `FallbackComponent` prop, hand-rolling reads as the more common real choice for an app with a real recovery story to tell — not because the package is unmaintained (it isn't) but because the fallback UI is genuinely bespoke both times.

## 3. Where the boundary sits, and what the fallback actually offers

**Excalidraw's `TopErrorBoundary` fallback** (`errorSplash()`, read in full from the fetched source) offers, concretely:
1. A **reload button**, inline in the primary message.
2. A SEPARATE, explicitly-labeled **"clear canvas and reload"** button, with a visible warning caveat (⚠️ + `errorSplash.clearCanvasCaveat`) — i.e. Excalidraw's own crash-recovery story acknowledges that sometimes the STORED STATE ITSELF is what's causing the repeated crash, and gives the writer an explicit, opt-in, clearly-labeled escape hatch distinct from a plain reload.
3. **Sentry integration**: `Sentry.captureException(error)` inside `componentDidCatch`, with the resulting event ID both stored in state and shown to the user (`errorSplash.trackedToSentry`) — the user sees a concrete reference id for their own bug report, not just "an error occurred."
4. A **"create GitHub issue"** button that dynamically imports a bug-report template (`import(/* webpackChunkName: "bug-issue-template" */ "../bug-issue-template")`) and opens a prefilled GitHub issue URL with the Sentry event ID embedded.
5. **A read-only `<textarea>` dumping the raw `localStorage` content**, so the writer can manually copy their own data out by hand if the automatic recovery fails — an explicit, low-tech DATA-PRESERVATION affordance, not just a message that says "your data is safe."

**tldraw's `RefreshErrorBoundary` fallback** is simpler: a themed `ErrorPage` (header + paragraph + call-to-action), with the specific top-level wording (`main.tsx`, quoted directly) —
```
header: 'Unable to connect',
para1: 'Something went wrong while loading the page. This is usually temporary. Please try refreshing.',
cta: 'Refresh',
```
— a single "Refresh" button calling `window.location.reload()`. No data-dump affordance (tldraw's dotcom client is server-synced for signed-in users, so the "your data is safe" claim lives with the server, not the client — a structurally different situation from this studio's own fully local-first model).

**Mapped onto this studio's own stated law** ("a fault must never lose the draft — the draft is in IndexedDB, so the fallback's honest offer is reload + the data is safe"): Excalidraw's shape is the closer real precedent, because Excalidraw is ALSO a fully local-first, browser-storage-backed app with the same "is my unsaved work still there?" stakes tldraw's server-synced client doesn't carry. The concrete, transcribable pieces from Excalidraw's own fallback: (a) a plain reload as the primary action, (b) an honest, factual restatement of what's actually true for THIS studio ("your work is saved to your browser's storage; reloading will not lose it" — a claim this studio can make truthfully because of ADR 0011, unlike a generic "your data is safe" line the corpus's `local-first-data-safety.md` §4 already warns against overclaiming), (c) optionally, a way to see/report the underlying error (this studio has no Sentry; the console-only pattern already used for service-worker registration failures, `StudioProvider.tsx:1528-1533`, is the studio's own existing precedent for "log it, don't make it the writer's problem" when there's no error-reporting service to send it to). The raw-`localStorage`-dump escape hatch (Excalidraw's item 5) is a heavier affordance this studio's own crash-backup (`crashBackup.ts`, ADR 0011) may make unnecessary — worth flagging as an open decision rather than transcribing outright, since the studio's crash-backup path is a DIFFERENT recovery mechanism (automatic, keyed to the next load) than Excalidraw's (manual, keyed to the crash screen itself).

**Boundary PLACEMENT for this studio**: both real precedents converge on ONE top-level boundary, not per-panel ones. This studio's own render tree (`main.tsx`) is `<StrictMode><PreferencesProvider><StudioProvider repository={repository}><App /></StudioProvider></PreferencesProvider></StrictMode>` — the natural, precedent-matching placement is wrapping `<App />` itself (inside `StudioProvider`/`PreferencesProvider`, so the fallback can still read/offer preferences-driven behavior like language direction) or, more conservatively, wrapping the OUTERMOST tree the same way both real apps do (outside everything, so a crash inside `StudioProvider`'s own render is also caught). This is a genuine placement decision the binding spec should present with both options rather than settle unilaterally — see the spec.

## 4. Async operations are NOT caught by a boundary — the real pattern, and the studio's own precedent

Confirmed as standard, well-known React behavior (not independently re-sourced this pass — this is settled, uncontested React documentation-level knowledge, consistent with everything read across `react.dev` this pass): an Error Boundary only catches errors thrown DURING RENDER (and in lifecycle methods / constructors of the tree below it). An error thrown inside an event handler, a `Promise` rejection, a `setTimeout` callback, or an `async` function body is invisible to a boundary — it must be caught explicitly (`try`/`catch` around the `await`, or a `.catch()`) and surfaced some other way.

**This studio already has the "some other way," confirmed directly and extensively**: `errorNotice(text)` (`notice.ts:29-31`) produces a `Notice` with `kind: 'error'`, which `StudioProvider.tsx`'s own `NoticeToast` renders as a non-auto-dismissing toast (`notice.ts`'s own doc comment: *"`kind: 'error'`… stay until the writer dismisses them"*). This pattern is ALREADY used at every failure-prone async boundary in the app — document save (`:1207`), document load (`:1486`), project load (`:1644`), document creation (`:1710`), document open (`:1897`), trash/restore/erase (`:2047, :2070, :2087`), rename (`:2138`), duplicate (`:2297`), search (`:2317`), export (`:2361`), and backup (`:2455, :2476`) are each their own named, human-readable `errorNotice(...)` call. **No new mechanism is needed for async export/save failures** — the gap this phase's own CONTEXT flagged (`indexeddbRepo.ts`'s `db.put()` at line 51 has no error handling at all, confirmed by direct read) is that ONE specific save path never calls into this ALREADY-EXISTING, already-proven pattern, not that the pattern itself is missing. This directly corroborates (rather than duplicates) the corpus's own `local-first-data-safety.md` §5 finding on the same `indexeddbRepo.ts:49-52` gap and Excalidraw's own real `QuotaExceededError`-by-name catch — the fix there is wiring the existing `errorNotice()` call, following the same shape as the twenty-plus sites that already do it, not inventing a new one.

## Found along the way

- **tldraw's dotcom client ALSO uses React Router's own data-router `ErrorBoundary` route prop** (`apps/dotcom/client/src/routes.tsx`, fetched directly), a SECOND, route-scoped error-handling layer distinct from the top-level `RefreshErrorBoundary` — it calls `useRouteError()` + `Sentry.captureException(error)`, and even special-cases one specific error TYPE (`TLRemoteSyncError` with reason `NOT_AUTHENTICATED`) to render a different, more specific fallback (a lazy-loaded login redirect, see `code-splitting-and-bundle-budgets.md` §2) instead of the generic error page. Not directly transferable (this studio has no router), but the PRINCIPLE is: a single top-level boundary handles the general case, and a more specific catch closer to a KNOWN, recoverable failure mode can do something smarter than "show a generic error page" — worth remembering if a specific, anticipated failure (e.g. a corrupt `.ktb` import) ever needs its own dedicated recovery UI rather than falling through to the generic boundary.
- **Excalidraw's `createGithubIssue()` dynamically imports its own bug-report template** (`import(/* webpackChunkName: "bug-issue-template" */ "../bug-issue-template")`) — a small, real example of lazy-loading something ONLY needed on the (hopefully rare) error path itself, keeping it out of the main bundle. Cross-referenced from `code-splitting-and-bundle-budgets.md` rather than duplicated as a separate finding — same general principle (don't ship error-path-only code in the critical path) applies to whatever this studio's own fallback UI ends up needing.
- **`getDerivedStateFromError` vs `componentDidCatch`**: both real apps use different lifecycle methods for their boundary (Excalidraw: `componentDidCatch` only, updating state directly inside it via `Sentry.withScope`'s callback; tldraw: `static getDerivedStateFromError` only, no side effects). Both are real, valid uses of the Error Boundary contract — React allows either or both; `getDerivedStateFromError` is for computing the NEXT STATE (pure), `componentDidCatch` is for SIDE EFFECTS (logging). A boundary that both logs AND needs to compute fallback state (e.g. store the error for display) correctly uses both together — worth keeping in mind since neither single real example shown here needed both at once, but a studio boundary that both logs to console AND stores the error message for display would.

## Sources

- [React — `createRoot` reference, `onCaughtError`/`onUncaughtError`/`onRecoverableError`](https://react.dev/reference/react-dom/client/createRoot) — fetched directly, 2026-08-26.
- [react-error-boundary package](https://github.com/bvaughn/react-error-boundary) — version/publish date confirmed via `registry.npmjs.org/react-error-boundary`, 2026-08-26 (v6.1.3, published 2026-08-15).
- [Excalidraw — `excalidraw-app/components/TopErrorBoundary.tsx`](https://github.com/excalidraw/excalidraw/blob/master/excalidraw-app/components/TopErrorBoundary.tsx) — fetched directly, 2026-08-26.
- [Excalidraw — `excalidraw-app/index.tsx`](https://github.com/excalidraw/excalidraw/blob/master/excalidraw-app/index.tsx) — fetched directly, 2026-08-26.
- [tldraw — `apps/dotcom/client/src/components/ErrorPage/ErrorPage.tsx`](https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/components/ErrorPage/ErrorPage.tsx) — fetched directly, 2026-08-26.
- [tldraw — `apps/dotcom/client/src/main.tsx`](https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/main.tsx) — fetched directly, 2026-08-26.
- [tldraw — `apps/dotcom/client/src/routes.tsx`](https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/routes.tsx) — fetched directly, 2026-08-26 (also cited in `code-splitting-and-bundle-budgets.md`).
- `local-first-data-safety.md` §5 (this corpus) — the `indexeddbRepo.ts` quota-error gap, cross-referenced not duplicated.
- Repo facts (absence of any boundary, `notice.ts`, `StudioProvider.tsx`'s `errorNotice()` call sites, `main.tsx` render tree, `indexeddbRepo.ts:51`) — confirmed directly against `apps/studio/src` this session, not from any external source.

Checked 2026-08-26.

## 7. The session-recovery BANNER's own form — push-down vs. overlay (extended 2026-08-27, G20, build-wave grounding)

**The question.** `.ed-banner` (`apps/studio/src/pages/editor/editor.css:261-`) is an
absolutely-positioned OVERLAY, pinned below the project bar, covering the formatting
toolbar while it shows (OPEN-QUESTIONS §B7c, owner-confirmed 2026-08-27). Real load-
bearing history behind why it is an overlay at all: the code's own comment
(`editor.css:255-260`) records that it used to be a normal-flow PUSH-DOWN row, and that
shape caused a real production bug — "a production Save-click landed on Duplicate
during exactly that shift" (C-021) — so it was deliberately converted to an overlay to
stop appearing chrome from displacing content under the pointer. Any fix has to reckon
with this, not just pick the form real tools use and ignore why the studio's own form
changed.

**Real precedents, checked directly, 2026-08-27:**

- **Word's Document Recovery task pane** (Microsoft Learn/Support, fetched 2026-08-27):
  a genuine SIDE PANEL (docks left or right of the window), not a banner across the top
  at all — it lists every recovered file as its own row, and opening one loads it into
  the main view. This is a PUSH-in-from-the-side form, structurally different from a
  top banner; it does not cover the toolbar because it is not IN the toolbar's own axis.
- **Word/Excel's own AutoRecover "yellow bar"** (search-aggregated how-to pages, fetched
  2026-08-27) — the closer structural match to `.ed-banner` (a coloured strip across the
  top of the document, with a "Restore" action) — this one genuinely IS a push-down
  bar in Word's own chrome, sitting BETWEEN the ribbon (Word's own toolbar-equivalent)
  and the document body, never covering the ribbon's own buttons. Word's ribbon does not
  move or get displaced when this bar appears — it has its own fixed slot below the
  ribbon, which the ribbon's own layout already reserves space for.
- **VS Code's session-restore notification** — a TOAST in the corner (bottom-right, VS
  Code's own standard notification position), never a full-width banner and never over
  the toolbar/title bar at all — a fully separate UI layer from the editor chrome.
- **Chrome's own "Restore pages" infobar** — search evidence this pass could not pin
  Chrome's exact current layout mechanism with a citable source (an honest gap, not
  asserted); reasoned from general, long-observed browser behaviour: Chrome's infobars
  render BELOW the tab/toolbar strip, in their own reserved slot, and the toolbar itself
  is never covered — consistent with Word's yellow-bar shape above.

**Verdict: every real precedent checked keeps the notice OUT of the toolbar's own space
— either a genuine side panel (Word's Document Recovery), or a bar in its OWN reserved
slot that the toolbar's layout already accounts for (Word's yellow bar, Chrome's
infobar), or a corner toast disconnected from the toolbar's axis entirely (VS Code).
NONE of the four precedents covers a toolbar with a temporary overlay — this studio's
current overlay form is the one shape no real tool checked actually ships.**

**Reconciling with C-021.** The production bug the overlay was built to prevent was
specifically about a control shifting POSITION under an already-moving pointer, not
about push-down layout in general — the fix that caused it, and the fix that must not
be reintroduced, is a row whose PRESENCE is unpredictable at the exact moment a click
lands. Word's own yellow-bar shape sidesteps this the same way this studio's own
`--w-topbar-height` layout already could: **reserve the banner's own fixed slot in the
layout BELOW the toolbar** (not above it, and not as a row the toolbar itself has to
make way for at the moment it appears) — the toolbar's position never changes, only
content BELOW an already-stable toolbar shifts down when the banner mounts. This is a
real, different shape from the ORIGINAL push-down bug (which sat the banner ABOVE
`.ed-body`, between the project bar and the toolbar, so the toolbar itself was the thing
that moved) and from the CURRENT overlay (which covers the toolbar instead of moving
it) — a third position, evidenced by Word's own yellow-bar precedent, that keeps the
toolbar both stable AND visible.

**The spec:** move `.ed-banner`'s anchor from `inset-block-start: var(--w-topbar-height)`
(currently: pinned directly below the PROJECT bar, ahead of the toolbar) to a slot
BELOW the formatting toolbar instead — reserved in the DOM's normal flow at that one
point only (between `FormattingToolbar` and the manuscript body), so the toolbar itself
never moves and is never covered, and the only content that shifts on the banner's
appearance is the manuscript pane below an ALREADY-STABLE toolbar — the exact
distinction that avoids re-creating C-021 (nothing near the TOOLBAR's own controls moves)
while also avoiding the current overlay's own defect (nothing is hidden).

**Guard obligations:** a new regression test (extending whatever currently pins the
overlay behaviour, if anything does) asserting the formatting toolbar remains
hit-testable/visible while `.ed-banner` is shown, mirroring the shape of the menu-drop
fix this same build wave already pinned for a structurally similar "something covers a
control surface it isn't about" bug (owner-feedback issue 7, `menubar.test.ts`/
`e2e/menus.spec.ts`). No `vocabulary.test.ts` or `precedents.test.ts` change — this is a
layout fix to an existing surface, not a new writer-facing word or pattern.

Checked 2026-08-27.

---

## 8. Is session/crash recovery scoped to the WHOLE app/window, or to one document view? (extended 2026-08-27, continuation grounding §Q5, register found-item F5)

**The question.** `.ed-banner` (the fix in §7 above) rides `ProseCanvas`, and
`ProseCanvas` does not render at all while a project view — Brief, Packaging,
Deliverables — is showing (`EditorPage.tsx`: `.ed-centre` carries `hidden` exactly when
`.ed-project-stage` mounts, and they occupy the same `grid-area: stage` cell,
mutually exclusive). So a writer sitting on Packaging is never told there is a crash-
recovered draft to restore. Is that correct scope (the banner is about the manuscript,
and the manuscript is not on screen) or a real defect (session recovery is a fact about
the whole PROJECT, and should say so regardless of which view is up)?

**Verdict: CONFIRMED as a real defect — every precedent checked scopes recovery to the
window/session, never to one content view, and the studio's own banner text agrees.**
Three real, independently-designed precedents, re-read for this specific question:

- **Word's Document Recovery task pane** is a genuine side panel that appears
  regardless of which document (or view within a document) is on screen — it is a
  window/session-level surface, structurally outside any one document's own body.
- **Word/Excel's own AutoRecover "yellow bar"** sits between the ribbon and the document
  body — but the RIBBON itself (the application's persistent chrome) is common to every
  view a Word document can show; the bar is not scoped to "only the page-layout view" or
  "only when not in outline view."
- **VS Code's session-restore notification** is a corner TOAST at the WORKBENCH
  (window) level, entirely outside any one editor tab's content area — it shows whichever
  file or panel is active.

**None of the three ties session/crash recovery to one specific content view being on
screen.** This corroborates the studio's own banner TEXT, independent of any precedent:
`EditorPage.tsx`'s `crashBanner` reads "Unsaved changes from a previous session were
found" — a fact about the whole local-first SESSION/PROJECT (the same crash-backup
mechanism that would just as easily have caught an edited Brief field or a Packaging
change as a manuscript paragraph), not a fact specifically about manuscript prose. A
banner whose own words describe project-wide state, hidden specifically because one
of several equally-valid views of that SAME project happens to be showing, is the
defect shape, not the correct-scope one.

**The seam, and the constraint §7's own fix must not be reintroduced by mistake.**
`.ed-project-stage` (`EditorPage.tsx:3870-3875`) is a single wrapping `<div role="main">`
that Brief, Packaging and Deliverables all render INSIDE as conditional children — so
one shared insertion point (the SAME already-computed `crashBanner` value, passed a
second time) covers all three views without touching three separate component files.
`.ed-project-stage` occupies exactly the same CSS grid area (`grid-area: stage`,
`editor.css:607-612`, matching `.ed-centre`'s own `:518-519`) — it does not wrap Navigator, Properties or the
Shelf, so adding a banner row inside it cannot shift those, honouring ADR 0041 rule 7's
addendum. **The one thing this must NOT become is the ORIGINAL C-021 shape**: ADR 0041's
own addendum names, and rejects, "a normal-flow row between the project bar and
`.ed-body`, whose mount/unmount shifted the WHOLE body (Navigator, the formatting
toolbar, Properties)" as the first, rejected fix — a banner placed structurally between
`ProjectBar` and the `.ed-body` grid (rather than inside the `stage` grid cell itself)
would be that exact rejected shape reintroduced one level up. Placed correctly (inside
`.ed-project-stage`, not above `.ed-body`), only that view's own content shifts, which is
the same "only content below an already-stable chrome moves" principle §7's fix already
establishes for the manuscript case — there is no secondary toolbar inside a project
view to protect from displacement, so the residual risk is smaller than the original
C-021 bug, not equal to it, though a future project view that grows its OWN fixed action
row near its top edge should re-check this reasoning before assuming it still holds.

**Guard obligations.** No new `patterns.test.ts`/`vocabulary.test.ts`/`precedents.test.ts`
row: this reuses the exact same `crashBanner` JSX value/markup a second time, not a
second hand-authored banner (the "one implementation" is one render function invoked
twice, not two copies). The e2e obligation mirrors `e2e/recoveryBanner.spec.ts`'s own
proof shape (a positive control confirmed to fail against the pre-fix code before it was
allowed to pass): a new spec (or an extension of that one) that arranges a pending
crash-restore, opens Packaging (or Brief/Deliverables), and asserts the banner and its
Restore/Dismiss controls ARE visible and operable — first confirmed to FAIL against
today's code (the banner is inside the hidden `.ed-centre` subtree and absent from the
accessibility tree while a project view is up), then confirmed to pass once the shared
render point is added — so the test proves the fix rather than merely describing it.

Checked 2026-08-27.
