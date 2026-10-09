/**
 * HOW LONG A TEST WAITS FOR SOMETHING THAT HAPPENS A TASK OR TWO LATER: 20 SECONDS, NOT
 * ONE, NOT TEN.
 *
 * Vitest's own `vi.waitFor` waits one second. Several tests wait on work that really is a
 * task or two away: a first-use `import()` (`materialRemoval.ts` is fetched on the first
 * removal), a paste read, a focus that lands after a lazy screen, a shared project's
 * document arriving over a fake socket. On an idle machine that is milliseconds. On a
 * busy one (load 30 to 36 on 8 cores, other agents building) the same waits took over a
 * second and the test failed with "expected true to be false" while the thing it waited
 * for was about to happen, and the ten-second waits the shared-project tests wrote for
 * themselves ran out in the same way ("never happened: the result").
 *
 * A wait costs nothing when the thing happens, since it returns the moment it does; it
 * only decides how long a thing that never happens takes to fail. So there is one number,
 * here, and every wall-clock wait in the suite uses it: `vi.waitFor` below, `lazyViewReady`
 * (`testLazyReady.ts`) and the `until` helpers the shared-project files carry. A call that
 * passes its own timeout, or a bare number, keeps it.
 */
import { act } from 'react'
import { vi } from 'vitest'

export const WAIT_MS = 20_000

const waitFor = vi.waitFor.bind(vi)

vi.waitFor = ((callback: Parameters<typeof waitFor>[0], options?: Parameters<typeof waitFor>[1]) =>
  waitFor(callback, typeof options === 'number' ? options : { timeout: WAIT_MS, ...options })) as typeof vi.waitFor

/**
 * Wait until `done()` holds, letting React and the task queue run between looks. A
 * wall-clock deadline (`WAIT_MS`), never a count of looks: a lazy screen's first load
 * pays a real vite-node transform, and on a busy machine a fixed forty looks of 5 ms ran
 * out before it landed (`VersionLens.test.tsx`, "expected spy to be called once, but got
 * 0 times"). The loop exits the moment the thing is there; the deadline is only how long
 * a thing that never happens takes to fail.
 */
export async function waitUntil(done: () => boolean, what: string): Promise<void> {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`waitUntil: ${what} never happened`)
}
