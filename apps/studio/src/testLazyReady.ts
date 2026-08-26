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
import { act } from 'react'

export async function lazyViewReady(
  host: () => Element | null | undefined,
  selector = '.ed-root',
): Promise<void> {
  // A wall-clock deadline, not a tick count: the FIRST load in a suite file pays the
  // real vite-node transform of the whole editor module graph, which takes real
  // milliseconds — hundreds of zero-delay ticks can elapse before it lands. Ten
  // seconds is a backstop, never a wait actually spent (the loop exits the moment
  // the screen is there; warm loads exit on the first pass).
  const deadline = Date.now() + 10_000
  while (!host()?.querySelector(selector) && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!host()?.querySelector(selector)) {
    throw new Error(`lazyViewReady: "${selector}" never appeared — the lazy screen did not mount`)
  }
}
