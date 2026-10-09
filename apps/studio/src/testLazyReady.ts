/**
 * lazyViewReady — wait for a `React.lazy` screen to really mount in a jsdom test
 * (ADR 0130).
 *
 * `AppShell.tsx` loads `EditorPage` (and `HelpWindow`) through `React.lazy(() =>
 * import(...))`. In vitest that dynamic import is genuinely asynchronous — the
 * module transform resolves on the task queue, not the microtask queue — so a test
 * that opens a document and asserts on the editor in the SAME `act` flush reads the
 * Suspense fallback instead. This helper is the suite's one shared way to wait for
 * the outcome rather than a fixed number of ticks: the same bounded-loop shape
 * `PublishView.test.tsx`'s `makeTheFolder()` already established for the packet
 * engine's task-queue work (found 2026-08-17), with the cap as a backstop so a
 * genuine hang still fails the test rather than hanging the suite.
 *
 * Deliberately NOT a global "warm the modules in setupFiles" import: pre-loading
 * the editor's module graph in setup silently DEFEATS `vi.mock` in any test file
 * that mocks a module inside that graph (each file's registry evaluates setup
 * imports before the file's own hoisted mocks — proved live on
 * `StudioProvider.pwaUpdate.test.tsx`, whose `registerStudioSw` mock stopped
 * intercepting the moment a warm import touched the provider chain). Waiting at
 * the call site keeps every file's mocks intact and the lazy path really exercised.
 */
import { beforeAll } from 'vitest'
import { waitUntil } from '@/testWaits'

/**
 * WARM THE LAZY SCREENS BEFORE THE FIRST TEST'S CLOCK STARTS.
 *
 * The first `import()` of the editor's module graph in a worker is a cold vite-node
 * transform plus evaluation of ProseMirror, the pack data and every pane. Measured with
 * the machine busy (load 36 on 8 cores) it takes longer than vitest's 5 s test timeout,
 * so the FIRST test of every file that opens the editor timed out on a clock that was
 * counting module loading, and the leaked mount then failed the tests after it with
 * "Studio did not mount". The load is real and is paid once per file, so it is moved
 * where it belongs: into a `beforeAll`, whose clock is `hookTimeout` and which is named
 * here, not into a longer timeout on every test.
 *
 * This lives in the module a test file imports for `lazyViewReady`, so the warm-up is
 * opt-in by that import and a file that never opens a lazy screen pays nothing. It
 * is a hook, not a top-level import in `setupFiles`, for the reason above: a hook runs
 * after the file's own `vi.mock` calls are registered, so every mock still intercepts.
 *
 * The list is the three screens `AppShell.tsx` loads through `React.lazy` whose graphs
 * are heavy enough to matter (the editor, Help, Preferences); the small windows load in
 * milliseconds. A screen that moves breaks this import, so every file that imports this
 * module fails loudly in its hook rather than drifting back to a slow first test.
 */
const LAZY_SCREEN_WARMUP_TIMEOUT = 60_000

beforeAll(async () => {
  await Promise.all([
    import('@/pages/editor/EditorPage'),
    import('@/pages/help/HelpWindow'),
    import('@/pages/preferences/PreferencesWindow'),
  ])
}, LAZY_SCREEN_WARMUP_TIMEOUT)

export async function lazyViewReady(
  host: () => Element | null | undefined,
  selector = '.ed-root',
): Promise<void> {
  // The FIRST load in a suite file pays the real vite-node transform of the whole editor
  // module graph (the hook above moves it out of the first test, but a screen this file
  // opens that the hook does not name still pays it here).
  await waitUntil(() => Boolean(host()?.querySelector(selector)), `"${selector}" appearing: the lazy screen did not mount`)
}
